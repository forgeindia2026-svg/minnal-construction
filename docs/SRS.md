# Construction Management System

## End-to-End Product Requirements, Software Architecture & Development Specification

**Document version:** 1.0  
**Date:** 28 December 2026  
**Product type:** Construction Company Website + Construction Management ERP + Flutter Mobile App  
**Primary stack:** React.js, TypeScript, Java 21, Spring Boot, PostgreSQL, Flutter  
**Architecture:** API-first modular monolith, prepared for future multi-company SaaS expansion  
**Initial business model:** One construction company managing multiple customers, projects, sites, staff, contractors and suppliers.

---

# 1. Executive Summary

The Construction Management System (CMS) is a connected digital platform for a construction company. It combines:

1. A public company website for marketing, services, project portfolio and customer enquiries.
2. An internal web-based management dashboard for company operations.
3. A Flutter mobile application for field staff, managers, contractors and customers.
4. A shared Java Spring Boot backend and PostgreSQL database.

The platform manages the complete customer-to-handover lifecycle:

**Website enquiry → Customer → Site visit → Quotation → Contract → Project → Planning → Procurement → Construction execution → Progress reporting → Billing → Payment → Quality inspection → Handover.**

The system must maintain traceability between customers, quotations, projects, project stages, material movements, purchase orders, expenses, invoices and payments.

## 1.1 Product goals

- Centralize construction operations in one platform.
- Give management visibility into project status, cost, schedule and risks.
- Record daily site progress with photos and supporting information.
- Track material purchases, stock, consumption and wastage.
- Manage employees, attendance, contractors and supplier relationships.
- Track customer quotations, invoices, receipts and outstanding balances.
- Give customers secure visibility into their own projects.
- Provide reliable reports and audit trails.
- Support future expansion to multiple companies without redesigning the entire system.

## 1.2 Out of scope for the first release

The following are optional future integrations, not assumptions for the initial release:

- Full statutory accounting or general-ledger replacement.
- Automatic structural engineering or architectural design.
- AI-based construction certification.
- Continuous GPS tracking of employees.
- Payroll statutory filing.
- Automated supplier marketplace.
- Public multi-company SaaS billing and subscription management.
- Online payment gateway until the company selects a provider and confirms the accounting/tax workflow.

---

# 2. Product Scope and Applications

## 2.1 Application A — Public Construction Company Website

Audience: prospective customers, existing customers, business partners and suppliers.

Main capabilities:
- Company information and services.
- Project portfolio & detail pages.
- Customer testimonials.
- Enquiry and quotation request forms.
- Contact information and map.
- SEO-managed content.
- Admin-managed banners, services and public projects.

## 2.2 Application B — Admin and Operations Web Dashboard

Audience: company owner, administrators, project managers, engineers, finance team, store and purchase teams.

Main capabilities:
- Dashboard and reports.
- Customer and enquiry CRM.
- Site visits and quotations.
- Project and schedule management.
- Daily site reporting.
- Workforce and contractor management.
- Materials and inventory.
- Purchase orders and goods receipt.
- Expenses, invoices and payment records.
- Approvals and notifications.
- Website CMS.
- User roles, permissions and audit logs.

## 2.3 Application C — Flutter Mobile App

Audience: authorized staff, project managers, site engineers, store personnel, contractors and customers.

The app uses the same backend APIs as the web applications. Menus and functions are shown based on the authenticated user's role and permissions.

---

# 3. User Roles and Permissions

Implement Role-Based Access Control (RBAC). Do not rely only on hiding frontend menus; every protected API must enforce authorization.

## 3.1 Roles

- **Super Admin:** Global settings, users/roles/permissions, all projects, approval policies, audit logs, website content.
- **Admin:** Day-to-day company operations, customers, projects, assignments, operational approvals, reports.
- **Sales / Enquiry Executive:** Assigned enquiries, follow-ups, site visits, draft quotations, enquiry conversion.
- **Project Manager:** Assigned projects, plans/stages/milestones, team assignment, site report reviews, budget/procurement monitoring, delegated approvals.
- **Site Engineer:** Assigned sites, daily site reports, progress photos, work quantities/issues, material requests, site attendance.
- **Accountant:** Expenses, invoices, receipts, payments, financial reports; cannot alter approved records without controlled adjustment.
- **Store Manager:** Warehouse/site stock, goods receipt, material issue, returns/damaged stock, min stock, approved stock adjustments.
- **Purchase Manager:** Suppliers, purchase requests, purchase orders, deliveries, supplier invoices.
- **HR / Employee Manager:** Employee profiles, attendance, leave and salary records.
- **Contractor:** Own assigned work, progress & completion evidence, approved bills & payment status.
- **Customer:** Own projects, approved progress updates, quotations, invoices, receipts, shared documents, queries/feedback.

## 3.2 Permission model

Action-based permissions:
`project.view`, `project.create`, `project.update`, `project.assign`, `project.approve`,
`site_report.create`, `site_report.approve`,
`inventory.view`, `inventory.issue`, `inventory.adjust`,
`purchase.create`, `purchase.approve`,
`expense.create`, `expense.approve`,
`invoice.create`, `payment.record`,
`report.finance.view`, `user.manage`, `website.manage`.

## 3.3 Separation of duties

- A requester should not automatically approve their own sensitive request.
- Purchase order and expense approval limits should be configurable.
- Payment recording and payment approval may require separate permissions.
- Customer accounts must never access internal employee salary or supplier confidential data.

---

# 4. End-to-End Business Workflows

- **Enquiry to Project:** Public/staff enquiry → Assign sales exec → Follow-ups → Site visit → Quotation → Review/Send → Accept → Convert to Project.
- **Project Execution:** Stages/milestones → Team/contractors → Procurement → Daily reports → Review → Material/expense tracking → Customer updates → Quality checks → Handover.
- **Procurement:** Purchase request → Approval → PO → Supplier confirmation → Delivery → GRN → Stock update → Supplier invoice verification (3-way match) → Payment approval → Payment record.
- **Material Issue:** Material request → Availability check → Store approval → Stock issue → Project allocation → Consumption/return/wastage record.
- **Expense:** Submission → Receipt upload → Manager approval → Accountant verification → Payment approval → Payment record → Project cost update.
- **Customer Billing:** Contract/milestone → Invoice draft → Review → Issue → Notification → Payment received → Receipt → Balance update.
- **Project Closure:** Stages complete → Defects resolved → Final inspection → Final account → Completion docs → Handover acknowledgement → Completed.

---

# 5. Technical Architecture & Standards Summary

- **Backend:** Java 21 LTS, Spring Boot 3.x, Spring Web, Spring Security (JWT + RBAC), Spring Data JPA, Hibernate, PostgreSQL, Flyway, Redis, Bean Validation, Springdoc OpenAPI, JUnit 5, Mockito, Testcontainers.
- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Axios, Recharts, Lucide icons.
- **Mobile:** Flutter (stable), Dart, Riverpod, Dio, GoRouter, Freezed, JSON Serializable, FCM, Secure Storage, Image Picker, PDF viewer.
- **Storage:** Private S3-compatible object storage (MinIO in local dev, AWS S3 in production) with short-lived signed URLs.
- **Data Integrity:** UUID primary keys, `company_id` on company-owned tables, `NUMERIC(18,2)` for money, `version` for optimistic locking, `idempotency_records` for payment/receipt/stock postings, `audit_logs` for sensitive actions.
- **API Base Path:** `/api/v1` with standard `{ success, message, data, errors, timestamp }` envelope.

---

# 6. MVP & Release Strategy

1. **Release 1 — Core operations:** Auth & RBAC, Public website & CMS, Enquiries, Customers, Quotations, Projects & Stages, Site Daily Reports (DPR), File uploads, Basic dashboard.
2. **Release 2 — Resources & procurement:** Employees, Contractors, Attendance, Suppliers, Materials, Inventory ledger, Material requests, Purchase orders, Goods receipts.
3. **Release 3 — Finance & customer portal:** Expenses, Budget alerts, Customer invoices, Payments, Contractor bills, Supplier payments, Customer portal, Financial reports.
4. **Release 4 — Mobile & advanced operations:** Full Flutter role workflows, Offline DPR drafts, Push notifications, Quality inspections, Advanced reports, Hardening.
