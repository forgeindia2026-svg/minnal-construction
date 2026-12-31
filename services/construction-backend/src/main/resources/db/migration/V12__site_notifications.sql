CREATE TABLE site_notifications (
    id UUID PRIMARY KEY,
    company_id UUID NOT NULL,
    project_id UUID NOT NULL,
    customer_phone VARCHAR(40) NOT NULL,
    title VARCHAR(200) NOT NULL,
    message VARCHAR(600) NOT NULL,
    alert_type VARCHAR(40) NOT NULL DEFAULT 'SITE_UPDATE',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_site_notif_phone ON site_notifications(customer_phone);
