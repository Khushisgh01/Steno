export const STORAGE_KEYS = {
  users: 'steno_mock_users_v1',
  session: 'steno_mock_session_v1',
  resetTokens: 'steno_mock_reset_tokens_v1',
  draftsPrefix: 'steno_drafts_v2:',
  legacyDraft: 'steno_draft',
}

export function isStorageAvailable(storage) {
  try {
    const key = '__steno_probe__'
    storage.setItem(key, '1')
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function readJson(storage, key, fallback = null) {
  try {
    const raw = storage.getItem(key)
    if (raw === null) return fallback
    return JSON.parse(raw)
  } catch {
    return fallback
  }
}

export function writeJson(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value))
    return { ok: true }
  } catch (error) {
    return {
      ok: false,
      error:
        error?.name === 'QuotaExceededError'
          ? 'Browser storage is full. Delete unused drafts or export your document.'
          : 'Unable to save to browser storage.',
    }
  }
}

export function removeKey(storage, key) {
  try {
    storage.removeItem(key)
    return true
  } catch {
    return false
  }
}

export function generateId(prefix = 'id') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`
  }
  const random = Math.random().toString(36).slice(2, 10)
  return `${prefix}_${Date.now().toString(36)}_${random}`
}
