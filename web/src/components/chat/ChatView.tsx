import { useState, useRef, useEffect } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { PhaseIndicator } from './PhaseIndicator'
import type { ChatMessage, PhaseType } from '@/types'
import { cn } from '@/lib/utils'

interface ChatViewProps {
  phase?: PhaseType
  timeRemaining?: number
  className?: string
}

// Mock 初始消息
const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: '1',
    sessionId: 's1',
    role: 'system',
    content: '--- ☀️ 开场 ---',
    createdAt: new Date(),
  },
  {
    id: '2',
    sessionId: 's1',
    role: 'assistant',
    content: '早上好，小语！☀️ 今天是第 8 天啦。\n\n先来回顾一下昨天的关卡——你还记得"折扣题"的招式是什么吗？🤔',
    createdAt: new Date(),
  },
  {
    id: '3',
    sessionId: 's1',
    role: 'user',
    content: '用原价乘以折扣率等于售价',
    createdAt: new Date(),
  },
  {
    id: '4',
    sessionId: 's1',
    role: 'assistant',
    content: '完美！👏 "原价 × 折扣率 = 售价"——这招你已经刻在脑子里了。\n\n今天的数学关卡是 **正负数运算**，准备好了吗？我们先来一道热身题试试手感😏',
    createdAt: new Date(),
  },
]

export function ChatView({ timeRemaining = 1520, className }: ChatViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(INITIAL_MESSAGES)
  const [isStreaming, setIsStreaming] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend(text: string) {
    // 添加用户消息
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sessionId: 's1',
      role: 'user',
      content: text,
      createdAt: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])

    // Mock AI 回复（流式模拟）
    setIsStreaming(true)
    const aiMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      sessionId: 's1',
      role: 'assistant',
      content: '',
      createdAt: new Date(),
      isStreaming: true,
    }
    setMessages((prev) => [...prev, aiMsg])

    // 模拟逐字输出
    const response = getMockResponse(text)
    let i = 0
    const interval = setInterval(() => {
      i++
      setMessages((prev) =>
        prev.map((m) =>
          m.id === aiMsg.id
            ? { ...m, content: response.slice(0, i), isStreaming: i < response.length }
            : m,
        ),
      )
      if (i >= response.length) {
        clearInterval(interval)
        setIsStreaming(false)
      }
    }, 40)
  }

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* 阶段指示器 */}
      <div className="px-3 py-2">
        <PhaseIndicator phase="math" timeRemaining={timeRemaining} />
      </div>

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

/** Mock 回复（后续替换为真实 API） */
function getMockResponse(userInput: string): string {
  if (userInput.includes('正') || userInput.includes('负')) {
    return '不错！你对正负数已经有感觉了👏\n\n来看看这道题：\n**计算：(-3) + (+8) = ？**\n\n先想想：加一个正数，相当于在数轴上往哪边走？'
  }
  if (userInput.includes('5')) {
    return '完全正确！🎉\n\n(-3) + (+8) = 5\n\n你是在数轴上从 -3 开始往右走 8 步对吧？这就是"加上一个正数 = 往右走"的直觉，非常准！\n\n**+2 积分** ⭐'
  }
  return '嗯，我在听～你能再说详细一点吗？🤔'
}
