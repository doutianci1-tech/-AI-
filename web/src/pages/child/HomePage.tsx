import { PageContainer } from '@/components/layout/PageContainer'
import { EmotionCheckin } from '@/components/shared/EmotionCheckin'
import { ProgressBar } from '@/components/gamification/ProgressBar'
import { PointsBadge } from '@/components/gamification/PointsBadge'
import { StreakIndicator } from '@/components/gamification/StreakIndicator'
import { useNavigate } from 'react-router-dom'

export function HomePage() {
  const navigate = useNavigate()

  return (
    <PageContainer>
      {/* 问候横幅 */}
      <div className="bg-brand-100 rounded-2xl p-5 mb-5">
        <h2 className="text-lg font-semibold text-brand-800">
          早上好，小语！☀️
        </h2>
        <p className="text-sm text-brand-600 mt-1">
          今天是第 8 天 · 连续打卡中 🔥
        </p>
      </div>

      {/* 心情打卡 */}
      <EmotionCheckin
        label="今天状态怎么样？给自己打个分🔋"
        onSelect={(score) => console.log('Mood:', score)}
      />

      {/* 统计条 */}
      <div className="flex gap-4 my-5">
        <StreakIndicator streak={8} />
        <PointsBadge points={188} size="md" />
        <div className="flex items-center gap-1.5 bg-success-50 text-success-600 px-3 py-2 rounded-xl text-sm font-medium">
          🎓 本周毕业 3 张
        </div>
      </div>

      {/* 奖励进度 */}
      <div className="space-y-3 mb-6">
        <ProgressBar current={32} target={50} label="🧋 奶茶" variant="milk-tea" />
        <ProgressBar current={32} target={120} label="🥩 烤肉" variant="bbq" />
        <ProgressBar current={47} target={100} label="🐶 小狗" variant="puppy" />
      </div>

      {/* 今日任务清单 */}
      <div className="bg-surface-1 rounded-2xl p-5 mb-6">
        <h3 className="font-semibold text-text-primary mb-3">今日关卡</h3>
        <div className="space-y-2">
          {[
            { name: '数学攻坚（30分钟）', time: '09:10-09:40', points: '+2/题', done: false },
            { name: '语文阅读（30分钟）', time: '09:50-10:20', points: '+2/题', done: false },
            { name: '错题归纳 + 画卡片', time: '10:30-10:50', points: '+5/张', done: false },
          ].map((task, i) => (
            <div
              key={i}
              className="flex items-center gap-3 py-2 px-3 rounded-xl hover:bg-surface-2/50 transition-colors"
            >
              <div className="w-5 h-5 rounded-full border-2 border-surface-2 flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-text-primary">{task.name}</p>
                <p className="text-xs text-text-tertiary">
                  {task.time} · {task.points}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CTA 按钮 */}
      <button
        onClick={() => navigate('/chat')}
        className="w-full py-4 rounded-2xl bg-brand-500 text-white font-semibold text-lg shadow-glow-purple hover:bg-brand-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
      >
        🚀 开始今天的学习
      </button>
    </PageContainer>
  )
}
