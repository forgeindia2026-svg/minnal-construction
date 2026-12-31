package com.construction.cms.attendance.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "employee_attendance")
public class AttendanceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "company_id", nullable = false)
    private UUID companyId;

    @Column(name = "employee_id")
    private UUID employeeId;

    @Column(name = "user_id")
    private UUID userId;

    @Column(name = "person_name", nullable = false, length = 200)
    private String personName;

    @Column(name = "role_label", length = 100)
    private String roleLabel;

    @Column(name = "project_id")
    private UUID projectId;

    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;

    @Column(name = "check_in_at", nullable = false)
    private Instant checkInAt = Instant.now();

    @Column(name = "check_in_lat", precision = 10, scale = 7)
    private BigDecimal checkInLat;

    @Column(name = "check_in_lng", precision = 10, scale = 7)
    private BigDecimal checkInLng;

    @Column(name = "check_in_accuracy_m", precision = 10, scale = 2)
    private BigDecimal checkInAccuracyM;

    @Column(name = "check_in_notes")
    private String checkInNotes;

    @Column(name = "check_in_photo_path", length = 500)
    private String checkInPhotoPath;

    @Column(name = "check_in_place", length = 255)
    private String checkInPlace;

    @Column(name = "check_out_at")
    private Instant checkOutAt;

    @Column(name = "check_out_lat", precision = 10, scale = 7)
    private BigDecimal checkOutLat;

    @Column(name = "check_out_lng", precision = 10, scale = 7)
    private BigDecimal checkOutLng;

    @Column(name = "check_out_notes")
    private String checkOutNotes;

    @Column(name = "check_out_photo_path", length = 500)
    private String checkOutPhotoPath;

    @Column(name = "check_out_place", length = 255)
    private String checkOutPlace;

    @Column(name = "last_lat", precision = 10, scale = 7)
    private BigDecimal lastLat;

    @Column(name = "last_lng", precision = 10, scale = 7)
    private BigDecimal lastLng;

    @Column(name = "last_ping_at")
    private Instant lastPingAt;

    @Column(nullable = false, length = 20)
    private String status = "CHECKED_IN";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public UUID getId() { return id; }
    public UUID getCompanyId() { return companyId; }
    public void setCompanyId(UUID companyId) { this.companyId = companyId; }
    public UUID getEmployeeId() { return employeeId; }
    public void setEmployeeId(UUID employeeId) { this.employeeId = employeeId; }
    public UUID getUserId() { return userId; }
    public void setUserId(UUID userId) { this.userId = userId; }
    public String getPersonName() { return personName; }
    public void setPersonName(String personName) { this.personName = personName; }
    public String getRoleLabel() { return roleLabel; }
    public void setRoleLabel(String roleLabel) { this.roleLabel = roleLabel; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public LocalDate getAttendanceDate() { return attendanceDate; }
    public void setAttendanceDate(LocalDate attendanceDate) { this.attendanceDate = attendanceDate; }
    public Instant getCheckInAt() { return checkInAt; }
    public void setCheckInAt(Instant checkInAt) { this.checkInAt = checkInAt; }
    public BigDecimal getCheckInLat() { return checkInLat; }
    public void setCheckInLat(BigDecimal checkInLat) { this.checkInLat = checkInLat; }
    public BigDecimal getCheckInLng() { return checkInLng; }
    public void setCheckInLng(BigDecimal checkInLng) { this.checkInLng = checkInLng; }
    public BigDecimal getCheckInAccuracyM() { return checkInAccuracyM; }
    public void setCheckInAccuracyM(BigDecimal checkInAccuracyM) { this.checkInAccuracyM = checkInAccuracyM; }
    public String getCheckInNotes() { return checkInNotes; }
    public void setCheckInNotes(String checkInNotes) { this.checkInNotes = checkInNotes; }
    public String getCheckInPhotoPath() { return checkInPhotoPath; }
    public void setCheckInPhotoPath(String checkInPhotoPath) { this.checkInPhotoPath = checkInPhotoPath; }
    public String getCheckInPlace() { return checkInPlace; }
    public void setCheckInPlace(String checkInPlace) { this.checkInPlace = checkInPlace; }
    public Instant getCheckOutAt() { return checkOutAt; }
    public void setCheckOutAt(Instant checkOutAt) { this.checkOutAt = checkOutAt; }
    public BigDecimal getCheckOutLat() { return checkOutLat; }
    public void setCheckOutLat(BigDecimal checkOutLat) { this.checkOutLat = checkOutLat; }
    public BigDecimal getCheckOutLng() { return checkOutLng; }
    public void setCheckOutLng(BigDecimal checkOutLng) { this.checkOutLng = checkOutLng; }
    public String getCheckOutNotes() { return checkOutNotes; }
    public void setCheckOutNotes(String checkOutNotes) { this.checkOutNotes = checkOutNotes; }
    public String getCheckOutPhotoPath() { return checkOutPhotoPath; }
    public void setCheckOutPhotoPath(String checkOutPhotoPath) { this.checkOutPhotoPath = checkOutPhotoPath; }
    public String getCheckOutPlace() { return checkOutPlace; }
    public void setCheckOutPlace(String checkOutPlace) { this.checkOutPlace = checkOutPlace; }
    public BigDecimal getLastLat() { return lastLat; }
    public void setLastLat(BigDecimal lastLat) { this.lastLat = lastLat; }
    public BigDecimal getLastLng() { return lastLng; }
    public void setLastLng(BigDecimal lastLng) { this.lastLng = lastLng; }
    public Instant getLastPingAt() { return lastPingAt; }
    public void setLastPingAt(Instant lastPingAt) { this.lastPingAt = lastPingAt; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Instant getCreatedAt() { return createdAt; }
}
