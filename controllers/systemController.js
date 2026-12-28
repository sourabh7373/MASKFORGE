const mongoose = require('mongoose');
const ApiResponse = require('../utils/ApiResponse');

class SystemController {
  static getHealth(req, res) {
    const dbState = mongoose.connection.readyState;
    const dbStatusMap = {
      0: 'disconnected',
      1: 'connected',
      2: 'connecting',
      3: 'disconnecting',
    };

    const isDbConnected = dbState === 1;
    const statusCode = isDbConnected ? 200 : 503;

    return ApiResponse.success(
      res,
      statusCode,
      isDbConnected ? 'System is healthy' : 'System is degraded (Database disconnected)',
      {
        status: isDbConnected ? 'healthy' : 'degraded',
        uptime: process.uptime(),
        timestamp: new Date().toISOString(),
        database: {
          status: dbStatusMap[dbState] || 'unknown',
          host: mongoose.connection.host || 'none',
        },
      }
    );
  }

  static getStatus(req, res) {
    return ApiResponse.success(res, 200, 'API Status retrieved successfully', {
      name: 'MASKFORGE API',
      version: '1.0.0',
      environment: process.env.NODE_ENV || 'development',
      nodeVersion: process.version,
      memoryUsage: process.memoryUsage(),
      timestamp: new Date().toISOString(),
    });
  }
}

module.exports = SystemController;
