package com.construction.cms.crm.dto;

import java.time.Instant;
import java.util.UUID;

public record CustomerResponse(
        UUID id,
        String customerCode,
        String customerType,
        String name,
        String primaryContact,
        String phone,
        String alternatePhone,
        String email,
        String billingAddress,
        String gstin,
        String status,
        Instant createdAt
) {
}
