package com.construction.cms.employees.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.employees.dto.EmployeeDtos.*;
import com.construction.cms.employees.service.EmployeeService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/employees")
public class EmployeeController {

    private final EmployeeService employeeService;

    public EmployeeController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('employee.view', 'employee.manage', 'project.view')")
    public ApiResponse<List<EmployeeResponse>> list(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(employeeService.listEmployees(principal.getCompanyId()));
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('employee.manage', 'user.manage')")
    public ApiResponse<EmployeeResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody EmployeeRequest request
    ) {
        return ApiResponse.ok("Employee added",
                employeeService.createEmployee(principal.getCompanyId(), principal.getUserId(), request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('employee.manage', 'user.manage')")
    public ApiResponse<EmployeeResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody EmployeeRequest request
    ) {
        return ApiResponse.ok("Employee updated",
                employeeService.updateEmployee(principal.getCompanyId(), principal.getUserId(), id, request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyAuthority('employee.manage', 'user.manage')")
    public ApiResponse<EmployeeResponse> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody UpdateEmployeeStatusRequest request
    ) {
        return ApiResponse.ok("Employee status updated",
                employeeService.updateStatus(principal.getCompanyId(), principal.getUserId(), id, request.status()));
    }
}
