class AppError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}
const make = (status, code) =>
  class extends AppError {
    constructor(message) { super(status, message, code); }
  };

module.exports = {
  AppError,
  ValidationError: make(400, 'VALIDATION_ERROR'),
  UnauthorizedError: make(401, 'UNAUTHORIZED'),
  PaymentError: make(402, 'PAYMENT_DECLINED'),
  ForbiddenError: make(403, 'FORBIDDEN'),
  NotFoundError: make(404, 'NOT_FOUND'),
  ConflictError: make(409, 'CONFLICT'),
};
