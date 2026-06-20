import { type ReactNode, useEffect, useCallback } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  size?: 'sm' | 'md' | 'lg' | 'fullscreen'
  children: ReactNode
  className?: string
}

const sizeStyles = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  fullscreen: 'max-w-full m-4 h-[90dvh]',
}

export function Modal({
  open,
  onClose,
  title,
  size = 'md',
  children,
  className,
}: ModalProps) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    },
    [onClose],
  )

  useEffect(() => {
    if (open) {
      document.addEventListener('keydown', handleKeyDown)
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [open, handleKeyDown])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end md:items-center justify-center animate-fade-in">
      {/* 遮罩 */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* 内容 */}
      <div
        className={cn(
          'relative w-full bg-white rounded-t-2xl md:rounded-2xl shadow-modal animate-slide-up max-h-[90dvh] overflow-y-auto',
          sizeStyles[size],
          className,
        )}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* 头部 */}
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-surface-2">
            <h2 className="text-lg font-semibold text-text-primary">{title}</h2>
            <button
              onClick={onClose}
              className="flex items-center justify-center w-8 h-8 rounded-lg hover:bg-surface-1 transition-colors"
              aria-label="关闭"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* 关闭按钮（无标题时） */}
        {!title && (
          <button
            onClick={onClose}
            className="absolute top-3 right-3 flex items-center justify-center w-8 h-8 rounded-lg hover:bg-surface-1 transition-colors z-10"
            aria-label="关闭"
          >
            <X size={18} />
          </button>
        )}

        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}
