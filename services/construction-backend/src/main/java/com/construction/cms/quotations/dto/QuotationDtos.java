package com.construction.cms.quotations.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class QuotationDtos {

    public record QuotationItemRequest(
            @NotBlank String description,
            @NotBlank String unit,
            @NotNull @DecimalMin("0.001") BigDecimal quantity,
            @NotNull @DecimalMin("0.00") BigDecimal unitRate
    ) {}

    public record QuotationRequest(
            @NotNull UUID customerId,
            UUID enquiryId,
            String projectCategory,
            String siteAddress,
            String scopeOfWork,
            String exclusions,
            String termsAndConditions,
            BigDecimal discountAmount,
            BigDecimal taxPercent,
            LocalDate validityDate,
            @NotEmpty @Valid List<QuotationItemRequest> items
    ) {}

    public record QuotationItemResponse(
            UUID id,
            int itemOrder,
            String description,
            String unit,
            BigDecimal quantity,
            BigDecimal unitRate,
            BigDecimal lineAmount
    ) {}

    public record QuotationResponse(
            UUID id,
            String quotationNumber,
            int revisionNumber,
            UUID parentQuotationId,
            UUID customerId,
            UUID enquiryId,
            String projectCategory,
            String siteAddress,
            String scopeOfWork,
            BigDecimal subtotal,
            BigDecimal discountAmount,
            BigDecimal taxPercent,
            BigDecimal taxAmount,
            BigDecimal totalAmount,
            LocalDate validityDate,
            String status,
            List<QuotationItemResponse> items,
            Instant createdAt
    ) {}

    public record ConvertToProjectRequest(
            @NotBlank String projectName,
            UUID projectManagerId,
            LocalDate startDate,
            LocalDate targetCompletionDate,
            BigDecimal approvedBudget
    ) {}
}
