import * as React from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Suspense, lazy, useEffect, useState } from 'react'

import { AuthShell } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Alert } from '@/components/auth/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { login } from '@/features/auth/api'
import { toApiError } from '@/api/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import type { LoginValues } from '@/features/auth/schemas'

// Lazy-load heavy dependencies only when form is actually rendered
const LoginFormInner = lazy(() =>
  import('./login-form').then(m => ({ default: m.LoginFormInner }))
)

function LoginForm() {
  const [formReady, setFormReady] = useState(false)

  // Defer loading the form (which pulls in zod, react-hook-form, schemas)
  // until after initial paint - avoids blocking LCP
  useEffect(() => {
    // Use a short timeout instead of requestIdleCallback for more predictable timing
    const timer = setTimeout(() => setFormReady(true), 50)
    return () => clearTimeout(timer)
  }, [])

  if (!formReady) {
    return (
      <AuthShell
        eyebrow="Welcome back"
        title="Sign in to StuBase"
        description="Enter your institutional credentials to continue."
        footer={
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-[11.5px] text-text-3">Loading sign-in form…</p>
          </div>
        }
      >
        <div className="flex flex-col items-center gap-3 text-text-3" role="status" aria-label="Loading form">
          <div className="size-8 border-2 border-brand-500/40 border-t-brand-500 rounded-full animate-spin" />
          <span className="text-[13px]">Preparing secure form…</span>
        </div>
      </AuthShell>
    )
  }

  return <LoginFormInner />
}

export function LoginPage() {
  const authenticated = useAuthStore((s) => s.authenticated)

  // Already signed in → don't show the form; send them into the app.
  if (authenticated) return <Navigate to="/" replace />

  return <LoginForm />
}