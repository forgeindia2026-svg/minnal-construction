package com.construction.cms.attendance.dto;

import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class AttendanceDtos {

    public record CheckInRequest(
            UUID employeeId,
            UUID projectId,
            BigDecimal latitude,
            BigDecimal longitude,
            BigDecimal accuracyMeters,
            String notes
    ) {}

    public record CheckOutRequest(
            BigDecimal latitude,
            BigDecimal longitude,
            String notes
    ) {}

    public record LocationPingRequest(
            @NotNull BigDecimal latitude,
            @NotNull BigDecimal longitude,
            BigDecimal accuracyMeters
    ) {}

    public record AttendanceResponse(
            UUID id,
            UUID employeeId,
            UUID userId,
            String personName,
            String roleLabel,
            UUID projectId,
            String projectName,
            LocalDate attendanceDate,
            Instant checkInAt,
            BigDecimal checkInLat,
            BigDecimal checkInLng,
            BigDecimal checkInAccuracyM,
            String checkInNotes,
            String checkInPlace,
            boolean hasCheckInPhoto,
            Instant checkOutAt,
            BigDecimal checkOutLat,
            BigDecimal checkOutLng,
            String checkOutNotes,
            String checkOutPlace,
            boolean hasCheckOutPhoto,
            BigDecimal lastLat,
            BigDecimal lastLng,
            Instant lastPingAt,
            String status,
            long workedMinutes,
            long pingCount
    ) {}

    public record LocationPingResponse(
            UUID id,
            BigDecimal latitude,
            BigDecimal longitude,
            BigDecimal accuracyMeters,
            Instant recordedAt
    ) {}
}
