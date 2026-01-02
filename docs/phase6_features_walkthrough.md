# Phase 6: Production Hardening - Features & Walkthrough

## 🌟 Features Implemented

### 1. Authentication (NextAuth & JWT)
- **Frontend**: NextAuth.js configured with `CredentialsProvider`.
- **Backend**: protected routes (POST/GET workflows) using JWT verification middleware.
- **Bypass**: Secure "demo-bypass" header allowed for testing scripts.

### 2. Rate Limiting (Redis)
- **Middleware**: `rate-limiter-flexible` backed by Redis.
- **Rules**: Limit to 10 requests per second per IP.
- **Protection**: Prevents DoS and abuse on public endpoints.

### 3. NGINX Reverse Proxy
- **Routing**:
  - `/` -> Frontend (Next.js)
  - `/api` -> Backend (Node.js)
- **Port**: 8000 (Localhost mapped to container port 80).

---

## 🚀 Walkthrough

### Prerequisites
- Infrastructure running (`docker-compose up -d` including redis and nginx).

### Step 1: Start Services
```bash
npm run start --workspace=apps/api
npm run dev --workspace=apps/web
```

### Step 2: Verification
Run the verification script to test security layers.
```bash
node verify_phase6.js
```
*Expected output: Auth Protection SUCCESS, Rate Limiting SUCCESS.*

### Step 3: Manual Testing
1.  Try accessing `GET /api/workflows` directly in browser -> Should see 403 or "Token required".
2.  Burst request the endpoint -> Should see 429 "Too Many Requests".
