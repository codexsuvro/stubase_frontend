import { Button } from '@/components/ui/button'

/**
 * Full-screen crash fallback (react-error-boundary).
 * Keeps the shell alive: shows a recoverable state instead of a white screen.
 */
export function ErrorFallback({ error, resetErrorBoundary }: {
  error: unknown
  resetErrorBoundary: () => void
}) {
  const message =
    error instanceof Error ? error.message : 'An unexpected error occurred.'

  return (
    <div className="stage flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
      <div className="card w-full max-w-md">
        <h1 className="text-lg font-bold text-text-1">Something went wrong</h1>
        <p className="mt-2 text-[13px] text-text-2">
          The interface hit an unrecoverable error. Your data is safe.
        </p>
        <pre className="mt-4 overflow-x-auto rounded-lg bg-black/30 p-3 text-left font-mono text-[11px] text-text-3">
          {message}
        </pre>
        <div className="mt-5 flex justify-center">
          <Button onClick={resetErrorBoundary}>Reload app</Button>
        </div>
      </div>
    </div>
  )
}
