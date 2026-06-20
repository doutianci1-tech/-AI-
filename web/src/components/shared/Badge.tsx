import { cn } from '@/lib/utils'

interface BadgeProps {
  variant?: 'default' | 'success' | 'warning' | 'info'
  size?: 'sm' | 'md'
  children: string
  className?: string
}

const variantStyles = {
  default: 'bg-brand-100 text-brand-700',
  success: 'bg-success-100 text-success-600',
  warning: 'bg-alert-100 text-alert-600',
  info: 'bg-surface-1 text-text-secondary',
}

const sizeStyles = {
  sm: 'text-xs px-2 py-0.5 rounded-md',
  md: 'text-sm px-2.5 py-1 rounded-lg',
}

export function Badge({
  variant = 'default',
  size = 'sm',
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center font-medium',
        variantStyles[variant],
        sizeStyles[size],
        className,
      )}
    >
      {children}
    </span>
  )
}
