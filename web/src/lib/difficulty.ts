/**
 * 难度自适应引擎（纯代码 — 铁律 1）
 *
 * 规则来源：docs/skills/04_难度自适应
 *
 * 每学科独立追踪 L1-L5：
 *   L1 = 基础（刚接触的知识点）
 *   L2 = 进阶
 *   L3 = 中等（默认起点）
 *   L4 = 挑战
 *   L5 = 竞赛级
 *
 * 升降级规则：
 *   - 连续 5 题做对 → 升一级
 *   - 连续 3 题做错（真不会）→ 降一级
 *   - 同一难度做对率 > 80% → 升一级
 *   - 情绪连续低落 → 临时降一级（下次恢复）
 *   - 粗心率 > 30% → 暂停升级
 */

// ===== 类型 =====

export type DifficultyLevel = 1 | 2 | 3 | 4 | 5
export type SubjectKey = 'math' | 'chinese' | 'english'

export interface SubjectDifficulty {
  level: DifficultyLevel
  recentResults: Array<{ correct: boolean; isCareless: boolean }> // 最近 10 题
  consecutiveCorrect: number
  consecutiveWrong: number // 仅"真不会"
  totalCorrect: number
  totalWrong: number
  moodDowngrade: boolean // 情绪降级标志
  lastAdjustedAt?: string
}

export interface DifficultyState {
  subjects: Record<SubjectKey, SubjectDifficulty>
}

// ===== 常量 =====

const UPGRADE_CONSECUTIVE = 5 // 连续做对 N 题 → 升级
const DOWNGRADE_CONSECUTIVE = 3 // 连续真不会 N 题 → 降级
const UPGRADE_RATE = 0.8 // 做对率 > 80% → 升级
const CARELESS_STOP_THRESHOLD = 0.3 // 粗心率 > 30% → 停升级
const RECENT_WINDOW = 10 // 最近 N 题窗口

// ===== 初始化 =====

export function createDifficultyState(): DifficultyState {
  const defaultSubject = (): SubjectDifficulty => ({
    level: 3,
    recentResults: [],
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
    totalCorrect: 0,
    totalWrong: 0,
    moodDowngrade: false,
  })

  return {
    subjects: {
      math: defaultSubject(),
      chinese: defaultSubject(),
      english: defaultSubject(),
    },
  }
}

// ===== 记录做题结果 =====

export function recordResult(
  state: DifficultyState,
  subject: SubjectKey,
  result: { correct: boolean; isCareless: boolean },
): { state: DifficultyState; levelChanged: boolean; newLevel: DifficultyLevel; oldLevel: DifficultyLevel } {
  const subj = { ...state.subjects[subject] }
  const oldLevel = subj.level

  // 记录结果
  subj.recentResults = [...subj.recentResults, result].slice(-RECENT_WINDOW)

  if (result.correct) {
    subj.consecutiveCorrect++
    subj.consecutiveWrong = 0
    subj.totalCorrect++
  } else {
    subj.consecutiveCorrect = 0
    subj.totalWrong++
    if (!result.isCareless) {
      subj.consecutiveWrong++ // 仅"真不会"计入连续错误
    }
  }

  // 判断升降级
  subj.level = evaluateLevel(subj, oldLevel)

  const levelChanged = subj.level !== oldLevel
  if (levelChanged) {
    subj.lastAdjustedAt = new Date().toISOString().split('T')[0]
    // 升级后重置计数器
    if (subj.level > oldLevel) {
      subj.consecutiveCorrect = 0
    } else {
      subj.consecutiveWrong = 0
    }
  }

  return {
    state: {
      ...state,
      subjects: { ...state.subjects, [subject]: subj },
    },
    levelChanged,
    newLevel: subj.level,
    oldLevel,
  }
}

// ===== 降级判断 =====

function evaluateLevel(
  subj: SubjectDifficulty,
  currentLevel: DifficultyLevel,
): DifficultyLevel {
  const total = subj.recentResults.length
  if (total === 0) return currentLevel

  const correctCount = subj.recentResults.filter((r) => r.correct).length
  const carelessCount = subj.recentResults.filter((r) => !r.correct && r.isCareless).length
  const correctRate = correctCount / total
  const carelessRate = carelessCount / total

  let newLevel = currentLevel

  // 降级条件
  if (subj.consecutiveWrong >= DOWNGRADE_CONSECUTIVE && currentLevel > 1) {
    newLevel = (currentLevel - 1) as DifficultyLevel
  }

  // 升级条件（需同时满足：粗心率不过高、无情绪降级）
  if (!subj.moodDowngrade && carelessRate < CARELESS_STOP_THRESHOLD) {
    if (subj.consecutiveCorrect >= UPGRADE_CONSECUTIVE && currentLevel < 5) {
      newLevel = (currentLevel + 1) as DifficultyLevel
    } else if (total >= RECENT_WINDOW && correctRate >= UPGRADE_RATE && currentLevel < 5) {
      newLevel = (currentLevel + 1) as DifficultyLevel
    }
  }

  return newLevel
}

// ===== 情绪降级 =====

export function setMoodDowngrade(
  state: DifficultyState,
  subject: SubjectKey,
  downgrade: boolean,
): DifficultyState {
  return {
    ...state,
    subjects: {
      ...state.subjects,
      [subject]: { ...state.subjects[subject], moodDowngrade: downgrade },
    },
  }
}

/** 情绪恢复 → 取消降级 */
export function clearMoodDowngrade(
  state: DifficultyState,
): DifficultyState {
  const subjects = { ...state.subjects }
  for (const key of Object.keys(subjects) as SubjectKey[]) {
    if (subjects[key].moodDowngrade) {
      subjects[key] = { ...subjects[key], moodDowngrade: false }
    }
  }
  return { ...state, subjects }
}

// ===== 查询 =====

export function getLevel(
  state: DifficultyState,
  subject: SubjectKey,
): DifficultyLevel {
  return state.subjects[subject].level
}

export function getEffectiveLevel(
  state: DifficultyState,
  subject: SubjectKey,
): DifficultyLevel {
  const subj = state.subjects[subject]
  if (subj.moodDowngrade && subj.level > 1) {
    return (subj.level - 1) as DifficultyLevel
  }
  return subj.level
}

/** 获取难度图标 */
export function getLevelEmoji(level: DifficultyLevel): string {
  const emojis: Record<DifficultyLevel, string> = {
    1: '🟤', // 铜
    2: '⚪', // 铁
    3: '🥈', // 银
    4: '🥇', // 金
    5: '💎', // 钻
  }
  return emojis[level]
}

/** 获取难度名 */
export function getLevelName(level: DifficultyLevel): string {
  const names: Record<DifficultyLevel, string> = {
    1: '青铜段位',
    2: '黑铁段位',
    3: '白银段位',
    4: '黄金段位',
    5: '钻石段位',
  }
  return names[level]
}
