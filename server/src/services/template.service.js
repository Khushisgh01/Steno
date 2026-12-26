import { draftModel } from '../models/draft.model.js'
import { templateModel } from '../models/template.model.js'

export const templateService = {
  listAll() {
    return templateModel.findAll()
  },

  getById(id) {
    return templateModel.findById(id)
  },

  useTemplate(ownerId, templateId, overrides = {}) {
    const template = templateModel.findById(templateId)
    if (!template) return null
    return draftModel.create(ownerId, {
      ...template.doc,
      flow: [...(template.doc.flow || [])],
      columns: [...(template.doc.columns || ['No.', 'Section', 'Status'])],
      rows: (template.doc.rows || []).map((r) => [...r]),
      layout: overrides.layout || template.layout,
      font: overrides.font || template.font,
    })
  },
}
