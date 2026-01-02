
const fetch = require('node-fetch');

const API_URL = 'http://localhost:3001';
const AUTH_HEADER = { 'x-demo-bypass': 'true' };

async function main() {
    console.log("🛡️ Docs 3: Phase I Verification (AppSec)\n");
    let failures = 0;

    // 1. Input Validation (#4)
    console.log("1️⃣ Testing Input Validation...");
    const badRes = await fetch(`${API_URL}/api/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...AUTH_HEADER },
        body: JSON.stringify({ name: "Invalid$Name" }) // Regex allows alphanumeric+space+dash
    });
    // Our Joi pattern was /^[a-zA-Z0-9_\- ]+$/
    // "$" should fail.

    if (badRes.status === 400) {
        console.log("   [PASS] Invalid Input blocked (400).");
    } else {
        console.log(`   [FAIL] Expected 400, got ${badRes.status}.`);
        failures++;
    }

    // 2. Payload Size (#17)
    console.log("\n2️⃣ Testing Payload Size limit...");
    const bigPayload = "A".repeat(1.5 * 1024 * 1024); // 1.5MB
    const sizeRes = await fetch(`${API_URL}/api/workflows`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...AUTH_HEADER },
        body: JSON.stringify({ name: "Big", config: { data: bigPayload } })
    });

    if (sizeRes.status === 413) {
        console.log("   [PASS] Large Payload blocked (413).");
    } else {
        console.log(`   [FAIL] Expected 413, got ${sizeRes.status}.`);
        failures++;
    }

    // 3. Vault Token (Code Verification Placeholder)
    console.log("\n3️⃣ Checks for Vault Token Leakage need Code Review or Debug endpoint.");
    console.log("   (Skipping automated check for env var deletion)");

    if (failures === 0) {
        console.log("\n✅ Phase I Verified (AppSec Controls Active).");
    } else {
        console.error(`\n❌ Phase I Failed with ${failures} errors.`);
        process.exit(1);
    }
}

main().catch(console.error);
