interface ProgressBarProps {
  current: number
  target: number
  label: string
  variant: 'milk-tea' | 'bbq' | 'puppy'
  animated?: boolean
}

const variantStyles = {
  'milk-tea': 'from-amber-300 to-amber-500',
  bbq: 'from-orange-400 to-red-400',
  puppy: 'from-brand-400 to-brand-600',
}

export function ProgressBar({ current, target, label, variant, animated }: ProgressBarProps) {
  const pct = Math.min(Math.round((current / target) * 100), 100)

  return (
    <div>
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-medium text-text-primary">{label}</span>
        <span className="text-xs text-text-tertiary">
          {current}/{target}
          {variant === 'puppy' && '%'}
        </span>
      </div>
      <div className="h-3 bg-surface-2 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full bg-gradient-to-r ${variantStyles[variant]} ${
            animated ? 'animate-progress-fill' : ''
          }`}
          style={
            {
              width: `${pct}%`,
              transition: animated ? undefined : 'width 600ms ease-out',
            } as React.CSSProperties
          }
        />
      </div>
    </div>
  )
}
