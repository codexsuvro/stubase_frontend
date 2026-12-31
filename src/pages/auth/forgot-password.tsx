import * as React from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Suspense, lazy, useEffect, useState } from 'react'

import { AuthShell, BackToLogin } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Alert } from '@/components/auth/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { forgotPassword } from '@/features/auth/api'
import { toApiError } from '@/api/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import type { ForgotValues } from '@/features/auth/schemas'

// Lazy-load the form component (which pulls in zod, react-hook-form, schemas)
const ForgotPasswordFormInner = lazy(() =>
  import('./forgot-password-form').then(m => ({ default: m.ForgotPasswordFormInner }))
)

function ForgotPasswordForm() {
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
        title="Reset your password"
        description="Enter your institutional email and we&rsquo;ll send you a secure link to choose a new one."
        footer={<BackToLogin />}
      >
        <div className="flex flex-col items-center gap-3 text-text-3" role="status" aria-label="Loading form">
          <div className="size-8 border-2 border-brand-500/40 border-t-brand-500 rounded-full animate-spin" />
          <span className="text-[13px]">Preparing secure form…</span>
        </div>
      </AuthShell>
    )
  }

  return <ForgotPasswordFormInner />
}

export function ForgotPasswordPage() {
  const authenticated = useAuthStore((s) => s.authenticated)

  if (authenticated) return <Navigate to="/" replace />

  return <ForgotPasswordForm />
}