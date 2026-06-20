import { PageContainer } from '@/components/layout/PageContainer'
import { useParams } from 'react-router-dom'

export function CardDetailPage() {
  const { cardId } = useParams<{ cardId: string }>()

  return (
    <PageContainer title="错题卡片详情">
      <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
        <span className="text-4xl mb-4">📇</span>
        <p className="text-lg font-medium">卡片 #{cardId}</p>
        <p className="text-sm text-text-tertiary mt-1">详情页即将上线</p>
      </div>
    </PageContainer>
  )
}
