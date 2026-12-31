import { create } from 'zustand'

import type { User } from '@/types/api'

export interface AuthState {
  user: User | null
  /** True once /auth/me has confirmed a live session after reload. */
  authenticated: boolean
  bootstrapping: boolean
  setUser: (user: User | null, authenticated?: boolean) => void
  setBootstrapping: (bootstrapping: boolean) => void
}

/**
 * Client-side session state. The source of truth is the Flask API —
 * this store mirrors it for render speed; `authenticated` only becomes
 * true after a verified /auth/me round-trip.
 */
export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  authenticated: false,
  bootstrapping: true,
  setUser: (user, authenticated = user !== null) =>
    set({ user, authenticated: user ? authenticated : false }),
  setBootstrapping: (bootstrapping) => set({ bootstrapping }),
}))
