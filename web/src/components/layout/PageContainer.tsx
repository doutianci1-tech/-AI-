import type { ReactNode } from 'react'

interface PageContainerProps {
  title?: string
  showBack?: boolean
  actions?: ReactNode
  children: ReactNode
}

export function PageContainer({ title, children }: PageContainerProps) {
  return (
    <div className="mx-auto px-5 md:px-8 py-6 max-w-2xl">
      {title && (
        <h1 className="text-xl font-bold text-text-primary mb-4">{title}</h1>
      )}
      {children}
    </div>
  )
}
