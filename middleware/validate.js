const { validationResult } = require('express-validator');
const ApiResponse = require('../utils/ApiResponse');

const validate = (validations) => {
  return async (req, res, next) => {
    for (let validation of validations) {
      await validation.run(req);
    }

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const formattedDetails = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg,
    }));

    return ApiResponse.error(
      res,
      400,
      'VALIDATION_ERROR',
      'Request validation failed',
      formattedDetails
    );
  };
};

module.exports = validate;
