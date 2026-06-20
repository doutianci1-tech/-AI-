/**
 * 粗心账引擎（纯代码 — 铁律 1）
 *
 * 核心思路（来自 system_base.md）：
 *   - "用她的好强治马虎"
 *   - 做完先不提交，让她自己检查
 *   - 提交后分类：真不会 → 走三步法；会但错了 → 记粗心账
 *   - 每周结算："这周粗心白白送走了 X 分，本来这些分都该是你的"
 *   - 绝不说"你太马虎了"，让数字替你说话
 */

// ===== 类型 =====

export interface CarelessEntry {
  id: string
  subject: string
  problemId: string
  pointsLost: number
  weekStart: string // 所属周的周一日期
  createdAt: string
}

export interface WeeklyCarelessSummary {
  weekStart: string
  totalEntries: number
  totalPointsLost: number
  bySubject: Record<string, { entries: number; pointsLost: number }>
}

export interface CarelessLedgerState {
  entries: CarelessEntry[]
}

// ===== 状态管理 =====

export function createCarelessLedgerState(): CarelessLedgerState {
  return { entries: [] }
}

/** 记录一次粗心 */
export function recordCareless(
  state: CarelessLedgerState,
  data: {
    subject: string
    problemId: string
    pointsLost?: number
  },
): CarelessLedgerState {
  const entry: CarelessEntry = {
    id: `careless-${Date.now()}`,
    subject: data.subject,
    problemId: data.problemId,
    pointsLost: data.pointsLost ?? 1,
    weekStart: getWeekStart(new Date()),
    createdAt: new Date().toISOString(),
  }

  return {
    ...state,
    entries: [...state.entries, entry],
  }
}

/** 获取本周粗心汇总 */
export function getCurrentWeekSummary(
  state: CarelessLedgerState,
): WeeklyCarelessSummary {
  const weekStart = getWeekStart(new Date())
  return getWeekSummary(state, weekStart)
}

/** 获取指定周的汇总 */
export function getWeekSummary(
  state: CarelessLedgerState,
  weekStart: string,
): WeeklyCarelessSummary {
  const weekEntries = state.entries.filter((e) => e.weekStart === weekStart)

  const bySubject: Record<string, { entries: number; pointsLost: number }> = {}
  for (const e of weekEntries) {
    if (!bySubject[e.subject]) {
      bySubject[e.subject] = { entries: 0, pointsLost: 0 }
    }
    bySubject[e.subject].entries++
    bySubject[e.subject].pointsLost += e.pointsLost
  }

  return {
    weekStart,
    totalEntries: weekEntries.length,
    totalPointsLost: weekEntries.reduce((sum, e) => sum + e.pointsLost, 0),
    bySubject,
  }
}

/** 获取上周粗心汇总（用于环比） */
export function getLastWeekSummary(
  state: CarelessLedgerState,
): WeeklyCarelessSummary {
  const lastWeekStart = getLastWeekStart()
  return getWeekSummary(state, lastWeekStart)
}

/** 环比变化（正数=变好了，负数=变差了） */
export function getWeekOverWeekChange(state: CarelessLedgerState): number {
  const current = getCurrentWeekSummary(state)
  const last = getLastWeekSummary(state)
  return last.totalPointsLost - current.totalPointsLost
}

/** 生成粗心账结算语（给 DeepSeek 在归纳时段用的上下文） */
export function generateCarelessReport(state: CarelessLedgerState): string {
  const current = getCurrentWeekSummary(state)
  const last = getLastWeekSummary(state)
  const change = last.totalPointsLost - current.totalPointsLost

  if (current.totalEntries === 0) {
    return '本周还没有粗心丢分，继续保持！'
  }

  let report = `本周粗心${current.totalEntries}次，共送了${current.totalPointsLost}分`

  if (last.totalEntries > 0) {
    if (change > 0) {
      report += `，比上周少了${change}分（进步！💪）`
    } else if (change < 0) {
      report += `，比上周多了${Math.abs(change)}分（这些分本来都该是你的哦）`
    } else {
      report += '，和上周持平'
    }
  }

  // 按学科细分
  const subjects = Object.entries(current.bySubject)
  if (subjects.length > 0) {
    report += '\n'
    report += subjects
      .map(([subj, data]) => `  ${subj}: ${data.entries}次丢${data.pointsLost}分`)
      .join('\n')
  }

  return report
}

// ===== 工具 =====

function getWeekStart(date: Date): string {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1) // Monday
  d.setDate(diff)
  return d.toISOString().split('T')[0]
}

function getLastWeekStart(): string {
  const d = new Date()
  d.setDate(d.getDate() - 7)
  return getWeekStart(d)
}
