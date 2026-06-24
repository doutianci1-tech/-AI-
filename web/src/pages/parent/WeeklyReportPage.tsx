import { useState, useEffect } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { TrendChart } from '@/components/parent/TrendChart'
import { useAppState } from '@/hooks/AppStateProvider'
import {
  aggregateDailyStats,
  aggregateWeeklyStats,
  saveDailyStats,
  getCurrentWeekRange,
  type DailyStats,
} from '@/lib/reports'
import {
  generateWeeklyReport,
  type WeeklyReportNarrative,
} from '@/lib/api'
import { DEFAULT_STUDENT } from '@/lib/types'

export function WeeklyReportPage() {
  const {
    points,
    errorCards,
    carelessLedger,
    difficulty,
    rewardProgress: reward,
  } = useAppState()

  const [narrative, setNarrative] = useState<WeeklyReportNarrative | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  // 生成一些模拟的每日数据（用于周报演示；实际数据来自 saveDailyStats）
  const { weekStart, weekEnd } = getCurrentWeekRange()

  // 模拟本周每日数据
  const mockDailyStats: DailyStats[] = Array.from({ length: 5 }, (_, i) => {
    const d = new Date(weekStart)
    d.setDate(d.getDate() + i)
    const dateStr = d.toISOString().split('T')[0]
    return aggregateDailyStats({
      date: dateStr,
      dayNumber: i + 1,
      totalDays: 20,
      points,
      errorCards,
      carelessLedger,
      difficulty,
      todayStats: {
        mathProblems: 8 + i,
        mathCorrect: 6 + Math.floor(Math.random() * 2),
        chineseProblems: i % 2 === 0 ? 4 : 0,
        chineseCorrect: i % 2 === 0 ? 3 : 0,
        englishProblems: i % 2 === 1 ? 4 : 0,
        englishCorrect: i % 2 === 1 ? 3 : 0,
        cardsCreated: 1 + (i % 3),
        cardsRedone: i >= 2 ? 1 : 0,
        cardsGraduated: i >= 3 ? 1 : 0,
        carelessToday: 2 - Math.floor(i / 2),
      },
    })
  })

  // 保存到历史
  useEffect(() => {
    for (const stats of mockDailyStats) {
      saveDailyStats(stats)
    }
  }, [])

  // 聚合周数据
  const thisWeekStats = aggregateWeeklyStats(
    weekStart,
    weekEnd,
    mockDailyStats,
    [],
    points,
    reward,
  )

  // 生成周报叙述
  useEffect(() => {
    let cancelled = false

    async function generate() {
      setIsLoading(true)
      try {
        const result = await generateWeeklyReport({
          type: 'weekly',
          student: DEFAULT_STUDENT,
          stats: {
            weekNumber: 1,
            weekStart,
            weekEnd,
            daysCompleted: thisWeekStats.daysCompleted,
            totalDays: thisWeekStats.totalDays,
            mathRate: thisWeekStats.mathRate,
            chineseRate: thisWeekStats.chineseRate,
            englishRate: thisWeekStats.englishRate,
            lastWeekMathRate: null,
            lastWeekChineseRate: null,
            lastWeekEnglishRate: null,
            carelessPoints: thisWeekStats.carelessPoints,
            lastWeekCarelessPoints: thisWeekStats.lastWeekCarelessPoints,
            carelessTrend: thisWeekStats.carelessTrend,
            cardsCreated: thisWeekStats.cardsCreated,
            cardsGraduated: thisWeekStats.cardsGraduated,
            totalCards: totalCardCount,
            pointsEarned: thisWeekStats.pointsEarned,
            totalPoints: points.totalPoints,
            avgMood: thisWeekStats.avgMood || 4,
            streakDays: points.streakDays,
            mathLevelStart: thisWeekStats.mathLevelStart,
            mathLevelEnd: thisWeekStats.mathLevelEnd,
            chineseLevelStart: thisWeekStats.chineseLevelStart,
            chineseLevelEnd: thisWeekStats.chineseLevelEnd,
            englishLevelStart: thisWeekStats.englishLevelStart,
            englishLevelEnd: thisWeekStats.englishLevelEnd,
            rewardProgress: reward,
          },
        })
        if (!cancelled) setNarrative(result)
      } catch {
        // 保持 fallback
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    generate()
    return () => { cancelled = true }
  }, [])

  const totalCardCount = errorCards.cards.length

  // 趋势图数据
  const trendData = mockDailyStats.map((d, i) => ({
    label: `周${i + 1 === 5 ? '五' : i + 1 === 4 ? '四' : i + 1 === 3 ? '三' : i + 1 === 2 ? '二' : '一'}`,
    value: d.mathCorrect + d.chineseCorrect + d.englishCorrect,
  }))

  const carelessTrendData = mockDailyStats.map((d, i) => ({
    label: `第${i + 1}天`,
    value: d.carelessToday,
  }))

  return (
    <PageContainer title="📊 每周周报">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-text-primary">每周周报</h1>
        <span className="text-sm text-text-secondary">
          {weekStart} ~ {weekEnd}
        </span>
      </div>

      <div className="space-y-4">
        {/* 一句话总结 */}
        <div className="bg-brand-50 rounded-2xl p-5">
          <p className="text-xs font-semibold text-brand-500 mb-1">📈 一句话总结</p>
          {isLoading ? (
            <div className="h-5 bg-brand-200 rounded w-3/4 animate-pulse" />
          ) : (
            <p className="text-base font-semibold text-brand-800">
              {narrative?.summary || '本周学习顺利推进中。'}
            </p>
          )}
        </div>

        {/* 数据表格 */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h3 className="font-semibold text-text-primary mb-3">📊 学习数据</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-text-tertiary border-b border-surface-2">
                  <th className="text-left py-2 font-medium">项目</th>
                  <th className="text-right py-2 font-medium">本周</th>
                  <th className="text-right py-2 font-medium">趋势</th>
                </tr>
              </thead>
              <tbody>
                <TableRow label="数学做对率" value={`${thisWeekStats.mathRate}%`} trend="→" />
                <TableRow label="语文做对率" value={`${thisWeekStats.chineseRate}%`} trend="→" />
                <TableRow label="英语做对率" value={`${thisWeekStats.englishRate}%`} trend="→" />
                <TableRow
                  label="粗心丢分"
                  value={`${thisWeekStats.carelessPoints} 分`}
                  trend={thisWeekStats.carelessTrend === 'down' ? '📉' : thisWeekStats.carelessTrend === 'up' ? '📈' : '→'}
                />
                <TableRow label="归纳题型数" value={`${thisWeekStats.cardsCreated} 个`} trend="" />
                <TableRow label="错题毕业数" value={`${thisWeekStats.cardsGraduated} 道`} trend="" />
                <TableRow label="打卡天数" value={`${thisWeekStats.daysCompleted}/${thisWeekStats.totalDays}`} trend="" />
              </tbody>
            </table>
          </div>

          <div className="mt-3 pt-3 border-t border-surface-2 text-sm text-text-secondary space-y-0.5">
            <p>积分：本周 +{thisWeekStats.pointsEarned}，累计 {points.totalPoints}</p>
            <p>🧋 奶茶进度 {reward.milkTea}% · 🥩 烤肉进度 {reward.bbq}% · 🐶 小狗进度 {reward.puppy}%</p>
          </div>
        </div>

        {/* 趋势图：做对题目数 */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h3 className="font-semibold text-text-primary mb-3">📈 每日做对题目数</h3>
          <TrendChart data={trendData} color="#8B5CF6" height={140} />
        </div>

        {/* 趋势图：粗心分 */}
        <div className="bg-white rounded-2xl shadow-card p-5">
          <h3 className="font-semibold text-text-primary mb-3">⚠️ 每日粗心丢分</h3>
          <TrendChart data={carelessTrendData} color="#F97316" height={120} />
          <p className="text-xs text-text-tertiary mt-2">
            {narrative?.carelessNote || '粗心趋势正常。'}
          </p>
        </div>

        {/* 各科情况 */}
        {narrative && (
          <>
            <div className="bg-white rounded-2xl shadow-card p-5 space-y-3">
              <h3 className="font-semibold text-text-primary">🔢 数学</h3>
              <p className="text-sm text-text-secondary">{narrative.mathNote}</p>
            </div>
            <div className="bg-white rounded-2xl shadow-card p-5 space-y-3">
              <h3 className="font-semibold text-text-primary">📖 语文</h3>
              <p className="text-sm text-text-secondary">{narrative.chineseNote}</p>
            </div>
            <div className="bg-white rounded-2xl shadow-card p-5 space-y-3">
              <h3 className="font-semibold text-text-primary">🔤 英语</h3>
              <p className="text-sm text-text-secondary">{narrative.englishNote}</p>
            </div>
          </>
        )}

        {/* 方法成长 */}
        {narrative && (
          <div className="bg-success-50 rounded-2xl p-5">
            <h3 className="font-semibold text-success-600 mb-2">🌱 学习方法成长</h3>
            <p className="text-sm text-success-700">{narrative.methodGrowth}</p>
            <p className="text-sm text-success-700 mt-1">{narrative.inductionNote}</p>
          </div>
        )}

        {/* 情绪 */}
        {narrative && (
          <div className="bg-white rounded-2xl shadow-card p-5 space-y-2">
            <h3 className="font-semibold text-text-primary">💭 心理与情绪</h3>
            <p className="text-sm text-text-secondary">{narrative.moodSummary}</p>
            <p className="text-sm text-text-secondary">🌟 {narrative.moodHigh}</p>
            {narrative.moodLow && (
              <p className="text-sm text-warm-600">📉 {narrative.moodLow}</p>
            )}
            {narrative.moodWarning && (
              <p className="text-sm text-alert-500 font-medium">⚠️ {narrative.moodWarning}</p>
            )}
          </div>
        )}

        {/* 建议 */}
        {narrative && narrative.suggestions.length > 0 && (
          <div className="bg-brand-50 rounded-2xl p-5">
            <h3 className="font-semibold text-brand-600 mb-2">💡 给家长的建议</h3>
            <ol className="list-decimal list-inside space-y-1">
              {narrative.suggestions.map((s, i) => (
                <li key={i} className="text-sm text-brand-700">{s}</li>
              ))}
            </ol>
          </div>
        )}

        {/* 下周预告 */}
        {narrative && (
          <div className="bg-surface-0 rounded-2xl p-5">
            <h3 className="font-semibold text-text-primary mb-2">🔮 下周预告</h3>
            <div className="space-y-1 text-sm text-text-secondary">
              <p>🔢 数学：{narrative.nextWeek.math}</p>
              <p>📖 语文：{narrative.nextWeek.chinese}</p>
              <p>🔤 英语：{narrative.nextWeek.english}</p>
              {narrative.nextWeek.special && (
                <p>✨ 特别：{narrative.nextWeek.special}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </PageContainer>
  )
}

function TableRow({
  label,
  value,
  trend,
}: {
  label: string
  value: string
  trend: string
}) {
  return (
    <tr className="border-b border-surface-1">
      <td className="py-2 text-text-secondary">{label}</td>
      <td className="py-2 text-right font-medium text-text-primary">{value}</td>
      <td className="py-2 text-right">{trend}</td>
    </tr>
  )
}
