package com.construction.cms.finance.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.finance.entity.AccountingEntry;
import com.construction.cms.finance.entity.ErpRecord;
import com.construction.cms.finance.entity.SiteCustomerPayment;
import com.construction.cms.finance.entity.SiteExpense;
import com.construction.cms.finance.repository.AccountingEntryRepository;
import com.construction.cms.finance.repository.ErpRecordRepository;
import com.construction.cms.finance.repository.SiteCustomerPaymentRepository;
import com.construction.cms.finance.repository.SiteExpenseRepository;
import com.construction.cms.finance.service.SiteFinanceService;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.projects.service.ProjectService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/erp")
public class ErpModulesController {

    private final ErpRecordRepository erpRepo;
    private final AccountingEntryRepository entryRepo;
    private final SiteCustomerPaymentRepository paymentRepo;
    private final SiteExpenseRepository expenseRepo;
    private final ProjectRepository projectRepo;
    private final SiteFinanceService siteFinanceService;
    private final ProjectService projectService;

    public ErpModulesController(
            ErpRecordRepository erpRepo,
            AccountingEntryRepository entryRepo,
            SiteCustomerPaymentRepository paymentRepo,
            SiteExpenseRepository expenseRepo,
            ProjectRepository projectRepo,
            SiteFinanceService siteFinanceService,
            ProjectService projectService
    ) {
        this.erpRepo = erpRepo;
        this.entryRepo = entryRepo;
        this.paymentRepo = paymentRepo;
        this.expenseRepo = expenseRepo;
        this.projectRepo = projectRepo;
        this.siteFinanceService = siteFinanceService;
        this.projectService = projectService;
    }

    public record ErpRecordDto(
            UUID id,
            UUID projectId,
            String projectName,
            String recordType,
            String code,
            String title,
            String subtitle,
            BigDecimal amount,
            LocalDate recordDate,
            String status,
            String notes
    ) {}

    public record CreateErpRecordRequest(
            UUID projectId,
            @NotBlank String recordType,
            String code,
            @NotBlank String title,
            String subtitle,
            BigDecimal amount,
            LocalDate recordDate,
            String status,
            String notes
    ) {}

    public record ReportSummaryItem(String label, String value) {}

    public record ErpReportResponse(
            String title,
            String subtitle,
            List<String> columns,
            List<List<String>> rows,
            List<ReportSummaryItem> summary
    ) {}

    private Map<UUID, Project> projectMap(UUID companyId) {
        return projectRepo.findByCompanyId(companyId, Pageable.unpaged()).getContent()
                .stream().collect(Collectors.toMap(Project::getId, p -> p, (a, b) -> a));
    }

    private ErpRecordDto toDto(ErpRecord r, Map<UUID, Project> pMap) {
        Project p = r.getProjectId() != null ? pMap.get(r.getProjectId()) : null;
        return new ErpRecordDto(
                r.getId(),
                r.getProjectId(),
                p != null ? p.getProjectName() : "General / All",
                r.getRecordType(),
                r.getCode(),
                r.getTitle(),
                r.getSubtitle(),
                r.getAmount(),
                r.getRecordDate(),
                r.getStatus(),
                r.getNotes()
        );
    }

    @GetMapping("/records")
    public ApiResponse<List<ErpRecordDto>> listRecords(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam String type
    ) {
        Map<UUID, Project> pMap = projectMap(principal.getCompanyId());
        Set<UUID> assigned = projectService.getAssignedProjectIds(principal);
        boolean siteScopedType = "WAGE_SHEET".equals(type) || "SUBCONTRACT_LABOUR".equals(type) || "WORKER".equals(type);
        return ApiResponse.ok(
                erpRepo.findByCompanyIdAndRecordTypeOrderByCreatedAtDesc(principal.getCompanyId(), type)
                        .stream()
                        .filter(r -> assigned == null || !siteScopedType || (r.getProjectId() != null && assigned.contains(r.getProjectId())))
                        .map(r -> toDto(r, pMap))
                        .toList()
        );
    }

    @PostMapping("/records")
    public ApiResponse<ErpRecordDto> createRecord(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateErpRecordRequest req
    ) {
        ErpRecord r = new ErpRecord();
        r.setCompanyId(principal.getCompanyId());
        r.setProjectId(req.projectId());
        r.setRecordType(req.recordType());
        r.setCode(req.code());
        r.setTitle(req.title());
        r.setSubtitle(req.subtitle());
        r.setAmount(req.amount() != null ? req.amount() : BigDecimal.ZERO);
        r.setRecordDate(req.recordDate() != null ? req.recordDate() : LocalDate.now());
        r.setStatus(req.status() != null && !req.status().isBlank() ? req.status() : "ACTIVE");
        r.setNotes(req.notes());
        r.setCreatedBy(principal.getUserId());
        ErpRecord saved = erpRepo.save(r);
        return ApiResponse.ok("Saved", toDto(saved, projectMap(principal.getCompanyId())));
    }

    @DeleteMapping("/records/{id}")
    public ApiResponse<Void> deleteRecord(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        ErpRecord r = erpRepo.findByIdAndCompanyId(id, principal.getCompanyId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Record not found"));
        erpRepo.delete(r);
        return ApiResponse.ok("Deleted", null);
    }

    private String inr(BigDecimal val) {
        return "₹" + String.format("%,.2f", val != null ? val : BigDecimal.ZERO);
    }

    @GetMapping("/reports/{reportKey}")
    public ApiResponse<ErpReportResponse> getReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable String reportKey
    ) {
        UUID cid = principal.getCompanyId();
        Map<UUID, Project> pMap = projectMap(cid);
        List<Project> projects = new ArrayList<>(pMap.values());
        List<AccountingEntry> entries = entryRepo.findByCompanyIdOrderByEntryDateDescCreatedAtDesc(cid);
        List<SiteCustomerPayment> receipts = paymentRepo.findByCompanyIdOrderByPaymentDateDescCreatedAtDesc(cid);
        List<SiteExpense> expenses = expenseRepo.findByCompanyIdOrderByExpenseDateDescCreatedAtDesc(cid);
        List<ErpRecord> erpRecords = erpRepo.findByCompanyIdOrderByCreatedAtDesc(cid);

        switch (reportKey.toUpperCase()) {
            case "CONSTRUCTION_MIS" -> {
                List<List<String>> rows = new ArrayList<>();
                BigDecimal totC = BigDecimal.ZERO, totR = BigDecimal.ZERO, totE = BigDecimal.ZERO;
                for (Project p : projects) {
                    var s = siteFinanceService.getSummary(cid, p.getId());
                    BigDecimal net = s.totalPaidByCustomer().subtract(s.totalExpenses());
                    totC = totC.add(s.contractValue());
                    totR = totR.add(s.totalPaidByCustomer());
                    totE = totE.add(s.totalExpenses());
                    rows.add(List.of(p.getProjectCode(), p.getProjectName(), inr(s.contractValue()), inr(s.totalPaidByCustomer()), inr(s.totalExpenses()), inr(net), p.getStatus()));
                }
                return ApiResponse.ok(new ErpReportResponse(
                        "Construction MIS", "Executive project-wise contract, collection, and cost overview",
                        List.of("Code", "Project", "Contract", "Received", "Cost", "Net Margin", "Status"),
                        rows,
                        List.of(
                                new ReportSummaryItem("Total Contract", inr(totC)),
                                new ReportSummaryItem("Total Received", inr(totR)),
                                new ReportSummaryItem("Total Cost", inr(totE)),
                                new ReportSummaryItem("Net Cashflow", inr(totR.subtract(totE)))
                        )
                ));
            }
            case "PURCHASE_REPORT" -> {
                Set<UUID> assigned = projectService.getAssignedProjectIds(principal);
                List<AccountingEntry> bills = entries.stream()
                        .filter(e -> "PURCHASE_BILL".equals(e.getEntryType()))
                        .filter(e -> assigned == null || (e.getProjectId() != null && assigned.contains(e.getProjectId())))
                        .toList();
                BigDecimal total = bills.stream().map(AccountingEntry::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                List<List<String>> rows = bills.stream().map(b -> List.of(
                        b.getEntryDate().toString(),
                        b.getReferenceNo() != null ? b.getReferenceNo() : "—",
                        b.getPartyName(),
                        b.getNotes() != null && !b.getNotes().isBlank() ? b.getNotes() : "—",
                        b.getProjectId() != null && pMap.containsKey(b.getProjectId()) ? pMap.get(b.getProjectId()).getProjectName() : "Office",
                        inr(b.getAmount()),
                        b.getStatus()
                )).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "Purchase report", "All material & vendor purchase bills",
                        List.of("Date", "Bill No", "Supplier", "Items / Details", "Project", "Amount", "Status"),
                        rows,
                        List.of(new ReportSummaryItem("Total Bills", String.valueOf(bills.size())), new ReportSummaryItem("Total Value", inr(total)))
                ));
            }
            case "MONTHLY_PURCHASE_REPORT" -> {
                Map<String, BigDecimal> byMonth = new TreeMap<>(Collections.reverseOrder());
                Map<String, Integer> countByMonth = new HashMap<>();
                for (AccountingEntry b : entries) {
                    if ("PURCHASE_BILL".equals(b.getEntryType())) {
                        String ym = b.getEntryDate().toString().substring(0, 7);
                        byMonth.merge(ym, b.getAmount(), BigDecimal::add);
                        countByMonth.merge(ym, 1, Integer::sum);
                    }
                }
                List<List<String>> rows = byMonth.entrySet().stream()
                        .map(e -> List.of(e.getKey(), String.valueOf(countByMonth.getOrDefault(e.getKey(), 0)), inr(e.getValue())))
                        .toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "Monthly purchase report", "Month-wise purchase bill summary",
                        List.of("Month", "Bills Count", "Total Purchase"),
                        rows,
                        List.of(new ReportSummaryItem("Months", String.valueOf(rows.size())))
                ));
            }
            case "DAILY_TRANSACTION_LOG", "CASH_BANK_BOOK" -> {
                List<List<String>> rows = new ArrayList<>();
                for (SiteCustomerPayment r : receipts) {
                    rows.add(List.of(r.getPaymentDate().toString(), "Receipt (+)", pMap.containsKey(r.getProjectId()) ? pMap.get(r.getProjectId()).getProjectName() : "Project", r.getPaymentMethod(), inr(r.getAmount())));
                }
                for (SiteExpense ex : expenses) {
                    rows.add(List.of(ex.getExpenseDate().toString(), "Expense (-)", ex.getDescription(), ex.getPaymentMethod(), inr(ex.getAmount())));
                }
                for (AccountingEntry e : entries) {
                    rows.add(List.of(e.getEntryDate().toString(), e.getEntryType(), e.getPartyName(), e.getPaymentMode() != null ? e.getPaymentMode() : "—", inr(e.getAmount())));
                }
                rows.sort((a, b) -> b.get(0).compareTo(a.get(0)));
                return ApiResponse.ok(new ErpReportResponse(
                        "CASH_BANK_BOOK".equalsIgnoreCase(reportKey) ? "Cash & bank book" : "Daily transaction log",
                        "Chronological log of all receipts, payments, bills, and expenses",
                        List.of("Date", "Type", "Particulars", "Mode", "Amount"),
                        rows,
                        List.of(new ReportSummaryItem("Total Entries", String.valueOf(rows.size())))
                ));
            }
            case "PROJECT_LEDGER" -> {
                List<List<String>> rows = projects.stream().map(p -> {
                    var s = siteFinanceService.getSummary(cid, p.getId());
                    return List.of(p.getProjectName(), inr(s.contractValue()), inr(s.totalPaidByCustomer()), inr(s.balancePending()), inr(s.totalExpenses()));
                }).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "Project ledger", "Project-by-project receivables & expenses",
                        List.of("Project", "Contract", "Received", "Pending", "Expenses"),
                        rows, List.of()
                ));
            }
            case "CLIENT_LEDGER", "CLIENT_BALANCES" -> {
                List<List<String>> rows = projects.stream().map(p -> {
                    var s = siteFinanceService.getSummary(cid, p.getId());
                    return List.of(p.getProjectCode(), p.getProjectName(), inr(s.contractValue()), inr(s.totalPaidByCustomer()), inr(s.balancePending()));
                }).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "CLIENT_BALANCES".equalsIgnoreCase(reportKey) ? "Client balances" : "Client ledger",
                        "Client contract value vs received & balance due",
                        List.of("Code", "Project / Client", "Contract", "Received", "Balance Due"),
                        rows, List.of()
                ));
            }
            case "SUPPLIER_LEDGER", "SUPPLIER_DUES", "OUTSTANDING_REPORT" -> {
                Map<String, BigDecimal> billed = new LinkedHashMap<>();
                Map<String, BigDecimal> paid = new LinkedHashMap<>();
                for (AccountingEntry e : entries) {
                    if ("PURCHASE_BILL".equals(e.getEntryType())) billed.merge(e.getPartyName(), e.getAmount(), BigDecimal::add);
                    if ("SUPPLIER_PAYMENT".equals(e.getEntryType())) paid.merge(e.getPartyName(), e.getAmount(), BigDecimal::add);
                }
                Set<String> suppliers = new LinkedHashSet<>();
                suppliers.addAll(billed.keySet());
                suppliers.addAll(paid.keySet());
                List<List<String>> rows = suppliers.stream().map(sup -> {
                    BigDecimal b = billed.getOrDefault(sup, BigDecimal.ZERO);
                    BigDecimal p = paid.getOrDefault(sup, BigDecimal.ZERO);
                    return List.of(sup, inr(b), inr(p), inr(b.subtract(p)));
                }).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "SUPPLIER_DUES".equalsIgnoreCase(reportKey) ? "Supplier dues" : "OUTSTANDING_REPORT".equalsIgnoreCase(reportKey) ? "Outstanding report" : "Supplier ledger",
                        "Supplier billed vs paid & net payable due",
                        List.of("Supplier", "Billed", "Paid", "Net Due"),
                        rows, List.of()
                ));
            }
            case "BANK_LEDGER" -> {
                List<ErpRecord> banks = erpRecords.stream().filter(r -> "BANK_ACCOUNT".equals(r.getRecordType())).toList();
                List<List<String>> rows = banks.stream().map(b -> List.of(b.getTitle(), b.getCode() != null ? b.getCode() : "—", b.getSubtitle() != null ? b.getSubtitle() : "—", inr(b.getAmount()))).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "Bank ledger", "Configured company bank accounts & opening/current balances",
                        List.of("Bank Name", "Account No", "Branch / IFSC", "Balance"),
                        rows, List.of()
                ));
            }
            case "SPEND_BY_CATEGORY" -> {
                Map<String, BigDecimal> byCat = new LinkedHashMap<>();
                for (SiteExpense ex : expenses) {
                    byCat.merge(ex.getCategory(), ex.getAmount(), BigDecimal::add);
                }
                List<List<String>> rows = byCat.entrySet().stream()
                        .map(e -> List.of(e.getKey(), inr(e.getValue()))).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "Spend by category", "Breakdown of site expenses by category",
                        List.of("Category", "Total Spend"),
                        rows, List.of()
                ));
            }
            case "LABOUR_COST" -> {
                List<ErpRecord> labour = erpRecords.stream()
                        .filter(r -> "WAGE_SHEET".equals(r.getRecordType()) || "SUBCONTRACT_LABOUR".equals(r.getRecordType()))
                        .toList();
                BigDecimal tot = labour.stream().map(ErpRecord::getAmount).reduce(BigDecimal.ZERO, BigDecimal::add);
                List<List<String>> rows = labour.stream().map(l -> List.of(
                        l.getRecordDate() != null ? l.getRecordDate().toString() : "—",
                        l.getRecordType(),
                        l.getTitle(),
                        l.getProjectId() != null && pMap.containsKey(l.getProjectId()) ? pMap.get(l.getProjectId()).getProjectName() : "General",
                        inr(l.getAmount())
                )).toList();
                return ApiResponse.ok(new ErpReportResponse(
                        "Labour cost", "Wage sheets & subcontract labour payouts",
                        List.of("Date", "Type", "Worker / Contractor", "Project", "Amount"),
                        rows, List.of(new ReportSummaryItem("Total Labour Cost", inr(tot)))
                ));
            }
            default -> {
                // ACTIVITY_LOG
                DateTimeFormatter fmt = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm").withZone(ZoneId.systemDefault());
                List<List<String>> rows = new ArrayList<>();
                for (AccountingEntry e : entries) {
                    rows.add(List.of(e.getEntryDate().toString(), e.getEntryType(), e.getPartyName() + " (" + inr(e.getAmount()) + ")", e.getStatus()));
                }
                for (ErpRecord r : erpRecords) {
                    rows.add(List.of(fmt.format(r.getCreatedAt()), r.getRecordType(), r.getTitle(), r.getStatus()));
                }
                return ApiResponse.ok(new ErpReportResponse(
                        "Activity log", "Recent system entries, bills, payments, and master updates",
                        List.of("Timestamp", "Module", "Details", "Status"),
                        rows, List.of(new ReportSummaryItem("Events", String.valueOf(rows.size())))
                ));
            }
        }
    }
}
