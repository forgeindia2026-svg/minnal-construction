# Minnal Constructions — Live Server Deployment Guide

This setup deploys the entire platform (**PostgreSQL, Redis, Spring Boot Backend, Public Website, Admin Dashboard, and Nginx Reverse Proxy**) on any Ubuntu/Debian VPS using Docker Compose.

---

## 1. Server Requirements
- Ubuntu 22.04 / 24.04 VPS (minimum **2 vCPU, 4 GB RAM**, e.g. Hostinger, DigitalOcean, AWS EC2, Contabo)
- Docker & Docker Compose v2 installed:
  ```bash
  curl -fsSL https://get.docker.com | sh
  ```

---

## 2. Configure Production Environment
On your server, inside `infrastructure/docker/`:
```bash
cp .env.prod.example .env.prod
nano .env.prod
```
Update:
- `POSTGRES_PASSWORD` (strong password)
- `JWT_SECRET` (long random 32+ char string)
- `CORS_ALLOWED_ORIGINS` (your live domain, e.g. `https://minnalconstructions.com,https://admin.minnalconstructions.com`)

---

## 3. Start All Services
From `infrastructure/docker/`:
```bash
docker compose -f docker-compose.prod.yml --env-file .env.prod up -d --build
```
Check status:
```bash
docker compose -f docker-compose.prod.yml ps
```

- **Public Website:** `http://<SERVER_IP>/`
- **Admin Dashboard:** `http://<SERVER_IP>:8081/`
- **Backend API Health:** `http://<SERVER_IP>/api/v1/public/reels`

> **Persistent Data:** Database (`cms_postgres_data`) and uploaded site photos/videos (`cms_uploads_data`) are stored in named Docker volumes and persist across restarts/upgrades.

---

## 4. Enable HTTPS (Free SSL)
Point your domain (`yourdomain.com` & `admin.yourdomain.com`) to `<SERVER_IP>` via A records, then either:
- Use **Cloudflare Proxy (Orange Cloud)** for instant free SSL, **or**
- Install **Caddy / Certbot** on the host to terminate TLS on port 443 and proxy to `localhost:80` / `localhost:8081`.

---

## 5. Build Live Android APKs (Connected to Live Server)
Once your live URL (e.g. `https://minnalconstructions.com/api/v1`) is ready, build the release APKs on your Windows PC:

### Customer App APK
```powershell
cd apps\minnal_customer_app
flutter build apk --release --dart-define=API_URL=https://minnalconstructions.com/api/v1
```
Output: `apps/minnal_customer_app/build/app/outputs/flutter-apk/app-release.apk`

### Staff / Admin App APK
```powershell
cd apps\minnal_staff_app
flutter build apk --release --dart-define=API_URL=https://minnalconstructions.com/api/v1
```
Output: `apps/minnal_staff_app/build/app/outputs/flutter-apk/app-release.apk`
