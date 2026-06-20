import { useNavigate } from 'react-router-dom'

export function SplashPage() {
  const navigate = useNavigate()

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-surface-0 px-6 animate-fade-in">
      {/* Logo 区域 */}
      <div className="text-6xl mb-6">🐶</div>
      <h1 className="text-3xl font-display text-brand-600 mb-2">小语AI学习搭子</h1>
      <p className="text-text-secondary mb-10 text-center">
        暑假一起闯关学习，攒积分换奶茶！
      </p>

      {/* 身份选择 */}
      <div className="w-full max-w-sm space-y-4">
        <button
          onClick={() => navigate('/home')}
          className="w-full p-5 rounded-2xl bg-brand-500 text-white font-semibold text-lg shadow-glow-purple hover:bg-brand-600 transition-colors active:scale-[0.98]"
        >
          👧 我是小语
        </button>
        <button
          disabled
          className="w-full p-5 rounded-2xl bg-surface-1 text-text-tertiary font-semibold text-lg border border-surface-2 cursor-not-allowed"
        >
          👦 阳阳（即将开放）
        </button>
      </div>

      {/* 家长入口 */}
      <button
        onClick={() => navigate('/parent')}
        className="mt-8 text-sm text-text-tertiary hover:text-text-secondary transition-colors underline underline-offset-2"
      >
        家长入口
      </button>

      <p className="mt-6 text-xs text-text-tertiary">v0.1.0 · Phase 0</p>
    </div>
  )
}
