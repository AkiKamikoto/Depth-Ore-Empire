const BASE_URL = import.meta.env.VITE_API_URL ?? '/api'

function getHeaders(): HeadersInit {
  const headers: HeadersInit = { 'Content-Type': 'application/json' }

  // В Telegram Mini App берём initData из window.Telegram
  if (typeof window !== 'undefined' && window.Telegram?.WebApp?.initData) {
    headers['Telegram-Init-Data'] = window.Telegram.WebApp.initData
  } else if (import.meta.env.DEV) {
    // Dev mock
    headers['X-Mock-Telegram-Id'] = '12345678'
  }

  return headers
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: getHeaders(),
    body: body !== undefined ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: 'Unknown error' }))
    throw new Error(err.error ?? `HTTP ${res.status}`)
  }

  return res.json() as Promise<T>
}

export const api = {
  post: <T>(path: string, body?: unknown) => request<T>('POST', path, body),
  get:  <T>(path: string) => request<T>('GET', path),
}
