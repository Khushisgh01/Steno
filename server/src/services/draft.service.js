import { documentRepository } from '../repositories/document.repository.js'
import { getDocContentSignature, summarizeDocument } from './summary.service.js'

export const draftService = {
  async listByOwner(ownerId, { search = '', sort = 'updated' } = {}) {
    return documentRepository.listByOwner(ownerId, { search, sort })
  },

  async getById(ownerId, draftId) {
    const draft = await documentRepository.findById(draftId)
    if (!draft || draft.ownerId !== ownerId) return null
    return draft
  },

  async create(ownerId, payload) {
    return documentRepository.create(ownerId, payload)
  },

  async update(ownerId, draftId, updates) {
    const existing = await documentRepository.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null
    return documentRepository.update(draftId, existing, updates)
  },

  async duplicate(ownerId, draftId) {
    const source = await documentRepository.findById(draftId)
    if (!source || source.ownerId !== ownerId) return null
    return documentRepository.create(ownerId, {
      title: `${source.title.trim() || 'Untitled Draft'} (Copy)`,
      intro: source.intro,
      notes: source.notes,
      flow: [...source.flow],
      columns: [...source.columns],
      rows: source.rows.map((r) => [...r]),
      layout: source.layout,
      font: source.font,
      summary: source.summary,
    })
  },

  async summarize(ownerId, draftId) {
    const existing = await documentRepository.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null
    const summary = {
      signature: getDocContentSignature(existing),
      data: summarizeDocument(existing),
    }
    const updated = await documentRepository.update(draftId, existing, { summary })
    return { draft: updated, summary }
  },

  async remove(ownerId, draftId) {
    const existing = await documentRepository.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return false
    return documentRepository.remove(draftId)
  },

  async listVersions(ownerId, draftId) {
    const existing = await documentRepository.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null
    return documentRepository.listVersions(draftId)
  },

  async createVersion(ownerId, draftId) {
    const existing = await documentRepository.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null
    return documentRepository.createVersion(existing)
  },

  async restoreVersion(ownerId, draftId, versionId) {
    const existing = await documentRepository.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null

    const version = await documentRepository.findVersion(draftId, versionId)
    if (!version) return null

    // Snapshot the current state before restoring so no work is lost.
    await documentRepository.createVersion(existing)

    const snap = version.snapshot
    const restored = await documentRepository.update(draftId, existing, {
      title: snap.title,
      intro: snap.intro,
      notes: snap.notes,
      flow: snap.flow,
      columns: snap.columns,
      rows: snap.rows,
      layout: snap.layout,
      font: snap.font,
      summary: snap.summary ?? null,
    })
    return { draft: restored, restoredFromVersion: version.versionNumber }
  },
}
