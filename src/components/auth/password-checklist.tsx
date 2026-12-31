import { Check, Circle } from 'lucide-react'

import { cn } from '@/lib/utils'

interface Requirement {
  label: string
  test: (password: string) => boolean
}

const REQUIREMENTS: Requirement[] = [
  { label: '12+ characters', test: (p) => p.length >= 12 },
  { label: 'Uppercase', test: (p) => /[A-Z]/.test(p) },
  { label: 'Lowercase', test: (p) => /[a-z]/.test(p) },
  { label: 'Number', test: (p) => /[0-9]/.test(p) },
  { label: 'Special char', test: (p) => /[^A-Za-z0-9]/.test(p) },
]

export interface PasswordChecklistProps {
  /** Current draft password to evaluate live. */
  value: string
  id?: string
}

/** Live requirement meter, wired to an input via `aria-describedby`. */
export function PasswordChecklist({ value, id = 'pw-checklist' }: PasswordChecklistProps) {
  if (!value) return null

  return (
    <ul id={id} className="grid grid-cols-1 gap-1 sm:grid-cols-2">
      {REQUIREMENTS.map((req) => {
        const met = req.test(value)
        return (
          <li
            key={req.label}
            className={cn(
              'flex items-center gap-1.5 text-[11.5px] transition-colors',
              met ? 'text-[#86efac]' : 'text-text-3',
            )}
          >
            {met ? (
              <Check className="size-3.5" aria-hidden />
            ) : (
              <Circle className="size-3.5 opacity-50" aria-hidden />
            )}
            {req.label}
          </li>
        )
      })}
    </ul>
  )
}
