import { PageContainer } from '@/components/layout/PageContainer'

export function WeeklyReportPage() {
  return (
    <PageContainer>
      <div className="flex flex-col items-center justify-center py-20 text-text-secondary">
        <span className="text-4xl mb-4">📊</span>
        <p className="text-lg font-medium">每周周报</p>
        <p className="text-sm text-text-tertiary mt-1">每周六自动生成完整周报</p>
      </div>
    </PageContainer>
  )
}
