# DATABASE_SCHEMA.md — MASKFORGE Database Schema Specification

## 1. Overview & Multi-Tenancy Strategy
MASKFORGE uses **MongoDB** with **Mongoose ODM**. To guarantee absolute data isolation between client organizations without the overhead of database-per-tenant isolation, MASKFORGE implements **Logical Multi-Tenancy**.
- **Tenant Scoping**: Every core entity contains a mandatory `organizationId` index referencing the `Organization` collection.
- **Foreign Key Relationships**: Represented via Mongoose `Schema.Types.ObjectId` references with population support and cascading deletion middleware where applicable.
- **Indexes**: Compound indexes `(organizationId, createdAt)`, `(organizationId, status)`, and unique indexes on tenant-scoped slug/email fields ensure sub-millisecond query performance and strict uniqueness constraints.

---

## 2. Core Entity Summaries

### 2.1 User (`users`)
- **Fields**: `_id`, `email` (Unique), `passwordHash`, `firstName`, `lastName`, `organizations` `[{ organizationId, role }]`, `mfaEnabled`, `mfaSecret`, `isSuperAdmin`, `createdAt`.
- **Indexes**: `{ email: 1 }`, `{ "organizations.organizationId": 1 }`.

### 2.2 Organization (`organizations`)
- **Fields**: `_id`, `name`, `slug` (Unique), `tier` (`Free`/`Pro`/`Enterprise`), `settings` (`allowedIpRanges`, `dataRetentionDays`, `requireApprovalForMasking`), `createdAt`.
- **Indexes**: `{ slug: 1 }`.

### 2.3 Invitation (`invitations`)
- **Fields**: `_id`, `organizationId`, `email`, `role`, `token` (Unique), `invitedBy`, `status` (`Pending`/`Accepted`/`Expired`), `expiresAt`.
- **Indexes**: `{ organizationId: 1, email: 1 }`, `{ token: 1 }`.

### 2.4 DataSource (`datasources`)
- **Fields**: `_id`, `organizationId`, `name`, `type` (`PostgreSQL`/`MySQL`/`MongoDB`/`Snowflake`/`AWS S3`/`CSV/XLSX Upload`), `encryptedCredentials` (AES-256), `status`, `createdBy`, `createdAt`.
- **Indexes**: `{ organizationId: 1, createdAt: -1 }`, `{ organizationId: 1, status: 1 }`.

### 2.5 DataScan (`datascans`)
- **Fields**: `_id`, `organizationId`, `dataSourceId`, `status`, `results` `[{ tableName, columnName, detectedType, confidenceScore, isSensitive }]`, `executedBy`, `createdAt`.
- **Indexes**: `{ organizationId: 1, dataSourceId: 1 }`.

### 2.6 PrivacyPolicy (`privacypolicies`)
- **Fields**: `_id`, `organizationId`, `name`, `complianceFrameworks` (`GDPR`/`HIPAA`/`CCPA`/`DPDP`), `rules` `[{ targetType, algorithm, parameters }]`, `isDefault`, `createdAt`.
- **Indexes**: `{ organizationId: 1, createdAt: -1 }`.

### 2.7 MaskingJob (`maskingjobs`)
- **Fields**: `_id`, `organizationId`, `policyId`, `dataSourceId`, `status` (`Queued`/`Processing`/`Completed`/`Failed`), `progress`, `rowsProcessed`, `outputPath`, `executedBy`, `createdAt`.
- **Indexes**: `{ organizationId: 1, status: 1 }`, `{ organizationId: 1, createdAt: -1 }`.

### 2.8 SyntheticJob (`syntheticjobs`)
- **Fields**: `_id`, `organizationId`, `sourceDataSourceId`, `modelType` (`GaussianCopula`/`CTGAN`/`TVAE`), `status`, `rowCount`, `outputPath`, `wassersteinScore`, `createdAt`.
- **Indexes**: `{ organizationId: 1, status: 1 }`.

### 2.9 SchemaGraph (`schemagraphs`)
- **Fields**: `_id`, `organizationId`, `dataSourceId`, `nodes` `[{ id, tableName, columns }]`, `edges` `[{ sourceTable, sourceColumn, targetTable, targetColumn }]`, `updatedAt`.
- **Indexes**: `{ organizationId: 1, dataSourceId: 1 }` (Unique).

### 2.10 RiskReport (`riskreports`)
- **Fields**: `_id`, `organizationId`, `dataSourceId`, `kAnonymityScore`, `lDiversityScore`, `tClosenessScore`, `riskLevel` (`Low`/`Medium`/`High`/`Critical`), `createdAt`.
- **Indexes**: `{ organizationId: 1, dataSourceId: 1 }`.

### 2.11 QualityReport (`qualityreports`)
- **Fields**: `_id`, `organizationId`, `dataSourceId`, `completenessScore`, `uniquenessScore`, `validityScore`, `anomalies` `[{ columnName, anomalyType, description }]`, `createdAt`.
- **Indexes**: `{ organizationId: 1, dataSourceId: 1 }`.

### 2.12 ProfileCache (`profilecaches`)
- **Fields**: `_id`, `organizationId`, `dataSourceId`, `columnProfiles` `[{ columnName, dataType, nullCount, distinctCount, frequencyDistribution }]`, `updatedAt`.
- **Indexes**: `{ organizationId: 1, dataSourceId: 1 }` (Unique).

### 2.13 JobLog (`joblogs`)
- **Fields**: `_id`, `organizationId`, `jobId`, `jobType`, `status`, `progress`, `durationMs`, `errorDetails`, `createdAt`.
- **Indexes**: `{ organizationId: 1, jobId: 1 }`.

### 2.14 ApiKey (`apikeys`)
- **Fields**: `_id`, `organizationId`, `name`, `keyHash` (Unique SHA-256), `prefix`, `scopes`, `lastUsedAt`, `createdAt`.
- **Indexes**: `{ keyHash: 1 }` (Unique), `{ organizationId: 1 }`.

### 2.15 ApprovalRequest (`approvalrequests`)
- **Fields**: `_id`, `organizationId`, `requestType`, `payload`, `status`, `requestedBy`, `approvers` `[{ userId, status, decidedAt }]`, `createdAt`.
- **Indexes**: `{ organizationId: 1, status: 1 }`.

### 2.16 Notification & Webhook (`notifications`, `webhooks`)
- **Fields (`notifications`)**: `_id`, `organizationId`, `userId`, `title`, `message`, `read`, `createdAt`.
- **Fields (`webhooks`)**: `_id`, `organizationId`, `url`, `secret`, `events`, `isActive`, `createdAt`.

### 2.17 AuditLog (`auditlogs`)
- **Fields**: `_id`, `organizationId`, `userId`, `action`, `resourceType`, `resourceId`, `ipAddress`, `userAgent`, `details`, `timestamp` (Append-only).
- **Indexes**: `{ organizationId: 1, timestamp: -1 }`.

### 2.18 LineageNode (`lineagenodes`)
- **Fields**: `_id`, `organizationId`, `dataSourceId`, `parentDataSourceId`, `operation`, `version`, `createdAt`.
- **Indexes**: `{ organizationId: 1, dataSourceId: 1 }`.

### 2.19 Subscription & UsageRecord (`subscriptions`, `usagerecords`)
- **Fields (`subscriptions`)**: `_id`, `organizationId` (Unique), `stripeCustomerId`, `stripeSubscriptionId`, `plan`, `status`, `currentPeriodEnd`.
- **Fields (`usagerecords`)**: `_id`, `organizationId`, `metric`, `count`, `date` (`YYYY-MM-DD`).
- **Indexes**: `{ organizationId: 1, date: 1, metric: 1 }` (Unique).

