import type { AuthTokens, User } from '@/types/api'

/**
 * Token vault — split-storage security model:
 * - Access token: module memory ONLY (never persisted). A reload re-derives
 *   it via the refresh endpoint; XSS cannot read what isn't stored.
 * - Refresh token: in-memory + sessionStorage (tab-scoped). Survives a hard
 *   in-tab reload for silent re-login; wiped when the tab closes.
 */
let accessToken: string | null = null
let refreshToken: string | null = null
let authValid = true

const REFRESH_PERSIST_KEY = 'stubase:refresh-token'

function persistRefresh(refresh: string | null): void {
  try {
    if (refresh) sessionStorage.setItem(REFRESH_PERSIST_KEY, refresh)
    else sessionStorage.removeItem(REFRESH_PERSIST_KEY)
  } catch {
    /* storage unavailable — non-fatal, in-memory-only mode degrades fine */
  }
}

export function setTokens(access: string, refresh: string): void {
  accessToken = access
  refreshToken = refresh
  authValid = true
  persistRefresh(refresh)
}

export function getAccessToken(): string | null {
  return accessToken
}

export function getRefreshToken(): string | null {
  return refreshToken
}

export function hasSession(): boolean {
  return accessToken !== null && authValid
}

/**
 * Post-reload hydration: copy the persisted refresh token back into module
 * memory so the api client's refresh path works. Returns null when the tab
 * has no persisted refresh token (never logged in, or already logged out).
 */
export function restoreRefreshToken(): string | null {
  let persisted: string | null = null
  try {
    persisted = sessionStorage.getItem(REFRESH_PERSIST_KEY)
  } catch {
    return null
  }
  if (!persisted) return null
  refreshToken = persisted
  return persisted
}

export function markAuthInvalid(): void {
  authValid = false
}

export function clearTokens(): void {
  accessToken = null
  refreshToken = null
  authValid = false
  persistRefresh(null)
}

/**
 * Non-sensitive user snapshot cache (id/username/role only — used to label
 * the shell after a refresh; full profile is re-fetched via /auth/me).
 */
const SNAPSHOT_KEY = 'stubase:user-snapshot'

export function cacheUserSnapshot(user: Pick<User, 'id' | 'username' | 'role'>): void {
  try {
    sessionStorage.setItem(SNAPSHOT_KEY, JSON.stringify(user))
  } catch {
    /* storage unavailable — non-fatal */
  }
}

export function readUserSnapshot(): Pick<User, 'id' | 'username' | 'role'> | null {
  try {
    const raw = sessionStorage.getItem(SNAPSHOT_KEY)
    return raw ? (JSON.parse(raw) as Pick<User, 'id' | 'username' | 'role'>) : null
  } catch {
    return null
  }
}

export function clearUserSnapshot(): void {
  try {
    sessionStorage.removeItem(SNAPSHOT_KEY)
  } catch {
    /* ignore */
  }
}

export type { AuthTokens }
