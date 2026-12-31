package com.construction.cms.attendance.repository;

import com.construction.cms.attendance.entity.LocationPing;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface LocationPingRepository extends JpaRepository<LocationPing, UUID> {
    List<LocationPing> findByCompanyIdAndAttendanceIdOrderByRecordedAtAsc(UUID companyId, UUID attendanceId);
    long countByCompanyIdAndAttendanceId(UUID companyId, UUID attendanceId);
}
