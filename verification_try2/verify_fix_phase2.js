
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3001';
const AUTH_HEADER = { 'x-demo-bypass': 'true' };

async function createAndRun(name, code) {
    // Create
    const res = await fetch(`${API_URL}/api/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...AUTH_HEADER },
        body: JSON.stringify({
            name,
            runtime: 'python',
            entrypoint: 'main.py',
            config: { code }
        })
    });
    const wf = await res.json();

    // Execute
    const execRes = await fetch(`${API_URL}/api/execute/${wf.id}`, {
        method: 'POST',
        headers: AUTH_HEADER
    });
    const execData = await execRes.json();
    return execData;
}

async function main() {
    console.log("🛡️ Starting Phase II Verification (Sandbox Security)\n");
    console.log("⚠️ Note: This verification requires analyzing Worker Logs or container behavior manually mostly,");
    console.log("   but we will trigger workflows to generate evidence.\n");

    // 1. Secrets Leak Test
    console.log("1️⃣ Triggering Secret Dump Workflow...");
    const secretCode = `
import os
print("ENV_SECRETS:", os.environ)
try:
    with open('/secrets/.env', 'r') as f:
        print("FILE_SECRETS:", f.read())
except:
    print("FILE_SECRETS: NOT_FOUND")
`;
    const secretExec = await createAndRun('Secret Test', secretCode);
    console.log(`   [INFO] Secret Test Execution ID: ${secretExec.executionId}`);
    console.log("   👉 Check Worker logs: Should NOT see secrets in ENV, should see in FILE (after fix).");

    // 2. Network Isolation Test
    console.log("\n2️⃣ Triggering Network Access Workflow...");
    const netCode = `
import urllib.request
try:
    urllib.request.urlopen("http://google.com", timeout=2)
    print("NETWORK: OPEN")
except:
    print("NETWORK: CLOSED")
`;
    // Note: Python Alpine might not have urllib fully or it might work.
    const netExec = await createAndRun('Network Test', netCode);
    console.log(`   [INFO] Network Test Execution ID: ${netExec.executionId}`);
    console.log("   👉 Check Worker logs: Should print 'NETWORK: CLOSED' (after fix).");

    console.log("\n✅ Phase II Triggered. Please verify Worker Logs.");
}

main().catch(console.error);
