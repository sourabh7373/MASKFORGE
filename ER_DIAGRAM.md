# ER_DIAGRAM.md — MASKFORGE Entity Relationship Diagram & Schema Relationships

## 1. Entity Relationship Diagram (Mermaid)

```mermaid
erDiagram
    Organization ||--o{ User : contains
    Organization ||--o{ Invitation : has
    Organization ||--o{ DataSource : owns
    Organization ||--o{ PrivacyPolicy : defines
    Organization ||--o{ MaskingJob : executes
    Organization ||--o{ SyntheticJob : generates
    Organization ||--o{ SchemaGraph : maps
    Organization ||--o{ RiskReport : assesses
    Organization ||--o{ QualityReport : evaluates
    Organization ||--o{ ProfileCache : profiles
    Organization ||--o{ ApiKey : issues
    Organization ||--o{ ApprovalRequest : requests
    Organization ||--o{ Notification : notifies
    Organization ||--o{ Webhook : dispatches
    Organization ||--o{ AuditLog : records
    Organization ||--o{ LineageNode : tracks
    Organization ||--o{ Subscription : subscribes
    Organization ||--o{ UsageRecord : meters

    DataSource ||--o{ DataScan : scanned_by
    DataSource ||--o{ MaskingJob : target_for
    DataSource ||--o{ SyntheticJob : source_for
    DataSource ||--o{ SchemaGraph : models
    DataSource ||--o{ RiskReport : evaluated_in
    DataSource ||--o{ QualityReport : checked_in
    DataSource ||--o{ ProfileCache : cached_in
    DataSource ||--o{ LineageNode : versioned_as

    PrivacyPolicy ||--o{ MaskingJob : applies_to
    User ||--o{ MaskingJob : triggers
    User ||--o{ SyntheticJob : triggers
    User ||--o{ DataScan : triggers
    User ||--o{ ApprovalRequest : creates
```

---

## 2. Key Relationship Descriptions & Cardinalities

1. **Organization to User (1:N)**: A user can belong to multiple organizations with different roles (`Owner`, `Admin`, `Editor`, `Viewer`), stored in the user's `organizations` subdocument array. An organization has many users.
2. **Organization to DataSource (1:N)**: An organization owns multiple data sources (databases or uploaded CSV/XLSX files). Each data source belongs to exactly one organization.
3. **DataSource to DataScan (1:N)**: A data source can undergo multiple automated AI discovery scans over time.
4. **DataSource to MaskingJob & SyntheticJob (1:N)**: A data source can be the source/target of multiple masking runs and synthetic data generation tasks.
5. **PrivacyPolicy to MaskingJob (1:N)**: A masking policy can be applied across multiple masking execution runs.
6. **Organization to AuditLog & UsageRecord (1:N)**: Append-only audit logs and usage metering records accumulate continuously per tenant organization.
