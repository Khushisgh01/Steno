import {
  FONT_OPTIONS,
  PAPER_LAYOUT_OPTIONS,
  TRANSCRIPTION_LANGUAGES,
} from '../models/template.model.js'

export const metaController = {
  getConfig(_req, res) {
    return res.status(200).json({
      success: true,
      data: {
        paperLayouts: PAPER_LAYOUT_OPTIONS,
        fonts: FONT_OPTIONS,
        transcriptionLanguages: TRANSCRIPTION_LANGUAGES,
      },
    })
  },
}
