package com.construction.cms.website.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.website.dto.*;
import com.construction.cms.website.service.WebsiteService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public")
public class PublicWebsiteController {

    private final WebsiteService websiteService;

    public PublicWebsiteController(WebsiteService websiteService) {
        this.websiteService = websiteService;
    }

    @GetMapping("/services")
    public ApiResponse<List<ServiceResponse>> getServices() {
        return ApiResponse.ok(websiteService.getPublishedServices());
    }

    @GetMapping("/projects")
    public ApiResponse<List<PortfolioProjectResponse>> getProjects() {
        return ApiResponse.ok(websiteService.getPublishedProjects());
    }

    @GetMapping("/projects/{slug}")
    public ApiResponse<PortfolioProjectResponse> getProjectBySlug(@PathVariable String slug) {
        return ApiResponse.ok(websiteService.getPublishedProjectBySlug(slug));
    }

    @PostMapping("/enquiries")
    public ApiResponse<PublicEnquiryResponse> submitEnquiry(@Valid @RequestBody PublicEnquiryRequest request) {
        return ApiResponse.ok("Enquiry received", websiteService.submitPublicEnquiry(request));
    }
}
