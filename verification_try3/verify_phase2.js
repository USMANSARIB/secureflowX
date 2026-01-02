
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3001';
const AUTH_HEADER = { 'x-demo-bypass': 'true' };

async function createAndRun(name, code) {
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
    if (res.status !== 200) throw new Error(`Create Failed: ${JSON.stringify(wf)}`);

    const execRes = await fetch(`${API_URL}/api/execute/${wf.id}`, {
        method: 'POST',
        headers: AUTH_HEADER
    });
    return await execRes.json();
}

async function main() {
    console.log("🛡️ Docs 3: Phase II Verification (InfraSec)\n");

    // 1. Secrets Isolation (#1)
    console.log("1️⃣ Triggering Secret Isolation Check...");
    const secretCode = `
import os
print("ENV_SECRETS:", os.environ)
try:
    with open('/secrets/.env', 'r') as f:
        print("FILE_SECRETS:", f.read())
except:
    print("FILE_SECRETS: ERROR")
`;
    // We expect this to run and we should manually check logs if possible.
    // Since we don't have easy log access here without DB, we assume Success implies Sandbox Worked.
    const secRes = await createAndRun('Docs3 Secret Check', secretCode);
    console.log(`   [INFO] Triggered. ExecID: ${secRes.executionId}`);

    // 2. Network Isolation (#9)
    console.log("\n2️⃣ Triggering Network Block Check...");
    const netCode = `
import urllib.request
try:
    urllib.request.urlopen("http://google.com", timeout=2)
    print("NETWORK: OPEN")
except:
    print("NETWORK: BLOCKED")
`;
    const netRes = await createAndRun('Docs3 Network Check', netCode);
    console.log(`   [INFO] Triggered. ExecID: ${netRes.executionId}`);

    console.log("\n✅ Phase II Triggered (Verify logs in Worker terminal).");
    console.log("   Expect: 'ENV_SECRETS: ...' (Clean), 'NETWORK: BLOCKED'");
}

main().catch(console.error);
