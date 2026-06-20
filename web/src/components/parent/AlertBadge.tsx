import { cn } from '@/lib/utils'
import type { AlertLevel } from '@/types'

interface AlertBadgeProps {
  count: number
  level: AlertLevel
  className?: string
}

const levelStyles: Record<AlertLevel, string> = {
  high: 'bg-red-500 text-white animate-pulse',
  mid: 'bg-alert-500 text-white',
  low: 'bg-warm-200 text-warm-700',
}

export function AlertBadge({ count, level, className }: AlertBadgeProps) {
  if (count <= 0) return null

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold leading-none',
        levelStyles[level],
        className,
      )}
    >
      {count > 99 ? '99+' : count}
    </span>
  )
}
