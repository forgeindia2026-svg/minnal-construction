package com.construction.cms.portal.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public class CustomerPortalDtos {

    public record PortalStageItem(
            UUID id,
            int stageOrder,
            String name,
            String description,
            String status,
            int progressPercent
    ) {}

    public record PortalPaymentItem(
            UUID id,
            LocalDate paymentDate,
            BigDecimal amount,
            String paymentMethod,
            String referenceNumber
    ) {}

    public record PortalPhotoItem(
            UUID id,
            String fileName,
            String caption
    ) {}

    public record PortalDailyUpdateItem(
            UUID id,
            LocalDate reportDate,
            String weather,
            String workSummary,
            int workforceCount,
            List<PortalPhotoItem> photos
    ) {}

    public record CustomerPortalResponse(
            String projectCode,
            String projectName,
            String customerName,
            String projectCategory,
            String city,
            String siteAddress,
            String status,
            LocalDate startDate,
            LocalDate targetCompletionDate,
            int overallProgressPercent,
            BigDecimal contractValue,
            BigDecimal totalPaidByCustomer,
            BigDecimal balancePending,
            List<PortalStageItem> stages,
            List<PortalPaymentItem> payments,
            List<PortalDailyUpdateItem> dailyUpdates
    ) {}
}
