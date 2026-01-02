# Phase 1: Minimal Viable Core - Testing Strategy

## 1. Unit Testing
**Focus**: Individual components in isolation.
- **API Routes (`apps/api`)**:
  - Test `/health` endpoint returns 200.
  - Test `/api/workflows` payload validation (missing fields).
  - Mock DB queries to verify controller logic.
- **Worker (`apps/worker`)**:
  - Test `executeWorkflow` function with mocked `dockerode`.
  - Verify parameter passing (secrets, limits) to container creation options.

## 2. Integration Testing
**Focus**: Interaction between components.
- **API <-> Database**:
  - Create a workflow and verify a row exists in `workflows` table.
  - Trigger execution and verify `executions` table update.
- **Worker <-> Docker**:
  - Real container launch (requires Docker).
  - Test returning stdout/stderr from a simple Python script.
  - Verify container cleanup (removal) after execution.

## 3. Blackbox Testing
**Focus**: External behavior without knowing internal code.
- **Scenario 1: Happy Path**: Create Workflow -> Get ID -> Execute -> Expect "Success".
- **Scenario 2: Syntax Error**: Submit Python code with syntax error -> Expect "Failed" status and error logs.
- **Scenario 3: Non-existent Workflow**: Call Execute on UUID `000...` -> Expect 404.

## 4. Whitebox Testing
**Focus**: Internal structure and logic paths.
- **Database State**: Check `executions` table for correct `started_at`, `completed_at`, and `duration_ms` values.
- **Docker Config**: Verify `HostConfig` limits (Memory: 128MB, CPU: 0.5) are actually applied by inspecting the container (via `docker inspect` during run).

## 5. Edge Cases
- **Infinite Loop**: Submit `while True: pass`. Verify timeout (not yet implemented in Phase 1, but noted as failure/hang).
- **Memory Bomb**: Submit code allocating > 128MB. Verify OOM kill or container exit code 137.
- **High Concurrency**: Trigger 10 executions simultaneously. Verify all complete eventually (or queue).
- **Network Isolation**: script trying `requests.get('google.com')` should fail if network disabled.

## 6. QA & Manual Verification
- **Setup**: `npm run start` + `docker-compose up`.
- **Smoke Test**: Run `verify_phase1.js`.
- **Log Review**: Check API console for "Execution failed" or connection errors.
