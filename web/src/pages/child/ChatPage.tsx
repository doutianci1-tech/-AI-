import { useMemo } from 'react'
import { ChatView } from '@/components/chat/ChatView'
import { useSessionContext } from '@/hooks/SessionContext'
import { DEFAULT_STUDENT } from '@/lib/types'
import type { SessionContext } from '@/lib/types'
import type { SessionPhase } from '@/hooks/useSession'

/** 将 SessionPhase 映射为 prompt 的 PhaseType */
function toPromptPhase(phase: SessionPhase): SessionContext['phase'] {
  if (phase === 'break1' || phase === 'break2') return 'review' // 休息时无对话
  if (phase === 'chinese' || phase === 'english') return phase
  if (phase === 'math' || phase === 'opening' || phase === 'review' || phase === 'closing') {
    return phase
  }
  return 'opening'
}

export function ChatPage() {
  const {
    currentPhase,
    dayNumber,
    points,
    rewardProgress,
  } = useSessionContext()

  // 从全局会话状态构建 API 所需的上下文
  const context: SessionContext = useMemo(
    () => ({
      phase: toPromptPhase(currentPhase),
      date: new Date().toISOString().split('T')[0],
      dayNumber,
      totalPoints: points.totalPoints,
      streakDays: points.streakDays,
      mathLevel: 3,
      chineseLevel: 3,
      englishLevel: 3,
      todayRedoCards: [],
      todayPointsEarned: points.todayEarned,
      carelessPointsThisWeek: 0,
      rewardProgress,
    }),
    [currentPhase, dayNumber, points, rewardProgress],
  )

  return (
    <ChatView
      student={DEFAULT_STUDENT}
      context={context}
      className="h-[calc(100dvh-40px)]"
    />
  )
}
