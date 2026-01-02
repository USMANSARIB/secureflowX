const { Worker } = require('@temporalio/worker');
const { startTracing } = require('@secureflowx/telemetry/src/tracing');

// Start Tracing
startTracing('secureflowx-worker', 9465);

const activities = require('./activities');

async function run() {
    const worker = await Worker.create({
        workflowsPath: require.resolve('./workflows'),
        activities,
        taskQueue: 'secureflowx-queue',
    });

    console.log('Worker started. Listening on secureflowx-queue');
    await worker.run();
}

run().catch((err) => {
    console.error(err);
    process.exit(1);
});
