import { useRef, useEffect } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { PhaseIndicator } from './PhaseIndicator'
import { useChat } from '@/hooks/useChat'
import type { StudentProfile, SessionContext } from '@/lib/types'
import type { ChatMessage } from '@/types'
import { cn } from '@/lib/utils'

interface ChatViewProps {
  student: StudentProfile
  context: SessionContext
  initialMessages?: ChatMessage[]
  timeRemaining?: number
  className?: string
}

/** 当聊天页首次加载时的欢迎消息（系统消息，不计入对话历史） */
function getWelcomeMessages(dayNumber: number): ChatMessage[] {
  return [
    {
      id: 'welcome-system',
      sessionId: 'current',
      role: 'system',
      content: `--- ☀️ 第 ${dayNumber} 天 ---`,
      createdAt: new Date(),
    },
    {
      id: 'welcome-ai',
      sessionId: 'current',
      role: 'assistant',
      content: `早上好！☀️ 今天是第 ${dayNumber} 天啦。\n\n准备好了吗？我们先来聊聊天，然后进入今天的关卡～`,
      createdAt: new Date(),
    },
  ]
}

export function ChatView({
  student,
  context,
  initialMessages,
  timeRemaining = 1520,
  className,
}: ChatViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const {
    messages,
    isStreaming,
    error,
    send,
    clearError,
  } = useChat({
    student,
    context,
    initialMessages:
      initialMessages ?? getWelcomeMessages(context.dayNumber),
  })

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend(text: string) {
    send(text)
  }

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* 阶段指示器 */}
      <div className="px-3 py-2">
        <PhaseIndicator phase={context.phase} timeRemaining={timeRemaining} />
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="mx-3 mb-2 px-3 py-2 bg-alert-50 border border-alert-200 rounded-lg text-sm text-alert-500 flex items-center justify-between">
          <span>⚠️ {error}</span>
          <button
            onClick={clearError}
            className="ml-2 text-alert-400 hover:text-alert-500 font-medium"
          >
            知道了
          </button>
        </div>
      )}

      {/* 消息列表 */}
      <div className="flex-1 overflow-y-auto px-3 py-2 space-y-1">
        {messages.map((msg) => (
          <MessageBubble
            key={msg.id}
            role={msg.role}
            content={msg.content}
            isStreaming={msg.isStreaming}
            timestamp={msg.createdAt}
          />
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* 输入区 */}
      <ChatInput
        onSend={handleSend}
        disabled={isStreaming}
        placeholder="输入你的答案..."
      />
    </div>
  )
}
