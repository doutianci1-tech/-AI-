import { cn } from '@/lib/utils'

interface TimerDisplayProps {
  seconds: number
  variant?: 'compact' | 'full'
  urgent?: boolean // 最后5分钟
  className?: string
}

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60)
  const s = totalSeconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

export function TimerDisplay({
  seconds,
  variant = 'compact',
  urgent = false,
  className,
}: TimerDisplayProps) {
  if (variant === 'compact') {
    return (
      <span
        className={cn(
          'font-mono tabular-nums text-sm',
          urgent ? 'text-alert-500 font-semibold' : 'text-text-secondary',
          className,
        )}
      >
        {formatTime(seconds)}
      </span>
    )
  }

  // full: 环形进度
  const totalPhaseSeconds = 30 * 60 // 假设30分钟为一个阶段
  const progress = Math.max(0, Math.min(1, seconds / totalPhaseSeconds))
  const circumference = 2 * Math.PI * 28 // r=28
  const dashOffset = circumference * (1 - progress)

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          className="text-surface-2"
        />
        <circle
          cx="32"
          cy="32"
          r="28"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          className={urgent ? 'text-alert-500' : 'text-brand-500'}
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: dashOffset,
            transition: 'stroke-dashoffset 1s linear',
          }}
        />
      </svg>
      <span
        className={cn(
          'absolute font-mono text-sm font-semibold tabular-nums',
          urgent ? 'text-alert-500' : 'text-text-primary',
        )}
      >
        {formatTime(seconds)}
      </span>
    </div>
  )
}
