package com.construction.cms.finance.controller;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.common.storage.CloudinaryStorageService;
import com.construction.cms.crm.entity.Customer;
import com.construction.cms.crm.repository.CustomerRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import com.construction.cms.finance.entity.AccountingEntry;
import com.construction.cms.finance.entity.SiteCustomerPayment;
import com.construction.cms.finance.entity.SiteExpense;
import com.construction.cms.finance.repository.AccountingEntryRepository;
import com.construction.cms.finance.repository.SiteCustomerPaymentRepository;
import com.construction.cms.finance.repository.SiteExpenseRepository;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/v1/finance")
public class AccountingController {

    private final AccountingEntryRepository entryRepo;
    private final SiteCustomerPaymentRepository paymentRepo;
    private final SiteExpenseRepository expenseRepo;
    private final ProjectRepository projectRepo;
    private final CustomerRepository customerRepo;
    private final CloudinaryStorageService cloudinary;
    private static final Path BILL_UPLOAD_ROOT = Paths.get("uploads", "bills");

    public AccountingController(
            AccountingEntryRepository entryRepo,
            SiteCustomerPaymentRepository paymentRepo,
            SiteExpenseRepository expenseRepo,
            ProjectRepository projectRepo,
            CustomerRepository customerRepo,
            CloudinaryStorageService cloudinary
    ) {
        this.entryRepo = entryRepo;
        this.paymentRepo = paymentRepo;
        this.expenseRepo = expenseRepo;
        this.projectRepo = projectRepo;
        this.customerRepo = customerRepo;
        this.cloudinary = cloudinary;
    }

    public record AccountingEntryDto(
            UUID id,
            UUID projectId,
            String projectName,
            String projectCode,
            String entryType,
            String partyName,
            String referenceNo,
            LocalDate entryDate,
            BigDecimal amount,
            String paymentMode,
            String status,
            String notes,
            String attachmentUrl
    ) {}

    public record CreateAccountingEntryRequest(
            UUID projectId,
            @NotBlank String entryType,
            @NotBlank String partyName,
            String referenceNo,
            @NotNull LocalDate entryDate,
            @NotNull @DecimalMin("0.01") BigDecimal amount,
            String paymentMode,
            String status,
            String notes,
            String attachmentUrl
    ) {}

    public record UpdateStatusRequest(@NotBlank String status) {}

    public record CompanyReceiptDto(
            UUID id,
            UUID projectId,
            String projectName,
            String projectCode,
            String customerName,
            BigDecimal amount,
            LocalDate paymentDate,
            String paymentMode,
            String referenceNumber,
            String notes
    ) {}

    public record CompanyExpenseDto(
            UUID id,
            UUID projectId,
            String projectName,
            String projectCode,
            String category,
            String description,
            BigDecimal amount,
            LocalDate expenseDate,
            String paidTo,
            String paymentMode,
            String attachmentUrl
    ) {}

    private Map<UUID, Project> projectMap(UUID companyId) {
        return projectRepo.findByCompanyId(companyId, Pageable.unpaged()).getContent()
                .stream().collect(Collectors.toMap(Project::getId, p -> p, (a, b) -> a));
    }

    private AccountingEntryDto toDto(AccountingEntry e, Map<UUID, Project> pMap) {
        Project p = e.getProjectId() != null ? pMap.get(e.getProjectId()) : null;
        return new AccountingEntryDto(
                e.getId(),
                e.getProjectId(),
                p != null ? p.getProjectName() : "General / Office",
                p != null ? p.getProjectCode() : "",
                e.getEntryType(),
                e.getPartyName(),
                e.getReferenceNo(),
                e.getEntryDate(),
                e.getAmount(),
                e.getPaymentMode(),
                e.getStatus(),
                e.getNotes(),
                e.getAttachmentUrl()
        );
    }

    @GetMapping("/entries")
    public ApiResponse<List<AccountingEntryDto>> listEntries(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) String type
    ) {
        Map<UUID, Project> pMap = projectMap(principal.getCompanyId());
        List<AccountingEntry> items = (type != null && !type.isBlank())
                ? entryRepo.findByCompanyIdAndEntryTypeOrderByEntryDateDescCreatedAtDesc(principal.getCompanyId(), type)
                : entryRepo.findByCompanyIdOrderByEntryDateDescCreatedAtDesc(principal.getCompanyId());
        return ApiResponse.ok(items.stream().map(e -> toDto(e, pMap)).toList());
    }

    @PostMapping("/entries")
    public ApiResponse<AccountingEntryDto> createEntry(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CreateAccountingEntryRequest req
    ) {
        AccountingEntry e = new AccountingEntry();
        e.setCompanyId(principal.getCompanyId());
        e.setProjectId(req.projectId());
        e.setEntryType(req.entryType());
        e.setPartyName(req.partyName());
        e.setReferenceNo(req.referenceNo());
        e.setEntryDate(req.entryDate());
        e.setAmount(req.amount());
        e.setPaymentMode(req.paymentMode());
        e.setStatus(req.status() != null && !req.status().isBlank() ? req.status() : "OPEN");
        e.setNotes(req.notes());
        e.setAttachmentUrl(req.attachmentUrl());
        e.setCreatedBy(principal.getUserId());
        AccountingEntry saved = entryRepo.save(e);
        return ApiResponse.ok("Saved", toDto(saved, projectMap(principal.getCompanyId())));
    }

    @PatchMapping("/entries/{id}/status")
    public ApiResponse<AccountingEntryDto> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateStatusRequest req
    ) {
        AccountingEntry e = entryRepo.findByIdAndCompanyId(id, principal.getCompanyId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Entry not found"));
        e.setStatus(req.status());
        AccountingEntry saved = entryRepo.save(e);
        return ApiResponse.ok("Updated", toDto(saved, projectMap(principal.getCompanyId())));
    }

    @DeleteMapping("/entries/{id}")
    public ApiResponse<Void> deleteEntry(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        AccountingEntry e = entryRepo.findByIdAndCompanyId(id, principal.getCompanyId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Entry not found"));
        entryRepo.delete(e);
        return ApiResponse.ok("Deleted", null);
    }

    @GetMapping("/customer-receipts")
    public ApiResponse<List<CompanyReceiptDto>> listAllCustomerReceipts(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Map<UUID, Project> pMap = projectMap(principal.getCompanyId());
        Map<UUID, String> cMap = customerRepo.findByCompanyId(principal.getCompanyId(), Pageable.unpaged()).getContent()
                .stream().collect(Collectors.toMap(Customer::getId, Customer::getName, (a, b) -> a));
        List<SiteCustomerPayment> list = paymentRepo.findByCompanyIdOrderByPaymentDateDescCreatedAtDesc(principal.getCompanyId());
        return ApiResponse.ok(list.stream().map(r -> {
            Project p = pMap.get(r.getProjectId());
            String cname = cMap.getOrDefault(r.getCustomerId(), "—");
            return new CompanyReceiptDto(
                    r.getId(),
                    r.getProjectId(),
                    p != null ? p.getProjectName() : "Project",
                    p != null ? p.getProjectCode() : "",
                    cname,
                    r.getAmount(),
                    r.getPaymentDate(),
                    r.getPaymentMethod(),
                    r.getReferenceNumber(),
                    r.getNotes()
            );
        }).toList());
    }

    @GetMapping("/expenses")
    public ApiResponse<List<CompanyExpenseDto>> listAllExpenses(
            @AuthenticationPrincipal UserPrincipal principal
    ) {
        Map<UUID, Project> pMap = projectMap(principal.getCompanyId());
        List<SiteExpense> list = expenseRepo.findByCompanyIdOrderByExpenseDateDescCreatedAtDesc(principal.getCompanyId());
        return ApiResponse.ok(list.stream().map(ex -> {
            Project p = pMap.get(ex.getProjectId());
            return new CompanyExpenseDto(
                    ex.getId(),
                    ex.getProjectId(),
                    p != null ? p.getProjectName() : "Project",
                    p != null ? p.getProjectCode() : "",
                    ex.getCategory(),
                    ex.getDescription(),
                    ex.getAmount(),
                    ex.getExpenseDate(),
                    ex.getPayeeName(),
                    ex.getPaymentMethod(),
                    ex.getAttachmentUrl()
            );
        }).toList());
    }

    @PostMapping(value = "/upload-bill", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<Map<String, String>> uploadBillPhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file
    ) throws IOException {
        if (file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please select an image or PDF file");
        }
        String url;
        if (cloudinary.isEnabled()) {
            url = cloudinary.upload(file, "minnal/bills");
        } else {
            Files.createDirectories(BILL_UPLOAD_ROOT);
            String orig = file.getOriginalFilename() != null ? file.getOriginalFilename() : "bill.jpg";
            String ext = orig.contains(".") ? orig.substring(orig.lastIndexOf('.')) : ".jpg";
            String stored = UUID.randomUUID() + ext;
            Files.copy(file.getInputStream(), BILL_UPLOAD_ROOT.resolve(stored));
            url = "/api/v1/finance/bill-file/" + stored;
        }
        return ApiResponse.ok("Uploaded", Map.of("url", url));
    }

    @GetMapping("/bill-file/{fileName}")
    public ResponseEntity<Resource> viewBillFile(@PathVariable String fileName) throws IOException {
        Path safe = BILL_UPLOAD_ROOT.resolve(Paths.get(fileName).getFileName().toString());
        if (!Files.exists(safe)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Bill file not found");
        }
        String lower = fileName.toLowerCase();
        MediaType mt = lower.endsWith(".png") ? MediaType.IMAGE_PNG
                : lower.endsWith(".pdf") ? MediaType.APPLICATION_PDF
                : MediaType.IMAGE_JPEG;
        return ResponseEntity.ok()
                .contentType(mt)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + fileName + "\"")
                .body(new UrlResource(safe.toUri()));
    }
}
