const { executeWorkflow } = require('./sandbox');
const { workflowDuration, sandboxMemory } = require('@secureflowx/telemetry/src/metrics');

async function runSandboxActivity(workflowId, code, secrets) {
    console.log(`Activity: Running sandbox for ${workflowId}`);
    return await executeWorkflow(workflowId, code, secrets);
}

async function recordMetrics(durationMs, memoryMb) {
    console.log(`Recording metrics: Duration=${durationMs}ms, Memory=${memoryMb}MB`);
    workflowDuration.record(durationMs);
    sandboxMemory.record(memoryMb);
    return true;
}

module.exports = { runSandboxActivity, recordMetrics };
