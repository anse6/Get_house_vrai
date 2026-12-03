import { T } from '../i18n'
// Client HTTP du back-office : jetons JWT, rafraîchissement automatique, erreurs lisibles.
const BASE = import.meta.env.VITE_API_URL || ''
const KEY = 'gh-session'

let session = null
let refreshing = null
const listeners = new Set()

const storage = () => {
  try {
    return localStorage.getItem(KEY) ? localStorage : sessionStorage
  } catch {
    return null
  }
}

export function loadSession() {
  try {
    const raw = localStorage.getItem(KEY) || sessionStorage.getItem(KEY)
    session = raw ? JSON.parse(raw) : null
  } catch {
    session = null
  }
  return session
}

export function saveSession(next, remember) {
  session = next
  try {
    localStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY)
    if (next) (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(next))
  } catch {
    /* stockage indisponible */
  }
}

function updateSession(patch) {
  session = { ...session, ...patch }
  try {
    storage()?.setItem(KEY, JSON.stringify(session))
  } catch {
    /* ignore */
  }
}

export const getSession = () => session
export const onSessionExpired = (fn) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export class ApiError extends Error {
  constructor(message, status, errors, data) {
    super(message)
    this.status = status
    this.errors = errors
    this.data = data
  }
}

async function refreshToken() {
  if (!session?.refresh_token) return false
  refreshing ||= fetch(`${BASE}/api/auth/refresh`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${session.refresh_token}` },
  })
    .then(async (r) => {
      if (!r.ok) return false
      const json = await r.json()
      updateSession({ access_token: json.data.access_token })
      return true
    })
    .catch(() => false)
    .finally(() => {
      setTimeout(() => (refreshing = null), 0)
    })
  return refreshing
}

const qs = (params) => {
  if (!params) return ''
  const p = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') p.append(k, v)
  })
  const s = p.toString()
  return s ? `?${s}` : ''
}

async function request(method, path, { params, body, raw, retry = true } = {}) {
  const headers = {}
  if (session?.access_token) headers.Authorization = `Bearer ${session.access_token}`
  let payload = body
  if (body && !(body instanceof FormData)) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }
  let res
  try {
    res = await fetch(`${BASE}/api${path}${qs(params)}`, { method, headers, body: payload })
  } catch {
    throw new ApiError(T('Serveur injoignable. Vérifiez votre connexion ou que l’API est démarrée.'), 0)
  }

  if (res.status === 401 && retry && session?.refresh_token && !path.startsWith('/auth/login')) {
    if (await refreshToken()) return request(method, path, { params, body, raw, retry: false })
    listeners.forEach((fn) => fn())
    throw new ApiError(T('Session expirée, veuillez vous reconnecter'), 401)
  }

  if (raw) {
    if (!res.ok) {
      const j = await res.json().catch(() => ({}))
      throw new ApiError(T(j.message || 'Erreur lors du téléchargement'), res.status)
    }
    return res
  }

  const json = await res.json().catch(() => ({}))
  if (!res.ok || json.success === false) {
    throw new ApiError(json.message ? T(json.message) : T('Erreur {0}', [res.status]), res.status, json.errors, json)
  }
  if (json.message) json.message = T(json.message)
  return json
}

export const api = {
  get: (path, params) => request('GET', path, { params }).then((j) => j.data),
  list: (path, params) => request('GET', path, { params }), // renvoie { data, pagination, ... }
  post: (path, body) => request('POST', path, { body }),
  put: (path, body) => request('PUT', path, { body }),
  patch: (path, body) => request('PATCH', path, { body }),
  del: (path) => request('DELETE', path),
  upload: (path, files, field = 'file') => {
    const fd = new FormData()
    ;[].concat(files).forEach((f) => fd.append(field, f))
    return request('POST', path, { body: fd })
  },
  // Télécharge (ou ouvre) un fichier protégé : PDF, CSV
  file: async (path, params, { filename, open = false } = {}) => {
    const res = await request('GET', path, { params, raw: true })
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    if (open) {
      window.open(url, '_blank', 'noopener')
    } else {
      const a = document.createElement('a')
      const cd = res.headers.get('Content-Disposition') || ''
      a.href = url
      a.download = filename || cd.match(/filename="?([^";]+)"?/)?.[1] || 'export'
      document.body.appendChild(a)
      a.click()
      a.remove()
    }
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  },
}

export const fileUrl = (path) => (path ? `${BASE}${path}` : null)
