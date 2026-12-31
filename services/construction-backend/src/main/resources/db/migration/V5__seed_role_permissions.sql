-- Seed action-based permissions for ADMIN, PROJECT_MANAGER, SITE_ENGINEER, ACCOUNTANT, STORE_MANAGER, PURCHASE_MANAGER, SALES_EXECUTIVE

-- ADMIN: all permissions
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'ADMIN'
ON CONFLICT DO NOTHING;

-- PROJECT_MANAGER
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'PROJECT_MANAGER'
  AND p.code IN (
    'project.view', 'project.create', 'project.update', 'project.assign', 'project.approve',
    'site_report.create', 'site_report.approve',
    'inventory.view', 'inventory.issue',
    'purchase.create', 'purchase.approve',
    'expense.create', 'expense.approve',
    'report.finance.view'
  )
ON CONFLICT DO NOTHING;

-- SITE_ENGINEER
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'SITE_ENGINEER'
  AND p.code IN (
    'project.view', 'site_report.create', 'inventory.view', 'expense.create', 'purchase.create'
  )
ON CONFLICT DO NOTHING;

-- ACCOUNTANT
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'ACCOUNTANT'
  AND p.code IN (
    'project.view', 'expense.create', 'expense.approve', 'invoice.create', 'payment.record', 'report.finance.view'
  )
ON CONFLICT DO NOTHING;

-- STORE_MANAGER
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'STORE_MANAGER'
  AND p.code IN (
    'project.view', 'inventory.view', 'inventory.issue', 'inventory.adjust', 'purchase.create'
  )
ON CONFLICT DO NOTHING;

-- PURCHASE_MANAGER
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'PURCHASE_MANAGER'
  AND p.code IN (
    'project.view', 'inventory.view', 'purchase.create', 'purchase.approve'
  )
ON CONFLICT DO NOTHING;

-- SALES_EXECUTIVE
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r, permissions p
WHERE r.code = 'SALES_EXECUTIVE'
  AND p.code IN ('project.view')
ON CONFLICT DO NOTHING;
