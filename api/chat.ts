/**
 * Chat API Handler
 *
 * 核心聊天端点：组装提示词 → 调用 DeepSeek → 流式返回。
 * 可被 Express 和 Vercel Serverless 共用。
 */

import type { IncomingMessage, ServerResponse } from 'node:http'
import { streamDeepSeek, parseSSEStream } from './_lib/deepseek.js'
import { buildMessages } from './_lib/promptBuilder.js'
import type { StudentProfile, SessionContext } from './_lib/promptBuilder.js'

export interface ChatRequest {
  message: string
  student: StudentProfile
  context: SessionContext
  history: Array<{ role: 'user' | 'assistant'; content: string }>
}

/**
 * 处理聊天请求（流式 SSE）
 *
 * 用法（Express）：
 *   app.post('/api/chat', handleChat)
 *
 * 用法（Vercel）：
 *   export default async function handler(req, res) { return handleChat(req, res) }
 */
export async function handleChat(
  req: IncomingMessage,
  res: ServerResponse,
): Promise<void> {
  // 只接受 POST
  if (req.method !== 'POST') {
    res.writeHead(405, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Method not allowed' }))
    return
  }

  // 读取请求体
  let bodyStr = ''
  try {
    bodyStr = await readBody(req)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Invalid request body' }))
    return
  }

  let parsed: ChatRequest
  try {
    parsed = JSON.parse(bodyStr)
  } catch {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: 'Invalid JSON' }))
    return
  }

  const { message, student, context, history } = parsed

  if (!message || !student || !context) {
    res.writeHead(400, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: '缺少必填字段：message, student, context' }))
    return
  }

  // 组装 messages
  const messages = buildMessages(student, context, history || [], message)

  // 调用 DeepSeek 流式
  let stream: ReadableStream<Uint8Array>
  try {
    stream = await streamDeepSeek(messages)
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : 'Unknown error'
    console.error('[chat] DeepSeek 调用失败:', errMsg)

    // 如果 API key 没配，返回明确提示
    if (errMsg.includes('DEEPSEEK_API_KEY')) {
      res.writeHead(500, { 'Content-Type': 'application/json' })
      res.end(
        JSON.stringify({
          error: 'DeepSeek API key 未配置。请将 .env.example 复制为 .env 并填入你的 key。',
        }),
      )
      return
    }

    res.writeHead(502, { 'Content-Type': 'application/json' })
    res.end(JSON.stringify({ error: `DeepSeek 请求失败: ${errMsg}` }))
    return
  }

  // 设置 SSE 响应头
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
    'X-Accel-Buffering': 'no', // 禁用 nginx 缓冲
  })

  // 逐块推送
  try {
    for await (const chunk of parseSSEStream(stream)) {
      if (chunk.done) {
        res.write('data: [DONE]\n\n')
        break
      }
      // 每块内容作为 SSE data 发送
      const payload = JSON.stringify({ content: chunk.content })
      res.write(`data: ${payload}\n\n`)
    }
  } catch (err) {
    console.error('[chat] 流式传输中断:', err)
    res.write(
      `data: ${JSON.stringify({ error: '流式传输中断' })}\n\n`,
    )
  }

  res.end()
}

// Vercel Serverless Function 默认导出
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  return handleChat(req, res)
}

/** 读取 HTTP 请求体 */
function readBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    req.on('data', (chunk: Buffer) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf-8')))
    req.on('error', reject)
  })
}
