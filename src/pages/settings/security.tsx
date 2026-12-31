import * as React from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const LoaderCircleIcon = lazy(() => import('lucide-react').then(m => ({ default: m.LoaderCircle })))
const KeyRoundIcon = lazy(() => import('lucide-react').then(m => ({ default: m.KeyRound })))
const LogOutIcon = lazy(() => import('lucide-react').then(m => ({ default: m.LogOut })))
const ShieldCheckIcon = lazy(() => import('lucide-react').then(m => ({ default: m.ShieldCheck })))

import { Card, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { Field } from '@/components/auth/field'
import { Alert } from '@/components/auth/alert'
import { PasswordInput } from '@/components/auth/password-input'
import { PasswordChecklist } from '@/components/auth/password-checklist'
import { Button } from '@/components/ui/button'
import { changePassword, logout } from '@/features/auth/api'
import { toApiError } from '@/api/errors'
import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import { changePasswordSchema, type ChangePasswordValues } from '@/features/auth/schemas'

/**
 * In-app password change (authenticated, all roles).
 *
 * The backend bumps `token_version` on success, revoking every issued token
 * for the user — so after a successful change we must log out and bounce to
 * sign-in (the new session is invalid by design). `changePassword()` in
 * the API module clears the in-memory vault; `logout()` also revokes the
 * old refresh token server-side (best-effort).
 */
function ChangePasswordForm({ onSuccess }: { onSuccess: () => void }) {
  const pushToast = useUIStore((s) => s.pushToast)

  const [submitError, setSubmitError] = React.useState<string | null>(null)

  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { current_password: '', new_password: '', confirm_password: '' },
    mode: 'onChange',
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
      await changePassword({
        current_password: values.current_password,
        new_password: values.new_password,
      })
      onSuccess()
    } catch (err) {
      const apiErr = toApiError(err)
      setSubmitError(
        apiErr.isUnauthorized
          ? 'Your session expired. Please sign in again.'
          : apiErr.message || 'Could not change your password. Please try again.',
      )
      pushToast({ title: 'Password change failed', variant: 'destructive' })
    }
  })

  return (
    <Card>
      <CardTitle>Change password</CardTitle>
      <CardDescription className='mt-1.5'>
        Changing your password signs out all other sessions and requires a fresh sign-in.
      </CardDescription>
      <CardContent className="mt-4">
        <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
          {submitError && <Alert variant="error">{submitError}</Alert>}

          <Field label="Current password" htmlFor="cur-pw" error={errors.current_password?.message}>
            <PasswordInput
              id="cur-pw"
              autoComplete="current-password"
              value={form.watch('current_password')}
              onChange={(v) => form.setValue('current_password', v, { shouldValidate: true })}
              aria-invalid={!!errors.current_password}
              aria-describedby={errors.current_password?.message ? 'cur-pw-err' : undefined}
            />
          </Field>

          <Field label="New password" htmlFor="new-pw" error={errors.new_password?.message}>
            <PasswordInput
              id="new-pw"
              autoComplete="new-password"
              value={newPassword}
              onChange={(v) => form.setValue('new_password', v, { shouldValidate: true })}
              checklist={<PasswordChecklist value={newPassword} id="new-pw-checklist" />}
              aria-invalid={!!errors.new_password}
              aria-describedby={errors.new_password?.message ? 'new-pw-err' : undefined}
            />
          </Field>

          <Field
            label="Confirm new password"
            htmlFor="confirm-pw"
            error={errors.confirm_password?.message}
          >
            <PasswordInput
              id="confirm-pw"
              autoComplete="new-password"
              value={form.watch('confirm_password')}
              onChange={(v) => form.setValue('confirm_password', v, { shouldValidate: true })}
              aria-invalid={!!errors.confirm_password}
              aria-describedby={errors.confirm_password?.message ? 'confirm-pw-err' : undefined}
            />
          </Field>

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Suspense fallback={<div className="size-4 animate-spin" aria-hidden />}>
                  <LoaderCircleIcon className="size-4 animate-spin" aria-hidden />
                </Suspense>
                Updating…
              </>
            ) : (
              <span className="inline-flex items-center gap-1.5">
                <Suspense fallback={<div className="size-4" aria-hidden />}>
                  <KeyRoundIcon className="size-4" aria-hidden />
                </Suspense>
                Update password
              </span>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

export function SecuritySettingsPage() {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const invalidate = useAuthStore((s) => s.invalidate)
  const pushToast = useUIStore((s) => s.pushToast)

  const onSuccess = () => {
    invalidate()
    pushToast({
      title: 'Password changed',
      description: 'Sign in again with your new password.',
      variant: 'success',
    })
    navigate('/login', { replace: true })
  }

  const onLogout = async () => {
    await logout()
    invalidate()
    navigate('/login', { replace: true })
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-4">
      <div>
        <h1 className="flex items-center gap-2 text-[20px] font-bold tracking-tight text-text-1">
          <Suspense fallback={<div className="size-5" aria-hidden />}>
            <ShieldCheckIcon className="size-5 text-brand-500" aria-hidden />
          </Suspense>
          Security
        </h1>
        <p className="mt-1 text-[13px] text-text-3">
          {user?.email
            ? `Manage the password for ${user.email}.`
            : 'Manage your account password.'}
        </p>
      </div>

      <ChangePasswordForm onSuccess={onSuccess} />

      <Card>
        <CardContent className="pt-0">
          <CardFooter className="justify-between border-t border-border-soft pt-5">
            <span className="text-[12px] text-text-3">
              <Suspense fallback={<div className="mr-1 inline size-3.5" aria-hidden />}>
                <LogOutIcon className="mr-1 inline size-3.5" aria-hidden />
              </Suspense>
              Signing out also ends this session.
            </span>
            <Button variant="ghost" size="sm" onClick={onLogout}>
              Sign out
            </Button>
          </CardFooter>
        </CardContent>
      </Card>
    </div>
  )
}
