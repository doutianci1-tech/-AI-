interface StreakIndicatorProps {
  streak: number
  milestone?: number
}

export function StreakIndicator({ streak, milestone = 5 }: StreakIndicatorProps) {
  const isMilestone = streak >= milestone

  return (
    <div className="inline-flex items-center gap-1.5 bg-warm-50 text-warm-600 px-3 py-2 rounded-xl">
      <span className={`text-base ${isMilestone ? 'animate-bounce-once' : ''}`}>
        {isMilestone ? '🔥' : '🔥'}
      </span>
      <span className="text-sm font-semibold">{streak}天</span>
      {streak > 0 && streak < milestone && (
        <span className="text-xs text-warm-400">
          再坚持 {milestone - streak} 天 +20分
        </span>
      )}
    </div>
  )
}
