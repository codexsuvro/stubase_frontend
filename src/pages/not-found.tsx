import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

import { Button } from '@/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16 text-center">
      <div className="grid size-14 place-items-center rounded-2xl border border-border-soft bg-surface-0 text-text-3">
        <Compass className="size-7" aria-hidden />
      </div>
      <div>
        <h1 className="text-[18px] font-bold text-text-1">Page not found</h1>
        <p className="mt-1 text-[13px] text-text-3">
          The page you&rsquo;re looking for doesn&rsquo;t exist or has moved.
        </p>
      </div>
      <Button asChild variant="ghost">
        <Link to="/dashboard">Back to dashboard</Link>
      </Button>
    </div>
  )
}
