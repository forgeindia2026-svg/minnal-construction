package com.construction.cms.sites.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.common.security.UserPrincipal;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.projects.service.ProjectService;
import com.construction.cms.sites.dto.SiteDtos.*;
import com.construction.cms.sites.entity.ProjectSite;
import com.construction.cms.sites.entity.SiteIssue;
import com.construction.cms.sites.entity.SiteReport;
import com.construction.cms.sites.repository.ProjectSiteRepository;
import com.construction.cms.sites.repository.SiteIssueRepository;
import com.construction.cms.sites.repository.SiteReportRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class SiteOperationsService {

    private final ProjectSiteRepository siteRepo;
    private final SiteReportRepository reportRepo;
    private final SiteIssueRepository issueRepo;
    private final ProjectRepository projectRepo;
    private final ProjectService projectService;

    public SiteOperationsService(
            ProjectSiteRepository siteRepo,
            SiteReportRepository reportRepo,
            SiteIssueRepository issueRepo,
            ProjectRepository projectRepo,
            ProjectService projectService
    ) {
        this.siteRepo = siteRepo;
        this.reportRepo = reportRepo;
        this.issueRepo = issueRepo;
        this.projectRepo = projectRepo;
        this.projectService = projectService;
    }

    private <T> Page<T> paginate(List<T> items, Pageable pageable) {
        if (pageable.isUnpaged()) {
            return new PageImpl<>(items, pageable, items.size());
        }
        int start = (int) Math.min(pageable.getOffset(), items.size());
        int end = Math.min(start + pageable.getPageSize(), items.size());
        return new PageImpl<>(items.subList(start, end), pageable, items.size());
    }

    public Page<ProjectSite> listSites(UserPrincipal principal, Pageable pageable) {
        UUID companyId = principal.getCompanyId();
        Set<UUID> assigned = projectService.getAssignedProjectIds(principal);
        if (assigned == null) {
            return siteRepo.findByCompanyId(companyId, pageable);
        }
        List<ProjectSite> filtered = siteRepo.findByCompanyId(companyId, Pageable.unpaged())
                .getContent()
                .stream()
                .filter(s -> assigned.contains(s.getProjectId()))
                .toList();
        return paginate(filtered, pageable);
    }

    public ProjectSite getSite(UUID companyId, UUID id) {
        return siteRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Site not found"));
    }

    @Transactional
    public ProjectSite createSite(UUID companyId, SiteRequest req) {
        projectRepo.findByIdAndCompanyId(req.projectId(), companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        long count = siteRepo.countByCompanyId(companyId) + 1;
        ProjectSite site = new ProjectSite();
        site.setCompanyId(companyId);
        site.setProjectId(req.projectId());
        site.setSiteCode(String.format("SITE-%05d", count));
        site.setSiteName(req.siteName().trim());
        site.setAddress(req.address());
        site.setSiteEngineerId(req.siteEngineerId());
        return siteRepo.save(site);
    }

    public Page<SiteReport> listReports(UserPrincipal principal, Pageable pageable) {
        UUID companyId = principal.getCompanyId();
        Set<UUID> assigned = projectService.getAssignedProjectIds(principal);
        if (assigned == null) {
            return reportRepo.findByCompanyId(companyId, pageable);
        }
        List<SiteReport> filtered = reportRepo.findByCompanyId(companyId, Pageable.unpaged())
                .getContent()
                .stream()
                .filter(r -> assigned.contains(r.getProjectId()))
                .toList();
        return paginate(filtered, pageable);
    }

    @Transactional
    public void deleteReport(UserPrincipal principal, UUID id) {
        SiteReport r = getReport(principal.getCompanyId(), id);
        boolean isAdmin = principal.getRoleCodes().contains("SUPER_ADMIN")
                || principal.getRoleCodes().contains("ADMIN");
        if (!isAdmin && !"DRAFT".equals(r.getStatus()) && !"RETURNED".equals(r.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only DRAFT or RETURNED reports can be deleted");
        }
        reportRepo.delete(r);
    }

    public SiteReport getReport(UUID companyId, UUID id) {
        return reportRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Site report not found"));
    }

    @Transactional
    public SiteReport createReport(UUID companyId, UUID userId, SiteReportRequest req) {
        getSite(companyId, req.siteId());
        SiteReport r = new SiteReport();
        r.setCompanyId(companyId);
        r.setProjectId(req.projectId());
        r.setSiteId(req.siteId());
        r.setReportDate(req.reportDate());
        r.setWeather(req.weather());
        r.setWorkSummary(req.workSummary());
        r.setWorkforceCount(req.workforceCount());
        r.setDelaysAndReasons(req.delaysAndReasons());
        r.setSafetyObservations(req.safetyObservations());
        r.setNextDayPlan(req.nextDayPlan());
        r.setSubmittedBy(userId);
        return reportRepo.save(r);
    }

    @Transactional
    public SiteReport submitReport(UUID companyId, UUID userId, UUID id) {
        SiteReport r = getReport(companyId, id);
        if (!"DRAFT".equals(r.getStatus()) && !"RETURNED".equals(r.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only DRAFT or RETURNED reports can be submitted");
        }
        r.setStatus("SUBMITTED");
        r.setSubmittedBy(userId);
        r.setSubmittedAt(Instant.now());
        r.setUpdatedAt(Instant.now());
        return reportRepo.save(r);
    }

    @Transactional
    public SiteReport approveReport(UUID companyId, UUID reviewerId, UUID id, ReviewRequest req) {
        SiteReport r = getReport(companyId, id);
        if (!"SUBMITTED".equals(r.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only SUBMITTED reports can be approved");
        }
        r.setStatus("APPROVED");
        r.setReviewedBy(reviewerId);
        r.setReviewComments(req != null ? req.comments() : null);
        r.setReviewedAt(Instant.now());
        r.setUpdatedAt(Instant.now());
        return reportRepo.save(r);
    }

    @Transactional
    public SiteReport returnReport(UUID companyId, UUID reviewerId, UUID id, ReviewRequest req) {
        SiteReport r = getReport(companyId, id);
        if (!"SUBMITTED".equals(r.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only SUBMITTED reports can be returned");
        }
        r.setStatus("RETURNED");
        r.setReviewedBy(reviewerId);
        r.setReviewComments(req != null ? req.comments() : null);
        r.setReviewedAt(Instant.now());
        r.setUpdatedAt(Instant.now());
        return reportRepo.save(r);
    }

    public Page<SiteIssue> listIssues(UserPrincipal principal, Pageable pageable) {
        UUID companyId = principal.getCompanyId();
        Set<UUID> assigned = projectService.getAssignedProjectIds(principal);
        if (assigned == null) {
            return issueRepo.findByCompanyId(companyId, pageable);
        }
        List<SiteIssue> filtered = issueRepo.findByCompanyId(companyId, Pageable.unpaged())
                .getContent()
                .stream()
                .filter(i -> assigned.contains(i.getProjectId()))
                .toList();
        return paginate(filtered, pageable);
    }

    @Transactional
    public SiteIssue createIssue(UUID companyId, UUID userId, SiteIssueRequest req) {
        projectRepo.findByIdAndCompanyId(req.projectId(), companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Project not found"));
        long count = issueRepo.countByCompanyId(companyId) + 1;
        SiteIssue issue = new SiteIssue();
        issue.setCompanyId(companyId);
        issue.setProjectId(req.projectId());
        issue.setSiteId(req.siteId());
        issue.setIssueNumber(String.format("ISS-%05d", count));
        issue.setCategory(req.category().toUpperCase());
        if (req.severity() != null) issue.setSeverity(req.severity().toUpperCase());
        issue.setDescription(req.description());
        issue.setAssignedTo(req.assignedTo());
        issue.setDueDate(req.dueDate());
        issue.setCreatedBy(userId);
        return issueRepo.save(issue);
    }

    @Transactional
    public SiteIssue updateIssue(UUID companyId, UUID id, SiteIssueUpdateRequest req) {
        SiteIssue issue = issueRepo.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Site issue not found"));
        if (req.status() != null) issue.setStatus(req.status().toUpperCase());
        if (req.correctiveAction() != null) issue.setCorrectiveAction(req.correctiveAction());
        issue.setUpdatedAt(Instant.now());
        return issueRepo.save(issue);
    }
}
