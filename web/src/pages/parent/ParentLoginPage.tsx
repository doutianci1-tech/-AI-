import { useNavigate } from 'react-router-dom'
import { useState } from 'react'

// Simple PIN stored in env or hardcoded. In production, use Supabase Auth.
const PARENT_PIN = '2024'

export function ParentLoginPage() {
  const navigate = useNavigate()
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    if (pin === PARENT_PIN) {
      sessionStorage.setItem('parent_authed', 'true')
      navigate('/parent/brief')
    } else {
      setError('密码不正确')
      setPin('')
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh bg-surface-0 px-6">
      <div className="text-4xl mb-6">🔒</div>
      <h1 className="text-xl font-semibold text-text-primary mb-2">家长入口</h1>
      <p className="text-sm text-text-secondary mb-8">请输入家长密码查看小语的学习报告</p>

      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
        <input
          type="password"
          value={pin}
          onChange={(e) => { setPin(e.target.value); setError('') }}
          placeholder="输入密码"
          maxLength={6}
          autoFocus
          className="w-full px-4 py-3 rounded-xl border border-surface-2 bg-white text-center text-lg tracking-widest focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent"
        />
        {error && (
          <p className="text-sm text-alert-500 text-center">{error}</p>
        )}
        <button
          type="submit"
          disabled={pin.length < 4}
          className="w-full py-3 rounded-xl bg-brand-500 text-white font-semibold hover:bg-brand-600 transition-colors active:scale-[0.98] disabled:opacity-40"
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
