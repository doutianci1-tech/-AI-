/**
 * 错题卡片引擎（纯代码 — 铁律 1）
 *
 * 核心概念：
 *   - 每道"真不会"的错题，走完三步归纳后生成一张卡片
 *   - 卡片状态：learning → reviewing → graduated
 *   - 间隔重做：归纳后第 3 天首次重做，做对了 → graduated，做错了 → 重新走三步法
 *   - 所有时间计算由代码决定，不靠 DeepSeek
 */

// ===== 类型 =====

export type CardStatus = 'learning' | 'reviewing' | 'graduated'
export type SubjectType = 'math' | 'chinese' | 'english'

export interface ErrorCardData {
  id: string
  subject: SubjectType
  typeName: string // 题型名（孩子起的）
  method: string // 招式（一句话）
  signalWords: string // 识别信号
  selfProblem?: string // 孩子自己出的同类题
  status: CardStatus
  problemId: string // 关联的原题
  reviewCount: number // 重做次数
  createdAt: string // ISO date
  lastReviewedAt?: string
  nextReviewAt?: string // 下次重做日期（3天后）
  graduatedAt?: string
}

export interface ErrorCardsState {
  cards: ErrorCardData[]
}

// ===== 状态管理 =====

export function createErrorCardsState(): ErrorCardsState {
  return { cards: [] }
}

/** 创建一张新卡片（三步归纳完成后调用） */
export function createCard(
  state: ErrorCardsState,
  data: {
    subject: SubjectType
    typeName: string
    method: string
    signalWords: string
    selfProblem?: string
    problemId: string
  },
): { state: ErrorCardsState; card: ErrorCardData } {
  const today = getToday()
  const threeDaysLater = addDays(today, 3)

  const card: ErrorCardData = {
    id: `card-${Date.now()}`,
    subject: data.subject,
    typeName: data.typeName,
    method: data.method,
    signalWords: data.signalWords,
    selfProblem: data.selfProblem,
    status: 'learning',
    problemId: data.problemId,
    reviewCount: 0,
    createdAt: today,
    nextReviewAt: threeDaysLater,
  }

  return {
    state: { ...state, cards: [...state.cards, card] },
    card,
  }
}

/** 获取今天需要重做的卡片 */
export function getTodayRedoCards(state: ErrorCardsState): ErrorCardData[] {
  const today = getToday()
  return state.cards.filter(
    (c) =>
      (c.status === 'learning' || c.status === 'reviewing') &&
      c.nextReviewAt === today,
  )
}

/** 重做结果处理 */
export function handleRedoResult(
  state: ErrorCardsState,
  cardId: string,
  correct: boolean,
): { state: ErrorCardsState; graduated: boolean } {
  const cards = state.cards.map((c) => {
    if (c.id !== cardId) return c

    if (correct) {
      // 做对了 → 毕业！
      return {
        ...c,
        status: 'graduated' as CardStatus,
        reviewCount: c.reviewCount + 1,
        lastReviewedAt: getToday(),
        graduatedAt: getToday(),
        nextReviewAt: undefined,
      }
    } else {
      // 做错了 → 重新走三步法，3天后再次重做
      return {
        ...c,
        status: 'reviewing' as CardStatus,
        reviewCount: c.reviewCount + 1,
        lastReviewedAt: getToday(),
        nextReviewAt: addDays(getToday(), 3),
      }
    }
  })

  return {
    state: { ...state, cards },
    graduated: correct,
  }
}

/** 获取某学科所有卡片 */
export function getCardsBySubject(
  state: ErrorCardsState,
  subject: SubjectType,
): ErrorCardData[] {
  return state.cards.filter((c) => c.subject === subject)
}

/** 获取活跃卡片数（未毕业的） */
export function getActiveCardCount(state: ErrorCardsState): number {
  return state.cards.filter((c) => c.status !== 'graduated').length
}

/** 获取已毕业卡片数 */
export function getGraduatedCount(state: ErrorCardsState): number {
  return state.cards.filter((c) => c.status === 'graduated').length
}

/** 获取总卡片数 */
export function getTotalCardCount(state: ErrorCardsState): number {
  return state.cards.length
}

/** 按状态筛选 */
export function filterCardsByStatus(
  state: ErrorCardsState,
  status: CardStatus | 'all',
): ErrorCardData[] {
  if (status === 'all') return state.cards
  return state.cards.filter((c) => c.status === status)
}

// ===== 工具函数 =====

function getToday(): string {
  return new Date().toISOString().split('T')[0]
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr)
  d.setDate(d.getDate() + days)
  return d.toISOString().split('T')[0]
}
