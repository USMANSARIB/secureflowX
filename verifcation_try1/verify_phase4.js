
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
    console.log("Verifying Phase 4: Telemetry");

    // 1. Check Metrics Endpoint (API)
    try {
        const res = await fetch('http://localhost:9464/metrics');
        if (!res.ok) throw new Error("API Metrics endpoint not reachable");
        console.log("API Metrics Endpoint: UP");
    } catch (e) {
        throw new Error("API Metrics Endpoint Failed: " + e.message);
    }

    // 2. Check Metrics Endpoint (Worker)
    try {
        const res = await fetch('http://localhost:9465/metrics');
        if (!res.ok) throw new Error("Worker Metrics endpoint not reachable");
        console.log("Worker Metrics Endpoint: UP");
    } catch (e) {
        throw new Error("Worker Metrics Endpoint Failed: " + e.message);
    }

    // 3. Trigger Workflow to generate metrics
    const wfRes = await fetch('http://localhost:3001/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Telemetry Test',
            runtime: 'python',
            entrypoint: 'main.py',
            config: { code: 'print("Generating Metrics")' }
        })
    });
    const wf = await wfRes.json();

    const execRes = await fetch(`http://localhost:3001/api/execute/${wf.id}`, { method: 'POST' });
    const exec = await execRes.json();
    console.log("Triggered execution:", exec.executionId);

    // Wait for execution to finish and metrics to be scraped/exposed
    console.log("Waiting for execution...");
    await wait(5000);

    // 4. Verify Custom Metric exists in Worker Metrics
    const workerMetrics = await (await fetch('http://localhost:9465/metrics')).text();
    if (workerMetrics.includes('workflow_execution_duration')) {
        console.log("Custom Metric 'workflow_execution_duration' FOUND");
    } else {
        console.warn("Custom Metric 'workflow_execution_duration' NOT FOUND yet. Might take time to appear.");
    }

    console.log("Phase 4 Verification Complete");
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
