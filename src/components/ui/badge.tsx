import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const badgeVariants = cva(
  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold',
  {
    variants: {
      variant: {
        pos: 'border-[rgba(74,222,128,.3)] bg-[rgba(74,222,128,.12)] text-[#86efac]',
        warn: 'border-[rgba(251,191,36,.3)] bg-[rgba(251,191,36,.12)] text-[#fcd34d]',
        danger: 'border-[rgba(251,113,133,.3)] bg-[rgba(251,113,133,.12)] text-[#fda4af]',
        info: 'border-[rgba(56,189,248,.3)] bg-[rgba(56,189,248,.12)] text-[#7dd3fc]',
        neutral: 'border-border-soft bg-slate-400/12 text-text-2',
        brand: 'border-[rgba(109,92,255,.32)] bg-[rgba(109,92,255,.14)] text-[#c6bfff]',
      },
    },
    defaultVariants: { variant: 'neutral' },
  },
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />
}

export { Badge, badgeVariants }
