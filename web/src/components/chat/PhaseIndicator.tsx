import { cn } from '@/lib/utils'
import { TimerDisplay } from '@/components/shared/TimerDisplay'

type PhaseValue = 'opening' | 'math' | 'break1' | 'chinese' | 'english' | 'break2' | 'review' | 'closing'
type SubjectType2 = 'math' | 'chinese' | 'english' | 'review'

interface PhaseIndicatorProps {
  phase: PhaseValue
  timeRemaining: number
  isBreak?: boolean
  className?: string
}

const phaseConfig: Record<
  PhaseValue,
  { label: string; subject: SubjectType2; emoji: string }
> = {
  opening: { label: '开场', subject: 'review', emoji: '☀️' },
  math: { label: '数学攻坚', subject: 'math', emoji: '🔢' },
  break1: { label: '休息一下', subject: 'review', emoji: '☕' },
  chinese: { label: '语文阅读', subject: 'chinese', emoji: '📖' },
  english: { label: '英语挑战', subject: 'english', emoji: '🔤' },
  break2: { label: '休息一下', subject: 'review', emoji: '☕' },
  review: { label: '归纳时间', subject: 'review', emoji: '🧠' },
  closing: { label: '收尾', subject: 'review', emoji: '🏁' },
}

const subjectColors: Record<SubjectType2, string> = {
  math: 'bg-math text-white',
  chinese: 'bg-chinese text-white',
  english: 'bg-english text-white',
  review: 'bg-review text-white',
}

export function PhaseIndicator({
  phase,
  timeRemaining,
  isBreak,
  className,
}: PhaseIndicatorProps) {
  const config = phaseConfig[phase]

  return (
    <div
      className={cn(
        'flex items-center gap-3 px-4 py-2 bg-surface-1 rounded-2xl',
        isBreak && 'bg-warm-50',
        className,
      )}
    >
      {/* 阶段胶囊 */}
      <span
        className={cn(
          'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium',
          subjectColors[config.subject],
        )}
      >
        {config.emoji}
        {config.label}
      </span>

      {/* 倒计时 */}
      <TimerDisplay
        seconds={timeRemaining}
        variant="compact"
        urgent={timeRemaining < 300}
      />
    </div>
  )
}
