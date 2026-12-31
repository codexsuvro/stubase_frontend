import type { Role } from '@/types/api'

export interface NavItem {
  to: string
  label: string
  icon: string
  roles: Role[]
}

export const NAV_SECTIONS: Array<{ label: string; items: NavItem[] }> = [
  {
    label: 'Overview',
    items: [
      { to: '/dashboard', label: 'Dashboard', icon: 'LayoutDashboard', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
    ],
  },
  {
    label: 'Academics',
    items: [
      { to: '/courses', label: 'Courses', icon: 'BookOpen', roles: ['ADMIN', 'FACULTY'] },
      { to: '/calendar', label: 'Academic Calendar', icon: 'CalendarDays', roles: ['ADMIN', 'FACULTY', 'STUDENT'] },
    ],
  },
  {
    label: 'People',
    items: [{ to: '/people', label: 'Users', icon: 'Users', roles: ['ADMIN'] }],
  },
  {
    label: 'Finance',
    items: [{ to: '/finance', label: 'Finance', icon: 'Wallet', roles: ['ADMIN', 'FACULTY'] }],
  },
  {
    label: 'Communication',
    items: [{ to: '/notifications', label: 'Notifications', icon: 'Bell', roles: ['ADMIN', 'FACULTY', 'STUDENT'] }],
  },
  {
    label: 'Settings',
    items: [{ to: '/settings/security', label: 'Security', icon: 'ShieldCheck', roles: ['ADMIN', 'FACULTY', 'STUDENT'] }],
  },
]