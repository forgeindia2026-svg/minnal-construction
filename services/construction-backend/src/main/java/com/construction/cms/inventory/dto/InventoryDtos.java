package com.construction.cms.inventory.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public class InventoryDtos {

    public record MaterialRequest(
            @NotBlank String name,
            @NotBlank String category,
            @NotBlank String unit,
            BigDecimal minimumStock,
            BigDecimal defaultRate
    ) {}

    public record MaterialBalanceResponse(
            UUID id,
            String materialCode,
            String name,
            String category,
            String unit,
            BigDecimal minimumStock,
            BigDecimal defaultRate,
            BigDecimal availableQuantity,
            boolean lowStock
    ) {}

    public record StockMovementRequest(
            @NotNull UUID materialId,
            UUID projectId,
            @NotNull @DecimalMin("0.001") BigDecimal quantity,
            String notes
    ) {}

    public record StockTransactionResponse(
            UUID id,
            UUID materialId,
            String materialName,
            UUID projectId,
            String transactionType,
            BigDecimal quantity,
            String unit,
            String notes,
            Instant createdAt
    ) {}
}
