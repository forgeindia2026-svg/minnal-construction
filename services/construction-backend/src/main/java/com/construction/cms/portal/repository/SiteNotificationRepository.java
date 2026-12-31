package com.construction.cms.portal.repository;

import com.construction.cms.portal.entity.SiteNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface SiteNotificationRepository extends JpaRepository<SiteNotification, UUID> {
    List<SiteNotification> findTop50ByCustomerPhoneOrderByCreatedAtDesc(String customerPhone);
}
