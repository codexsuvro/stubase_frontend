import type { AuthTokens, User } from '@/types/api'

/**
 * In-memory token vault.
 *
 * Deliberate choice: tokens live ONLY in module memory — never in
 * localStorage/sessionStorage — to neutralize persistent XSS exfiltration.
 * Cost: a full page reload requires re-login; the auth store hydrates a
 * cached user snapshot (non-sensitive) from sessionStorage so shells can
 * render while the user re-authenticates.
 */
let accessToken: string | null = null
let refreshToken: string | null = null
let authValid = true

export function setTokens(access: string, refresh: string): void {
  accessToken = access
  refreshToken = refresh
  authValid = true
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

export function markAuthInvalid(): void {
  authValid = false
}

export function clearTokens(): void {
  accessToken = null
  refreshToken = null
  authValid = false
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
