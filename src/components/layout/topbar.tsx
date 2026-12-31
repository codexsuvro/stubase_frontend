import { Bell, Search, ShieldCheck } from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { useAuthStore } from '@/stores/auth-store'
import type { Role } from '@/types/api'

const ROLE_LABEL: Record<Role, string> = {
  ADMIN: 'Administrator',
  FACULTY: 'Faculty',
  STUDENT: 'Student',
}

export function Topbar() {
  const user = useAuthStore((s) => s.user)

  return (
    <header className="sticky top-0 z-50 flex items-center gap-2.5 border-b border-border-soft bg-[rgba(7,9,18,.66)] p-3.5 backdrop-blur-2xl lg:px-6">
      <label className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-border-soft bg-surface-0 px-3 py-2 text-[14px] text-text-3 sm:max-w-[40%]">
        <Search className="size-4 shrink-0" aria-hidden />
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
          <Bell className="size-[18px]" />
          <span className="absolute top-2 right-2.5 size-2 rounded-full border-2 border-bg-0 bg-danger" />
        </button>
        {user && (
          <Badge
            variant="info"
            className="h-10 rounded-xl text-[12px]"
          >
            <ShieldCheck className="size-4" aria-hidden />
            {ROLE_LABEL[user.role] ?? user.role}
          </Badge>
        )}
      </div>
    </header>
  )
}