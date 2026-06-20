/**
 * useSession — 每日学习会话状态机
 *
 * 铁律 1：所有流程控制用代码实现，绝不依赖 DeepSeek。
 *
 * 每日时间表（9:00–11:00）：
 *   opening (9:00-9:10) → math (9:10-9:40) → break1 (9:40-9:50)
 *   → chinese/english (9:50-10:20) → break2 (10:20-10:30)
 *   → review (10:30-10:50) → closing (10:50-11:00)
 *
 * 铁律：满 2 小时强制收尾，不可加时。
 */

import { useState, useRef, useCallback, useEffect } from 'react'

// ===== 类型定义 =====

export type SessionPhase =
  | 'opening'
  | 'math'
  | 'break1'
  | 'chinese'
  | 'english'
  | 'break2'
  | 'review'
  | 'closing'

export interface PhaseInfo {
  phase: SessionPhase
  label: string
  emoji: string
  isBreak: boolean
  durationMinutes: number
}

export interface SessionState {
  currentPhase: SessionPhase
  timeRemaining: number // 秒
  totalElapsed: number // 秒
  phaseStartTime: number // timestamp
  dayNumber: number
  completed: boolean
  isFirstDay: boolean
}

// ===== 阶段配置 =====

const PHASE_CONFIG: Record<SessionPhase, PhaseInfo> = {
  opening: { phase: 'opening', label: '开场', emoji: '☀️', isBreak: false, durationMinutes: 10 },
  math: { phase: 'math', label: '数学攻坚', emoji: '🔢', isBreak: false, durationMinutes: 30 },
  break1: { phase: 'break1', label: '休息一下', emoji: '☕', isBreak: true, durationMinutes: 10 },
  chinese: { phase: 'chinese', label: '语文阅读', emoji: '📖', isBreak: false, durationMinutes: 30 },
  english: { phase: 'english', label: '英语挑战', emoji: '🔤', isBreak: false, durationMinutes: 30 },
  break2: { phase: 'break2', label: '休息一下', emoji: '☕', isBreak: true, durationMinutes: 10 },
  review: { phase: 'review', label: '归纳时间', emoji: '🧠', isBreak: false, durationMinutes: 20 },
  closing: { phase: 'closing', label: '收尾', emoji: '🏁', isBreak: false, durationMinutes: 10 },
}

/** 阶段转换顺序 */
const PHASE_ORDER: SessionPhase[] = [
  'opening',
  'math',
  'break1',
  'chinese', // 或 english，根据星期决定
  'break2',
  'review',
  'closing',
]

const MAX_TOTAL_SECONDS = 2 * 60 * 60 // 2 小时硬限制

// ===== 工具函数 =====

/** 周一三五 → 语文，周二四 → 英语（周六日不排课但暑假可能不休息） */
function getDaySubject(dayNumber: number): 'chinese' | 'english' {
  // dayNumber % 7 → 1=周一, 2=周二, ... 6=周六, 0=周日
  const dayOfWeek = (dayNumber - 1) % 7 + 1
  if (dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5) return 'chinese'
  return 'english'
}

/** 获取指定 dayNumber 的副攻学科 */
export function getSecondSubject(dayNumber: number): 'chinese' | 'english' {
  return getDaySubject(dayNumber)
}

/** 解析阶段顺序中的副攻位（chinese/english） */
function resolvePhaseOrder(dayNumber: number): SessionPhase[] {
  const order = [...PHASE_ORDER]
  const subjectIdx = order.indexOf('chinese') // chinese 和 english 在同一位置
  if (subjectIdx !== -1) {
    order[subjectIdx] = getDaySubject(dayNumber)
  }
  return order
}

// ===== Hook =====

interface UseSessionOptions {
  dayNumber: number
  initialPhase?: SessionPhase
  autoStart?: boolean
  onPhaseChange?: (phase: SessionPhase) => void
  onTimeUp?: () => void
}

interface UseSessionReturn {
  state: SessionState
  phaseInfo: PhaseInfo
  advancePhase: () => void
  pause: () => void
  resume: () => void
  formatTimeRemaining: () => string
  formatTotalElapsed: () => string
  isOverTime: boolean
}

export function useSession({
  dayNumber,
  initialPhase = 'opening',
  autoStart = false,
  onPhaseChange,
  onTimeUp,
}: UseSessionOptions): UseSessionReturn {
  const [currentPhase, setCurrentPhase] = useState<SessionPhase>(initialPhase)
  const [timeRemaining, setTimeRemaining] = useState(
    PHASE_CONFIG[initialPhase].durationMinutes * 60,
  )
  const [totalElapsed, setTotalElapsed] = useState(0)
  const [completed, setCompleted] = useState(false)
  const [isPaused, setIsPaused] = useState(!autoStart)

  const phaseStartRef = useRef(Date.now())
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const onPhaseChangeRef = useRef(onPhaseChange)
  const onTimeUpRef = useRef(onTimeUp)
  onPhaseChangeRef.current = onPhaseChange
  onTimeUpRef.current = onTimeUp

  // 阶段信息
  const phaseInfo = PHASE_CONFIG[currentPhase]
  const isOverTime = totalElapsed >= MAX_TOTAL_SECONDS

  // 核心计时器
  useEffect(() => {
    if (completed || isPaused) {
      if (timerRef.current) clearInterval(timerRef.current)
      return
    }

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          // 时间到 → 尝试进入下一阶段
          handlePhaseEnd()
          return 0
        }
        return prev - 1
      })

      setTotalElapsed((prev) => {
        const next = prev + 1
        // 铁律：2 小时强制收尾
        if (next >= MAX_TOTAL_SECONDS && currentPhase !== 'closing') {
          forceClosing()
        }
        return next
      })
    }, 1000)

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [currentPhase, completed, isPaused])

  /** 当前阶段结束 → 进入下一阶段 */
  function handlePhaseEnd() {
    const phaseOrder = resolvePhaseOrder(dayNumber)
    const currentIdx = phaseOrder.indexOf(currentPhase)

    if (currentIdx === -1 || currentIdx >= phaseOrder.length - 1) {
      // 最后一个阶段（closing）结束
      setCompleted(true)
      onTimeUpRef.current?.()
      return
    }

    const nextPhase = phaseOrder[currentIdx + 1]
    setCurrentPhase(nextPhase)
    setTimeRemaining(PHASE_CONFIG[nextPhase].durationMinutes * 60)
    phaseStartRef.current = Date.now()
    onPhaseChangeRef.current?.(nextPhase)
  }

  /** 手动推进阶段（孩子或 AI 可以提前进入下一阶段） */
  const advancePhase = useCallback(() => {
    handlePhaseEnd()
  }, [currentPhase, dayNumber])

  /** 铁律：2 小时强制收尾 */
  function forceClosing() {
    setCurrentPhase('closing')
    setTimeRemaining(PHASE_CONFIG.closing.durationMinutes * 60)
    phaseStartRef.current = Date.now()
    onPhaseChangeRef.current?.('closing')
  }

  const pause = useCallback(() => setIsPaused(true), [])
  const resume = useCallback(() => setIsPaused(false), [])

  function formatTimeRemaining(): string {
    const m = Math.floor(timeRemaining / 60)
    const s = timeRemaining % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  function formatTotalElapsed(): string {
    const h = Math.floor(totalElapsed / 3600)
    const m = Math.floor((totalElapsed % 3600) / 60)
    return h > 0 ? `${h}h ${m}m` : `${m}分钟`
  }

  const state: SessionState = {
    currentPhase,
    timeRemaining,
    totalElapsed,
    phaseStartTime: phaseStartRef.current,
    dayNumber,
    completed,
    isFirstDay: dayNumber === 1,
  }

  return {
    state,
    phaseInfo,
    advancePhase,
    pause,
    resume,
    formatTimeRemaining,
    formatTotalElapsed,
    isOverTime,
  }
}
