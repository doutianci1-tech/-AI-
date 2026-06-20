import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface CardProps {
  padding?: 'sm' | 'md' | 'lg'
  hoverable?: boolean
  onClick?: () => void
  children: ReactNode
  className?: string
}

const paddingStyles = {
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-5',
}

export function Card({
  padding = 'md',
  hoverable = false,
  onClick,
  children,
  className,
}: CardProps) {
  const Component = onClick ? 'button' : 'div'

  return (
    <Component
      onClick={onClick}
      className={cn(
        'bg-white rounded-2xl shadow-card border border-surface-2/50',
        paddingStyles[padding],
        hoverable && 'transition-shadow hover:shadow-elevated active:scale-[0.99] cursor-pointer',
        className,
      )}
      type={onClick ? 'button' : undefined}
    >
      {children}
    </Component>
  )
}
