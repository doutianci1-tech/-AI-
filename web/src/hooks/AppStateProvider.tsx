/**
 * AppStateProvider — 全局应用状态
 *
 * 组合 SessionContext + 错题卡片 + 粗心账 + 难度。
 * 所有状态通过 React Context 向下传递，各页面按需消费。
 *
 * 数据库接入后，只需替换此 Provider 内部的存储层即可。
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { useSession, type SessionPhase, type PhaseInfo, getSecondSubject } from './useSession'
import {
  createPointsState,
  awardPoints,
  checkin,
  redeemReward,
  calcRewardProgress,
  canRedeem,
  type PointsState,
  type PointsAction,
  type RewardType,
} from '@/lib/points'
import {
  createErrorCardsState,
  createCard,
  getTodayRedoCards,
  handleRedoResult,
  getCardsBySubject,
  getActiveCardCount,
  getGraduatedCount,
  getTotalCardCount,
  filterCardsByStatus,
  type ErrorCardsState,
  type ErrorCardData,
  type CardStatus,
  type SubjectType,
} from '@/lib/errorCards'
import {
  createCarelessLedgerState,
  recordCareless,
  getCurrentWeekSummary,
  getLastWeekSummary,
  getWeekOverWeekChange,
  generateCarelessReport,
  type CarelessLedgerState,
  type WeeklyCarelessSummary,
} from '@/lib/carelessLedger'
import {
  createDifficultyState,
  recordResult,
  setMoodDowngrade,
  clearMoodDowngrade,
  getLevel,
  getEffectiveLevel,
  type DifficultyState,
  type DifficultyLevel,
  type SubjectKey,
} from '@/lib/difficulty'

// ===== 完整应用状态 =====

export interface AppState {
  // 会话
  currentPhase: SessionPhase
  phaseInfo: PhaseInfo
  timeRemaining: number
  totalElapsed: number
  dayNumber: number
  completed: boolean
  isOverTime: boolean
  advancePhase: () => void
  pause: () => void
  resume: () => void
  formatTimeRemaining: () => string
  getSecondSubject: () => 'chinese' | 'english'

  // 积分
  points: PointsState
  addPoints: (action: PointsAction) => void
  doCheckin: () => void
  doRedeem: (reward: RewardType) => { success: boolean; message: string }
  rewardProgress: { milkTea: number; bbq: number; puppy: number }
  redeemableRewards: RewardType[]

  // 错题卡片
  errorCards: ErrorCardsState
  addErrorCard: (data: {
    subject: SubjectType
    typeName: string
    method: string
    signalWords: string
    selfProblem?: string
    problemId: string
  }) => ErrorCardData
  redoCardResult: (cardId: string, correct: boolean) => { graduated: boolean }
  todayRedoCards: ErrorCardData[]
  cardsBySubject: (subject: SubjectType) => ErrorCardData[]
  activeCardCount: number
  graduatedCardCount: number
  totalCardCount: number
  filterCards: (status: CardStatus | 'all') => ErrorCardData[]

  // 粗心账
  carelessLedger: CarelessLedgerState
  addCarelessEntry: (data: { subject: string; problemId: string; pointsLost?: number }) => void
  currentWeekCareless: WeeklyCarelessSummary
  lastWeekCareless: WeeklyCarelessSummary
  carelessChange: number
  carelessReport: string

  // 难度
  difficulty: DifficultyState
  recordProblemResult: (
    subject: SubjectKey,
    result: { correct: boolean; isCareless: boolean },
  ) => { levelChanged: boolean; newLevel: DifficultyLevel; oldLevel: DifficultyLevel }
  getSubjectLevel: (subject: SubjectKey) => DifficultyLevel
  getEffectiveSubjectLevel: (subject: SubjectKey) => DifficultyLevel
  onMoodDowngrade: (subject: SubjectKey, downgrade: boolean) => void
  onClearMoodDowngrade: () => void
}

const AppStateContext = createContext<AppState | null>(null)

// ===== Provider =====

export function AppStateProvider({ children }: { children: ReactNode }) {
  // --- 会话 ---
  const [dayNumber] = useState(1)
  const {
    state,
    phaseInfo,
    advancePhase,
    pause,
    resume,
    formatTimeRemaining,
    isOverTime,
  } = useSession({ dayNumber, autoStart: true })

  // --- 积分 ---
  const [points, setPoints] = useState<PointsState>(createPointsState())
  const addPoints = useCallback((action: PointsAction) => {
    setPoints((prev) => awardPoints(prev, action))
  }, [])
  const doCheckin = useCallback(() => {
    const today = new Date().toISOString().split('T')[0]
    setPoints((prev) => checkin(prev, today))
  }, [])
  const doRedeem = useCallback(
    (reward: RewardType) => {
      const result = redeemReward(points, reward)
      if (result.success) setPoints(result.state)
      return result
    },
    [points],
  )
  const rewardProgress = calcRewardProgress(points)
  const redeemableRewards = canRedeem(points)

  // --- 错题卡片 ---
  const [errorCards, setErrorCards] = useState<ErrorCardsState>(createErrorCardsState())
  const addErrorCard = useCallback(
    (data: Parameters<typeof createCard>[1]) => {
      const { state: newState, card } = createCard(errorCards, data)
      setErrorCards(newState)
      return card
    },
    [errorCards],
  )
  const redoCardResult = useCallback(
    (cardId: string, correct: boolean) => {
      const { state: newState, graduated } = handleRedoResult(errorCards, cardId, correct)
      setErrorCards(newState)
      return { graduated }
    },
    [errorCards],
  )
  const todayRedoCards = getTodayRedoCards(errorCards)
  const activeCardCount = getActiveCardCount(errorCards)
  const graduatedCardCount = getGraduatedCount(errorCards)
  const totalCardCount = getTotalCardCount(errorCards)

  const cardsBySubject = useCallback(
    (subject: SubjectType) => getCardsBySubject(errorCards, subject),
    [errorCards],
  )
  const filterCards = useCallback(
    (status: CardStatus | 'all') => filterCardsByStatus(errorCards, status),
    [errorCards],
  )

  // --- 粗心账 ---
  const [carelessLedger, setCarelessLedger] = useState<CarelessLedgerState>(
    createCarelessLedgerState(),
  )
  const addCarelessEntry = useCallback(
    (data: { subject: string; problemId: string; pointsLost?: number }) => {
      setCarelessLedger((prev) => recordCareless(prev, data))
    },
    [],
  )
  const currentWeekCareless = getCurrentWeekSummary(carelessLedger)
  const lastWeekCareless = getLastWeekSummary(carelessLedger)
  const carelessChange = getWeekOverWeekChange(carelessLedger)
  const carelessReport = generateCarelessReport(carelessLedger)

  // --- 难度 ---
  const [difficulty, setDifficulty] = useState<DifficultyState>(createDifficultyState())
  const recordProblemResult = useCallback(
    (subject: SubjectKey, result: { correct: boolean; isCareless: boolean }) => {
      const outcome = recordResult(difficulty, subject, result)
      setDifficulty(outcome.state)
      return {
        levelChanged: outcome.levelChanged,
        newLevel: outcome.newLevel,
        oldLevel: outcome.oldLevel,
      }
    },
    [difficulty],
  )
  const onMoodDowngrade = useCallback(
    (subject: SubjectKey, downgrade: boolean) => {
      setDifficulty((prev) => setMoodDowngrade(prev, subject, downgrade))
    },
    [],
  )
  const onClearMoodDowngrade = useCallback(() => {
    setDifficulty((prev) => clearMoodDowngrade(prev))
  }, [])

  const value: AppState = {
    currentPhase: state.currentPhase,
    phaseInfo,
    timeRemaining: state.timeRemaining,
    totalElapsed: state.totalElapsed,
    dayNumber,
    completed: state.completed,
    isOverTime,
    advancePhase,
    pause,
    resume,
    formatTimeRemaining,
    getSecondSubject: () => getSecondSubject(dayNumber),

    points,
    addPoints,
    doCheckin,
    doRedeem,
    rewardProgress,
    redeemableRewards,

    errorCards,
    addErrorCard,
    redoCardResult,
    todayRedoCards,
    cardsBySubject,
    activeCardCount,
    graduatedCardCount,
    totalCardCount,
    filterCards,

    carelessLedger,
    addCarelessEntry,
    currentWeekCareless,
    lastWeekCareless,
    carelessChange,
    carelessReport,

    difficulty,
    recordProblemResult,
    getSubjectLevel: (s) => getLevel(difficulty, s),
    getEffectiveSubjectLevel: (s) => getEffectiveLevel(difficulty, s),
    onMoodDowngrade,
    onClearMoodDowngrade,
  }

  return (
    <AppStateContext.Provider value={value}>
      {children}
    </AppStateContext.Provider>
  )
}

// ===== Hook =====

export function useAppState(): AppState {
  const ctx = useContext(AppStateContext)
  if (!ctx) throw new Error('useAppState 必须在 <AppStateProvider> 内使用')
  return ctx
}
