import type { SubjectType, CardStatus } from '@/types'
import { cn } from '@/lib/utils'
import { Badge } from '@/components/shared/Badge'

interface ErrorCardProps {
  typeName: string
  method: string
  signalWords: string
  selfProblem?: string
  subject: SubjectType
  status: CardStatus
  onClick?: () => void
  className?: string
}

const subjectColors: Record<SubjectType, string> = {
  math: 'border-math',
  chinese: 'border-chinese',
  english: 'border-english',
  review: 'border-review',
}

const statusMeta: Record<
  CardStatus,
  { label: string; variant: 'default' | 'success' | 'warning' }
> = {
  learning: { label: '学习中', variant: 'default' },
  reviewing: { label: '待复习', variant: 'warning' },
  graduated: { label: '已毕业 🎓', variant: 'success' },
}

export function ErrorCard({
  typeName,
  method,
  signalWords,
  selfProblem,
  subject,
  status,
  onClick,
  className,
}: ErrorCardProps) {
  const isGraduated = status === 'graduated'

  return (
    <button
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl shadow-card border-t-4 p-4 text-left w-full transition-all hover:shadow-elevated active:scale-[0.99]',
        subjectColors[subject],
        isGraduated && 'border-warm-400 ring-1 ring-warm-200',
        className,
      )}
    >
      {/* 状态徽章 + 标题 */}
      <div className="flex items-center justify-between mb-3">
        <Badge variant={statusMeta[status].variant} size="sm">
          {statusMeta[status].label}
        </Badge>
      </div>

      {/* 四格内容（简化为竖向排列在迷你卡片中） */}
      <h4 className="text-base font-semibold text-text-primary mb-2">{typeName}</h4>

      <div className="space-y-2 text-sm">
        <div className="flex gap-2">
          <span className="text-text-tertiary flex-shrink-0">⚔️</span>
          <span className="text-text-secondary">{method}</span>
        </div>
        <div className="flex gap-2">
          <span className="text-text-tertiary flex-shrink-0">🔍</span>
          <span className="text-text-secondary">{signalWords}</span>
        </div>
        {selfProblem && (
          <div className="flex gap-2">
            <span className="text-text-tertiary flex-shrink-0">✏️</span>
            <span className="text-text-secondary italic">"{selfProblem}"</span>
          </div>
        )}
      </div>

      {/* 毕业金箔效果 */}
      {isGraduated && (
        <div className="absolute top-0 right-0 text-2xl opacity-30 pointer-events-none select-none">
          ⭐
        </div>
      )}
    </button>
  )
}
