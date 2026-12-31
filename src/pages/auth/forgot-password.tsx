import * as React from 'react'
import { useForm } from 'react-hook-form'
import { Link, Navigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const LoaderCircleIcon = lazy(() => import('lucide-react').then(m => ({ default: m.LoaderCircle })))

import { AuthShell, BackToLogin } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Alert } from '@/components/auth/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { forgotPassword } from '@/features/auth/api'
import { toApiError } from '@/api/errors'
import { useAuthStore } from '@/stores/auth-store'
import { forgotSchema, type ForgotValues } from '@/features/auth/schemas'

/**
 * "Forgot password" screen. The backend always returns a neutral message
 * (anti-enumeration), so we never reveal whether the email exists. In dev
 * (no SMTP) the response carries `mock_reset_url` — we surface it as an
 * in-app link so the whole flow is testable end-to-end.
 */
function ForgotPasswordForm() {
  const [sent, setSent] = React.useState(false)
  const [mockPath, setMockPath] = React.useState<string | null>(null)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const form = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: '' },
    mode: 'onSubmit',
  })
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = form

  const onSubmit = handleSubmit(async (values) => {
    setSubmitError(null)
    try {
      const res = await forgotPassword(values.email)
      if (res.mock_reset_url) {
        // Stay inside the SPA: reuse the path+query, drop the origin.
        const u = new URL(res.mock_reset_url)
        setMockPath(u.pathname + u.search)
      }
      setSent(true)
    } catch (err) {
      const apiErr = toApiError(err)
      if (apiErr.isRateLimited) {
        const wait =
          apiErr.retryAfterSeconds != null
            ? ` Try again in ${Math.ceil(apiErr.retryAfterSeconds)}s.`
            : ''
        setSubmitError(`Too many reset requests.${wait}`.trim())
      } else if (apiErr.isNetwork) {
        setSubmitError('Could not reach the server. Check your connection and try again.')
      } else {
        setSubmitError(apiErr.message || 'Something went wrong. Please try again.')
      }
    }
  })

  // Success state — the request went through (link "sent").
  if (sent) {
    return (
      <AuthShell
        eyebrow="Check your inbox"
        title="Reset link sent"
        description="If an account exists for that address, a secure link is on its way. It expires in one hour."
        footer={<BackToLogin />}
      >
        {mockPath ? (
          <Alert variant="warning">
            <p>Development mode — no mail server configured. Open the reset link directly:</p>
            <Button asChild variant="ghost" size="sm" className="mt-2">
              <Link to={mockPath}>
                Open reset link
              </Link>
            </Button>
          </Alert>
        ) : (
          <Alert variant="success">We&rsquo;ve sent your password reset link.</Alert>
        )}
      </AuthShell>
    )
  }

  return (
    <AuthShell
      eyebrow="Account recovery"
      title="Reset your password"
      description="Enter your institutional email and we&rsquo;ll send you a secure link to choose a new one."
      footer={<BackToLogin />}
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {submitError && <Alert variant="error">{submitError}</Alert>}

        <Field label="Email" htmlFor="forgot-email" error={errors.email?.message}>
          <Input
            id="forgot-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@institution.edu"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email?.message ? 'forgot-email-err' : undefined}
            {...register('email')}
          />
        </Field>

        <Button type="submit" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Suspense fallback={<div className="size-4 animate-spin" aria-hidden />}>
                <LoaderCircleIcon className="size-4 animate-spin" aria-hidden />
              </Suspense>
              Sending…
            </>
          ) : (
            'Send reset link'
          )}
        </Button>
      </form>
    </AuthShell>
  )
}

export function ForgotPasswordPage() {
  const authenticated = useAuthStore((s) => s.authenticated)

  if (authenticated) return <Navigate to="/" replace />

  return <ForgotPasswordForm />
}