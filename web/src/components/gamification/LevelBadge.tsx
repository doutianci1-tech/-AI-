import type { SubjectType, DifficultyLevel } from '@/types'
import { cn } from '@/lib/utils'

interface LevelBadgeProps {
  level: DifficultyLevel
  subject: SubjectType
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const levelMeta: Record<
  DifficultyLevel,
  { label: string; color: string; bg: string }
> = {
  1: { label: 'L1', color: 'text-amber-700', bg: 'bg-amber-100' },
  2: { label: 'L2', color: 'text-slate-600', bg: 'bg-slate-100' },
  3: { label: 'L3', color: 'text-amber-600', bg: 'bg-amber-50' },
  4: { label: 'L4', color: 'text-yellow-600', bg: 'bg-yellow-50' },
  5: { label: 'L5', color: 'text-cyan-600', bg: 'bg-cyan-50' },
}

const subjectEmoji: Record<SubjectType, string> = {
  math: '🔢',
  chinese: '📖',
  english: '🔤',
  review: '🧠',
}

const sizeStyles = {
  sm: 'text-[10px] w-5 h-5',
  md: 'text-xs w-6 h-6',
  lg: 'text-sm w-8 h-8',
}

export function LevelBadge({
  level,
  subject,
  size = 'md',
  className,
}: LevelBadgeProps) {
  const meta = levelMeta[level]

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full font-bold',
        meta.bg,
        meta.color,
        sizeStyles[size],
        className,
      )}
      title={`${subjectEmoji[subject]} ${meta.label}`}
    >
      {level}
    </span>
  )
}
