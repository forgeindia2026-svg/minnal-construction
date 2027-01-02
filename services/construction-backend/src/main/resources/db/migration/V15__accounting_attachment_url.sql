ALTER TABLE accounting_entries ADD COLUMN IF NOT EXISTS attachment_url VARCHAR(500);
ALTER TABLE site_expenses ADD COLUMN IF NOT EXISTS attachment_url VARCHAR(500);
