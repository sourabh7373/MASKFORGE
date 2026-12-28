# DEVELOPMENT_ROADMAP.md — Part 1: Prompts 1 to 10

## Overview
This roadmap structures the development of MASKFORGE into 20 sequential prompts. Core data ingestion, discovery, and masking MVP features are prioritized before advanced AI, billing, and enterprise features. All backend components maintain compatibility with **Node.js 18.20.8**.

---

### Prompt 1: Project Setup, Monorepo Structure & Database Configuration
- **Features Covered**: Monorepo directory structure (`backend`, `frontend`, `workers`), Express server setup, MongoDB connection via Mongoose, environment validation.
- **Expected Output**: Running Node.js server connected to MongoDB.
- **Dependencies**: Node.js 18.20.8, MongoDB.
- **Testing Criteria**: Server health check endpoint returns 200 OK and DB connection state is 1.
- **Completion Criteria**: Base repository structure initialized without application errors.

### Prompt 2: Authentication & Enterprise User Management (Module 1)
- **Features Covered**: User registration, login, JWT issuance, bcrypt hashing, RBAC middleware.
- **Expected Output**: Secure auth endpoints and user management schemas.
- **Dependencies**: Prompt 1.
- **Testing Criteria**: Unit tests for token generation and password verification.
- **Completion Criteria**: Users can register and authenticate via REST APIs.

### Prompt 3: Multi-Tenant Organization Management & RBAC (Module 2)
- **Features Covered**: Organization creation, slug generation, member invitations, tenant context middleware.
- **Expected Output**: Tenant isolation middleware and org endpoints.
- **Dependencies**: Prompt 2.
- **Testing Criteria**: Cross-tenant request simulation returns 403 Forbidden.
- **Completion Criteria**: Users can create organizations and invite team members.

### Prompt 4: Data Source Management & Secure Ingestion (Module 3)
- **Features Covered**: Encrypted DB credential storage, file upload (CSV/XLSX), schema introspection.
- **Expected Output**: Connector factory and file parser services.
- **Dependencies**: Prompt 3.
- **Testing Criteria**: Successful parsing of test CSV and AES-256 encryption validation.
- **Completion Criteria**: Users can connect external data sources and upload datasets.

### Prompt 5: AI-Powered Sensitive Data Discovery (Module 4)
- **Features Covered**: Regex and dictionary-based PII detection, classification tagging engine.
- **Expected Output**: Sensitive data scanning service and results schema.
- **Dependencies**: Prompt 4.
- **Testing Criteria**: Correctly identifies mock SSN and email columns with >95% accuracy.
- **Completion Criteria**: Automated data scan tags sensitive columns.

### Prompt 6: Intelligent Data Masking & Transformation Engine (Module 5)
- **Features Covered**: 15+ masking algorithms (anonymization, hashing, perturbation, nullify).
- **Expected Output**: Masking execution engine and preview modal backend.
- **Dependencies**: Prompt 5.
- **Testing Criteria**: Unit tests verifying deterministic output for hash and mask functions.
- **Completion Criteria**: Users can configure and execute data masking rules.

### Prompt 7: Relational Data & Schema Intelligence (Module 8)
- **Features Covered**: Foreign key relationship mapping, ER graph analyzer.
- **Expected Output**: Schema relationship graph generator.
- **Dependencies**: Prompt 4.
- **Testing Criteria**: Accurate foreign key detection on multi-table schemas.
- **Completion Criteria**: Visualizable schema dependency graph.

### Prompt 8: Python Processing Worker Integration & Redis/BullMQ (Module 12)
- **Features Covered**: Redis connection, BullMQ queue setup, Python worker bridge for heavy computations.
- **Expected Output**: Asynchronous job runner architecture.
- **Dependencies**: Prompts 6 & 7.
- **Testing Criteria**: Job enqueuing, worker processing, and status update cycle tests.
- **Completion Criteria**: Background jobs execute successfully without blocking API threads.

### Prompt 9: AI Privacy Policy Recommendation Engine (Module 6)
- **Features Covered**: Metadata analysis, LLM policy recommendation generator, one-click policy applier.
- **Expected Output**: Policy suggestion service.
- **Dependencies**: Prompts 5 & 8.
- **Testing Criteria**: Recommendation engine returns valid compliance rule objects.
- **Completion Criteria**: Automated compliance policy suggestions available.

### Prompt 10: Synthetic Data Generation Engine via SDV (Module 7)
- **Features Covered**: Python SDV integration (Gaussian Copula), statistical preservation, synthetic dataset generation.
- **Expected Output**: Synthetic generation worker and output storage.
- **Dependencies**: Prompts 8 & 8.
- **Testing Criteria**: Wasserstein distance calculation on generated synthetic columns.
- **Completion Criteria**: Users can generate high-fidelity synthetic tabular datasets.


### Prompt 11: Privacy Risk Scoring & Re-identification Assessment (Module 9)
- **Features Covered**: K-anonymity, l-diversity, t-closeness calculations, re-identification risk scorecards.
- **Expected Output**: Risk scoring service.
- **Dependencies**: Prompts 6 & 10.
- **Testing Criteria**: Mathematical validation against benchmark anonymized tables.
- **Completion Criteria**: Automated privacy risk scores generated for datasets.

### Prompt 12: Data Quality, Validation & Visual Profiling Engines (Modules 10 & 11)
- **Features Covered**: Completeness, uniqueness checks, schema drift alerts, Recharts profiling payloads.
- **Expected Output**: Profiling and validation services.
- **Dependencies**: Prompt 4.
- **Testing Criteria**: Anomaly detection tests on corrupted data samples.
- **Completion Criteria**: Visual charts and data quality reports operational.

### Prompt 13: Automated Workflows & Approval Engine (Module 14)
- **Features Covered**: Multi-person approval chains, policy deployment gates, workflow state machine.
- **Expected Output**: Approval request and routing system.
- **Dependencies**: Prompts 3 & 6.
- **Testing Criteria**: Separation of duties verification tests.
- **Completion Criteria**: Sensitive operations require multi-approver sign-off.

### Prompt 14: Developer API, SDK Platform & Scoped Keys (Module 13)
- **Features Covered**: Scoped API key generation (SHA-256), rate limiting, OpenAPI/Swagger docs.
- **Expected Output**: API gateway middleware and docs endpoint.
- **Dependencies**: Prompt 2.
- **Testing Criteria**: Scoped key authentication and rate limit enforcement tests.
- **Completion Criteria**: External developers can interact with MASKFORGE via API.

### Prompt 15: Notification, Alert Management & Webhooks (Module 15)
- **Features Covered**: In-app notifications, SMTP email alerts, HMAC-signed webhook dispatcher.
- **Expected Output**: Event dispatch system.
- **Dependencies**: Prompt 8.
- **Testing Criteria**: Webhook signature verification and retry queue tests.
- **Completion Criteria**: Real-time alerts and webhooks successfully dispatched.

### Prompt 16: Reporting, Audit Management & Lineage Tracking (Modules 16 & 17)
- **Features Covered**: Immutable audit log trails, PDF/CSV report exports, DAG lineage tracking.
- **Expected Output**: Compliance reporting and lineage DAG services.
- **Dependencies**: Prompts 2 & 8.
- **Testing Criteria**: Audit log tamper resistance and export formatting tests.
- **Completion Criteria**: Tamper-evident audit trails and lineage trees functional.

### Prompt 17: Enterprise Security, Governance & Compliance (Module 18)
- **Features Covered**: IP whitelisting CIDR middleware, data retention automated purge jobs, encryption key rotation.
- **Expected Output**: Enterprise governance controller.
- **Dependencies**: Prompts 3 & 16.
- **Testing Criteria**: IP blocking and retention timer tests.
- **Completion Criteria**: Enterprise security hardening features operational.

### Prompt 18: SaaS Subscription, Billing & Usage Metering (Module 19)
- **Features Covered**: Stripe webhook integration, tier enforcement (Free/Pro/Enterprise), usage metering counters.
- **Expected Output**: Billing and usage tracking module.
- **Dependencies**: Prompt 3.
- **Testing Criteria**: Stripe webhook signature validation and usage increment tests.
- **Completion Criteria**: Usage-based billing and subscription tiers active.

### Prompt 19: Super Admin Control Panel (Module 20)
- **Features Covered**: Global tenant management, platform health monitoring, feature flag toggles.
- **Expected Output**: Super admin dashboard and API routes.
- **Dependencies**: All previous modules.
- **Testing Criteria**: Super admin authorization checks and global metrics aggregation tests.
- **Completion Criteria**: Platform administrators can manage tenants and monitor health.

### Prompt 20: End-to-End System Integration, Security Hardening & Docker Compose
- **Features Covered**: Dockerfile creation, Docker Compose orchestration (Node, Python, MongoDB, Redis, Nginx), end-to-end integration testing.
- **Expected Output**: Production-ready containerized deployment stack.
- **Dependencies**: Prompts 1 through 19.
- **Testing Criteria**: Full stack spin-up via docker-compose and E2E workflow test.
- **Completion Criteria**: Complete MASKFORGE platform successfully running in containerized environment.
