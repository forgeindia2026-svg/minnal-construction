package com.construction.cms.sites.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.sites.dto.SiteDtos.*;
import com.construction.cms.sites.entity.ProjectSite;
import com.construction.cms.sites.entity.SiteIssue;
import com.construction.cms.sites.entity.SiteReport;
import com.construction.cms.sites.service.SiteOperationsService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class SiteOperationsController {

    private final SiteOperationsService siteService;

    public SiteOperationsController(SiteOperationsService siteService) {
        this.siteService = siteService;
    }

    @GetMapping("/sites")
    public ApiResponse<Page<ProjectSite>> listSites(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(siteService.listSites(principal, pageable));
    }

    @PostMapping("/sites")
    public ApiResponse<ProjectSite> createSite(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SiteRequest request
    ) {
        return ApiResponse.ok("Site created", siteService.createSite(principal.getCompanyId(), request));
    }

    @GetMapping("/sites/{id}")
    public ApiResponse<ProjectSite> getSite(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(siteService.getSite(principal.getCompanyId(), id));
    }

    @GetMapping("/site-reports")
    public ApiResponse<Page<SiteReport>> listReports(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(siteService.listReports(principal, pageable));
    }

    @DeleteMapping("/site-reports/{id}")
    @PreAuthorize("hasAuthority('site_report.create')")
    public ApiResponse<Void> deleteReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        siteService.deleteReport(principal, id);
        return ApiResponse.ok("Report deleted", null);
    }

    @PostMapping("/site-reports")
    @PreAuthorize("hasAuthority('site_report.create')")
    public ApiResponse<SiteReport> createReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SiteReportRequest request
    ) {
        return ApiResponse.ok("Daily site report created",
                siteService.createReport(principal.getCompanyId(), principal.getUserId(), request));
    }

    @GetMapping("/site-reports/{id}")
    public ApiResponse<SiteReport> getReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(siteService.getReport(principal.getCompanyId(), id));
    }

    @PostMapping("/site-reports/{id}/submit")
    @PreAuthorize("hasAuthority('site_report.create')")
    public ApiResponse<SiteReport> submitReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok("Report submitted",
                siteService.submitReport(principal.getCompanyId(), principal.getUserId(), id));
    }

    @PostMapping("/site-reports/{id}/approve")
    @PreAuthorize("hasAuthority('site_report.approve')")
    public ApiResponse<SiteReport> approveReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody(required = false) ReviewRequest request
    ) {
        return ApiResponse.ok("Report approved",
                siteService.approveReport(principal.getCompanyId(), principal.getUserId(), id, request));
    }

    @PostMapping("/site-reports/{id}/return")
    @PreAuthorize("hasAuthority('site_report.approve')")
    public ApiResponse<SiteReport> returnReport(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody(required = false) ReviewRequest request
    ) {
        return ApiResponse.ok("Report returned for correction",
                siteService.returnReport(principal.getCompanyId(), principal.getUserId(), id, request));
    }

    @GetMapping("/site-issues")
    public ApiResponse<Page<SiteIssue>> listIssues(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(siteService.listIssues(principal, pageable));
    }

    @PostMapping("/site-issues")
    public ApiResponse<SiteIssue> createIssue(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody SiteIssueRequest request
    ) {
        return ApiResponse.ok("Site issue created",
                siteService.createIssue(principal.getCompanyId(), principal.getUserId(), request));
    }

    @PatchMapping("/site-issues/{id}")
    public ApiResponse<SiteIssue> updateIssue(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @RequestBody SiteIssueUpdateRequest request
    ) {
        return ApiResponse.ok("Site issue updated",
                siteService.updateIssue(principal.getCompanyId(), id, request));
    }
}
