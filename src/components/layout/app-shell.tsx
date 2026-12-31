import React from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Suspense, lazy } from 'react'
import { motion } from 'framer-motion'

import { Sidebar } from '@/components/layout/sidebar'
import { Topbar } from '@/components/layout/topbar'
import { useUIStore } from '@/stores/ui-store'
import { Button } from '@/components/ui/button'
import { Brand } from '@/components/brand'
import { useAuthStore } from '@/stores/auth-store'
import { logout } from '@/features/auth/api'

// Lazy-load icons used in AppShell (not in Sidebar which has its own lazy loading)
const MenuIcon = lazy(() => import('lucide-react').then(m => ({ default: m.Menu })))
const XIcon = lazy(() => import('lucide-react').then(m => ({ default: m.X })))

function IconFallback() {
  return <div className="size-5.5" aria-hidden="true" />
}

// Inline LogOut icon SVG - no lazy loading issues, perfectly centered
function LogOutIconInline({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" x2="9" y1="12" y2="12" />
    </svg>
  )
}

/**
 * Authenticated app shell.
 *
 * Layout:
 * - Desktop: Sidebar (fixed width, full height) + Main area (Topbar fixed top, Content scrolls)
 * - Mobile: Topbar (sticky) + Content scrolls, Sidebar (drawer)
 */
export function AppShell() {
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen)
  const toggleMobileNav = useUIStore((s) => s.toggleMobileNav)
  const invalidate = useAuthStore((s) => s.invalidate)
  const [logoutConfirmOpen, setLogoutConfirmOpen] = React.useState(false)

  const navigate = useNavigate()

  const onLogout = async () => {
    void logout()
    invalidate()
    toggleMobileNav(false)
    navigate('/login', { replace: true })
  }

  const confirmLogout = () => {
    setLogoutConfirmOpen(false)
    onLogout()
  }

  return (
    <div className="flex h-screen overflow-hidden bg-bg-0">
      {/* Mobile sidebar overlay */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => toggleMobileNav(false)}
        />
      )}

      {/* Sidebar: Mobile drawer, Desktop static */}
      <div
        className={`fixed inset-y-0 left-0 z-50 w-[264px] transition-transform duration-300 ease-in-out lg:static lg:block lg:h-full lg:transform-none ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <Sidebar onLogout={() => setLogoutConfirmOpen(true)} />
      </div>

      {/* Main area: Topbar + Scrollable Content */}
      <div className="flex flex-1 flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile header (hidden on desktop) */}
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border-soft bg-[rgba(7,9,18,.66)] p-3.5 backdrop-blur-2xl lg:hidden">
          <Brand size="sm" />
          <Button variant="ghost" size="icon" onClick={() => toggleMobileNav()}>
            <Suspense fallback={<IconFallback />}>
              {mobileNavOpen ? <XIcon size={20} /> : <MenuIcon size={20} />}
            </Suspense>
          </Button>
        </header>

        {/* Desktop topbar (hidden on mobile) */}
        <div className="hidden lg:block sticky top-0 z-30">
          <Topbar />
        </div>

        {/* Main scrollable content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 scroll-smooth">
          <Outlet />
        </main>
      </div>

      {/* Global logout confirmation modal - truly centered in viewport */}
      {logoutConfirmOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setLogoutConfirmOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="logout-modal-title"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="w-full max-w-[380px] mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative rounded-[24px] border border-border-soft bg-surface-0/80 p-7 shadow-[0_32px_80px_rgba(2,3,8,.7),0_0_60px_rgba(124,108,255,.12)] backdrop-blur-xl overflow-hidden">
              {/* Subtle gradient overlay at top */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-brand-500/40 to-transparent"
              />
              {/* Inner ambient glow - contained within modal */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 right-0 size-48 rounded-full bg-gradient-to-br from-brand-500/10 to-transparent blur-[60px]"
              />

              <div className="flex flex-col items-center gap-5 text-center">
                {/* Simple, perfectly centered sign-out badge */}
                <div className="flex items-center justify-center">
                  <div className="grid size-14 place-items-center rounded-full bg-gradient-to-br from-brand-500/20 to-brand-600/20 border border-brand-500/30 shadow-[0_0_24px_rgba(124,108,255,.25)]">
                    <LogOutIconInline className="size-6 text-brand-500" />
                  </div>
                </div>

                <div className="max-w-[300px]">
                  <h3 id="logout-modal-title" className="text-[22px] font-bold tracking-tight text-text-1">
                    Sign out?
                  </h3>
                  <p className="mt-2 text-[14.5px] leading-relaxed text-text-3">
                    Your session will be securely terminated and need to sign in again.
                  </p>
                </div>

                <div className="mt-1 flex w-full gap-3">
                  <button
                    type="button"
                    onClick={() => setLogoutConfirmOpen(false)}
                    className="flex-1 py-3 rounded-xl border border-border-soft bg-surface-1/50 text-[13.5px] font-medium text-text-2 transition-all hover:bg-surface-1 hover:text-text-1 hover:border-border-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/40"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={confirmLogout}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-brand-500 to-brand-600 text-white text-[13.5px] font-semibold shadow-[0_4px_16px_rgba(124,108,255,.35)] transition-all hover:from-brand-500 hover:to-brand-600 hover:shadow-[0_6px_24px_rgba(124,108,255,.45)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-surface-0"
                  >
                    Sign out
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}