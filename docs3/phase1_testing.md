# Phase I Testing Strategy (AppSec)

## 🎯 Objectives
Verify Authentication, Input Validation, and Secret Management handling.

## 🧪 Automated Tests (`verification_try3/verify_phase1.js`)

### 1. Vault Token Safety (#10)
*   **Test**: Access `http://localhost:3001/api/debug/env` (We might need to temporarily enable a debug endpoint or check via `verify_system` if we can inspect process).
*   **Simpler Test**: Verify code deletes `process.env.VAULT_TOKEN`. *Blackbox test difficult.*

### 2. Input Validation (#4)
*   **Test**: `POST /api/workflows` with invalid Joi schema.
*   **Expected**: `400 Bad Request`.

### 3. Auth & Ownership (#3)
*   **Test**: Access workflow belonging to another user.
*   **Expected**: `403 Forbidden`.

### 4. CORS (#16)
*   **Test**: OPTIONS request with wrong Origin.
*   **Expected**: CORS failure.
