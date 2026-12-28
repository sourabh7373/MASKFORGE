# ENVIRONMENT_VARIABLES.md — MASKFORGE Environment Variables Specification

MASKFORGE relies on environment variables loaded via `dotenv` at server startup. Below is the complete list of supported variables.

| Variable Name | Description | Default Value | Required |
| :--- | :--- | :--- | :--- |
| `PORT` | Port number for the Express server | `5000` | No |
| `NODE_ENV` | Environment mode (`development`, `production`, `test`) | `development` | No |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/maskforge` | Yes |
| `JWT_SECRET` | Secret key for signing user authentication tokens | — | Yes (Prod) |
| `JWT_REFRESH_SECRET` | Secret key for signing refresh tokens | — | Yes (Prod) |
| `ALLOWED_ORIGINS` | Comma-separated list of allowed CORS origins | `http://localhost:3000,http://localhost:5173` | No |
| `MAX_REQUEST_SIZE` | Maximum body size limit for JSON/URL-encoded payloads | `10mb` | No |

## Example `.env` File
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/maskforge
JWT_SECRET=supersecretjwtkeymaskforge12345!@#
JWT_REFRESH_SECRET=supersecretrefreshkeymaskforge12345!@#
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
MAX_REQUEST_SIZE=10mb
```
