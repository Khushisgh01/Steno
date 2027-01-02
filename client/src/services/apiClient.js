const TOKEN_STORAGE_KEY = 'steno_auth_token'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '/api/v1').replace(/\/$/, '')
export const SESSION_EXPIRED_EVENT = 'steno:session-expired'

let refreshPromise = null

export function getAuthToken() {
  return (
    window.localStorage.getItem(TOKEN_STORAGE_KEY) ||
    window.sessionStorage.getItem(TOKEN_STORAGE_KEY) ||
    null
  )
}

export function setAuthToken(token, remember = true) {
  clearAuthToken()
  if (!token) return
  const storage = remember ? window.localStorage : window.sessionStorage
  storage.setItem(TOKEN_STORAGE_KEY, token)
}

export function clearAuthToken() {
  window.localStorage.removeItem(TOKEN_STORAGE_KEY)
  window.sessionStorage.removeItem(TOKEN_STORAGE_KEY)
}

export function isRememberedSession() {
  return Boolean(window.localStorage.getItem(TOKEN_STORAGE_KEY))
}

export class ApiClientError extends Error {
  constructor(message, { status = 0, errors = null, requestId = null } = {}) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.errors = errors
    this.requestId = requestId
  }
}

async function refreshAccessToken() {
  if (refreshPromise) return refreshPromise

  refreshPromise = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/auth/refresh`, {
        method: 'POST',
        headers: { Accept: 'application/json' },
        credentials: 'include',
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok || !payload?.data?.token) {
        clearAuthToken()
        window.dispatchEvent(new CustomEvent(SESSION_EXPIRED_EVENT))
        return null
      }
      setAuthToken(payload.data.token, isRememberedSession())
      return payload.data.token
    } catch {
      return null
    } finally {
      refreshPromise = null
    }
  })()

  return refreshPromise
}

export async function apiRequest(path, options = {}) {
  const { method = 'GET', body, headers = {}, auth = true, _retried = false } = options
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`

  const requestHeaders = {
    Accept: 'application/json',
    ...headers,
  }

  if (body !== undefined) {
    requestHeaders['Content-Type'] = 'application/json'
  }

  if (auth) {
    const token = getAuthToken()
    if (token) {
      requestHeaders.Authorization = `Bearer ${token}`
    }
  }

  let response
  try {
    response = await fetch(url, {
      method,
      headers: requestHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      credentials: 'include',
    })
  } catch (err) {
    throw new ApiClientError('Unable to reach the Steno API server.', {
      status: 0,
      errors: [err?.message || 'Network error'],
    })
  }

  // Attempt silent refresh once on 401 for authenticated requests.
  if (response.status === 401 && auth && !_retried && !path.startsWith('/auth/refresh')) {
    const nextToken = await refreshAccessToken()
    if (nextToken) {
      return apiRequest(path, { ...options, _retried: true })
    }
  }

  const contentType = response.headers.get('content-type') || ''
  const payload = contentType.includes('application/json') ? await response.json() : null

  if (!response.ok || payload?.success === false) {
    throw new ApiClientError(
      payload?.message || `Request failed with status ${response.status}.`,
      {
        status: response.status,
        errors: payload?.errors || null,
        requestId: payload?.requestId || response.headers.get('x-request-id') || null,
      },
    )
  }

  return payload
}

export const apiClient = {
  baseUrl: API_BASE_URL,
  request: apiRequest,
  get: (path, options) => apiRequest(path, { ...options, method: 'GET' }),
  post: (path, body, options) => apiRequest(path, { ...options, method: 'POST', body }),
  patch: (path, body, options) => apiRequest(path, { ...options, method: 'PATCH', body }),
  delete: (path, options) => apiRequest(path, { ...options, method: 'DELETE' }),
  checkHealth: () => apiRequest('/health', { auth: false }),
}
