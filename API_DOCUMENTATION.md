# API_DOCUMENTATION.md — MASKFORGE REST API Endpoint Reference

## 1. Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register`
  - **Body**: `{ email, password, firstName, lastName, organizationName }`
  - **Response**: `201 Created` with JWT access token and user object.
- `POST /api/v1/auth/login`
  - **Body**: `{ email, password }`
  - **Response**: `200 OK` with JWT access token.
- `POST /api/v1/auth/refresh`
  - **Headers**: Cookie containing HTTP-only refresh token.
  - **Response**: `200 OK` with new access token.

---

## 2. Organizations (`/api/v1/organizations`)
- `POST /api/v1/organizations` (Owner/Admin)
  - **Body**: `{ name, slug, tier }`
  - **Response**: `201 Created` with organization object.
- `GET /api/v1/organizations`
  - **Response**: `200 OK` with list of user organizations.
- `POST /api/v1/organizations/:id/invite` (Owner/Admin)
  - **Body**: `{ email, role }`
  - **Response**: `201 Created` with invitation token.

---

## 3. Data Sources (`/api/v1/datasources`)
- `POST /api/v1/datasources` (Admin/Editor)
  - **Body**: `{ name, type, credentials }`
  - **Response**: `201 Created` with DataSource ID and status.
- `GET /api/v1/datasources`
  - **Query**: `?page=1&limit=20&status=Connected`
  - **Response**: `200 OK` with paginated data sources.
- `POST /api/v1/datasources/upload` (Admin/Editor)
  - **Form-Data**: File (`csv` or `xlsx`), `name`
  - **Response**: `201 Created` with file schema metadata.

---

## 4. AI Sensitive Data Discovery (`/api/v1/discovery`)
- `POST /api/v1/discovery/scan` (Admin/Editor)
  - **Body**: `{ dataSourceId }`
  - **Response**: `202 Accepted` with background Job ID.
- `GET /api/v1/discovery/results/:scanId`
  - **Response**: `200 OK` with detected PII columns, types, and confidence scores.

---

## 5. Intelligent Masking (`/api/v1/masking`)
- `POST /api/v1/masking/execute` (Admin/Editor)
  - **Body**: `{ dataSourceId, policyId }`
  - **Response**: `202 Accepted` with Masking Job ID.
- `GET /api/v1/masking/jobs/:jobId`
  - **Response**: `200 OK` with job status, progress %, and rows processed.

---

## 6. Synthetic Data Generation (`/api/v1/synthetic`)
- `POST /api/v1/synthetic/generate` (Admin/Editor)
  - **Body**: `{ sourceDataSourceId, modelType, rowCount }`
  - **Response**: `202 Accepted` with Synthetic Job ID.
- `GET /api/v1/synthetic/jobs/:jobId`
  - **Response**: `200 OK` with status and Wasserstein statistical score.

---

## 7. Schema Intelligence (`/api/v1/schemas`)
- `GET /api/v1/schemas/:dataSourceId/graph`
  - **Response**: `200 OK` with nodes and edges representing foreign key relationships.

---

## 8. Privacy Risk Scoring (`/api/v1/privacy`)
- `POST /api/v1/privacy/risk-assessment`
  - **Body**: `{ dataSourceId }`
  - **Response**: `201 Created` with k-anonymity, l-diversity, and risk level.

---

## 9. Data Quality & Profiling (`/api/v1/quality`, `/api/v1/profiling`)
- `POST /api/v1/quality/validate`
  - **Body**: `{ dataSourceId }`
  - **Response**: `201 Created` with completeness and anomaly reports.
- `GET /api/v1/profiling/:dataSourceId`
  - **Response**: `200 OK` with column statistics and frequency distributions for Recharts.

---

## 10. Developer API & Scoped Keys (`/api/v1/apikeys`)
- `POST /api/v1/apikeys` (Owner/Admin)
  - **Body**: `{ name, scopes }`
  - **Response**: `201 Created` returning the raw API key (displayed only once).
- `GET /api/v1/apikeys`
  - **Response**: `200 OK` with list of API keys (excluding secret hashes).

---

## 11. Workflows & Approvals (`/api/v1/workflows`)
- `POST /api/v1/workflows/requests`
  - **Body**: `{ requestType, payload }`
  - **Response**: `201 Created` with approval request ID.
- `POST /api/v1/workflows/requests/:id/approve` (Owner/Admin)
  - **Body**: `{ comment }`
  - **Response**: `200 OK` updating approval status.

---

## 12. Audit Logs & Reporting (`/api/v1/audit`)
- `GET /api/v1/audit/logs` (Owner/Admin)
  - **Query**: `?page=1&limit=50&action=MASKING_EXECUTE`
  - **Response**: `200 OK` with immutable audit log entries.
- `POST /api/v1/audit/export`
  - **Body**: `{ format: "pdf" | "csv", dateRange }`
  - **Response**: `200 OK` with download link.

---

## 13. Billing & Subscriptions (`/api/v1/billing`)
- `POST /api/v1/billing/checkout` (Owner)
  - **Body**: `{ plan: "Pro" | "Enterprise" }`
  - **Response**: `200 OK` with Stripe Checkout session URL.
- `POST /api/v1/billing/webhook`
  - **Headers**: `Stripe-Signature`
  - **Response**: `200 OK` processing subscription updates.
