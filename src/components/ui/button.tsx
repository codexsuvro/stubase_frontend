import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { Slot } from '@/components/ui/slot'

const buttonVariants = cva(
  // Base matches design.css .btn
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-xl text-[13px] font-semibold transition-[transform,filter] active:translate-y-px disabled:pointer-events-none disabled:opacity-50 outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50',
  {
    variants: {
      variant: {
        default:
          'text-white bg-gradient-to-br from-brand-500 via-[#9d8bff] to-accent-cyan shadow-[0_8px_24px_rgba(124,108,255,.35),inset_0_1px_0_rgba(255,255,255,.25)] hover:brightness-110',
        ghost: 'bg-surface-1 text-text-1 border border-border-strong hover:bg-slate-400/10',
        danger: 'bg-[rgba(251,113,133,.14)] text-[#ffd7de] border border-[rgba(251,113,133,.4)]',
        outline: 'bg-transparent text-text-1 border border-border-strong',
      },
      size: {
        default: 'h-10 px-4',
        sm: 'h-8 px-3 text-[12px] rounded-lg',
        lg: 'h-11 px-5 text-sm',
        icon: 'h-10 w-10',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const classes = buttonVariants({ variant, size, className })
    if (asChild && React.isValidElement(props.children)) {
      return (
        <Slot className={classes} ref={ref as React.ForwardedRef<HTMLElement>} {...props}>
          {props.children}
        </Slot>
      )
    }
    return <button ref={ref} className={classes} {...props} />
  },
)
Button.displayName = 'Button'

export { Button, buttonVariants }
