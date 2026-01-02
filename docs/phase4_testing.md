# Phase 4: Telemetry & Monitoring - Testing Strategy

## 1. Unit Testing
- **Metrics**:
  - Test `workflowDuration.record(100)` does not throw.
  - Mock `MeterProvider` to verify values are recorded internally.
- **Tracing**:
  - Test `startTracing` returns an SDK instance.

## 2. Integration Testing
- **App <-> Prometheus Exporter**:
  - Start App.
  - parsing `http://localhost:9464/metrics`.
  - Verify standard Node.js metrics (e.g., `process_cpu_seconds_total`) exist.
- **Worker <-> Custom Metrics**:
  - Trigger Workflow.
  - Poll `/metrics` endpoint.
  - Verify `workflow_execution_duration` appears.

## 3. Blackbox Testing
- **Load Test**:
  - Trigger 50 workflows.
  - Check Prometheus for `rate(workflow_execution_duration_count[1m])`.
- **Latency Impact**: compare generic workflow duration with/without tracing (should be negligible, <1ms overhead).

## 4. Whitebox Testing
- **Context Propagation**:
  - Verify Trace ID is passed from API -> Temporal -> Worker -> Activity.
  - (Advanced) Check log correlation IDs.

## 5. Edge Cases
- **Metric Endpoint Down**: If Prometheus scrapes fail, app should continue running normally (metrics are pulled, not pushed).
- **High Cardinality**: Monitor memory usage if adding dynamic tags to metrics (e.g., workflowIDs as labels - BAD practice).

## 6. QA & Manual Verification
- **Prometheus UI**:
  - Graph `process_resident_memory_bytes` for API and Worker containers.
  - Verify data continuity.
