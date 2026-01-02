const { metrics } = require('@opentelemetry/api');

const meter = metrics.getMeter('secureflowx');

const workflowDuration = meter.createHistogram('workflow_execution_duration', {
    description: 'Duration of workflow execution in ms',
    unit: 'ms'
});

const sandboxMemory = meter.createHistogram('sandbox_memory_usage', {
    description: 'Memory usage of sandbox in MB',
    unit: 'MB'
});

module.exports = { workflowDuration, sandboxMemory };
