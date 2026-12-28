const ApiResponse = require('../utils/ApiResponse');

const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let errorCode = err.code || 'INTERNAL_SERVER_ERROR';
  let message = err.message || 'An unexpected error occurred';
  let details = err.details || null;

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    errorCode = 'VALIDATION_ERROR';
    message = 'Validation Failed';
    details = Object.values(err.errors).map(val => ({
      field: val.path,
      message: val.message,
    }));
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    statusCode = 400;
    errorCode = 'DUPLICATE_KEY_ERROR';
    message = 'Duplicate field value entered';
    const field = Object.keys(err.keyValue || {})[0] || 'field';
    details = [{ field, message: `${field} already exists` }];
  }

  // Mongoose CastError (Invalid ObjectId)
  if (err.name === 'CastError') {
    statusCode = 400;
    errorCode = 'INVALID_ID_ERROR';
    message = `Invalid ${err.path}: ${err.value}`;
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error(`[Error] ${statusCode} - ${message}`, err);
  }

  return ApiResponse.error(res, statusCode, errorCode, message, details);
};

module.exports = errorHandler;
