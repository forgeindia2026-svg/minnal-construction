package com.construction.cms.finance.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

public class SiteFinanceDtos {

    public record RecordPaymentRequest(
            @NotNull LocalDate paymentDate,
            @NotNull @DecimalMin("0.01") BigDecimal amount,
            @NotBlank String paymentMethod,
            String referenceNumber,
            String notes
    ) {}

    public record PaymentResponse(
            UUID id,
            LocalDate paymentDate,
            BigDecimal amount,
            String paymentMethod,
            String referenceNumber,
            String notes,
            Instant createdAt
    ) {}

    public record RecordExpenseRequest(
            @NotNull LocalDate expenseDate,
            @NotBlank String category,
            @NotBlank String description,
            String payeeName,
            @NotNull @DecimalMin("0.01") BigDecimal amount,
            String paymentMethod,
            String notes,
            String attachmentUrl
    ) {}

    public record ExpenseResponse(
            UUID id,
            LocalDate expenseDate,
            String category,
            String description,
            String payeeName,
            BigDecimal amount,
            String paymentMethod,
            String notes,
            String attachmentUrl,
            Instant createdAt
    ) {}

    public record SiteFinanceSummaryResponse(
            UUID projectId,
            String projectCode,
            String projectName,
            BigDecimal contractValue,
            BigDecimal approvedBudget,
            BigDecimal totalPaidByCustomer,
            BigDecimal balancePending,
            BigDecimal totalExpenses,
            BigDecimal netCashBalance,
            Map<String, BigDecimal> expensesByCategory
    ) {}
}
