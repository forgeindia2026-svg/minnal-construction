package com.construction.cms.sites.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.projects.repository.ProjectRepository;
import com.construction.cms.sites.dto.SiteDtos.*;
import com.construction.cms.sites.entity.ProjectSite;
import com.construction.cms.sites.entity.SiteIssue;
import com.construction.cms.sites.entity.SiteReport;
import com.construction.cms.sites.repository.ProjectSiteRepository;
import com.construction.cms.sites.repository.SiteIssueRepository;
import com.construction.cms.sites.repository.SiteReportRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.UUID;

@Service
public class SiteOperationsService {

    private final ProjectSiteRepository siteRepo;
    private final SiteReportRepository reportRepo;
    private final SiteIssueRepository issueRepo;
    private final ProjectRepository projectRepo;

    public SiteOperationsService(
            ProjectSiteRepository siteRepo,
            SiteReportRepository reportRepo,
            SiteIssueRepository issueRepo,
            ProjectRepository projectRepo
    ) {
        this.siteRepo = siteRepo;
        this.reportRepo = reportRepo;
        this.issueRepo = issueRepo;
        this.projectRepo = projectRepo;
    }

    public Page<ProjectSite> listSites(UUID companyId, Pageable pageable) {
        return siteRepo.findByCompanyId(companyId, pageable);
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

    public Page<SiteReport> listReports(UUID companyId, Pageable pageable) {
        return reportRepo.findByCompanyId(companyId, pageable);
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

    public Page<SiteIssue> listIssues(UUID companyId, Pageable pageable) {
        return issueRepo.findByCompanyId(companyId, pageable);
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
