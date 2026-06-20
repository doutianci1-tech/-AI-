/**
 * API Client 类型定义
 *
 * 与后端 promptBuilder 的类型对齐，供前端使用。
 * 这些类型也用于 ChatView 等组件。
 */

// 阶段
export type PhaseType = 'opening' | 'math' | 'chinese' | 'english' | 'review' | 'closing'

// 孩子档案
export interface StudentProfile {
  name: string
  grade: string
  personality: string
  interests: string[]
  weaknesses: string
  strengths: string
  aiName?: string
}

// 当前会话上下文
export interface SessionContext {
  phase: PhaseType
  date: string
  dayNumber: number
  totalPoints: number
  streakDays: number
  mathLevel: number
  chineseLevel: number
  englishLevel: number
  todayRedoCards: string[]
  todayPointsEarned: number
  carelessPointsThisWeek: number
  rewardProgress: {
    milkTea: number
    bbq: number
    puppy: number
  }
}

// 小语的默认档案
export const DEFAULT_STUDENT: StudentProfile = {
  name: '小语',
  grade: '六升初一',
  personality: '好强、有超越欲望、不畏难、坐得住；但敏感、抗拒批评、有逆反心理——不认别人定义，只认自己推出来的结论',
  interests: ['画画', '言情小说', '第五人格', '刷抖音', '鞠婧祎', '想发视频追爆点'],
  weaknesses: '用记具体题的方式学习，不会归纳题型、不会迁移方法。没见过的题型就不会。错题只抄不进脑子。马虎求快。',
  strengths: '成绩好（语93数94英98）、坐得住、有好强心',
}

// 默认上下文
export const DEFAULT_CONTEXT: SessionContext = {
  phase: 'opening',
  date: new Date().toISOString().split('T')[0],
  dayNumber: 1,
  totalPoints: 0,
  streakDays: 0,
  mathLevel: 3,
  chineseLevel: 3,
  englishLevel: 3,
  todayRedoCards: [],
  todayPointsEarned: 0,
  carelessPointsThisWeek: 0,
  rewardProgress: {
    milkTea: 0,
    bbq: 0,
    puppy: 0,
  },
}
