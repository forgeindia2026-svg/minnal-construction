package com.construction.cms.projects.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class ProjectDtos {

    public record ProjectRequest(
            @NotBlank String projectName,
            @NotNull UUID customerId,
            String projectCategory,
            String description,
            String siteAddress,
            String city,
            String state,
            String pinCode,
            LocalDate startDate,
            LocalDate targetCompletionDate,
            BigDecimal approvedBudget,
            BigDecimal contractValue,
            UUID projectManagerId,
            String priority
    ) {}

    public record ProjectUpdateRequest(
            String projectName,
            String city,
            BigDecimal contractValue,
            BigDecimal approvedBudget
    ) {}

    public record ProjectResponse(
            UUID id,
            String projectCode,
            String projectName,
            UUID customerId,
            UUID quotationId,
            String projectCategory,
            String siteAddress,
            String city,
            LocalDate startDate,
            LocalDate targetCompletionDate,
            BigDecimal approvedBudget,
            BigDecimal contractValue,
            UUID projectManagerId,
            String priority,
            String status,
            Instant createdAt
    ) {}

    public record ProjectStatusRequest(@NotBlank String status) {}

    public record ProjectMemberRequest(@NotNull UUID userId, @NotBlank String projectRole) {}

    public record ProjectStageRequest(
            int stageOrder,
            @NotBlank String name,
            String description,
            LocalDate plannedStart,
            LocalDate plannedEnd
    ) {}

    public record ProjectStageUpdateRequest(
            String status,
            BigDecimal progressPercent,
            LocalDate actualStart,
            LocalDate actualEnd
    ) {}
}
