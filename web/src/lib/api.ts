/**
 * 前端 API Client
 *
 * 封装对所有后端 API 的调用。后端地址在开发时指向 Vite dev server（同一端口），
 * 生产环境指向 Vercel 同域。
 */

import type { StudentProfile, SessionContext } from './types'

// ===== 类型定义（与后端 Problem API 对齐） =====

export interface GenerateProblemRequest {
  action: 'generate'
  student: StudentProfile
  context: SessionContext
  subject: 'math' | 'chinese' | 'english'
  topic: string
  difficulty: number
}

export interface GenerateProblemResponse {
  subject: string
  topic: string
  difficulty: number
  question: string
  answer: string
  solution?: string
}

export interface JudgeAnswerRequest {
  action: 'judge'
  student: StudentProfile
  context: SessionContext
  subject: string
  problem: string
  answer: string
  correctAnswer?: string
}

export interface JudgeAnswerResponse {
  correct: boolean
  errorType: 'correct' | 'careless' | 'dontknow'
  hint?: string
  specificPraise?: string
}

// ===== 类型定义（与后端 ChatRequest 对齐） =====

export interface ChatRequest {
  message: string
  student: StudentProfile
  context: SessionContext
  history: Array<{ role: 'user' | 'assistant'; content: string }>
}

export interface HealthResponse {
  status: string
  deepseek: boolean
  supabase: boolean
}

// ===== 流式聊天 =====

/**
 * 发送聊天消息，返回 SSE 流。
 * 使用 fetch + ReadableStream 读取流式响应。
 *
 * 用法:
 *   const stream = streamChat({ message, student, context, history })
 *   for await (const chunk of readChatStream(stream)) {
 *     if (chunk.done) break
 *     console.log(chunk.content) // 逐字追加到 UI
 *   }
 */
export async function streamChat(request: ChatRequest): Promise<Response> {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request),
  })

  if (!response.ok) {
    // 尝试解析错误 JSON
    let errorMsg = `API 错误 (${response.status})`
    try {
      const err = await response.json()
      if (err.error) errorMsg = err.error
    } catch {
      // 非 JSON 响应，使用默认消息
    }
    throw new Error(errorMsg)
  }

  return response
}

/**
 * 从 SSE Response 中逐块读取内容
 */
export async function* readChatStream(
  response: Response,
): AsyncGenerator<{ content: string; done: boolean }> {
  if (!response.body) {
    throw new Error('响应体为空')
  }

  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6)
        if (data === '[DONE]') {
          yield { content: '', done: true }
          return
        }

        try {
          const parsed = JSON.parse(data)
          if (parsed.content) {
            yield { content: parsed.content, done: false }
          }
          if (parsed.error) {
            throw new Error(parsed.error)
          }
        } catch (err) {
          if (err instanceof SyntaxError) continue // 解析失败，跳过
          throw err
        }
      }
    }
  } finally {
    reader.releaseLock()
  }

  yield { content: '', done: true }
}

// ===== 健康检查 =====

export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch('/api/health')
  return response.json()
}

// ===== 出题 + 判题 =====

/**
 * 生成题目 — 代码指定科目/知识点/难度，DeepSeek 出题
 */
export async function generateProblem(
  req: Omit<GenerateProblemRequest, 'action'>,
): Promise<GenerateProblemResponse> {
  const response = await fetch('/api/problem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...req, action: 'generate' }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: '出题失败' }))
    throw new Error(err.error || `API 错误 (${response.status})`)
  }

  return response.json()
}

/**
 * 判题 — DeepSeek 判断对错并分类（correct/careless/dontknow）
 */
export async function judgeAnswer(
  req: Omit<JudgeAnswerRequest, 'action'>,
): Promise<JudgeAnswerResponse> {
  const response = await fetch('/api/problem', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...req, action: 'judge' }),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: '判题失败' }))
    throw new Error(err.error || `API 错误 (${response.status})`)
  }

  return response.json()
}
