# TECHNICAL_DECISIONS.md — Technical Stack Justification & Trade-Offs

## 1. Core Technology Stack
- **Node.js 18.20.8 & Express.js**: Chosen for the backend API layer due to its asynchronous event-driven architecture, robust middleware ecosystem, and explicit enterprise compatibility requirements.
- **MongoDB & Mongoose ODM**: Ideal for dynamic data schemas, nested audit logs, and flexible metadata storage across multi-tenant organizations. Mongoose provides clean schema validation and middleware hooks for tenant isolation.
- **Python, Pandas, Faker & SDV (Synthetic Data Vault)**: Python is the undisputed industry standard for data science, tabular data manipulation (Pandas), realistic test data generation (Faker), and synthetic data modeling (SDV). Offloading heavy processing to Python micro-workers keeps the Node.js API responsive.
- **Redis & BullMQ**: Provides reliable, persistent background job queues with concurrency control, automatic retries, and real-time progress reporting.
- **React, Vite & Tailwind CSS**: Delivers a blazing-fast, modern single-page application experience with utility-first CSS styling and rich component flexibility.

---

## 2. Key Architecture Trade-Offs
- **Monolithic vs. Microservices**: We adopted a modular monolith architecture for the Node.js backend combined with asynchronous Python workers. This balances development velocity and maintainability for the MVP while enabling horizontal scalability for heavy compute tasks.
- **Database Multi-Tenancy**: We selected logical separation (`organizationId` scoping per document) over physical database-per-tenant isolation. Logical separation optimizes resource utilization and simplifies schema migrations while maintaining strict programmatic isolation via Mongoose middleware.

---

## 3. Data Privacy & AI Guardrails
- **No Direct Cloud LLM Exposure**: Sensitive production datasets are never transmitted to external LLM APIs. Heuristic regex and local pattern matching handle primary discovery; external LLM calls are restricted to anonymized schema metadata only.
- **Probabilistic Synthetic Data Disclaimer**: Synthetic data generated via SDV preserves statistical distributions but does not guarantee absolute anonymity or legal compliance. Re-identification risk scores are computed independently.
