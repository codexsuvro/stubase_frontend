import { LayoutDashboard, Users, BookOpen, CalendarDays, Wallet, Bell, LogOut } from 'lucide-react'
import { NavLink } from 'react-router-dom'

import { useAuthStore } from '@/stores/auth-store'
import { useUIStore } from '@/stores/ui-store'
import { initialsOf } from '@/lib/utils'
import { cn } from '@/lib/utils'

/**
 * Nav is intentionally placeholder-level: wire real per-role navigation
 * when the routing module is built. Sections follow the design mockups.
 */
const NAV_SECTIONS: Array<{ label: string; items: Array<{ to: string; label: string; icon: React.ComponentType<{ className?: string }> }> }> = [
  {
    label: 'Overview',
    items: [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }],
  },
  {
    label: 'Academics',
    items: [
      { to: '/courses', label: 'Courses', icon: BookOpen },
      { to: '/calendar', label: 'Academic Calendar', icon: CalendarDays },
    ],
  },
  {
    label: 'People',
    items: [{ to: '/people', label: 'Users', icon: Users }],
  },
  {
    label: 'Finance',
    items: [{ to: '/finance', label: 'Finance', icon: Wallet }],
  },
  {
    label: 'Communication',
    items: [{ to: '/notifications', label: 'Notifications', icon: Bell }],
  },
]

export function Sidebar() {
  const user = useAuthStore((s) => s.user)
  const toggleMobileNav = useUIStore((s) => s.toggleMobileNav)

  return (
    <aside className="flex h-full flex-col border-r border-border-soft bg-[rgba(10,12,22,.95)] p-4 backdrop-blur-md lg:bg-[rgba(10,12,22,.72)]">
      <div className="flex items-center gap-2.5 px-2 pb-5">
        <div className="grid size-9 place-items-center rounded-[10px] bg-[conic-gradient(from_210deg,#7c6cff,#45e6f0,#ff7ad9,#7c6cff)] text-[15px] font-extrabold text-[#0a0c16] shadow-[0_0_48px_rgba(124,108,255,.45)]">
          S
        </div>
        <div>
          <span className="block text-[16px] font-bold tracking-tight text-text-1">StuBase</span>
          <small className="text-[11px] font-medium text-text-3">Academic OS</small>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {NAV_SECTIONS.map((section) => (
          <div key={section.label}>
            <p className="px-2.5 pt-4 pb-2 text-[11px] font-semibold tracking-[.08em] text-text-3 uppercase">
              {section.label}
            </p>
            <div className="flex flex-col gap-0.5">
              {section.items.map(({ to, label, icon: Icon }) => (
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
        ))}
      </nav>

      <div className="mt-4 flex items-center gap-2.5 border-t border-border-soft pt-4">
        <div className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-accent-cyan to-brand-500 text-[13px] font-bold text-[#0a0c16]">
          {user ? initialsOf(user.username) : '—'}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <b className="block truncate text-[13px] font-semibold text-text-1">
            {user?.username ?? 'Unknown'}
          </b>
          <span className="text-[11px] text-text-3">{user?.role?.toLowerCase() ?? ''}</span>
        </div>
        <LogOut className="size-4 text-text-3" aria-hidden />
      </div>
    </aside>
  )
}
