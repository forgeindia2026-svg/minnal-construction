package com.construction.cms.website.controller;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.response.ApiResponse;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.common.storage.CloudinaryStorageService;
import com.construction.cms.website.entity.PortfolioReel;
import com.construction.cms.website.entity.PortfolioReelComment;
import com.construction.cms.website.repository.PortfolioReelCommentRepository;
import com.construction.cms.website.repository.PortfolioReelRepository;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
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
public class PortfolioReelController {

    private static final Set<String> VIDEO_MIME = Set.of("video/mp4", "video/webm", "video/quicktime");
    private static final Set<String> IMAGE_MIME = Set.of("image/jpeg", "image/png", "image/webp");
    private static final Path REELS_ROOT = Paths.get("uploads", "portfolio-reels");

    private final PortfolioReelRepository reelRepository;
    private final PortfolioReelCommentRepository commentRepository;
    private final CloudinaryStorageService cloudinary;

    public PortfolioReelController(
            PortfolioReelRepository reelRepository,
            PortfolioReelCommentRepository commentRepository,
            CloudinaryStorageService cloudinary
    ) {
        this.reelRepository = reelRepository;
        this.commentRepository = commentRepository;
        this.cloudinary = cloudinary;
    }

    @GetMapping("/public/reels")
    public ApiResponse<List<PortfolioReel>> listPublicReels() {
        return ApiResponse.ok(reelRepository.findByPublishedTrueOrderByCreatedAtDesc());
    }

    @GetMapping("/public/reels/{id}/media")
    public ResponseEntity<Resource> streamReelMedia(
            @PathVariable UUID id,
            @RequestParam(value = "download", defaultValue = "false") boolean download
    ) throws IOException {
        PortfolioReel reel = reelRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Reel not found"));
        String stored = reel.getFilePath();
        if (stored != null && stored.startsWith("http")) {
            String targetUrl = download ? stored.replace("/upload/", "/upload/fl_attachment/") : stored;
            return ResponseEntity.status(HttpStatus.FOUND).location(java.net.URI.create(targetUrl)).build();
        }
        Path path = Paths.get(stored);
        if (!Files.exists(path)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Media file missing");
        }
        Resource resource = new UrlResource(path.toUri());
        String ct = reel.getMimeType() != null ? reel.getMimeType() : Files.probeContentType(path);
        ResponseEntity.BodyBuilder builder = ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(ct != null ? ct : "application/octet-stream"));
        if (download) {
            String safeName = (reel.getTitle() != null ? reel.getTitle().replaceAll("[^a-zA-Z0-9_-]", "_") : "reel");
            String fileName = safeName + (path.getFileName().toString().contains(".")
                    ? path.getFileName().toString().substring(path.getFileName().toString().lastIndexOf('.'))
                    : ".mp4");
            builder.header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + fileName + "\"");
        }
        return builder.body(resource);
    }

    @GetMapping("/public/reels/{id}/comments")
    public ApiResponse<List<PortfolioReelComment>> listComments(@PathVariable UUID id) {
        return ApiResponse.ok(commentRepository.findByReelIdOrderByCreatedAtDesc(id));
    }

    @PostMapping("/public/reels/{id}/comments")
    public ApiResponse<PortfolioReelComment> addComment(
            @PathVariable UUID id,
            @RequestBody java.util.Map<String, String> payload
    ) {
        if (!reelRepository.existsById(id)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "Reel not found");
        }
        String text = payload.getOrDefault("commentText", "").trim();
        if (text.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Comment cannot be empty");
        }
        String author = payload.getOrDefault("authorName", "Guest").trim();
        PortfolioReelComment c = new PortfolioReelComment();
        c.setReelId(id);
        c.setAuthorName(author.isEmpty() ? "Guest" : author);
        c.setCommentText(text);
        return ApiResponse.ok("Comment posted", commentRepository.save(c));
    }

    @PostMapping("/public/reels/{id}/like")
    public ApiResponse<PortfolioReel> likeReel(@PathVariable UUID id) {
        PortfolioReel reel = reelRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Reel not found"));
        reel.setLikesCount(reel.getLikesCount() + 1);
        return ApiResponse.ok(reelRepository.save(reel));
    }

    @GetMapping("/admin/website/reels")
    @PreAuthorize("hasAuthority('website.manage')")
    public ApiResponse<List<PortfolioReel>> listAdminReels(@AuthenticationPrincipal UserPrincipal principal) {
        return ApiResponse.ok(reelRepository.findByCompanyIdOrderByCreatedAtDesc(principal.getCompanyId()));
    }

    @PostMapping(value = "/admin/website/reels", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAuthority('website.manage')")
    public ApiResponse<PortfolioReel> uploadReel(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam("file") MultipartFile file,
            @RequestParam("title") String title,
            @RequestParam(value = "location", required = false) String location,
            @RequestParam(value = "category", required = false, defaultValue = "Residential") String category,
            @RequestParam(value = "caption", required = false) String caption
    ) throws IOException {
        String ct = file.getContentType();
        String origName = file.getOriginalFilename() != null ? file.getOriginalFilename().toLowerCase() : "";
        if (ct == null || ct.equals("application/octet-stream")) {
            if (origName.endsWith(".mp4")) ct = "video/mp4";
            else if (origName.endsWith(".webm")) ct = "video/webm";
            else if (origName.endsWith(".mov")) ct = "video/quicktime";
            else if (origName.endsWith(".png")) ct = "image/png";
            else if (origName.endsWith(".webp")) ct = "image/webp";
            else if (origName.endsWith(".jpg") || origName.endsWith(".jpeg")) ct = "image/jpeg";
        }
        if (file.isEmpty() || ct == null || (!VIDEO_MIME.contains(ct) && !IMAGE_MIME.contains(ct))) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Upload MP4/WEBM/MOV video or JPEG/PNG/WEBP image");
        }

        String storedPath;
        if (cloudinary.isEnabled()) {
            storedPath = cloudinary.upload(file, "minnal/reels");
        } else {
            Files.createDirectories(REELS_ROOT);
            String ext = ct.contains("mp4") ? ".mp4"
                    : ct.contains("webm") ? ".webm"
                    : ct.contains("quicktime") ? ".mov"
                    : ct.contains("png") ? ".png"
                    : ct.contains("webp") ? ".webp" : ".jpg";
            Path target = REELS_ROOT.resolve(UUID.randomUUID() + ext);
            Files.copy(file.getInputStream(), target);
            storedPath = target.toString();
        }

        PortfolioReel reel = new PortfolioReel();
        reel.setCompanyId(principal.getCompanyId());
        reel.setTitle(title.trim());
        reel.setLocation(location != null ? location.trim() : null);
        reel.setCategory(category);
        reel.setCaption(caption != null ? caption.trim() : null);
        reel.setMediaType(VIDEO_MIME.contains(ct) ? "VIDEO" : "IMAGE");
        reel.setFilePath(storedPath);
        reel.setMimeType(ct);
        reel.setPublished(true);
        return ApiResponse.ok("Reel uploaded", reelRepository.save(reel));
    }

    @DeleteMapping("/admin/website/reels/{id}")
    @PreAuthorize("hasAuthority('website.manage')")
    public ApiResponse<Void> deleteReel(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable UUID id
    ) throws IOException {
        PortfolioReel reel = reelRepository.findByIdAndCompanyId(id, principal.getCompanyId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Reel not found"));
        if (reel.getFilePath() != null && !reel.getFilePath().startsWith("http")) {
            Files.deleteIfExists(Paths.get(reel.getFilePath()));
        }
        reelRepository.delete(reel);
        return ApiResponse.ok("Reel deleted", null);
    }
}
