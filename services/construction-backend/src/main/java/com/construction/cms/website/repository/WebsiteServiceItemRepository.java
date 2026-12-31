package com.construction.cms.website.repository;

import com.construction.cms.website.entity.WebsiteServiceItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface WebsiteServiceItemRepository extends JpaRepository<WebsiteServiceItem, UUID> {
    List<WebsiteServiceItem> findByCompanyIdAndPublishedTrueOrderByDisplayOrderAsc(UUID companyId);
    List<WebsiteServiceItem> findByCompanyIdOrderByDisplayOrderAsc(UUID companyId);
}
