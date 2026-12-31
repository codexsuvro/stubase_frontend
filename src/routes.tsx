import { type RouteObject } from 'react-router-dom'

import { AppShell } from '@/components/layout/app-shell'
import { SessionRoot, RequireAuth, PublicOnly } from '@/components/auth/require-auth'

import { LoginPage } from '@/pages/auth/login'
import { ForgotPasswordPage } from '@/pages/auth/forgot-password'
import { ResetPasswordPage } from '@/pages/auth/reset-password'
import { DashboardPage } from '@/pages/dashboard'
import { SecuritySettingsPage } from '@/pages/settings/security'
import { NotFoundPage } from '@/pages/not-found'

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
            <LoginPage />
          </PublicOnly>
        ),
      },
      {
        path: '/forgot-password',
        element: (
          <PublicOnly>
            <ForgotPasswordPage />
          </PublicOnly>
        ),
      },
      {
        path: '/reset-password',
        element: (
          <PublicOnly>
            <ResetPasswordPage />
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
          { index: true, element: <DashboardPage /> },
          { path: 'dashboard', element: <DashboardPage /> },
          { path: 'settings/security', element: <SecuritySettingsPage /> },
          // Authenticated 404: anything not matched above renders inside the
          // shell. (Unauthenticated visitors are bounced to /login by
          // RequireAuth before they can reach a 404.)
          { path: '*', element: <NotFoundPage /> },
        ],
      },
    ],
  },
]
