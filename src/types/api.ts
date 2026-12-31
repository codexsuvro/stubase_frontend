/**
 * Shared API contracts derived from the Flask + flask-smorest backend audit.
 * Keep these in sync with the OpenAPI spec at /swagger-ui.
 */

export type Role = 'ADMIN' | 'FACULTY' | 'STUDENT'

export interface User {
  id: string
  username: string
  email: string
  role: Role
  is_active: boolean
  is_verified: boolean
}

export interface AuthTokens {
  access_token: string
  refresh_token: string
  token_type: 'Bearer'
  /** Seconds until the access token expires (backend: 1800). */
  expires_in: number
}

export interface LoginResponse {
  message: string
  user: User
  tokens: AuthTokens
}

export interface RefreshResponse {
  access_token: string
  refresh_token: string
  token_type: 'Bearer'
  expires_in: number
}

export interface ForgotPasswordResponse {
  message: string
  /**
   * Present ONLY when the backend runs without SMTP configured (dev).
   * The SPA uses it to offer a direct link to the reset form.
   */
  mock_reset_url?: string
}

export interface ResetPasswordResponse {
  message: string
}

export interface ChangePasswordPayload {
  current_password: string
  new_password: string
}

export interface ChangePasswordResponse {
  message: string
}

/**
 * Standard error envelope emitted by flask-smorest:
 * { "code": 400, "status": "Bad Request", "message": "..." }
 */
export interface ApiErrorBody {
  code: number
  status: string
  message: string
}

export interface Paginated<T> {
  items: T[]
  total: number
  page: number
  per_page: number
  pages: number
}
