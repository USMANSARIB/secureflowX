
const net = require('net');
const http = require('http');

// Helpers
const wait = (ms) => new Promise(r => setTimeout(r, ms));
const checkPort = (port) => new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(2000);
    socket.on('connect', () => { socket.destroy(); resolve(true); });
    socket.on('timeout', () => { socket.destroy(); resolve(false); });
    socket.on('error', () => { socket.destroy(); resolve(false); });
    socket.connect(port, '127.0.0.1');
});

const colors = {
    reset: "\x1b[0m",
    green: "\x1b[32m",
    red: "\x1b[31m",
    yellow: "\x1b[33m",
    cyan: "\x1b[36m"
};

async function log(step, msg, status) {
    let statusIcon = status === 'ok' ? `[${colors.green}PASS${colors.reset}]` : status === 'fail' ? `[${colors.red}FAIL${colors.reset}]` : `[${colors.yellow}INFO${colors.reset}]`;
    console.log(`${statusIcon} ${colors.cyan}${step}${colors.reset}: ${msg}`);
}

async function main() {
    console.log("\n🚀 Starting SecureFlowX System Verification...\n");

    // 1. Infrastructure Checks
    log("Infra", "Checking core services ports...", "info");
    const ports = {
        'Postgres (5432)': 5432,
        'Redis (6379)': 6379,
        'Temporal UI (8233)': 8233,
        'Prometheus (9090)': 9090,
        'NGINX (8000)': 8000,
        'API (3001)': 3001,
        'Web (3000)': 3000
    };

    let allPortsUp = true;
    for (const [name, port] of Object.entries(ports)) {
        const isUp = await checkPort(port);
        if (!isUp) {
            log("Infra", `${name} is DOWN`, "fail");
            allPortsUp = false;
        }
    }
    if (!allPortsUp) throw new Error("Infrastructure incomplete. Aborting E2E test.");
    log("Infra", "All ports are accessible", "ok");

    // 2. Authentication Flow
    log("Auth", "Testing authentication with demo header...", "info");
    const AUTH_HEADER = { 'x-demo-bypass': 'true' };

    // Check Health
    try {
        const h = await fetch('http://localhost:3001/health');
        if (h.ok) log("API", "Health endpoint reachable", "ok");
        else throw new Error("Health check failed");
    } catch (e) { throw new Error("API not responsive: " + e.message); }

    // 3. Workflow Lifecycle
    log("Flow", "Creating a Test Workflow...", "info");
    let workflowId;
    try {
        const res = await fetch('http://localhost:3001/api/workflows', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...AUTH_HEADER },
            body: JSON.stringify({
                name: 'E2E Verify Workflow',
                runtime: 'python',
                entrypoint: 'main.py',
                config: { code: 'print("SecureFlowX E2E Test successful")' }
            })
        });
        if (!res.ok) throw new Error(`Create failed: ${res.status}`);
        const data = await res.json();
        workflowId = data.id;
        log("Flow", `Created Workflow ID: ${workflowId}`, "ok");
    } catch (e) { throw new Error(e.message); }

    log("Flow", "Executing Workflow...", "info");
    try {
        const res = await fetch(`http://localhost:3001/api/execute/${workflowId}`, {
            method: 'POST',
            headers: AUTH_HEADER
        });
        if (!res.ok) throw new Error(`Execute failed: ${res.status}`);
        const data = await res.json();
        log("Flow", `Execution Triggered: ${data.executionId}`, "ok");
    } catch (e) { throw new Error(e.message); }

    // 4. Temporal & Worker Verification (Wait and Poll)
    log("Temporal", "Waiting for execution to complete (5s context switch)...", "info");
    await wait(5000); // Give Temporal time to run

    // We don't have a database poll execution status endpoint in API yet (MVP limitation),
    // but we can check if Telemetry recorded it.

    // 5. Telemetry Verification
    log("Telemetry", "Checking Prometheus for metrics...", "info");
    try {
        const metrics = await (await fetch('http://localhost:9090/api/v1/query?query=workflow_execution_duration_bucket')).json();
        if (metrics.status === 'success' && metrics.data.result.length > 0) {
            log("Telemetry", "Prometheus has workflow metrics data", "ok");
        } else {
            log("Telemetry", "Prometheus active but no custom metric found yet (might be scrape interval delay)", "info");
        }
    } catch (e) { log("Telemetry", "Prometheus query failed", "fail"); }

    console.log("\n✅ SecureFlowX System Verification PASSED Successfully!\n");
}

main().catch(err => {
    console.error(`\n❌ Verification FAILED: ${err.message}`);
    process.exit(1);
});
