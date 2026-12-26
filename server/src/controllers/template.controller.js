import { DEMO_USER_ID } from '../models/user.model.js'
import { templateService } from '../services/template.service.js'

// Temporary until Task 8 (authentication middleware) sets req.user.
function resolveActiveUserId(req) {
  return req.user?.id || req.headers['x-user-id'] || DEMO_USER_ID
}

export const templateController = {
  list(_req, res) {
    const templates = templateService.listAll()
    return res.status(200).json({
      success: true,
      data: { templates, count: templates.length },
    })
  },

  getById(req, res) {
    const template = templateService.getById(req.params.id)
    if (!template) {
      return res.status(404).json({ success: false, message: 'Template not found.' })
    }
    return res.status(200).json({ success: true, data: { template } })
  },

  use(req, res) {
    const draft = templateService.useTemplate(
      resolveActiveUserId(req),
      req.params.id,
      req.body || {},
    )
    if (!draft) {
      return res.status(404).json({ success: false, message: 'Template not found.' })
    }
    return res.status(201).json({ success: true, data: { draft } })
  },
}
