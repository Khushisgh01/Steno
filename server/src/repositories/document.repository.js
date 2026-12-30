import { isDatabaseConfigured, query, withTransaction } from '../config/db.js'
import { DEFAULT_COLUMNS, DEFAULT_FONT, DEFAULT_LAYOUT, draftModel } from '../models/draft.model.js'
import { documentVersionModel } from '../models/documentVersion.model.js'

const SORT_COLUMNS = {
  name: 'LOWER(title) ASC',
  created: 'created_at DESC',
  updated: 'updated_at DESC',
}

function rowToDraft(row) {
  if (!row) return null
  const content = row.content && typeof row.content === 'object' ? row.content : {}
  return {
    id: row.document_id,
    ownerId: row.user_id,
    title: row.title || '',
    intro: content.intro || '',
    notes: content.notes || '',
    flow: Array.isArray(content.flow) ? content.flow : [],
    columns:
      Array.isArray(content.columns) && content.columns.length === 3
        ? content.columns
        : [...DEFAULT_COLUMNS],
    rows: Array.isArray(content.rows) ? content.rows : [],
    layout: row.paper_layout || DEFAULT_LAYOUT,
    font: row.font || DEFAULT_FONT,
    summary: content.summary ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function buildContentJson(payload = {}) {
  return {
    intro: typeof payload.intro === 'string' ? payload.intro : '',
    notes: typeof payload.notes === 'string' ? payload.notes : '',
    flow: Array.isArray(payload.flow) ? payload.flow.map(String) : [],
    columns:
      Array.isArray(payload.columns) && payload.columns.length === 3
        ? payload.columns.map(String)
        : [...DEFAULT_COLUMNS],
    rows: Array.isArray(payload.rows) ? payload.rows : [],
    summary: payload.summary ?? null,
  }
}

function rowToVersion(row) {
  if (!row) return null
  const snap = row.snapshot || {}
  const snapContent = snap.content && typeof snap.content === 'object' ? snap.content : snap
  return {
    versionId: row.version_id,
    documentId: row.document_id,
    versionNumber: row.version_number,
    snapshot: {
      title: snap.title || '',
      intro: snapContent.intro || '',
      notes: snapContent.notes || '',
      flow: Array.isArray(snapContent.flow) ? snapContent.flow : [],
      columns: Array.isArray(snapContent.columns) ? snapContent.columns : [...DEFAULT_COLUMNS],
      rows: Array.isArray(snapContent.rows) ? snapContent.rows : [],
      layout: snap.paper_layout || snap.layout || DEFAULT_LAYOUT,
      font: snap.font || DEFAULT_FONT,
      summary: snapContent.summary ?? null,
      updatedAt: snap.updated_at || snap.updatedAt || row.created_at,
    },
    createdAt: row.created_at,
  }
}

export const documentRepository = {
  mode() {
    return isDatabaseConfigured() ? 'postgresql' : 'in-memory'
  },

  async listByOwner(ownerId, { search = '', sort = 'updated' } = {}) {
    if (!isDatabaseConfigured()) {
      let list = draftModel.findAllByOwner(ownerId)
      if (search) {
        const q = search.trim().toLowerCase()
        list = list.filter((draft) =>
          [draft.title, draft.intro, draft.notes, ...(draft.flow || []), ...(draft.rows || []).flat()]
            .join(' ')
            .toLowerCase()
            .includes(q),
        )
      }
      list.sort((a, b) => {
        if (sort === 'name') {
          return (a.title.trim() || 'Untitled Draft').localeCompare(
            b.title.trim() || 'Untitled Draft',
          )
        }
        if (sort === 'created') return new Date(b.createdAt) - new Date(a.createdAt)
        return new Date(b.updatedAt) - new Date(a.updatedAt)
      })
      return list
    }

    const orderBy = SORT_COLUMNS[sort] || SORT_COLUMNS.updated
    const trimmed = search.trim()

    if (trimmed) {
      const pattern = `%${trimmed}%`
      const { rows } = await query(
        `SELECT * FROM documents
         WHERE user_id = $1
           AND (title ILIKE $2 OR content->>'intro' ILIKE $2 OR content->>'notes' ILIKE $2)
         ORDER BY ${orderBy}`,
        [ownerId, pattern],
      )
      return rows.map(rowToDraft)
    }

    const { rows } = await query(
      `SELECT * FROM documents WHERE user_id = $1 ORDER BY ${orderBy}`,
      [ownerId],
    )
    return rows.map(rowToDraft)
  },

  async findById(documentId) {
    if (!isDatabaseConfigured()) {
      return draftModel.findById(documentId)
    }
    const { rows } = await query('SELECT * FROM documents WHERE document_id = $1 LIMIT 1', [
      documentId,
    ])
    return rowToDraft(rows[0] || null)
  },

  async create(ownerId, payload = {}) {
    if (!isDatabaseConfigured()) {
      return draftModel.create(ownerId, payload)
    }
    const title = typeof payload.title === 'string' ? payload.title : ''
    const layout = payload.layout || DEFAULT_LAYOUT
    const font = payload.font || DEFAULT_FONT
    const content = buildContentJson(payload)

    const { rows } = await query(
      `INSERT INTO documents (user_id, title, paper_layout, font, content)
       VALUES ($1, $2, $3, $4, $5::jsonb)
       RETURNING *`,
      [ownerId, title, layout, font, JSON.stringify(content)],
    )
    return rowToDraft(rows[0])
  },

  async update(documentId, existing, updates = {}) {
    if (!isDatabaseConfigured()) {
      return draftModel.update(documentId, updates)
    }

    const title = updates.title !== undefined ? String(updates.title) : existing.title
    const layout = updates.layout !== undefined ? String(updates.layout) : existing.layout
    const font = updates.font !== undefined ? String(updates.font) : existing.font
    const content = {
      intro: updates.intro !== undefined ? String(updates.intro) : existing.intro,
      notes: updates.notes !== undefined ? String(updates.notes) : existing.notes,
      flow: Array.isArray(updates.flow) ? updates.flow.map(String) : existing.flow,
      columns:
        Array.isArray(updates.columns) && updates.columns.length === 3
          ? updates.columns.map(String)
          : existing.columns,
      rows: updates.rows !== undefined ? updates.rows : existing.rows,
      summary: updates.summary !== undefined ? updates.summary : existing.summary,
    }

    const { rows } = await query(
      `UPDATE documents
       SET title = $1, paper_layout = $2, font = $3, content = $4::jsonb
       WHERE document_id = $5
       RETURNING *`,
      [title, layout, font, JSON.stringify(content), documentId],
    )
    return rowToDraft(rows[0] || null)
  },

  async remove(documentId) {
    if (!isDatabaseConfigured()) {
      documentVersionModel.removeAllByDocument(documentId)
      return draftModel.remove(documentId)
    }
    const { rowCount } = await query('DELETE FROM documents WHERE document_id = $1', [documentId])
    return rowCount > 0
  },

  async listVersions(documentId) {
    if (!isDatabaseConfigured()) {
      return documentVersionModel.listByDocument(documentId)
    }
    const { rows } = await query(
      `SELECT * FROM document_versions
       WHERE document_id = $1
       ORDER BY version_number DESC`,
      [documentId],
    )
    return rows.map(rowToVersion)
  },

  async createVersion(document) {
    if (!isDatabaseConfigured()) {
      return documentVersionModel.create(document)
    }

    return withTransaction(async (client) => {
      const { rows: latestRows } = await client.query(
        `SELECT COALESCE(MAX(version_number), 0) AS max_version
         FROM document_versions
         WHERE document_id = $1`,
        [document.id],
      )
      const nextNumber = Number(latestRows[0].max_version) + 1
      const snapshot = {
        title: document.title,
        paper_layout: document.layout,
        font: document.font,
        updated_at: document.updatedAt,
        content: buildContentJson(document),
      }
      const { rows } = await client.query(
        `INSERT INTO document_versions (document_id, version_number, snapshot)
         VALUES ($1, $2, $3::jsonb)
         RETURNING *`,
        [document.id, nextNumber, JSON.stringify(snapshot)],
      )
      return rowToVersion(rows[0])
    })
  },

  async findVersion(documentId, versionId) {
    if (!isDatabaseConfigured()) {
      return documentVersionModel.findById(documentId, versionId)
    }
    const { rows } = await query(
      `SELECT * FROM document_versions
       WHERE document_id = $1 AND version_id = $2
       LIMIT 1`,
      [documentId, versionId],
    )
    return rowToVersion(rows[0] || null)
  },
}
