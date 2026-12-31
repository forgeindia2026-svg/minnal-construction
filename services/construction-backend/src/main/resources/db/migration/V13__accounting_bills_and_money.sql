CREATE TABLE accounting_entries (
    id UUID PRIMARY KEY,
    company_id UUID NOT NULL,
    project_id UUID NULL,
    entry_type VARCHAR(30) NOT NULL,
    party_name VARCHAR(200) NOT NULL,
    reference_no VARCHAR(100) NULL,
    entry_date DATE NOT NULL,
    amount NUMERIC(14,2) NOT NULL,
    payment_mode VARCHAR(40) NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'OPEN',
    notes TEXT NULL,
    created_by UUID NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_accounting_entries_company_type
    ON accounting_entries (company_id, entry_type, entry_date DESC);
