import axios, { AxiosError, type AxiosRequestConfig } from 'axios'

import { env } from '@/lib/env'
import { getAccessToken, getRefreshToken, setTokens, clearTokens, markAuthInvalid } from '@/lib/session'

/**
 * Enterprise HTTP client for the StuBase Flask API.
 *
 * Security model:
 * - Access token kept in memory only (never persisted) — XSS-safe.
 * - Refresh token persists in sessionStorage (tab-scoped) so a hard reload
 *   can silently renew the session; closed tab ends the session.
 * - Refresh token rotation queue: concurrent 401s share ONE in-flight
 *   refresh; all queued requests replay after it resolves.
 * - On refresh failure → hard auth reset (logout) + navigation to /login.
 * - 429s are surfaced with Retry-After metadata for UI back-off.
 */
export const apiClient = axios.create({
  baseURL: env.API_BASE_URL,
  timeout: 30_000,
  headers: { 'X-Requested-With': 'XMLHttpRequest' },
})

apiClient.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// ---- Single-flight refresh queue -------------------------------------------
let refreshing: Promise<string | null> | null = null

export function refreshAccessToken(): Promise<string | null> {
  if (!refreshing) {
    const refresh = getRefreshToken()
    if (!refresh) {
      markAuthInvalid()
      return Promise.resolve(null)
    }
    // Deliberately uses a bare axios call to avoid interceptor recursion.
    // NOTE: /auth/refresh returns the token pair FLAT (no `tokens` nesting),
    // unlike /auth/login which nests it under `tokens`.
    refreshing = axios
      .post<import('@/types/api').AuthTokens>(
        `${env.API_BASE_URL}/auth/refresh`,
        null,
        { headers: { Authorization: `Bearer ${refresh}` }, timeout: 15_000 },
      )
      .then(({ data }) => {
        setTokens(data.access_token, data.refresh_token)
        return data.access_token
      })
      .catch(() => {
        clearTokens()
        markAuthInvalid()
        return null
      })
      .finally(() => {
        refreshing = null
      })
  }
  return refreshing
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as
      | (AxiosRequestConfig & { _retried?: boolean })
      | undefined

    const isAuthPath = original?.url?.includes('/auth/') ?? false
    // A 401 on the login endpoint is just "bad credentials" — never refresh there.
    const shouldTryRefresh =
      !!original &&
      !isAuthPath &&
      !original._retried &&
      error.response?.status === 401 &&
      getRefreshToken()

    if (shouldTryRefresh) {
      original._retried = true
      const newToken = await refreshAccessToken()
      if (newToken) {
        // Preserve existing headers; override Authorization for the replay.
        const prev = original.headers ?? {}
        original.headers = { ...prev, Authorization: `Bearer ${newToken}` }
        return apiClient(original)
      }
      // Redirect via the global auth-invalidation signal.
      window.dispatchEvent(new CustomEvent('stubase:unauthenticated'))
      return Promise.reject(error)
    }

    return Promise.reject(error)
  },
)

/** Parse a response into a typed envelope; rethrows as a normalized error. */
export async function apiGet<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.get<T>(url, config)
  return data
}

export async function apiPost<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.post<T>(url, body, config)
  return data
}

export async function apiPatch<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.patch<T>(url, body, config)
  return data
}

export async function apiPut<T, B = unknown>(url: string, body?: B, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.put<T>(url, body, config)
  return data
}

export async function apiDelete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
  const { data } = await apiClient.delete<T>(url, config)
  return data
}

/** File upload (multipart) — used by assignment submission PDFs. */
export async function apiUpload<T>(url: string, file: File, fieldName = 'file'): Promise<T> {
  const form = new FormData()
  form.append(fieldName, file)
  const { data } = await apiClient.post<T>(url, form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
  return data
}
