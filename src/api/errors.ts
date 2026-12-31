import { AxiosError } from 'axios'

import type { ApiErrorBody } from '@/types/api'

/**
 * Normalized API error — the ONLY error type UI components should handle.
 * Flask-smorest envelopes: { code, status, message }.
 */
export class ApiError extends Error {
  readonly status?: number
  readonly code: number
  readonly retryAfterSeconds: number | null
  readonly isNetwork: boolean

  constructor(message: string, status?: number, retryAfterSeconds: number | null = null, isNetwork = false) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = status ?? 0
    this.retryAfterSeconds = retryAfterSeconds
    this.isNetwork = isNetwork
  }

  get isUnauthorized() {
    return this.status === 401
  }
  get isForbidden() {
    return this.status === 403
  }
  get isNotFound() {
    return this.status === 404
  }
  get isConflict() {
    return this.status === 409
  }
  get isRateLimited() {
    return this.status === 429
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error

  if (error instanceof AxiosError) {
    const body = error.response?.data as ApiErrorBody | undefined
    if (error.code === 'ERR_NETWORK' || !error.response) {
      return new ApiError('Unable to reach the server. Check your connection.', undefined, null, true)
    }
    const status = error.response.status
    // Flask-limiter sets Retry-After (seconds) on 429 responses.
    const retryHeader = error.response.headers['retry-after']
    const parsed = Number(retryHeader)
    const retrySeconds =
      retryHeader !== undefined && Number.isFinite(parsed) ? parsed : null
    return new ApiError(body?.message ?? error.message, status, retrySeconds)
  }

  if (error instanceof Error) return new ApiError(error.message)
  return new ApiError('Unexpected error.')
}

/** Extract per-field validation details from a 422 payload, if present. */
export function fieldErrors(error: unknown): Record<string, string[]> {
  const body = (error as { response?: { data?: { message?: unknown } } }).response?.data
  const msg = body?.message
  if (msg && typeof msg === 'object' && !Array.isArray(msg)) {
    const out: Record<string, string[]> = {}
    for (const [key, values] of Object.entries(msg as Record<string, unknown>)) {
      out[key] = Array.isArray(values) ? values.map(String) : [String(values)]
    }
    return out
  }
  return {}
}
