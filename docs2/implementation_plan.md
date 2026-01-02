# 🛡️ Vulnerability Remediation Plan

This document outlines the phased approach to resolving the security vulnerabilities identified in the **SecureFlowX Security Report**.

## 🛑 Principles
1.  **Preserve Core Logic**: Backend business logic remains unchanged; only security layers are enhanced.
2.  **Phase-by-Phase Verification**: Each phase includes specific automated tests in `verification_try2/`.
3.  **Zero Trust**: Assume all inputs are malicious and all environments are hostile.

---

## 📅 Roadmap Overview

| Phase | Focus Area | Vulnerabilities Addressed | Verification Script |
| :--- | :--- | :--- | :--- |
| **I** | **API Security & Validation** | #3 (Auth Gap), #4 (Input Validation), #16 (CORS), #17 (Size Limit) | `verify_fix_phase1.js` |
| **II** | **Sandbox Hardening** | #1 (Secrets), #2 (Image Pin), #6 (Resources), #9 (Network), #11 (Timeout) | `verify_fix_phase2.js` |
| **III** | **Compliance & Ops** | #10 (Vault), #12 (Logs), #15 (Prometheus), #18 (Audit), #19 (Retention) | `verify_fix_phase3.js` |

---

## Phase I: API Security & Input Validation

**Goal**: Secure the entry points (`apps/api`) against unauthorized access and malicious payloads.

### 1. Authorization & Ownership (#3)
*   **Fix**: Update `POST /api/execute/:id` to check if `workflow.freelancer_id` matches `req.user.id` (or if user is admin).
*   **Implementation**: Add DB query to validate ownership before triggering Temporal.

### 2. Input Validation Layer (#4, #17)
*   **Fix**: Introduce `Joi` or `Zod` validation schemas for `POST /api/workflows`.
*   **Fix**: Limit request body size in `express.json({ limit: '1mb' })`.
*   **Implementation**: Create `src/utils/validation.js` and apply middleware.

### 3. Network Security (#16)
*   **Fix**: Configure CORS to only allow specific origins (e.g., `process.env.FRONTEND_URL`).
*   **Implementation**: Update `cors` config in `index.js`.

---

## Phase II: Sandbox Hardening

**Goal**: Lock down the execution environment (`apps/worker`) to prevent escapes and data leaks.

### 1. Secure Secrets Passing (#1)
*   **Fix**: Stop passing secrets via `Env`. Write them to a tmpfs file inside the container or stdin.
*   **Implementation**: Usage of `dockerode`'s `Cmd` to write to file + `tmpfs` mount.

### 2. Container Constraints (#6, #11)
*   **Fix**: Add `Memory`, `NanoCPUs`, `PidsLimit`, and `ulimits`.
*   **Fix**: Add `Promise.race` with timeout for `container.wait()`.

### 3. Network Isolation (#9)
*   **Fix**: Enforce `NetworkMode: 'none'` (or restricted bridge if needed).
*   **Implementation**: Uncomment network restriction in `sandbox.js`.

### 4. Supply Chain Security (#2)
*   **Fix**: Pin `python:3.11-alpine` to its SHA256 digest.

---

## Phase III: Compliance & Observability

**Goal**: Ensure actions are logged, data is managed, and telemetry is secure.

### 1. Audit Logging (#18)
*   **Fix**: Actually insert records into `audit_logs` table on execution start/finish.
*   **Implementation**: Update `execute.js` and Temporal Activities to write to DB.

### 2. Log Sanitization (#12)
*   **Fix**: Create a logger wrapper that strips newlines/CR from user inputs before logging.

### 3. Vault Token Security (#10)
*   **Fix**: Simulate token rotation or at least don't default to hardcoded 'root' in prod code (use config/env properly).

### 4. Data Retention (#19)
*   **Fix**: Add `cleanup_old_executions` SQL function and instructions for cron (or simple node-cron job in API).

---

## ✅ Verification Strategy

For each phase, run:
1.  `node verification_try2/verify_fix_phaseX.js`
2.  Check `docs2/phaseX_testing.md` for manual steps.
