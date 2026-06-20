import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { TopBar } from './TopBar'
import { BottomNav } from './BottomNav'
import type { TabId, SubjectType } from '@/types'

export function AppShell() {
  const location = useLocation()
  const [activeTab, setActiveTab] = useState<TabId>(getTabFromPath(location.pathname))

  // 判断是否隐藏 chrome（聊天页全屏沉浸）
  const isChat = location.pathname === '/chat'

  // Mock 数据 — 后续从 context / API 获取
  const mockPhase: { name: string; subject: SubjectType } | undefined = isChat
    ? { name: '数学攻坚', subject: 'math' as const }
    : undefined
  const mockPoints = 188
  const mockStreak = 8
  const mockTime = 1520 // 25:20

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
        phase={mockPhase}
        timeRemaining={isChat ? mockTime : undefined}
        points={mockPoints}
        streak={mockStreak}
        variant={isChat ? 'compact' : 'full'}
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
