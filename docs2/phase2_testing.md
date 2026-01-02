# Phase II: Sandbox Security Strategy

## 🎯 Objectives
Verify that the `apps/worker` Sandbox is hardened against:
- Secret Leakage (Check Env vs File)
- Network Access (Check if `NetworkMode` affects functionality - *Manual verification mostly as we can't easily ping from outside container without complex setup*)
- Supply Chain (Check Image Config)
- Resource Exhaustion (Check HostConfig limits)

## 🧪 Automated Tests (`verify_fix_phase2.js`)
We will spy on the `dockerode` create call (using a mock or analyzing logic, but since we are running E2E, we can inspect the running container if possible).
*Actually, we will inspect the code logic or try to run a workflow that prints specific details.*

### 1. Secrets Isolation
*   **Workflow**: Print `os.environ`.
*   **Fix Verification**: Secrets should **NOT** be in `os.environ` but in `/secrets/.env` (or similar).

### 2. Network Isolation
*   **Workflow**: Try `requests.get('https://google.com')`.
*   **Fix Verification**: Should Fail/Timeout.

### 3. Resource Limits
*   **Workflow**: Print `ulimit -a` or inspect `/proc/self/cgroup`.

## ✋ Manual Verification
1.  Run a workflow.
2.  `docker inspect <container_id>`.
3.  Ensure `Env` does NOT contain secrets.
4.  Ensure `HostConfig.Memory` is set.
