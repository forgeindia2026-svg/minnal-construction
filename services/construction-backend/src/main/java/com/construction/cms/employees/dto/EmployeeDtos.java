package com.construction.cms.employees.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

public class EmployeeDtos {

    public record EmployeeRequest(
            @NotBlank String fullName,
            @NotBlank String phone,
            String email,
            @NotBlank String designation,
            String department,
            String salaryType,
            @DecimalMin("0.0") BigDecimal salaryAmount,
            UUID assignedProjectId,
            LocalDate joiningDate,
            String address,
            String notes
    ) {}

    public record UpdateEmployeeStatusRequest(@NotBlank String status) {}

    public record EmployeeResponse(
            UUID id,
            String employeeCode,
            String fullName,
            String phone,
            String email,
            String designation,
            String department,
            String salaryType,
            BigDecimal salaryAmount,
            UUID assignedProjectId,
            String assignedProjectName,
            LocalDate joiningDate,
            String address,
            String notes,
            String status,
            Instant createdAt
    ) {}
}
