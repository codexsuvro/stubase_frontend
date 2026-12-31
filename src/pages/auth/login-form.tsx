import * as React from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const LoaderCircleIcon = React.lazy(() => import('lucide-react').then(m => ({ default: m.LoaderCircle })))

import { AuthShell, BackToLogin } from '@/components/auth/auth-shell'
import { Field } from '@/components/auth/field'
import { Alert } from '@/components/auth/alert'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Link } from 'react-router-dom'
import { login } from '@/features/auth/api'
import { toApiError } from '@/api/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import { loginSchema, type LoginValues } from '@/features/auth/schemas'

function IconFallback() {
  return <div className="size-4 animate-spin" aria-hidden />
}

export function LoginFormInner() {
  const navigate = useNavigate()
  const setUser = useAuthStore((s) => s.setUser)
  const pushToast = useUIStore((s) => s.pushToast)
  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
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
      const res = await login(values.email, values.password)
      setUser(res.user)
      navigate('/', { replace: true })
    } catch (err) {
      const apiErr = toApiError(err)
      if (apiErr.isRateLimited) {
        const wait =
          apiErr.retryAfterSeconds != null ? ` Try again in ${Math.ceil(apiErr.retryAfterSeconds)}s.` : ''
        setSubmitError(`Too many attempts. ${wait}`.trim())
      } else if (apiErr.isNetwork) {
        setSubmitError('Could not reach the server. Check your connection and try again.')
      } else if (apiErr.isUnauthorized) {
        setSubmitError(apiErr.message || 'Invalid email or password.')
      } else {
        setSubmitError(apiErr.message || 'Sign in failed. Please try again.')
      }
      pushToast({ title: 'Sign-in failed', variant: 'destructive' })
    }
  })

  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to StuBase"
      description="Enter your institutional credentials to continue."
      footer={
        <p className="text-center text-[11.5px] text-text-3">
          No self-service sign-up — access is provisioned by your administrator.
        </p>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {submitError && <Alert variant="error">{submitError}</Alert>}

        <Field label="Email" htmlFor="login-email" error={errors.email?.message}>
          <Input
            id="login-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="you@institution.edu"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email?.message ? 'login-email-err' : undefined}
            {...register('email')}
          />
        </Field>

        <Field label="Password" htmlFor="login-password" error={errors.password?.message}>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            placeholder="••••••••"
            aria-invalid={!!errors.password}
            aria-describedby={errors.password?.message ? 'login-password-err' : undefined}
            {...register('password')}
          />
        </Field>

        <Button type="submit" className="mt-1 w-full" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <React.Suspense fallback={<IconFallback />}>
                <LoaderCircleIcon className="size-4 animate-spin" aria-hidden />
              </React.Suspense>
              Signing in…
            </>
          ) : (
            'Sign in'
          )}
        </Button>

        {/* Forgot password link — above the footer divider */}
        <p className="text-center">
          <Link
            to="/forgot-password"
            className="text-[12.5px] font-medium text-brand-500 hover:text-brand-400 transition-colors"
          >
            Forgot your password?
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}