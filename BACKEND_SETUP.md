# BACKEND_SETUP.md — MASKFORGE Backend Setup Guide

## 1. Prerequisites
- **Node.js**: v18.x or higher
- **npm**: v9.x or higher
- **MongoDB**: v6.x or higher (local instance or MongoDB Atlas connection string)

## 2. Installation Steps
1. Clone or open the repository workspace.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables by copying `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your MongoDB URI and port settings.

## 3. Running the Server
- **Development Mode** (with auto-restart via nodemon):
  ```bash
  npm run dev
  ```
- **Production Mode**:
  ```bash
  npm start
  ```

## 4. Running Tests
```bash
npm test
```

## 5. API Testing Examples
- **Health Check**:
  ```bash
  curl -X GET http://localhost:5000/api/v1/health
  ```
- **API Status**:
  ```bash
  curl -X GET http://localhost:5000/api/v1/status
  ```
