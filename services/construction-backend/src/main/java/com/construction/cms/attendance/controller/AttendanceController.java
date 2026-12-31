package com.construction.cms.attendance.controller;

import com.construction.cms.attendance.dto.AttendanceDtos.*;
import com.construction.cms.attendance.service.AttendanceService;
import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/attendance")
public class AttendanceController {

    private final AttendanceService attendanceService;

    public AttendanceController(AttendanceService attendanceService) {
        this.attendanceService = attendanceService;
    }

    @GetMapping("/my-active")
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'project.view')")
    public ApiResponse<AttendanceResponse> myActive(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(attendanceService.getMyActive(principal));
    }

    @PostMapping("/check-in")
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'project.view')")
    public ApiResponse<AttendanceResponse> checkIn(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestBody(required = false) CheckInRequest request
    ) {
        CheckInRequest req = request != null ? request : new CheckInRequest(null, null, null, null, null, null);
        return ApiResponse.ok("Checked in successfully", attendanceService.checkIn(principal, req));
    }

    @PostMapping(value = "/check-in-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'project.view')")
    public ApiResponse<AttendanceResponse> checkInWithPhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "employeeId", required = false) UUID employeeId,
            @RequestParam(value = "projectId", required = false) UUID projectId,
            @RequestParam("latitude") BigDecimal latitude,
            @RequestParam("longitude") BigDecimal longitude,
            @RequestParam(value = "accuracyMeters", required = false) BigDecimal accuracyMeters,
            @RequestParam(value = "placeName", required = false) String placeName,
            @RequestParam(value = "notes", required = false) String notes
    ) throws IOException {
        return ApiResponse.ok("Checked in with photo & GPS",
                attendanceService.checkInWithPhoto(
                        principal, file, employeeId, projectId, latitude, longitude, accuracyMeters, placeName, notes));
    }

    @PostMapping(value = "/{id}/check-out-photo", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'project.view')")
    public ApiResponse<AttendanceResponse> checkOutWithPhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestParam("file") MultipartFile file,
            @RequestParam("latitude") BigDecimal latitude,
            @RequestParam("longitude") BigDecimal longitude,
            @RequestParam(value = "placeName", required = false) String placeName,
            @RequestParam(value = "notes", required = false) String notes
    ) throws IOException {
        return ApiResponse.ok("Checked out with photo & GPS",
                attendanceService.checkOutWithPhoto(principal, id, file, latitude, longitude, placeName, notes));
    }

    @GetMapping("/{id}/photo/{type}")
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'employee.view', 'project.view')")
    public ResponseEntity<Resource> getPhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @PathVariable String type
    ) throws IOException {
        Path path = attendanceService.getPhotoPath(principal.getCompanyId(), id, type);
        Resource resource = new UrlResource(path.toUri());
        String contentType = Files.probeContentType(path);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType != null ? contentType : "image/jpeg"))
                .body(resource);
    }

    @PostMapping("/{id}/check-out")
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'project.view')")
    public ApiResponse<AttendanceResponse> checkOut(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody(required = false) CheckOutRequest request
    ) {
        CheckOutRequest req = request != null ? request : new CheckOutRequest(null, null, null);
        return ApiResponse.ok("Checked out successfully", attendanceService.checkOut(principal, id, req));
    }

    @PostMapping("/{id}/ping")
    @PreAuthorize("hasAnyAuthority('attendance.checkin', 'attendance.view', 'project.view')")
    public ApiResponse<AttendanceResponse> pingLocation(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody LocationPingRequest request
    ) {
        return ApiResponse.ok("Location updated", attendanceService.recordPing(principal, id, request));
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('attendance.view', 'employee.view', 'project.view')")
    public ApiResponse<List<AttendanceResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date
    ) {
        return ApiResponse.ok(attendanceService.listAttendance(principal.getCompanyId(), date));
    }

    @GetMapping("/{id}/pings")
    @PreAuthorize("hasAnyAuthority('attendance.view', 'employee.view', 'project.view')")
    public ApiResponse<List<LocationPingResponse>> listPings(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(attendanceService.listPings(principal.getCompanyId(), id));
    }
}
