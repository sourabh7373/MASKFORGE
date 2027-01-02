const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const connectDB = require('./config/db');
const requestLogger = require('./middleware/requestLogger');
const errorHandler = require('./middleware/errorHandler');
const systemRoutes = require('./routes/systemRoutes');
const coreRoutes = require('./routes/coreRoutes');
const organizationRoutes = require('./routes/organizationRoutes');
const ApiResponse = require('./utils/ApiResponse');

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Security Middleware
app.use(helmet());

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS 
  ? process.env.ALLOWED_ORIGINS.split(',') 
  : ['http://localhost:3000', 'http://localhost:5173', 'http://127.0.0.1:3000'];

app.use(cors({
  origin: (origin, callback) => {
    if (!origin && process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-API-Key', 'X-Organization-ID'],
}));

// Request Size Limits
app.use(express.json({ limit: process.env.MAX_REQUEST_SIZE || '10mb' }));
app.use(express.urlencoded({ extended: true, limit: process.env.MAX_REQUEST_SIZE || '10mb' }));

// Request Logging
app.use(requestLogger);

// API Routes Prefix /api/v1
app.use('/api/v1', coreRoutes);
app.use('/api/v1', organizationRoutes);
app.use('/api/v1', systemRoutes);
const authRoutes = require('./routes/authRoutes');
app.use('/api/v1', authRoutes);
const userManagementRoutes = require('./routes/userManagementRoutes');
app.use('/api/v1', userManagementRoutes);
const classificationRoutes = require('./routes/classificationRoutes');
app.use('/api/v1/classifications', classificationRoutes);



// Root Endpoint
app.get('/', (req, res) => {
  return ApiResponse.success(res, 200, 'Welcome to MASKFORGE API', {
    documentation: '/api/v1/status',
    health: '/api/v1/health',
  });
});

// 404 Not Found Handler
app.use((req, res, next) => {
  return ApiResponse.error(res, 404, 'NOT_FOUND', `Route ${req.method} ${req.originalUrl} not found`);
});

// Centralized Error-Handling Middleware
app.use(errorHandler);

// Start Server if not imported as module (e.g. for tests)
if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`MASKFORGE Backend Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  });
}

module.exports = app;
