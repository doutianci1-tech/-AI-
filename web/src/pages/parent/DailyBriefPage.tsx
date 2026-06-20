import { PageContainer } from '@/components/layout/PageContainer'

export function DailyBriefPage() {
  const brief = {
    date: '7月15日',
    dayNumber: 8,
    totalDays: 20,
    moodIn: 4,
    moodOut: 5,
    mathCompleted: 10,
    mathCorrect: 8,
    chineseCompleted: 1,
    cardsCreated: 2,
    pointsEarned: 32,
    totalPoints: 188,
    highlight: '今天她自己发现了两道同类型题，不用提示就归纳出了方法！',
  }

  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-text-primary">📋 每日简报</h1>
        <span className="text-sm text-text-secondary">第 {brief.dayNumber} 天</span>
      </div>

      <div className="bg-white rounded-2xl shadow-card p-5 space-y-4">
        {/* 状态概览 */}
        <div className="flex gap-4 text-center">
          <div className="flex-1 bg-surface-0 rounded-xl p-3">
            <p className="text-2xl mb-1">{brief.moodIn >= 4 ? '😊' : '😐'}</p>
            <p className="text-xs text-text-secondary">开场心情</p>
            <p className="text-sm font-semibold">{brief.moodIn}/5</p>
          </div>
          <div className="flex-1 bg-surface-0 rounded-xl p-3">
            <p className="text-2xl mb-1">{brief.moodOut >= 4 ? '😄' : '😐'}</p>
            <p className="text-xs text-text-secondary">收尾心情</p>
            <p className="text-sm font-semibold">{brief.moodOut}/5</p>
          </div>
          <div className="flex-1 bg-surface-0 rounded-xl p-3">
            <p className="text-2xl mb-1">⭐</p>
            <p className="text-xs text-text-secondary">今日积分</p>
            <p className="text-sm font-semibold">+{brief.pointsEarned}</p>
          </div>
        </div>

        {/* 完成情况 */}
        <div className="space-y-2">
          <h3 className="font-semibold text-text-primary">📊 今日完成</h3>
          <p className="text-sm text-text-secondary">
            数学：做了 {brief.mathCompleted} 道题，对了 {brief.mathCorrect} 道
          </p>
          <p className="text-sm text-text-secondary">
            语文：阅读理解 {brief.chineseCompleted} 篇
          </p>
          <p className="text-sm text-text-secondary">
            归纳了 {brief.cardsCreated} 个新招式，画了 {brief.cardsCreated} 张卡片
          </p>
        </div>

        {/* 亮点 */}
        <div className="bg-success-50 rounded-xl p-4">
          <p className="text-sm font-semibold text-success-600 mb-1">🌟 今日亮点</p>
          <p className="text-sm text-success-700">{brief.highlight}</p>
        </div>

        {/* 积分 */}
        <div className="border-t border-surface-2 pt-4">
          <p className="text-sm text-text-secondary">
            💰 积分：今日 +{brief.pointsEarned}，累计 {brief.totalPoints}
          </p>
          <p className="text-sm text-text-secondary">
            🧋 离下一杯奶茶还差 {50 - (brief.totalPoints % 50)} 分
          </p>
        </div>
      </div>
    </PageContainer>
  )
}
