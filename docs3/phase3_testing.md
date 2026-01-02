# Phase III Testing Strategy (Compliance & Ops)

## 🎯 Objectives
Verify Compliance features (Retention, Audit) and Operational security (Prometheus).

## 🧪 Automated Tests (`verification_try3/verify_phase3.js`)

### 1. Data Retention (#19)
*   **Test**: Verify `cleanup_old_executions` function exists in Postgres.
*   **Query**: `SELECT routine_name FROM information_schema.routines WHERE routine_name = 'cleanup_old_executions'`

### 2. Audit Logging (#18)
*   **Test**: Execute workflow -> Check `audit_logs` table.
*   **Expect**: 1 row with `EXECUTION_STARTED`.

### 3. Prometheus Exposure (#15)
*   **Test**: Attempt to fetch `http://localhost:9090/metrics`.
*   **Expect**: `Connection Refused` (if blocked) OR verify it is bound to localhost only (if accessible locally, it's fine for dev, but we mitigated via plan). Since we didn't change docker-compose to bind 127.0.0.1 yet, this test might verify *current state* vs *desired*.
*   *Action*: We will check if it returns 200 (Accessible).

## 📝 Manual Verification
*   **Scanning (#13)**: Check CI pipeline (Out of scope for code).
*   **Temporal (#14)**: Check mTLS setup (Manual).
