import { draftModel } from '../models/draft.model.js'
import { getDocContentSignature, summarizeDocument } from './summary.service.js'

function matchesSearch(draft, query) {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [
    draft.title,
    draft.intro,
    draft.notes,
    ...(draft.flow || []),
    ...(draft.rows || []).flat(),
  ]
    .join(' ')
    .toLowerCase()
  return haystack.includes(q)
}

export const draftService = {
  listByOwner(ownerId, { search = '', sort = 'updated' } = {}) {
    let list = draftModel.findAllByOwner(ownerId)
    if (search) {
      list = list.filter((draft) => matchesSearch(draft, search))
    }
    list.sort((a, b) => {
      if (sort === 'name') {
        const nameA = a.title.trim() || 'Untitled Draft'
        const nameB = b.title.trim() || 'Untitled Draft'
        return nameA.localeCompare(nameB)
      }
      if (sort === 'created') {
        return new Date(b.createdAt) - new Date(a.createdAt)
      }
      return new Date(b.updatedAt) - new Date(a.updatedAt)
    })
    return list
  },

  getById(ownerId, draftId) {
    const draft = draftModel.findById(draftId)
    if (!draft || draft.ownerId !== ownerId) return null
    return draft
  },

  create(ownerId, payload) {
    return draftModel.create(ownerId, payload)
  },

  update(ownerId, draftId, updates) {
    const existing = draftModel.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null
    return draftModel.update(draftId, updates)
  },

  duplicate(ownerId, draftId) {
    const source = draftModel.findById(draftId)
    if (!source || source.ownerId !== ownerId) return null
    return draftModel.create(ownerId, {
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

  summarize(ownerId, draftId) {
    const existing = draftModel.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return null
    const summary = {
      signature: getDocContentSignature(existing),
      data: summarizeDocument(existing),
    }
    const updated = draftModel.update(draftId, { summary })
    return { draft: updated, summary }
  },

  remove(ownerId, draftId) {
    const existing = draftModel.findById(draftId)
    if (!existing || existing.ownerId !== ownerId) return false
    return draftModel.remove(draftId)
  },
}
