package com.construction.cms.sites.controller;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.common.storage.CloudinaryStorageService;
import com.construction.cms.portal.service.SiteNotificationService;
import com.construction.cms.sites.entity.SiteReport;
import com.construction.cms.sites.entity.SiteReportPhoto;
import com.construction.cms.sites.repository.SiteReportPhotoRepository;
import com.construction.cms.sites.service.SiteOperationsService;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
public class SiteReportPhotoController {

    private static final Set<String> ALLOWED_MIME = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Path UPLOAD_ROOT = Paths.get("uploads", "site-photos");

    private final SiteReportPhotoRepository photoRepo;
    private final SiteOperationsService siteService;
    private final SiteNotificationService notificationService;
    private final CloudinaryStorageService cloudinary;

    public SiteReportPhotoController(
            SiteReportPhotoRepository photoRepo,
            SiteOperationsService siteService,
            SiteNotificationService notificationService,
            CloudinaryStorageService cloudinary
    ) {
        this.photoRepo = photoRepo;
        this.siteService = siteService;
        this.notificationService = notificationService;
        this.cloudinary = cloudinary;
    }

    @GetMapping("/site-reports/{reportId}/photos")
    public ApiResponse<List<SiteReportPhoto>> listPhotos(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID reportId
    ) {
        siteService.getReport(principal.getCompanyId(), reportId);
        return ApiResponse.ok(photoRepo.findByCompanyIdAndSiteReportIdOrderByCreatedAtDesc(
                principal.getCompanyId(), reportId));
    }

    @PostMapping(value = "/site-reports/{reportId}/photos", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ApiResponse<SiteReportPhoto> uploadPhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID reportId,
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "caption", required = false) String caption
    ) throws IOException {
        siteService.getReport(principal.getCompanyId(), reportId);

        String contentType = file.getContentType();
        String orig = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (contentType == null || contentType.equals("application/octet-stream")) {
            if (orig.endsWith(".png")) contentType = "image/png";
            else if (orig.endsWith(".webp")) contentType = "image/webp";
            else contentType = "image/jpeg";
        }
        if (file.isEmpty() || !ALLOWED_MIME.contains(contentType)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only JPEG, PNG, or WEBP images are allowed");
        }

        String ext = contentType.equals("image/png") ? ".png" : contentType.equals("image/webp") ? ".webp" : ".jpg";
        String storedName = UUID.randomUUID() + ext;
        String storedPath;
        if (cloudinary.isEnabled()) {
            storedPath = cloudinary.upload(file, "minnal/site-photos");
        } else {
            Files.createDirectories(UPLOAD_ROOT);
            Path target = UPLOAD_ROOT.resolve(storedName);
            Files.copy(file.getInputStream(), target);
            storedPath = target.toString();
        }

        SiteReportPhoto photo = new SiteReportPhoto();
        photo.setCompanyId(principal.getCompanyId());
        photo.setSiteReportId(reportId);
        photo.setFileName(file.getOriginalFilename() != null ? file.getOriginalFilename() : storedName);
        photo.setStoredPath(storedPath);
        photo.setMimeType(contentType);
        photo.setFileSize(file.getSize());
        photo.setCaption(caption);
        photo.setUploadedBy(principal.getUserId());

        SiteReport report = siteService.getReport(principal.getCompanyId(), reportId);
        SiteReportPhoto saved = photoRepo.save(photo);
        boolean isEvening = caption != null && caption.toUpperCase().contains("EVENING");
        String alertType = isEvening ? "EVENING_PROOF" : "MORNING_PROOF";
        String title = isEvening ? "Evening Site Work Completed" : "Morning Workers Check-in Proof";
        String msg = (caption != null && !caption.isBlank() ? caption + " • " : "") + report.getWorkSummary();
        try {
            notificationService.notifyProjectCustomer(report.getProjectId(), alertType, title, msg);
        } catch (Exception ignored) {
            // Notification failure must not block photo upload
        }
        return ApiResponse.ok("Photo uploaded", saved);
    }

    @GetMapping("/site-report-photos/{photoId}/file")
    public ResponseEntity<Resource> viewPhoto(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID photoId
    ) throws IOException {
        SiteReportPhoto photo = photoRepo.findByIdAndCompanyId(photoId, principal.getCompanyId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Photo not found"));

        if (photo.getStoredPath() != null && photo.getStoredPath().startsWith("http")) {
            byte[] bytes = new org.springframework.web.client.RestTemplate().getForObject(photo.getStoredPath(), byte[].class);
            if (bytes == null) {
                throw new ApiException(HttpStatus.BAD_GATEWAY, "Failed to load remote photo");
            }
            return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(photo.getMimeType()))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + photo.getFileName() + "\"")
                    .body(new org.springframework.core.io.ByteArrayResource(bytes));
        }
        Path path = Paths.get(photo.getStoredPath());
        if (!Files.exists(path)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Photo file missing on disk");
        }
        Resource resource = new UrlResource(path.toUri());
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(photo.getMimeType()))
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + photo.getFileName() + "\"")
                .body(resource);
    }
}
