-- Customer Progress Portal Shareable Token on Projects

ALTER TABLE projects
    ADD COLUMN IF NOT EXISTS portal_token VARCHAR(64);

UPDATE projects
SET portal_token = replace(gen_random_uuid()::text, '-', '')
WHERE portal_token IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_projects_portal_token ON projects(portal_token);
