import { create } from 'zustand'

export type ToastVariant = 'default' | 'success' | 'destructive'

export interface Toast {
  id: string
  title: string
  description?: string
  variant?: ToastVariant
}

export interface UIState {
  /** Mobile shell: which top-level nav section is open. */
  mobileNavOpen: boolean
  toasts: Toast[]
  toggleMobileNav: (open?: boolean) => void
  pushToast: (toast: Omit<Toast, 'id'> & { id?: string }) => void
  dismissToast: (id: string) => void
}

let toastSeq = 0

export const useUIStore = create<UIState>((set) => ({
  mobileNavOpen: false,
  toasts: [],
  toggleMobileNav: (open) =>
    set((s) => ({ mobileNavOpen: open ?? !s.mobileNavOpen })),
  pushToast: (toast) =>
    set((s) => ({
      toasts: [...s.toasts, { ...toast, id: toast.id ?? `t${++toastSeq}` }].slice(-6),
    })),
  dismissToast: (id) =>
    set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}))
