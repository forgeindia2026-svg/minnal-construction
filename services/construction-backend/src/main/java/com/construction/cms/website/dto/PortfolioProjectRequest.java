package com.construction.cms.website.dto;

import jakarta.validation.constraints.NotBlank;

public record PortfolioProjectRequest(
        @NotBlank(message = "Title is required") String title,
        @NotBlank(message = "Slug is required") String slug,
        @NotBlank(message = "Category is required") String category,
        String location,
        String summary,
        String description,
        String coverImageUrl,
        @NotBlank(message = "Completion status is required") String completionStatus,
        Integer completionYear,
        boolean published
) {
}
