import { PageContainer } from '@/components/layout/PageContainer'

export function ErrorCardsPage() {
  return (
    <PageContainer title="📇 我的错题本">
      <div className="flex flex-col items-center justify-center py-16 text-text-secondary">
        <span className="text-5xl mb-4">📝</span>
        <p className="text-lg font-medium">还没有错题卡片</p>
        <p className="text-sm text-text-tertiary mt-1 text-center max-w-xs">
          做错题并完成三步归纳后，卡片就会出现在这里！
          每一张卡片都是一个被拿下的关卡 💪
        </p>
      </div>
    </PageContainer>
  )
}
