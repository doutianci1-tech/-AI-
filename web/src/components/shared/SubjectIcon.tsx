import type { SubjectType } from '@/types'
import { cn } from '@/lib/utils'

interface SubjectIconProps {
  subject: SubjectType
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const subjectMeta: Record<
  SubjectType,
  { emoji: string; label: string; bg: string }
> = {
  math: { emoji: '🔢', label: '数学', bg: 'bg-math' },
  chinese: { emoji: '📖', label: '语文', bg: 'bg-chinese' },
  english: { emoji: '🔤', label: '英语', bg: 'bg-english' },
  review: { emoji: '🧠', label: '归纳', bg: 'bg-review' },
}

const sizeStyles = {
  sm: 'w-6 h-6 text-xs',
  md: 'w-8 h-8 text-sm',
  lg: 'w-10 h-10 text-base',
}

export function SubjectIcon({ subject, size = 'md', className }: SubjectIconProps) {
  const meta = subjectMeta[subject]

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-lg text-white',
        meta.bg,
        sizeStyles[size],
        className,
      )}
      title={meta.label}
      aria-label={meta.label}
    >
      {meta.emoji}
    </span>
  )
}
