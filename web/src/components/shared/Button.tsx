import { type ReactNode } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ButtonProps {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  icon?: ReactNode
  fullWidth?: boolean
  children: ReactNode
  onClick?: () => void
  disabled?: boolean
  type?: 'button' | 'submit' | 'reset'
  className?: string
}

const variantStyles = {
  primary:
    'bg-brand-500 text-white hover:bg-brand-600 active:bg-brand-700 shadow-glow-purple',
  secondary:
    'bg-surface-1 text-text-primary border border-surface-2 hover:bg-surface-2 active:bg-surface-2',
  ghost: 'text-text-secondary hover:bg-surface-1 active:bg-surface-1',
  danger:
    'bg-alert-500 text-white hover:bg-alert-600 active:bg-alert-600',
}

const sizeStyles = {
  sm: 'text-sm px-3 py-1.5 rounded-lg gap-1.5',
  md: 'text-base px-5 py-2.5 rounded-xl gap-2',
  lg: 'text-lg px-6 py-3.5 rounded-2xl gap-2.5',
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  fullWidth = false,
  children,
  onClick,
  disabled,
  type = 'button',
  className,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        'inline-flex items-center justify-center font-semibold transition-colors active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100',
        variantStyles[variant],
        sizeStyles[size],
        fullWidth && 'w-full',
        className,
      )}
    >
      {loading ? <Loader2 size={size === 'sm' ? 14 : 18} className="animate-spin" /> : icon}
      {children}
    </button>
  )
}
