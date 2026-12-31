CREATE TABLE erp_records (
    id UUID PRIMARY KEY,
    company_id UUID NOT NULL,
    project_id UUID NULL,
    record_type VARCHAR(40) NOT NULL,
    code VARCHAR(80) NULL,
    title VARCHAR(200) NOT NULL,
    subtitle VARCHAR(250) NULL,
    amount NUMERIC(14,2) NOT NULL DEFAULT 0,
    record_date DATE NULL,
    status VARCHAR(40) NOT NULL DEFAULT 'ACTIVE',
    notes TEXT NULL,
    created_by UUID NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_erp_records_company_type
    ON erp_records (company_id, record_type, created_at DESC);
