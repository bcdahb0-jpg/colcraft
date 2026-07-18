import type { HTMLAttributes } from 'react'
import { cn } from '../../lib/cn'

type Tone = 'default' | 'success' | 'warning' | 'danger' | 'muted' | 'info'

const tones: Record<Tone, string> = {
  default: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
  success: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  warning: 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  danger: 'bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
  muted: 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500',
  info: 'bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300',
}

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone
}

export function Badge({ tone = 'default', className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold',
        tones[tone],
        className,
      )}
      {...props}
    />
  )
}
