import { ChevronLeft } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { SubjectType } from '@/types'

interface TopBarProps {
  phase?: { name: string; subject: SubjectType }
  timeRemaining?: number
  timerDisplay?: string
  isBreak?: boolean
  points: number
  streak: number
  variant: 'compact' | 'full'
  onBack?: () => void
}

const subjectColors: Record<SubjectType, string> = {
  math: 'bg-math text-white',
  chinese: 'bg-chinese text-white',
  english: 'bg-english text-white',
  review: 'bg-review text-white',
}

export function TopBar({
  phase,
  timerDisplay,
  isBreak,
  points,
  streak,
  variant,
}: TopBarProps) {
  const navigate = useNavigate()

  return (
    <header
      className={`sticky top-0 z-40 flex items-center bg-dark-900 text-white ${
        variant === 'compact' ? 'h-10 px-3 gap-2' : 'h-14 px-4 gap-3'
      }`}
    >
      {/* 返回按钮 */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-white/10 transition-colors"
        aria-label="返回"
      >
        <ChevronLeft size={20} />
      </button>

      {/* 阶段胶囊 */}
      {phase && (
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isBreak ? 'bg-warm-400 text-dark-900' : subjectColors[phase.subject]
          }`}
        >
          {phase.name}
        </span>
      )}

      {/* 倒计时 */}
      {timerDisplay && (
        <span
          className={`text-sm font-mono tabular-nums ${
            isBreak ? 'text-warm-300' : 'text-white/80'
          }`}
        >
          {timerDisplay}
        </span>
      )}

      {/* 标题（非紧凑模式） */}
      {variant === 'full' && (
        <h1 className="text-base font-semibold flex-1 truncate">小语AI学习搭子</h1>
      )}

      {/* 右侧：积分 + 连续打卡 */}
      <div className="ml-auto flex items-center gap-3">
        <span className="flex items-center gap-1 text-sm">
          <span className="text-warm-400">⭐</span>
          {points}
        </span>
        {streak > 0 && (
          <span className="flex items-center gap-1 text-sm">
            <span className="text-warm-500">🔥</span>
            {streak}天
          </span>
        )}
      </div>
    </header>
  )
}
