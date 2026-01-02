# Phase I: API Security Testing Strategy

## 🎯 Objectives
Verify that the API correctly rejects invalid inputs, unauthorized execution attempts, and enforces network constraints.

## 🧪 Automated Tests (`verify_fix_phase1.js`)

### 1. Ownership Validation Logic
*   **Scenario**: User A tries to execute User B's workflow.
*   **Expected**: `403 Forbidden`.
*   **Current State**: `200 OK` (Vulnerable).

### 2. Input Validation
*   **Scenario**: Send `POST /api/workflows` with massive payload (2MB) or invalid fields.
*   **Expected**: `413 Payload Too Large` or `400 Bad Request`.
*   **Current State**: `200 OK` or Crash.

### 3. CORS Policy
*   **Scenario**: Request from `http://evil.com` origin.
*   **Expected**: CORS Error (Access-Control-Allow-Origin mismatch).

## ✋ Manual Walkthrough

1.  **Authenticate**: Use Custom Header `x-demo-bypass: true`.
2.  **Create Workflow**: POST valid payload.
3.  **Try Execute**:
    *   As Owner: Should pass.
    *   As Imposter (Modify `verify_fix_phase1.js` logic to simulate different user ID): Should fail.
