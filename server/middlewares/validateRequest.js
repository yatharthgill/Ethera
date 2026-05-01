const { validationResult } = require("express-validator");

const { AppError } = require("../utils/appError");

const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (errors.isEmpty()) {
    return next();
  }

  return next(new AppError(errors.array()[0].msg, 400));
};

module.exports = { validateRequest };

