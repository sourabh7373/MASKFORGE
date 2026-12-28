# PROJECT_MANAGEMENT.md — MASKFORGE Project Management Workflow

## Overview
Projects in MASKFORGE represent logical data privacy workspaces (e.g., "Customer Vault Sync", "Staging Analytics Pipeline") partitioned by organization and environment.

## API Endpoints
- `GET /api/v1/projects` - Retrieve projects (supports `?search=...&environment=...`)
- `GET /api/v1/projects/:id` - Retrieve project details and associated datasets
- `POST /api/v1/projects` - Create a new project (`{ name, description, environment, tags }`)
- `PUT /api/v1/projects/:id` - Update project information
- `DELETE /api/v1/projects/:id` - Delete project and cascade-remove associated datasets and logs
