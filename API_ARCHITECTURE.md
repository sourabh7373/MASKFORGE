# API_ARCHITECTURE.md — MASKFORGE Backend API Architecture

## 1. Architectural Patterns & Layering
MASKFORGE follows a robust **Modular Controller-Service-Repository Pattern** implemented in Express.js (Node.js 18.20.8):
- **Routes (`/routes`)**: Define API endpoint paths, HTTP methods, and attach validation/authentication middleware.
- **Controllers (`/controllers`)**: Handle HTTP request extraction, response formatting, and status code assignment.
- **Services (`/services`)**: Contain core business logic, database queries via Mongoose, and background job queue dispatching.
- **Workers (`/workers` & Python)**: Offload heavy data processing tasks (discovery, masking, SDV synthetic generation) to asynchronous BullMQ worker queues.

---

## 2. API Versioning Strategy
All REST API endpoints are prefixed with `/api/v1/` to ensure backward compatibility and future extensibility. Major breaking changes will be introduced under `/api/v2/`.

---

## 3. Authentication & Authorization (RBAC)
- **JWT Authentication**: Protected endpoints require a valid JSON Web Token passed in the `Authorization: Bearer <token>` header.
- **Tenant Context Middleware**: Extracts `organizationId` from the verified JWT and ensures all queries are strictly scoped to that tenant.
- **Role-Based Access Control (RBAC)**:
  - `Owner`: Full administrative access, billing management, subscription control, team deletion.
  - `Admin`: User invitation, policy configuration, data source connection, job execution.
  - `Editor`: Execute discovery scans, run masking/synthetic jobs, view quality reports.
  - `Viewer`: Read-only access to dashboards, reports, audit logs, and schema graphs.
- **Developer API Key Authentication**: External API calls use scoped API keys passed via `X-API-Key: mf_live_...`. Keys are validated against SHA-256 hashes in the `ApiKey` collection.

---

## 4. Pagination, Filtering, Sorting & Search
- **Pagination**: Standard query parameters `page` (default: 1) and `limit` (default: 20, max: 100). Responses include pagination metadata (`total`, `totalPages`, `hasNextPage`).
- **Filtering**: Query parameters matching entity attributes (e.g., `?status=Completed&tier=Pro`).
- **Sorting**: Query parameter `sort` supporting field prefix sorting (e.g., `?sort=-createdAt` for descending order).
- **Search**: Text search query parameter `?search=term` targeting searchable fields (names, emails, tables).

---

## 5. Centralized Error Handling & Response Format
All API responses adhere to strict JSON response envelopes:

### Success Response Format
```json
{
  "success": true,
  "statusCode": 200,
  "message": "Operation successful",
  "data": { ... },
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "totalPages": 3
  }
}
```

### Error Response Format
```json
{
  "success": false,
  "statusCode": 400,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid payload provided",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      }
    ]
  }
}
```

### Standard HTTP Status Codes
- `200 OK`: Successful GET, PUT, PATCH.
- `201 Created`: Successful POST resource creation.
- `204 No Content`: Successful DELETE.
- `400 Bad Request`: Validation failure / malformed request.
- `401 Unauthorized`: Missing or expired JWT / API key.
- `403 Forbidden`: Insufficient permissions or cross-tenant access attempt.
- `404 Not Found`: Resource does not exist or tenant boundary mismatch.
- `429 Too Many Requests`: Rate limit exceeded.
- `500 Internal Server Error`: Unhandled server exception.
