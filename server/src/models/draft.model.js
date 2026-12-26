import crypto from 'node:crypto'
import { DEMO_USER_ID } from './user.model.js'

export const DEFAULT_LAYOUT = 'Plain paper'
export const DEFAULT_FONT = 'courier'
export const DEFAULT_COLUMNS = ['No.', 'Section', 'Status']

function normalizeRows(rows) {
  if (!Array.isArray(rows)) return []
  return rows.map((row, idx) => [
    String(row?.[0] ?? String(idx + 1).padStart(2, '0')),
    String(row?.[1] ?? ''),
    String(row?.[2] ?? ''),
  ])
}

// In-memory store (replaceable with MongoDB/PostgreSQL later).
const drafts = new Map()

// Seed one sample draft belonging to the demo user.
const seedNow = new Date().toISOString()
drafts.set('draft_welcome', {
  id: 'draft_welcome',
  ownerId: DEMO_USER_ID,
  title: 'Slow Morning Issue',
  intro: 'A calm guide for our first edition.',
  notes:
    'Open with a short letter on slower starts to the week.\nShare three curated picks worth making time for.',
  flow: ['Outline', 'Draft', 'Review', 'Publish'],
  columns: [...DEFAULT_COLUMNS],
  rows: [
    ['01', 'Opening Letter', 'Drafted'],
    ['02', 'Three Picks', 'In progress'],
    ['03', 'Weekend Prompt', 'Planned'],
  ],
  layout: 'Cream',
  font: 'fraunces',
  summary: null,
  createdAt: seedNow,
  updatedAt: seedNow,
})

export const draftModel = {
  findAllByOwner(ownerId) {
    return Array.from(drafts.values()).filter((d) => d.ownerId === ownerId)
  },

  findById(id) {
    return drafts.get(id) || null
  },

  create(ownerId, payload = {}) {
    const ts = new Date().toISOString()
    const record = {
      id: `draft_${crypto.randomUUID()}`,
      ownerId,
      title: typeof payload.title === 'string' ? payload.title : '',
      intro: typeof payload.intro === 'string' ? payload.intro : '',
      notes: typeof payload.notes === 'string' ? payload.notes : '',
      flow: Array.isArray(payload.flow) ? payload.flow.map(String) : [],
      columns:
        Array.isArray(payload.columns) && payload.columns.length === 3
          ? payload.columns.map(String)
          : [...DEFAULT_COLUMNS],
      rows: normalizeRows(payload.rows),
      layout: payload.layout || DEFAULT_LAYOUT,
      font: payload.font || DEFAULT_FONT,
      summary: payload.summary ?? null,
      createdAt: ts,
      updatedAt: ts,
    }
    drafts.set(record.id, record)
    return record
  },

  update(id, updates = {}) {
    const existing = drafts.get(id)
    if (!existing) return null

    const next = {
      ...existing,
      ...(updates.title !== undefined ? { title: String(updates.title) } : {}),
      ...(updates.intro !== undefined ? { intro: String(updates.intro) } : {}),
      ...(updates.notes !== undefined ? { notes: String(updates.notes) } : {}),
      ...(Array.isArray(updates.flow) ? { flow: updates.flow.map(String) } : {}),
      ...(Array.isArray(updates.columns) && updates.columns.length === 3
        ? { columns: updates.columns.map(String) }
        : {}),
      ...(updates.rows !== undefined ? { rows: normalizeRows(updates.rows) } : {}),
      ...(updates.layout !== undefined ? { layout: String(updates.layout) } : {}),
      ...(updates.font !== undefined ? { font: String(updates.font) } : {}),
      ...(updates.summary !== undefined ? { summary: updates.summary } : {}),
      updatedAt: new Date().toISOString(),
    }
    drafts.set(id, next)
    return next
  },

  remove(id) {
    return drafts.delete(id)
  },

  removeAllByOwner(ownerId) {
    let deleted = 0
    for (const [id, draft] of drafts.entries()) {
      if (draft.ownerId === ownerId) {
        drafts.delete(id)
        deleted += 1
      }
    }
    return deleted
  },
}
