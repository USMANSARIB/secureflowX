# Phase 6: Production Hardening - Testing Strategy

## 1. Unit Testing
- **Rate Limiter**:
  - Mock Redis.
  - Test consuming points.
  - Verify rejection after limit.
- **Auth Middleware**:
  - Mock Request with Valid/Invalid/Missing Token.
  - Verify `req.user` population or 401/403 response.

## 2. Integration Testing
- **End-to-End Auth**:
  - Frontend Login -> Receive Session.
  - Frontend Call API -> Header injected -> API accepts.
- **NGINX Routing**:
  - Request `http://localhost:8000/api/health` -> Should reach API (if mapped correctly).
  - Request `http://localhost:8000/` -> Should reach Frontend.

## 3. Blackbox Testing
- **Security Scan**: Run `OWASP ZAP` or similar against endpoints.
- **Rate Limit Check**: Use `ab` (Apache Bench) to flood API.
  - `ab -n 100 -c 10 http://localhost:3001/health`
  - Verify failed requests > 0.

## 4. Whitebox Testing
- **Redis Inspection**: Connect to Redis (`docker exec -it ... redis-cli`) and check keys `middleware:...`.
- **Logs**: Check API logs for "Too Many Requests" rejections.

## 5. QA & Manual Verification
- **Login Flow**:
  - Go to `/api/auth/signin`.
  - Enter mocked credentials (admin/admin).
  - Verify redirection to home.
