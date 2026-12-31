import type { Role } from '@/types/api'

export interface DashboardTile {
  title: string
  body: string
  icon: string
  to?: string
}

export const DASHBOARD_TILES: DashboardTile[] = [
  { title: 'Overview', body: 'At-a-glance metrics and recent activity across your workspace.', icon: 'LayoutDashboard' },
  { title: 'Courses', body: 'Browse, manage and publish academic courses and material.', icon: 'BookOpen' },
  { title: 'People', body: 'Students, faculty and roles — provisioning and access.', icon: 'Users' },
  { title: 'Finance', body: 'Invoices, fees and payment status at a glance.', icon: 'Wallet' },
  { title: 'Notifications', body: 'Announcements, reminders and system alerts.', icon: 'Bell' },
  { title: 'Security', body: 'Manage your password and review account activity.', icon: 'ShieldCheck', to: '/settings/security' },
]

export const ROLE_LINE: Record<Role, string> = {
  ADMIN: 'Provision people, manage access, and keep the whole institution running.',
  FACULTY: 'Manage your courses, reach your students, and track what needs attention.',
  STUDENT: 'See your courses, deadlines and activity in one calm place.',
}