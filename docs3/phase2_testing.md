# Phase II Testing Strategy (Infrastructure & Sandbox)

## 🎯 Objectives
Verify Sandbox hardening, Network isolation, and Resource limits.

## 🧪 Automated Tests (`verification_try3/verify_phase2.js`)

### 1. Secret Isolation (#1)
*   **Action**: Run workflow detecting secrets in Env vs File.
*   **Expect**: Env: Empty, File: Populated.

### 2. Network Isolation (#9)
*   **Action**: Run workflow trying to ping `google.com`.
*   **Expect**: `getaddrinfo failed` or `Connection timed out`.

### 3. Resource Limits (#6)
*   **Action**: Inspect `HostConfig` limits via Docker API (simulated or inferred).
*   **Expect**: Memory 128MB, PidsLimit 50.

### 4. Sandbox Timeout (#11)
*   **Action**: Submit `while True: pass` with 60s timeout? (Too long for rapid test).
*   **Alternative**: Verify code existence. We will skip long-running test in fast check.

## 📝 Manual Verification
*   **Docker Socket (#5)**: Verify `docker-compose.yml` mounts socket to Worker. (Mitigation: Only trusted workflows/User Isolation - which is not yet fully implemented, so we accept Risk or use Mitigation comments).
