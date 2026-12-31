package com.construction.cms.website.dto;

import java.util.UUID;

public record PortfolioProjectResponse(
        UUID id,
        String title,
        String slug,
        String category,
        String location,
        String summary,
        String description,
        String coverImageUrl,
        String completionStatus,
        Integer completionYear,
        boolean published
) {
}
