export const API = import.meta.env.VITE_API_URL || 'http://localhost:4000'

export function getToken() {
  try { return localStorage.getItem('token') || '' } catch { return '' }
}
export function setToken(t) {
  try {
    if (t) localStorage.setItem('token', t)
    else localStorage.removeItem('token')
  } catch {}
}

export async function api(path, opts = {}) {
  const token = getToken()
  const headers = {
    'Content-Type': 'application/json',
    ...(opts.headers || {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  }
  const res = await fetch(`${API}${path}`, { ...opts, headers })
  const txt = await res.text()
  let data
  try { data = txt ? JSON.parse(txt) : null } catch { data = txt }
  if (!res.ok) {
    const msg = (data && (data.error || data.message)) || `HTTP ${res.status}`
    throw new Error(msg)
  }
  return data
}
