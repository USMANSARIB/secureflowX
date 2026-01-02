const { Connection, Client } = require('@temporalio/client');

module.exports = (app, db) => {
    app.post('/api/execute/:workflowId', async (req, res) => {
        const { workflowId } = req.params;

        try {
            const workflowRes = await db.query('SELECT * FROM workflows WHERE id = $1', [workflowId]);
            if (workflowRes.rows.length === 0) return res.status(404).json({ error: 'Workflow not found' });
            const workflow = workflowRes.rows[0];

            // SECURITY FIX: Ownership Check (#3)
            // Ensure the requestor owns the workflow or is an admin
            if (workflow.freelancer_id !== req.user.id && req.user.role !== 'admin') {
                return res.status(403).json({ error: 'Unauthorized: You do not own this workflow' });
            }

            // Create execution record
            const execution = await db.query(
                'INSERT INTO executions (workflow_id, client_id, status) VALUES ($1, $2, $3) RETURNING *',
                [workflowId, req.user.id, 'pending']
            );
            const executionId = execution.rows[0].id;

            // SECURITY FIX: Audit Logging (#18)
            await db.query(
                "INSERT INTO audit_logs (execution_id, event_type, metadata, created_at) VALUES ($1, $2, $3, NOW())",
                [executionId, 'EXECUTION_STARTED', { workflowId, userId: req.user.id, ip: req.ip }]
            );

            // Connect to Temporal
            const connection = await Connection.connect({ address: 'localhost:7233' });
            const client = new Client({ connection });

            const code = (workflow.config && workflow.config.code) || 'print("Hello from Temporal")';

            // Start Workflow
            const handle = await client.workflow.start('runExecutionWorkflow', {
                taskQueue: 'secureflowx-queue',
                workflowId: `execution-${executionId}`,
                args: [{ workflowId, code, secrets: {} }]
            });

            // Update DB with active status
            await db.query('UPDATE executions SET status = $1 WHERE id = $2', ['running', executionId]);

            res.json({
                executionId,
                temporalWorkflowId: handle.workflowId
            });

        } catch (error) {
            console.error(error);
            res.status(500).json({ error: error.message });
        }
    });
};
