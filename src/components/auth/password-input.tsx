import * as React from 'react'
import { Eye, EyeOff } from 'lucide-react'

import { cn } from '@/lib/utils'

export interface PasswordInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange'> {
  value: string
  onChange: (value: string) => void
  /** Show the strength/checklist passed in by the form below the input. */
  checklist?: React.ReactNode
}

/**
 * Password field with a show/hide toggle. The toggle is the ONLY interactive
 * child; it never submits the form.
 *
 * This is a CONTROLLED input: it takes `value` + `onChange(value)`, which
 * clashes with react-hook-form's native `register()` (which supplies
 * `onChange(event)` and a DOM `ref`). To wire it into RHF, pass `name` and
 * `onBlur` from your form state and drive value via `form.watch` /
 * `form.setValue` — do not spread `register(field)` onto it.
 */
export function PasswordInput({
  value,
  onChange,
  checklist,
  id,
  className,
  'aria-describedby': describedBy,
  ...rest
}: PasswordInputProps) {
  const [show, setShow] = React.useState(false)
  const described = [describedBy, checklist ? `${id}-checklist` : null].filter(Boolean).join(' ')

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <div className="relative">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-describedby={described || undefined}
          className={cn(
            'h-10 w-full rounded-xl border border-border-soft bg-surface-0 pr-11 pl-3 text-[13px] text-text-1',
            'placeholder:text-text-3 outline-none transition-colors',
            'focus:border-brand-500 focus:ring-[3px] focus:ring-brand-500/20',
            'disabled:cursor-not-allowed disabled:opacity-50',
          )}
          autoComplete={rest.autoComplete ?? 'new-password'}
          {...rest}
        />
        <button
          type="button"
          onClick={() => setShow((s) => !s)}
          aria-label={show ? 'Hide password' : 'Show password'}
          className="absolute inset-y-0 right-0 grid w-11 place-items-center text-text-3 transition-colors hover:text-text-1"
        >
          {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>
      {checklist}
    </div>
  )
}
