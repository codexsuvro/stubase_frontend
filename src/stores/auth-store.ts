import { create } from 'zustand'

import { clearTokens, clearUserSnapshot, hasSession, restoreRefreshToken } from '@/lib/session'
import { me } from '@/features/auth/api'
import { refreshAccessToken } from '@/api/client'
import type { User } from '@/types/api'

export interface AuthState {
  user: User | null
  /** True only after /auth/me has confirmed a live session. */
  authenticated: boolean
  /** True while the initial /auth/me round-trip is in flight. */
  bootstrapping: boolean
  setUser: (user: User | null, authenticated?: boolean) => void
  setBootstrapping: (bootstrapping: boolean) => void
  /** One-time session verification on app load. Idempotent + guarded. */
  bootstrap: () => void
  /** Hard client-side reset (manual logout or a refresh failure). */
  invalidate: () => void
}

/**
 * Client-side session state. The source of truth is the Flask API — this
 * store mirrors it for render speed; `authenticated` only becomes true after
 * a verified /auth/me round-trip.
 *
 * Security model: the access token lives in module memory only (XSS-safe,
 * never persisted). The refresh token is mirrored into sessionStorage
 * (tab-scoped) so a hard in-tab reload can be silently restored; closing the
 * tab ends the session. `bootstrap` re-derives the access token from the
 * persisted refresh token (if any) and re-verifies the user via /auth/me;
 * otherwise the guards send the user to /login.
 */
export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  authenticated: false,
  bootstrapping: true,

  setUser: (user, authenticated = user !== null) =>
    set({ user, authenticated: user ? authenticated : false, bootstrapping: false }),

  setBootstrapping: (bootstrapping) => set({ bootstrapping }),

  bootstrap: () => {
    // Guard against double-invocation (React StrictMode / hot reload).
    if (get().bootstrapping === false && !hasSession()) return

    if (!hasSession()) {
      // Fresh load (or invalidated): the access token did not survive the
      // reload. Try to recover the persisted refresh token so we can
      // silently re-derive a session.
      const restored = restoreRefreshToken()
      if (!restored) {
        // No persisted refresh token (fresh tab / already logged out).
        set({ user: null, authenticated: false, bootstrapping: false })
        return
      }
    }

    // A session is available (live in-memory, or just restored). /auth/me is
    // an auth path, so the client interceptor will NOT auto-renew for it —
    // explicitly rotate first, then verify the user.
    refreshAccessToken()
      .then((accessToken) =>
        accessToken
          ? me()
          : Promise.reject(new Error('No usable refresh token.')),
      )
      .then((user) => {
        set({ user, authenticated: true, bootstrapping: false })
      })
      .catch(() => {
        clearTokens()
        clearUserSnapshot()
        set({ user: null, authenticated: false, bootstrapping: false })
      })
  },

  invalidate: () => {
    clearTokens()
    clearUserSnapshot()
    set({ user: null, authenticated: false })
  },
}))
