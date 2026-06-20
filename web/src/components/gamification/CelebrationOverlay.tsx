import { useEffect, useState } from 'react'
import { cn } from '@/lib/utils'

interface CelebrationOverlayProps {
  type: 'task-done' | 'card-graduated' | 'streak-milestone' | 'level-up'
  message: string
  pointsEarned?: number
  onDismiss: () => void
  className?: string
}

const config = {
  'task-done': { emoji: '✅', color: 'text-success-500', bg: 'bg-success-50' },
  'card-graduated': {
    emoji: '🎓',
    color: 'text-warm-500',
    bg: 'bg-warm-50',
  },
  'streak-milestone': {
    emoji: '🔥',
    color: 'text-warm-500',
    bg: 'bg-warm-50',
  },
  'level-up': { emoji: '⬆️', color: 'text-brand-500', bg: 'bg-brand-50' },
}

export function CelebrationOverlay({
  type,
  message,
  pointsEarned,
  onDismiss,
  className,
}: CelebrationOverlayProps) {
  const [visible, setVisible] = useState(false)
  const meta = config[type]

  useEffect(() => {
    // 延迟一帧触发动画
    requestAnimationFrame(() => setVisible(true))

    // 2秒后自动消失
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(onDismiss, 300) // 等淡出动画结束
    }, 2000)

    return () => clearTimeout(timer)
  }, [onDismiss])

  return (
    <div
      className={cn(
        'fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-300',
        visible ? 'opacity-100' : 'opacity-0',
        className,
      )}
      onClick={onDismiss}
    >
      {/* 半透明遮罩 */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />

      {/* 庆祝卡片 */}
      <div
        className={cn(
          'relative rounded-2xl p-6 shadow-modal text-center mx-6 max-w-xs animate-scale-in',
          meta.bg,
        )}
      >
        <div className="text-5xl mb-3">{meta.emoji}</div>
        <p className={cn('text-lg font-semibold mb-1', meta.color)}>{message}</p>
        {pointsEarned !== undefined && (
          <p className="text-sm font-medium text-warm-600">
            ⭐ +{pointsEarned} 积分
          </p>
        )}

        {/* 简易彩纸效果（CSS） */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-2xl">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-2 h-2 rounded-full opacity-50"
              style={{
                background: ['#F59E0B', '#8B5CF6', '#10B981', '#EC4899', '#6366F1', '#06B6D4'][i],
                top: `${Math.random() * 100}%`,
                left: `${Math.random() * 100}%`,
                animation: `scaleIn 600ms ease-out ${i * 100}ms both`,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
