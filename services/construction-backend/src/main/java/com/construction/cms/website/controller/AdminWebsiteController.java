package com.construction.cms.website.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.website.dto.*;
import com.construction.cms.website.service.WebsiteService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/admin/website")
@PreAuthorize("hasAuthority('website.manage')")
public class AdminWebsiteController {

    private final WebsiteService websiteService;

    public AdminWebsiteController(WebsiteService websiteService) {
        this.websiteService = websiteService;
    }

    @PostMapping("/services")
    public ApiResponse<ServiceResponse> createService(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody ServiceRequest request
    ) {
        return ApiResponse.ok("Service created", websiteService.createService(principal.getCompanyId(), request));
    }

    @PostMapping("/portfolio-projects")
    public ApiResponse<PortfolioProjectResponse> createPortfolioProject(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody PortfolioProjectRequest request
    ) {
        return ApiResponse.ok("Portfolio project created",
                websiteService.createPortfolioProject(principal.getCompanyId(), request));
    }
}
