import { cn } from '@/lib/utils'
import type { AlertLevel } from '@/types'

interface AlertCardProps {
  level: AlertLevel
  title: string
  message: string
  actionTaken?: string
  createdAt: Date
  resolved: boolean
  onResolve?: () => void
  className?: string
}

const levelBorders: Record<AlertLevel, string> = {
  high: 'border-l-red-500',
  mid: 'border-l-alert-500',
  low: 'border-l-warm-400',
}

const levelLabels: Record<AlertLevel, string> = {
  high: '🔴 高危',
  mid: '🟡 中危',
  low: '🟢 提醒',
}

export function AlertCard({
  level,
  title,
  message,
  actionTaken,
  createdAt,
  resolved,
  onResolve,
  className,
}: AlertCardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl shadow-card border-l-4 p-4',
        levelBorders[level],
        resolved && 'opacity-60',
        className,
      )}
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-semibold">{levelLabels[level]}</span>
        <span className="text-xs text-text-tertiary">
          {createdAt.toLocaleString('zh-CN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      <h4 className="font-semibold text-text-primary text-sm mb-1">{title}</h4>
      <p className="text-sm text-text-secondary mb-2">{message}</p>

      {actionTaken && (
        <div className="bg-surface-0 rounded-lg px-3 py-2 text-xs text-text-secondary mb-2">
          <span className="font-medium">已处理：</span>
          {actionTaken}
        </div>
      )}

      {!resolved && onResolve && (
        <button
          onClick={onResolve}
          className="text-xs font-medium text-brand-500 hover:text-brand-600 transition-colors"
        >
          标记为已处理
        </button>
      )}
    </div>
  )
}
