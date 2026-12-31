package com.construction.cms.website.repository;

import com.construction.cms.website.entity.Testimonial;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface TestimonialRepository extends JpaRepository<Testimonial, UUID> {
    List<Testimonial> findByCompanyIdAndPublishedTrueOrderByCreatedAtDesc(UUID companyId);
}
