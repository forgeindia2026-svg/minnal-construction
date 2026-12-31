-- Employee Attendance & Live GPS Location Tracking (Check-In to Check-Out)

CREATE TABLE employee_attendance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    person_name VARCHAR(200) NOT NULL,
    role_label VARCHAR(100),
    project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
    attendance_date DATE NOT NULL,
    check_in_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    check_in_lat NUMERIC(10, 7),
    check_in_lng NUMERIC(10, 7),
    check_in_accuracy_m NUMERIC(10, 2),
    check_in_notes TEXT,
    check_out_at TIMESTAMPTZ,
    check_out_lat NUMERIC(10, 7),
    check_out_lng NUMERIC(10, 7),
    check_out_notes TEXT,
    last_lat NUMERIC(10, 7),
    last_lng NUMERIC(10, 7),
    last_ping_at TIMESTAMPTZ,
    status VARCHAR(20) NOT NULL DEFAULT 'CHECKED_IN',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_emp_attendance_company_date ON employee_attendance(company_id, attendance_date DESC, status);
CREATE INDEX idx_emp_attendance_user_status ON employee_attendance(company_id, user_id, status);

CREATE TABLE employee_location_pings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    attendance_id UUID NOT NULL REFERENCES employee_attendance(id) ON DELETE CASCADE,
    latitude NUMERIC(10, 7) NOT NULL,
    longitude NUMERIC(10, 7) NOT NULL,
    accuracy_m NUMERIC(10, 2),
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_emp_pings_attendance ON employee_location_pings(attendance_id, recorded_at DESC);

INSERT INTO permissions (id, code, module, description)
VALUES
    (gen_random_uuid(), 'attendance.checkin', 'EMPLOYEES', 'Check in, check out, and share live GPS location'),
    (gen_random_uuid(), 'attendance.view', 'EMPLOYEES', 'Monitor employee attendance and live GPS tracking')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code IN ('SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER', 'SITE_ENGINEER', 'ACCOUNTANT', 'STORE_MANAGER', 'PURCHASE_MANAGER', 'SALES_EXECUTIVE')
  AND p.code = 'attendance.checkin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code IN ('SUPER_ADMIN', 'ADMIN', 'PROJECT_MANAGER', 'ACCOUNTANT')
  AND p.code = 'attendance.view'
ON CONFLICT DO NOTHING;
