import { Toaster } from '@/components/ui/toaster'
import { useUIStore } from '@/stores/ui-store'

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
      <Toaster />
    </>
  )
}
