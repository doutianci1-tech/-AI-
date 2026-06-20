/**
 * 积分计算引擎（纯代码，确定性逻辑 — 铁律 1）
 *
 * 规则来源：prompts/system_base.md 积分系统
 *
 * 铁规：积分只增不减。绝不扣分。
 */

// ===== 积分事件类型 =====

export type PointsAction =
  | 'daily_complete' // 完成每日全部任务
  | 'answer_correct' // 做对一道题
  | 'induction_done' // 完成错题三步归纳
  | 'card_graduated' // 错题"毕业"重做对
  | 'feynman_teach' // 费曼讲题
  | 'draw_card' // 画题型卡片
  | 'careless_down' // 粗心账周环比降
  | 'self_problem' // 自己出同类题
  | 'streak_5_bonus' // 连续打卡 5 天奖励
  | 'streak_10_bonus' // 连续打卡 10 天奖励

// ===== 积分规则表 =====

export const POINTS_RULES: Record<PointsAction, number> = {
  daily_complete: 10,
  answer_correct: 2,
  induction_done: 5,
  card_graduated: 8,
  feynman_teach: 5,
  draw_card: 3,
  careless_down: 10,
  self_problem: 5,
  streak_5_bonus: 20,
  streak_10_bonus: 30,
}

// ===== 奖励兑换 =====

export const REWARDS = {
  milk_tea: { name: '奶茶', emoji: '🧋', points: 50 },
  bbq: { name: '烤肉', emoji: '🥩', points: 120 },
  puppy: { name: '小狗', emoji: '🐶', points: 500 }, // 小狗需要 500 累计分
} as const

export type RewardType = keyof typeof REWARDS

// ===== 状态结构 =====

export interface PointsState {
  totalPoints: number // 历史总分（只增，用于小狗进度）
  redeemablePoints: number // 可兑换积分（兑换后扣减）
  streakDays: number
  longestStreak: number
  lastCheckinDate: string | null // ISO date
  milkTeaRedeemed: number
  bbqRedeemed: number
  todayEarned: number
}

// ===== 核心计算函数 =====

/** 创建初始积分状态 */
export function createPointsState(): PointsState {
  return {
    totalPoints: 0,
    redeemablePoints: 0,
    streakDays: 0,
    longestStreak: 0,
    lastCheckinDate: null,
    milkTeaRedeemed: 0,
    bbqRedeemed: 0,
    todayEarned: 0,
  }
}

/** 记录积分变动 */
export function awardPoints(state: PointsState, action: PointsAction): PointsState {
  const amount = POINTS_RULES[action]
  if (!amount) return state

  return {
    ...state,
    totalPoints: state.totalPoints + amount,
    redeemablePoints: state.redeemablePoints + amount,
    todayEarned: state.todayEarned + amount,
  }
}

/** 每日打卡（在开场时调用） */
export function checkin(state: PointsState, date: string): PointsState {
  const yesterday = getYesterday(date)
  const isConsecutive = state.lastCheckinDate === yesterday

  const newStreak = isConsecutive ? state.streakDays + 1 : 1
  const newLongest = Math.max(newStreak, state.longestStreak)

  let newState: PointsState = {
    ...state,
    streakDays: newStreak,
    longestStreak: newLongest,
    lastCheckinDate: date,
  }

  // 连续打卡奖励（仅在新一天首次打卡时触发）
  if (newStreak === 5) {
    newState = awardPoints(newState, 'streak_5_bonus')
  } else if (newStreak === 10) {
    newState = awardPoints(newState, 'streak_10_bonus')
  }

  return newState
}

/** 兑换奖励 */
export function redeemReward(
  state: PointsState,
  reward: RewardType,
): { state: PointsState; success: boolean; message: string } {
  const config = REWARDS[reward]

  if (state.redeemablePoints < config.points) {
    return {
      state,
      success: false,
      message: `还差 ${config.points - state.redeemablePoints} 分才能换${config.name}哦～继续加油！⚡`,
    }
  }

  const newState: PointsState = {
    ...state,
    redeemablePoints: state.redeemablePoints - config.points,
  }

  if (reward === 'milk_tea') {
    newState.milkTeaRedeemed = state.milkTeaRedeemed + 1
  } else if (reward === 'bbq') {
    newState.bbqRedeemed = state.bbqRedeemed + 1
  }
  // 小狗不可直接兑换，由总进度决定

  return {
    state: newState,
    success: true,
    message: `🎉 太棒了！你换到了一杯${config.name}${config.emoji}！让叔叔带你去吧～`,
  }
}

/** 计算奖励进度百分比 */
export function calcRewardProgress(state: PointsState) {
  return {
    milkTea: Math.min(100, Math.round((state.redeemablePoints / REWARDS.milk_tea.points) * 100)),
    bbq: Math.min(100, Math.round((state.redeemablePoints / REWARDS.bbq.points) * 100)),
    puppy: Math.min(100, Math.round((state.totalPoints / REWARDS.puppy.points) * 100)),
  }
}

/** 判断是否可以兑换 */
export function canRedeem(state: PointsState): RewardType[] {
  const available: RewardType[] = []
  if (state.redeemablePoints >= REWARDS.milk_tea.points) available.push('milk_tea')
  if (state.redeemablePoints >= REWARDS.bbq.points) available.push('bbq')
  return available
}

// ===== 工具函数 =====

function getYesterday(dateStr: string): string {
  const date = new Date(dateStr)
  date.setDate(date.getDate() - 1)
  return date.toISOString().split('T')[0]
}
