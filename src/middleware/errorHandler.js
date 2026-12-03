const {
  BaseError,
  ForeignKeyConstraintError,
  UniqueConstraintError,
  ValidationError
} = require("sequelize");

const AppError = require("../errors/AppError");

function notFoundHandler(req, res, next) {
  next(new AppError(`Route ${req.method} ${req.originalUrl} wurde nicht gefunden.`, 404));
}

function errorHandler(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  let statusCode = error.statusCode || 500;
  let message = error.message || "Interner Serverfehler";
  let details = error.details;

  if (error instanceof UniqueConstraintError) {
    statusCode = 409;
    message = "Ein Datensatz mit diesen eindeutigen Angaben existiert bereits.";
  } else if (error instanceof ForeignKeyConstraintError) {
    statusCode = 409;
    message = "Der Datensatz wird noch von anderen Daten verwendet.";
  } else if (error instanceof ValidationError) {
    statusCode = 400;
    message = "Die übermittelten Daten sind ungültig.";
    details = error.errors.map((item) => ({
      field: item.path,
      message: item.message
    }));
  } else if (error instanceof BaseError) {
    statusCode = 500;
    message = "Datenbankfehler";
  }

  if (process.env.NODE_ENV !== "test" && statusCode >= 500) {
    console.error(error);
  }

  return res.status(statusCode).json({
    error: {
      message,
      ...(details ? { details } : {})
    }
  });
}

module.exports = {
  errorHandler,
  notFoundHandler
};
