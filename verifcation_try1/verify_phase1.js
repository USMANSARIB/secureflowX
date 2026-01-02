
const wait = (ms) => new Promise(r => setTimeout(r, ms));

async function main() {
    console.log('Waiting for API...');
    let up = false;
    for (let i = 0; i < 30; i++) {
        try {
            const res = await fetch('http://localhost:3001/health');
            if (res.ok) { up = true; break; }
        } catch (e) { }
        await wait(1000);
    }

    if (!up) { console.error('API not up'); process.exit(1); }
    console.log('API is up.');

    // Create Workflow
    const wfRes = await fetch('http://localhost:3001/api/workflows', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            name: 'Test Workflow',
            runtime: 'python',
            entrypoint: 'main.py',
            config: { code: 'print("Verification Success")' }
        })
    });

    if (!wfRes.ok) throw new Error('Failed to create workflow: ' + await wfRes.text());
    const wf = await wfRes.json();
    console.log('Created workflow:', wf.id);

    // Execute
    const execRes = await fetch(`http://localhost:3001/api/execute/${wf.id}`, { method: 'POST' });
    if (!execRes.ok) throw new Error('Failed to execute: ' + await execRes.text());
    const exec = await execRes.json();
    console.log('Started execution:', exec.executionId);

    console.log('Phase 1 Verification Complete');
}

main().catch(console.error);
