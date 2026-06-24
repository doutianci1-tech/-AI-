import { useMemo, useCallback } from 'react'
import { ChatView, type JudgeResult } from '@/components/chat/ChatView'
import { useAppState } from '@/hooks/AppStateProvider'
import { DEFAULT_STUDENT } from '@/lib/types'
import type { SessionContext } from '@/lib/types'
import type { SessionPhase } from '@/hooks/useSession'
import type { SubjectKey } from '@/lib/difficulty'

/** Map SessionPhase to prompt PhaseType */
function toPromptPhase(phase: SessionPhase): SessionContext['phase'] {
  if (phase === 'break1' || phase === 'break2') return 'review'
  if (phase === 'chinese' || phase === 'english') return phase
  if (phase === 'math' || phase === 'opening' || phase === 'review' || phase === 'closing') {
    return phase
  }
  return 'opening'
}

/** Map subject string to SubjectKey for difficulty tracking */
function toSubjectKey(subject: string): SubjectKey {
  if (subject === 'chinese') return 'chinese'
  if (subject === 'english') return 'english'
  return 'math'
}

export function ChatPage() {
  const {
    currentPhase,
    dayNumber,
    points,
    rewardProgress,
    difficulty,
    todayRedoCards,
    addPoints,
    addErrorCard,
    addCarelessEntry,
    recordProblemResult,
  } = useAppState()

  // Build API context from global state (use REAL values, not hardcoded)
  const context: SessionContext = useMemo(
    () => ({
      phase: toPromptPhase(currentPhase),
      date: new Date().toISOString().split('T')[0],
      dayNumber,
      totalPoints: points.totalPoints,
      streakDays: points.streakDays,
      mathLevel: difficulty.subjects.math.level,
      chineseLevel: difficulty.subjects.chinese.level,
      englishLevel: difficulty.subjects.english.level,
      todayRedoCards: todayRedoCards.map((c) => c.typeName),
      todayPointsEarned: points.todayEarned,
      carelessPointsThisWeek: 0,
      rewardProgress,
    }),
    [currentPhase, dayNumber, points, rewardProgress, difficulty, todayRedoCards],
  )

  /** Handle judged answer — wire to AppState methods */
  const handleAnswerJudged = useCallback(
    (result: JudgeResult) => {
      const subjectKey = toSubjectKey(result.subject)

      if (result.correct) {
        // Correct answer: +2 points, record result
        addPoints('answer_correct')
        recordProblemResult(subjectKey, { correct: true, isCareless: false })
      } else if (result.errorType === 'careless') {
        // Careless mistake: record to careless ledger + difficulty
        addPoints('answer_correct') // still earned points for trying
        addCarelessEntry({ subject: result.subject, problemId: `problem-${Date.now()}` })
        recordProblemResult(subjectKey, { correct: false, isCareless: true })
      } else {
        // True "don't know": create error card trigger + record difficulty
        recordProblemResult(subjectKey, { correct: false, isCareless: false })

        // Auto-create a placeholder error card (user will fill in the 4-grid later)
        addErrorCard({
          subject: result.subject,
          typeName: '待归纳', // placeholder — will be refined during induction
          method: '待归纳',
          signalWords: '待归纳',
          problemId: `problem-${Date.now()}`,
        })

        addPoints('induction_done') // +5 for starting induction
      }
    },
    [addPoints, addErrorCard, addCarelessEntry, recordProblemResult],
  )

  return (
    <ChatView
      student={DEFAULT_STUDENT}
      context={context}
      onAnswerJudged={handleAnswerJudged}
      className="h-[calc(100dvh-40px)]"
    />
  )
}
