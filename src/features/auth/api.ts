import axios from 'axios'

import { apiGet, apiPost } from '@/api/client'
import { env } from '@/lib/env'
import { cacheUserSnapshot, clearTokens, clearUserSnapshot, getRefreshToken, setTokens } from '@/lib/session'
import type { LoginResponse, RefreshResponse, User } from '@/types/api'

/**
 * Auth API module — the only feature that mutates the token vault.
 * Pages call these; nothing else touches session primitives directly.
 */
export async function login(email: string, password: string): Promise<LoginResponse> {
  const data = await apiPost<LoginResponse>('/auth/login', { email, password })
  setTokens(data.tokens.access_token, data.tokens.refresh_token)
  cacheUserSnapshot(data.user)
  return data
}

export async function me(): Promise<User> {
  return apiGet<User>('/auth/me')
}

/** Best-effort logout: revokes both tokens server-side, then clears the vault. */
export async function logout(): Promise<void> {
  const refreshToken = getRefreshToken()
  clearTokens()
  clearUserSnapshot()
  if (!refreshToken) return
  try {
    await axios.post(
      `${env.API_BASE_URL}/auth/logout`,
      { refresh_token: refreshToken },
      { headers: { 'Content-Type': 'application/json' }, timeout: 10_000 },
    )
  } catch {
    /* already evicted client-side; server-side revoke is best-effort */
  }
}

export type { RefreshResponse }
