import { FONT_OPTIONS, PAPER_LAYOUT_OPTIONS } from '../models/template.model.js'

const VALID_LAYOUTS = new Set(PAPER_LAYOUT_OPTIONS.map((o) => o.id))
const VALID_FONTS = new Set(FONT_OPTIONS.map((o) => o.id))

export const templateValidator = {
  idParam(params) {
    if (!params.id || typeof params.id !== 'string' || !params.id.trim()) {
      return ['Template id parameter is required.']
    }
    return []
  },

  use(body) {
    const errors = []
    if (body.layout !== undefined && !VALID_LAYOUTS.has(body.layout)) {
      errors.push(`layout must be one of: ${Array.from(VALID_LAYOUTS).join(', ')}.`)
    }
    if (body.font !== undefined && !VALID_FONTS.has(body.font)) {
      errors.push(`font must be one of: ${Array.from(VALID_FONTS).join(', ')}.`)
    }
    return errors
  },
}
