import { cn } from '@/lib/utils'
import type { SubjectType } from '@/types'

interface QuestionCardProps {
  content: string
  subject: SubjectType
  questionNumber?: number
  className?: string
}

const subjectBorders: Record<SubjectType, string> = {
  math: 'border-l-math',
  chinese: 'border-l-chinese',
  english: 'border-l-english',
  review: 'border-l-review',
}

export function QuestionCard({
  content,
  subject,
  questionNumber,
  className,
}: QuestionCardProps) {
  return (
    <div
      className={cn(
        'bg-white rounded-2xl shadow-card p-5 border-l-4 my-3 animate-slide-up',
        subjectBorders[subject],
        className,
      )}
    >
      {/* 题号 + 学科标签 */}
      <div className="flex items-center gap-2 mb-3">
        {questionNumber !== undefined && (
          <span className="text-xs font-semibold bg-surface-1 text-text-secondary px-2 py-0.5 rounded-md">
            第 {questionNumber} 题
          </span>
        )}
        <span className="text-xs font-medium text-text-tertiary">
          {subject === 'math' ? '🔢 数学' : subject === 'chinese' ? '📖 语文' : subject === 'english' ? '🔤 英语' : '🧠 复习'}
        </span>
      </div>

      {/* 题目内容 */}
      <div className="text-base text-text-primary leading-relaxed whitespace-pre-wrap">
        {content}
      </div>
    </div>
  )
}
