# DATASET_MANAGEMENT.md — MASKFORGE Dataset Management

## Overview
Datasets represent uploaded data files (CSV/JSON) or database connections linked to specific projects for PII discovery and masking.

## API Endpoints
- `GET /api/v1/datasets` - Retrieve datasets (supports `?search=...&projectId=...&sourceType=...`)
- `GET /api/v1/datasets/:id` - Retrieve dataset details and column schemas
- `POST /api/v1/datasets` - Register/upload dataset (`{ projectId, name, sourceType, rowCount, columns }`)
- `DELETE /api/v1/datasets/:id` - Delete dataset and associated telemetry
