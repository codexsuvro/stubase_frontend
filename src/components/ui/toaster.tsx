import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, X } from 'lucide-react'

import { useUIStore, type Toast } from '@/stores/ui-store'

/**
 * Global toast stack, driven by the `ui-store` slice.
 * - Auto-dismiss after 4.5s
 * - Animated enter/exit via framer-motion (60fps, layout-safe)
 * - Accessible: role="status", aria-live for screen readers
 */
export function Toaster() {
  const toasts = useUIStore((s) => s.toasts)
  const dismissToast = useUIStore((s) => s.dismissToast)

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-[100] flex w-[min(92vw,380px)] flex-col gap-2"
    >
      <AnimatePresence mode="popLayout">
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onDismiss={dismissToast} />
        ))}
      </AnimatePresence>
    </div>
  )
}

function ToastCard({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 4_500)
    return () => clearTimeout(timer)
  }, [toast.id, onDismiss])

  const icon =
    toast.variant === 'success' ? (
      <CheckCircle2 className="size-4 shrink-0 text-pos" />
    ) : toast.variant === 'destructive' ? (
      <AlertTriangle className="size-4 shrink-0 text-danger" />
    ) : null

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 16 }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="pointer-events-auto flex items-start gap-3 rounded-xl border border-border-soft bg-surface-1/95 p-3 shadow-2xl backdrop-blur-md"
    >
      {icon}
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-text-1">{toast.title}</p>
        {toast.description && (
          <p className="mt-0.5 text-[12px] break-words text-text-3">{toast.description}</p>
        )}
      </div>
      <button
        type="button"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
        className="rounded-md p-1 text-text-3 transition-colors hover:bg-slate-400/10 hover:text-text-1"
      >
        <X className="size-3.5" />
      </button>
    </motion.div>
  )
}
