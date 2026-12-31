import { type RouteObject } from 'react-router-dom'

import { AppShell } from '@/components/layout/app-shell'
import { Card, CardTitle, CardDescription, CardContent } from '@/components/ui/card'

/**
 * Root placeholder — the app shell is wired but feature routes are NOT
 * part of the boilerplate. This index view only proves the shell renders
 * (sidebar + topbar + outlet) until the routing module is built.
 */
function ShellPlaceholder() {
  return (
    <div className="mx-auto flex max-w-2xl">
      <Card>
        <CardTitle>StuBase shell is live</CardTitle>
        <CardDescription>
          Sidebar, topbar and the authenticated layout are ready. Feature
          routes (dashboard, courses, people, finance…) are intentionally not
          part of the boilerplate and land here.
        </CardDescription>
        <CardContent className="mt-4 rounded-xl border border-dashed border-border-strong bg-surface-0/40 p-5 text-[13px] leading-relaxed text-text-3">
          This placeholder is replaced by the first real route. Nothing else
          is wired up yet — the API client, auth stores, toasts and design
          tokens are all in place.
        </CardContent>
      </Card>
    </div>
  )
}

export const routes: RouteObject[] = [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <ShellPlaceholder /> },
      { path: '*', element: <ShellPlaceholder /> },
    ],
  },
]
