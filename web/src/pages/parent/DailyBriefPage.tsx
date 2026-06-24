import { useState, useEffect } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { useAppState } from '@/hooks/AppStateProvider'
import {
  aggregateDailyStats,
  saveDailyStats as saveToReportsModule,
} from '@/lib/reports'
import { generateDailyReport, type DailyReportNarrative } from '@/lib/api'
import type { MoodScore } from '@/types'
import { DEFAULT_STUDENT } from '@/lib/types'

export function DailyBriefPage() {
  const {
    dayNumber,
    points,
    errorCards,
    carelessLedger,
    difficulty,
    getSecondSubject,
    recordMood,
  } = useAppState()

  const [narrative, setNarrative] = useState<DailyReportNarrative | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [moodIn, setMoodIn] = useState<MoodScore>(4)
  const [moodOut, setMoodOut] = useState<MoodScore>(4)
  const [moodSaved, setMoodSaved] = useState(false)

  const today = new Date().toISOString().split('T')[0]
  const secondSubject = getSecondSubject()

  // Aggregate today's data
  const stats = aggregateDailyStats({
    date: today,
    dayNumber,
    totalDays: 20,
    points,
    errorCards,
    carelessLedger,
    difficulty,
  })

  // Generate narrative via DeepSeek
  useEffect(() => {
    let cancelled = false

    async function generate() {
      setIsLoading(true)
      try {
        const result = await generateDailyReport({
          type: 'daily',
          student: DEFAULT_STUDENT,
          stats: {
            date: stats.date,
            dayNumber: stats.dayNumber,
            moodLabel: moodIn >= 4 ? '好' : moodIn >= 3 ? '一般' : '不太好',
            mathCompleted: stats.mathProblems || 8,
            mathCorrect: stats.mathCorrect || 6,
            secondSubject,
            secondCompleted: secondSubject === 'chinese' ? 3 : 4,
            secondCorrect: secondSubject === 'chinese' ? 2 : 3,
            cardsCreated: stats.cardsCreated || 2,
            pointsEarned: stats.pointsEarned || 24,
            totalPoints: stats.totalPoints,
            streakDays: stats.streakDays,
            moodIn,
            moodOut,
          },
        })
        if (!cancelled) setNarrative(result)
      } catch {
        if (!cancelled) {
          setNarrative({
            highlight: '今天坚持完成了全部学习任务！',
            concern: null,
            suggestion: null,
          })
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    generate()
    return () => { cancelled = true }
  }, [dayNumber])

  // Save daily stats for weekly aggregation
  useEffect(() => {
    saveToReportsModule(stats)
  }, [stats])

  function handleSaveMood() {
    recordMood(today, moodIn, moodOut)
    setMoodSaved(true)
  }

  const milkTeaRemain = 50 - (stats.totalPoints % 50)

  return (
    <PageContainer>
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-text-primary">每日简报</h1>
        <span className="text-sm text-text-secondary">
          第 {dayNumber} 天 / 共 20 天
        </span>
      </div>

      <div className="bg-white rounded-2xl shadow-card p-5 space-y-4">
        {/* Status overview */}
        <div className="flex gap-4 text-center">
          <div className="flex-1 bg-surface-0 rounded-xl p-3">
            <p className="text-2xl mb-1">{moodIn >= 4 ? '😊' : moodIn >= 3 ? '😐' : '😞'}</p>
            <p className="text-xs text-text-secondary">开场心情</p>
            <p className="text-sm font-semibold">{moodIn}/5</p>
          </div>
          <div className="flex-1 bg-surface-0 rounded-xl p-3">
            <p className="text-2xl mb-1">{moodOut >= 4 ? '😄' : moodOut >= 3 ? '😐' : '😞'}</p>
            <p className="text-xs text-text-secondary">收尾心情</p>
            <p className="text-sm font-semibold">{moodOut}/5</p>
          </div>
          <div className="flex-1 bg-surface-0 rounded-xl p-3">
            <p className="text-2xl mb-1">⭐</p>
            <p className="text-xs text-text-secondary">今日积分</p>
            <p className="text-sm font-semibold">+{stats.pointsEarned || 24}</p>
          </div>
        </div>

        {/* Mood adjustment */}
        <div className="bg-surface-0 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-text-tertiary">心情记录（可调整）</p>
            <button
              onClick={handleSaveMood}
              className={`text-xs px-2 py-1 rounded-lg transition-colors ${
                moodSaved
                  ? 'bg-success-100 text-success-600'
                  : 'bg-brand-100 text-brand-600 hover:bg-brand-200'
              }`}
            >
              {moodSaved ? '✅ 已保存' : '保存'}
            </button>
          </div>
          <div className="flex gap-2">
            <span className="text-xs text-text-secondary self-center mr-1">开场：</span>
            {([1, 2, 3, 4, 5] as MoodScore[]).map((s) => (
              <button
                key={`in-${s}`}
                onClick={() => { setMoodIn(s); setMoodSaved(false) }}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                  moodIn === s
                    ? 'bg-brand-100 text-brand-700 ring-1 ring-brand-300'
                    : 'bg-white text-text-tertiary hover:bg-surface-1'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="flex gap-2 mt-2">
            <span className="text-xs text-text-secondary self-center mr-1">收尾：</span>
            {([1, 2, 3, 4, 5] as MoodScore[]).map((s) => (
              <button
                key={`out-${s}`}
                onClick={() => { setMoodOut(s); setMoodSaved(false) }}
                className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                  moodOut === s
                    ? 'bg-brand-100 text-brand-700 ring-1 ring-brand-300'
                    : 'bg-white text-text-tertiary hover:bg-surface-1'
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Completion stats */}
        <div className="space-y-2">
          <h3 className="font-semibold text-text-primary">📊 今日完成</h3>
          <p className="text-sm text-text-secondary">
            数学：做了 {stats.mathProblems || 8} 道题，对了 {stats.mathCorrect || 6} 道
          </p>
          <p className="text-sm text-text-secondary">
            {secondSubject === 'chinese' ? '语文' : '英语'}：
            {secondSubject === 'chinese' ? '阅读理解 1 篇' : '练习 4 道'}
          </p>
          <p className="text-sm text-text-secondary">
            归纳了 {stats.cardsCreated || 2} 个新招式
            {stats.cardsGraduated > 0 && `，${stats.cardsGraduated} 道错题毕业 🎓`}
          </p>
        </div>

        {/* Highlight (DeepSeek generated) */}
        <div className="bg-success-50 rounded-xl p-4">
          <p className="text-sm font-semibold text-success-600 mb-1">🌟 今日亮点</p>
          {isLoading ? (
            <div className="space-y-1 animate-pulse">
              <div className="h-3 bg-success-200 rounded w-3/4" />
              <div className="h-3 bg-success-200 rounded w-1/2" />
            </div>
          ) : (
            <p className="text-sm text-success-700">{narrative?.highlight || '今天坚持完成了全部学习任务！'}</p>
          )}
        </div>

        {/* Concern */}
        {narrative?.concern && (
          <div className="bg-warm-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-warm-600 mb-1">⚠️ 需要关注</p>
            <p className="text-sm text-warm-700">{narrative.concern}</p>
          </div>
        )}

        {/* Points */}
        <div className="border-t border-surface-2 pt-4 space-y-1">
          <p className="text-sm text-text-secondary">
            💰 积分：今日 +{stats.pointsEarned || 24}，累计 {stats.totalPoints}
          </p>
          <p className="text-sm text-text-secondary">
            🧋 离下一杯奶茶还差 {milkTeaRemain} 分
          </p>
          <p className="text-sm text-text-secondary">
            🐶 小狗进度：{Math.round(stats.totalPoints / 500 * 100)}%
          </p>
        </div>

        {/* Suggestion */}
        {narrative?.suggestion && (
          <div className="bg-brand-50 rounded-xl p-4">
            <p className="text-sm font-semibold text-brand-600 mb-1">📝 给家长的小建议</p>
            <p className="text-sm text-brand-700">{narrative.suggestion}</p>
          </div>
        )}
      </div>
    </PageContainer>
  )
}
