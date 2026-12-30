import { templateService } from '../services/template.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const templateController = {
  list: asyncHandler(async (_req, res) => {
    const templates = templateService.listAll()
    return ApiResponse.send(res, 200, { templates, count: templates.length })
  }),

  getById: asyncHandler(async (req, res) => {
    const template = templateService.getById(req.params.id)
    if (!template) {
      throw ApiError.notFound('Template not found.')
    }
    return ApiResponse.send(res, 200, { template })
  }),

  use: asyncHandler(async (req, res) => {
    const draft = await templateService.useTemplate(req.user.id, req.params.id, req.body || {})
    if (!draft) {
      throw ApiError.notFound('Template not found.')
    }
    return ApiResponse.send(res, 201, { draft })
  }),
}
