import { Outlet } from 'react-router-dom'
import { Menu, X } from 'lucide-react'

import { Sidebar } from '@/components/layout/sidebar'
import { Topbar } from '@/components/layout/topbar'
import { useUIStore } from '@/stores/ui-store'
import { Button } from '@/components/ui/button'
import { Brand } from '@/components/brand'

/**
 * Authenticated app shell.
 */
export function AppShell() {
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen)
  const toggleMobileNav = useUIStore((s) => s.toggleMobileNav)

  return (
    <div className="min-h-screen bg-bg-0 lg:grid lg:grid-cols-[264px_1fr]">
      {/* Mobile sidebar overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => toggleMobileNav(false)}
        />
      )}

      {/* Sidebar: Mobile drawer, Desktop static */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-[264px] transition-transform duration-300 ease-in-out lg:static lg:transform-none ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Sidebar />
      </div>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border-soft bg-[rgba(7,9,18,.66)] p-3.5 backdrop-blur-2xl lg:hidden">
          <Brand size="sm" />
          <Button variant="ghost" size="icon" onClick={() => toggleMobileNav()}>
            {mobileNavOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </header>

        <div className="hidden lg:block">
          <Topbar />
        </div>

        <main className="flex-1 p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
