-- Employees & Site Workforce Management

CREATE TABLE employees (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_code VARCHAR(40) NOT NULL,
    full_name VARCHAR(200) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    email VARCHAR(150),
    designation VARCHAR(80) NOT NULL,
    department VARCHAR(60) NOT NULL DEFAULT 'SITE_OPERATIONS',
    salary_type VARCHAR(20) NOT NULL DEFAULT 'MONTHLY',
    salary_amount NUMERIC(14, 2) NOT NULL DEFAULT 0 CHECK (salary_amount >= 0),
    assigned_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    joining_date DATE,
    address TEXT,
    notes TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_by UUID,
    updated_by UUID,
    UNIQUE (company_id, employee_code)
);

CREATE INDEX idx_employees_company_status ON employees(company_id, status);
CREATE INDEX idx_employees_project ON employees(company_id, assigned_project_id);

INSERT INTO permissions (id, code, module, description)
VALUES
    (gen_random_uuid(), 'employee.view', 'EMPLOYEES', 'View employees and workforce roster'),
    (gen_random_uuid(), 'employee.manage', 'EMPLOYEES', 'Create, update, and manage employees')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code IN ('SUPER_ADMIN', 'ADMIN')
  AND p.code IN ('employee.view', 'employee.manage')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code IN ('PROJECT_MANAGER', 'ACCOUNTANT')
  AND p.code = 'employee.view'
ON CONFLICT DO NOTHING;
