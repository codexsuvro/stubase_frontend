import { Suspense, lazy } from 'react'

import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import type { Role } from '@/types/api'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const BellIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Bell })))
const SearchIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Search })))
const ShieldCheckIcon = lazy(() => import('lucide-react').then(m => ({ default: m.ShieldCheck })))
const UserCheckIcon = lazy(() => import('lucide-react').then(m => ({ default: m.UserCheck })))
const GraduationCapIcon = lazy(() => import('lucide-react').then(m => ({ default: m.GraduationCap })))

function IconFallback() {
  return <div className="size-4" aria-hidden="true" />
}

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Administrator',
  FACULTY: 'Faculty',
  STUDENT: 'Student',
}

// Role-specific badge config: icon, variant, and custom color classes
const ROLE_BADGE: Record<Role, { icon: React.ComponentType<{ className?: string }>; variant: 'pos' | 'info' | 'warn' | 'danger' | 'brand'; className: string }> = {
  ADMIN: {
    icon: ShieldCheckIcon,
    variant: 'pos',
    className: 'bg-gradient-to-r from-emerald-500/20 to-emerald-600/20 border-emerald-500/30 text-emerald-400',
  },
  FACULTY: {
    icon: UserCheckIcon,
    variant: 'warn',
    className: 'bg-gradient-to-r from-amber-500/20 to-amber-600/20 border-amber-500/30 text-amber-400',
  },
  STUDENT: {
    icon: GraduationCapIcon,
    variant: 'brand',
    className: 'bg-gradient-to-r from-brand-500/20 to-brand-600/20 border-brand-500/30 text-brand-400',
  },
}

export function Topbar() {
  const user = useAuthStore((s) => s.user)

  return (
    <header className="sticky top-0 z-50 flex items-center gap-2.5 border-b border-border-soft bg-[rgba(7,9,18,.66)] p-3.5 backdrop-blur-2xl lg:px-6">
      <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border-soft bg-surface-0 px-3 py-2 text-[14px] text-text-3 sm:max-w-[40%]">
        <Suspense fallback={<IconFallback />}>
          <SearchIcon className="size-4 shrink-0" aria-hidden />
        </Suspense>
        <input
          type="search"
          placeholder="Search courses, students, invoices…"
          className="w-full bg-transparent text-text-1 outline-none placeholder:text-text-3"
          aria-label="Global search"
        />
        <kbd className="hidden rounded-md border border-border-soft px-1.5 py-0.5 font-mono text-[10px] text-text-3 sm:block">
          ⌘K
        </kbd>
      </label>

      <div className="ml-auto flex items-center gap-2.5">
        <button
          type="button"
          aria-label="Notifications"
          className="relative grid size-10 place-items-center rounded-xl border border-border-soft bg-surface-0 text-text-2 transition-colors hover:bg-slate-400/10"
        >
          <Suspense fallback={<IconFallback />}>
            <BellIcon className="size-[18px]" />
          </Suspense>
          <span className="absolute top-2 right-2.5 size-2 rounded-full border-2 border-bg-0 bg-danger" />
        </button>
        {user && (() => {
          const badge = ROLE_BADGE[user.role]
          const Icon = badge.icon
          return (
            <Badge
              variant={badge.variant}
              className={`h-10 rounded-xl text-[12px] font-medium ${badge.className}`}
            >
              <Suspense fallback={<IconFallback />}>
                <Icon className="size-4" aria-hidden />
              </Suspense>
              {ROLE_LABEL[user.role] ?? user.role}
            </Badge>
          )
        })()}
      </div>
    </header>
  )
}