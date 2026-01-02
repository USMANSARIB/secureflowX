
const { Pool } = require('pg');
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3001';
const AUTH_HEADER = { 'x-demo-bypass': 'true' };

const db = new Pool({
    connectionString: 'postgresql://postgres:password@localhost:5432/secureflowx'
});

async function main() {
    console.log("🛡️ Starting Phase III Verification (Compliance & Ops)\n");

    // 1. Trigger Workflow to generate Audit Log
    console.log("1️⃣ Triggering Workflow for Audit Trace...");
    const res = await fetch(`${API_URL}/api/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...AUTH_HEADER },
        body: JSON.stringify({
            name: 'Audit Test',
            runtime: 'python',
            entrypoint: 'main.py',
            config: { code: 'print("audit")' }
        })
    });
    const wf = await res.json();
    const execRes = await fetch(`${API_URL}/api/execute/${wf.id}`, {
        method: 'POST',
        headers: AUTH_HEADER
    });
    const execData = await execRes.json();
    console.log(`   [INFO] Execution ID: ${execData.executionId}`);

    // Wait for DB write (Audit log usually written on start or completion)
    // Our fix will write on START in execute.js
    await new Promise(r => setTimeout(r, 1000));

    // 2. Verify Audit Log Entry
    console.log("\n2️⃣ querying Audit Logs...");
    const auditRes = await db.query(
        "SELECT * FROM audit_logs WHERE metadata->>'executionId' = $1 OR metadata->>'workflowId' = $2",
        [execData.executionId, wf.id]
    );

    // Note: Our fix will likely insert into audit_logs.
    // If we haven't implemented it yet, this will fail.
    // Logic: execute.js inserts into 'executions', but we proposed adding 'audit_logs' insert.

    if (auditRes.rows.length > 0) {
        console.log(`   [PASS] Found ${auditRes.rows.length} audit records.`);
        console.log(`   Sample: ${JSON.stringify(auditRes.rows[0].metadata)}`);
    } else {
        console.log("   [FAIL] No audit records found.");
    }

    // 3. Verify Log Sanitizer (Unit Test)
    console.log("\n3️⃣ Testing Log Sanitizer...");
    try {
        const { sanitizeLog } = require('../apps/api/src/utils/logger'); // We will create this
        const safe = sanitizeLog("Hello\nWorld\rInjection");
        if (safe === "Hello_World_Injection") {
            console.log("   [PASS] Sanitizer works.");
        } else {
            console.log(`   [FAIL] Sanitizer output: ${safe}`);
        }
    } catch (e) {
        console.log("   [FAIL] Logger module not found.");
    }

    await db.end();
}

main().catch(console.error);
