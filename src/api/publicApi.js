// Client de l'API publique du backend (gethouse) : aucun jeton, utilisée par le site vitrine.
const BASE = import.meta.env.VITE_API_URL || ''

export class PublicApiError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

async function call(method, path, body, params) {
  const qs = params ? `?${new URLSearchParams(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''))}` : ''
  let res
  try {
    res = await fetch(`${BASE}/api/public${path}${qs}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new PublicApiError('Service momentanément indisponible. Réessayez ou contactez-nous par WhatsApp.', 0)
  }
  const json = await res.json().catch(() => ({}))
  if (!res.ok || json.success === false) throw new PublicApiError(json.message || `Erreur ${res.status}`, res.status)
  return json
}

export const publicApi = {
  company: () => call('GET', '/company').then((j) => j.data),
  accommodations: () => call('GET', '/accommodations', null, { per_page: 200 }).then((j) => j.data),
  availability: (id, days = 180) => call('GET', `/accommodations/${id}/availability`, null, { days }).then((j) => j.data),
  contact: (body) => call('POST', '/contact', body),
  search: (params) => call('GET', '/search', null, params).then((j) => j.data),
  quote: (body) => call('POST', '/quote', body).then((j) => j.data),
  book: (body) => call('POST', '/reservations', body),
  lookup: (body) => call('POST', '/reservations/lookup', body).then((j) => j.data),
  modify: (body) => call('POST', '/reservations/modify', body),
  cancel: (body) => call('POST', '/reservations/cancel', body),
}

export const mediaUrl = (path) => (path && path.startsWith('/') ? `${BASE}${path}` : path)
