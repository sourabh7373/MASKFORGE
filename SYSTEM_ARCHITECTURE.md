# SYSTEM_ARCHITECTURE.md — MASKFORGE Architecture Design

## 1. High-Level Architecture Overview
MASKFORGE follows a decoupled, hybrid microservices-monolith architecture utilizing a React/Vite frontend, an Express.js enterprise backend, a MongoDB primary data store, Redis + BullMQ for asynchronous job orchestration, and dedicated Python workers running Pandas and Synthetic Data Vault (SDV).

```mermaid
graph TD
    Client[React + Vite Frontend / Browser] -->|HTTPS / REST API| Nginx[Nginx Reverse Proxy]
    Nginx -->|API Routes| Node[Node.js / Express.js Backend]
    Node -->|Mongoose ODM| MongoDB[(MongoDB Primary DB)]
    Node -->|Enqueue Tasks| Redis[(Redis Broker)]
    Redis -->|Consume Jobs| Worker[Python Processing Workers]
    Worker -->|Pandas / SDV / Faker| Worker
    Worker -->|Read/Write Dataset Chunks| Storage[(Secure Object Storage / Local Temp)]
```

---

## 2. Component Responsibilities

### Frontend (React 18 + Vite + Tailwind CSS + Redux Toolkit)
- **UI & Interaction**: Responsive single-page application with dark/light mode support.
- **State Management**: Redux Toolkit for auth, organization state, active projects, and real-time job monitoring.
- **Data Visualization**: Recharts for data profiling charts, lineage DAG graphs, and risk scoring dashboards.

### Backend API (Node.js 18.20.8 + Express.js)
- **Tenant Management & Auth**: JWT-based authentication, RBAC authorization middleware, and organization isolation checks.
- **API Gateway**: RESTful endpoints for projects, data sources, policies, jobs, webhooks, and billing.
- **Job Dispatcher**: Enqueues data discovery, masking, and synthetic generation tasks into Redis/BullMQ.

### Asynchronous Processing Engine (Redis + BullMQ + Python Workers)
- **Task Queue (BullMQ)**: Manages job priorities, retries, progress tracking, and failure handling.
- **Python Data Engine**: Executes memory-efficient data processing via Pandas, applies regex/AI classification, executes masking algorithms, and runs SDV synthetic generation models.

### Database Architecture (MongoDB + Mongoose)
- **Multi-Tenant Schema Design**: Every collection (`organizations`, `projects`, `datasets`, `policies`, `jobs`, `audit_logs`, `api_keys`) includes a mandatory `organizationId` (and where applicable, `projectId`) reference.
- **Indexes**: Compound indexes on `(organizationId, createdAt)` and `(organizationId, status)` to ensure sub-millisecond tenant isolation and query performance.

---

## 3. Multi-Tenant Data Isolation Strategy
MASKFORGE enforces strict multi-tenant security:
1. **Context Injection**: Authentication middleware extracts `organizationId` from the verified JWT and injects it into `req.user`.
2. **Repository/Service Filtering**: Mongoose query helper automatically appends `{ organizationId: req.user.organizationId }` to all find/update/delete operations.
3. **Cross-Tenant Prevention**: Explicit validation checks ensure users cannot access resources belonging to another organization, preventing Insecure Direct Object Reference (IDOR) vulnerabilities.

---

## 4. AI & Data Privacy Pipelines
- **Sensitive Data Discovery**: Combines deterministic regex pattern matching (SSN, PAN, Email, Phone, Credit Card) with optional LLM semantic classification.
- **Intelligent Masking**: Applies transformation pipelines (anonymization, pseudonymization, shuffling, perturbation) before data is written to target stores.
- **Synthetic Data Generation**: Trains SDV Copulas or CTGAN models on source tables in isolated memory spaces, ensuring no raw production data leaks into synthetic outputs.
