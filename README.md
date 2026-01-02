# 🛡️ SecureFlowX

> **A Secure, Distributed, and Observability-First Workflow Orchestration Platform**

SecureFlowX is a production-grade system designed to execute untrusted code (Python/Node.js) in securely isolated sandboxes. It leverages **Temporal** for reliable orchestration, **Docker** for isolation, and **OpenTelemetry** for full observability.

---

## 🚀 Key Features

*   **🔒 Secure Execution**: Code runs in hardened Docker containers with NO network access, memory limits (128MB), and tmpfs-mounted secrets.
*   **⚡ Orchestration Engine**: Built on [Temporal.io](https://temporal.io) for durable, retriable, and scalable workflows.
*   **🔑 Secret Management**: Integrated with **HashiCorp Vault** for secure secret injection (never exposed in Env vars).
*   **📊 Full Observability**: End-to-end tracing with **OpenTelemetry**, Metrics via **Prometheus**, and Audit Logging.
*   **🌐 Modern Frontend**: Marketplace-style dashboard built with **Next.js 14**, TailwindCSS, and NextAuth.
*   **🛣️ Production Ready**: Rate Limiting (Redis), NGINX Reverse Proxy, and strict Input Validation (Joi).

---

## 🏗️ Architecture

The system is organized as a monorepo using **npm workspaces**.

```mermaid
graph TD
    User -->|HTTPS| NGINX
    NGINX -->|/| Web[Next.js Frontend]
    NGINX -->|/api| API[Express API]
    
    API --> Postgres
    API --> Redis[Redis (Rate Limit)]
    API --> Temporal
    
    Temporal --> Worker
    Worker --> Vault
    Worker --> Sandbox[Hardened Docker Container]
```

### Modules

| Service | Path | Description |
| :--- | :--- | :--- |
| **API** | `apps/api` | Express REST Server. Handles Workflows, Auth, and Triggers. |
| **Worker** | `apps/worker` | Temporal Worker. Manages Docker Sandbox lifecycle. |
| **Web** | `apps/web` | Next.js Dashboard for users to manage workflows. |
| **Packages** | `packages/*` | Shared libraries: `@secureflowx/crypto`, `secrets`, `telemetry`. |

---

## 📚 Documentation

We maintain extensive documentation covering Architecture, Security, and usage.

### 📘 Core Docs (`docs/`)
*   [Architecture Overview](docs/architecture.md)
*   [Frontend Guide](docs/frontend.md)
*   [Vision & PRD](docs/visionANDprd.md)

### 🛡️ Security & Remediation (`docs2/` & `docs3/`)
*   [**Security Analyst Report**](docs2/security_analyst_report.md) (The Audit)
*   [**Remediation Report**](docs3/remediation_report.md) (The Fixes)
*   [User Flows & Boundaries](docs2/user_flows.md)

---

## 🛠️ Quick Start

### Prerequisites
*   Node.js 18+
*   Docker Desktop (Running)
*   PostgreSQL 15+ (Local or Docker)

### Installation

1.  **Clone & Install**
    ```bash
    git clone https://github.com/your-org/secureflowx.git
    npm install
    ```

2.  **Start Infrastructure**
    ```bash
    cd infrastructure/docker
    docker-compose up -d
    # Verification: check if Temporal (8233), Postgres (5432), Prometheus (9090) are up.
    ```

3.  **Start Services (Dev Mode)**
    Use separate terminals for each:
    ```bash
    # Terminal 1: API
    npm run start --workspace=apps/api

    # Terminal 2: Worker
    npm run start --workspace=apps/worker

    # Terminal 3: Frontend
    npm run dev --workspace=apps/web
    ```

4.  **Access Dashboard**
    Open [http://localhost:3000](http://localhost:3000).

---

## 🧪 Verification & Testing

We have built strictly verified test suites for each phase of development.

*   **System Check**: `node verify_system.js` (E2E Health Check).
*   **Security Tests**:
    *   `node verification_try3/verify_phase1.js` (AppSec Validation).
    *   `node verification_try3/verify_phase2.js` (Sandbox Isolation).
    *   `node verification_try3/verify_phase3.js` (Compliance/Audit).

---

## 🔒 Security Hardening

This project has undergone 3 rounds of security hardening (Phases 8-10):
1.  **AppSec**: Input Schema Validation (Joi), Ownership Checks, Payload Limits.
2.  **InfraSec**: Tmpfs Secrets, Network Isolation (`none`), Resource Limits (PIDs/Mem).
3.  **Compliance**: Audit Logs, Log Sanitization, Data Retention Policies.

*Refer to [Remediation Report](docs3/remediation_report.md) for full details.*

---

## 📄 License
MIT
