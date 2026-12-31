import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider, createBrowserRouter } from 'react-router-dom'
import { ErrorBoundary } from 'react-error-boundary'

import { AppProviders } from '@/app/providers'
import { ErrorFallback } from '@/components/error-fallback'
import { routes } from '@/routes'
import '@/styles/index.css'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Keep stale data visible while refetching — no flash-of-loading on nav.
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: (failureCount, error) => {
        // Never retry auth/rate-limit failures — those are deterministic.
        const status = (error as { response?: { status?: number } }).response?.status
        if (status === 401 || status === 403 || status === 429) return false
        return failureCount < 2
      },
    },
  },
})

const router = createBrowserRouter(routes)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <AppProviders>
        <ErrorBoundary FallbackComponent={ErrorFallback} onReset={() => queryClient.clear()}>
          <RouterProvider router={router} />
        </ErrorBoundary>
      </AppProviders>
    </QueryClientProvider>
  </StrictMode>,
)
