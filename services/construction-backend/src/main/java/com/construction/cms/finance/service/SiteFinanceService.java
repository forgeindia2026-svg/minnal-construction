package com.construction.cms.finance.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.finance.dto.SiteFinanceDtos.*;
import com.construction.cms.finance.entity.SiteCustomerPayment;
import com.construction.cms.finance.entity.SiteExpense;
import com.construction.cms.finance.repository.SiteCustomerPaymentRepository;
import com.construction.cms.finance.repository.SiteExpenseRepository;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class SiteFinanceService {

    private final ProjectRepository projectRepo;
    private final SiteCustomerPaymentRepository paymentRepo;
    private final SiteExpenseRepository expenseRepo;

    public SiteFinanceService(
            ProjectRepository projectRepo,
            SiteCustomerPaymentRepository paymentRepo,
            SiteExpenseRepository expenseRepo
    ) {
        this.projectRepo = projectRepo;
        this.paymentRepo = paymentRepo;
        this.expenseRepo = expenseRepo;
    }

    public SiteFinanceSummaryResponse getSummary(UUID companyId, UUID projectId) {
        Project project = findProject(companyId, projectId);
        BigDecimal totalPaid = paymentRepo.sumAmountByCompanyAndProject(companyId, projectId);
        BigDecimal totalExpenses = expenseRepo.sumAmountByCompanyAndProject(companyId, projectId);
        BigDecimal contractValue = project.getContractValue() != null ? project.getContractValue() : BigDecimal.ZERO;
        BigDecimal approvedBudget = project.getApprovedBudget() != null ? project.getApprovedBudget() : BigDecimal.ZERO;

        BigDecimal balancePending = contractValue.subtract(totalPaid).max(BigDecimal.ZERO);
        BigDecimal netCashBalance = totalPaid.subtract(totalExpenses);

        Map<String, BigDecimal> byCategory = new LinkedHashMap<>();
        for (Object[] row : expenseRepo.sumByCategory(companyId, projectId)) {
            byCategory.put((String) row[0], (BigDecimal) row[1]);
        }

        return new SiteFinanceSummaryResponse(
                project.getId(),
                project.getProjectCode(),
                project.getProjectName(),
                contractValue,
                approvedBudget,
                totalPaid,
                balancePending,
                totalExpenses,
                netCashBalance,
                byCategory
        );
    }

    public List<PaymentResponse> listPayments(UUID companyId, UUID projectId) {
        findProject(companyId, projectId);
        return paymentRepo.findByCompanyIdAndProjectIdOrderByPaymentDateDescCreatedAtDesc(companyId, projectId)
                .stream()
                .map(this::toPaymentResponse)
                .toList();
    }

    @Transactional
    public PaymentResponse recordPayment(UUID companyId, UUID userId, UUID projectId, RecordPaymentRequest req) {
        Project project = findProject(companyId, projectId);
        SiteCustomerPayment p = new SiteCustomerPayment();
        p.setCompanyId(companyId);
        p.setProjectId(projectId);
        p.setCustomerId(project.getCustomerId());
        p.setPaymentDate(req.paymentDate());
        p.setAmount(req.amount().setScale(2, RoundingMode.HALF_UP));
        p.setPaymentMethod(req.paymentMethod().toUpperCase());
        p.setReferenceNumber(req.referenceNumber());
        p.setNotes(req.notes());
        p.setRecordedBy(userId);
        return toPaymentResponse(paymentRepo.save(p));
    }

    public List<ExpenseResponse> listExpenses(UUID companyId, UUID projectId) {
        findProject(companyId, projectId);
        return expenseRepo.findByCompanyIdAndProjectIdOrderByExpenseDateDescCreatedAtDesc(companyId, projectId)
                .stream()
                .map(this::toExpenseResponse)
                .toList();
    }

    @Transactional
    public ExpenseResponse recordExpense(UUID companyId, UUID userId, UUID projectId, RecordExpenseRequest req) {
        findProject(companyId, projectId);
        SiteExpense e = new SiteExpense();
        e.setCompanyId(companyId);
        e.setProjectId(projectId);
        e.setExpenseDate(req.expenseDate());
        e.setCategory(req.category().toUpperCase());
        e.setDescription(req.description().trim());
        e.setPayeeName(req.payeeName());
        e.setAmount(req.amount().setScale(2, RoundingMode.HALF_UP));
        e.setPaymentMethod(req.paymentMethod() != null ? req.paymentMethod().toUpperCase() : "CASH");
        e.setNotes(req.notes());
        e.setAttachmentUrl(req.attachmentUrl());
        e.setRecordedBy(userId);
        return toExpenseResponse(expenseRepo.save(e));
    }

    private Project findProject(UUID companyId, UUID projectId) {
        return projectRepo.findByIdAndCompanyId(projectId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project / Site not found"));
    }

    private PaymentResponse toPaymentResponse(SiteCustomerPayment p) {
        return new PaymentResponse(
                p.getId(), p.getPaymentDate(), p.getAmount(),
                p.getPaymentMethod(), p.getReferenceNumber(), p.getNotes(), p.getCreatedAt()
        );
    }

    private ExpenseResponse toExpenseResponse(SiteExpense e) {
        return new ExpenseResponse(
                e.getId(), e.getExpenseDate(), e.getCategory(), e.getDescription(),
                e.getPayeeName(), e.getAmount(), e.getPaymentMethod(), e.getNotes(), e.getAttachmentUrl(), e.getCreatedAt()
        );
    }
}
