package com.construction.cms.website.service;

import com.construction.cms.common.exception.ApiException;
import com.construction.cms.crm.entity.Enquiry;
import com.construction.cms.crm.repository.EnquiryRepository;
import com.construction.cms.website.dto.*;
import com.construction.cms.website.entity.PortfolioProject;
import com.construction.cms.website.entity.WebsiteServiceItem;
import com.construction.cms.website.repository.PortfolioProjectRepository;
import com.construction.cms.website.repository.WebsiteServiceItemRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class WebsiteService {

    private static final UUID DEFAULT_COMPANY_ID = UUID.fromString("00000000-0000-0000-0000-000000000001");

    private final WebsiteServiceItemRepository serviceRepo;
    private final PortfolioProjectRepository portfolioRepo;
    private final EnquiryRepository enquiryRepo;

    public WebsiteService(
            WebsiteServiceItemRepository serviceRepo,
            PortfolioProjectRepository portfolioRepo,
            EnquiryRepository enquiryRepo
    ) {
        this.serviceRepo = serviceRepo;
        this.portfolioRepo = portfolioRepo;
        this.enquiryRepo = enquiryRepo;
    }

    public List<ServiceResponse> getPublishedServices() {
        return serviceRepo.findByCompanyIdAndPublishedTrueOrderByDisplayOrderAsc(DEFAULT_COMPANY_ID)
                .stream().map(this::toServiceResponse).toList();
    }

    public List<PortfolioProjectResponse> getPublishedProjects() {
        return portfolioRepo.findByCompanyIdAndPublishedTrueOrderByCreatedAtDesc(DEFAULT_COMPANY_ID)
                .stream().map(this::toPortfolioResponse).toList();
    }

    public PortfolioProjectResponse getPublishedProjectBySlug(String slug) {
        return portfolioRepo.findByCompanyIdAndSlugAndPublishedTrue(DEFAULT_COMPANY_ID, slug)
                .map(this::toPortfolioResponse)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Portfolio project not found"));
    }

    @Transactional
    public PublicEnquiryResponse submitPublicEnquiry(PublicEnquiryRequest request) {
        if (!request.consentContact()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Consent to be contacted is required");
        }
        String normalizedPhone = request.phone().replaceAll("[^0-9+]", "");
        long count = enquiryRepo.countByCompanyId(DEFAULT_COMPANY_ID) + 1;
        String ref = String.format("ENQ-%05d", count);

        Enquiry enquiry = new Enquiry();
        enquiry.setCompanyId(DEFAULT_COMPANY_ID);
        enquiry.setReferenceNumber(ref);
        enquiry.setFullName(request.fullName().trim());
        enquiry.setPhone(normalizedPhone);
        enquiry.setEmail(request.email());
        enquiry.setLocation(request.location());
        enquiry.setServiceType(request.serviceType());
        enquiry.setPropertyType(request.propertyType());
        enquiry.setApproxArea(request.approxArea());
        enquiry.setBudgetRange(request.budgetRange());
        enquiry.setExpectedStartPeriod(request.expectedStartPeriod());
        enquiry.setDescription(request.description());
        enquiry.setSource("WEBSITE");
        enquiry.setStatus("NEW");
        enquiry.setConsentContact(true);
        enquiryRepo.save(enquiry);

        return new PublicEnquiryResponse(ref, "Enquiry submitted successfully. Our team will contact you soon.");
    }

    @Transactional
    public ServiceResponse createService(UUID companyId, ServiceRequest request) {
        WebsiteServiceItem item = new WebsiteServiceItem();
        item.setCompanyId(companyId);
        item.setTitle(request.title());
        item.setSlug(request.slug());
        item.setSummary(request.summary());
        item.setDescription(request.description());
        item.setDisplayOrder(request.displayOrder());
        item.setPublished(request.published());
        item.setUpdatedAt(Instant.now());
        return toServiceResponse(serviceRepo.save(item));
    }

    @Transactional
    public PortfolioProjectResponse createPortfolioProject(UUID companyId, PortfolioProjectRequest request) {
        PortfolioProject project = new PortfolioProject();
        project.setCompanyId(companyId);
        project.setTitle(request.title());
        project.setSlug(request.slug());
        project.setCategory(request.category());
        project.setLocation(request.location());
        project.setSummary(request.summary());
        project.setDescription(request.description());
        project.setCoverImageUrl(request.coverImageUrl());
        project.setCompletionStatus(request.completionStatus());
        project.setCompletionYear(request.completionYear());
        project.setPublished(request.published());
        project.setUpdatedAt(Instant.now());
        return toPortfolioResponse(portfolioRepo.save(project));
    }

    private ServiceResponse toServiceResponse(WebsiteServiceItem s) {
        return new ServiceResponse(
                s.getId(), s.getTitle(), s.getSlug(), s.getSummary(),
                s.getDescription(), s.getDisplayOrder(), s.isPublished()
        );
    }

    private PortfolioProjectResponse toPortfolioResponse(PortfolioProject p) {
        return new PortfolioProjectResponse(
                p.getId(), p.getTitle(), p.getSlug(), p.getCategory(), p.getLocation(),
                p.getSummary(), p.getDescription(), p.getCoverImageUrl(),
                p.getCompletionStatus(), p.getCompletionYear(), p.isPublished()
        );
    }
}
