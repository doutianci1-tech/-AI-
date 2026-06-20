import { Home, MessageCircle, Layers, Gift } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import type { TabId } from '@/types'

interface BottomNavProps {
  activeTab: TabId
  onTabChange: (tab: string) => void
  hidden?: boolean
}

const tabs: { id: TabId; label: string; icon: typeof Home; path: string }[] = [
  { id: 'home', label: '首页', icon: Home, path: '/home' },
  { id: 'chat', label: '学习', icon: MessageCircle, path: '/chat' },
  { id: 'cards', label: '卡片', icon: Layers, path: '/cards' },
  { id: 'rewards', label: '奖励', icon: Gift, path: '/rewards' },
]

export function BottomNav({ activeTab, onTabChange, hidden }: BottomNavProps) {
  const navigate = useNavigate()

  if (hidden) return null

  function handleTabClick(tab: (typeof tabs)[0]) {
    onTabChange(tab.id)
    navigate(tab.path)
  }

  return (
    <nav className="sticky bottom-0 z-40 bg-dark-900 border-t border-white/10 safe-area-bottom">
      <div className="flex items-center justify-around h-14 max-w-lg mx-auto">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id
          const Icon = tab.icon

          return (
            <button
              key={tab.id}
              onClick={() => handleTabClick(tab)}
              className={`flex flex-col items-center justify-center gap-0.5 flex-1 h-full min-h-0 transition-colors ${
                isActive
                  ? 'text-brand-400'
                  : 'text-white/50 hover:text-white/70'
              }`}
              aria-label={tab.label}
            >
              <Icon
                size={22}
                strokeWidth={isActive ? 2.5 : 2}
                className={isActive ? 'drop-shadow-[0_0_6px_rgba(139,92,246,0.4)]' : ''}
              />
              <span className="text-[11px] leading-tight">{tab.label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
