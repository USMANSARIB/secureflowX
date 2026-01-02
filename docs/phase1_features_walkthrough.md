# Phase 1: Minimal Viable Core - Features & Walkthrough

## 🌟 Features Implemented

### 1. Repository Foundation
- **Monorepo Structure**: Managed via npm workspaces.
  - `apps/api`: Backend server.
  - `apps/worker`: Workflow executor.
  - `packages/*`: Shared utilities.
- **Database**: PostgreSQL 15 running in Docker.
- **Schema**: Initial tables for `users`, `workflows`, `executions`.

### 2. API Server
- **Tech**: Express.js, `pg` (node-postgres).
- **Endpoints**:
  - `POST /api/workflows`: Create new workflow definitions.
  - `POST /api/execute/:id`: Trigger a workflow execution.
  - `GET /health`: System status check.

### 3. Docker Sandbox Executor
- **Isolation**: Workflows run inside ephemeral `python:3.11-alpine` containers.
- **Security**:
  - Memory limit: 128MB.
  - CPU limit: 0.5 vCPU.
  - Auto-removal of containers after execution.
- **Capability**: Captures `stdout` and `stderr` from the execution.

---

## 🚀 Walkthrough

### Prerequisites
- Docker Desktop running.
- Node.js 18+ installed.

### Step 1: Start Infrastructure
Initialize the database container.
```bash
cd infrastructure/docker
docker-compose up -d
cd ../.. 
# Return to root
```

### Step 2: Install Dependencies
Install all node modules for the monorepo.
```bash
npm install
```

### Step 3: Start API Server
Run the backend server.
```bash
npm run start --workspace=apps/api
```
*Server should be listening on port 3001.*

### Step 4: Verification
Run the automated verification script which creates a workflow and triggers it.
```bash
node verify_phase1.js
```

### Expected Output
```text
Waiting for API...
API is up.
Created workflow: [UUID]
Started execution: [UUID]
Phase 1 Verification Complete
```
