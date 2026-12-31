package com.construction.cms.attendance.service;

import com.construction.cms.attendance.dto.AttendanceDtos.*;
import com.construction.cms.attendance.entity.AttendanceRecord;
import com.construction.cms.attendance.entity.LocationPing;
import com.construction.cms.attendance.repository.AttendanceRepository;
import com.construction.cms.attendance.repository.LocationPingRepository;
import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.employees.entity.Employee;
import com.construction.cms.employees.repository.EmployeeRepository;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class AttendanceService {

    private static final Set<String> ALLOWED_MIME = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Path PHOTO_ROOT = Paths.get("uploads", "attendance-photos");

    private final AttendanceRepository attendanceRepository;
    private final LocationPingRepository pingRepository;
    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            LocationPingRepository pingRepository,
            EmployeeRepository employeeRepository,
            ProjectRepository projectRepository
    ) {
        this.attendanceRepository = attendanceRepository;
        this.pingRepository = pingRepository;
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
    }

    @Transactional(readOnly = true)
    public AttendanceResponse getMyActive(UserPrincipal principal) {
        return attendanceRepository
                .findFirstByCompanyIdAndUserIdAndStatusOrderByCheckInAtDesc(
                        principal.getCompanyId(), principal.getUserId(), "CHECKED_IN")
                .map(r -> toResponse(r, loadProjectMap(principal.getCompanyId())))
                .orElse(null);
    }

    @Transactional
    public AttendanceResponse checkIn(UserPrincipal principal, CheckInRequest req) {
        UUID companyId = principal.getCompanyId();
        boolean isEmployeeOverride = req.employeeId() != null;

        if (!isEmployeeOverride) {
            attendanceRepository
                    .findFirstByCompanyIdAndUserIdAndStatusOrderByCheckInAtDesc(
                            companyId, principal.getUserId(), "CHECKED_IN")
                    .ifPresent(existing -> {
                        throw new ApiException(HttpStatus.CONFLICT, "Already checked in. Please check out first.");
                    });
        }

        AttendanceRecord rec = new AttendanceRecord();
        rec.setCompanyId(companyId);
        rec.setAttendanceDate(LocalDate.now());
        rec.setCheckInAt(Instant.now());
        rec.setStatus("CHECKED_IN");

        if (isEmployeeOverride) {
            Employee emp = employeeRepository.findByIdAndCompanyId(req.employeeId(), companyId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found"));
            rec.setEmployeeId(emp.getId());
            rec.setPersonName(emp.getFullName());
            rec.setRoleLabel(emp.getDesignation());
            rec.setProjectId(req.projectId() != null ? req.projectId() : emp.getAssignedProjectId());
        } else {
            rec.setUserId(principal.getUserId());
            rec.setPersonName(principal.getFullName());
            rec.setRoleLabel(String.join(", ", principal.getRoleCodes()));
            rec.setProjectId(req.projectId());
        }

        rec.setCheckInLat(req.latitude());
        rec.setCheckInLng(req.longitude());
        rec.setCheckInAccuracyM(req.accuracyMeters());
        rec.setCheckInNotes(req.notes());
        rec.setLastLat(req.latitude());
        rec.setLastLng(req.longitude());
        if (req.latitude() != null && req.longitude() != null) {
            rec.setLastPingAt(rec.getCheckInAt());
        }

        AttendanceRecord saved = attendanceRepository.save(rec);

        if (req.latitude() != null && req.longitude() != null) {
            savePing(companyId, saved.getId(), req.latitude(), req.longitude(), req.accuracyMeters(), saved.getCheckInAt());
        }

        return toResponse(saved, loadProjectMap(companyId));
    }

    @Transactional
    public AttendanceResponse checkInWithPhoto(
            UserPrincipal principal,
            MultipartFile file,
            UUID employeeId,
            UUID projectId,
            BigDecimal latitude,
            BigDecimal longitude,
            BigDecimal accuracyMeters,
            String placeName,
            String notes
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Check-in selfie/photo is required");
        }
        if (latitude == null || longitude == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Live GPS location is required for Check-In");
        }

        String storedPath = storePhoto(file);
        UUID companyId = principal.getCompanyId();
        boolean isEmployeeOverride = employeeId != null;

        if (!isEmployeeOverride) {
            attendanceRepository
                    .findFirstByCompanyIdAndUserIdAndStatusOrderByCheckInAtDesc(
                            companyId, principal.getUserId(), "CHECKED_IN")
                    .ifPresent(existing -> {
                        throw new ApiException(HttpStatus.CONFLICT, "Already checked in. Please check out first.");
                    });
        }

        AttendanceRecord rec = new AttendanceRecord();
        rec.setCompanyId(companyId);
        rec.setAttendanceDate(LocalDate.now());
        rec.setCheckInAt(Instant.now());
        rec.setStatus("CHECKED_IN");

        if (isEmployeeOverride) {
            Employee emp = employeeRepository.findByIdAndCompanyId(employeeId, companyId)
                    .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found"));
            rec.setEmployeeId(emp.getId());
            rec.setPersonName(emp.getFullName());
            rec.setRoleLabel(emp.getDesignation());
            rec.setProjectId(projectId != null ? projectId : emp.getAssignedProjectId());
        } else {
            rec.setUserId(principal.getUserId());
            rec.setPersonName(principal.getFullName());
            rec.setRoleLabel(String.join(", ", principal.getRoleCodes()));
            rec.setProjectId(projectId);
        }

        rec.setCheckInLat(latitude);
        rec.setCheckInLng(longitude);
        rec.setCheckInAccuracyM(accuracyMeters);
        rec.setCheckInNotes(notes);
        rec.setCheckInPlace(placeName);
        rec.setCheckInPhotoPath(storedPath);
        rec.setLastLat(latitude);
        rec.setLastLng(longitude);
        rec.setLastPingAt(rec.getCheckInAt());

        AttendanceRecord saved = attendanceRepository.save(rec);
        savePing(companyId, saved.getId(), latitude, longitude, accuracyMeters, saved.getCheckInAt());
        return toResponse(saved, loadProjectMap(companyId));
    }

    @Transactional
    public AttendanceResponse checkOutWithPhoto(
            UserPrincipal principal,
            UUID attendanceId,
            MultipartFile file,
            BigDecimal latitude,
            BigDecimal longitude,
            String placeName,
            String notes
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Check-out photo is required");
        }
        if (latitude == null || longitude == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Live GPS location is required for Check-Out");
        }

        UUID companyId = principal.getCompanyId();
        AttendanceRecord rec = attendanceRepository.findByIdAndCompanyId(attendanceId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Attendance record not found"));

        if (!"CHECKED_IN".equals(rec.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Already checked out");
        }

        String storedPath = storePhoto(file);
        Instant now = Instant.now();
        rec.setCheckOutAt(now);
        rec.setCheckOutLat(latitude);
        rec.setCheckOutLng(longitude);
        rec.setCheckOutNotes(notes);
        rec.setCheckOutPlace(placeName);
        rec.setCheckOutPhotoPath(storedPath);
        rec.setLastLat(latitude);
        rec.setLastLng(longitude);
        rec.setLastPingAt(now);
        rec.setStatus("CHECKED_OUT");

        AttendanceRecord saved = attendanceRepository.save(rec);
        savePing(companyId, rec.getId(), latitude, longitude, null, now);
        return toResponse(saved, loadProjectMap(companyId));
    }

    @Transactional(readOnly = true)
    public Path getPhotoPath(UUID companyId, UUID attendanceId, String type) {
        AttendanceRecord rec = attendanceRepository.findByIdAndCompanyId(attendanceId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Attendance record not found"));
        String pathStr = "out".equalsIgnoreCase(type) ? rec.getCheckOutPhotoPath() : rec.getCheckInPhotoPath();
        if (pathStr == null || pathStr.isBlank()) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Photo not found");
        }
        Path path = Paths.get(pathStr);
        if (!Files.exists(path)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Photo file missing");
        }
        return path;
    }

    private String storePhoto(MultipartFile file) throws IOException {
        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_MIME.contains(contentType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG, or WEBP images are allowed");
        }
        Files.createDirectories(PHOTO_ROOT);
        String ext = contentType.equals("image/png") ? ".png" : contentType.equals("image/webp") ? ".webp" : ".jpg";
        Path target = PHOTO_ROOT.resolve(UUID.randomUUID() + ext);
        Files.copy(file.getInputStream(), target);
        return target.toString();
    }

    @Transactional
    public AttendanceResponse checkOut(UserPrincipal principal, UUID attendanceId, CheckOutRequest req) {
        UUID companyId = principal.getCompanyId();
        AttendanceRecord rec = attendanceRepository.findByIdAndCompanyId(attendanceId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Attendance record not found"));

        if (!"CHECKED_IN".equals(rec.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Already checked out");
        }

        Instant now = Instant.now();
        rec.setCheckOutAt(now);
        rec.setCheckOutLat(req.latitude());
        rec.setCheckOutLng(req.longitude());
        rec.setCheckOutNotes(req.notes());
        rec.setStatus("CHECKED_OUT");

        if (req.latitude() != null && req.longitude() != null) {
            rec.setLastLat(req.latitude());
            rec.setLastLng(req.longitude());
            rec.setLastPingAt(now);
            savePing(companyId, rec.getId(), req.latitude(), req.longitude(), null, now);
        }

        AttendanceRecord saved = attendanceRepository.save(rec);
        return toResponse(saved, loadProjectMap(companyId));
    }

    @Transactional
    public AttendanceResponse recordPing(UserPrincipal principal, UUID attendanceId, LocationPingRequest req) {
        UUID companyId = principal.getCompanyId();
        AttendanceRecord rec = attendanceRepository.findByIdAndCompanyId(attendanceId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Attendance record not found"));

        if (!"CHECKED_IN".equals(rec.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot track location after check-out");
        }

        Instant now = Instant.now();
        rec.setLastLat(req.latitude());
        rec.setLastLng(req.longitude());
        rec.setLastPingAt(now);
        attendanceRepository.save(rec);

        savePing(companyId, rec.getId(), req.latitude(), req.longitude(), req.accuracyMeters(), now);
        return toResponse(rec, loadProjectMap(companyId));
    }

    @Transactional(readOnly = true)
    public List<AttendanceResponse> listAttendance(UUID companyId, LocalDate date) {
        List<AttendanceRecord> list = (date != null)
                ? attendanceRepository.findByCompanyIdAndAttendanceDateOrderByCheckInAtDesc(companyId, date)
                : attendanceRepository.findTop50ByCompanyIdOrderByCheckInAtDesc(companyId);
        Map<UUID, String> projectNames = loadProjectMap(companyId);
        return list.stream().map(r -> toResponse(r, projectNames)).toList();
    }

    @Transactional(readOnly = true)
    public List<LocationPingResponse> listPings(UUID companyId, UUID attendanceId) {
        attendanceRepository.findByIdAndCompanyId(attendanceId, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Attendance record not found"));
        return pingRepository.findByCompanyIdAndAttendanceIdOrderByRecordedAtAsc(companyId, attendanceId)
                .stream()
                .map(p -> new LocationPingResponse(
                        p.getId(), p.getLatitude(), p.getLongitude(), p.getAccuracyM(), p.getRecordedAt()))
                .toList();
    }

    private void savePing(UUID companyId, UUID attendanceId, BigDecimal lat, BigDecimal lng, BigDecimal acc, Instant at) {
        LocationPing ping = new LocationPing();
        ping.setCompanyId(companyId);
        ping.setAttendanceId(attendanceId);
        ping.setLatitude(lat);
        ping.setLongitude(lng);
        ping.setAccuracyM(acc);
        ping.setRecordedAt(at);
        pingRepository.save(ping);
    }

    private Map<UUID, String> loadProjectMap(UUID companyId) {
        return projectRepository.findAll().stream()
                .filter(p -> p.getCompanyId().equals(companyId))
                .collect(Collectors.toMap(Project::getId, Project::getProjectName, (a, b) -> a));
    }

    private AttendanceResponse toResponse(AttendanceRecord r, Map<UUID, String> projectNames) {
        Instant end = r.getCheckOutAt() != null ? r.getCheckOutAt() : Instant.now();
        long mins = Math.max(0, Duration.between(r.getCheckInAt(), end).toMinutes());
        long pings = pingRepository.countByCompanyIdAndAttendanceId(r.getCompanyId(), r.getId());
        return new AttendanceResponse(
                r.getId(),
                r.getEmployeeId(),
                r.getUserId(),
                r.getPersonName(),
                r.getRoleLabel(),
                r.getProjectId(),
                r.getProjectId() != null ? projectNames.get(r.getProjectId()) : null,
                r.getAttendanceDate(),
                r.getCheckInAt(),
                r.getCheckInLat(),
                r.getCheckInLng(),
                r.getCheckInAccuracyM(),
                r.getCheckInNotes(),
                r.getCheckInPlace(),
                r.getCheckInPhotoPath() != null && !r.getCheckInPhotoPath().isBlank(),
                r.getCheckOutAt(),
                r.getCheckOutLat(),
                r.getCheckOutLng(),
                r.getCheckOutNotes(),
                r.getCheckOutPlace(),
                r.getCheckOutPhotoPath() != null && !r.getCheckOutPhotoPath().isBlank(),
                r.getLastLat(),
                r.getLastLng(),
                r.getLastPingAt(),
                r.getStatus(),
                mins,
                pings
        );
    }
}
