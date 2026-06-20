import { cn } from '@/lib/utils'

type Illustration = 'cards' | 'rewards' | 'reports' | 'search'

const illustrations: Record<Illustration, string> = {
  cards: '📝',
  rewards: '🎁',
  reports: '📊',
  search: '🔍',
}

interface EmptyStateProps {
  illustration?: Illustration | string
  title: string
  description?: string
  action?: { label: string; onClick: () => void }
  className?: string
}

export function EmptyState({
  illustration = 'cards',
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  const emoji = illustrations[illustration as Illustration] || illustration

  return (
    <div className={cn('flex flex-col items-center justify-center py-16 px-6 text-center', className)}>
      <span className="text-5xl mb-4">{emoji}</span>
      <h3 className="text-lg font-medium text-text-primary mb-1">{title}</h3>
      {description && (
        <p className="text-sm text-text-secondary max-w-xs">{description}</p>
      )}
      {action && (
        <button
          onClick={action.onClick}
          className="mt-5 px-5 py-2.5 rounded-xl bg-brand-500 text-white font-semibold text-sm hover:bg-brand-600 transition-colors active:scale-[0.98]"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
