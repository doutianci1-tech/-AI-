import { useState } from 'react'
import { cn } from '@/lib/utils'

interface AnswerInputProps {
  type: 'text' | 'choice' | 'true-false'
  onSubmit: (answer: string) => void
  choices?: string[]
  disabled?: boolean
  className?: string
}

export function AnswerInput({
  type,
  onSubmit,
  choices = ['A', 'B', 'C', 'D'],
  disabled = false,
  className,
}: AnswerInputProps) {
  const [textValue, setTextValue] = useState('')

  function handleTextSubmit(e: React.FormEvent) {
    e.preventDefault()
    const answer = textValue.trim()
    if (!answer || disabled) return
    onSubmit(answer)
    setTextValue('')
  }

  function handleChoice(choice: string) {
    if (disabled) return
    onSubmit(choice)
  }

  function handleTrueFalse(value: 'true' | 'false') {
    if (disabled) return
    onSubmit(value === 'true' ? '对' : '错')
  }

  if (type === 'choice') {
    return (
      <div className={cn('grid grid-cols-2 gap-3 my-3', className)}>
        {choices.map((choice, i) => (
          <button
            key={i}
            onClick={() => handleChoice(choice)}
            disabled={disabled}
            className="py-4 px-4 rounded-xl border-2 border-surface-2 bg-white text-base font-medium hover:border-brand-400 hover:bg-brand-50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed text-center"
          >
            <span className="text-brand-500 font-bold mr-2">{choice}</span>
          </button>
        ))}
      </div>
    )
  }

  if (type === 'true-false') {
    return (
      <div className={cn('flex gap-3 my-3', className)}>
        {[
          { value: 'true', label: '✅ 对', key: 'true' as const },
          { value: 'false', label: '❌ 错', key: 'false' as const },
        ].map((btn) => (
          <button
            key={btn.key}
            onClick={() => handleTrueFalse(btn.key)}
            disabled={disabled}
            className="flex-1 py-4 rounded-xl border-2 border-surface-2 bg-white text-base font-semibold hover:border-brand-400 hover:bg-brand-50 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {btn.label}
          </button>
        ))}
      </div>
    )
  }

  // text
  return (
    <form onSubmit={handleTextSubmit} className={cn('flex gap-2 my-3', className)}>
      <input
        type="text"
        value={textValue}
        onChange={(e) => setTextValue(e.target.value)}
        placeholder="输入你的答案..."
        disabled={disabled}
        className="flex-1 px-4 py-3 rounded-xl border border-surface-2 bg-white text-base placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent disabled:opacity-50"
      />
      <button
        type="submit"
        disabled={disabled || !textValue.trim()}
        className="px-5 py-3 rounded-xl bg-brand-500 text-white font-semibold hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors active:scale-95"
      >
        提交
      </button>
    </form>
  )
}
