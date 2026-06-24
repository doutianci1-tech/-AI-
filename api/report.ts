/**
 * 报告生成 API
 *
 * POST /api/report
 * 接收聚合后的学习数据，调用 DeepSeek 生成叙述部分（亮点、建议等）。
 * 代码聚合数据 + DeepSeek 写叙述 = 铁律 1 的混合模式。
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import type { DeepSeekMessage } from './_lib/deepseek.js'
import { callDeepSeek } from './_lib/deepseek.js'

// ===== 请求类型 =====

interface DailyReportRequest {
  type: 'daily'
  student: {
    name: string
    grade: string
    personality: string
    interests: string[]
    strengths: string
    weaknesses: string
  }
  stats: {
    date: string
    dayNumber: number
    moodLabel: string
    mathCompleted: number
    mathCorrect: number
    secondSubject: string
    secondCompleted: number
    secondCorrect: number
    cardsCreated: number
    pointsEarned: number
    totalPoints: number
    streakDays: number
    moodIn: number | null
    moodOut: number | null
  }
  recentMoods?: Array<{ date: string; score: number }>
}

interface WeeklyReportRequest {
  type: 'weekly'
  student: {
    name: string
    grade: string
    personality: string
    interests: string[]
    strengths: string
    weaknesses: string
  }
  stats: {
    weekNumber: number
    weekStart: string
    weekEnd: string
    daysCompleted: number
    totalDays: number
    mathRate: number
    chineseRate: number
    englishRate: number
    lastWeekMathRate: number | null
    lastWeekChineseRate: number | null
    lastWeekEnglishRate: number | null
    carelessPoints: number
    lastWeekCarelessPoints: number
    carelessTrend: string
    cardsCreated: number
    cardsGraduated: number
    totalCards: number
    pointsEarned: number
    totalPoints: number
    avgMood: number
    streakDays: number
    mathLevelStart: number
    mathLevelEnd: number
    chineseLevelStart: number
    chineseLevelEnd: number
    englishLevelStart: number
    englishLevelEnd: number
    rewardProgress: {
      milkTea: number
      bbq: number
      puppy: number
    }
  }
}

type ReportRequest = DailyReportRequest | WeeklyReportRequest

// ===== 生成每日简报的叙述部分 =====

async function generateDailyNarrative(
  req: DailyReportRequest,
): Promise<{ highlight: string; concern: string | null; suggestion: string | null }> {
  const { student, stats } = req

  const systemPrompt = `你是一位温暖、专业的家长沟通官。你的受众是孩子的哥哥嫂子（日常照看者），文化程度可能有限。你的口吻像微信聊天一样自然，用大白话，不用任何教育术语。

## 核心原则
- 先说好消息，再说问题（如果有）
- 用客观描述，不下判断。不说"她很差"，说"数学正负数连错3道"
- 亮点要真实具体，不编造
- 建议要具体可执行，不说"多关心孩子"，说"今晚夸她一句今天归纳的招式"
- 永远诚实但不吓人

## 输出格式
你必须返回严格的 JSON：
{
  "highlight": "一句话描述今天最值得表扬的事",
  "concern": "需要关注的问题，没有就返回null",
  "suggestion": "给家长的具体的、今晚就能做的小建议，没有就返回null"
}

## 孩子信息
- 名字：${student.name}
- 年级：${student.grade}
- 性格：${student.personality}
- 兴趣：${student.interests.join('、')}
- 擅长：${student.strengths}
- 需提升：${student.weaknesses}`

  const userMessage = `请为今天的学习生成简报叙述。

${student.name} 今天（第 ${stats.dayNumber} 天）的学习数据：
- 心情：${stats.moodLabel}（开场 ${stats.moodIn ?? '?'} 分，收尾 ${stats.moodOut ?? '?'} 分）
- 数学做了 ${stats.mathCompleted} 道，对了 ${stats.mathCorrect} 道
- ${stats.secondSubject === 'chinese' ? '语文' : '英语'}做了 ${stats.secondCompleted} 道，对了 ${stats.secondCorrect} 道
- 归纳了 ${stats.cardsCreated} 个新招式
- 今日积分 +${stats.pointsEarned}，累计 ${stats.totalPoints} 分
- 连续打卡 ${stats.streakDays} 天

请生成亮点、关注点和建议。`

  const messages: DeepSeekMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ]

  try {
    const result = await callDeepSeek(messages, {
      temperature: 0.5,
      maxTokens: 800,
      jsonMode: true,
    })
    const parsed = JSON.parse(result.choices[0].message.content)
    return {
      highlight: parsed.highlight || '今天坚持完成了全部学习任务！',
      concern: parsed.concern || null,
      suggestion: parsed.suggestion || null,
    }
  } catch (err) {
    console.error('[report] 每日叙述生成失败:', err)
    return {
      highlight: '今天坚持完成了全部学习任务！',
      concern: null,
      suggestion: null,
    }
  }
}

// ===== 生成每周周报的叙述部分 =====

async function generateWeeklyNarrative(
  req: WeeklyReportRequest,
): Promise<{
  summary: string
  mathNote: string
  chineseNote: string
  englishNote: string
  methodGrowth: string
  carelessNote: string
  inductionNote: string
  moodSummary: string
  moodHigh: string
  moodLow: string | null
  moodWarning: string | null
  suggestions: string[]
  nextWeek: {
    math: string
    chinese: string
    english: string
    special: string | null
  }
}> {
  const { student, stats } = req

  const systemPrompt = `你是一位温暖、专业的学习分析师。你为孩子的叔叔（远程指导者）写周报。口吻可以比日报稍微专业一点，但仍然说人话。给数据、给趋势、给判断依据。你需要标出"哪里需要家长介入"。

## 核心原则
- "一句话总结"是最重要的一行，准确、具体、正面
- 学习方法成长要翻译成大白话（不说"元认知"，说"她开始自己归纳方法了"）
- 情绪部分诚实但不吓人
- 建议具体到"这周做什么"
- 不作抽象判断、不贴标签、不制造焦虑

## 输出格式
严格 JSON：
{
  "summary": "一句话概括这周最重要的变化或进展",
  "mathNote": "数学本周学了什么、掌握好的、还需巩固的、下周计划（连贯的1-2段话）",
  "chineseNote": "语文同上",
  "englishNote": "英语同上",
  "methodGrowth": "学习方法能力的变化，用大白话描述",
  "carelessNote": "粗心趋势的描述",
  "inductionNote": "归纳习惯的描述",
  "moodSummary": "整体情绪状态描述",
  "moodHigh": "本周一个开心/有成就感的瞬间",
  "moodLow": "本周情绪低谷，没有就返回null",
  "moodWarning": "需要家长注意的情绪问题，没有就返回null",
  "suggestions": ["具体建议1", "具体建议2", "具体建议3"],
  "nextWeek": {
    "math": "下周数学预告",
    "chinese": "下周语文预告",
    "english": "下周英语预告",
    "special": "特别安排，没有就返回null"
  }
}`

  const userMessage = `请为 ${student.name}（${student.grade}，性格${student.personality}）生成第 ${stats.weekNumber} 周周报。

本周数据（${stats.weekStart} ~ ${stats.weekEnd}）：
- 完成 ${stats.daysCompleted}/${stats.totalDays} 天
- 数学做对率 ${stats.mathRate}%（上周 ${stats.lastWeekMathRate ?? '?'}%）
- 语文做对率 ${stats.chineseRate}%（上周 ${stats.lastWeekChineseRate ?? '?'}%）
- 英语做对率 ${stats.englishRate}%（上周 ${stats.lastWeekEnglishRate ?? '?'}%）
- 粗心丢分 ${stats.carelessPoints}（上周 ${stats.lastWeekCarelessPoints}，趋势：${stats.carelessTrend === 'down' ? '下降↓' : stats.carelessTrend === 'up' ? '上升↑' : '持平→'}）
- 归纳新卡片 ${stats.cardsCreated} 张，毕业 ${stats.cardsGraduated} 道错题
- 累计卡片 ${stats.totalCards} 张
- 本周积分 +${stats.pointsEarned}，累计 ${stats.totalPoints} 分
- 平均心情 ${stats.avgMood}/5
- 连续打卡 ${stats.streakDays} 天
- 数学难度 L${stats.mathLevelStart} → L${stats.mathLevelEnd}
- 语文难度 L${stats.chineseLevelStart} → L${stats.chineseLevelEnd}
- 英语难度 L${stats.englishLevelStart} → L${stats.englishLevelEnd}
- 奖励进度：奶茶 ${stats.rewardProgress.milkTea}%，烤肉 ${stats.rewardProgress.bbq}%，小狗 ${stats.rewardProgress.puppy}%

她的兴趣：${student.interests.join('、')}。请据此生成周报叙述内容。`

  const messages: DeepSeekMessage[] = [
    { role: 'system', content: systemPrompt },
    { role: 'user', content: userMessage },
  ]

  try {
    const result = await callDeepSeek(messages, {
      temperature: 0.5,
      maxTokens: 2000,
      jsonMode: true,
    })
    const parsed = JSON.parse(result.choices[0].message.content)
    return {
      summary: parsed.summary || '本周学习顺利推进中。',
      mathNote: parsed.mathNote || '本周数学按计划进行。',
      chineseNote: parsed.chineseNote || '本周语文按计划进行。',
      englishNote: parsed.englishNote || '本周英语按计划进行。',
      methodGrowth: parsed.methodGrowth || '学习方法在稳步成长中。',
      carelessNote: parsed.carelessNote || '粗心情况正常。',
      inductionNote: parsed.inductionNote || '归纳习惯在建立中。',
      moodSummary: parsed.moodSummary || '整体情绪正常。',
      moodHigh: parsed.moodHigh || '本周有开心时刻。',
      moodLow: parsed.moodLow || null,
      moodWarning: parsed.moodWarning || null,
      suggestions: parsed.suggestions || ['继续保持现在的节奏。'],
      nextWeek: {
        math: parsed.nextWeek?.math || '继续按计划推进。',
        chinese: parsed.nextWeek?.chinese || '继续按计划推进。',
        english: parsed.nextWeek?.english || '继续按计划推进。',
        special: parsed.nextWeek?.special || null,
      },
    }
  } catch (err) {
    console.error('[report] 周报叙述生成失败:', err)
    return fallbackWeeklyNarrative(stats)
  }
}

function fallbackWeeklyNarrative(stats: WeeklyReportRequest['stats']) {
  return {
    summary: `${stats.daysCompleted}/${stats.totalDays} 天完成了学习，积分增长中。`,
    mathNote: `数学做对率 ${stats.mathRate}%，按计划推进中。`,
    chineseNote: `语文做对率 ${stats.chineseRate}%，按计划推进中。`,
    englishNote: `英语做对率 ${stats.englishRate}%，按计划推进中。`,
    methodGrowth: '学习方法在稳步成长中。',
    carelessNote: `本周粗心丢 ${stats.carelessPoints} 分，趋势${stats.carelessTrend === 'down' ? '下降' : stats.carelessTrend === 'up' ? '上升' : '持平'}。`,
    inductionNote: `本周归纳了 ${stats.cardsCreated} 个新招式，习惯在建立中。`,
    moodSummary: '整体情绪正常。',
    moodHigh: '本周有认真学习的好时刻。',
    moodLow: null,
    moodWarning: null,
    suggestions: ['继续保持现在的学习节奏。'],
    nextWeek: {
      math: '继续按计划推进。',
      chinese: '继续按计划推进。',
      english: '继续按计划推进。',
      special: null,
    },
  }
}

// ===== Handler (Node.js 风格，兼容 Vercel Serverless) =====

export async function handleReport(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: '仅支持 POST 请求' }))
    return
  }

  let bodyStr = ''
  try {
    bodyStr = await readBody(req)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Invalid request body' }))
    return
  }

  let body: ReportRequest
  try {
    body = JSON.parse(bodyStr)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Invalid JSON' }))
    return
  }

  try {
    if (body.type === 'daily') {
      const narrative = await generateDailyNarrative(body)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(narrative))
    } else if (body.type === 'weekly') {
      const narrative = await generateWeeklyNarrative(body)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(narrative))
    } else {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: `未知报告类型: ${(body as ReportRequest).type}` }))
    }
  } catch (err) {
    console.error('[report] 处理失败:', err)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: '报告生成失败' }))
  }
}

// Vercel Serverless Function 默认导出
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  return handleReport(req, res)
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')))
    req.on('error', reject)
  })
}
