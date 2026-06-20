/**
 * 提示词组装器（铁律 2 的实现）
 *
 * 每轮请求时动态组装 system prompt：
 *   最终 system prompt = 基础人设(常驻) + 当前阶段片段 + 孩子档案 + 当前上下文
 *
 * 所有片段文件位于 prompts/ 目录下。
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { DeepSeekMessage } from './deepseek.js'

// 项目根目录（api/ 的上一级）
const ROOT_DIR = join(import.meta.dirname, '..', '..')

/** 从 prompts/ 目录读取 markdown 片段 */
function readPrompt(filename: string): string {
  const filePath = join(ROOT_DIR, 'prompts', filename)
  try {
    return readFileSync(filePath, 'utf-8')
  } catch {
    console.warn(`[promptBuilder] 找不到提示词文件: ${filePath}`)
    return ''
  }
}

/** 阶段类型 */
export type PhaseType = 'opening' | 'math' | 'chinese' | 'english' | 'review' | 'closing'

/** 孩子档案（简化版，完整档案见 prompts/system_base.md） */
export interface StudentProfile {
  name: string
  grade: string
  personality: string
  interests: string[]
  weaknesses: string
  strengths: string
  aiName?: string // 她给 AI 起的名字
}

/** 当前上下文（由代码层实时计算后传入） */
export interface SessionContext {
  phase: PhaseType
  date: string
  dayNumber: number // 第几天（1-20）
  totalPoints: number
  streakDays: number
  mathLevel: number
  chineseLevel: number
  englishLevel: number
  todayRedoCards: string[] // 今天要重做的错题卡片摘要
  todayPointsEarned: number
  carelessPointsThisWeek: number
  rewardProgress: {
    milkTea: number // 0-100
    bbq: number // 0-100
    puppy: number // 0-100
  }
}

/** 组装最终 system prompt */
export function buildSystemPrompt(
  profile: StudentProfile,
  context: SessionContext,
): string {
  const base = readPrompt('system_base.md')
  const phase = readPrompt(`phases/${context.phase}.md`)

  const parts: string[] = [base]

  // 当前阶段
  if (phase) {
    parts.push(`\n## 当前阶段：${phaseLabel(context.phase)}\n${phase}`)
  }

  // 孩子档案
  parts.push(`\n## 你面对的孩子\n${renderProfile(profile)}`)

  // 实时上下文
  parts.push(`\n## 当前上下文\n${renderContext(context)}`)

  return parts.join('\n')
}

function phaseLabel(phase: PhaseType): string {
  const labels: Record<PhaseType, string> = {
    opening: '开场（9:00-9:10）',
    math: '数学主攻（9:10-9:40）',
    chinese: '语文时段（9:50-10:20）',
    english: '英语时段（9:50-10:20）',
    review: '归纳+画卡片（10:30-10:50）',
    closing: '收尾（10:50-11:00）',
  }
  return labels[phase]
}

function renderProfile(profile: StudentProfile): string {
  return [
    `- 名字：${profile.name}`,
    `- 年级：${profile.grade}`,
    `- 性格：${profile.personality}`,
    profile.aiName ? `- AI 搭子名：${profile.aiName}（她给你起的名字）` : '',
    `- 强项：${profile.strengths}`,
    `- 待攻克的：${profile.weaknesses}`,
    `- 兴趣钩子：${profile.interests.join('、')}`,
  ]
    .filter(Boolean)
    .join('\n')
}

function renderContext(ctx: SessionContext): string {
  const lines: string[] = [
    `- 今天是第 ${ctx.dayNumber} 天学习（共 20 天）`,
    `- 当前日期：${ctx.date}`,
    `- 累计积分：${ctx.totalPoints} 分`,
    `- 连续打卡：${ctx.streakDays} 天`,
    `- 今日已得：${ctx.todayPointsEarned} 分`,
  ]

  if (ctx.todayRedoCards.length > 0) {
    lines.push(`- ⚡ 今天要闪电重做的错题：${ctx.todayRedoCards.join('；')}`)
  }

  if (ctx.phase === 'review') {
    lines.push(`- 本周粗心丢分：${ctx.carelessPointsThisWeek} 分`)
  }

  lines.push(
    `- 数学 L${ctx.mathLevel} / 语文 L${ctx.chineseLevel} / 英语 L${ctx.englishLevel}`,
  )

  lines.push(
    `- 奖励进度：奶茶${ctx.rewardProgress.milkTea}% 烤肉${ctx.rewardProgress.bbq}% 小狗${ctx.rewardProgress.puppy}%`,
  )

  return lines.join('\n')
}

/**
 * 构建 DeepSeek messages 数组（含历史对话）
 */
export function buildMessages(
  profile: StudentProfile,
  context: SessionContext,
  history: Array<{ role: 'user' | 'assistant'; content: string }>,
  userMessage: string,
): DeepSeekMessage[] {
  const systemPrompt = buildSystemPrompt(profile, context)

  const messages: DeepSeekMessage[] = [
    { role: 'system', content: systemPrompt },
  ]

  // 只带最近 20 轮对话（节省 token，DeepSeek 1M 上下文绰绰有余但不浪费）
  const recentHistory = history.slice(-20)

  for (const msg of recentHistory) {
    messages.push({ role: msg.role, content: msg.content })
  }

  messages.push({ role: 'user', content: userMessage })

  return messages
}
