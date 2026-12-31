package com.construction.cms.website.repository;

import com.construction.cms.website.entity.PortfolioReelComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface PortfolioReelCommentRepository extends JpaRepository<PortfolioReelComment, UUID> {
    List<PortfolioReelComment> findByReelIdOrderByCreatedAtDesc(UUID reelId);
}
