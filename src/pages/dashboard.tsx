import { Link } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Wallet,
  Bell,
  ShieldCheck,
  Sparkles,
} from 'lucide-react'

import { Card } from '@/components/ui/card'
import { cn, initialsOf, formatDateTime } from '@/lib/utils'
import { useAuthStore } from '@/stores/auth-store'
import type { Role } from '@/types/api'

/**
 * Role-aware copy so each persona feels this is *their* space, even though
 * they all land on the same shared dashboard.
 */
const ROLE_LINE: Record<Role, string> = {
  ADMIN: 'Provision people, manage access, and keep the whole institution running.',
  FACULTY: 'Manage your courses, reach your students, and track what needs attention.',
  STUDENT: 'See your courses, deadlines and activity in one calm place.',
}

/**
 * Shared default landing for ALL three personas (ADMIN / FACULTY / STUDENT).
 * The role is "flagged" in three ways:
 *  1. A hero badge + role-aware welcome line.
 *  2. The topbar carries the same role badge (persistent flag).
 *  3. The sidebar filters navigation to the signed-in role.
 * The tiles are shared placeholders for now; per-role routing lives in the
 * sidebar (see components/layout/sidebar.tsx).
 */
export function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const role = user?.role

  return (
    <div className="flex flex-col gap-5">
      {/* Hero — greeting, role flag, role-aware line */}
      <Card className="relative overflow-hidden p-6 sm:p-7">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-24 size-64 rounded-full bg-[radial-gradient(circle_at_center,rgba(124,108,255,.22),transparent_65%)]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -left-10 top-10 size-40 rounded-full bg-[radial-gradient(circle_at_center,rgba(69,230,240,.14),transparent_65%)]"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {user && <Avatar name={user.username} email={user.email} />}
            <div className="min-w-0">
              <h1 className="text-[19px] font-bold tracking-tight text-text-1 sm:text-[21px] capitalize">
                Welcome back, {user?.username ?? 'there'}
              </h1>
              <p className="mt-1 text-[13px] leading-relaxed text-text-2">
                {role ? ROLE_LINE[role] : 'Your StuBase workspace is ready.'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Shared persona tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <Tile
          icon={LayoutDashboard}
          title="Overview"
          body="At-a-glance metrics and recent activity across your workspace."
        />
        <Tile
          icon={BookOpen}
          title="Courses"
          body="Browse, manage and publish academic courses and material."
        />
        <Tile icon={Users} title="People" body="Students, faculty and roles — provisioning and access." />
        <Tile icon={Wallet} title="Finance" body="Invoices, fees and payment status at a glance." />
        <Tile icon={Bell} title="Notifications" body="Announcements, reminders and system alerts." />
        <Tile
          icon={ShieldCheck}
          title="Security"
          body="Manage your password and review account activity."
          to="/settings/security"
        />
      </div>

      {user ? (
        <p className="flex items-center gap-1.5 text-[11px] text-text-3">
          <Sparkles className="size-3.5 text-accent-cyan" aria-hidden />
          Last synced {formatDateTime(new Date().toISOString())}
        </p>
      ) : null}
    </div>
  )
}

function Avatar({ name, email }: { name?: string; email?: string }) {
  const seed = name ?? email?.split('@')[0] ?? 'u'
  const initials = initialsOf(seed)
  return (
    <div
      aria-hidden
      className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-[14px] bg-gradient-to-br from-[#161a38] to-[#0a0c18] text-[15px] font-bold ring-1 ring-inset ring-white/12"
    >
      <span className="pointer-events-none absolute -top-1/2 left-1/2 h-[200%] w-[150%] -translate-x-1/2 rotate-[16deg] bg-gradient-to-b from-white/[0.12] to-transparent blur-[2px]" />
      <span className="relative bg-gradient-to-br from-[#c3baff] to-accent-cyan bg-clip-text text-transparent">
        {initials}
      </span>
    </div>
  )
}

function Tile({
  icon: Icon,
  title,
  body,
  to,
}: {
  icon: React.ComponentType<{ className?: string }>
  title: string
  body: string
  to?: string
}) {
  return (
    <Card
      className={cn(
        'group relative overflow-hidden p-5 transition-[border-color,transform,background-color] duration-200',
        'hover:-translate-y-0.5 hover:border-brand-500/40',
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-8 -top-8 size-24 rounded-full bg-[radial-gradient(circle_at_center,rgba(124,108,255,.14),transparent_68%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      <div className="flex items-start gap-3.5">
        <div
          className={cn(
            'grid size-10 shrink-0 place-items-center rounded-xl bg-[rgba(109,92,255,.14)] text-brand-500',
            'ring-1 ring-inset ring-white/5 transition-colors duration-200 group-hover:bg-[rgba(124,108,255,.2)]',
          )}
        >
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-[14px] font-semibold text-text-1">{title}</h3>
          <p className="mt-1 text-[12px] leading-relaxed text-text-3">{body}</p>
          {to ? (
            <Link
              to={to}
              className="mt-2.5 inline-block text-[11.5px] font-medium text-brand-500 transition-colors hover:text-accent-cyan"
            >
              Open →
            </Link>
          ) : null}
        </div>
      </div>
    </Card>
  )
}
