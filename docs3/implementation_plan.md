# 🛡️ Vulnerability Remediation Plan (Docs 3)

This plan addresses the **19 Vulnerabilities** identified in the Master Security Analyst Report.

## 📅 Phased Approach

| Phase | Usage | Vulnerabilities Covered |
| :--- | :--- | :--- |
| **I** | **Application Security** | #3 (Auth), #4 (Input), #7 (Timing), #8 (Rate Limit), #10 (Vault), #16 (CORS) |
| **II** | **Infrastructure & Sandbox** | #1 (Secrets), #2 (Image), #5 (Socket), #6 (Resources), #9 (Network), #11 (Timeout) |
| **III** | **Compliance & Ops** | #12 (Logs), #15 (Prometh), #17 (Size), #18 (Audit), #19 (Retention), #13 (Scan), #14 (Temporal) |

---

## Phase I: Application Security

**Goal**: Secure the API layer and Credential Management.

### 1. Vault Token Leakage (#10) - **NEW FIX**
*   **Current**: `process.env.VAULT_TOKEN` exists in memory.
*   **Fix**: Delete env var after initialization. (AppRole is too complex for this demo, will verify deletion).

### 2. Timing Attack (#7) - **VERIFY**
*   **Current**: `jwt.verify` (Safe). `auth.js` bypass check might be unsafe.
*   **Fix**: Ensure `x-demo-bypass` comparison is safe or remove if possible (keep for test).

### 3. Rate Limit Atomicity (#8) - **VERIFY**
*   **Current**: `rate-limiter-flexible` (Safe).

### 4. Input Validation & Auth (#3, #4) - **RE-VERIFY**
*   **Current**: Joi implemented. Ownership implemented.

---

## Phase II: Infrastructure & Sandbox

**Goal**: Lock down the Worker.

### 1. Docker Socket (#5) - **MITIGATE**
*   **Current**: Mounted socket.
*   **Fix**: We cannot remove it without breaking `dockerode` sibling container logic on this host.
*   **Mitigation**: Document risk. Ensure `sandbox.js` validation prevents arbitrary container spawning (Input Validation on Config).

### 2. Sandbox Hardening (#1, #2, #6, #9, #11) - **RE-VERIFY**
*   **Current**: Tmpfs, Network None, Limits, Timeout already implemented.

---

## Phase III: Compliance & Ops

**Goal**: Long-term data health.

### 1. Data Retention (#19) - **NEW FIX**
*   **Fix**: Add `cleanup_old_executions` SQL function to `init.sql` (or apply via db query).

### 2. Prometheus Auth (#15) - **MITIGATE**
*   **Fix**: Bind to `127.0.0.1` in docker-compose.

### 3. Review Compliance (#12, #17, #18) - **RE-VERIFY**
*   **Current**: Logger, Size Limit, Audit Log implemented.

---

## ✅ Verification Strategy (Docs 3)

Scripts in `verification_try3/` will strictly test against the Analyst Report criteria.
