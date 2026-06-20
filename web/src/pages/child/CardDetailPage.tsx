import { useParams } from 'react-router-dom'
import { PageContainer } from '@/components/layout/PageContainer'
import { Badge } from '@/components/shared/Badge'
import { CelebrationOverlay } from '@/components/gamification/CelebrationOverlay'
import { useAppState } from '@/hooks/AppStateProvider'
import { useState } from 'react'
import { cn } from '@/lib/utils'
import type { CardStatus } from '@/lib/errorCards'

const subjectConfig: Record<string, { label: string; color: string; emoji: string }> = {
  math: { label: '数学', color: 'border-math bg-math/5', emoji: '🔢' },
  chinese: { label: '语文', color: 'border-chinese bg-chinese/5', emoji: '📖' },
  english: { label: '英语', color: 'border-english bg-english/5', emoji: '🔤' },
}

const statusMeta: Record<CardStatus, { label: string; variant: 'default' | 'success' | 'warning' }> = {
  learning: { label: '学习中', variant: 'default' },
  reviewing: { label: '待复习', variant: 'warning' },
  graduated: { label: '已毕业 🎓', variant: 'success' },
}

export function CardDetailPage() {
  const { cardId } = useParams<{ cardId: string }>()
  const { errorCards, redoCardResult, addPoints } = useAppState()
  const [showCelebrate, setShowCelebrate] = useState(false)
  const [celebrateMsg, setCelebrateMsg] = useState('')

  const card = errorCards.cards.find((c) => c.id === cardId)

  if (!card) {
    return (
      <PageContainer title="卡片详情">
        <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
          <span className="text-4xl mb-4">🔍</span>
          <p className="text-lg font-medium">找不到这张卡片</p>
          <p className="text-sm text-text-tertiary mt-1">可能已经被移除了</p>
        </div>
      </PageContainer>
    )
  }

  const config = subjectConfig[card.subject] || subjectConfig.math

  function handleRedo(correct: boolean) {
    const { graduated } = redoCardResult(card!.id, correct)

    if (correct && graduated) {
      addPoints('card_graduated')
      setCelebrateMsg('🎓 卡片毕业！+8 积分！这招你已经彻底拿下了～')
      setShowCelebrate(true)
    } else if (!correct) {
      addPoints('induction_done')
      setCelebrateMsg('💪 没关系，重新归纳一次印象更深！+5 积分')
      setShowCelebrate(true)
    }
  }

  const isGraduated = card.status === 'graduated'

  return (
    <PageContainer title="卡片详情">
      {/* 状态 + 学科 */}
      <div className="flex items-center gap-2 mb-4">
        <Badge variant={statusMeta[card.status].variant}>
          {statusMeta[card.status].label}
        </Badge>
        <span className="text-sm text-text-secondary">
          {config.emoji} {config.label}
        </span>
        {isGraduated && card.graduatedAt && (
          <span className="text-xs text-text-tertiary ml-auto">
            毕业日：{card.graduatedAt}
          </span>
        )}
      </div>

      {/* 四格卡片 */}
      <div
        className={cn(
          'rounded-2xl border-2 p-5 space-y-4',
          config.color,
          isGraduated && 'ring-2 ring-warm-400 ring-offset-2',
        )}
      >
        {/* ① 题型名 */}
        <Quadrant
          icon="🏷️"
          label="题型名"
          value={card.typeName}
          hint="（你给这类题起的名字）"
        />

        {/* ② 招式 */}
        <Quadrant
          icon="⚔️"
          label="招式"
          value={card.method}
          hint="（一句话总结解题方法）"
        />

        {/* ③ 识别信号 */}
        <Quadrant
          icon="🔍"
          label="识别信号"
          value={card.signalWords}
          hint="（题目出现什么词就用这招）"
        />

        {/* ④ 自出题 */}
        {card.selfProblem && (
          <Quadrant
            icon="✏️"
            label="自己出的同类题"
            value={card.selfProblem}
          />
        )}
      </div>

      {/* 重做按钮（仅未毕业卡片） */}
      {!isGraduated && (
        <div className="mt-6 space-y-3">
          <p className="text-sm text-text-secondary text-center">
            ⚡ 闪电重做：不看答案，从头做一遍
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => handleRedo(true)}
              className="flex-1 py-3 rounded-2xl bg-success-500 text-white font-semibold text-base hover:bg-success-600 transition-colors active:scale-[0.98]"
            >
              ✅ 我做对了
            </button>
            <button
              onClick={() => handleRedo(false)}
              className="flex-1 py-3 rounded-2xl bg-alert-50 text-alert-500 border border-alert-200 font-semibold text-base hover:bg-alert-100 transition-colors active:scale-[0.98]"
            >
              🔄 需要再练
            </button>
          </div>
        </div>
      )}

      {/* 时间线 */}
      <div className="mt-6 bg-surface-1 rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-text-primary mb-3">📅 时间线</h3>
        <div className="space-y-2 text-sm text-text-secondary">
          <TimelineItem label="创建" date={card.createdAt} />
          {card.lastReviewedAt && (
            <TimelineItem label={`第 ${card.reviewCount} 次复习`} date={card.lastReviewedAt} />
          )}
        </div>
      </div>

      {showCelebrate && (
        <CelebrationOverlay
          type="card-graduated"
          message={celebrateMsg}
          onDismiss={() => setShowCelebrate(false)}
        />
      )}
    </PageContainer>
  )
}

/** 四格中的一格 */
function Quadrant({
  icon,
  label,
  value,
  hint,
}: {
  icon: string
  label: string
  value: string
  hint?: string
}) {
  return (
    <div>
      <p className="text-xs font-medium text-text-tertiary mb-1">
        {icon} {label}
        {hint && <span className="text-text-tertiary/60">{hint}</span>}
      </p>
      <p className="text-base font-medium text-text-primary">{value}</p>
    </div>
  )
}

/** 时间线条目 */
function TimelineItem({ label, date }: { label: string; date: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-2 h-2 rounded-full bg-brand-400 flex-shrink-0" />
      <span className="text-text-tertiary">{label}</span>
      <span className="text-text-secondary">{date}</span>
    </div>
  )
}
