package com.construction.cms.employees.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.employees.dto.EmployeeDtos.EmployeeRequest;
import com.construction.cms.employees.dto.EmployeeDtos.EmployeeResponse;
import com.construction.cms.employees.entity.Employee;
import com.construction.cms.employees.repository.EmployeeRepository;
import com.construction.cms.projects.entity.Project;
import com.construction.cms.projects.repository.ProjectRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final ProjectRepository projectRepository;

    public EmployeeService(EmployeeRepository employeeRepository, ProjectRepository projectRepository) {
        this.employeeRepository = employeeRepository;
        this.projectRepository = projectRepository;
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> listEmployees(UUID companyId) {
        List<Employee> employees = employeeRepository.findByCompanyIdOrderByCreatedAtDesc(companyId);
        Map<UUID, String> projectNames = projectRepository.findAll().stream()
                .filter(p -> p.getCompanyId().equals(companyId))
                .collect(Collectors.toMap(Project::getId, Project::getProjectName, (a, b) -> a));
        return employees.stream().map(e -> toResponse(e, projectNames)).toList();
    }

    @Transactional
    public EmployeeResponse createEmployee(UUID companyId, UUID userId, EmployeeRequest req) {
        long nextSeq = employeeRepository.countByCompanyId(companyId) + 1;
        Employee employee = new Employee();
        employee.setCompanyId(companyId);
        employee.setEmployeeCode(String.format("EMP-%05d", nextSeq));
        employee.setCreatedBy(userId);
        applyFields(employee, userId, req);
        Employee saved = employeeRepository.save(employee);
        return toResponse(saved, loadProjectMap(companyId, saved.getAssignedProjectId()));
    }

    @Transactional
    public EmployeeResponse updateEmployee(UUID companyId, UUID userId, UUID id, EmployeeRequest req) {
        Employee employee = employeeRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found"));
        applyFields(employee, userId, req);
        Employee saved = employeeRepository.save(employee);
        return toResponse(saved, loadProjectMap(companyId, saved.getAssignedProjectId()));
    }

    @Transactional
    public EmployeeResponse updateStatus(UUID companyId, UUID userId, UUID id, String status) {
        Employee employee = employeeRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found"));
        employee.setStatus(status.toUpperCase());
        employee.setUpdatedAt(Instant.now());
        employee.setUpdatedBy(userId);
        Employee saved = employeeRepository.save(employee);
        return toResponse(saved, loadProjectMap(companyId, saved.getAssignedProjectId()));
    }

    private void applyFields(Employee e, UUID userId, EmployeeRequest req) {
        e.setFullName(req.fullName().trim());
        e.setPhone(req.phone().trim());
        e.setEmail(req.email() != null && !req.email().isBlank() ? req.email().trim() : null);
        e.setDesignation(req.designation().trim());
        e.setDepartment(req.department() != null && !req.department().isBlank() ? req.department().trim() : "SITE_OPERATIONS");
        e.setSalaryType(req.salaryType() != null && !req.salaryType().isBlank() ? req.salaryType().trim().toUpperCase() : "MONTHLY");
        e.setSalaryAmount(req.salaryAmount() != null ? req.salaryAmount() : BigDecimal.ZERO);
        e.setAssignedProjectId(req.assignedProjectId());
        e.setJoiningDate(req.joiningDate());
        e.setAddress(req.address());
        e.setNotes(req.notes());
        e.setUpdatedAt(Instant.now());
        e.setUpdatedBy(userId);
    }

    private Map<UUID, String> loadProjectMap(UUID companyId, UUID projectId) {
        if (projectId == null) return Map.of();
        return projectRepository.findByIdAndCompanyId(projectId, companyId)
                .map(p -> Map.of(p.getId(), p.getProjectName()))
                .orElse(Map.of());
    }

    private EmployeeResponse toResponse(Employee e, Map<UUID, String> projectNames) {
        return new EmployeeResponse(
                e.getId(),
                e.getEmployeeCode(),
                e.getFullName(),
                e.getPhone(),
                e.getEmail(),
                e.getDesignation(),
                e.getDepartment(),
                e.getSalaryType(),
                e.getSalaryAmount(),
                e.getAssignedProjectId(),
                e.getAssignedProjectId() != null ? projectNames.get(e.getAssignedProjectId()) : null,
                e.getJoiningDate(),
                e.getAddress(),
                e.getNotes(),
                e.getStatus(),
                e.getCreatedAt()
        );
    }
}
