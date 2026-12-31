package com.construction.cms.quotations.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.quotations.dto.QuotationDtos.*;
import com.construction.cms.quotations.service.QuotationService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/quotations")
public class QuotationController {

    private final QuotationService quotationService;

    public QuotationController(QuotationService quotationService) {
        this.quotationService = quotationService;
    }

    @GetMapping
    public ApiResponse<Page<QuotationResponse>> list(
            @AuthenticationPrincipal UserPrincipal principal,
            Pageable pageable
    ) {
        return ApiResponse.ok(quotationService.list(principal.getCompanyId(), pageable));
    }

    @PostMapping
    public ApiResponse<QuotationResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody QuotationRequest request
    ) {
        return ApiResponse.ok("Quotation created",
                quotationService.create(principal.getCompanyId(), principal.getUserId(), request));
    }

    @GetMapping("/{id}")
    public ApiResponse<QuotationResponse> get(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok(quotationService.get(principal.getCompanyId(), id));
    }

    @PostMapping("/{id}/revisions")
    public ApiResponse<QuotationResponse> createRevision(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody QuotationRequest request
    ) {
        return ApiResponse.ok("Quotation revision created",
                quotationService.createRevision(principal.getCompanyId(), principal.getUserId(), id, request));
    }

    @PostMapping("/{id}/submit-review")
    public ApiResponse<QuotationResponse> submitReview(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok("Submitted for review",
                quotationService.transition(principal.getCompanyId(), principal.getUserId(), id, "DRAFT", "IN_REVIEW"));
    }

    @PostMapping("/{id}/approve")
    public ApiResponse<QuotationResponse> approve(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok("Quotation approved",
                quotationService.transition(principal.getCompanyId(), principal.getUserId(), id, "IN_REVIEW", "APPROVED"));
    }

    @PostMapping("/{id}/send")
    public ApiResponse<QuotationResponse> send(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok("Quotation sent",
                quotationService.transition(principal.getCompanyId(), principal.getUserId(), id, "APPROVED", "SENT"));
    }

    @PostMapping("/{id}/accept")
    public ApiResponse<QuotationResponse> accept(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        return ApiResponse.ok("Quotation accepted",
                quotationService.transition(principal.getCompanyId(), principal.getUserId(), id, "SENT", "ACCEPTED"));
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> deleteDraft(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) {
        quotationService.deleteDraft(principal.getCompanyId(), id);
        return ApiResponse.ok("Draft quotation deleted", null);
    }

    @PostMapping("/{id}/convert-to-project")
    public ApiResponse<Map<String, UUID>> convertToProject(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id,
            @Valid @RequestBody ConvertToProjectRequest request
    ) {
        UUID projectId = quotationService.convertToProject(
                principal.getCompanyId(), principal.getUserId(), id, request);
        return ApiResponse.ok("Project created from quotation", Map.of("projectId", projectId));
    }
}
