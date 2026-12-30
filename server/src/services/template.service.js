import { templateModel } from '../models/template.model.js'
import { documentRepository } from '../repositories/document.repository.js'

export const templateService = {
  listAll() {
    return templateModel.findAll()
  },

  getById(id) {
    return templateModel.findById(id)
  },

  async useTemplate(ownerId, templateId, overrides = {}) {
    const template = templateModel.findById(templateId)
    if (!template) return null
    return documentRepository.create(ownerId, {
      ...template.doc,
      flow: [...(template.doc.flow || [])],
      columns: [...(template.doc.columns || ['No.', 'Section', 'Status'])],
      rows: (template.doc.rows || []).map((r) => [...r]),
      layout: overrides.layout || template.layout,
      font: overrides.font || template.font,
    })
  },
}
