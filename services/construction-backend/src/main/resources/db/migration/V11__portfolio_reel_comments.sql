CREATE TABLE portfolio_reel_comments (
    id UUID PRIMARY KEY,
    reel_id UUID NOT NULL REFERENCES portfolio_reels(id) ON DELETE CASCADE,
    author_name VARCHAR(120) NOT NULL DEFAULT 'Guest',
    comment_text VARCHAR(600) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reel_comments_reel_id ON portfolio_reel_comments(reel_id);
