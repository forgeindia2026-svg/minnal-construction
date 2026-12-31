package com.construction.cms.sites.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "project_sites")
public class ProjectSite {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "company_id", nullable = false)
    private UUID companyId;

    @Column(name = "project_id", nullable = false)
    private UUID projectId;

    @Column(name = "site_code", nullable = false, length = 40)
    private String siteCode;

    @Column(name = "site_name", nullable = false, length = 180)
    private String siteName;

    private String address;

    @Column(name = "site_engineer_id")
    private UUID siteEngineerId;

    @Column(nullable = false, length = 30)
    private String status = "ACTIVE";

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();

    public UUID getId() { return id; }
    public UUID getCompanyId() { return companyId; }
    public void setCompanyId(UUID companyId) { this.companyId = companyId; }
    public UUID getProjectId() { return projectId; }
    public void setProjectId(UUID projectId) { this.projectId = projectId; }
    public String getSiteCode() { return siteCode; }
    public void setSiteCode(String siteCode) { this.siteCode = siteCode; }
    public String getSiteName() { return siteName; }
    public void setSiteName(String siteName) { this.siteName = siteName; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
    public UUID getSiteEngineerId() { return siteEngineerId; }
    public void setSiteEngineerId(UUID siteEngineerId) { this.siteEngineerId = siteEngineerId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
