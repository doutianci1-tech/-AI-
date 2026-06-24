import { useState } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { EmotionCheckin } from '@/components/shared/EmotionCheckin'
import { ProgressBar } from '@/components/gamification/ProgressBar'
import { PointsBadge } from '@/components/gamification/PointsBadge'
import { StreakIndicator } from '@/components/gamification/StreakIndicator'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '@/hooks/AppStateProvider'
import type { MoodScore } from '@/types'

export function HomePage() {
  const navigate = useNavigate()
  const [moodChecked, setMoodChecked] = useState(false)
  const {
    currentPhase,
    dayNumber,
    points,
    rewardProgress,
    phaseInfo,
    getSecondSubject,
    onMoodDowngrade,
    recordMood,
  } = useAppState()

  const secondSubject = getSecondSubject()
  const subjectLabel = secondSubject === 'chinese' ? '语文阅读' : '英语挑战'

  function handleMoodSelect(score: MoodScore) {
    const today = new Date().toISOString().split('T')[0]
    recordMood(today, score)
    // Low mood (1-2) triggers difficulty downgrade for all subjects
    onMoodDowngrade('math', score <= 2)
    onMoodDowngrade('chinese', score <= 2)
    onMoodDowngrade('english', score <= 2)
    setMoodChecked(true)
  }

  return (
    <PageContainer>
      {/* 问候横幅 */}
      <div className="bg-brand-100 rounded-2xl p-5 mb-5">
        <h2 className="text-lg font-semibold text-brand-800">
          {dayNumber <= 1 ? '欢迎来到你的学习冒险！☀️' : `早上好，小语！☀️`}
        </h2>
        <p className="text-sm text-brand-600 mt-1">
          今天是第 {dayNumber} 天 · {points.streakDays > 0 ? `连续打卡 ${points.streakDays} 天 🔥` : '今天刚开始～'}
        </p>
      </div>

      {/* 心情打卡 */}
      <EmotionCheckin
        label={moodChecked ? '✅ 已记录今天的心情！' : '今天状态怎么样？给自己打个分🔋'}
        onSelect={handleMoodSelect}
      />

      {/* 统计条 */}
      <div className="flex gap-4 my-5">
        <StreakIndicator streak={points.streakDays} />
        <PointsBadge points={points.totalPoints} size="md" />
        <div className="flex items-center gap-1.5 bg-success-50 text-success-600 px-3 py-2 rounded-xl text-sm font-medium">
          🎓 累计 {points.totalPoints} 分
        </div>
      </div>

      {/* 奖励进度 */}
      <div className="space-y-3 mb-6">
        <ProgressBar
          current={rewardProgress.milkTea}
          target={100}
          label="🧋 奶茶 (50分)"
          variant="milk-tea"
        />
        <ProgressBar
          current={rewardProgress.bbq}
          target={100}
          label="🥩 烤肉 (120分)"
          variant="bbq"
        />
        <ProgressBar
          current={rewardProgress.puppy}
          target={100}
          label="🐶 小狗 (500分)"
          variant="puppy"
        />
      </div>

      {/* 今日任务清单 */}
      <div className="bg-surface-1 rounded-2xl p-5 mb-6">
        <h3 className="font-semibold text-text-primary mb-3">
          今日关卡 · 当前：{phaseInfo.emoji} {phaseInfo.label}
        </h3>
        <div className="space-y-2">
          <TaskRow
            name="数学攻坚（30分钟）"
            time="09:10-09:40"
            points="+2/题"
            active={currentPhase === 'math'}
          />
          <TaskRow
            name={`${subjectLabel}（30分钟）`}
            time="09:50-10:20"
            points="+2/题"
            active={currentPhase === 'chinese' || currentPhase === 'english'}
          />
          <TaskRow
            name="错题归纳 + 画卡片"
            time="10:30-10:50"
            points="+5/张"
            active={currentPhase === 'review'}
          />
        </div>
      </div>

      {/* CTA 按钮 */}
      <button
        onClick={() => navigate('/chat')}
        className="w-full py-4 rounded-2xl bg-brand-500 text-white font-semibold text-lg shadow-glow-purple hover:bg-brand-600 transition-all active:scale-[0.98] flex items-center justify-center gap-2"
      >
        {currentPhase === 'opening'
          ? '🚀 开始今天的学习'
          : '💬 继续对话'}
      </button>
    </PageContainer>
  )
}

/** 单个任务行 */
function TaskRow({
  name,
  time,
  points,
  active,
}: {
  name: string
  time: string
  points: string
  active: boolean
}) {
  return (
    <div
      className={`flex items-center gap-3 py-2 px-3 rounded-xl transition-colors ${
        active ? 'bg-brand-50 ring-1 ring-brand-200' : 'hover:bg-surface-2/50'
      }`}
    >
      <div
        className={`w-5 h-5 rounded-full border-2 flex-shrink-0 ${
          active ? 'border-brand-400 bg-brand-400' : 'border-surface-2'
        }`}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary">{name}</p>
        <p className="text-xs text-text-tertiary">
          {time} · {points}
        </p>
      </div>
      {active && (
        <span className="text-xs px-2 py-0.5 bg-brand-100 text-brand-600 rounded-full font-medium animate-pulse">
          进行中
        </span>
      )}
    </div>
  )
}
