/**
 * Problem API Handler
 *
 * 出题 + 判题接口。代码决定"出什么"，DeepSeek 执行"出题"和"判断"。
 *
 * 铁律 1：出题方向（科目/知识点/难度）由代码决定，DeepSeek 只负责生成具体题目。
 * 铁律 1：判分类（correct/careless/dontknow）由 DeepSeek 判断，但代码记录入库。
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import { callDeepSeek } from './_lib/deepseek.js'
import type { DeepSeekMessage } from './_lib/deepseek.js'
import { buildSystemPrompt } from './_lib/promptBuilder.js'
import type { StudentProfile, SessionContext } from './_lib/promptBuilder.js'

// ===== 请求类型 =====

interface GenerateProblemRequest {
  action: 'generate'
  student: StudentProfile
  context: SessionContext
  subject: 'math' | 'chinese' | 'english'
  topic: string
  difficulty: number // 1-5
}

interface JudgeAnswerRequest {
  action: 'judge'
  student: StudentProfile
  context: SessionContext
  subject: string
  problem: string
  answer: string
  correctAnswer?: string
}

type ProblemRequest = GenerateProblemRequest | JudgeAnswerRequest

// ===== 响应类型 =====

interface GenerateProblemResponse {
  subject: string
  topic: string
  difficulty: number
  question: string
  answer: string
  solution?: string
}

interface JudgeAnswerResponse {
  correct: boolean
  errorType: 'correct' | 'careless' | 'dontknow'
  hint?: string
  specificPraise?: string // 具体肯定（L3 铁律）
}

// ===== Handler =====

export async function handleProblem(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Method not allowed' }))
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

  let parsed: ProblemRequest
  try {
    parsed = JSON.parse(bodyStr)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Invalid JSON' }))
    return
  }

  try {
    if (parsed.action === 'generate') {
      const result = await handleGenerate(parsed)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(result))
    } else if (parsed.action === 'judge') {
      const result = await handleJudge(parsed)
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(result))
    } else {
      res.writeHead(400, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ error: 'Invalid action' }))
    }
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Unknown error'
    console.error('[problem] error:', errMsg)
    res.writeHead(500, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: errMsg }))
  }
}

// ===== 出题 =====

async function handleGenerate(
  req: GenerateProblemRequest,
): Promise<GenerateProblemResponse> {
  const { student, context, subject, topic, difficulty } = req

  const systemPrompt = buildSystemPrompt(student, context)

  const messages: DeepSeekMessage[] = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `请出一道${subjectLabel(subject)}题。

要求：
- 知识点：${topic}
- 难度：L${difficulty}（1最简单，5最难）
- 返回 JSON 格式：{ "question": "题目", "answer": "正确答案", "solution": "简要解题思路" }
- 题目要像游戏关卡一样有趣，可以加入小语喜欢的元素（画画、第五人格、鞠婧祎等）
- 只返回 JSON，不要其他文字`,
    },
  ]

  const completion = await callDeepSeek(messages, {
    temperature: 0.8,
    jsonMode: true,
  })

  const content = completion.choices[0]?.message?.content || '{}'
  const parsed = JSON.parse(content)

  return {
    subject,
    topic,
    difficulty,
    question: parsed.question || '（题目生成失败，请重试）',
    answer: parsed.answer || '',
    solution: parsed.solution,
  }
}

// ===== 判题 =====

async function handleJudge(
  req: JudgeAnswerRequest,
): Promise<JudgeAnswerResponse> {
  const { student, context, problem, answer, correctAnswer } = req

  const systemPrompt = buildSystemPrompt(student, context)

  const correctAnswerLine = correctAnswer
    ? `正确答案：${correctAnswer}`
    : '请根据题目判断答案对错。'

  const messages: DeepSeekMessage[] = [
    { role: 'system', content: systemPrompt },
    {
      role: 'user',
      content: `你是学习搭子，现在需要判断孩子的答案。

题目：${problem}
孩子答案：${answer}
${correctAnswerLine}

请判断：
1. 答案对错
2. 如果错：是"真不会"（完全没思路/概念不清）还是"粗心"（会做但马虎算错/看错）？
3. 如果错：给一句不剧透的引导语（hint），帮她找到方向
4. 如果对：给一句具体肯定（specificPraise），不要说"你真棒"，要点出她哪里做得好

返回 JSON：
{
  "correct": true/false,
  "errorType": "correct" | "careless" | "dontknow",
  "hint": "引导语（错时必填）",
  "specificPraise": "具体肯定（对时必填）"
}

只返回 JSON，不要其他文字。`,
    },
  ]

  const completion = await callDeepSeek(messages, {
    temperature: 0.3,
    jsonMode: true,
  })

  const content = completion.choices[0]?.message?.content || '{}'
  const parsed = JSON.parse(content)

  return {
    correct: parsed.correct ?? false,
    errorType: parsed.errorType || 'dontknow',
    hint: parsed.hint,
    specificPraise: parsed.specificPraise,
  }
}

// Vercel Serverless Function 默认导出
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  return handleProblem(req, res)
}

// ===== 工具 =====

function subjectLabel(subject: string): string {
  const labels: Record<string, string> = {
    math: '数学',
    chinese: '语文',
    english: '英语',
  }
  return labels[subject] || subject
}

function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')))
    req.on('error', reject)
  })
}
