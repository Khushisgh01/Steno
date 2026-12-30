import crypto from 'node:crypto'

// In-memory store mirroring public.document_versions (used when Supabase is not configured).
const versionsByDoc = new Map() // documentId -> VersionRecord[]

export const documentVersionModel = {
  listByDocument(documentId) {
    const list = versionsByDoc.get(documentId) || []
    return [...list].sort((a, b) => b.versionNumber - a.versionNumber)
  },

  findById(documentId, versionId) {
    const list = versionsByDoc.get(documentId) || []
    return list.find((v) => v.versionId === versionId) || null
  },

  create(document) {
    const list = versionsByDoc.get(document.id) || []
    const nextNumber = list.reduce((max, item) => Math.max(max, item.versionNumber), 0) + 1
    const record = {
      versionId: `ver_${crypto.randomUUID()}`,
      documentId: document.id,
      versionNumber: nextNumber,
      snapshot: {
        title: document.title,
        intro: document.intro,
        notes: document.notes,
        flow: [...(document.flow || [])],
        columns: [...(document.columns || [])],
        rows: (document.rows || []).map((row) => [...row]),
        layout: document.layout,
        font: document.font,
        summary: document.summary ?? null,
        updatedAt: document.updatedAt,
      },
      createdAt: new Date().toISOString(),
    }
    versionsByDoc.set(document.id, [record, ...list])
    return record
  },

  removeAllByDocument(documentId) {
    return versionsByDoc.delete(documentId)
  },
}
