# Phase 3: Temporal Orchestration - Testing Strategy

## 1. Unit Testing
- **Workflows**: Use `@temporalio/testing` (TestEnvironment) to mock activities and time.
  - Test workflow completes successfully given mocked activity success.
  - Test workflow retries activity on failure.
- **Activities**: Test `runSandboxActivity` in isolation (similar to Phase 1).

## 2. Integration Testing
- **Worker <-> Temporal**:
  - Start Worker and Temporal.
  - Trigger workflow.
  - Verify activity is picked up and executed.
- **API <-> Temporal**:
  - `POST /api/execute` should create a Workflow Execution in Temporal.

## 3. Blackbox Testing
- **Simulate Crash**: Kill Worker process during execution. Restart Worker. Temporal should give the task to the new Worker (reliability test).
- **Timeout**: Set activity timeout to 1s, run activity taking 2s. Verify Workflow receives TimeoutError.

## 4. Whitebox Testing
- **History Check**: Inspect Temporal History (JSON) to verify logical path (TaskScheduled -> TaskStarted -> TaskCompleted).
- **Resources**: Monitor Docker stats for Temporal container.

## 5. Edge Cases
- **Temporal Down**: API should return 500 (or queue locally if using advanced patterns, currently 500).
- **Queue Backlog**: Trigger 100 workflows with 1 worker. Verify they process sequentially/concurrently up to limit.

## 6. QA & Manual Verification
- **Temporal UI**: Check `http://localhost:8233` for Green status on workflows.
- **Logs**: Check Worker logs for "Activity started/completed".
