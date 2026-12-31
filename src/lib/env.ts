/**
 * Typed, validated access to build-time environment variables.
 * Fails fast (dev) instead of silently falling back.
 */
const raw = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
} as const

function resolve(key: keyof typeof raw, fallback: string): string {
  const value = raw[key]
  if (value) return value.replace(/\/$/, '')
  if (import.meta.env.DEV) return fallback
  throw new Error(`Missing required env var VITE_${key.toUpperCase().replace(/_([A-Z])/g, '$1')}`)
}

export const env = {
  /** Base URL of the Flask API. Dev default: http://localhost:5000 */
  API_BASE_URL: resolve('API_BASE_URL', 'http://localhost:5000'),
  IS_DEV: import.meta.env.DEV,
} as const
