import { type RouteObject } from 'react-router-dom'
import { Suspense, lazy } from 'react'

import { AppShell } from '@/components/layout/app-shell'
import { SessionRoot, RequireAuth, PublicOnly } from '@/components/auth/require-auth'

// Route-level code splitting — lazy load each page
const LoginPage = lazy(() => import('@/pages/auth/login').then(m => ({ default: m.LoginPage })))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/forgot-password').then(m => ({ default: m.ForgotPasswordPage })))
const ResetPasswordPage = lazy(() => import('@/pages/auth/reset-password').then(m => ({ default: m.ResetPasswordPage })))
const DashboardPage = lazy(() => import('@/pages/dashboard').then(m => ({ default: m.DashboardPage })))
const SecuritySettingsPage = lazy(() => import('@/pages/settings/security').then(m => ({ default: m.SecuritySettingsPage })))
const NotFoundPage = lazy(() => import('@/pages/not-found').then(m => ({ default: m.NotFoundPage })))

function PageFallback() {
  return (
    <div className="flex h-screen w-full items-center justify-center" role="status" aria-label="Loading page">
      <div className="flex flex-col items-center gap-3 text-text-3">
        <div className="size-8 border-2 border-brand-500/40 border-t-brand-500 rounded-full animate-spin" />
        <span className="text-[13px]">Loading…</span>
      </div>
    </div>
  )
}

/**
 * Route tree.
 *
 * - `SessionRoot` (top) performs the one-time session bootstrap and owns the
 *   global `stubase:unauthenticated` listener; it holds the tree at a splash
 *   until the in-memory session is verified.
 * - Public screens (`/login`, recovery) render without a session; an already
 *   authenticated visitor is bounced into the app via `PublicOnly`.
 * - Everything inside the authenticated shell is gated by `RequireAuth`;
 *   all three personas land on the shared `DashboardPage`, with the role
 *   flagged in the topbar badge + dashboard.
 */
export const routes: RouteObject[] = [
  {
    element: <SessionRoot />,
    children: [
      // ---- Public (auth-agnostic) ----------------------------------------
      {
        path: '/login',
        element: (
          <PublicOnly>
            <Suspense fallback={<PageFallback />}>
              <LoginPage />
            </Suspense>
          </PublicOnly>
        ),
      },
      {
        path: '/forgot-password',
        element: (
          <PublicOnly>
            <Suspense fallback={<PageFallback />}>
              <ForgotPasswordPage />
            </Suspense>
          </PublicOnly>
        ),
      },
      {
        path: '/reset-password',
        element: (
          <PublicOnly>
            <Suspense fallback={<PageFallback />}>
              <ResetPasswordPage />
            </Suspense>
          </PublicOnly>
        ),
      },

      // ---- Authenticated application -------------------------------------
      {
        element: (
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        ),
        children: [
          { index: true, element: <Suspense fallback={<PageFallback />}><DashboardPage /></Suspense> },
          { path: 'dashboard', element: <Suspense fallback={<PageFallback />}><DashboardPage /></Suspense> },
          { path: 'settings/security', element: <Suspense fallback={<PageFallback />}><SecuritySettingsPage /></Suspense> },
          // Authenticated 404: anything not matched above renders inside the
          // shell. (Unauthenticated visitors are bounced to /login by
          // RequireAuth before they can reach a 404.)
          { path: '*', element: <Suspense fallback={<PageFallback />}><NotFoundPage /></Suspense> },
        ],
      },
    ],
  },
]
