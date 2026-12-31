package com.construction.cms.finance.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.finance.dto.SiteFinanceDtos.*;
import com.construction.cms.finance.service.SiteFinanceService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/projects/{projectId}/finance")
public class SiteFinanceController {

    private final SiteFinanceService financeService;

    public SiteFinanceController(SiteFinanceService financeService) {
        this.financeService = financeService;
    }

    @GetMapping("/summary")
    public ApiResponse<SiteFinanceSummaryResponse> summary(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID projectId
    ) {
        return ApiResponse.ok(financeService.getSummary(principal.getCompanyId(), projectId));
    }

    @GetMapping("/payments")
    public ApiResponse<List<PaymentResponse>> listPayments(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID projectId
    ) {
        return ApiResponse.ok(financeService.listPayments(principal.getCompanyId(), projectId));
    }

    @PostMapping("/payments")
    public ApiResponse<PaymentResponse> recordPayment(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID projectId,
            @Valid @RequestBody RecordPaymentRequest request
    ) {
        return ApiResponse.ok("Payment recorded",
                financeService.recordPayment(principal.getCompanyId(), principal.getUserId(), projectId, request));
    }

    @GetMapping("/expenses")
    public ApiResponse<List<ExpenseResponse>> listExpenses(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID projectId
    ) {
        return ApiResponse.ok(financeService.listExpenses(principal.getCompanyId(), projectId));
    }

    @PostMapping("/expenses")
    public ApiResponse<ExpenseResponse> recordExpense(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID projectId,
            @Valid @RequestBody RecordExpenseRequest request
    ) {
        return ApiResponse.ok("Expense recorded",
                financeService.recordExpense(principal.getCompanyId(), principal.getUserId(), projectId, request));
    }
}
