package com.construction.cms.sites.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "site_reports")
public class SiteReport {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "company_id", nullable = false)
    private UUID companyId;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(name = "site_id", nullable = false)
    private UUID siteId;

    @Column(name = "report_date", nullable = false)
    private LocalDate reportDate;

    @Column(length = 80)
    private String weather;

    @Column(name = "work_summary", nullable = false)
    private String workSummary;

    @Column(name = "workforce_count", nullable = false)
    private int workforceCount = 0;

    @Column(name = "delays_and_reasons")
    private String delaysAndReasons;

    @Column(name = "safety_observations")
    private String safetyObservations;

    @Column(name = "next_day_plan")
    private String nextDayPlan;

    @Column(nullable = false, length = 40)
    private String status = "DRAFT";

    @Column(name = "submitted_by")
    private UUID submittedBy;

    @Column(name = "reviewed_by")
    private UUID reviewedBy;

    @Column(name = "review_comments")
    private String reviewComments;

    @Column(name = "submitted_at")
    private Instant submittedAt;

    @Column(name = "reviewed_at")
    private Instant reviewedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    @Version
    private Long version = 0L;

    public UUID getId() { return id; }
    public UUID getCompanyId() { return companyId; }
    public void setCompanyId(UUID companyId) { this.companyId = companyId; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public UUID getSiteId() { return siteId; }
    public void setSiteId(UUID siteId) { this.siteId = siteId; }
    public LocalDate getReportDate() { return reportDate; }
    public void setReportDate(LocalDate reportDate) { this.reportDate = reportDate; }
    public String getWeather() { return weather; }
    public void setWeather(String weather) { this.weather = weather; }
    public String getWorkSummary() { return workSummary; }
    public void setWorkSummary(String workSummary) { this.workSummary = workSummary; }
    public int getWorkforceCount() { return workforceCount; }
    public void setWorkforceCount(int workforceCount) { this.workforceCount = workforceCount; }
    public String getDelaysAndReasons() { return delaysAndReasons; }
    public void setDelaysAndReasons(String delaysAndReasons) { this.delaysAndReasons = delaysAndReasons; }
    public String getSafetyObservations() { return safetyObservations; }
    public void setSafetyObservations(String safetyObservations) { this.safetyObservations = safetyObservations; }
    public String getNextDayPlan() { return nextDayPlan; }
    public void setNextDayPlan(String nextDayPlan) { this.nextDayPlan = nextDayPlan; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public UUID getSubmittedBy() { return submittedBy; }
    public void setSubmittedBy(UUID submittedBy) { this.submittedBy = submittedBy; }
    public UUID getReviewedBy() { return reviewedBy; }
    public void setReviewedBy(UUID reviewedBy) { this.reviewedBy = reviewedBy; }
    public String getReviewComments() { return reviewComments; }
    public void setReviewComments(String reviewComments) { this.reviewComments = reviewComments; }
    public Instant getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }
    public Instant getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(Instant reviewedAt) { this.reviewedAt = reviewedAt; }
    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
