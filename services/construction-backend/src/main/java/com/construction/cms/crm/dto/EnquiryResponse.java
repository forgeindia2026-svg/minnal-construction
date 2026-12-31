package com.construction.cms.crm.dto;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public record EnquiryResponse(
        UUID id,
        String referenceNumber,
        UUID customerId,
        String fullName,
        String phone,
        String email,
        String location,
        String serviceType,
        String propertyType,
        BigDecimal approxArea,
        String budgetRange,
        String status,
        UUID assignedTo,
        Instant createdAt
) {
}
