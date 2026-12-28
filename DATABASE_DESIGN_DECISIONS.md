# DATABASE_DESIGN_DECISIONS.md — Architecture Rationale & Design Trade-Offs

## 1. Why MongoDB & Mongoose ODM?
- **Flexible Schema Requirements**: MASKFORGE handles diverse dataset structures, ranging from relational database schemas and NoSQL stores to CSV column metadata and unstructured scan results. MongoDB's document model accommodates nested subdocuments (e.g., column scan results, privacy policy rules, approval approvers) without rigid SQL schema migrations.
- **Tenant Isolation via Compound Indexes**: Logical multi-tenancy (`organizationId` scoping) combined with compound indexes `(organizationId, createdAt)` ensures lightning-fast tenant-isolated queries while keeping infrastructure overhead low compared to database-per-tenant architectures.

---

## 2. Normalization vs. Denormalization Trade-Offs
- **Normalized References**: Core entities (`User`, `Organization`, `DataSource`, `PrivacyPolicy`) are stored in dedicated collections and linked via ObjectId references to prevent data duplication and maintain referential integrity.
- **Denormalized Subdocuments**: Frequently accessed nested components (such as scan result columns, policy rules, and approval workflow approvers) are embedded as subdocuments. This eliminates expensive JOIN-like `$lookup` operations during read-heavy UI dashboard renders.

---

## 3. Indexing & Performance Strategy
- **Compound Indexes on Tenant & Status**: Collections subject to frequent filtering (such as `MaskingJob`, `SyntheticJob`, `ApprovalRequest`, `AuditLog`) are indexed with `(organizationId, status)` and `(organizationId, createdAt)` to guarantee sub-millisecond query performance even with millions of records.
- **Unique Scoped Indexes**: Unique indexes on `slug` (Organizations), `email` (Users), and `keyHash` (ApiKeys) prevent duplicate records and enforce business constraints at the database engine level.

---

## 4. Security & Data Protection at Rest
- **Credential Encryption**: DataSource credentials (database connection strings, URIs, AWS keys) are encrypted using **AES-256** before being written to the database. Plain text credentials are never stored.
- **API Key Hashing**: API keys are hashed using **SHA-256** prior to database storage. Only the plaintext key prefix is stored for display purposes, preventing key theft even in the event of a database read compromise.
- **Append-Only Audit Logs**: The `AuditLog` collection is designed as an immutable append-only ledger. Records cannot be updated or deleted through standard application services, ensuring tamper-evident compliance tracking for GDPR, HIPAA, and DPDP Act audits.
