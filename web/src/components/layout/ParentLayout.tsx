import { Outlet, useLocation, useNavigate } from 'react-router-dom'
import { cn } from '@/lib/utils'

const tabs = [
  { path: '/parent/brief', label: '📋 每日简报' },
  { path: '/parent/report', label: '📊 每周周报' },
  { path: '/parent/alerts', label: '🔔 提醒' },
]

export function ParentLayout() {
  const location = useLocation()
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh bg-surface-0">
      {/* Top bar */}
      <div className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b border-surface-2">
        <div className="max-w-2xl mx-auto px-5 md:px-8 flex items-center justify-between h-12">
          <span className="text-sm font-semibold text-text-primary">👨‍👩‍👧 家长面板</span>
          <button
            onClick={() => navigate('/home')}
            className="text-xs text-text-tertiary hover:text-text-secondary transition-colors"
          >
            ← 回到孩子端
          </button>
        </div>

        {/* Tab nav */}
        <div className="max-w-2xl mx-auto px-5 md:px-8 flex gap-1 pb-2">
          {tabs.map((tab) => (
            <button
              key={tab.path}
              onClick={() => navigate(tab.path)}
              className={cn(
                'px-4 py-2 rounded-xl text-sm font-medium transition-colors',
                location.pathname === tab.path
                  ? 'bg-brand-100 text-brand-700'
                  : 'text-text-tertiary hover:text-text-secondary hover:bg-surface-1',
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <Outlet />
    </div>
  )
}
