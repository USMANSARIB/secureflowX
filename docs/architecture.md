# SecureFlowX Architecture & Implementation Log

## 🏗️ System Architecture

SecureFlowX is a secure, distributed workflow orchestration platform built on a Microservices architecture.

### High-Level Overview

```mermaid
graph TD
    Client(User / Browser) -->|HTTPS| NGINX[NGINX Reverse Proxy :8000]
    
    subgraph Infrastructure
        NGINX -->|/| Frontend[Next.js Frontend :3000]
        NGINX -->|/api| API[Node.js API Server :3001]
        
        API -->|Auth| AuthMiddleware[JWT Auth & Rate Limit]
        API -->|Read/Write| Postgres[(PostgreSQL DB :5432)]
        API -->|Trigger| TemporalClient[Temporal Client]
        
        TemporalClient -->|GRPC| TemporalServer[Temporal Server :7233]
        TemporalServer -->|Task Queue| Worker[Temporal Worker :Node.js]
        
        Worker -->|Execute| Sandbox[Docker Sandbox :Python/Node]
        Sandbox -->|Logs| Worker
        
        Worker -->|Secrets| Vault[HashiCorp Vault]
        Worker -->|Crypto| CryptoLib[Encryption Layer]
    end
    
    subgraph Observability
        Prometheus[Prometheus :9090] -->|Scrape| API
        Prometheus -->|Scrape| Worker
    end
```

## 🧩 Core Components

### 1. Applications (`apps/`)
*   **Web (`apps/web`)**: Next.js 14 App Router dashboard.
    *   *Features*: Marketplace grid, Workflow execution, Real-time status.
    *   *Stack*: React, TailwindCSS, Lucide Icons, NextAuth.
*   **API (`apps/api`)**: Express.js REST API.
    *   *Features*: Workflow Management, Execution Triggering, Health Checks.
    *   *Security*: Rate Limiting (Redis), JWT Middleware.
*   **Worker (`apps/worker`)**: Temporal Worker.
    *   *Features*: Processes `ExecutionWorkflow`, manages Docker Sandbox lifecycle.
    *   *Sandboxing*: Uses `dockerode` to spin up ephemeral containers for code execution.

### 2. Packages (`packages/`)
*   **Secrets (`packages/secrets`)**: Vault integration wrapper.
    *   *Key Methods*: `storeSecret`, `getSecret`.
*   **Crypto (`packages/crypto`)**: AES-256-GCM encryption.
    *   *Usage*: Encrypting sensitive data before storage/transit.
*   **Telemetry (`packages/telemetry`)**: OpenTelemetry SDK setup.
    *   *Exports*: `startTracing`, `metrics`.

### 3. Infrastructure (`infrastructure/`)
*   **Docker Compose**: Orchestrates all services.
    *   *Services*: `postgres`, `temporal`, `redis`, `prometheus`, `nginx`, `vault` (mocked).
*   **NGINX**: Reverse proxy handling routing and load balancing.

## 🛡️ Security Architecture (Hardening Layers)

### 1. Application Security
*   **Input Validation**: Strict Joi Schemas for all API endpoints. Max payload 1MB.
*   **Authorization**: Resource ownership checks enabled (User A cannot execute User B's workflow).
*   **Secrets**: Vault Tokens wiped from memory after initialization.

### 2. Sandbox Isolation (`apps/worker`)
*   **Network**: `NetworkMode: 'none'` (Egress blocked by default).
*   **Secrets**: Injected via encrypted tmpfs mount at `/secrets/.env` (Never in Env Vars).
*   **Resources**:
    *   Memory: 128MB Hard Limit.
    *   Swap: Disabled.
    *   PIDs: Max 50 (Fork bomb protection).
*   **Supply Chain**: Docker Images pinned by Digest.

### 3. Compliance & logging
*   **Audit Trail**: All executions logged to `audit_logs` table (Who, What, When).
*   **Sanitization**: All logs scrubbed of control characters (CR/LF) to prevent injection.
*   **Retention**: Automated SQL Policy to purge old execution data.

---

## 📅 Implementation Roadmap (Phases)

| Phase | Name | Status | Key Deliverables |
| :--- | :--- | :--- | :--- |
| **0** | **Foundation** | ✅ Done | Monorepo setup, PostgreSQL schema, Docker Environment. |
| **1** | **Minimal Core** | ✅ Done | Basic API, Docker Sandbox Executor, Simple Trigger. |
| **2** | **Security Layers** | ✅ Done | HashiCorp Vault Integration, Encryption Package. |
| **3** | **Orchestration** | ✅ Done | Temporal Server setup, Workflow/Activity Definitions. |
| **4** | **Telemetry** | ✅ Done | OpenTelemetry Tracing, Prometheus Metrics (Custom & Standard). |
| **5** | **Frontend** | ✅ Done | Next.js Dashboard, Marketplace UI, API Integration. |
| **6** | **Hardening** | ✅ Done | NGINX Proxy, Redis Rate Limiting, JWT Authentication. |
| **7** | **Verification** | ✅ Done | End-to-End System Verification Script (`verify_system.js`). |
| **8** | **Remediation I** | ✅ Done | AppSec: Input Validation, Ownership, Vault Token Fix. |
| **9** | **Remediation II** | ✅ Done | InfraSec: Sandbox Secrets (Tmpfs), Net Isolation, Resource Limits. |
| **10** | **Remediation III** | ✅ Done | Compliance: Audit Logs, Retention Policy, Log Sanitizer. |

---

## 🔄 Data Flow (Execution)

1.  **Trigger**: User clicks "Execute" on Frontend.
2.  **Request**: Frontend sends `POST /api/execute/:id` with JWT.
3.  **Gateway**: NGINX routes request to API Server.
4.  **Validation**: API validates Token, Rate Limit (Redis), **Input Schema (Joi)**, and **Ownership**.
5.  **Audit**: API writes `EXECUTION_STARTED` event to DB.
6.  **Orchestration**: API triggers Temporal Workflow (`ExecutionWorkflow`).
7.  **Scheduling**: Temporal Server queues task on `secureflowx-queue`.
8.  **Processing**: Worker picks up task.
9.  **Sandboxing**: Worker creates hardened container (No Net, Tmpfs Secrets).
10. **Execution**: Code runs in container; output captured.
11. **Completion**: Result returned to Temporal; History recorded.
12. **Telemetry**: Metrics (`workflow_duration`) scraped by Prometheus.
13. **Cleanup**: Automated policy eventually purges old data.

## 🛠️ Tech Stack

*   **Runtime**: Node.js 18+
*   **Language**: JavaScript / TypeScript (Types planned).
*   **Database**: PostgreSQL 15 (with `pg` driver).
*   **Orchestrator**: Temporal.io.
*   **Containerization**: Docker & Docker Compose.
*   **Observability**: Prometheus, OpenTelemetry.
*   **Security**: HashiCorp Vault (client), Redis (Rate Limit), JWT, **Joi (Validation)**.
