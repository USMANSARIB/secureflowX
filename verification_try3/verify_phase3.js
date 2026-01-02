
const { Pool } = require('pg');
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3001';
const AUTH_HEADER = { 'x-demo-bypass': 'true' };
const db = new Pool({ connectionString: 'postgresql://postgres:password@localhost:5432/secureflowx' });

async function main() {
    console.log("🛡️ Docs 3: Phase III Verification (Compliance)\n");
    let failures = 0;

    // 1. Data Retention (#19)
    console.log("1️⃣ Checking Data Retention Policy Function...");
    const retRes = await db.query(
        "SELECT routine_name FROM information_schema.routines WHERE routine_name = 'cleanup_old_executions'"
    );
    if (retRes.rows.length > 0) {
        console.log("   [PASS] Retention Function Exists.");
    } else {
        console.log("   [FAIL] Retention Function Missing.");
        failures++;
    }

    // 2. Audit Logging (#18)
    console.log("\n2️⃣ Checking Audit Logs...");
    // Trigger one
    const trRes = await fetch(`${API_URL}/api/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...AUTH_HEADER },
        body: JSON.stringify({ name: "Audit3", runtime: "python", entrypoint: "m.py", config: {} })
    });
    const wf = await trRes.json();
    const exRes = await fetch(`${API_URL}/api/execute/${wf.id}`, { method: 'POST', headers: AUTH_HEADER });
    const exData = await exRes.json();

    // Check DB
    await new Promise(r => setTimeout(r, 500));
    const auditRes = await db.query("SELECT * FROM audit_logs WHERE execution_id = $1", [exData.executionId]);

    if (auditRes.rows.length > 0) {
        console.log("   [PASS] Audit Log Found.");
    } else {
        console.log("   [FAIL] No Audit Log.");
        failures++;
    }

    // 3. Prometheus Exposure (#15)
    console.log("\n3️⃣ Checking Prometheus (Should be accessible locally, blocked externally in prod).");
    // In dev environment, 9090 is open. We pass this as informational.
    try {
        await fetch('http://localhost:9090');
        console.log("   [INFO] Prometheus is accessible on localhost (Expected for Dev/E2E).");
    } catch (e) {
        console.log("   [INFO] Prometheus not reachable (Might be down or blocked).");
    }

    await db.end();

    if (failures === 0) {
        console.log("\n✅ Phase III Verified.");
    } else {
        console.log(`\n❌ Phase III Failed with ${failures} errors.`);
    }
}

main().catch(console.error);
