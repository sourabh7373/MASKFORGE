const ApiResponse = require('../utils/ApiResponse');

// In-memory rate limiter store for auth endpoints
const attemptsStore = new Map();

const authRateLimiter = (maxAttempts = 10, windowMs = 15 * 60 * 1000) => {
  return (req, res, next) => {
    const ip = req.ip || req.headers['x-forwarded-for'] || '127.0.0.1';
    const key = `${ip}_${req.path}`;
    const now = Date.now();

    let record = attemptsStore.get(key);
    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + windowMs };
      attemptsStore.set(key, record);
      return next();
    }

    record.count++;
    if (record.count > maxAttempts) {
      const retryAfter = Math.ceil((record.resetTime - now) / 1000);
      res.setHeader('Retry-After', retryAfter);
      return ApiResponse.error(
        res,
        429,
        'RATE_LIMIT_EXCEEDED',
        `Too many authentication attempts. Please try again after ${Math.ceil(retryAfter / 60)} minutes.`
      );
    }

    next();
  };
};

module.exports = authRateLimiter;
