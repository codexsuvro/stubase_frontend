import * as React from 'react'
import { AlertCircle, AlertTriangle, CheckCircle2, Info } from 'lucide-react'

import { cn } from '@/lib/utils'

type AlertVariant = 'info' | 'success' | 'warning' | 'error'

const ICONS: Record<AlertVariant, React.ComponentType<{ className?: string }>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
}

const STYLES: Record<AlertVariant, string> = {
  info: 'border-[rgba(56,189,248,.32)] bg-[rgba(56,189,248,.08)] text-[#7dd3fc]',
  success: 'border-[rgba(74,222,128,.3)] bg-[rgba(74,222,128,.09)] text-[#86efac]',
  warning: 'border-[rgba(251,191,36,.32)] bg-[rgba(251,191,36,.09)] text-[#fcd34d]',
  error: 'border-[rgba(251,113,133,.36)] bg-[rgba(251,113,133,.1)] text-[#fda4af]',
}

export interface AlertProps {
  variant?: AlertVariant
  children: React.ReactNode
  className?: string
}

/** Inline, role-correct banner for form-level (non-field) messages. */
export function Alert({ variant = 'info', children, className }: AlertProps) {
  const Icon = ICONS[variant]
  return (
    <div
      role={variant === 'error' || variant === 'warning' ? 'alert' : 'status'}
      className={cn(
        'flex items-start gap-2.5 rounded-xl border p-3 text-[12.5px] leading-relaxed',
        STYLES[variant],
        className,
      )}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="min-w-0 flex-1 text-current opacity-90">{children}</div>
    </div>
  )
}
