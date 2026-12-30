export class ApiError extends Error {
  constructor(statusCode = 500, message = 'Internal server error.', details = null) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.isOperational = true
    if (details !== null && details !== undefined) {
      this.details = details
    }
    Error.captureStackTrace?.(this, this.constructor)
  }

  static badRequest(message = 'Bad request.', details = null) {
    return new ApiError(400, message, details)
  }

  static unauthorized(message = 'Authentication required.') {
    return new ApiError(401, message)
  }

  static forbidden(message = 'You do not have permission to perform this action.') {
    return new ApiError(403, message)
  }

  static notFound(message = 'Resource not found.') {
    return new ApiError(404, message)
  }

  static conflict(message = 'Resource conflict.') {
    return new ApiError(409, message)
  }
}
