import { toApiError, type ApiError } from '@/api/errors'
import { useUIStore } from '@/stores/ui-store'

/**
 * Convert any thrown value into an `ApiError` and optionally surface it
 * as a toast. Returns null while a promise is still pending.
 */
export function useApiError(options?: {
  /** Show a destructive toast automatically. Defaults to true. */
  toast?: boolean
}) {
  const pushToast = useUIStore((s) => s.pushToast)

  return (error: unknown): ApiError => {
    const apiError = toApiError(error)
    if (options?.toast !== false) {
      const title =
        apiError.isNetwork
          ? 'Connection lost'
          : apiError.isRateLimited
            ? 'Too many requests'
            : apiError.isUnauthorized
              ? 'Session expired'
              : apiError.isForbidden
                ? 'Access denied'
                : `Request failed (${apiError.status ?? 'server error'})`
      pushToast({
        title,
        description: apiError.message,
        variant: 'destructive',
      })
    }
    return apiError
  }
}
