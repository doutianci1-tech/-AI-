import { ErrorCard } from './ErrorCard'
import type { SubjectType, CardStatus } from '@/types'
import { cn } from '@/lib/utils'
import { EmptyState } from '@/components/shared/EmptyState'

interface ErrorCardData {
  id: string
  typeName: string
  method: string
  signalWords: string
  selfProblem?: string
  subject: SubjectType
  status: CardStatus
}

interface ErrorCardGalleryProps {
  cards: ErrorCardData[]
  subjectFilter?: SubjectType | 'all'
  statusFilter?: CardStatus | 'all'
  onCardClick: (cardId: string) => void
  className?: string
}

export function ErrorCardGallery({
  cards,
  onCardClick,
  className,
}: ErrorCardGalleryProps) {
  if (cards.length === 0) {
    return (
      <EmptyState
        illustration="cards"
        title="还没有错题卡片"
        description="做错题并完成三步归纳后，卡片就会出现在这里！每一张卡片都是一个被拿下的关卡 💪"
      />
    )
  }

  return (
    <div
      className={cn(
        'grid gap-4',
        'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
        className,
      )}
    >
      {cards.map((card) => (
        <ErrorCard
          key={card.id}
          typeName={card.typeName}
          method={card.method}
          signalWords={card.signalWords}
          selfProblem={card.selfProblem}
          subject={card.subject}
          status={card.status}
          onClick={() => onCardClick(card.id)}
        />
      ))}
    </div>
  )
}
