import {
  LayoutDashboard,
  Users,
  BookOpen,
  CalendarDays,
  Wallet,
  Bell,
  LogOut,
  ShieldCheck,
} from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'

import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import { initialsOf, cn } from '@/lib/utils'
import { Brand } from '@/components/brand'
import { logout } from '@/features/auth/api'
import type { Role } from '@/types/api'

/**
 * Role-aware navigation. Every item declares the personas that may see it;
 * the sidebar filters by the signed-in user's role. Sections with no
 * visible items are hidden entirely.
 */
interface NavItem {
  to: string
  label: string
  icon: React.ComponentType<{ className?: string }>
  roles: Role[]
}

const NAV_SECTIONS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
    ],
  },
  {
    label: 'Academics',
    items: [
      { to: '/courses', label: 'Courses', icon: BookOpen, roles: ['ADMIN', 'FACULTY'] },
      { to: '/calendar', label: 'Academic Calendar', icon: CalendarDays, roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
    ],
  },
  {
    label: 'People',
    items: [{ to: '/people', label: 'Users', icon: Users, roles: ['ADMIN'] }],
  },
  {
    label: 'Finance',
    items: [{ to: '/finance', label: 'Finance', icon: Wallet, roles: ['ADMIN', 'FACULTY'] }],
  },
  {
    label: 'Communication',
    items: [{ to: '/notifications', label: 'Notifications', icon: Bell, roles: ['ADMIN', 'FACULTY', 'STUDENT'] }],
  },
  {
    label: 'Settings',
    items: [{ to: '/settings/security', label: 'Security', icon: ShieldCheck, roles: ['ADMIN', 'FACULTY', 'STUDENT'] }],
  },
]

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const invalidate = useAuthStore((s) => s.invalidate)
  const toggleMobileNav = useUIStore((s) => s.toggleMobileNav)
  const navigate = useNavigate()

  const role: Role = user?.role ?? 'STUDENT'

  const onLogout = async () => {
    // revoke server-side first (needs the refresh token), THEN clear the
    // client vault + snapshot, then leave. logout() already clears locally.
    void logout()
    invalidate()
    toggleMobileNav(false)
    navigate('/login', { replace: true })
  }

  return (
    <aside className="flex h-full flex-col border-r border-border-soft bg-[rgba(10,12,22,.95)] p-4 backdrop-blur-md lg:bg-[rgba(10,12,22,.72)]">
      <div className="flex items-center px-2 pb-5">
        <Brand size="sm" withTagline />
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {NAV_SECTIONS.map((section) => {
          const items = section.items.filter((i) => i.roles.includes(role))
          if (items.length === 0) return null
          return (
            <div key={section.label}>
              <p className="px-2.5 pt-4 pb-2 text-[11px] font-semibold tracking-[.08em] text-text-3 uppercase">
                {section.label}
              </p>
              <div className="flex flex-col gap-0.5">
                {items.map(({ to, label, icon: Icon }) => (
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
                    <Icon className="size-[18px] shrink-0 opacity-85" />
                    {label}
                  </NavLink>
                ))}
              </div>
            </div>
          )
        })}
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
          <LogOut className="size-4" />
        </button>
      </div>
    </aside>
  )
}
