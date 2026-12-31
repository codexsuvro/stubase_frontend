import { Suspense, lazy } from 'react'
import { useUIStore } from '@/stores/ui-store'

// Lazy-load Toaster to avoid pulling framer-motion into auth pages
// framer-motion only loads when a toast actually needs to display
const Toaster = lazy(() => import('@/components/ui/toaster').then(m => ({ default: m.Toaster })))

function ToasterFallback() {
  return null // Toaster has no visual presence until a toast appears
}

/**
 * Global provider layer:
 * - Toaster (shadcn toast, driven by the `ui-store` notification slice)
 * - (MotionProvider / ThemeProvider slots live here later — keep this file
 *   as the single composition point so the tree stays shallow.)
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
  void useUIStore // ensure store is instantiated for SSR-safety of the toaster
  return (
    <>
      {children}
      <Suspense fallback={<ToasterFallback />}>
        <Toaster />
      </Suspense>
    </>
  )
}
