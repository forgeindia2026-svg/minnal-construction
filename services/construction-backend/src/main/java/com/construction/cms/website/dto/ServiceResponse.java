package com.construction.cms.website.dto;

import java.util.UUID;

public record ServiceResponse(
        UUID id,
        String title,
        String slug,
        String summary,
        String description,
        int displayOrder,
        boolean published
) {
}
