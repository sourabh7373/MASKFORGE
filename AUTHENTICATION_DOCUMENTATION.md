# AUTHENTICATION_DOCUMENTATION.md — MASKFORGE Authentication System

## 1. Overview
MASKFORGE provides a secure, robust authentication system utilizing JSON Web Tokens (JWT), bcrypt password hashing, HTTP-only cookie support, email verification, and secure password reset workflows.

## 2. Authentication Endpoints (`/api/v1/auth`)
- `POST /api/v1/auth/register`: Registers a new user, hashes password, provisions a default organization (or joins via invitation token), and issues JWT access & refresh tokens.
- `POST /api/v1/auth/login`: Authenticates user credentials with rate-limiting protection against brute-force attacks.
- `POST /api/v1/auth/logout`: Invalidates active refresh tokens.
- `POST /api/v1/auth/refresh`: Issues a new JWT access token using a valid refresh token.
- `POST /api/v1/auth/forgot-password`: Generates an expiring secure password reset token.
- `POST /api/v1/auth/reset-password`: Validates reset token and securely updates password.
- `POST /api/v1/auth/verify-email`: Confirms user email ownership.
- `GET /api/v1/auth/me`: Returns current authenticated user profile and active tenant context.

## 3. Security Measures
- **Password Hashing**: Bcrypt with salt rounds = 10.
- **Rate Limiting**: IP-based rate limiting on sensitive auth endpoints (`/register`, `/login`, `/forgot-password`).
- **Token Expiration**: Short-lived JWT access tokens with secure refresh token rotation.
