/**
 * AppStateProvider — 全局应用状态
 *
 * 组合 SessionContext + 积分 + 错题卡片 + 粗心账 + 难度 + 提醒 + 报告。
 * 所有状态通过 React Context 向下传递，各页面按需消费。
 *
 * 数据库接入后，只需替换此 Provider 内部的存储层即可。
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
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
import {
  createAlertsState,
  checkAlertTriggers,
  applyAlerts,
  resolveAlert,
  getUnresolvedAlerts,
  getAlertsByLevel,
  type AlertsState,
} from '@/lib/alerts'
import { recordMood, type DailyStats } from '@/lib/reports'
import type { Alert, MoodScore } from '@/types'

// ===== localStorage keys =====

const STORAGE_KEYS = {
  points: 'xiaoyu_points',
  errorCards: 'xiaoyu_error_cards',
  carelessLedger: 'xiaoyu_careless_ledger',
  difficulty: 'xiaoyu_difficulty',
  alerts: 'xiaoyu_alerts',
  moodHistory: 'xiaoyu_mood_history',
  dailyStats: 'xiaoyu_daily_stats',
} as const

// ===== localStorage helpers =====

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (raw) return JSON.parse(raw) as T
  } catch { /* ignore parse errors */ }
  return fallback
}

function saveToStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch { /* quota exceeded — silently skip */ }
}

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

  // 提醒
  alertsState: AlertsState
  unresolvedAlerts: Alert[]
  alertsByLevel: Alert[]
  doResolveAlert: (alertId: string) => void
  checkAlerts: () => void

  // 心情记录
  recordMood: (date: string, moodIn: MoodScore, moodOut?: MoodScore) => void

  // 每日统计历史
  dailyStatsHistory: DailyStats[]
  saveDailyStats: (stats: DailyStats) => void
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

  // --- 积分 (with localStorage) ---
  const [points, setPoints] = useState<PointsState>(() =>
    loadFromStorage(STORAGE_KEYS.points, createPointsState()),
  )
  // persist points on change
  const pointsRef = useRef(points)
  pointsRef.current = points
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.points, pointsRef.current)
  }, [points])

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

  // --- 错题卡片 (with localStorage) ---
  const [errorCards, setErrorCards] = useState<ErrorCardsState>(() =>
    loadFromStorage(STORAGE_KEYS.errorCards, createErrorCardsState()),
  )
  const errorCardsRef = useRef(errorCards)
  errorCardsRef.current = errorCards
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.errorCards, errorCardsRef.current)
  }, [errorCards])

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

  // --- 粗心账 (with localStorage) ---
  const [carelessLedger, setCarelessLedger] = useState<CarelessLedgerState>(() =>
    loadFromStorage(STORAGE_KEYS.carelessLedger, createCarelessLedgerState()),
  )
  const carelessRef = useRef(carelessLedger)
  carelessRef.current = carelessLedger
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.carelessLedger, carelessRef.current)
  }, [carelessLedger])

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

  // --- 难度 (with localStorage) ---
  const [difficulty, setDifficulty] = useState<DifficultyState>(() =>
    loadFromStorage(STORAGE_KEYS.difficulty, createDifficultyState()),
  )
  const diffRef = useRef(difficulty)
  diffRef.current = difficulty
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.difficulty, diffRef.current)
  }, [difficulty])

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

  // --- 提醒 (with localStorage) ---
  const [alertsState, setAlertsState] = useState<AlertsState>(() =>
    loadFromStorage(STORAGE_KEYS.alerts, createAlertsState()),
  )
  const alertsRef = useRef(alertsState)
  alertsRef.current = alertsState
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.alerts, alertsRef.current)
  }, [alertsState])

  const checkAlerts = useCallback(() => {
    setAlertsState((prev) => {
      const result = checkAlertTriggers({
        recentMoods: [],
        recentCompletions: [],
        totalPoints: pointsRef.current.totalPoints,
        redeemableRewards: canRedeem(pointsRef.current),
      })
      return applyAlerts(prev, result)
    })
  }, [])

  const doResolveAlert = useCallback((alertId: string) => {
    setAlertsState((prev) => resolveAlert(prev, alertId))
  }, [])

  const unresolvedAlerts = getUnresolvedAlerts(alertsState)
  const alertsByLevel = getAlertsByLevel(alertsState)

  // --- 心情记录 (with localStorage) ---
  const [moodHistory, setMoodHistory] = useState<Array<{ date: string; moodIn: MoodScore; moodOut?: MoodScore }>>(() =>
    loadFromStorage(STORAGE_KEYS.moodHistory, []),
  )
  const moodRef = useRef(moodHistory)
  moodRef.current = moodHistory
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.moodHistory, moodRef.current)
  }, [moodHistory])

  const handleRecordMood = useCallback((date: string, moodIn: MoodScore, moodOut?: MoodScore) => {
    setMoodHistory((prev) => {
      const existing = prev.findIndex((m) => m.date === date)
      if (existing >= 0) {
        const updated = [...prev]
        updated[existing] = { date, moodIn, moodOut: moodOut ?? updated[existing].moodOut }
        return updated
      }
      return [...prev, { date, moodIn, moodOut }]
    })
    // Also record to the reports module (in-memory)
    recordMood(date, moodIn, moodOut)
  }, [])

  // --- 每日统计历史 (with localStorage) ---
  const [dailyStatsHistory, setDailyStatsHistory] = useState<DailyStats[]>(() =>
    loadFromStorage(STORAGE_KEYS.dailyStats, []),
  )
  const statsRef = useRef(dailyStatsHistory)
  statsRef.current = dailyStatsHistory
  useEffect(() => {
    saveToStorage(STORAGE_KEYS.dailyStats, statsRef.current)
  }, [dailyStatsHistory])

  const handleSaveDailyStats = useCallback((stats: DailyStats) => {
    setDailyStatsHistory((prev) => {
      const idx = prev.findIndex((d) => d.date === stats.date)
      if (idx >= 0) {
        const updated = [...prev]
        updated[idx] = stats
        return updated
      }
      return [...prev, stats]
    })
  }, [])

  // ===== Build context value =====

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

    alertsState,
    unresolvedAlerts,
    alertsByLevel,
    doResolveAlert,
    checkAlerts,

    recordMood: handleRecordMood,
    dailyStatsHistory,
    saveDailyStats: handleSaveDailyStats,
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
