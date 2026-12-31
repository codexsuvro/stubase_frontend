import { useId } from 'react'

import { cn } from '@/lib/utils'

export type BrandSize = 'sm' | 'md' | 'lg'

/**
 * StuBase brand mark.
 *
 * A dark "glass" tile with a subtle top sheen containing a gradient
 * mortarboard emblem (violet → cyan) — the product's academic identity as
 * a crisp vector, at every size. Restrained and premium.
 */
export function BrandMark({
  size = 'md',
  className,
}: {
  size?: BrandSize
  className?: string
}) {
  const tile = {
    sm: 'size-8 rounded-[10px]',
    md: 'size-10 rounded-[12px]',
    lg: 'size-12 rounded-[14px]',
  }[size]

  const art = { sm: 'size-5', md: 'size-6', lg: 'size-7' }[size]

  // Unique gradient id per instance (multiple marks on one page).
  const gid = `bm${useId().replace(/[^a-zA-Z0-9]/g, '')}`

  return (
    <div
      aria-hidden
      className={cn(
        'relative grid place-items-center overflow-hidden',
        'bg-gradient-to-br from-[#161a38] to-[#0a0c18]',
        'ring-1 ring-inset ring-white/12 shadow-[0_8px_24px_rgba(2,3,8,.5),inset_0_1px_0_rgba(255,255,255,.08)]',
        tile,
        className,
      )}
    >
      {/* Diagonal light sheen */}
      <span className="pointer-events-none absolute -top-1/2 left-1/2 h-[200%] w-[150%] -translate-x-1/2 rotate-[16deg] bg-gradient-to-b from-white/[0.14] to-transparent blur-[2px]" />
      <svg viewBox="0 0 24 24" fill="none" className={cn('relative', art)}>
        <defs>
          <linearGradient id={gid} x1="4" y1="5" x2="20" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#c3baff" />
            <stop offset="1" stopColor="#45e6f0" />
          </linearGradient>
        </defs>
        {/* Mortarboard */}
        <g stroke={`url(#${gid})`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 4.6 3.6 9l8.4 4.4L20.4 9 12 4.6Z" />
          <path d="M6.8 11.4v3.4c0 1.7 2.4 3 5.2 3s5.2-1.3 5.2-3v-3.4" />
          <path d="M20.4 9.4v3.8" />
        </g>
        <circle cx="20.4" cy="14.2" r="1" fill={`url(#${gid})`} />
      </svg>
    </div>
  )
}

export interface BrandProps {
  size?: BrandSize
  /** Show the "Academic OS" tagline under the name. */
  withTagline?: boolean
  className?: string
}

/** The full logo lock-up: mark + wordmark (+ optional tagline). */
export function Brand({ size = 'md', withTagline = false, className }: BrandProps) {
  const word = { sm: 'text-[16px]', md: 'text-[18px]', lg: 'text-[20px]' }[size]
  return (
    <div className={cn('flex items-center gap-2.5', className)}>
      <BrandMark size={size} />
      <div className="leading-tight">
        <span className={cn('block font-semibold tracking-tight text-text-1', word)}>StuBase</span>
        {withTagline && <small className="text-[11px] font-medium text-text-3">Academic OS</small>}
      </div>
    </div>
  )
}
