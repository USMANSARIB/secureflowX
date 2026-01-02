# 🔄 User & Client Flows (Happy Paths & Edge Cases)

This document outlines the primary interaction flows for **Freelancers** (Workflow Creators) and **Clients** (Workflow Executors), including critical edge cases and security boundaries.

---

## 🧑‍💻 Freelancer Flow (Workflow Creator)

**Goal**: Design, Configure, and Publish secure workflows to the marketplace.

### 🟢 Happy Path
1.  **Authentication**: Freelancer logs in (`POST /api/auth/signin`).
    *   *System*: Issues JWT with `role: freelancer`.
2.  **Workflow Creation**: Submits `POST /api/workflows` with Python code and `config.yaml`.
    *   *Input*: `{ name: "Data Scraper", runtime: "python", entrypoint: "main.py", config: { ... } }`
    *   *System*: Validates Schema (Joi), checks Quotas, stores in DB (`status: draft`).
3.  **Secret Mapping**: Defines required secrets (e.g., `API_KEY`).
    *   *System*: Maps secret keys to Vault paths (does NOT store value).
4.  **Publish**: Updates status to `published`.
    *   *System*: Makes workflow visible in Marketplace.

### 🔸 Edge Cases & Error Handling

| Scenario | Input/Action | Expected Outcome | System Response |
| :--- | :--- | :--- | :--- |
| **Malicious Config** | Upload `config` > 10MB or nested 100 levels deep. | **Blocked** | `413 Payload Too Large` or `400 Bad Request` (Validation Limit). |
| **Invalid Runtime** | Request `runtime: "binary_exploit"`. | **Blocked** | `400 Bad Request` (Joi validation: only 'python'/'node' allowed). |
| **Secret Stealing** | Code: `print(os.environ)` to dump env. | **Mitigated** | Logs show valid execution, but **Secrets are NOT in Env**. They are in `/secrets/.env`. |
| **Network Abuse** | Code: `requests.get('http://mining-pool.com')`. | **Blocked** | **Timeout** or `Connection Error` (NetworkMode: none). |
| **Infinite Loop** | Code: `while True: pass`. | **Terminated** | Execution stopped after 60s (Timeout enforced). |
| **Unauthorized Edit** | Try to Update another user's workflow ID. | **Blocked** | `403 Forbidden` (Ownership Check). |

---

## 🏢 Client Flow (Workflow Executor)

**Goal**: Browse, Configure, and Execute workflows safely.

### 🟢 Happy Path
1.  **Discovery**: Client browses Marketplace (`GET /api/workflows`).
    *   *System*: Returns list of `published` workflows.
2.  **Configuration**: Client selects Workflow and provides input arguments (e.g., `target_url`).
3.  **Execution Trigger**: Clicks "Run" (`POST /api/execute/:id`).
    *   *System*: 
        1. Checks User Balance/Permissions.
        2. Generates `execution_id`.
        3. Audit Log: `EXECUTION_STARTED`.
        4. Triggers Temporal Workflow.
4.  **Monitoring**: Polling status (`GET /api/executions/:id`).
    *   *System*: Returns `running` -> `completed`.
5.  **Result Retrieval**: View Logs/Output.
    *   *System*: Returns sanitized logs (no secrets).

### 🔸 Edge Cases & Error Handling

| Scenario | Input/Action | Expected Outcome | System Response |
| :--- | :--- | :--- | :--- |
| **Concurrent Spam** | Click "Run" 50 times in 1 second. | **Throttled** | `429 Too Many Requests` (Redis Rate Limit). |
| **Missing Secrets** | Workflow requires `API_KEY` but Client/Freelancer hasn't mapped it. | **Failed** | Execution fails gracefully with "Secret not found" or app crash in logs. |
| **Workflow Deleted** | Execute a workflow that was just deleted by Freelancer. | **Failed** | `404 Not Found`. |
| **System Overload** | 1000 Clients execute simultaneously. | **Queued** | Temporal queues tasks. Latency increases, but no data loss. |
| **Output Injection** | Workflow prints fake logs: `[ERROR] System Hacked`. | **Sanitized** | Logger escapes control characters; UI displays raw text safely. |

---

## 🛡️ Security Boundaries (Cross-Flow)

### The "Wall"
*   **Freelancers** cannot access **Client** execution data.
*   **Clients** cannot access **Freelancer** source code (unless Open Source mode).
*   **Sandboxes** are ephemeral and fully isolated (No persistence between runs).

### Failure Modes
*   **Database Down**: API returns 500, but Rate Limiter (Redis) might still block spam first.
*   **Temporal Down**: API accepts request (200), queues in internal DB (`pending`), but execution stalls until Temporal recovers.
*   **Worker Crash**: Temporal retries task automatically (up to retry limit).
