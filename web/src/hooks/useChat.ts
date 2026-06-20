/**
 * useChat — 聊天状态管理 Hook
 *
 * 管理消息列表、发送消息、流式接收回复。
 * 封装了与后端 /api/chat 的 SSE 通信。
 */

import { useState, useRef, useCallback } from 'react'
import { streamChat, readChatStream } from '@/lib/api'
import type { StudentProfile, SessionContext } from '@/lib/types'
import type { ChatMessage } from '@/types'

interface UseChatOptions {
  student: StudentProfile
  context: SessionContext
  initialMessages?: ChatMessage[]
  onMessageSent?: () => void
}

interface UseChatReturn {
  messages: ChatMessage[]
  isStreaming: boolean
  error: string | null
  send: (text: string) => Promise<void>
  clearError: () => void
}

export function useChat({
  student,
  context,
  initialMessages = [],
  onMessageSent,
}: UseChatOptions): UseChatReturn {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [isStreaming, setIsStreaming] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // 用 ref 保存最新的 student/context，避免 send 回调闭包过期
  const studentRef = useRef(student)
  const contextRef = useRef(context)
  studentRef.current = student
  contextRef.current = context

  const send = useCallback(
    async (text: string) => {
      if (!text.trim() || isStreaming) return

      setError(null)

      // 1. 添加用户消息
      const userMsg: ChatMessage = {
        id: `user-${Date.now()}`,
        sessionId: 'current',
        role: 'user',
        content: text,
        createdAt: new Date(),
      }
      setMessages((prev) => [...prev, userMsg])
      onMessageSent?.()

      // 2. 添加空的 AI 消息（流式填充）
      const aiMsgId = `ai-${Date.now()}`
      const aiMsg: ChatMessage = {
        id: aiMsgId,
        sessionId: 'current',
        role: 'assistant',
        content: '',
        createdAt: new Date(),
        isStreaming: true,
      }
      setMessages((prev) => [...prev, aiMsg])
      setIsStreaming(true)

      // 3. 构建对话历史（不含刚加的这两条）
      const history: Array<{ role: 'user' | 'assistant'; content: string }> = []
      for (const msg of messages) {
        if (msg.role === 'user' || msg.role === 'assistant') {
          history.push({ role: msg.role, content: msg.content })
        }
      }

      // 4. 调用流式 API
      try {
        const response = await streamChat({
          message: text,
          student: studentRef.current,
          context: contextRef.current,
          history,
        })

        let fullContent = ''

        for await (const chunk of readChatStream(response)) {
          if (chunk.done) break
          fullContent += chunk.content
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId
                ? { ...m, content: fullContent, isStreaming: true }
                : m,
            ),
          )
        }

        // 5. 标记流式完成
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId ? { ...m, isStreaming: false } : m,
          ),
        )
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : '发送失败'
        setError(errMsg)

        // 在 AI 消息中显示错误
        setMessages((prev) =>
          prev.map((m) =>
            m.id === aiMsgId
              ? {
                  ...m,
                  content: `⚠️ ${errMsg}\n\n请检查 DeepSeek API Key 是否已配置（复制 .env.example 为 .env 并填入你的 key）。`,
                  isStreaming: false,
                }
              : m,
          ),
        )
      } finally {
        setIsStreaming(false)
      }
    },
    [messages, isStreaming],
  )

  const clearError = useCallback(() => setError(null), [])

  return { messages, isStreaming, error, send, clearError }
}
