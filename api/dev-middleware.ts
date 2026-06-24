/**
 * Vite Dev Server API 中间件
 *
 * 在 Vite 开发服务器中直接挂载 API 路由，本地开发无需额外进程。
 * 生产环境由 Vercel Serverless Functions 处理。
 *
 * 本文件由 vite.config.ts 动态导入，仅在开发环境运行。
 */

import { handleChat } from './chat.js'
import { handleProblem } from './problem.js'
import { handleReport } from './report.js'

/** ViteDevServer 的最小类型（避免依赖 vite 包） */
interface DevServer {
  middlewares: {
    use: (
      path: string,
      handler: (
        req: import('node:http').IncomingMessage,
        res: import('node:http').ServerResponse,
        next: () => void,
      ) => void,
    ) => void
  }
}

export function setupApiMiddleware(server: DevServer): void {
  // POST /api/chat — 核心聊天端点（流式 SSE）
  server.middlewares.use('/api/chat', async (req, res, next) => {
    if (req.method !== 'POST') {
      next()
      return
    }
    try {
      await handleChat(req, res)
    } catch (err) {
      console.error('[api] chat error:', err)
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Internal server error' }))
      }
    }
  })

  // GET /api/health — 健康检查
  server.middlewares.use('/api/health', (_req, res) => {
    const hasDeepSeek =
      !!process.env['DEEPSEEK_API_KEY'] &&
      process.env['DEEPSEEK_API_KEY'] !== 'sk-your-key-here'
    const hasSupabase =
      !!process.env['SUPABASE_URL'] &&
      process.env['SUPABASE_URL'] !== 'https://your-project.supabase.co'

    res.writeHead(200, { 'Content-Type': 'application/json' })
    res.end(
      JSON.stringify({
        status: 'ok',
        deepseek: hasDeepSeek,
        supabase: hasSupabase,
      }),
    )
  })

  // POST /api/problem — 出题 + 判题
  server.middlewares.use('/api/problem', async (req, res, next) => {
    if (req.method !== 'POST') {
      next()
      return
    }
    try {
      await handleProblem(req, res)
    } catch (err) {
      console.error('[api] problem error:', err)
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Internal server error' }))
      }
    }
  })

  // POST /api/report — 报告生成（日报/周报）
  server.middlewares.use('/api/report', async (req, res, next) => {
    if (req.method !== 'POST') {
      next()
      return
    }
    try {
      const chunks: Buffer[] = []
      for await (const chunk of req) {
        chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk)
      }
      const body = Buffer.concat(chunks).toString('utf-8')
      const response = await handleReport(
        new Request('http://localhost/api/report', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
        }),
      )
      const data = await response.text()
      res.writeHead(response.status, {
        'Content-Type': response.headers.get('Content-Type') || 'application/json',
      })
      res.end(data)
    } catch (err) {
      console.error('[api] report error:', err)
      if (!res.headersSent) {
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Internal server error' }))
      }
    }
  })

  console.log('[api] ✓ API 路由已挂载到 Vite dev server')
  console.log('[api]   POST /api/chat    → DeepSeek 流式对话')
  console.log('[api]   POST /api/problem → 出题 + 判题')
  console.log('[api]   POST /api/report  → 报告生成（日报/周报）')
  console.log('[api]   GET  /api/health   → 健康检查')
}
