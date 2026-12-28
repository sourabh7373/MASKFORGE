const morgan = require('morgan');

// Configure morgan format based on environment
const format = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';

const requestLogger = morgan(format, {
  skip: (req, res) => {
    // Optionally skip health checks in production logging to reduce noise
    return process.env.NODE_ENV === 'production' && req.url === '/api/v1/health';
  },
});

module.exports = requestLogger;
