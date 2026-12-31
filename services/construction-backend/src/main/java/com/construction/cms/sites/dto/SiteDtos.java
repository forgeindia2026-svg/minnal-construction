package com.construction.cms.sites.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.util.UUID;

public class SiteDtos {

    public record SiteRequest(
            @NotNull UUID projectId,
            @NotBlank String siteName,
            String address,
            UUID siteEngineerId
    ) {}

    public record SiteReportRequest(
            @NotNull UUID projectId,
            @NotNull UUID siteId,
            @NotNull LocalDate reportDate,
            String weather,
            @NotBlank String workSummary,
            int workforceCount,
            String delaysAndReasons,
            String safetyObservations,
            String nextDayPlan
    ) {}

    public record ReviewRequest(String comments) {}

    public record SiteIssueRequest(
            @NotNull UUID projectId,
            UUID siteId,
            @NotBlank String category,
            String severity,
            @NotBlank String description,
            UUID assignedTo,
            LocalDate dueDate
    ) {}

    public record SiteIssueUpdateRequest(
            String status,
            String correctiveAction
    ) {}
}
