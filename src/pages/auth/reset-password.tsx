import * as React from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Suspense, lazy, useEffect, useState } from 'react'

import { AuthShell, BackToLogin } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Alert } from '@/components/auth/alert'
import { PasswordInput } from '@/components/auth/password-input'
import { PasswordChecklist } from '@/components/auth/password-checklist'
import { Button } from '@/components/ui/button'
import { resetPassword } from '@/features/auth/api'
import { toApiError } from '@/api/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import type { ResetValues } from '@/features/auth/schemas'

// Lazy-load the form component (which pulls in zod, react-hook-form, schemas)
const ResetPasswordFormInner = lazy(() =>
  import('./reset-password-form').then(m => ({ default: m.ResetPasswordFormInner }))
)

function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const [formReady, setFormReady] = useState(false)

  // Defer loading the form until after initial paint
  useEffect(() => {
    const timer = setTimeout(() => setFormReady(true), 50)
    return () => clearTimeout(timer)
  }, [])

  if (!formReady) {
    return (
      <AuthShell
        eyebrow="Account recovery"
        title="Choose a new password"
        description={
          email ? (
            <>
              Resetting the password for <b className="text-text-2">{email}</b>.
            </>
          ) : (
            'Pick a strong password to secure your account.'
          )
        }
        footer={<BackToLogin />}
      >
        <div className="flex flex-col items-center gap-3 text-text-3" role="status" aria-label="Loading form">
          <div className="size-8 border-2 border-brand-500/40 border-t-brand-500 rounded-full animate-spin" />
          <span className="text-[13px]">Preparing secure form…</span>
        </div>
      </AuthShell>
    )
  }

  return <ResetPasswordFormInner token={token} email={email} />
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const authenticated = useAuthStore((s) => s.authenticated)

  const token = searchParams.get('token') ?? ''
  const email = searchParams.get('email') ?? ''

  // Missing either param → the link is malformed or was opened without it.
  if (!token || !email) {
    return (
      <AuthShell
        eyebrow="Invalid link"
        title="This link is incomplete"
        description="The reset link is missing its details. Request a fresh one and try again."
        footer={
          <div className="flex flex-col items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link to="/forgot-password">Request a new link</Link>
            </Button>
            <BackToLogin />
          </div>
        }
      >
        <Alert variant="error">Please use the full link from the email you received.</Alert>
      </AuthShell>
    )
  }

  if (authenticated) return <Navigate to="/" replace />

  return <ResetPasswordForm token={token} email={email} />
}