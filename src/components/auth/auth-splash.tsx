import { motion } from 'framer-motion'

import { Brand } from '@/components/brand'

/**
 * Session restoration splash. Holds the tree while `bootstrap()` re-derives
 * the access token and re-verifies the user. Glass card over the same
 * aurora stage as the auth screens, so the loading state reads as part of
 * the system rather than a bare placeholder.
 */
export function AuthSplash() {
  return (
    <div className="stage grid min-h-screen place-items-center px-4 py-10">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="relative flex w-[300px] flex-col items-center gap-5 rounded-[22px] border border-border-soft bg-surface-0/80 px-8 py-10 shadow-[0_24px_64px_rgba(2,3,8,.6),0_0_80px_rgba(124,108,255,.10)] backdrop-blur-xl"
      >
        {/* Soft glows behind the card */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-16 left-1/2 size-40 -translate-x-1/2 rounded-full bg-[radial-gradient(circle_at_center,rgba(124,108,255,.25),transparent_70%)] blur-xl"
        />

        <Brand size="lg" withTagline />

        {/* Ringed spinner */}
        <div className="relative grid size-10 place-items-center">
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-border-soft border-t-brand-500" />
        </div>

        <div className="text-center">
          <p className="text-[13px] font-semibold tracking-tight text-text-1">
            Restoring your session
          </p>
          <p className="mt-1 text-[11.5px] text-text-3">
            Verifying securely, one moment…
          </p>
        </div>
      </motion.div>
    </div>
  )
}