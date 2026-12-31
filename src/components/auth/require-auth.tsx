import * as React from 'react'
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'

import { useAuthStore } from '@/stores/auth-store'
import { Brand } from '@/components/brand'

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

  if (bootstrapping) return <AuthSplash />
  return <Outlet />
}

/**
 * Session restoration splash. Holds the tree while `bootstrap()` re-derives
 * the access token and re-verifies the user. Glass card over the same
 * aurora stage as the auth screens, so the loading state reads as part of
 * the system rather than a bare placeholder.
 */
function AuthSplash() {
  return (
    <div className="stage grid min-h-screen place-items-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex w-[300px] flex-col items-center gap-5 rounded-[22px] border border-border-soft bg-surface-0/80 px-8 py-10 shadow-[0_24px_64px_rgba(2,3,8,.6),0_0_80px_rgba(124,108,255,.10)] backdrop-blur-xl"
      >
        {/* Soft glows behind the card */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 left-1/2 size-40 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(124,108,255,.25),transparent_70%)] blur-xl"
        />

        <Brand size="lg" withTagline />

        {/* Ringed spinner */}
        <div className="relative grid size-10 place-items-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-border-soft border-t-brand-500" />
        </div>

        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-tight text-text-1">
            Restoring your session
          </p>
          <p className="mt-1 text-[11.5px] text-text-3">
            Verifying securely, one moment…
          </p>
        </div>
      </motion.div>
    </div>
  )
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
