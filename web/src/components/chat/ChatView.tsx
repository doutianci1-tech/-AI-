import { useRef, useEffect, useState } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { PhaseIndicator } from './PhaseIndicator'
import { useChat } from '@/hooks/useChat'
import { generateProblem, type GenerateProblemResponse } from '@/lib/api'
import type { StudentProfile, SessionContext } from '@/lib/types'
import type { ChatMessage } from '@/types'
import { cn } from '@/lib/utils'

interface ChatViewProps {
  student: StudentProfile
  context: SessionContext
  initialMessages?: ChatMessage[]
  timeRemaining?: number
  className?: string
  /** 当做出题行为时通知父组件（用于记录积分/难度） */
  onProblemGenerated?: (problem: GenerateProblemResponse) => void
  onAnswerSubmitted?: () => void
}

/** 欢迎消息 */
function getWelcomeMessages(dayNumber: number, todayRedos: string[]): ChatMessage[] {
  const messages: ChatMessage[] = [
    {
      id: 'welcome-system',
      sessionId: 'current',
      role: 'system',
      content: `--- ☀️ 第 ${dayNumber} 天 ---`,
      createdAt: new Date(),
    },
  ]

  if (todayRedos.length > 0) {
    messages.push({
      id: 'welcome-redo',
      sessionId: 'current',
      role: 'system',
      content: `⚡ 今天有 ${todayRedos.length} 张卡片要闪电重做！`,
      createdAt: new Date(),
    })
  }

  messages.push({
    id: 'welcome-ai',
    sessionId: 'current',
    role: 'assistant',
    content: `早上好！☀️ 今天是第 ${dayNumber} 天啦。\n\n${todayRedos.length > 0 ? `先来看看今天要重做的关卡～然后` : ''}准备好了吗？我们开始今天的冒险吧！`,
    createdAt: new Date(),
  })

  return messages
}

export function ChatView({
  student,
  context,
  initialMessages,
  timeRemaining = 1520,
  className,
  onProblemGenerated,
  onAnswerSubmitted,
}: ChatViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [currentProblem, setCurrentProblem] = useState<GenerateProblemResponse | null>(null)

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
      initialMessages ?? getWelcomeMessages(context.dayNumber, context.todayRedoCards),
    onMessageSent: onAnswerSubmitted,
  })

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  function handleSend(text: string) {
    send(text)
  }

  /** 生成一道题 */
  async function handleGenerateProblem() {
    setIsGenerating(true)
    try {
      const problem = await generateProblem({
        student,
        context,
        subject: context.phase as 'math' | 'chinese' | 'english',
        topic: getTopicForPhase(context.phase),
        difficulty: context.mathLevel, // 使用对应学科难度
      })

      setCurrentProblem(problem)

      // 在聊天中显示题目
      setTimeout(() => {
        send(`[系统出题]\n${problem.question}`)
      }, 100)

      onProblemGenerated?.(problem)
    } catch (err) {
      console.error('出题失败:', err)
    } finally {
      setIsGenerating(false)
    }
  }

  /** 判断当前阶段是否应该显示出题按钮 */
  const showGenerateButton =
    (context.phase === 'math' ||
      context.phase === 'chinese' ||
      context.phase === 'english') &&
    !isStreaming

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

      {/* 当前题目卡片 */}
      {currentProblem && (
        <div className="mx-3 mb-2 px-4 py-3 bg-brand-50 border border-brand-200 rounded-2xl">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-brand-600">
              📝 当前题目 · L{currentProblem.difficulty}
            </span>
            <button
              onClick={() => setCurrentProblem(null)}
              className="text-xs text-text-tertiary hover:text-text-secondary"
            >
              收起
            </button>
          </div>
          <p className="text-sm text-text-primary">{currentProblem.question}</p>
          {currentProblem.solution && (
            <details className="mt-2">
              <summary className="text-xs text-brand-500 cursor-pointer">
                查看解题思路
              </summary>
              <p className="text-xs text-text-secondary mt-1">{currentProblem.solution}</p>
            </details>
          )}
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

      {/* 出题按钮（浮动） */}
      {showGenerateButton && (
        <div className="px-3 pb-1 flex justify-center">
          <button
            onClick={handleGenerateProblem}
            disabled={isGenerating}
            className="px-4 py-2 bg-warm-400 text-dark-900 rounded-xl text-sm font-semibold hover:bg-warm-500 transition-colors active:scale-95 disabled:opacity-50 shadow-glow-amber"
          >
            {isGenerating ? '生成中...' : '🎯 来一道题'}
          </button>
        </div>
      )}

      {/* 输入区 */}
      <ChatInput
        onSend={handleSend}
        disabled={isStreaming}
        placeholder={
          currentProblem ? '输入你的答案...' : '输入消息...'
        }
      />
    </div>
  )
}

/** 根据阶段返回默认知识点 */
function getTopicForPhase(phase: string): string {
  const defaults: Record<string, string> = {
    math: '综合运算',
    chinese: '阅读理解',
    english: '语法应用',
  }
  return defaults[phase] || '综合'
}
