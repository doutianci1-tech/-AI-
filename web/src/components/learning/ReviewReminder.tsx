import { cn } from '@/lib/utils'
import type { ErrorCard as ErrorCardType } from '@/types'

interface ReviewReminderProps {
  cards: ErrorCardType[]
  onStartReview: (cardId: string) => void
  className?: string
}

export function ReviewReminder({
  cards,
  onStartReview,
  className,
}: ReviewReminderProps) {
  if (cards.length === 0) return null

  return (
    <div
      className={cn(
        'bg-warm-50 border border-warm-200 rounded-2xl p-4 animate-slide-up',
        className,
      )}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">⚡</span>
        <h3 className="text-sm font-semibold text-warm-700">闪电复查</h3>
        <span className="text-xs text-warm-500 bg-warm-100 px-2 py-0.5 rounded-full">
          {cards.length} 张
        </span>
      </div>

      <p className="text-xs text-warm-600 mb-3">
        这些卡片到了该重做的日子！来检验一下你还记得吗？
      </p>

      <div className="space-y-2">
        {cards.slice(0, 3).map((card) => (
          <button
            key={card.id}
            onClick={() => onStartReview(card.id)}
            className="w-full flex items-center justify-between bg-white rounded-xl px-3 py-2 text-left hover:bg-warm-50 transition-colors active:scale-[0.99]"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-sm truncate font-medium">{card.typeName}</span>
              <span className="text-xs text-text-tertiary flex-shrink-0">
                {card.subject === 'math' ? '🔢' : card.subject === 'chinese' ? '📖' : '🔤'}
              </span>
            </div>
            <span className="text-xs text-brand-500 font-medium flex-shrink-0 ml-2">
              开始重做 →
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
