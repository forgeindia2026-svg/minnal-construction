package com.construction.cms.crm.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public record EnquiryActionsDto() {
    public record AssignRequest(@NotNull UUID assignedTo) {}
    public record StatusRequest(@NotBlank String status) {}
    public record FollowupRequest(@NotBlank String notes, LocalDate nextFollowupDate) {}
    public record SiteVisitRequest(
            @NotBlank String proposedSite,
            @NotNull Instant scheduledAt,
            UUID assignedStaffId,
            String observations
    ) {}
}
