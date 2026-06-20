import { cn } from '@/lib/utils'

interface SkeletonLoaderProps {
  variant?: 'text' | 'card' | 'chat-bubble' | 'progress-bar'
  className?: string
}

export function SkeletonLoader({ variant = 'text', className }: SkeletonLoaderProps) {
  const base = 'bg-surface-2 animate-pulse rounded-lg'

  if (variant === 'chat-bubble') {
    return (
      <div className={cn('flex gap-3', className)}>
        <div className={cn(base, 'w-8 h-8 rounded-full flex-shrink-0')} />
        <div className="space-y-2 flex-1">
          <div className={cn(base, 'h-4 w-3/4')} />
          <div className={cn(base, 'h-4 w-1/2')} />
          <div className={cn(base, 'h-4 w-2/3')} />
        </div>
      </div>
    )
  }

  if (variant === 'card') {
    return (
      <div className={cn('bg-white rounded-2xl p-5 space-y-3', className)}>
        <div className={cn(base, 'h-5 w-1/3')} />
        <div className={cn(base, 'h-4 w-full')} />
        <div className={cn(base, 'h-4 w-3/4')} />
      </div>
    )
  }

  if (variant === 'progress-bar') {
    return (
      <div className={cn('space-y-2', className)}>
        <div className="flex justify-between">
          <div className={cn(base, 'h-4 w-16')} />
          <div className={cn(base, 'h-4 w-10')} />
        </div>
        <div className={cn(base, 'h-3 w-full rounded-full')} />
      </div>
    )
  }

  // text
  return <div className={cn(base, 'h-4 w-full', className)} />
}
