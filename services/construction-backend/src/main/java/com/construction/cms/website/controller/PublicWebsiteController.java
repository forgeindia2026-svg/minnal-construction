package com.construction.cms.website.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.finance.entity.ErpRecord;
import com.construction.cms.finance.repository.ErpRecordRepository;
import com.construction.cms.website.dto.*;
import com.construction.cms.website.service.WebsiteService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/public")
public class PublicWebsiteController {

    private final WebsiteService websiteService;
    private final ErpRecordRepository erpRepo;

    public PublicWebsiteController(WebsiteService websiteService, ErpRecordRepository erpRepo) {
        this.websiteService = websiteService;
        this.erpRepo = erpRepo;
    }

    public record PublicFaqDto(UUID id, String q, String a) {}

    @GetMapping("/faqs")
    public ApiResponse<List<PublicFaqDto>> getFaqs() {
        List<PublicFaqDto> faqs = erpRepo.findByRecordTypeOrderByCreatedAtAsc("WEBSITE_FAQ").stream()
                .map(r -> new PublicFaqDto(r.getId(), r.getTitle(), r.getNotes() != null ? r.getNotes() : ""))
                .toList();
        return ApiResponse.ok(faqs);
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
