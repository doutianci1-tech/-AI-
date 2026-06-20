import { type ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface FloatingButtonProps {
  icon: ReactNode
  label: string
  onClick: () => void
  className?: string
}

export function FloatingButton({ icon, label, onClick, className }: FloatingButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn(
        'fixed bottom-20 right-5 md:bottom-6 md:right-8 z-30 flex items-center justify-center w-14 h-14 rounded-2xl bg-brand-500 text-white shadow-glow-purple hover:bg-brand-600 active:scale-95 transition-all',
        className,
      )}
    >
      {icon}
    </button>
  )
}
