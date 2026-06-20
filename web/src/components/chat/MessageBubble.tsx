import { cn } from '@/lib/utils'
import { StreamingCursor } from './StreamingCursor'

interface MessageBubbleProps {
  role: 'user' | 'assistant' | 'system'
  content: string
  isStreaming?: boolean
  timestamp?: Date
  className?: string
}

/**
 * 单条聊天消息气泡
 * - user: 右对齐，浅紫背景
 * - assistant: 左对齐，白色卡片 + 阴影
 * - system: 居中，灰色文字（阶段切换通知）
 */
export function MessageBubble({
  role,
  content,
  isStreaming = false,
  timestamp,
  className,
}: MessageBubbleProps) {
  if (role === 'system') {
    return (
      <div className="flex justify-center my-3">
        <span className="text-xs text-text-tertiary bg-surface-1 px-3 py-1 rounded-full">
          {content}
        </span>
      </div>
    )
  }

  const isUser = role === 'user'

  return (
    <div
      className={cn(
        'flex gap-2 mb-3 animate-fade-in',
        isUser ? 'justify-end' : 'justify-start',
        className,
      )}
    >
      {/* AI 头像 */}
      {!isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-200 flex items-center justify-center text-sm mt-1">
          🐶
        </div>
      )}

      {/* 气泡 */}
      <div className={cn('max-w-[80%]', isUser ? 'items-end' : 'items-start')}>
        <div
          className={cn(
            'px-4 py-2.5 text-base leading-relaxed',
            isUser
              ? 'bg-brand-100 text-text-primary rounded-2xl rounded-br-md'
              : 'bg-white text-text-primary rounded-2xl rounded-bl-md shadow-card',
          )}
        >
          {/* 内容（支持简单换行） */}
          <span className="whitespace-pre-wrap break-words">{content}</span>

          {/* 流式光标 */}
          {!isUser && <StreamingCursor visible={isStreaming} />}
        </div>

        {/* 时间戳 */}
        {timestamp && (
          <p
            className={cn(
              'text-[11px] text-text-tertiary mt-1',
              isUser ? 'text-right' : 'text-left',
            )}
          >
            {formatTimestamp(timestamp)}
          </p>
        )}
      </div>

      {/* 用户头像占位（可选） */}
      {isUser && (
        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-warm-200 flex items-center justify-center text-sm mt-1">
          👧
        </div>
      )}
    </div>
  )
}

function formatTimestamp(date: Date): string {
  const h = date.getHours().toString().padStart(2, '0')
  const m = date.getMinutes().toString().padStart(2, '0')
  return `${h}:${m}`
}
