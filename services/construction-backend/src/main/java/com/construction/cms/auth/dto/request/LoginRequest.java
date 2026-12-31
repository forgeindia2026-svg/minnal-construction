package com.construction.cms.auth.dto.request;

import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank(message = "Email or Phone is required")
        String email,

        @NotBlank(message = "Password is required")
        String password
) {
}
