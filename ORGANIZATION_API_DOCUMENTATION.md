# ORGANIZATION_API_DOCUMENTATION.md

## Organization Endpoints (`/api/v1`)

### 1. Organizations
- **GET `/organizations`**: Retrieve all organizations the authenticated user belongs to.
- **POST `/organizations`**: Create a new organization.
- **GET `/organizations/:id`**: Retrieve organization details.
- **PUT `/organizations/:id`**: Update organization profile (Requires Admin/Owner role).
- **DELETE `/organizations/:id`**: Soft-delete organization (Requires Owner role).

### 2. Organization Settings
- **GET `/organizations/:id/settings`**: Get organization settings.
- **PUT `/organizations/:id/settings`**: Update organization settings (Requires Admin/Owner role).

### 3. Members & Invitations
- **GET `/organizations/:id/members`**: List organization members and pending invitations.
- **POST `/organizations/:id/invite`**: Invite a new member by email and role.
- **POST `/invitations/accept`**: Accept an organization invitation using a token.
- **PUT `/organizations/:id/members/:memberId/role`**: Update member role.
- **DELETE `/organizations/:id/members/:memberId`**: Remove member from organization (Protected against owner removal).
