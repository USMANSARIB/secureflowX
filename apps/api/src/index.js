const { startTracing } = require('@secureflowx/telemetry/src/tracing');
startTracing('secureflowx-api', 9464);

const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const { Connection, Client } = require('@temporalio/client');
const executeRoute = require('./routes/execute');
const rateLimiter = require('./middleware/rateLimit');
const verifyToken = require('./middleware/auth');
const { validateWorkflow } = require('./utils/validation');

const app = express();
const db = new Pool({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:password@localhost:5432/secureflowx'
});

app.use(cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    credentials: true
}));
app.use(express.json({ limit: '1mb' })); // SECURITY FIX: Payload Size Limit (#17)

// Metrics Middleware (Simple log for now as Prometheus Scrapes, but rate limit is key)
// 1. Rate Limiting (Global)
app.use(rateLimiter);

// Mock user middleware for MVP was here, NOW moving to Auth MW for protected routes,
// BUT for public routes (like health), we skip auth.
// Let's attach user if present/demo bypass broadly for compatibility with legacy code
app.use((req, res, next) => {
    // Legacy mock filler if not authenticated yet, to prevent crashes in old routes expecting req.user
    if (!req.user) req.user = { id: '00000000-0000-0000-0000-000000000000' };
    next();
});

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Protected Routes
app.get('/api/workflows', verifyToken, async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM workflows ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/workflows', verifyToken, async (req, res) => {
    // SECURITY FIX: Input Validation (#4)
    const { error, value } = validateWorkflow(req.body);
    if (error) {
        return res.status(400).json({ error: error.details[0].message });
    }
    const { name, runtime, entrypoint, config } = value;
    try {
        const result = await db.query(
            'INSERT INTO workflows (name, runtime, entrypoint, config, freelancer_id) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [name, runtime, entrypoint, config, req.user.id]
        );
        res.json(result.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/executions/history
app.get('/api/executions/history', verifyToken, async (req, res) => {
    try {
        const result = await db.query(`
            SELECT e.id, e.status, e.created_at as "startTime", w.name as "workflowName"
            FROM executions e
            JOIN workflows w ON e.workflow_id = w.id
            WHERE e.client_id = $1
            ORDER BY e.created_at DESC
            LIMIT 50
        `, [req.user.id]);
        res.json(result.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// GET /api/executions/:id
app.get('/api/executions/:id', verifyToken, async (req, res) => {
    try {
        const executionId = req.params.id;
        const result = await db.query('SELECT * FROM executions WHERE id = $1', [executionId]);
        if (result.rows.length === 0) return res.status(404).json({ error: 'Execution not found' });

        const execution = result.rows[0];

        // Mock Logs for now (Real logs would come from Temporal or ElasticSearch)
        const mockLogs = [
            { timestamp: new Date(), message: "Execution started..." },
            { timestamp: new Date(), message: `Status is ${execution.status}` }
        ];

        res.json({ ...execution, logs: mockLogs });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
});

// Execute Route - Apply Middleware inside the route file or here? 
// The route file exports a function receiving app. Let's wrap the usage there or leave it open (Risk for MVP).
// Better: Update verifyToken to set req.user properly, and execute logic relies on req.user.
executeRoute(app, db);

const PORT = 3001;
app.listen(PORT, () => console.log(`API running on ${PORT}`));
