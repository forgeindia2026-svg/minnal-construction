package com.construction.cms.attendance.repository;

import com.construction.cms.attendance.entity.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface AttendanceRepository extends JpaRepository<AttendanceRecord, UUID> {
    Optional<AttendanceRecord> findFirstByCompanyIdAndUserIdAndStatusOrderByCheckInAtDesc(
            UUID companyId, UUID userId, String status);

    Optional<AttendanceRecord> findByIdAndCompanyId(UUID id, UUID companyId);

    List<AttendanceRecord> findByCompanyIdAndAttendanceDateOrderByCheckInAtDesc(
            UUID companyId, LocalDate attendanceDate);

    List<AttendanceRecord> findTop50ByCompanyIdOrderByCheckInAtDesc(UUID companyId);
}
