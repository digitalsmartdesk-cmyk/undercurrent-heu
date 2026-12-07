'use strict';

// An error whose status and code are safe to show to the caller.
class AppError extends Error {
  constructor(status, code, message) {
    super(message || code);
    this.status = status;
    this.code = code;
  }
}

module.exports = { AppError };
