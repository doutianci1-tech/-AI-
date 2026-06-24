/**
 * 提醒系统 — 异常检测 + 推送触发
 *
 * 根据 docs/skills/08 的触发条件：
 * - 情绪连续 2 天 ≤ 2 → 🟡 中
 * - 连续 3 天完成率 < 50% → 🟡 中
 * - 积分够兑换 → 🟢 低
 * - 对话表达严重厌学/自我否定/人际困扰 → 🟡/🔴 高
 *
 * 纯代码判断 → 确定性逻辑（铁律 1）。
 */

import type { AlertLevel, Alert, MoodScore } from '@/types'

// ===== 触发条件枚举 =====

export type AlertTriggerType =
  | 'mood_drop'         // 情绪连续低落
  | 'low_completion'     // 连续完成率低
  | 'anxiety_signals'    // 厌学/拒绝学习信号
  | 'bullying_mention'   // 提到人际困扰
  | 'self_negation'      // 自我否定
  | 'reward_ready'       // 积分够兑换

// ===== 状态管理（内存版） =====

export interface AlertsState {
  alerts: Alert[]
  nextId: number
}

export function createAlertsState(): AlertsState {
  return { alerts: [], nextId: 1 }
}

function makeAlert(
  state: AlertsState,
  level: AlertLevel,
  title: string,
  message: string,
  actionTaken?: string,
): { state: AlertsState; alert: Alert } {
  const alert: Alert = {
    id: `alert-${state.nextId}`,
    studentId: 'xiaoyu',
    level,
    title,
    message,
    actionTaken: actionTaken || '系统正在关注中',
    createdAt: new Date(),
    resolved: false,
  }
  return {
    state: { alerts: [...state.alerts, alert], nextId: state.nextId + 1 },
    alert,
  }
}

// ===== 触发检测 =====

export interface AlertCheckContext {
  /** 近 7 天情绪记录 */
  recentMoods: Array<{ date: string; score: MoodScore }>
  /** 近 7 天每日是否完成 */
  recentCompletions: Array<{ date: string; completed: boolean }>
  /** 当前积分 */
  totalPoints: number
  /** 可兑换的奖励 */
  redeemableRewards: string[]
  /** 外部传入的信号（从聊天分析中提取） */
  signals?: {
    anxiety?: boolean      // 厌学表达
    bullying?: boolean     // 人际困扰
    selfNegation?: boolean // 自我否定
  }
}

export interface AlertCheckResult {
  triggered: Array<{
    type: AlertTriggerType
    level: AlertLevel
    title: string
    message: string
    actionTaken: string
  }>
}

export function checkAlertTriggers(ctx: AlertCheckContext): AlertCheckResult {
  const triggered: AlertCheckResult['triggered'] = []

  // 1. 情绪连续 2 天 ≤ 2 分
  const recentMoods = ctx.recentMoods.slice(-2)
  if (recentMoods.length >= 2 && recentMoods.every((m) => m.score <= 2)) {
    triggered.push({
      type: 'mood_drop',
      level: 'mid',
      title: '小语连续两天情绪低落',
      message: `近两天开场心情都是 ${recentMoods.map((m) => m.score).join('、')} 分。系统已自动降低任务量、增加休息时间。`,
      actionTaken: '当天任务量减少了 30%，多安排了她喜欢的环节。建议家长今晚找个轻松的时候问问最近心情。',
    })
  }

  // 2. 连续 3 天完成率 < 50%
  const recent3 = ctx.recentCompletions.slice(-3)
  if (recent3.length >= 3) {
    const completed = recent3.filter((d) => d.completed).length
    if (completed < 2) {
      // < 50% of 3 = fewer than 1.5 completed
      triggered.push({
        type: 'low_completion',
        level: 'mid',
        title: '小语近期完成率偏低',
        message: `最近 3 天只有 ${completed} 天完成了学习计划。可能需要调整节奏或了解原因。`,
        actionTaken: '系统已调整每日任务量，延长了休息时间。建议家长了解是否有外部因素影响（如出去玩、身体不适等）。',
      })
    }
  }

  // 3. 积分够兑换
  if (ctx.redeemableRewards.length > 0) {
    const rewardNames: Record<string, string> = {
      milk_tea: '🧋 奶茶',
      bbq: '🥩 烤肉',
    }
    const names = ctx.redeemableRewards.map((r) => rewardNames[r] || r).join('、')
    triggered.push({
      type: 'reward_ready',
      level: 'low',
      title: `小语积分够换${names}啦！`,
      message: `累计 ${ctx.totalPoints} 分，已经够兑换${names}了。兑现承诺能让她更有动力继续！`,
      actionTaken: '系统已提示小语。家长记得兑现哦～',
    })
  }

  // 4. 聊天信号触发
  if (ctx.signals) {
    if (ctx.signals.bullying) {
      triggered.push({
        type: 'bullying_mention',
        level: 'high',
        title: '⚠️ 小语可能遇到了人际困扰',
        message: '小语在今天的学习对话中提到了可能和同学有关的不愉快。请家长关注。',
        actionTaken: 'AI 已给予倾听和支持，未深入追问。建议家长以轻松的方式了解情况，不要直接盘问。',
      })
    }

    if (ctx.signals.selfNegation) {
      triggered.push({
        type: 'self_negation',
        level: 'high',
        title: '⚠️ 小语出现了自我否定',
        message: '小语在学习中表达了"我什么都不行""学不会"等对自己的否定。需要认真关注。',
        actionTaken: 'AI 已引导她回顾自己掌握了的题型和方法，帮她看到自己的进步。建议家长近期多夸她的具体努力和进步，避免说"你好聪明"。',
      })
    }

    if (ctx.signals.anxiety && !ctx.signals.selfNegation) {
      triggered.push({
        type: 'anxiety_signals',
        level: 'mid',
        title: '小语表达了厌学情绪',
        message: '小语在对话中表现出对学习的抵触或厌倦。这在这个年龄很常见，但仍需关注。',
        actionTaken: 'AI 已降低难度、增加鼓励。建议家长了解是否有具体原因（太累/太难/想出去玩等）。',
      })
    }
  }

  return { triggered }
}

/** 批量应用触发结果到状态 */
export function applyAlerts(
  state: AlertsState,
  result: AlertCheckResult,
): AlertsState {
  let next = state
  for (const t of result.triggered) {
    const existing = next.alerts.find(
      (a) => a.title === t.title && !a.resolved,
    )
    if (!existing) {
      const { state: newState } = makeAlert(next, t.level, t.title, t.message, t.actionTaken)
      next = newState
    }
  }
  return next
}

/** 标记提醒为已处理 */
export function resolveAlert(
  state: AlertsState,
  alertId: string,
): AlertsState {
  return {
    ...state,
    alerts: state.alerts.map((a) =>
      a.id === alertId ? { ...a, resolved: true } : a,
    ),
  }
}

/** 获取未读提醒列表 */
export function getUnresolvedAlerts(state: AlertsState): Alert[] {
  return state.alerts.filter((a) => !a.resolved)
}

/** 按紧急度排序 */
export function getAlertsByLevel(state: AlertsState): Alert[] {
  const order: Record<AlertLevel, number> = { high: 0, mid: 1, low: 2 }
  return [...state.alerts].sort(
    (a, b) => order[a.level] - order[b.level],
  )
}
