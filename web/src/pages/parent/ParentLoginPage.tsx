import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

export function ParentLoginPage() {
  const navigate = useNavigate()
  const [pin, setPin] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    // TODO: 实际验证
    if (pin.length >= 4) {
      navigate('/parent/brief')
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-surface-0 px-6">
      <div className="text-4xl mb-6">🔒</div>
      <h1 className="text-xl font-semibold text-text-primary mb-2">家长入口</h1>
      <p className="text-sm text-text-secondary mb-8">请输入家长密码</p>

      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
        <input
          type="password"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          placeholder="输入4位密码"
          maxLength={6}
          className="w-full px-4 py-3 rounded-xl border border-surface-2 bg-white text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
        />
        <button
          type="submit"
          className="w-full py-3 rounded-xl bg-brand-500 text-white font-semibold hover:bg-brand-600 transition-colors active:scale-[0.98]"
        >
          进入家长面板
        </button>
      </form>

      <button
        onClick={() => navigate('/')}
        className="mt-6 text-sm text-text-tertiary hover:text-text-secondary transition-colors"
      >
        返回首页
      </button>
    </div>
  )
}
