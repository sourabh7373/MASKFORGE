# MULTI_TENANT_ARCHITECTURE.md

## Tenant Isolation Strategy
MASKFORGE enforces strict multi-tenant data isolation across all API endpoints, database queries, search scopes, and analytics:

1. **Organization-Scoped Schemas**: Every resource (projects, datasets, processing jobs, API keys, activities, and invitations) contains a required `organizationId` reference index.
2. **Tenant Validation Middleware (`validateTenant`)**:
   - Extracts `X-Organization-ID` from request headers or query/body parameters.
   - Verifies that the authenticated user (`req.user`) is an active member of the requested organization or a system super-admin.
   - Rejects cross-tenant requests with a 403 `CROSS_TENANT_FORBIDDEN` response.
3. **Query Scoping**: All database queries automatically filter by `organizationId`, preventing cross-tenant data leakage.
