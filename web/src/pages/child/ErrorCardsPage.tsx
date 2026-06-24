import { useState } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { ErrorCard } from '@/components/learning/ErrorCard'
import { EmptyState } from '@/components/shared/EmptyState'
import { useAppState } from '@/hooks/AppStateProvider'
import { useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'
import type { SubjectType, CardStatus } from '@/lib/errorCards'

type FilterSubject = SubjectType | 'all'
type FilterStatus = CardStatus | 'all'

export function ErrorCardsPage() {
  const navigate = useNavigate()
  const {
    errorCards,
    cardsBySubject,
    activeCardCount,
    graduatedCardCount,
    totalCardCount,
  } = useAppState()

  const [subjectFilter, setSubjectFilter] = useState<FilterSubject>('all')
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all')

  // 先按学科筛选，再按状态筛选
  let filtered = subjectFilter === 'all' ? errorCards.cards : cardsBySubject(subjectFilter)
  if (statusFilter !== 'all') {
    filtered = filtered.filter((c) => c.status === statusFilter)
  }

  const subjectTabs: { key: FilterSubject; label: string }[] = [
    { key: 'all', label: '全部' },
    { key: 'math', label: '🔢 数学' },
    { key: 'chinese', label: '📖 语文' },
    { key: 'english', label: '🔤 英语' },
  ]

  const statusTabs: { key: FilterStatus; label: string }[] = [
    { key: 'all', label: `全部 (${totalCardCount})` },
    { key: 'learning', label: `学习中 (${activeCardCount})` },
    { key: 'graduated', label: `已毕业 (${graduatedCardCount})` },
  ]

  return (
    <PageContainer title="📇 我的错题本">
      {/* 统计条 */}
      <div className="flex gap-4 mb-4 text-sm">
        <div className="bg-brand-50 text-brand-700 px-3 py-1.5 rounded-xl font-medium">
          📝 {totalCardCount} 张卡片
        </div>
        <div className="bg-warm-50 text-warm-700 px-3 py-1.5 rounded-xl font-medium">
          🔥 {activeCardCount} 待攻克
        </div>
        <div className="bg-success-50 text-success-700 px-3 py-1.5 rounded-xl font-medium">
          🎓 {graduatedCardCount} 已毕业
        </div>
      </div>

      {/* 题型地图入口 */}
      {totalCardCount > 0 && (
        <button
          onClick={() => navigate('/topic-map')}
          className="w-full mb-4 p-3 rounded-xl bg-gradient-to-r from-brand-100 to-warm-50 border border-brand-200 text-sm font-medium text-brand-700 hover:from-brand-200 hover:to-warm-100 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
        >
          🗺️ 查看题型地图
          <span className="text-xs text-text-tertiary font-normal">
            — 看看你的知识领地！
          </span>
        </button>
      )}

      {/* 学科筛选 */}
      <div className="flex gap-2 mb-3 overflow-x-auto">
        {subjectTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setSubjectFilter(tab.key)}
            className={cn(
              'px-3 py-1.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors',
              subjectFilter === tab.key
                ? 'bg-brand-100 text-brand-700'
                : 'bg-surface-1 text-text-secondary hover:bg-surface-2',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 状态筛选 */}
      <div className="flex gap-2 mb-5 overflow-x-auto">
        {statusTabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={cn(
              'px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors',
              statusFilter === tab.key
                ? 'bg-surface-2 text-text-primary'
                : 'text-text-tertiary hover:text-text-secondary',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* 卡片列表 */}
      {filtered.length === 0 ? (
        <EmptyState
          illustration="📝"
          title="还没有错题卡片"
          description={
            totalCardCount === 0
              ? '做错题并完成三步归纳后，卡片就会出现在这里！每一张卡片都是一个被拿下的关卡 💪'
              : '当前筛选条件下没有卡片～'
          }
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((card) => (
            <ErrorCard
              key={card.id}
              subject={card.subject}
              typeName={card.typeName}
              method={card.method}
              signalWords={card.signalWords}
              selfProblem={card.selfProblem}
              status={card.status}
              onClick={() => navigate(`/cards/${card.id}`)}
            />
          ))}
        </div>
      )}
    </PageContainer>
  )
}
