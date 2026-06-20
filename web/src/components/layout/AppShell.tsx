import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { TopBar } from './TopBar'
import { BottomNav } from './BottomNav'
import { useSessionContext } from '@/hooks/SessionContext'
import type { TabId } from '@/types'
import type { SessionPhase } from '@/hooks/useSession'

/** 阶段 → TopBar 显示的学科颜色 */
function getSubjectForPhase(phase: SessionPhase): 'math' | 'chinese' | 'english' | 'review' {
  if (phase === 'math') return 'math'
  if (phase === 'chinese') return 'chinese'
  if (phase === 'english') return 'english'
  return 'review'
}

export function AppShell() {
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<TabId>(getTabFromPath(location.pathname))

  const {
    currentPhase,
    phaseInfo,
    timeRemaining,
    points,
    formatTimeRemaining,
  } = useSessionContext()

  // 判断是否隐藏 chrome（聊天页全屏沉浸）
  const isChat = location.pathname === '/chat'

  function getTabFromPath(path: string): TabId {
    if (path.includes('/chat')) return 'chat'
    if (path.includes('/cards')) return 'cards'
    if (path.includes('/rewards')) return 'rewards'
    return 'home'
  }

  function handleTabChange(tab: string) {
    setActiveTab(tab as TabId)
  }

  return (
    <div className="flex flex-col min-h-dvh bg-surface-0">
      <TopBar
        phase={{
          name: phaseInfo.label,
          subject: getSubjectForPhase(currentPhase),
        }}
        timeRemaining={isChat ? timeRemaining : undefined}
        points={points.totalPoints}
        streak={points.streakDays}
        variant={isChat ? 'compact' : 'full'}
        timerDisplay={isChat ? formatTimeRemaining() : undefined}
        isBreak={phaseInfo.isBreak}
      />
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
      {!isChat && (
        <BottomNav activeTab={activeTab} onTabChange={handleTabChange} />
      )}
    </div>
  )
}
