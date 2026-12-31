import * as React from 'react'

import { cn } from '@/lib/utils'

export interface FieldProps {
  label: string
  /** Optional helper text shown under the label (e.g. a policy hint). */
  hint?: React.ReactNode
  /** Rendered when `error` is set; otherwise `hint` shows. */
  error?: string
  htmlFor?: string
  className?: string
  children: React.ReactNode
}

/**
 * Labeled form field with accessible error wiring. Used by the auth forms.
 *
 * When `error` is set it renders the message with a deterministic id of
 * `{htmlFor}-err`, and the consumer's input should point `aria-describedby`
 * at that id. This avoids the consumer having to render its own error node.
 */
export function Field({ label, hint, error, htmlFor, className, children }: FieldProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-[12px] font-medium text-text-2">
        {label}
      </label>
      {children}
      {error ? (
        <p id={htmlFor ? `${htmlFor}-err` : undefined} className="text-[12px] text-danger" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[12px] text-text-3">{hint}</p>
      ) : null}
    </div>
  )
}
