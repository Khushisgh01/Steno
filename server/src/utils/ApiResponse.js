export class ApiResponse {
  constructor(data = null, message = '') {
    this.success = true
    if (message) this.message = message
    if (data !== null && data !== undefined) this.data = data
  }

  static send(res, statusCode = 200, data = null, message = '') {
    return res.status(statusCode).json(new ApiResponse(data, message))
  }
}
