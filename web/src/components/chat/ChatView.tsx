import { useRef, useEffect, useState, useCallback } from 'react'
import { MessageBubble } from './MessageBubble'
import { ChatInput } from './ChatInput'
import { PhaseIndicator } from './PhaseIndicator'
import { useChat } from '@/hooks/useChat'
import { generateProblem, judgeAnswer, type GenerateProblemResponse } from '@/lib/api'
import type { StudentProfile, SessionContext } from '@/lib/types'
import type { ChatMessage } from '@/types'
import type { SubjectType } from '@/lib/errorCards'
import { cn } from '@/lib/utils'

// ===== Answer judge result (fed back to parent) =====

export interface JudgeResult {
  correct: boolean
  errorType: 'correct' | 'careless' | 'dontknow'
  hint?: string
  specificPraise?: string
  subject: SubjectType
}

interface ChatViewProps {
  student: StudentProfile
  context: SessionContext
  initialMessages?: ChatMessage[]
  timeRemaining?: number
  className?: string
  /** When problem is generated */
  onProblemGenerated?: (problem: GenerateProblemResponse) => void
  /** When answer is judged — parent handles error cards, careless, difficulty */
  onAnswerJudged?: (result: JudgeResult) => void
}

/** Welcome messages for a new day */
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

/** Map prompt phase to subject type */
function phaseToSubject(phase: string): SubjectType {
  if (phase === 'math') return 'math'
  if (phase === 'chinese') return 'chinese'
  if (phase === 'english') return 'english'
  return 'math' // default for review etc.
}

export function ChatView({
  student,
  context,
  initialMessages,
  timeRemaining = 1520,
  className,
  onProblemGenerated,
  onAnswerJudged,
}: ChatViewProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const [isGenerating, setIsGenerating] = useState(false)
  const [isJudging, setIsJudging] = useState(false)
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
  })

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  /** Handle user sending a message */
  const handleSend = useCallback(
    async (text: string) => {
      // If there's an active problem, judge the answer instead of regular chat
      if (currentProblem && !isJudging) {
        await handleJudgeAnswer(text)
        return
      }
      // Normal chat
      send(text)
    },
    [currentProblem, isJudging, send],
  )

  /** Generate a new problem */
  async function handleGenerateProblem() {
    setIsGenerating(true)
    try {
      const subject = context.phase as 'math' | 'chinese' | 'english'
      const difficultyMap: Record<string, number> = {
        math: context.mathLevel,
        chinese: context.chineseLevel,
        english: context.englishLevel,
      }

      const problem = await generateProblem({
        student,
        context,
        subject,
        topic: getTopicForPhase(context.phase),
        difficulty: difficultyMap[subject] ?? context.mathLevel,
      })

      setCurrentProblem(problem)

      // Show problem in chat
      setTimeout(() => {
        send(`📝 来一道题！\n\n${problem.question}`)
      }, 100)

      onProblemGenerated?.(problem)
    } catch (err) {
      console.error('出题失败:', err)
      send('出题出了点问题，我们换个话题聊吧～')
    } finally {
      setIsGenerating(false)
    }
  }

  /** Judge the child's answer */
  async function handleJudgeAnswer(answer: string) {
    if (!currentProblem) return

    setIsJudging(true)

    // Show the child's answer in chat
    send(answer)

    try {
      const result = await judgeAnswer({
        student,
        context,
        subject: currentProblem.subject,
        problem: currentProblem.question,
        answer,
        correctAnswer: currentProblem.answer,
      })

      const subject = phaseToSubject(currentProblem.subject)

      // Build feedback message
      let feedback = ''
      if (result.correct) {
        feedback = result.specificPraise || '✅ 做对了！真棒！'
      } else if (result.errorType === 'careless') {
        feedback = `💭 这道题你其实会的，只是粗心啦！${result.hint ? `\n💡 提示：${result.hint}` : ''}`
      } else {
        feedback = `🤔 这道题有点难呢。${result.hint ? `\n💡 提示：${result.hint}` : ''}\n\n我们一起来归纳一下这个题型吧！`
      }

      // Send feedback after a short delay so the answer appears first
      setTimeout(() => {
        send(feedback)
      }, 300)

      // Notify parent to record results
      onAnswerJudged?.({
        correct: result.correct,
        errorType: result.errorType,
        hint: result.hint,
        specificPraise: result.specificPraise,
        subject,
      })

      // Clear the current problem after judging
      setCurrentProblem(null)
    } catch (err) {
      console.error('判题失败:', err)
      // Fall back to sending as regular chat
      send('判题出了点问题，我们换种方式聊吧～')
      setCurrentProblem(null)
    } finally {
      setIsJudging(false)
    }
  }

  /** Whether to show the "generate problem" button */
  const showGenerateButton =
    (context.phase === 'math' ||
      context.phase === 'chinese' ||
      context.phase === 'english') &&
    !isStreaming &&
    !isJudging

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Phase indicator */}
      <div className="px-3 py-2">
        <PhaseIndicator phase={context.phase} timeRemaining={timeRemaining} />
      </div>

      {/* Error banner */}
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

      {/* Current problem card */}
      {currentProblem && (
        <div className="mx-3 mb-2 px-4 py-3 bg-brand-50 border border-brand-200 rounded-2xl">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-medium text-brand-600">
              📝 当前题目 · {currentProblem.subject === 'math' ? '🔢' : currentProblem.subject === 'chinese' ? '📖' : '🔤'} L{currentProblem.difficulty}
            </span>
            <div className="flex gap-2">
              {isJudging && (
                <span className="text-xs text-brand-500 animate-pulse">判题中...</span>
              )}
              <button
                onClick={() => setCurrentProblem(null)}
                className="text-xs text-text-tertiary hover:text-text-secondary"
              >
                跳过
              </button>
            </div>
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

      {/* Message list */}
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

      {/* Generate problem button */}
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

      {/* Input area */}
      <ChatInput
        onSend={handleSend}
        disabled={isStreaming || isJudging}
        placeholder={
          isJudging
            ? '判题中，请稍等...'
            : currentProblem
              ? '✏️ 输入你的答案...'
              : '输入消息...'
        }
      />
    </div>
  )
}

/** Default topic for each phase */
function getTopicForPhase(phase: string): string {
  const defaults: Record<string, string> = {
    math: '综合运算',
    chinese: '阅读理解',
    english: '语法应用',
  }
  return defaults[phase] || '综合'
}
