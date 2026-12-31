-- Instagram-Reels Style Project Showcase Videos & Photos

CREATE TABLE portfolio_reels (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    location VARCHAR(150),
    category VARCHAR(60) NOT NULL DEFAULT 'Residential',
    caption TEXT,
    media_type VARCHAR(20) NOT NULL DEFAULT 'VIDEO',
    file_path VARCHAR(500) NOT NULL,
    mime_type VARCHAR(100),
    likes_count INT NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_portfolio_reels_published ON portfolio_reels(published, created_at DESC);
