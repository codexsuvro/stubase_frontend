import { useEffect } from 'react'
import { useUIStore } from '@/stores/ui-store'
import { toApiError } from '@/api/errors'

/**
 * One-shot side effect: surface a TanStack Query error as a toast exactly
 * once per failed fetch state (idempotent via the error reference).
 */
export function useQueryErrorToast(error: unknown, isError: boolean): void {
  const pushToast = useUIStore((s) => s.pushToast)

  useEffect(() => {
    if (!isError || !error) return
    const apiError = toApiError(error)
    if (apiError.isUnauthorized) return // handled globally by the auth redirect
    pushToast({
      title: 'Something went wrong',
      description: apiError.message,
      variant: 'destructive',
    })
  }, [isError, error, pushToast])
}
