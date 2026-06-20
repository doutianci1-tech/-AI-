import { PageContainer } from '@/components/layout/PageContainer'
import { ProgressBar } from '@/components/gamification/ProgressBar'
import { PointsBadge } from '@/components/gamification/PointsBadge'

export function RewardsPage() {
  return (
    <PageContainer title="🎁 积分商店">
      {/* 积分余额 */}
      <div className="bg-brand-100 rounded-2xl p-5 mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-brand-600 font-medium">当前积分</p>
          <p className="text-3xl font-bold text-brand-700">188</p>
        </div>
        <PointsBadge points={188} size="lg" />
      </div>

      {/* 奖励进度 */}
      <div className="space-y-3 mb-5">
        <ProgressBar current={32} target={50} label="🧋 奶茶" variant="milk-tea" />
        <ProgressBar current={32} target={120} label="🥩 烤肉" variant="bbq" />
        <ProgressBar current={47} target={100} label="🐶 小狗" variant="puppy" />
      </div>

      {/* 积分规则 */}
      <details className="bg-surface-1 rounded-2xl p-5 cursor-pointer">
        <summary className="font-semibold text-text-primary">💡 如何获得积分？</summary>
        <ul className="mt-3 space-y-1.5 text-sm text-text-secondary">
          <li>✅ 完成每日全部任务 +10</li>
          <li>✅ 做对一道题 +2</li>
          <li>✅ 完成错题三步归纳 +5</li>
          <li>✅ 错题"毕业"重做对 +8</li>
          <li>✅ 费曼讲题 +5</li>
          <li>✅ 画题型卡片 +3</li>
          <li>🔥 连续打卡 5 天 +20 BONUS</li>
        </ul>
      </details>
    </PageContainer>
  )
}
