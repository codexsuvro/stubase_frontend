import * as React from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'

import { useAuthStore } from '@/stores/auth-store'

// Lazy-load AuthSplash to avoid pulling framer-motion into public routes
const AuthSplash = lazy(() => import('./auth-splash').then(m => ({ default: m.AuthSplash })))

/**
 * Root session gate.
 *
 * Runs the one-time `bootstrap()` (in-memory session → /auth/me verify) and
 * holds the tree at a splash until that round-trip settles, so guards never
 * render against a half-known auth state. Also owns the global
 * `stubase:unauthenticated` listener (fired by the axios client when a
 * refresh fails) → hard invalidate + redirect to /login.
 */
export function SessionRoot() {
  const bootstrapping = useAuthStore((s) => s.bootstrapping)
  const invalidate = useAuthStore((s) => s.invalidate)
  const navigate = useNavigate()

  React.useEffect(() => {
    useAuthStore.getState().bootstrap()

    const onUnauthenticated = () => {
      invalidate()
      navigate('/login', { replace: true })
    }
    window.addEventListener('stubase:unauthenticated', onUnauthenticated)
    return () => window.removeEventListener('stubase:unauthenticated', onUnauthenticated)
  }, [invalidate, navigate])

  if (bootstrapping) return <Suspense fallback={<div className="stage grid min-h-screen place-items-center px-4 py-10"><div className="flex flex-col items-center gap-3 text-text-3"><div className="size-8 border-2 border-brand-500/40 border-t-brand-500 rounded-full animate-spin" /><span className="text-[13px]">Loading…</span></div></div>}><AuthSplash /></Suspense>
  return <Outlet />
}

/**
 * Authenticated-only guard. While the session is unconfirmed, users are
 * sent to /login (preserving the intended destination in location.state so
 * they can be bounced back after signing in).
 */
export function RequireAuth({ children }: { children: React.ReactNode }) {
  const authenticated = useAuthStore((s) => s.authenticated)
  const location = useLocation()

  if (!authenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />
  }
  return <>{children}</>
}

/**
 * Public-only guard. An authenticated visitor hitting /login (or any of
 * the recovery screens) is sent straight into the app.
 */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const authenticated = useAuthStore((s) => s.authenticated)
  if (authenticated) return <Navigate to="/" replace />
  return <>{children}</>
}
