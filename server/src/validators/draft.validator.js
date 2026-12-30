import { FONT_OPTIONS, PAPER_LAYOUT_OPTIONS } from '../models/template.model.js'

const VALID_LAYOUTS = new Set(PAPER_LAYOUT_OPTIONS.map((o) => o.id))
const VALID_FONTS = new Set(FONT_OPTIONS.map((o) => o.id))
const VALID_SORTS = new Set(['updated', 'created', 'name'])

function validateDraftPayload(body, { isUpdate = false } = {}) {
  const errors = []

  if (body.title !== undefined && typeof body.title !== 'string') {
    errors.push('title must be a string.')
  }
  if (body.intro !== undefined && typeof body.intro !== 'string') {
    errors.push('intro must be a string.')
  }
  if (body.notes !== undefined && typeof body.notes !== 'string') {
    errors.push('notes must be a string.')
  }
  if (body.flow !== undefined && (!Array.isArray(body.flow) || !body.flow.every((item) => typeof item === 'string'))) {
    errors.push('flow must be an array of strings.')
  }
  if (body.columns !== undefined) {
    if (!Array.isArray(body.columns) || body.columns.length !== 3) {
      errors.push('columns must be an array of exactly 3 strings.')
    }
  }
  if (body.rows !== undefined) {
    if (!Array.isArray(body.rows) || !body.rows.every((row) => Array.isArray(row))) {
      errors.push('rows must be an array of arrays.')
    }
  }
  if (body.layout !== undefined && !VALID_LAYOUTS.has(body.layout)) {
    errors.push(`layout must be one of: ${Array.from(VALID_LAYOUTS).join(', ')}.`)
  }
  if (body.font !== undefined && !VALID_FONTS.has(body.font)) {
    errors.push(`font must be one of: ${Array.from(VALID_FONTS).join(', ')}.`)
  }

  if (isUpdate && Object.keys(body || {}).length === 0) {
    errors.push('At least one field must be provided to update a draft.')
  }

  return errors
}

export const draftValidator = {
  idParam(params) {
    if (!params.id || typeof params.id !== 'string' || !params.id.trim()) {
      return ['Draft id parameter is required.']
    }
    return []
  },

  listQuery(query) {
    const errors = []
    if (query.sort !== undefined && !VALID_SORTS.has(String(query.sort))) {
      errors.push(`sort must be one of: ${Array.from(VALID_SORTS).join(', ')}.`)
    }
    return errors
  },

  create(body) {
    return validateDraftPayload(body, { isUpdate: false })
  },

  update(body) {
    return validateDraftPayload(body, { isUpdate: true })
  },
}
