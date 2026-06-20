import { cn } from '@/lib/utils'

interface ThreeStepInductionProps {
  step: 1 | 2 | 3
  question: string
  hint?: string
  onComplete?: (result: { typeName?: string; method?: string; signalWords?: string }) => void
  className?: string
}

const steps = [
  { number: 1, label: '认题型', emoji: '🔍', hint: '这道题属于哪一类？给它起个名字！' },
  { number: 2, label: '提方法', emoji: '⚔️', hint: '这类题有什么固定"招式"？一句话总结！' },
  { number: 3, label: '设信号', emoji: '🚩', hint: '题目出现什么关键词就该用这招？' },
]

export function ThreeStepInduction({
  step,
  question,
  hint,
  className,
}: ThreeStepInductionProps) {
  const currentStep = steps[step - 1]

  return (
    <div
      className={cn(
        'bg-white rounded-2xl shadow-card border border-surface-2 p-5 my-3 animate-slide-up',
        className,
      )}
    >
      {/* 步骤指示器 */}
      <div className="flex items-center gap-2 mb-4">
        {steps.map((s, i) => (
          <div key={s.number} className="flex items-center gap-2">
            <div
              className={cn(
                'flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold transition-colors',
                i + 1 === step
                  ? 'bg-brand-500 text-white shadow-glow-purple'
                  : i + 1 < step
                    ? 'bg-success-500 text-white'
                    : 'bg-surface-2 text-text-tertiary',
              )}
            >
              {i + 1 < step ? '✓' : s.number}
            </div>
            {i < 2 && <div className="w-6 h-0.5 bg-surface-2" />}
          </div>
        ))}
      </div>

      {/* 当前步骤标签 */}
      <div className="flex items-center gap-2 mb-3">
        <span className="text-lg">{currentStep.emoji}</span>
        <span className="text-sm font-semibold text-brand-600">
          第{step}步：{currentStep.label}
        </span>
      </div>

      {/* AI 引导问题 */}
      <div className="bg-brand-50 rounded-xl p-4 mb-3">
        <p className="text-sm text-brand-800">{question}</p>
        {hint && (
          <p className="text-xs text-brand-500 mt-1">💡 提示：{hint}</p>
        )}
      </div>

      {/* 孩子输入区（简化版 — 实际在聊天中完成） */}
      <p className="text-xs text-text-tertiary text-center">
        在下方输入框中回答 ↑
      </p>
    </div>
  )
}
