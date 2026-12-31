package com.construction.cms.crm.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.crm.dto.CustomerResponse;
import com.construction.cms.crm.dto.EnquiryActionsDto.*;
import com.construction.cms.crm.dto.EnquiryResponse;
import com.construction.cms.crm.entity.EnquiryFollowup;
import com.construction.cms.crm.entity.SiteVisit;
import com.construction.cms.crm.service.CrmService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/enquiries")
public class EnquiryController {

    private final CrmService crmService;

    public EnquiryController(CrmService crmService) {
        this.crmService = crmService;
    }

    @GetMapping
    public ApiResponse<Page<EnquiryResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(crmService.listEnquiries(principal.getCompanyId(), pageable));
    }

    @GetMapping("/{id}")
    public ApiResponse<EnquiryResponse> get(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(crmService.getEnquiry(principal.getCompanyId(), id));
    }

    @PostMapping("/{id}/assign")
    public ApiResponse<EnquiryResponse> assign(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody AssignRequest request
    ) {
        return ApiResponse.ok("Enquiry assigned", crmService.assignEnquiry(principal.getCompanyId(), id, request));
    }

    @PatchMapping("/{id}/status")
    public ApiResponse<EnquiryResponse> updateStatus(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody StatusRequest request
    ) {
        return ApiResponse.ok("Status updated", crmService.updateEnquiryStatus(principal.getCompanyId(), id, request));
    }

    @GetMapping("/{id}/follow-ups")
    public ApiResponse<List<EnquiryFollowup>> listFollowups(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(crmService.listFollowups(principal.getCompanyId(), id));
    }

    @PostMapping("/{id}/follow-ups")
    public ApiResponse<EnquiryFollowup> addFollowup(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody FollowupRequest request
    ) {
        return ApiResponse.ok("Follow-up recorded",
                crmService.addFollowup(principal.getCompanyId(), principal.getUserId(), id, request));
    }

    @GetMapping("/{id}/site-visits")
    public ApiResponse<List<SiteVisit>> listVisits(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(crmService.listSiteVisits(principal.getCompanyId(), id));
    }

    @PostMapping("/{id}/site-visits")
    public ApiResponse<SiteVisit> scheduleVisit(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody SiteVisitRequest request
    ) {
        return ApiResponse.ok("Site visit scheduled",
                crmService.scheduleSiteVisit(principal.getCompanyId(), id, request));
    }

    @PostMapping("/{id}/convert-to-customer")
    public ApiResponse<CustomerResponse> convertToCustomer(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok("Enquiry converted to customer",
                crmService.convertEnquiryToCustomer(principal.getCompanyId(), principal.getUserId(), id));
    }
}
