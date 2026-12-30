import {
  FONT_OPTIONS,
  PAPER_LAYOUT_OPTIONS,
  TRANSCRIPTION_LANGUAGES,
} from '../models/template.model.js'
import { ApiResponse } from '../utils/ApiResponse.js'

export const metaController = {
  getConfig(_req, res) {
    return ApiResponse.send(res, 200, {
      paperLayouts: PAPER_LAYOUT_OPTIONS,
      fonts: FONT_OPTIONS,
      transcriptionLanguages: TRANSCRIPTION_LANGUAGES,
    })
  },
}
