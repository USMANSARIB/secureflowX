const { Connection, Client } = require('@temporalio/client');

async function main() {
    console.log("Verifying Phase 3: Temporal Orchestration");

    // 1. Connect
    const connection = await Connection.connect({ address: 'localhost:7233' });
    const client = new Client({ connection });
    console.log("Connected to Temporal Server");

    // 2. Start Workflow directly (bypassing API to test worker/temporal connection first)
    // Or we could test via API. Let's test via API to verify full flow? 
    // Actually, prompt plan says "Connect to Temporal Client. Start ExecutionWorkflow".

    const code = 'print("Temporal Verification Check")';
    const handle = await client.workflow.start('runExecutionWorkflow', {
        taskQueue: 'secureflowx-queue',
        workflowId: `verify-${Date.now()}`,
        args: [{ workflowId: 'test-wf', code, secrets: {} }]
    });

    console.log(`Started workflow ${handle.workflowId}`);

    // 3. Wait for result
    const result = await handle.result();
    console.log("Workflow Result:", JSON.stringify(result));

    if (result.exitCode !== 0) throw new Error("Workflow failed in sandbox");

    console.log("Phase 3 Verification Complete");
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
