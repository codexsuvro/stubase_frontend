import axios from 'axios'

import { apiGet, apiPost } from '@/api/client'
import { env } from '@/lib/env'
import {
  cacheUserSnapshot,
  clearTokens,
  clearUserSnapshot,
  getAccessToken,
  getRefreshToken,
  setTokens,
} from '@/lib/session'
import type {
  ChangePasswordPayload,
  ChangePasswordResponse,
  ForgotPasswordResponse,
  LoginResponse,
  RefreshResponse,
  ResetPasswordResponse,
  User,
} from '@/types/api'

/**
 * Auth API module — the only feature that mutates the token vault.
 * Pages call these; nothing else touches session primitives directly.
 */

/**
 * Authenticate. Stores tokens ONLY in memory (XSS-safe — never localStorage).
 * Caches a non-sensitive snapshot so the shell can label itself after a
 * refresh; the full profile is re-verified by /auth/me at bootstrap.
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

/**
 * Best-effort logout: clears the in-memory vault immediately (the client
 * side of the security model) and then attempts a server-side revoke of
 * both tokens. A failed revoke is swallowed — the user is already
 * logged out locally, and the refresh token is short-lived anyway.
 *
 * The endpoint's @jwt_required() needs the ACCESS token as a Bearer
 * header, so it must be captured BEFORE clearTokens() wipes the vault
 * and attached explicitly to the bare axios call.
 */
export async function logout(): Promise<void> {
  const accessToken = getAccessToken()
  const refreshToken = getRefreshToken()
  clearTokens()
  clearUserSnapshot()
  // Without a live access token the server-side revoke cannot
  // authenticate; the client is already evicted, so just stop.
  if (!accessToken || !refreshToken) return
  try {
    await axios.post(
      `${env.API_BASE_URL}/auth/logout`,
      { refresh_token: refreshToken },
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        timeout: 10_000,
      },
    )
  } catch {
    /* already evicted client-side; server-side revoke is best-effort */
  }
}

/**
 * Start a password reset. Returns a neutral message whether or not the
 * email exists (anti-enumeration); `mock_reset_url` is present only in dev
 * (no SMTP configured) and lets the SPA hand the user a direct link.
 */
export async function forgotPassword(email: string): Promise<ForgotPasswordResponse> {
  return apiPost<ForgotPasswordResponse>('/auth/forgot-password', { email })
}

/**
 * Complete a reset with the emailed token. The token + email are read from
 * the URL by the caller and NEVER persisted. Bumps the user's
 * `token_version` server-side, which revokes every previously issued
 * access/refresh token for that user.
 */
export async function resetPassword(
  token: string,
  email: string,
  newPassword: string,
): Promise<ResetPasswordResponse> {
  return apiPost<ResetPasswordResponse>('/auth/reset-password', {
    token,
    email,
    new_password: newPassword,
  })
}

/**
 * Change the current user's password (authenticated). Server-side this
 * bumps `token_version` too, so ALL of the user's tokens are revoked —
 * the caller must log out after this succeeds.
 */
export async function changePassword(
  payload: ChangePasswordPayload,
): Promise<ChangePasswordResponse> {
  const data = await apiPost<ChangePasswordResponse>('/auth/change-password', payload)
  // Self-lockout by design: revocation just happened, so the in-memory
  // session is dead. Clear it now so the guards redirect to /login.
  clearTokens()
  clearUserSnapshot()
  return data
}

export type { RefreshResponse }
