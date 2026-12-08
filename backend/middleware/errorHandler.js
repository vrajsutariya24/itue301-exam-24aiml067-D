export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  // Mongoose duplicate key error (e.g., duplicate email or duplicate active slot)
  if (err.code === 11000) {
    const duplicateFields = Object.keys(err.keyPattern || err.keyValue || {});
    const isSlotConflict =
      duplicateFields.includes('doctorId') &&
      duplicateFields.includes('date') &&
      duplicateFields.includes('timeSlot');

    return res.status(409).json({
      success: false,
      message: isSlotConflict
        ? 'This time slot is already booked for the selected doctor and date.'
        : 'A record with this value already exists.',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const validationMessages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: validationMessages.join('; ') || 'Validation failed.',
      errors: validationMessages,
    });
  }

  // Mongoose invalid ObjectId / CastError
  if (err.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for ${err.path || 'identifier'}.`,
    });
  }

  const statusCode = err.statusCode || 500;
  const message =
    statusCode === 500
      ? 'Internal server error. Please try again later.'
      : err.message || 'Request failed.';

  return res.status(statusCode).json({
    success: false,
    message,
  });
}
