# BACKEND_ARCHITECTURE.md — MASKFORGE Backend Architecture

## 1. Overview
The MASKFORGE backend is built with **Node.js (v18+)** and **Express.js**, adhering to a modular, scalable architecture. It interfaces with **MongoDB** via **Mongoose ODM**, enforcing logical multi-tenancy and robust security standards.

## 2. Directory Structure
```text
maskforge/
├── config/             # Database connection & configuration
├── controllers/        # Request handlers & response formatting
├── middleware/         # Security, error handling, logging, validation
├── models/             # Mongoose schemas & data models
├── routes/             # API endpoint routing definitions
├── services/           # Business logic & external integrations
├── utils/              # Helper utilities (ApiResponse, encryption, etc.)
├── validators/         # Request validation schemas
├── tests/              # Jest / Supertest integration & unit tests
├── server.js           # Express app setup and server entry point
├── package.json        # Dependencies and scripts
└── .env                # Environment configuration
```

## 3. Core Architectural Principles
- **Modular Design**: Separation of concerns across routes, controllers, services, and models.
- **Centralized Error Handling**: Unified error-handling middleware (`middleware/errorHandler.js`) that normalizes Mongoose validation errors, duplicate key errors, and unexpected exceptions into structured JSON responses without exposing stack traces in production.
- **Standardized API Responses**: `ApiResponse` utility class enforcing consistent response envelopes (`success`, `statusCode`, `message`, `data`, `meta`, `error`).
- **Security First**: Integration of Helmet headers, secure CORS policy, and request size limiting.
- **Logical Multi-Tenancy**: Tenant-scoped operations via `organizationId` reference indexing.
