package com.construction.cms.crm.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record CustomerRequest(
        String customerType,
        @NotBlank(message = "Customer name is required") String name,
        String primaryContact,
        @NotBlank(message = "Phone is required") String phone,
        String alternatePhone,
        @Email(message = "Valid email is required") String email,
        String billingAddress,
        String gstin,
        String notes
) {
}
