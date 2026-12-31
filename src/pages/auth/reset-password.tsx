import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const LoaderCircleIcon = lazy(() => import('lucide-react').then(m => ({ default: m.LoaderCircle })))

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
import { resetSchema, type ResetValues } from '@/features/auth/schemas'

/**
 * Final step of the reset flow. `token` and `email` arrive via the emailed
 * link's query string; they are read ONCE at mount, kept only in local
 * state for the single submit call, and never written to any storage.
 * The token is single-use on the server (consumed on success / 400 on
 * expiry), so re-submitting an already-used link is impossible.
 */
function ResetPasswordForm({ token, email }: { token: string; email: string }) {
  const pushToast = useUIStore((s) => s.pushToast)

  const [done, setDone] = React.useState(false)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const form = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
    defaultValues: { new_password: '', confirm_password: '' },
    mode: 'onChange', // live checklist + live validation
  })
  const {
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = form
  const newPassword = watch('new_password')

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    try {
      await resetPassword(token, email, values.new_password)
      setDone(true)
      pushToast({ title: 'Password updated', description: 'Sign in with your new password.', variant: 'success' })
    } catch (err) {
      const apiErr = toApiError(err)
      if (apiErr.isNetwork) {
        setSubmitError('Could not reach the server. Check your connection and try again.')
      } else {
        setSubmitError(apiErr.message || 'This link can no longer be used. Request a new one.')
      }
    }
  })

  // Success state — hand the user straight to sign-in.
  if (done) {
    return (
      <AuthShell
        eyebrow="All set"
        title="Password reset"
        description="Your new password is active. Sign in to continue."
        footer={<BackToLogin />}
      >
        <Alert variant="success">
          <p>Your password has been changed.</p>
          <Button asChild className="mt-2 w-full">
            <Link to="/login">Go to sign in</Link>
          </Button>
        </Alert>
      </AuthShell>
    )
  }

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
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {submitError && <Alert variant="error">{submitError}</Alert>}

        <Field label="New password" htmlFor="reset-new" error={errors.new_password?.message}>
          <PasswordInput
            id="reset-new"
            value={newPassword}
            onChange={(v) => form.setValue('new_password', v, { shouldValidate: true })}
            checklist={<PasswordChecklist value={newPassword} id="reset-new-checklist" />}
            aria-invalid={!!errors.new_password}
            aria-describedby={errors.new_password?.message ? 'reset-new-err' : undefined}
          />
        </Field>

        <Field
          label="Confirm new password"
          htmlFor="reset-confirm"
          error={errors.confirm_password?.message}
        >
          <PasswordInput
            id="reset-confirm"
            value={form.watch('confirm_password')}
            onChange={(v) => form.setValue('confirm_password', v, { shouldValidate: true })}
            aria-invalid={!!errors.confirm_password}
            aria-describedby={errors.confirm_password?.message ? 'reset-confirm-err' : undefined}
          />
        </Field>

        <Button type="submit" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Suspense fallback={<div className="size-4 animate-spin" aria-hidden />}>
                <LoaderCircleIcon className="size-4 animate-spin" aria-hidden />
              </Suspense>
              Updating…
            </>
          ) : (
            'Update password'
          )}
        </Button>
      </form>
    </AuthShell>
  )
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