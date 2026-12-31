package com.construction.cms.employees.repository;

import com.construction.cms.employees.entity.Employee;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface EmployeeRepository extends JpaRepository<Employee, UUID> {
    List<Employee> findByCompanyIdOrderByCreatedAtDesc(UUID companyId);
    Optional<Employee> findByIdAndCompanyId(UUID id, UUID companyId);
    long countByCompanyId(UUID companyId);
}
