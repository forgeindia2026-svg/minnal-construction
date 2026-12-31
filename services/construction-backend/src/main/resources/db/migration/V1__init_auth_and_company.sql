-- Core Identity, Multi-Company Readiness & RBAC Schema

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(32) NOT NULL UNIQUE,
    name VARCHAR(200) NOT NULL,
    legal_name VARCHAR(200),
    email VARCHAR(150),
    phone VARCHAR(30),
    address TEXT,
    gstin VARCHAR(32),
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID REFERENCES companies(id) ON DELETE CASCADE,
    code VARCHAR(64) NOT NULL,
    name VARCHAR(120) NOT NULL,
    description TEXT,
    is_system BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_roles_company_code UNIQUE (company_id, code)
);

CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(100) NOT NULL UNIQUE,
    module VARCHAR(64) NOT NULL,
    description TEXT
);

CREATE TABLE role_permissions (
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID NOT NULL REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(30),
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    last_login_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_users_company_email UNIQUE (company_id, email)
);

CREATE INDEX idx_users_company_id ON users(company_id);
CREATE INDEX idx_users_email ON users(email);

CREATE TABLE user_roles (
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID NOT NULL REFERENCES roles(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, role_id)
);

CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);

CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    user_id UUID,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id UUID,
    before_state JSONB,
    after_state JSONB,
    reason TEXT,
    correlation_id VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_audit_logs_company_created ON audit_logs(company_id, created_at DESC);

-- Seed Default Company
INSERT INTO companies (id, code, name, legal_name, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'DEFAULT', 'Default Construction Company', 'Default Construction Pvt Ltd', TRUE);

-- Seed System Roles (Section 3.1)
INSERT INTO roles (company_id, code, name, description, is_system) VALUES
('00000000-0000-0000-0000-000000000001', 'SUPER_ADMIN', 'Super Admin', 'Full system and company administration', TRUE),
('00000000-0000-0000-0000-000000000001', 'ADMIN', 'Admin', 'Day-to-day company operations', TRUE),
('00000000-0000-0000-0000-000000000001', 'SALES_EXECUTIVE', 'Sales / Enquiry Executive', 'Enquiries, site visits and draft quotations', TRUE),
('00000000-0000-0000-0000-000000000001', 'PROJECT_MANAGER', 'Project Manager', 'Projects, stages, milestones and site report approvals', TRUE),
('00000000-0000-0000-0000-000000000001', 'SITE_ENGINEER', 'Site Engineer', 'Daily site reports, photos, issues and material requests', TRUE),
('00000000-0000-0000-0000-000000000001', 'ACCOUNTANT', 'Accountant', 'Expenses, invoices, receipts and financial reports', TRUE),
('00000000-0000-0000-0000-000000000001', 'STORE_MANAGER', 'Store Manager', 'Warehouse/site stock, GRN and material issue', TRUE),
('00000000-0000-0000-0000-000000000001', 'PURCHASE_MANAGER', 'Purchase Manager', 'Suppliers, purchase requests and purchase orders', TRUE),
('00000000-0000-0000-0000-000000000001', 'HR_MANAGER', 'HR / Employee Manager', 'Employees, attendance, leave and salary records', TRUE),
('00000000-0000-0000-0000-000000000001', 'CONTRACTOR', 'Contractor', 'Assigned work packages, progress and bills', TRUE),
('00000000-0000-0000-0000-000000000001', 'CUSTOMER', 'Customer', 'Own projects, approved updates, invoices and receipts', TRUE);

-- Seed Permissions (Section 3.2)
INSERT INTO permissions (code, module, description) VALUES
('project.view', 'projects', 'View projects'),
('project.create', 'projects', 'Create projects'),
('project.update', 'projects', 'Update projects'),
('project.assign', 'projects', 'Assign project teams'),
('project.approve', 'projects', 'Approve projects'),
('site_report.create', 'site_operations', 'Create daily site reports'),
('site_report.approve', 'site_operations', 'Approve daily site reports'),
('inventory.view', 'inventory', 'View inventory balances and transactions'),
('inventory.issue', 'inventory', 'Issue materials from stock'),
('inventory.adjust', 'inventory', 'Perform approved stock adjustments'),
('purchase.create', 'procurement', 'Create purchase requests and orders'),
('purchase.approve', 'procurement', 'Approve purchase requests and orders'),
('expense.create', 'finance', 'Create expenses'),
('expense.approve', 'finance', 'Approve expenses'),
('invoice.create', 'finance', 'Create and issue customer invoices'),
('payment.record', 'finance', 'Record payments'),
('report.finance.view', 'reports', 'View financial reports'),
('user.manage', 'users', 'Manage users, roles and permissions'),
('website.manage', 'website', 'Manage public website CMS');

-- Grant all permissions to SUPER_ADMIN
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r, permissions p
WHERE r.code = 'SUPER_ADMIN';
