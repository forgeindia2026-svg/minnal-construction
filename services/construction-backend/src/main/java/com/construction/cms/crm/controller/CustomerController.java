package com.construction.cms.crm.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.crm.dto.CustomerRequest;
import com.construction.cms.crm.dto.CustomerResponse;
import com.construction.cms.crm.service.CrmService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/customers")
public class CustomerController {

    private final CrmService crmService;

    public CustomerController(CrmService crmService) {
        this.crmService = crmService;
    }

    @GetMapping
    public ApiResponse<Page<CustomerResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(crmService.listCustomers(principal.getCompanyId(), pageable));
    }

    @PostMapping
    public ApiResponse<CustomerResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody CustomerRequest request
    ) {
        return ApiResponse.ok("Customer created",
                crmService.createCustomer(principal.getCompanyId(), principal.getUserId(), request));
    }

    @GetMapping("/{id}")
    public ApiResponse<CustomerResponse> get(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(crmService.getCustomer(principal.getCompanyId(), id));
    }

    @PutMapping("/{id}")
    public ApiResponse<CustomerResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody CustomerRequest request
    ) {
        return ApiResponse.ok("Customer updated",
                crmService.updateCustomer(principal.getCompanyId(), principal.getUserId(), id, request));
    }
}
