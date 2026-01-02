# Phase 4: Telemetry & Monitoring - Features & Walkthrough

## 🌟 Features Implemented

### 1. OpenTelemetry Instrumentation
- **Library**: `@opentelemetry/sdk-node` with auto-instrumentations.
- **Components**:
  - `apps/api`: Tracing enabled on port 9464.
  - `apps/worker`: Tracing enabled on port 9465.
- **Custom Metrics**:
  - `workflow_execution_duration`: Histogram tracking workflow latency.
  - `sandbox_memory_usage`: Histogram tracking container memory.

### 2. Prometheus Integration
- **Infrastructure**: Added `prometheus` container to Docker Compose.
- **Config**: Scrapes `host.docker.internal:9464` (API) and `9465` (Worker) every 5s.
- **Access**: Available at `http://localhost:9090`.

---

## 🚀 Walkthrough

### Prerequisites
- Phase 3 setup completed (Docker running).

### Step 1: Start Services with Telemetry
Telemetry is initialized automatically when the services start.
```bash
npm run start --workspace=apps/api
npm run start --workspace=apps/worker
```

### Step 2: Verification
Run the verification script to check endpoints and trigger a traced workflow.
```bash
node verify_phase4.js
```

### Expected Output
```text
Verifying Phase 4: Telemetry
API Metrics Endpoint: UP
Worker Metrics Endpoint: UP
Triggered execution: [UUID]
Waiting for execution...
Phase 4 Verification Complete
```

### Step 3: View Metrics
1. Open Prometheus: `http://localhost:9090`.
2. Query: `http_request_duration_seconds_count` or `workflow_execution_duration_bucket`.
