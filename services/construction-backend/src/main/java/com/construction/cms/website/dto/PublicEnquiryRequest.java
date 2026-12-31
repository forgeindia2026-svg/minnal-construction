package com.construction.cms.website.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;

public record PublicEnquiryRequest(
        @NotBlank(message = "Full name is required") String fullName,
        @NotBlank(message = "Phone is required") String phone,
        @Email(message = "Valid email is required") String email,
        String location,
        String serviceType,
        String propertyType,
        BigDecimal approxArea,
        String budgetRange,
        String expectedStartPeriod,
        String description,
        boolean consentContact
) {
}
