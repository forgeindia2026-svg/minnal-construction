package com.construction.cms.website.dto;

import jakarta.validation.constraints.NotBlank;

public record ServiceRequest(
        @NotBlank(message = "Title is required") String title,
        @NotBlank(message = "Slug is required") String slug,
        String summary,
        String description,
        int displayOrder,
        boolean published
) {
}
