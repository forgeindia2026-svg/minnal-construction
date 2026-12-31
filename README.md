# Construction Management System

End-to-end digital platform for a construction company:
- **Public Website** (`apps/public-website`) — React + TypeScript + Vite + Tailwind CSS
- **Admin & Operations Dashboard** (`apps/admin-dashboard`) — React + TypeScript + Vite + Tailwind CSS
- **Mobile App** (`apps/mobile-app`) — Flutter (Riverpod + Dio + GoRouter)
- **Backend API** (`services/construction-backend`) — Java 21 + Spring Boot 3.x + PostgreSQL + Flyway + Redis + S3/MinIO

## Repository Structure

```text
construction-management-system/
├── apps/
│   ├── public-website/
│   ├── admin-dashboard/
│   └── mobile-app/
├── services/
│   └── construction-backend/
├── infrastructure/
│   ├── docker/
│   ├── nginx/
│   ├── aws/
│   └── ci-cd/
├── database/
│   ├── migrations/
│   ├── seed/
│   └── diagrams/
├── docs/
│   └── SRS.md
└── README.md
```

## Local Infrastructure

Start PostgreSQL, Redis, and MinIO (local S3-compatible storage):

```bash
docker compose -f infrastructure/docker/docker-compose.yml --env-file infrastructure/docker/.env.example up -d
```

## Backend (`services/construction-backend`)

```bash
cd services/construction-backend
mvn spring-boot:run
```

API docs (once running): `http://localhost:8080/swagger-ui.html`
