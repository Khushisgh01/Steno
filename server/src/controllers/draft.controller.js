import { DEMO_USER_ID } from '../models/user.model.js'
import { draftService } from '../services/draft.service.js'

// Temporary until Task 8 (authentication middleware) sets req.user.
function resolveActiveUserId(req) {
  return req.user?.id || req.headers['x-user-id'] || DEMO_USER_ID
}

export const draftController = {
  list(req, res) {
    const ownerId = resolveActiveUserId(req)
    const { search = '', sort = 'updated' } = req.query
    const drafts = draftService.listByOwner(ownerId, {
      search: String(search),
      sort: String(sort),
    })
    return res.status(200).json({
      success: true,
      data: { drafts, count: drafts.length },
    })
  },

  getById(req, res) {
    const draft = draftService.getById(resolveActiveUserId(req), req.params.id)
    if (!draft) {
      return res.status(404).json({ success: false, message: 'Draft not found.' })
    }
    return res.status(200).json({ success: true, data: { draft } })
  },

  create(req, res) {
    const draft = draftService.create(resolveActiveUserId(req), req.body || {})
    return res.status(201).json({ success: true, data: { draft } })
  },

  update(req, res) {
    const draft = draftService.update(
      resolveActiveUserId(req),
      req.params.id,
      req.body || {},
    )
    if (!draft) {
      return res.status(404).json({ success: false, message: 'Draft not found.' })
    }
    return res.status(200).json({ success: true, data: { draft } })
  },

  duplicate(req, res) {
    const copy = draftService.duplicate(resolveActiveUserId(req), req.params.id)
    if (!copy) {
      return res.status(404).json({ success: false, message: 'Draft not found.' })
    }
    return res.status(201).json({ success: true, data: { draft: copy } })
  },

  summarize(req, res) {
    const result = draftService.summarize(resolveActiveUserId(req), req.params.id)
    if (!result) {
      return res.status(404).json({ success: false, message: 'Draft not found.' })
    }
    return res.status(200).json({
      success: true,
      data: result,
    })
  },

  remove(req, res) {
    const deleted = draftService.remove(resolveActiveUserId(req), req.params.id)
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Draft not found.' })
    }
    return res.status(200).json({ success: true, message: 'Draft deleted.' })
  },
}
