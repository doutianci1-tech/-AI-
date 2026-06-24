/**
 * 报告引擎 — 每日简报 / 每周周报 / 结营总报告
 *
 * 纯代码聚合数据 + 生成结构化报告。
 * 叙述部分的文字由 DeepSeek 生成（通过 api/report）。
 * 这是"铁律 1"的体现：数据聚合是确定性逻辑，点评文字交给 AI。
 */

import type { MoodScore } from '@/types'
import type { PointsState } from './points'
import type { ErrorCardsState } from './errorCards'
import type { CarelessLedgerState } from './carelessLedger'
import type { DifficultyState, DifficultyLevel } from './difficulty'

// ===== 类型 =====

export interface DailyStats {
  date: string
  dayNumber: number
  totalDays: number
  /** 开场心情 (1-5) */
  moodIn: MoodScore | null
  /** 收尾心情 (1-5) */
  moodOut: MoodScore | null
  /** 当天是否完成 */
  completed: boolean
  /** 各科做题数 */
  mathProblems: number
  mathCorrect: number
  chineseProblems: number
  chineseCorrect: number
  englishProblems: number
  englishCorrect: number
  /** 归纳卡片数 */
  cardsCreated: number
  /** 闪电重做数 */
  cardsRedone: number
  /** 卡片毕业数 */
  cardsGraduated: number
  /** 当日新增粗心次数 */
  carelessToday: number
  /** 当日积分 */
  pointsEarned: number
  /** 累计积分 */
  totalPoints: number
  /** 连续打卡天数 */
  streakDays: number
  /** 各科当前难度 */
  mathLevel: DifficultyLevel
  chineseLevel: DifficultyLevel
  englishLevel: DifficultyLevel
}

export interface WeeklyStats {
  weekStart: string
  weekEnd: string
  daysCompleted: number
  totalDays: number
  dailyStats: DailyStats[]
  /** 各科做对率 */
  mathRate: number
  chineseRate: number
  englishRate: number
  /** 本周粗心分 */
  carelessPoints: number
  /** 上周粗心分 */
  lastWeekCarelessPoints: number
  /** 粗心趋势 */
  carelessTrend: 'up' | 'down' | 'stable'
  /** 归纳卡片 */
  cardsCreated: number
  cardsGraduated: number
  /** 平均心情 */
  avgMood: number
  /** 积分 */
  pointsEarned: number
  totalPoints: number
  /** 各科难度变化 */
  mathLevelStart: DifficultyLevel
  mathLevelEnd: DifficultyLevel
  chineseLevelStart: DifficultyLevel
  chineseLevelEnd: DifficultyLevel
  englishLevelStart: DifficultyLevel
  englishLevelEnd: DifficultyLevel
  /** 累计打卡 */
  streakDays: number
  /** 奖励进度 */
  rewardProgress: {
    milkTea: number
    bbq: number
    puppy: number
  }
}

export interface DailyBrief {
  date: string
  dayNumber: number
  totalDays: number
  moodIn: MoodScore | null
  moodOut: MoodScore | null
  moodLabel: '好' | '一般' | '不太好'
  completed: boolean
  /** 各科完成 */
  mathCompleted: number
  mathCorrect: number
  secondSubject: 'chinese' | 'english'
  secondCompleted: number
  secondCorrect: number
  cardsCreated: number
  /** 亮点（待 DeepSeek 填充） */
  highlight: string
  /** 需要关注（待 DeepSeek 填充） */
  concern: string | null
  /** 给家长的小建议（待 DeepSeek 填充） */
  suggestion: string | null
  /** 积分 */
  pointsEarned: number
  totalPoints: number
  streakDays: number
  rewardProgress: {
    milkTea: number
    bbq: number
    puppy: number
  }
}

export interface WeeklyBrief {
  weekStart: string
  weekEnd: string
  weekNumber: number
  /** 一句话总结（待 DeepSeek 填充） */
  summary: string
  /** 学习数据 */
  mathRate: number
  chineseRate: number
  englishRate: number
  lastWeekMathRate: number | null
  lastWeekChineseRate: number | null
  lastWeekEnglishRate: number | null
  carelessPoints: number
  lastWeekCarelessPoints: number
  carelessTrend: 'up' | 'down' | 'stable'
  cardsCreated: number
  cardsGraduated: number
  totalCards: number
  daysCompleted: number
  totalDays: number
  pointsEarned: number
  totalPoints: number
  avgMood: number
  streakDays: number
  /** 各科情况（待 DeepSeek 填充） */
  mathNote: string
  chineseNote: string
  englishNote: string
  /** 方法成长（待 DeepSeek 填充） */
  methodGrowth: string
  carelessNote: string
  inductionNote: string
  /** 情绪（待 DeepSeek 填充） */
  moodSummary: string
  moodHigh: string
  moodLow: string | null
  moodWarning: string | null
  /** 建议（待 DeepSeek 填充） */
  suggestions: string[]
  /** 下周预告（待 DeepSeek 填充） */
  nextWeek: {
    math: string
    chinese: string
    english: string
    special: string | null
  }
  rewardProgress: {
    milkTea: number
    bbq: number
    puppy: number
  }
}

// ===== Mock 情绪记录（内存版，后续接数据库） =====

interface MoodRecord {
  date: string
  moodIn: MoodScore
  moodOut: MoodScore | null
}

let moodHistory: MoodRecord[] = []

export function recordMood(date: string, moodIn: MoodScore, moodOut?: MoodScore): void {
  const existing = moodHistory.find((m) => m.date === date)
  if (existing) {
    if (moodIn) existing.moodIn = moodIn
    if (moodOut) existing.moodOut = moodOut
  } else {
    moodHistory.push({ date, moodIn, moodOut: moodOut ?? null })
  }
}

// ===== 每日数据聚合 =====

export interface AggregateDailyInput {
  date: string
  dayNumber: number
  totalDays: number
  points: PointsState
  errorCards: ErrorCardsState
  carelessLedger: CarelessLedgerState
  difficulty: DifficultyState
  /** 当日各科做题统计（由外部追踪） */
  todayStats?: {
    mathProblems: number
    mathCorrect: number
    chineseProblems: number
    chineseCorrect: number
    englishProblems: number
    englishCorrect: number
    cardsCreated: number
    cardsRedone: number
    cardsGraduated: number
    carelessToday: number
  }
}

export function aggregateDailyStats(input: AggregateDailyInput): DailyStats {
  const { date, dayNumber, totalDays, points, difficulty, todayStats } =
    input

  // 查找当天情绪记录
  const mood = moodHistory.find((m) => m.date === date)

  return {
    date,
    dayNumber,
    totalDays,
    moodIn: mood?.moodIn ?? null,
    moodOut: mood?.moodOut ?? null,
    completed: true, // 能走到聚合说明完成了
    mathProblems: todayStats?.mathProblems ?? 0,
    mathCorrect: todayStats?.mathCorrect ?? 0,
    chineseProblems: todayStats?.chineseProblems ?? 0,
    chineseCorrect: todayStats?.chineseCorrect ?? 0,
    englishProblems: todayStats?.englishProblems ?? 0,
    englishCorrect: todayStats?.englishCorrect ?? 0,
    cardsCreated: todayStats?.cardsCreated ?? 0,
    cardsRedone: todayStats?.cardsRedone ?? 0,
    cardsGraduated: todayStats?.cardsGraduated ?? 0,
    carelessToday: todayStats?.carelessToday ?? 0,
    pointsEarned: points.todayEarned,
    totalPoints: points.totalPoints,
    streakDays: points.streakDays,
    mathLevel: difficulty.subjects.math.level,
    chineseLevel: difficulty.subjects.chinese.level,
    englishLevel: difficulty.subjects.english.level,
  }
}

// ===== 每日简报生成（结构化部分） =====

export interface BuildDailyBriefInput {
  stats: DailyStats
  secondSubject: 'chinese' | 'english'
  /** DeepSeek 生成的亮点文字 */
  highlight: string
  /** DeepSeek 生成的需要关注文字 */
  concern?: string
  /** DeepSeek 生成的建议文字 */
  suggestion?: string
}

export function buildDailyBrief(input: BuildDailyBriefInput): DailyBrief {
  const { stats, secondSubject, highlight, concern, suggestion } = input

  const moodLabel =
    stats.moodIn === null ? '好' : stats.moodIn >= 4 ? '好' : stats.moodIn >= 3 ? '一般' : '不太好'

  const secondCompleted =
    secondSubject === 'chinese' ? stats.chineseProblems : stats.englishProblems
  const secondCorrect =
    secondSubject === 'chinese' ? stats.chineseCorrect : stats.englishCorrect

  return {
    date: stats.date,
    dayNumber: stats.dayNumber,
    totalDays: stats.totalDays,
    moodIn: stats.moodIn,
    moodOut: stats.moodOut,
    moodLabel,
    completed: stats.completed,
    mathCompleted: stats.mathProblems,
    mathCorrect: stats.mathCorrect,
    secondSubject,
    secondCompleted,
    secondCorrect,
    cardsCreated: stats.cardsCreated,
    highlight,
    concern: concern || null,
    suggestion: suggestion || null,
    pointsEarned: stats.pointsEarned,
    totalPoints: stats.totalPoints,
    streakDays: stats.streakDays,
    rewardProgress: calcRewardFromPoints(stats.totalPoints),
  }
}

// ===== 每周数据聚合 =====

export function aggregateWeeklyStats(
  weekStart: string,
  weekEnd: string,
  dailyStats: DailyStats[],
  lastWeekDailyStats: DailyStats[],
  currentPoints: PointsState,
  currentReward: { milkTea: number; bbq: number; puppy: number },
): WeeklyStats {
  const daysCompleted = dailyStats.filter((d) => d.completed).length
  const totalDays = dailyStats.length

  // 各科做对率
  const totalMath = dailyStats.reduce((s, d) => s + d.mathProblems, 0)
  const correctMath = dailyStats.reduce((s, d) => s + d.mathCorrect, 0)
  const totalChinese = dailyStats.reduce((s, d) => s + d.chineseProblems, 0)
  const correctChinese = dailyStats.reduce((s, d) => s + d.chineseCorrect, 0)
  const totalEnglish = dailyStats.reduce((s, d) => s + d.englishProblems, 0)
  const correctEnglish = dailyStats.reduce((s, d) => s + d.englishCorrect, 0)

  const mathRate = totalMath > 0 ? Math.round((correctMath / totalMath) * 100) : 0
  const chineseRate = totalChinese > 0 ? Math.round((correctChinese / totalChinese) * 100) : 0
  const englishRate = totalEnglish > 0 ? Math.round((correctEnglish / totalEnglish) * 100) : 0

  // 粗心
  const carelessPoints = dailyStats.reduce((s, d) => s + d.carelessToday, 0)
  const lastWeekCarelessPoints = lastWeekDailyStats.reduce((s, d) => s + d.carelessToday, 0)
  const carelessTrend: 'up' | 'down' | 'stable' =
    carelessPoints > lastWeekCarelessPoints
      ? 'up'
      : carelessPoints < lastWeekCarelessPoints
        ? 'down'
        : 'stable'

  // 卡片
  const cardsCreated = dailyStats.reduce((s, d) => s + d.cardsCreated, 0)
  const cardsGraduated = dailyStats.reduce((s, d) => s + d.cardsGraduated, 0)

  // 平均心情
  const moods = dailyStats.filter((d) => d.moodIn !== null).map((d) => d.moodIn!)
  const avgMood = moods.length > 0 ? Math.round((moods.reduce((a, b) => a + b, 0) / moods.length) * 10) / 10 : 0

  // 积分
  const pointsEarned = dailyStats.reduce((s, d) => s + d.pointsEarned, 0)

  // 难度变化（取首尾）
  const firstDay = dailyStats[0]
  const lastDay = dailyStats[dailyStats.length - 1]

  return {
    weekStart,
    weekEnd,
    daysCompleted,
    totalDays,
    dailyStats,
    mathRate,
    chineseRate,
    englishRate,
    carelessPoints,
    lastWeekCarelessPoints,
    carelessTrend,
    cardsCreated,
    cardsGraduated,
    avgMood,
    pointsEarned,
    totalPoints: currentPoints.totalPoints,
    mathLevelStart: firstDay?.mathLevel ?? 3,
    mathLevelEnd: lastDay?.mathLevel ?? 3,
    chineseLevelStart: firstDay?.chineseLevel ?? 3,
    chineseLevelEnd: lastDay?.chineseLevel ?? 3,
    englishLevelStart: firstDay?.englishLevel ?? 3,
    englishLevelEnd: lastDay?.englishLevel ?? 3,
    streakDays: currentPoints.streakDays,
    rewardProgress: currentReward,
  }
}

// ===== 辅助 =====

function calcRewardFromPoints(totalPoints: number) {
  return {
    milkTea: Math.min(100, Math.round((totalPoints % 50) / 50 * 100)),
    bbq: Math.min(100, Math.round((totalPoints % 120) / 120 * 100)),
    puppy: Math.min(100, Math.round((totalPoints / 500) * 100)),
  }
}

/** 每日统计记录（内存版，用于周报聚合） */
const dailyStatsHistory: DailyStats[] = []

export function saveDailyStats(stats: DailyStats): void {
  const idx = dailyStatsHistory.findIndex((d) => d.date === stats.date)
  if (idx >= 0) {
    dailyStatsHistory[idx] = stats
  } else {
    dailyStatsHistory.push(stats)
  }
}

export function getDailyStatsHistory(): DailyStats[] {
  return [...dailyStatsHistory].sort((a, b) => a.date.localeCompare(b.date))
}

export function getStatsForWeek(weekStart: string, weekEnd: string): DailyStats[] {
  return dailyStatsHistory.filter((d) => d.date >= weekStart && d.date <= weekEnd)
}

/** 获取本周一和周日 */
export function getCurrentWeekRange(): { weekStart: string; weekEnd: string } {
  const now = new Date()
  const day = now.getDay() // 0=Sunday
  const monday = new Date(now)
  monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1))
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return {
    weekStart: monday.toISOString().split('T')[0],
    weekEnd: sunday.toISOString().split('T')[0],
  }
}

export function getLastWeekRange(): { weekStart: string; weekEnd: string } {
  const { weekStart } = getCurrentWeekRange()
  const lastSunday = new Date(weekStart)
  lastSunday.setDate(lastSunday.getDate() - 1)
  const lastMonday = new Date(lastSunday)
  lastMonday.setDate(lastSunday.getDate() - 6)
  return {
    weekStart: lastMonday.toISOString().split('T')[0],
    weekEnd: lastSunday.toISOString().split('T')[0],
  }
}
