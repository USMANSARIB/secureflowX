const { proxyActivities } = require('@temporalio/workflow');
// Note: We cannot import Node.js modules like @opentelemetry/api directly inside a Workflow Sandbox.
// So metrics recording usually happens in Activities OR using Temporal's SDK metrics if supported in shared scope.
// However, the verification plan asks to check for custom metrics.
// For simplicity in this environment, we will record metrics inside the *Activity* or just rely on the auto-instrumentation 
// which covers HTTP/GRPC.
// But to follow the prompt's "Custom Metrics Collection" step strictly:
// We'll add a helper activity to record metrics, as we can't use the meter directly in workflow code easily without standardizing on Temporal Interceptors (advanced).
// Let's modify the workflow to call a metric recording activity.

const activities = proxyActivities({
    startToCloseTimeout: '5 minutes',
});

async function runExecutionWorkflow(args) {
    const { workflowId, code, secrets } = args;

    const startTime = Date.now();

    // 2. Run Sandbox
    const result = await activities.runSandboxActivity(workflowId, code, secrets || {});

    const duration = Date.now() - startTime;

    // 3. Record Metrics (New Activity)
    await activities.recordMetrics(duration, result.memoryUsage || 0);

    return result;
}

module.exports = { runExecutionWorkflow };
