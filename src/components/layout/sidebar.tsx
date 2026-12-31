import { Suspense, lazy, useMemo } from 'react'
import { NavLink } from 'react-router-dom'

import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import { initialsOf, cn } from '@/lib/utils'
import { Brand } from '@/components/brand'
import type { Role } from '@/types/api'
import { NAV_SECTIONS } from '@/data/nav'

// Lazy-load individual icons from lucide-react (named exports for tree-shaking)
const LayoutDashboardIcon = lazy(() => import('lucide-react').then(m => ({ default: m.LayoutDashboard })))
const UsersIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Users })))
const BookOpenIcon = lazy(() => import('lucide-react').then(m => ({ default: m.BookOpen })))
const CalendarDaysIcon = lazy(() => import('lucide-react').then(m => ({ default: m.CalendarDays })))
const WalletIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Wallet })))
const BellIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Bell })))
const ShieldCheckIcon = lazy(() => import('lucide-react').then(m => ({ default: m.ShieldCheck })))
const LogOutIcon = lazy(() => import('lucide-react').then(m => ({ default: m.LogOut })))

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  LayoutDashboard: LayoutDashboardIcon,
  Users: UsersIcon,
  BookOpen: BookOpenIcon,
  CalendarDays: CalendarDaysIcon,
  Wallet: WalletIcon,
  Bell: BellIcon,
  ShieldCheck: ShieldCheckIcon,
  LogOut: LogOutIcon,
}

function IconFallback() {
  return <div className="size-4.5" aria-hidden="true" />
}

function IconWrapper({ name, className }: { name: string; className?: string }) {
  const Icon = ICON_MAP[name]
  if (!Icon) return <IconFallback />
  return (
    <Suspense fallback={<IconFallback />}>
      <Icon className={className} />
    </Suspense>
  )
}

interface SidebarProps {
  onLogout?: () => void
}

export function Sidebar({ onLogout }: SidebarProps) {
  const user = useAuthStore((s) => s.user)
  const role: Role = user?.role ?? 'STUDENT'
  const toggleMobileNav = useUIStore((s) => s.toggleMobileNav)

  const filteredSections = useMemo(() => {
    return NAV_SECTIONS.map((section) => ({
      ...section,
      items: section.items.filter((i) => i.roles.includes(role)),
    })).filter((section) => section.items.length > 0)
  }, [role])

  return (
    <aside className="flex h-full flex-col border-r border-border-soft bg-[rgba(10,12,22,.95)] p-4 backdrop-blur-md lg:bg-[rgba(10,12,22,.72)]">
      <div className="flex items-center px-2 pb-5">
        <Brand size="sm" withTagline />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto" aria-label="Main navigation">
        {filteredSections.map((section) => (
          <div key={section.label}>
            <h2 className="px-2.5 pt-4 pb-2 text-[11px] font-semibold tracking-[.08em] text-text-3 uppercase">
              {section.label}
            </h2>
            <div className="flex flex-col gap-0.5">
              {section.items.map(({ to, label, icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  onClick={() => toggleMobileNav(false)}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2.5 rounded-[10px] px-3 py-2 text-[14px] font-medium text-text-2 transition-colors hover:bg-[rgba(109,92,255,.08)] hover:text-text-1',
                      isActive && 'bg-gradient-to-r from-[rgba(109,92,255,.2)] to-[rgba(56,225,209,.06)] text-white',
                    )
                  }
                >
                  <IconWrapper name={icon} className="size-[18px] shrink-0 opacity-85" />
                  {label}
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="mt-4 flex items-center gap-2.5 border-t border-border-soft pt-4">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-cyan to-brand-500 text-[13px] font-bold text-[#0a0c16]">
          {user ? initialsOf(user.username) : '—'}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <b className="block truncate text-[13px] font-semibold text-text-1 capitalize">
            {user?.username ?? 'Unknown'}
          </b>
          <span className="text-[11px] text-text-3 capitalize">{user?.role?.toLowerCase() ?? ''}</span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          title="Sign out"
          aria-label="Sign out"
          className="grid size-9 shrink-0 place-items-center rounded-lg text-text-3 transition-colors hover:bg-slate-400/10 hover:text-text-1"
        >
          <IconWrapper name="LogOut" className="size-4" />
        </button>
      </div>
    </aside>
  )
}