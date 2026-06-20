import { useState } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { ProgressBar } from '@/components/gamification/ProgressBar'
import { PointsBadge } from '@/components/gamification/PointsBadge'
import { CelebrationOverlay } from '@/components/gamification/CelebrationOverlay'
import { useSessionContext } from '@/hooks/SessionContext'
import { REWARDS } from '@/lib/points'
import type { RewardType } from '@/lib/points'

export function RewardsPage() {
  const {
    points,
    rewardProgress,
    redeemableRewards,
    doRedeem,
  } = useSessionContext()

  const [redeemMessage, setRedeemMessage] = useState<string | null>(null)

  function handleRedeem(reward: RewardType) {
    const result = doRedeem(reward)
    setRedeemMessage(result.message)

    if (result.success) {
      setTimeout(() => setRedeemMessage(null), 3000)
    }
  }

  return (
    <PageContainer title="🎁 积分商店">
      {/* 积分余额 */}
      <div className="bg-brand-100 rounded-2xl p-5 mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-brand-600 font-medium">可兑换积分</p>
          <p className="text-3xl font-bold text-brand-700">{points.redeemablePoints}</p>
          <p className="text-xs text-brand-500 mt-1">累计总分：{points.totalPoints}</p>
        </div>
        <PointsBadge points={points.redeemablePoints} size="lg" />
      </div>

      {/* 奖励进度 */}
      <div className="space-y-3 mb-5">
        <div className="flex items-center justify-between">
          <ProgressBar
            current={rewardProgress.milkTea}
            target={100}
            label={`🧋 奶茶（${REWARDS.milk_tea.points}分）`}
            variant="milk-tea"
          />
          {redeemableRewards.includes('milk_tea') && (
            <button
              onClick={() => handleRedeem('milk_tea')}
              className="ml-3 px-3 py-1.5 text-xs font-semibold bg-warm-400 text-dark-900 rounded-xl hover:bg-warm-500 transition-colors active:scale-95 whitespace-nowrap"
            >
              兑换
            </button>
          )}
        </div>

        <div className="flex items-center justify-between">
          <ProgressBar
            current={rewardProgress.bbq}
            target={100}
            label={`🥩 烤肉（${REWARDS.bbq.points}分）`}
            variant="bbq"
          />
          {redeemableRewards.includes('bbq') && (
            <button
              onClick={() => handleRedeem('bbq')}
              className="ml-3 px-3 py-1.5 text-xs font-semibold bg-warm-400 text-dark-900 rounded-xl hover:bg-warm-500 transition-colors active:scale-95 whitespace-nowrap"
            >
              兑换
            </button>
          )}
        </div>

        <ProgressBar
          current={rewardProgress.puppy}
          target={100}
          label={`🐶 小狗（累计${REWARDS.puppy.points}分，不消耗）`}
          variant="puppy"
        />
      </div>

      {/* 兑换记录 */}
      {(points.milkTeaRedeemed > 0 || points.bbqRedeemed > 0) && (
        <div className="bg-surface-1 rounded-2xl p-4 mb-5">
          <h3 className="text-sm font-semibold text-text-primary mb-2">兑换记录</h3>
          <div className="text-sm text-text-secondary space-y-1">
            {points.milkTeaRedeemed > 0 && (
              <p>🧋 奶茶 × {points.milkTeaRedeemed}</p>
            )}
            {points.bbqRedeemed > 0 && (
              <p>🥩 烤肉 × {points.bbqRedeemed}</p>
            )}
          </div>
        </div>
      )}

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

      {/* 兑换成功动画 */}
      {redeemMessage && (
        <CelebrationOverlay
          type="card-graduated"
          message={redeemMessage}
          onDismiss={() => setRedeemMessage(null)}
        />
      )}
    </PageContainer>
  )
}
