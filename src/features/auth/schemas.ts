import { z } from 'zod'

/**
 * Zod validation for the auth forms. Mirrors the backend marshmallow
 * schemas (see backend/app/auth/schemas.py) so the client rejects bad input
 * before it ever hits the network.
 */

export const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Email is required.')
  .email('Enter a valid email address.')

/** Backend enforces min length 1 here; real credential check happens server-side. */
export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, 'Password is required.'),
})

export type LoginValues = z.infer<typeof loginSchema>

export const forgotSchema = z.object({
  email: emailField,
})

export type ForgotValues = z.infer<typeof forgotSchema>

/**
 * Password policy (identical to the backend):
 * 12–128 chars with at least one upper, one lower, one digit, one symbol.
 * Exposed as a human-readable checklist for the UI.
 */
export const passwordChecklist = [
  'At least 12 characters',
  'An uppercase letter',
  'A lowercase letter',
  'A number',
  'A special character',
] as const

export function strongPasswordMessage() {
  return 'Use at least 12 characters with an uppercase, lowercase, number and symbol.'
}

const passwordString = () =>
  z
    .string()
    .min(12, 'Password must be at least 12 characters.')
    .max(128, 'Password must be at most 128 characters.')
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).+$/,
      strongPasswordMessage(),
    )

/**
 * Reset form: collect the NEW password + a confirmation. The `token` and
 * `email` are NOT form fields — they arrive via the URL (token from the
 * emailed link, email read alongside) and are never persisted.
 */
export const resetSchema = z
  .object({
    new_password: passwordString(),
    confirm_password: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  })

export type ResetValues = z.infer<typeof resetSchema>

/** In-app change password: requires the current password too. */
export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, 'Current password is required.'),
    new_password: passwordString(),
    confirm_password: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((d) => d.new_password === d.confirm_password, {
    message: 'Passwords do not match.',
    path: ['confirm_password'],
  })
  .refine(
    (d) => d.new_password !== d.current_password,
    {
      message: 'New password must be different from the current one.',
      path: ['new_password'],
    },
  )

export type ChangePasswordValues = z.infer<typeof changePasswordSchema>
