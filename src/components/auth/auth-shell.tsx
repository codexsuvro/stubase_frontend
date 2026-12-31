import * as React from 'react'
import { Suspense, lazy } from 'react'
import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'
import { Brand } from '@/components/brand'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const ShieldCheckIcon = lazy(() => import('lucide-react').then(m => ({ default: m.ShieldCheck })))
const BookOpenIcon = lazy(() => import('lucide-react').then(m => ({ default: m.BookOpen })))
const UsersIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Users })))

export interface AuthShellProps {
  /** Small eyebrow text above the title (e.g. "Welcome back"). */
  eyebrow?: string
  title: string
  description?: React.ReactNode
  /** Optional slot rendered between description and the form (e.g. an alert). */
  children: React.ReactNode
  /** Footer slot rendered below the card (e.g. "Need to reset?" links). */
  footer?: React.ReactNode
  className?: string
}

/**
 * Shared layout for the public auth screens (login / forgot / reset).
 *
 * Responsive model:
 * - Mobile (default): single centered column, brand mark above the card,
 *   "back to sign in" affordance in the footer.
 * - lg and up: split layout — a branded hero pane (gradient statement,
 *   audience chips, proof points) on the left, a glass form card on the
 *   right, over a refined aurora stage.
 *
 * Animations: pure CSS (no framer-motion dependency on auth pages).
 * Uses --animate-delay custom property for stagger effect.
 */
export function AuthShell({
  eyebrow,
  title,
  description,
  children,
  footer,
  className,
}: AuthShellProps) {
  return (
    <div
      className={cn(
        'stage grid min-h-screen place-items-center px-4 py-10 sm:px-6 lg:px-10 xl:px-16',
        className,
      )}
    >
      {/* One inner grid: hero pane + form pane. The whole block is centered
          in the viewport (mx-auto on the grid) so the outer gutters stay
          symmetric; the hero's content itself is left-aligned inside its
          half, keeping its natural breathing room. */}
      <div className="mx-auto grid w-full max-w-[460px] items-center gap-10 lg:max-w-6xl lg:grid-cols-2 lg:items-center lg:gap-12 xl:gap-20">
        {/* Brand / hero pane — hidden below lg. The lg+ left
            padding adds a generous gutter between the content and the
            screen edge. */}
        <div className="hidden lg:flex lg:flex-col lg:items-start lg:justify-center lg:pl-16 xl:pl-24">
          <div style={{ '--animate-delay': 0 } as React.CSSProperties} className="animate-rise-in">
            <Brand size="md" withTagline />
          </div>

          <h1
            style={{ '--animate-delay': 1 } as React.CSSProperties}
            className="mt-8 max-w-[30rem] text-[34px] font-bold leading-[1.12] tracking-tight text-text-1 animate-rise-in"
          >
            The academic OS for
            <span className="block bg-gradient-to-r from-brand-500 via-[#a794ff] to-accent-cyan bg-clip-text text-transparent">
              every role on campus.
            </span>
          </h1>

          <p
            style={{ '--animate-delay': 2 } as React.CSSProperties}
            className="mt-2 max-w-[24rem] text-[13.5px] leading-relaxed text-text-2 animate-rise-in"
          >
            Courses, people, finance and communication — one secure workspace.
            Sign in once and your role decides what you see.
          </p>

          {/* Audience chips — makes every persona feel this is their product */}
          <div
            style={{ '--animate-delay': 3 } as React.CSSProperties}
            className="mt-6 flex flex-wrap items-center gap-2 animate-rise-in"
          >
            {ROLE_CHIPS.map(([label, Icon]) => (
              <span
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-border-soft bg-white/[0.03] px-3 py-1.5 text-[11.5px] font-medium text-text-2"
              >
                <Suspense fallback={<div className="size-3.5" aria-hidden />}>
                  <Icon className="size-3.5 text-accent-cyan" aria-hidden />
                </Suspense>
                {label}
              </span>
            ))}
          </div>

          {/* Proof points */}
          <ul
            style={{ '--animate-delay': 4 } as React.CSSProperties}
            className="mt-8 max-w-[24rem] border-t border-border-soft pt-6 animate-rise-in"
          >
            <ProofPoint
              icon={ShieldCheckIcon}
              title="Bank-grade session security"
              text="Access tokens live in memory only. Sessions end when you close the tab."
            />
            <ProofPoint
              icon={BookOpenIcon}
              title="One workspace, three personas"
              text="Admins, faculty and students share a single secure system."
            />
          </ul>
        </div>

        {/* Form pane */}
        <div className="flex flex-col items-center">
          <div
            style={{ '--animate-delay': 1 } as React.CSSProperties}
            className="relative w-full max-w-[432px] animate-rise-in"
          >
            {/* Gradient border + glow, behind the card */}
            <div
              aria-hidden
              className="absolute -inset-px rounded-[22px] bg-gradient-to-b from-white/20 via-border-soft to-transparent"
            />
            <div className="relative rounded-[21px] border border-border-soft bg-surface-0/95 p-5 shadow-[0_24px_64px_rgba(2,3,8,.6),0_0_80px_rgba(124,108,255,.12)] backdrop-blur-md sm:p-7">
              {eyebrow && (
                <p className="text-[11px] font-semibold uppercase tracking-[.14em] text-brand-500">
                  {eyebrow}
                </p>
              )}
              <h2 className="mt-1.5 text-[21px] font-bold tracking-tight text-text-1">{title}</h2>
              {description && (
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-text-3">{description}</p>
              )}

              <div className="mt-5">{children}</div>

              {footer && <div className="mt-5 border-t border-border-soft pt-4">{footer}</div>}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const ROLE_CHIPS = [
  ['Admins', UsersIcon],
  ['Faculty', BookOpenIcon],
  ['Students', ShieldCheckIcon],
] as const

function ProofPoint({
  icon: Icon,
  title,
  text,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  text: string
}) {
  return (
    <li className="flex gap-3 py-2.5">
      <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg border border-border-soft bg-white/[0.04]">
        <Suspense fallback={<div className="size-3.5" aria-hidden />}>
          <Icon className="size-3.5 text-brand-500" aria-hidden />
        </Suspense>
      </span>
      <span>
        <span className="block text-[12.5px] font-semibold text-text-1">{title}</span>
        <span className="mt-0.5 block text-[12px] leading-relaxed text-text-3">{text}</span>
      </span>
    </li>
  )
}

/** Small link to return to the login screen, used in auth footers. */
export function BackToLogin({ className }: { className?: string }) {
  return (
    <Link
      to="/login"
      className={cn(
        'inline-flex items-center gap-1.5 text-[12.5px] font-medium text-text-3 transition-colors hover:text-text-1',
        className,
      )}
    >
      ← Back to sign in
    </Link>
  )
}
