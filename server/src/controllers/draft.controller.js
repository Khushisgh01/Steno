import { draftService } from '../services/draft.service.js'
import { ApiError } from '../utils/ApiError.js'
import { ApiResponse } from '../utils/ApiResponse.js'
import { asyncHandler } from '../utils/asyncHandler.js'

export const draftController = {
  list: asyncHandler(async (req, res) => {
    const { search = '', sort = 'updated' } = req.query
    const drafts = draftService.listByOwner(req.user.id, {
      search: String(search),
      sort: String(sort),
    })
    return ApiResponse.send(res, 200, { drafts, count: drafts.length })
  }),

  getById: asyncHandler(async (req, res) => {
    const draft = draftService.getById(req.user.id, req.params.id)
    if (!draft) {
      throw ApiError.notFound('Draft not found.')
    }
    return ApiResponse.send(res, 200, { draft })
  }),

  create: asyncHandler(async (req, res) => {
    const draft = draftService.create(req.user.id, req.body || {})
    return ApiResponse.send(res, 201, { draft })
  }),

  update: asyncHandler(async (req, res) => {
    const draft = draftService.update(req.user.id, req.params.id, req.body || {})
    if (!draft) {
      throw ApiError.notFound('Draft not found.')
    }
    return ApiResponse.send(res, 200, { draft })
  }),

  duplicate: asyncHandler(async (req, res) => {
    const copy = draftService.duplicate(req.user.id, req.params.id)
    if (!copy) {
      throw ApiError.notFound('Draft not found.')
    }
    return ApiResponse.send(res, 201, { draft: copy })
  }),

  summarize: asyncHandler(async (req, res) => {
    const result = draftService.summarize(req.user.id, req.params.id)
    if (!result) {
      throw ApiError.notFound('Draft not found.')
    }
    return ApiResponse.send(res, 200, result)
  }),

  remove: asyncHandler(async (req, res) => {
    const deleted = draftService.remove(req.user.id, req.params.id)
    if (!deleted) {
      throw ApiError.notFound('Draft not found.')
    }
    return ApiResponse.send(res, 200, null, 'Draft deleted.')
  }),
}
