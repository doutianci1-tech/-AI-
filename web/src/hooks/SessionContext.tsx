/**
 * SessionContext — 全局会话状态
 *
 * 管理每日学习流程：阶段推进、倒计时、积分、打卡。
 * 所有 AppShell / TopBar / ChatView 从此读取状态。
 */

import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import { useSession, type SessionPhase, type PhaseInfo } from './useSession'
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

// ===== Context 类型 =====

export interface SessionContextValue {
  // 阶段
  currentPhase: SessionPhase
  phaseInfo: PhaseInfo
  timeRemaining: number
  totalElapsed: number
  dayNumber: number
  completed: boolean
  isOverTime: boolean

  // 操作
  advancePhase: () => void
  pause: () => void
  resume: () => void
  formatTimeRemaining: () => string

  // 积分
  points: PointsState
  addPoints: (action: PointsAction) => void
  doCheckin: () => void
  doRedeem: (reward: RewardType) => { success: boolean; message: string }
  rewardProgress: { milkTea: number; bbq: number; puppy: number }
  redeemableRewards: RewardType[]
}

const SessionContext = createContext<SessionContextValue | null>(null)

// ===== Provider =====

export function SessionProvider({ children }: { children: ReactNode }) {
  const [dayNumber] = useState(1) // 后续从 Supabase 读取
  const [points, setPoints] = useState<PointsState>(createPointsState())

  const {
    state,
    phaseInfo,
    advancePhase,
    pause,
    resume,
    formatTimeRemaining,
    isOverTime,
  } = useSession({
    dayNumber,
    initialPhase: 'opening',
    autoStart: true,
  })

  // 积分操作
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
      if (result.success) {
        setPoints(result.state)
      }
      return result
    },
    [points],
  )

  const rewardProgress = calcRewardProgress(points)
  const redeemableRewards = canRedeem(points)

  const value: SessionContextValue = {
    currentPhase: state.currentPhase,
    phaseInfo,
    timeRemaining: state.timeRemaining,
    totalElapsed: state.totalElapsed,
    dayNumber: state.dayNumber,
    completed: state.completed,
    isOverTime,

    advancePhase,
    pause,
    resume,
    formatTimeRemaining,

    points,
    addPoints,
    doCheckin,
    doRedeem,
    rewardProgress,
    redeemableRewards,
  }

  return (
    <SessionContext.Provider value={value}>
      {children}
    </SessionContext.Provider>
  )
}

// ===== Hook =====

export function useSessionContext(): SessionContextValue {
  const ctx = useContext(SessionContext)
  if (!ctx) {
    throw new Error('useSessionContext 必须在 <SessionProvider> 内使用')
  }
  return ctx
}
