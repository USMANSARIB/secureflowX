
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
    console.log("Verifying Phase 5: Frontend");

    // 1. Check Frontend URL
    try {
        const res = await fetch('http://localhost:3000');
        if (!res.ok) throw new Error("Frontend not reachable");
        console.log("Frontend (Landing): UP");
    } catch (e) {
        throw new Error("Frontend connection failed: " + e.message);
    }

    // 2. Check Workflows Page
    try {
        const res = await fetch('http://localhost:3000/workflows');
        if (!res.ok) throw new Error("Workflows page not reachable");
        console.log("Frontend (Marketplace): UP");
    } catch (e) {
        throw new Error("Workflows page failed: " + e.message);
    }

    console.log("Phase 5 Verification Complete (Basic Reachability)");
}

main().catch(err => {
    console.error(err);
    process.exit(1);
});
