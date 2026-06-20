interface EmotionCheckinProps {
  label: string
  onSelect: (score: 1 | 2 | 3 | 4 | 5) => void
}

const emotions: { score: 1 | 2 | 3 | 4 | 5; emoji: string; label: string }[] = [
  { score: 1, emoji: '😫', label: '很不好' },
  { score: 2, emoji: '😞', label: '不太好' },
  { score: 3, emoji: '😐', label: '一般般' },
  { score: 4, emoji: '😊', label: '还不错' },
  { score: 5, emoji: '😄', label: '超棒' },
]

export function EmotionCheckin({ label, onSelect }: EmotionCheckinProps) {
  return (
    <div className="bg-surface-1 rounded-2xl p-4 mb-5">
      <p className="text-sm font-medium text-text-secondary mb-3">{label}</p>
      <div className="flex justify-between gap-1">
        {emotions.map((item) => (
          <button
            key={item.score}
            onClick={() => onSelect(item.score)}
            className="flex flex-col items-center gap-1 flex-1 py-2 rounded-xl hover:bg-surface-2/50 transition-colors active:scale-110"
            aria-label={item.label}
          >
            <span className="text-2xl">{item.emoji}</span>
            <span className="text-[10px] text-text-tertiary">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
