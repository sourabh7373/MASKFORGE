# AUTH_API_DOCUMENTATION.md — REST API Reference for Auth & User Management

## 1. Authentication Endpoints
- `POST /api/v1/auth/register` — Register user & organization.
- `POST /api/v1/auth/login` — Authenticate user.
- `POST /api/v1/auth/logout` — Terminate session.
- `POST /api/v1/auth/refresh` — Refresh access token.
- `POST /api/v1/auth/forgot-password` — Request password reset.
- `POST /api/v1/auth/reset-password` — Reset password with token.
- `POST /api/v1/auth/verify-email` — Verify email address.
- `GET /api/v1/auth/me` — Get current user profile.

## 2. User & Team Management Endpoints
- `PUT /api/v1/users/profile` — Update user profile.
- `PUT /api/v1/users/change-password` — Change password.
- `GET /api/v1/organizations/:id/members` — List organization members and pending invitations.
- `POST /api/v1/organizations/:id/invite` — Invite team member.
- `PATCH /api/v1/organizations/:id/members/:userId/role` — Update member role.
- `DELETE /api/v1/organizations/:id/members/:userId` — Remove team member.
