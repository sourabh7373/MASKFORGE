class ApiResponse {
  static success(res, statusCode = 200, message = 'Success', data = null, meta = null) {
    const response = {
      success: true,
      statusCode,
      message,
    };

    if (data !== null && data !== undefined) {
      response.data = data;
    }

    if (meta !== null && meta !== undefined) {
      response.meta = meta;
    }

    return res.status(statusCode).json(response);
  }

  static error(res, statusCode = 500, code = 'INTERNAL_SERVER_ERROR', message = 'Internal Server Error', details = null) {
    const response = {
      success: false,
      statusCode,
      error: {
        code,
        message,
      },
    };

    if (details !== null && details !== undefined) {
      response.error.details = details;
    }

    // Never expose stack traces in production responses
    if (process.env.NODE_ENV !== 'production' && details && details.stack) {
      response.error.stack = details.stack;
    }

    return res.status(statusCode).json(response);
  }
}

module.exports = ApiResponse;
