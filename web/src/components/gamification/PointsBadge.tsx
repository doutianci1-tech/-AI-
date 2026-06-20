import { useState, useEffect } from 'react'

interface PointsBadgeProps {
  points: number
  size: 'sm' | 'md' | 'lg'
  animate?: boolean
}

const sizeStyles = {
  sm: 'text-sm px-2 py-0.5 gap-1',
  md: 'text-base px-3 py-1 gap-1.5',
  lg: 'text-lg px-4 py-2 gap-2',
}

export function PointsBadge({ points, size, animate: shouldAnimate }: PointsBadgeProps) {
  const [bounce, setBounce] = useState(false)

  useEffect(() => {
    if (shouldAnimate) {
      setBounce(true)
      const t = setTimeout(() => setBounce(false), 400)
      return () => clearTimeout(t)
    }
  }, [points, shouldAnimate])

  return (
    <div
      className={`inline-flex items-center bg-warm-100 text-warm-600 rounded-full font-semibold ${sizeStyles[size]} ${
        bounce ? 'animate-bounce-once' : ''
      }`}
    >
      <span>⭐</span>
      <span>{points}</span>
    </div>
  )
}
