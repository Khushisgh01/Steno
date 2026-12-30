import {
  DEFAULT_FONT,
  DEFAULT_LAYOUT,
  blankDoc,
  defaultColumns,
  getDocContentSignature,
  isValidFontId,
  paperThemes,
  summarizeDocument,
} from '@/models/docUtils'
import { STORAGE_KEYS, generateId, readJson, removeKey, writeJson } from '@/models/storage'
import { apiClient } from '@/services/apiClient'

/**
 * Draft persistence service backed by the Steno Express REST API
 * with localStorage cache helpers for synchronous UI state & offline fallback.
 */

function getUserDraftsKey(userId) {
  return `${STORAGE_KEYS.draftsPrefix}${userId}`
}

function normalizeDocContent(raw = {}) {
  return {
    title: typeof raw.title === 'string' ? raw.title : '',
    intro: typeof raw.intro === 'string' ? raw.intro : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    flow: Array.isArray(raw.flow) ? raw.flow.map((s) => String(s)) : [],
    columns:
      Array.isArray(raw.columns) && raw.columns.length === 3
        ? raw.columns.map((c) => String(c))
        : [...defaultColumns],
    rows: Array.isArray(raw.rows)
      ? raw.rows.map((r, idx) => [
          String(r?.[0] ?? String(idx + 1).padStart(2, '0')),
          String(r?.[1] ?? ''),
          String(r?.[2] ?? ''),
        ])
      : [],
  }
}

export function createDraftRecord(ownerId, options = {}) {
  const now = new Date().toISOString()
  const content = normalizeDocContent(options.content || blankDoc)
  const layout = options.layout && paperThemes[options.layout] ? options.layout : DEFAULT_LAYOUT
  const font = isValidFontId(options.font) ? options.font : DEFAULT_FONT
  const summary = options.summary || {
    signature: getDocContentSignature(content),
    data: summarizeDocument(content),
  }

  return {
    id: options.id || generateId('draft'),
    ownerId,
    title: content.title,
    intro: content.intro,
    notes: content.notes,
    flow: content.flow,
    columns: content.columns,
    rows: content.rows,
    layout,
    font,
    summary,
    createdAt: options.createdAt || now,
    updatedAt: options.updatedAt || now,
  }
}

function normalizeDraftRecord(raw, ownerId) {
  if (!raw || typeof raw !== 'object') return null
  const content = normalizeDocContent(raw)
  const layout = raw.layout && paperThemes[raw.layout] ? raw.layout : DEFAULT_LAYOUT
  const font = isValidFontId(raw.font) ? raw.font : DEFAULT_FONT
  const now = new Date().toISOString()
  const summary =
    raw.summary && raw.summary.data && typeof raw.summary.signature === 'string'
      ? raw.summary
      : {
          signature: getDocContentSignature(content),
          data: summarizeDocument(content),
        }

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : generateId('draft'),
    ownerId: raw.ownerId || ownerId,
    ...content,
    layout,
    font,
    summary,
    createdAt: raw.createdAt || now,
    updatedAt: raw.updatedAt || raw.createdAt || now,
  }
}

function migrateLegacyDraftIfPresent(userId, currentDrafts) {
  const legacy = readJson(window.localStorage, STORAGE_KEYS.legacyDraft, null)
  if (!legacy || typeof legacy !== 'object') return currentDrafts
  const hasContent =
    (legacy.title || '').trim() ||
    (legacy.intro || '').trim() ||
    (legacy.notes || '').trim() ||
    (Array.isArray(legacy.flow) && legacy.flow.length > 0) ||
    (Array.isArray(legacy.rows) && legacy.rows.length > 0)

  if (!hasContent) {
    removeKey(window.localStorage, STORAGE_KEYS.legacyDraft)
    return currentDrafts
  }

  const migrated = createDraftRecord(userId, {
    content: legacy,
    layout: legacy.layout || legacy.theme || DEFAULT_LAYOUT,
  })
  const next = [migrated, ...currentDrafts]
  const saved = writeJson(window.localStorage, getUserDraftsKey(userId), next)
  if (saved.ok) {
    removeKey(window.localStorage, STORAGE_KEYS.legacyDraft)
  }
  return next
}

export const draftService = {
  loadUserDrafts(userId) {
    if (!userId) return []
    const stored = readJson(window.localStorage, getUserDraftsKey(userId), [])
    const normalized = Array.isArray(stored)
      ? stored
          .map((item) => normalizeDraftRecord(item, userId))
          .filter((item) => item && item.ownerId === userId)
      : []
    const migrated = migrateLegacyDraftIfPresent(userId, normalized)
    return migrated.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  },

  saveUserDrafts(userId, drafts) {
    if (!userId) return { ok: false, error: 'No signed-in user.' }
    const scoped = (drafts || []).filter((d) => d && d.ownerId === userId)
    return writeJson(window.localStorage, getUserDraftsKey(userId), scoped)
  },

  saveSingleDraft(userId, draft) {
    if (!userId || !draft) return { ok: false, error: 'Invalid draft.' }
    if (draft.ownerId !== userId) return { ok: false, error: 'Draft owner mismatch.' }
    const existing = this.loadUserDrafts(userId)
    const idx = existing.findIndex((d) => d.id === draft.id)
    const next = [...existing]
    if (idx === -1) next.unshift(draft)
    else next[idx] = draft
    return this.saveUserDrafts(userId, next)
  },

  deleteUserDraft(userId, draftId) {
    if (!userId) return { ok: false, error: 'No signed-in user.' }
    const existing = this.loadUserDrafts(userId)
    const next = existing.filter((d) => d.id !== draftId)
    return this.saveUserDrafts(userId, next)
  },

  // --- REST API methods (Node.js / Express.js backend) ---

  async fetchDrafts({ search = '', sort = 'updated' } = {}) {
    const params = new URLSearchParams()
    if (search) params.set('search', search)
    if (sort) params.set('sort', sort)
    const qs = params.toString()
    const res = await apiClient.get(`/drafts${qs ? `?${qs}` : ''}`)
    return res.data?.drafts || []
  },

  async fetchDraftById(draftId) {
    const res = await apiClient.get(`/drafts/${encodeURIComponent(draftId)}`)
    return res.data?.draft || null
  },

  async createDraftApi(payload = {}) {
    const res = await apiClient.post('/drafts', payload)
    return res.data?.draft || null
  },

  async updateDraftApi(draftId, updates = {}) {
    const res = await apiClient.patch(`/drafts/${encodeURIComponent(draftId)}`, updates)
    return res.data?.draft || null
  },

  async duplicateDraftApi(draftId) {
    const res = await apiClient.post(`/drafts/${encodeURIComponent(draftId)}/duplicate`)
    return res.data?.draft || null
  },

  async summarizeDraftApi(draftId) {
    const res = await apiClient.post(`/drafts/${encodeURIComponent(draftId)}/summarize`)
    return res.data || null
  },

  async deleteDraftApi(draftId) {
    await apiClient.delete(`/drafts/${encodeURIComponent(draftId)}`)
    return { ok: true }
  },

  async listVersionsApi(draftId) {
    const res = await apiClient.get(`/drafts/${encodeURIComponent(draftId)}/versions`)
    return res.data?.versions || []
  },

  async createVersionApi(draftId) {
    const res = await apiClient.post(`/drafts/${encodeURIComponent(draftId)}/versions`)
    return res.data?.version || null
  },

  async restoreVersionApi(draftId, versionId) {
    const res = await apiClient.post(
      `/drafts/${encodeURIComponent(draftId)}/versions/${encodeURIComponent(versionId)}/restore`,
    )
    return res.data || null
  },
}
