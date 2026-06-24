import { useState } from 'react'
import { PageContainer } from '@/components/layout/PageContainer'
import { useNavigate } from 'react-router-dom'
import { useAppState } from '@/hooks/AppStateProvider'
import { THEMES, getTheme, setTheme, type ThemeConfig } from '@/lib/theme'
import { cn } from '@/lib/utils'

export function SettingsPage() {
  const navigate = useNavigate()
  const { difficulty } = useAppState()
  const [currentThemeId, setCurrentThemeId] = useState(getTheme)

  function handleThemeChange(theme: ThemeConfig) {
    setTheme(theme.id)
    setCurrentThemeId(theme.id)
  }

  return (
    <PageContainer title="⚙️ 设置">
      <div className="space-y-4">
        {/* 个人资料 */}
        <div className="bg-surface-1 rounded-2xl p-5 flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-brand-200 flex items-center justify-center text-2xl">
            👧
          </div>
          <div>
            <p className="font-semibold text-text-primary">小语</p>
            <p className="text-sm text-text-secondary">六升初一 · 河北沧州</p>
          </div>
        </div>

        {/* AI 伙伴 */}
        <div className="bg-surface-1 rounded-2xl p-5">
          <p className="text-sm text-text-secondary mb-1">AI 学习搭子</p>
          <p className="font-semibold text-text-primary text-lg">桅栀</p>
          <p className="text-xs text-text-tertiary mt-1">这是小语给 AI 起的名字</p>
        </div>

        {/* 学习档案 */}
        <div className="bg-surface-1 rounded-2xl p-5">
          <h3 className="font-semibold text-text-primary mb-3">学习档案</h3>
          <div className="grid grid-cols-3 gap-3 text-center">
            {[
              { label: '数学', level: `L${difficulty.subjects.math.level}`, color: 'text-math' },
              { label: '语文', level: `L${difficulty.subjects.chinese.level}`, color: 'text-chinese' },
              { label: '英语', level: `L${difficulty.subjects.english.level}`, color: 'text-english' },
            ].map((s) => (
              <div key={s.label} className="bg-surface-0 rounded-xl p-3">
                <p className={`text-lg font-bold ${s.color}`}>{s.level}</p>
                <p className="text-xs text-text-secondary">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 主题选择 */}
        <div className="bg-surface-1 rounded-2xl p-5">
          <h3 className="font-semibold text-text-primary mb-3">🎨 界面主题</h3>
          <p className="text-xs text-text-tertiary mb-3">选一个你喜欢的颜色吧～</p>
          <div className="grid grid-cols-5 gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => handleThemeChange(theme)}
                className={cn(
                  'flex flex-col items-center gap-1 p-2 rounded-xl transition-all active:scale-95',
                  currentThemeId === theme.id
                    ? 'bg-brand-100 ring-2 ring-brand-400'
                    : 'bg-surface-0 hover:bg-surface-2',
                )}
              >
                <span className="text-xl">{theme.emoji}</span>
                <span className="text-[10px] font-medium text-text-secondary">
                  {theme.name}
                </span>
                {/* Color preview dot */}
                <span
                  className="w-4 h-4 rounded-full border border-white/50"
                  style={{ backgroundColor: theme.vars['--theme-brand-500'] }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* 家长入口 */}
        <button
          onClick={() => navigate('/parent')}
          className="w-full p-4 rounded-2xl bg-surface-1 text-sm text-text-tertiary hover:text-text-secondary transition-colors text-center"
        >
          🔒 家长入口
        </button>

        <p className="text-center text-xs text-text-tertiary py-4">
          小语AI学习搭子 v0.2.0
        </p>
      </div>
    </PageContainer>
  )
}
