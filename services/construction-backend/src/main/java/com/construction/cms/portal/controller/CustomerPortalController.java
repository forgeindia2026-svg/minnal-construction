package com.construction.cms.portal.controller;

import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.portal.dto.CustomerPortalDtos.CustomerPortalResponse;
import com.construction.cms.portal.service.CustomerPortalService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class CustomerPortalController {

    private final CustomerPortalService portalService;

    public CustomerPortalController(CustomerPortalService portalService) {
        this.portalService = portalService;
    }

    @GetMapping("/projects/{projectId}/portal-token")
    @PreAuthorize("hasAuthority('project.view')")
    public ApiResponse<Map<String, String>> getPortalToken(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID projectId
    ) {
        String token = portalService.ensurePortalToken(principal.getCompanyId(), projectId);
        return ApiResponse.ok(Map.of("portalToken", token));
    }

    @GetMapping("/public/portal/by-token/{token}")
    public ApiResponse<CustomerPortalResponse> getByToken(@PathVariable String token) {
        return ApiResponse.ok(portalService.getByToken(token));
    }

    @GetMapping("/public/portal/lookup")
    public ApiResponse<CustomerPortalResponse> lookup(
            @RequestParam(required = false) String projectCode,
            @RequestParam String phone
    ) {
        if (projectCode != null && !projectCode.isBlank()) {
            return ApiResponse.ok(portalService.lookupByCodeAndPhone(projectCode, phone));
        }
        return ApiResponse.ok(portalService.lookupByPhone(phone));
    }

    @GetMapping("/public/portal/photos/{photoId}")
    public ResponseEntity<Resource> getApprovedPhoto(@PathVariable UUID photoId) throws IOException {
        String stored = portalService.getApprovedReportPhotoStoredPath(photoId);
        if (stored.startsWith("http")) {
            return ResponseEntity.status(org.springframework.http.HttpStatus.FOUND)
                    .location(java.net.URI.create(stored))
                    .build();
        }
        Path path = java.nio.file.Paths.get(stored);
        Resource resource = new UrlResource(path.toUri());
        String contentType = Files.probeContentType(path);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType != null ? contentType : "image/jpeg"))
                .body(resource);
    }
}
