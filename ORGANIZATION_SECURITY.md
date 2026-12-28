# ORGANIZATION_SECURITY.md

## Security & Compliance Architecture

### 1. Authentication & Authorization
- **JWT Bearer Authentication**: Stateless tokens signed with secure secrets expire after 7 days.
- **RBAC Hierarchy**:
  - `Owner` (Level 4): Full organization control, ownership transfer, deletion.
  - `Admin` (Level 3): Member management, settings modification, pipeline governance.
  - `Manager` (Level 2): Project and dataset operations.
  - `Member` (Level 1): View telemetry and reports.

### 2. Safeguards & Protections
- **Owner Protection**: Prevents removal or demotion of the organization owner.
- **Tenant Isolation**: Complete data segregation prevents cross-tenant access.
- **Audit Logging**: Immutable activity audit trail recorded for all administrative actions.
