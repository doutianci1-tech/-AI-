import { cn } from '@/lib/utils'

interface StreamingCursorProps {
  visible: boolean
  className?: string
}

export function StreamingCursor({ visible, className }: StreamingCursorProps) {
  if (!visible) return null

  return (
    <span
      className={cn(
        'inline-block w-0.5 h-4 bg-brand-500 ml-0.5 align-text-bottom animate-cursor-blink',
        className,
      )}
      aria-hidden="true"
    />
  )
}
