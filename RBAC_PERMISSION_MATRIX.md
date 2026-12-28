# RBAC_PERMISSION_MATRIX.md — MASKFORGE Role-Based Access Control

## 1. Roles & Hierarchy
1. **Super Admin**: Platform-wide system management and tenant administration.
2. **Organization Admin**: Full administrative control within the tenant organization (team invites, role assignments, security policy configuration, project & dataset management).
3. **Manager**: Operational control over projects, discovery scans, masking jobs, and quality reports.
4. **Team Member**: Read and execute access for designated data masking and synthetic generation pipelines.

## 2. Permission Matrix
| Feature / Action | Super Admin | Org Admin | Manager | Team Member |
|---|---|---|---|---|
| View Dashboard & Metrics | Yes | Yes | Yes | Yes |
| Manage Projects & Datasets | Yes | Yes | Yes | Yes |
| Run Masking & Synthetic Jobs | Yes | Yes | Yes | Yes |
| Invite Team Members | Yes | Yes | No | No |
| Assign / Update Roles | Yes | Yes | No | No |
| Remove Team Members | Yes | Yes | No | No |
| Tenant Settings Configuration | Yes | Yes | No | No |
