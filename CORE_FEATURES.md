# CORE_FEATURES.md — MASKFORGE Core Features & Capabilities

## Overview
MASKFORGE is an AI-powered data privacy, data masking, and synthetic data management SaaS platform built with the MERN stack. Prompt 5 implements the core application workflows, database models, backend controllers, REST APIs, and React frontend views.

---

## 1. Dashboard Functionality
- **Real-Time Telemetry**: Connects dashboard components to `/api/v1/dashboard/stats`.
- **Metrics Display**: Displays total records masked, total projects, active datasets, and PII leakage prevention rates.
- **Recent Activities**: Live activity feed tracking user actions and automated pipeline jobs.
- **Robust States**: Fully handles loading spinners, error banners, and empty states.

## 2. Project Management
- **CRUD Operations**: Create, read, update, and delete data masking projects (`/api/v1/projects`).
- **Environment Filtering**: Support for Production, Staging, Development, and Sandbox environments.
- **Search & Confirmation**: Real-time keyword filtering and secure delete confirmation dialogs.

## 3. Dataset Management
- **Dataset Connectors**: Create and manage datasets across CSV uploads and database connectors (`/api/v1/datasets`).
- **PII Detection Preview**: Inspect columns, data types, and detected PII categories (Name, Email, Phone, CreditCard).
- **Filtering**: Filter datasets by project association and search terms.

## 4. Data Processing Workflow
- **Pipeline Execution**: Initiate automated processing and masking jobs (`/api/v1/processing/start`).
- **Status Tracking**: Track active progress, row counts, and completion states (`/api/v1/processing/jobs/:id`).

## 5. Activity Management & Audit Logs
- **Immutable Log Recording**: Records all significant user and system operations with timestamps, IP metadata, and resource types (`/api/v1/activities`).
