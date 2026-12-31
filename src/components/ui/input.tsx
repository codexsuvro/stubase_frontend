import * as React from 'react'

import { cn } from '@/lib/utils'

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'h-11 w-full rounded-xl border border-border-soft bg-surface-1/60 px-3.5 text-[13.5px] text-text-1',
        'shadow-[inset_0_1px_2px_rgba(2,3,8,.4)] placeholder:text-text-3 outline-none transition-[border-color,box-shadow,background-color]',
        'focus:border-brand-500/70 focus:bg-surface-0 focus:shadow-[inset_0_1px_2px_rgba(2,3,8,.4),0_0_0_3px_rgba(124,108,255,.18)]',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

export { Input }
