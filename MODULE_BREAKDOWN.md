# MODULE_BREAKDOWN.md — Part 1: Modules 1 to 5

## Module 1: Authentication and Enterprise User Management
- **Purpose**: Secure user onboarding, session management, and RBAC.
- **Functional Requirements**: Email/password registration, JWT authentication, password reset, multi-factor authentication (MFA), role assignment (Owner, Admin, Editor, Viewer).
- **Frontend Components**: `LoginView`, `RegisterView`, `MfaSetupModal`, `UserProfileSettings`, `TeamMembersList`.
- **Backend Services**: `authController`, `userService`, `jwtMiddleware`, `mfaService`.
- **Database Entities**: `User` (`_id`, `email`, `passwordHash`, `organizations` [{ `orgId`, `role` }], `mfaEnabled`, `createdAt`).
- **API Requirements**: `POST /api/v1/auth/register`, `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh`, `POST /api/v1/auth/mfa/verify`.
- **Dependencies**: None (Foundational).
- **Security**: Bcrypt password hashing (12 rounds), HTTP-only refresh tokens, rate-limited login endpoints.
- **Testing**: Unit tests for JWT issuance and RBAC middleware authorization checks.

## Module 2: Multi-Tenant Organization Management
- **Purpose**: Organization provisioning and tenant boundary enforcement.
- **Functional Requirements**: Create organizations, invite team members via email, switch active organization context, update organization settings.
- **Frontend Components**: `OrganizationSwitcher`, `OrgSettingsView`, `MemberInviteModal`, `TenantBillingOverview`.
- **Backend Services**: `organizationService`, `invitationService`.
- **Database Entities**: `Organization` (`_id`, `name`, `slug`, `tier`, `settings`), `Invitation` (`_id`, `organizationId`, `email`, `role`, `token`, `expiresAt`).
- **API Requirements**: `POST /api/v1/organizations`, `GET /api/v1/organizations`, `POST /api/v1/organizations/:id/invite`.
- **Dependencies**: Module 1.
- **Security**: Tenant boundary validation on all resource requests.
- **Testing**: Integration tests verifying cross-tenant access denial.

## Module 3: Data Source Management and Secure Ingestion

## Module 6: AI Privacy Policy Recommendation Engine
- **Purpose**: AI-driven suggestion of privacy and masking policies based on schema data.
- **Functional Requirements**: Analyze dataset metadata and recommend compliance policies for GDPR/HIPAA.
- **Frontend Components**: `PolicyRecommendationPanel`, `OneClickPolicyApplier`.
- **Backend Services**: `aiPolicyService`, `llmIntegrationService`.
- **Database Entities**: `PrivacyPolicy` (`_id`, `organizationId`, `name`, `rules`, `complianceFrameworks`).
- **API Requirements**: `POST /api/v1/policies/recommend`, `POST /api/v1/policies`.
- **Dependencies**: Modules 4 & 5.
- **Security**: Prompt sanitization and strict API key management for LLM providers.
- **Testing**: Evaluation of policy recommendation accuracy against standard schemas.

## Module 7: Synthetic Data Generation Engine
- **Purpose**: Generate high-fidelity synthetic tabular data preserving statistical properties.
- **Functional Requirements**: SDV integration (Gaussian Copula, CTGAN), column correlation preservation, custom row count generation.
- **Frontend Components**: `SyntheticDataStudio`, `GenerationConfigForm`, `DistributionComparisonChart`.
- **Backend Services**: `syntheticService`, `pythonSdvWorker`.
- **Database Entities**: `SyntheticJob` (`_id`, `organizationId`, `sourceDatasetId`, `status`, `outputPath`, `metrics`).
- **API Requirements**: `POST /api/v1/synthetic/generate`, `GET /api/v1/synthetic/jobs/:jobId`.
- **Dependencies**: Modules 3 & 5.
- **Security**: Isolation of synthetic generation sandboxes.
- **Testing**: Statistical distance metrics (Wasserstein distance) testing.

## Module 8: Relational Data and Schema Intelligence
- **Purpose**: Map foreign key relationships and maintain referential integrity during masking/synthetic generation.
- **Functional Requirements**: ER diagram generation, foreign key constraint detection, cascading masking rules.
- **Frontend Components**: `SchemaRelationshipGraph`, `ForeignKeyMappingEditor`.
- **Backend Services**: `schemaIntelligenceService`, `graphAnalyzer`.
- **Database Entities**: `SchemaGraph` (`_id`, `organizationId`, `dataSourceId`, `nodes`, `edges`).
- **API Requirements**: `GET /api/v1/schemas/:dataSourceId/graph`.
- **Dependencies**: Module 3.
- **Security**: Read-only schema introspection.
- **Testing**: Graph cycle detection and foreign key validation tests.

## Module 9: Privacy Risk Scoring and Re-identification Assessment
- **Purpose**: Quantify re-identification risk using k-anonymity, l-diversity, and t-closeness.
- **Functional Requirements**: Calculate anonymity metrics, simulate linkage attacks, generate risk scorecards.
- **Frontend Components**: `RiskAssessmentDashboard`, `KAnonymityWidget`, `ReidentificationSimulator`.
- **Backend Services**: `riskScoringService`, `pythonPrivacyMetrics`.
- **Database Entities**: `RiskReport` (`_id`, `organizationId`, `datasetId`, `kAnonymityScore`, `lDiversityScore`, `riskLevel`).
- **API Requirements**: `POST /api/v1/privacy/risk-assessment`, `GET /api/v1/privacy/reports/:reportId`.
- **Dependencies**: Modules 4 & 5.
- **Security**: Secure calculation without exposing underlying unmasked PII.
- **Testing**: Mathematical validation against known anonymization datasets.

## Module 10: Data Quality and Validation Engine
- **Purpose**: Verify data completeness, uniqueness, validity, and schema drift.
- **Functional Requirements**: Null check ratios, duplicate detection, regex validation rules, anomaly alerts.
- **Frontend Components**: `DataQualityDashboard`, `ValidationRuleBuilder`, `DriftAlertBanner`.
- **Backend Services**: `qualityService`, `validationWorker`.
- **Database Entities**: `QualityReport` (`_id`, `organizationId`, `datasetId`, `completenessScore`, `anomalies`).
- **API Requirements**: `POST /api/v1/quality/validate`, `GET /api/v1/quality/reports/:reportId`.
- **Dependencies**: Module 3.
- **Security**: Memory-bounded streaming validation for large datasets.
- **Testing**: Accuracy tests on datasets injected with known anomalies.

- **Purpose**: Secure connection to external databases and file upload handling.
- **Functional Requirements**: Connect PostgreSQL, MySQL, MongoDB, Snowflake, AWS S3; upload CSV/XLSX files securely.
- **Frontend Components**: `DataSourceManager`, `ConnectionForm`, `FileUploadWidget`, `SchemaExplorer`.
- **Backend Services**: `dataSourceService`, `fileIngestionService`, `connectorFactory`.
- **Database Entities**: `DataSource` (`_id`, `organizationId`, `name`, `type`, `encryptedCredentials`, `status`).
- **API Requirements**: `POST /api/v1/datasources`, `GET /api/v1/datasources`, `POST /api/v1/datasources/upload`.
- **Dependencies**: Modules 1 & 2.
- **Security**: AES-256 encryption for stored database connection strings and credentials.
- **Testing**: Mock database connection tests and file parser validation.

## Module 4: AI-Powered Sensitive Data Discovery
- **Purpose**: Automated scanning and classification of PII/PHI across datasets.
- **Functional Requirements**: Heuristic regex scanning, dictionary matching, AI model classification, tagging sensitive columns.
- **Frontend Components**: `DiscoveryDashboard`, `SensitiveColumnTagger`, `ConfidenceScoreBadge`.
- **Backend Services**: `discoveryService`, `pythonWorkerBridge`.
- **Database Entities**: `DataScan` (`_id`, `organizationId`, `dataSourceId`, `results` [{ `columnName`, `detectedType`, `confidenceScore` }]).
- **API Requirements**: `POST /api/v1/discovery/scan`, `GET /api/v1/discovery/results/:scanId`.
- **Dependencies**: Modules 2 & 3.
- **Security**: Sanitized data sampling sent to classification engines.
- **Testing**: Precision and recall tests against benchmark PII datasets.

## Module 5: Intelligent Data Masking and Transformation Engine
- **Purpose**: Execution of transformation rules to mask sensitive fields.
- **Functional Requirements**: 15+ algorithms (anonymization, hashing, encryption, shuffling, nullification, perturbation, tokenization).
- **Frontend Components**: `MaskingPolicyBuilder`, `TransformRuleEditor`, `ExecutionPreviewModal`.
- **Backend Services**: `maskingEngineService`, `transformationWorker`.
- **Database Entities**: `MaskingJob` (`_id`, `organizationId`, `policyId`, `status`, `metrics`).
- **API Requirements**: `POST /api/v1/masking/execute`, `GET /api/v1/masking/jobs/:jobId`.
- **Dependencies**: Modules 3 & 4.
- **Security**: Non-reversible hashing where specified, zero persistent plain-text logging of masked secrets.
- **Testing**: Unit tests verifying deterministic output for cryptographic masking functions.


## Module 11: Visual Data Profiling and Analytics
- **Purpose**: Interactive visual analysis of dataset characteristics.
- **Functional Requirements**: Recharts visual graphs, column entropy, frequency distribution, null distribution charts.
- **Frontend Components**: `DataProfilingView`, `DistributionChart`, `ColumnAnalyticsCard`.
- **Backend Services**: `profilingService`.
- **Database Entities**: `ProfileCache` (`_id`, `organizationId`, `datasetId`, `profileData`, `updatedAt`).
- **API Requirements**: `GET /api/v1/profiling/:datasetId`.
- **Dependencies**: Modules 3 & 4.
- **Security**: Aggregated metrics transmission only.
- **Testing**: Frontend component rendering tests with mock profile payloads.

## Module 12: Job Orchestration and Background Processing
- **Purpose**: Asynchronous queue management for heavy data processing tasks.
- **Functional Requirements**: Redis + BullMQ integration, job status polling, retry logic, concurrency control, job cancellation.
- **Frontend Components**: `JobQueueMonitor`, `ActiveJobsDrawer`, `JobDetailsModal`.
- **Backend Services**: `queueManager`, `bullmqWorker`, `pythonBridge`.
- **Database Entities**: `JobLog` (`_id`, `organizationId`, `jobId`, `type`, `status`, `progress`, `error`).
- **API Requirements**: `GET /api/v1/jobs`, `GET /api/v1/jobs/:jobId`, `POST /api/v1/jobs/:jobId/cancel`.
- **Dependencies**: All processing modules (3-11).
- **Security**: Secure inter-process communication between Node.js and Python workers.
- **Testing**: Load and concurrency testing with 100 simultaneous background jobs.

## Module 13: Developer API and SDK Platform
- **Purpose**: Programmatic access to MASKFORGE engines via REST API and SDKs.
- **Functional Requirements**: Scoped API key generation, rate limiting, Swagger/OpenAPI documentation, client SDK stubs.
- **Frontend Components**: `ApiKeyManager`, `ApiDocsSwaggerView`, `SdkSnippetGenerator`.
- **Backend Services**: `apiKeyService`, `apiGatewayMiddleware`, `swaggerSetup`.
- **Database Entities**: `ApiKey` (`_id`, `organizationId`, `name`, `keyHash`, `scopes`, `lastUsedAt`).
- **API Requirements**: `POST /api/v1/apikeys`, `GET /api/v1/apikeys`, `DELETE /api/v1/apikeys/:id`.
- **Dependencies**: Modules 1 & 2.
- **Security**: SHA-256 hashing of stored API keys; keys displayed only once upon creation.
- **Testing**: API authentication and rate-limiting middleware tests.

## Module 14: Automated Workflows and Approval Engine
- **Purpose**: Governance workflows requiring multi-person approvals for sensitive data operations.
- **Functional Requirements**: Approval chains for masking policy deployment, synthetic data exports, and data deletion.
- **Frontend Components**: `WorkflowInbox`, `ApprovalRequestModal`, `WorkflowBuilder`.
- **Backend Services**: `workflowService`, `approvalEngine`.
- **Database Entities**: `ApprovalRequest` (`_id`, `organizationId`, `type`, `payload`, `status`, `approvers` [{ `userId`, `status` }]).
- **API Requirements**: `POST /api/v1/workflows/requests`, `POST /api/v1/workflows/requests/:id/approve`.
- **Dependencies**: Modules 1, 2 & 5.
- **Security**: Separation of duties enforcement (creator cannot be sole approver).
- **Testing**: Workflow state transition integration tests.

## Module 15: Notification and Alert Management
- **Purpose**: Real-time alerts and notifications across channels.
- **Functional Requirements**: In-app notifications, email alerts (SMTP), webhook dispatching for job completion and policy breaches.
- **Frontend Components**: `NotificationCenter`, `AlertSettingsView`, `WebhookConfigModal`.
- **Backend Services**: `notificationService`, `emailService`, `webhookDispatcher`.
- **Database Entities**: `Notification` (`_id`, `organizationId`, `userId`, `title`, `message`, `read`), `Webhook` (`_id`, `organizationId`, `url`, `events`).
- **API Requirements**: `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `POST /api/v1/webhooks`.
- **Dependencies**: Module 12.
- **Security**: HMAC-SHA256 signature verification for outgoing webhooks.
- **Testing**: Webhook retry mechanism and email dispatch mocking tests.

## Module 16: Reporting and Audit Management
- **Purpose**: Generate compliance reports and immutable audit log trails.
- **Functional Requirements**: PDF/CSV export of audit logs, compliance summary generation, tamper-evident log verification.
- **Frontend Components**: `AuditLogViewer`, `ComplianceReportBuilder`, `ReportPreviewModal`.
- **Backend Services**: `auditService`, `pdfGeneratorService`.
- **Database Entities**: `AuditLog` (`_id`, `organizationId`, `userId`, `action`, `resource`, `ipAddress`, `timestamp`).
- **API Requirements**: `GET /api/v1/audit/logs`, `POST /api/v1/audit/export`.
- **Dependencies**: Modules 1 & 2.
- **Security**: Append-only audit collection with strict query scoping.
- **Testing**: Audit export formatting and integrity checks.

## Module 17: Data Lineage and Version Control
- **Purpose**: Track dataset transformation history and lineage graphs.
- **Functional Requirements**: Visual Directed Acyclic Graph (DAG) of dataset lineage, dataset version tagging, rollback capabilities.
- **Frontend Components**: `LineageDagGraph`, `DatasetVersionHistory`, `VersionCompareModal`.
- **Backend Services**: `lineageService`, `versionControlService`.
- **Database Entities**: `LineageNode` (`_id`, `organizationId`, `datasetId`, `parentId`, `operation`, `version`).
- **API Requirements**: `GET /api/v1/lineage/:datasetId`.
- **Dependencies**: Modules 3, 5 & 7.
- **Security**: Immutable version pointers.
- **Testing**: Lineage tree traversal and DAG rendering tests.

## Module 18: Enterprise Security and Governance
- **Purpose**: Advanced enterprise security controls and data governance policies.
- **Functional Requirements**: IP whitelisting, custom data retention policies, encryption key rotation, SIEM log export.
- **Frontend Components**: `SecuritySettingsView`, `IpWhitelistManager`, `RetentionPolicyEditor`.
- **Backend Services**: `governanceService`, `encryptionKeyManager`.
- **Database Entities**: `SecurityPolicy` (`_id`, `organizationId`, `ipWhitelist`, `retentionDays`, `encryptionKeyId`).
- **API Requirements**: `GET /api/v1/security/policies`, `PUT /api/v1/security/policies`.
- **Dependencies**: Modules 1, 2 & 16.
- **Security**: Strict enforcement of IP CIDR blocking and retention purge jobs.
- **Testing**: IP restriction middleware and retention timer validation.

## Module 19: SaaS Subscription and Billing System
- **Purpose**: Subscription tier management, usage metering, and billing integration.
- **Functional Requirements**: Stripe/Razorpay webhook handling, tier management (Free, Pro, Enterprise), usage tracking (rows processed, API calls), invoice history.
- **Frontend Components**: `BillingDashboard`, `PricingPlansView`, `UsageMeterWidget`, `InvoiceHistoryTable`.
- **Backend Services**: `billingService`, `stripeWebhookHandler`, `usageMeterService`.
- **Database Entities**: `Subscription` (`_id`, `organizationId`, `stripeCustomerId`, `plan`, `status`, `currentPeriodEnd`), `UsageRecord` (`_id`, `organizationId`, `metric`, `count`, `date`).
- **API Requirements**: `POST /api/v1/billing/checkout`, `POST /api/v1/billing/webhook`, `GET /api/v1/billing/usage`.
- **Dependencies**: Module 2.
- **Security**: Cryptographic signature validation for payment gateway webhooks.
- **Testing**: Usage increment counters and webhook subscription lifecycle tests.

## Module 20: Super Admin Control Panel
- **Purpose**: Platform-wide administration and global health monitoring.
- **Functional Requirements**: Global tenant management, platform metrics, feature flag toggles, system health dashboard, audit log search across tenants.
- **Frontend Components**: `SuperAdminDashboard`, `TenantManagementTable`, `SystemHealthMonitor`, `FeatureFlagPanel`.
- **Backend Services**: `superAdminService`, `healthCheckService`.
- **Database Entities**: `PlatformConfig` (`_id`, `key`, `value`), `SystemMetric` (`_id`, `timestamp`, `cpuUsage`, `memoryUsage`, `activeJobs`).
- **API Requirements**: `GET /api/v1/admin/tenants`, `GET /api/v1/admin/metrics`, `PATCH /api/v1/admin/feature-flags`.
- **Dependencies**: All previous modules (1-19).
- **Security**: Super-admin role verification middleware with dedicated IP/MFA restrictions.
- **Testing**: Admin authorization and global metrics aggregation tests.

