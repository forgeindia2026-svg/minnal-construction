-- Release 1: Public Website CMS, CRM/Enquiries, Quotations, Projects, Sites & DPR

-- =========================
-- 1. PUBLIC WEBSITE CMS
-- =========================
CREATE TABLE website_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(150) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    summary TEXT,
    description TEXT,
    display_order INT NOT NULL DEFAULT 0,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_website_services_company_slug UNIQUE (company_id, slug)
);

CREATE TABLE portfolio_projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    title VARCHAR(180) NOT NULL,
    slug VARCHAR(190) NOT NULL,
    category VARCHAR(80) NOT NULL,
    location VARCHAR(150),
    summary TEXT,
    description TEXT,
    cover_image_url TEXT,
    completion_status VARCHAR(50) NOT NULL,
    completion_year INT,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_portfolio_company_slug UNIQUE (company_id, slug)
);

CREATE TABLE testimonials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    client_name VARCHAR(120) NOT NULL,
    project_name VARCHAR(150),
    quote TEXT NOT NULL,
    rating INT DEFAULT 5,
    published BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================
-- 2. CRM: CUSTOMERS & ENQUIRIES
-- =========================
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    customer_code VARCHAR(40) NOT NULL,
    customer_type VARCHAR(30) NOT NULL DEFAULT 'INDIVIDUAL',
    name VARCHAR(200) NOT NULL,
    primary_contact VARCHAR(150),
    phone VARCHAR(30) NOT NULL,
    alternate_phone VARCHAR(30),
    email VARCHAR(150),
    billing_address TEXT,
    gstin VARCHAR(32),
    notes TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_customers_company_code UNIQUE (company_id, customer_code)
);

CREATE INDEX idx_customers_company_phone ON customers(company_id, phone);

CREATE TABLE enquiries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    reference_number VARCHAR(40) NOT NULL,
    customer_id UUID REFERENCES customers(id),
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    location VARCHAR(150),
    service_type VARCHAR(80),
    property_type VARCHAR(80),
    approx_area NUMERIC(12, 2),
    budget_range VARCHAR(80),
    expected_start_period VARCHAR(80),
    description TEXT,
    source VARCHAR(40) NOT NULL DEFAULT 'WEBSITE',
    status VARCHAR(40) NOT NULL DEFAULT 'NEW',
    assigned_to UUID REFERENCES users(id),
    consent_contact BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_enquiries_company_ref UNIQUE (company_id, reference_number)
);

CREATE INDEX idx_enquiries_company_status ON enquiries(company_id, status);

CREATE TABLE enquiry_followups (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    notes TEXT NOT NULL,
    next_followup_date DATE,
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE site_visits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
    proposed_site TEXT NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    assigned_staff_id UUID REFERENCES users(id),
    measurements TEXT,
    observations TEXT,
    outcome VARCHAR(60),
    status VARCHAR(30) NOT NULL DEFAULT 'SCHEDULED',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =========================
-- 3. QUOTATIONS
-- =========================
CREATE TABLE quotations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    quotation_number VARCHAR(40) NOT NULL,
    revision_number INT NOT NULL DEFAULT 1,
    parent_quotation_id UUID REFERENCES quotations(id),
    customer_id UUID NOT NULL REFERENCES customers(id),
    enquiry_id UUID REFERENCES enquiries(id),
    project_category VARCHAR(80),
    site_address TEXT,
    scope_of_work TEXT,
    exclusions TEXT,
    terms_and_conditions TEXT,
    subtotal NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    discount_amount NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    tax_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    tax_amount NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    total_amount NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    validity_date DATE,
    status VARCHAR(40) NOT NULL DEFAULT 'DRAFT',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_quotations_company_num_rev UNIQUE (company_id, quotation_number, revision_number)
);

CREATE TABLE quotation_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quotation_id UUID NOT NULL REFERENCES quotations(id) ON DELETE CASCADE,
    item_order INT NOT NULL DEFAULT 0,
    description TEXT NOT NULL,
    unit VARCHAR(30) NOT NULL,
    quantity NUMERIC(14, 3) NOT NULL CHECK (quantity > 0),
    unit_rate NUMERIC(18, 2) NOT NULL CHECK (unit_rate >= 0),
    line_amount NUMERIC(18, 2) NOT NULL CHECK (line_amount >= 0)
);

-- =========================
-- 4. PROJECTS & STAGES
-- =========================
CREATE TABLE projects (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_code VARCHAR(40) NOT NULL,
    project_name VARCHAR(200) NOT NULL,
    customer_id UUID NOT NULL REFERENCES customers(id),
    quotation_id UUID REFERENCES quotations(id),
    project_category VARCHAR(80),
    description TEXT,
    site_address TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    pin_code VARCHAR(20),
    start_date DATE,
    target_completion_date DATE,
    approved_budget NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    contract_value NUMERIC(18, 2) NOT NULL DEFAULT 0.00,
    project_manager_id UUID REFERENCES users(id),
    priority VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
    status VARCHAR(40) NOT NULL DEFAULT 'PLANNING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    version BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uk_projects_company_code UNIQUE (company_id, project_code)
);

CREATE INDEX idx_projects_company_status ON projects(company_id, status);

CREATE TABLE project_members (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    project_role VARCHAR(60) NOT NULL,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_project_members_unique UNIQUE (project_id, user_id)
);

CREATE TABLE project_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    stage_order INT NOT NULL DEFAULT 0,
    name VARCHAR(150) NOT NULL,
    description TEXT,
    planned_start DATE,
    planned_end DATE,
    actual_start DATE,
    actual_end DATE,
    progress_percent NUMERIC(5, 2) NOT NULL DEFAULT 0.00,
    status VARCHAR(40) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);

-- =========================
-- 5. SITES, DPR & SITE ISSUES
-- =========================
CREATE TABLE project_sites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    site_code VARCHAR(40) NOT NULL,
    site_name VARCHAR(180) NOT NULL,
    address TEXT,
    site_engineer_id UUID REFERENCES users(id),
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_sites_company_code UNIQUE (company_id, site_code)
);

CREATE TABLE site_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    site_id UUID NOT NULL REFERENCES project_sites(id) ON DELETE CASCADE,
    report_date DATE NOT NULL,
    weather VARCHAR(80),
    work_summary TEXT NOT NULL,
    workforce_count INT NOT NULL DEFAULT 0,
    delays_and_reasons TEXT,
    safety_observations TEXT,
    next_day_plan TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'DRAFT',
    submitted_by UUID REFERENCES users(id),
    reviewed_by UUID REFERENCES users(id),
    review_comments TEXT,
    submitted_at TIMESTAMPTZ,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    version BIGINT NOT NULL DEFAULT 0
);

CREATE INDEX idx_site_reports_project_date ON site_reports(project_id, report_date DESC);

CREATE TABLE site_issues (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
    site_id UUID REFERENCES project_sites(id),
    issue_number VARCHAR(40) NOT NULL,
    category VARCHAR(60) NOT NULL,
    severity VARCHAR(30) NOT NULL DEFAULT 'MEDIUM',
    description TEXT NOT NULL,
    assigned_to UUID REFERENCES users(id),
    due_date DATE,
    corrective_action TEXT,
    status VARCHAR(40) NOT NULL DEFAULT 'OPEN',
    created_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uk_site_issues_company_num UNIQUE (company_id, issue_number)
);
