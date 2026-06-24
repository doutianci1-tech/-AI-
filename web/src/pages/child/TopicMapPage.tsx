import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { EmptyState } from '@/components/shared/EmptyState'
import { useAppState } from '@/hooks/AppStateProvider'
import { cn } from '@/lib/utils'
import type { SubjectType } from '@/lib/errorCards'

// ===== Subject config =====

const subjectMeta: Record<SubjectType, { label: string; emoji: string; color: string; bg: string; ring: string }> = {
  math: { label: '数学', emoji: '🔢', color: 'text-math', bg: 'bg-math/5', ring: 'ring-math/30' },
  chinese: { label: '语文', emoji: '📖', color: 'text-chinese', bg: 'bg-chinese/5', ring: 'ring-chinese/30' },
  english: { label: '英语', emoji: '🔤', color: 'text-english', bg: 'bg-english/5', ring: 'ring-english/30' },
}

// ===== Subject column =====

function SubjectColumn({
  subject,
  cards,
  onCardClick,
}: {
  subject: SubjectType
  cards: ReturnType<typeof useAppState>['errorCards']['cards']
  onCardClick: (id: string) => void
}) {
  const meta = subjectMeta[subject]
  const subjectCards = cards.filter((c) => c.subject === subject)

  if (subjectCards.length === 0) return null

  return (
    <div className="flex-1 min-w-0">
      <h3 className="text-sm font-semibold mb-3 flex items-center gap-1.5">
        <span>{meta.emoji}</span>
        <span>{meta.label}</span>
        <span className="text-text-tertiary font-normal text-xs">({subjectCards.length})</span>
      </h3>
      <div className="space-y-2">
        {subjectCards.map((card) => (
          <button
            key={card.id}
            onClick={() => onCardClick(card.id)}
            className={cn(
              'w-full text-left p-3 rounded-xl border-2 bg-white transition-all active:scale-[0.98] hover:shadow-card',
              meta.ring,
              card.status === 'graduated'
                ? 'border-success-300 ring-2 ring-success-200 bg-success-50/30'
                : card.status === 'reviewing'
                  ? 'border-warm-300'
                  : 'border-surface-2',
            )}
          >
            <div className="flex items-center gap-1.5 mb-1">
              <span className="text-xs font-medium text-text-tertiary">
                {card.typeName}
              </span>
              {card.status === 'graduated' && (
                <span className="text-xs" title="已毕业">🎓</span>
              )}
              {card.status === 'reviewing' && (
                <span className="text-xs" title="待复习">⚡</span>
              )}
            </div>
            <p className="text-sm font-medium text-text-primary leading-snug">
              {card.method}
            </p>
            {card.signalWords && (
              <p className="text-xs text-text-tertiary mt-1 truncate">
                🔍 {card.signalWords}
              </p>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}

// ===== Main page =====

export function TopicMapPage() {
  const navigate = useNavigate()
  const { errorCards, totalCardCount, graduatedCardCount, activeCardCount } = useAppState()
  const [showLegend, setShowLegend] = useState(true)

  if (totalCardCount === 0) {
    return (
      <PageContainer title="🗺️ 题型地图">
        <EmptyState
          illustration="🗺️"
          title="还没有题型地图"
          description="做错题、归纳招式、画卡片后，这里就会长出一张属于你自己的知识地图！每毕业一张卡片，地图就连起一条线🌟"
        />
      </PageContainer>
    )
  }

  return (
    <PageContainer title="🗺️ 题型地图">
      {/* Stats bar */}
      <div className="flex gap-3 mb-5 text-sm">
        <div className="bg-brand-50 text-brand-700 px-3 py-1.5 rounded-xl font-medium">
          📝 {totalCardCount} 个题型
        </div>
        <div className="bg-success-50 text-success-700 px-3 py-1.5 rounded-xl font-medium">
          🎓 {graduatedCardCount} 已毕业
        </div>
        <div className="bg-warm-50 text-warm-700 px-3 py-1.5 rounded-xl font-medium">
          🔥 {activeCardCount} 待攻克
        </div>
      </div>

      {/* Legend toggle */}
      {showLegend && (
        <div className="bg-surface-1 rounded-2xl p-4 mb-5">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-semibold text-text-primary">📖 图例</h3>
            <button
              onClick={() => setShowLegend(false)}
              className="text-xs text-text-tertiary hover:text-text-secondary"
            >
              收起
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs text-text-secondary">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded border-2 border-success-300 bg-success-50" />
              🎓 已毕业 — 这招彻底掌握了！
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded border-2 border-warm-300 bg-white" />
              ⚡ 待复习 — 还没完全拿下
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded border-2 border-surface-2 bg-white" />
              📝 学习中 — 刚归纳的新招式
            </div>
          </div>
          <p className="text-xs text-text-tertiary mt-3">
            💡 这是你的<b>知识地图</b>。每个方块都是你归纳过的一个题型。
            每当一个题型毕业，地图就连起一条线——到最后，整张地图都连通了，就是你的"毕业作品"！
          </p>
        </div>
      )}

      {!showLegend && (
        <button
          onClick={() => setShowLegend(true)}
          className="text-xs text-brand-500 mb-3 block"
        >
          📖 显示图例
        </button>
      )}

      {/* Three-column grid */}
      <div className="flex gap-4">
        {(['math', 'chinese', 'english'] as SubjectType[]).map((subj) => (
          <SubjectColumn
            key={subj}
            subject={subj}
            cards={errorCards.cards}
            onCardClick={(id) => navigate(`/cards/${id}`)}
          />
        ))}
      </div>
    </PageContainer>
  )
}
