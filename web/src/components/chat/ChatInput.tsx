import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Mic, MicOff } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ChatInputProps {
  onSend: (text: string) => void
  disabled?: boolean
  placeholder?: string
  className?: string
}

// Web Speech API type (not in standard TS lib)
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList
  resultIndex: number
}

interface SpeechRecognitionError extends Event {
  error: string
  message: string
}

export function ChatInput({
  onSend,
  disabled = false,
  placeholder = '输入你的答案...',
  className,
}: ChatInputProps) {
  const [value, setValue] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [voiceSupported, setVoiceSupported] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const recognitionRef = useRef<any>(null)

  // Check voice support on mount
  useEffect(() => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    setVoiceSupported(!!SpeechRecognitionAPI)
  }, [])

  // Auto-resize (1-4 lines)
  const autoResize = useCallback(() => {
    const el = textareaRef.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 96)}px`
  }, [])

  useEffect(() => {
    autoResize()
  }, [value, autoResize])

  function handleSend() {
    const text = value.trim()
    if (!text || disabled) return
    onSend(text)
    setValue('')
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto'
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  /** Toggle voice recognition */
  function toggleVoice() {
    if (isListening) {
      stopListening()
    } else {
      startListening()
    }
  }

  function startListening() {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
    if (!SpeechRecognitionAPI) return

    const recognition = new SpeechRecognitionAPI()
    recognition.lang = 'zh-CN'
    recognition.interimResults = true
    recognition.continuous = false
    recognition.maxAlternatives = 1

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let transcript = ''
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript
      }

      // Append transcript to current value
      setValue((prev) => {
        const space = prev && !prev.endsWith(' ') ? ' ' : ''
        return prev + space + transcript
      })
    }

    recognition.onerror = (event: SpeechRecognitionError) => {
      console.warn('[Voice] recognition error:', event.error)
      if (event.error === 'no-speech' || event.error === 'aborted') {
        // Just stop silently
      } else {
        // Network or permission error — stop
      }
      setIsListening(false)
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }

  function stopListening() {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
      recognitionRef.current = null
    }
    setIsListening(false)
  }

  return (
    <div
      className={cn(
        'flex items-end gap-2 px-3 py-2 bg-white border-t border-surface-2',
        className,
      )}
    >
      {/* Voice button */}
      {voiceSupported && (
        <button
          onClick={toggleVoice}
          disabled={disabled}
          className={cn(
            'flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl transition-all active:scale-95',
            isListening
              ? 'bg-alert-500 text-white animate-pulse shadow-glow-amber'
              : 'bg-surface-1 text-text-tertiary hover:bg-surface-2 hover:text-text-secondary',
            disabled && 'opacity-40 cursor-not-allowed',
          )}
          aria-label={isListening ? '停止录音' : '语音输入'}
          title={isListening ? '点击停止录音' : '点击开始语音输入'}
        >
          {isListening ? <MicOff size={18} /> : <Mic size={18} />}
        </button>
      )}

      {/* Text input */}
      <div className="flex-1 relative">
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={isListening ? '🎤 正在听你说...' : placeholder}
          disabled={disabled}
          rows={1}
          className="w-full resize-none rounded-xl border border-surface-2 bg-surface-0 px-4 py-2.5 text-base leading-relaxed placeholder:text-text-tertiary focus:outline-none focus:ring-2 focus:ring-brand-400 focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {/* Recording indicator */}
        {isListening && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-0.5 items-end h-4">
            <span className="w-0.5 bg-alert-400 rounded-full animate-bounce" style={{ height: '60%', animationDelay: '0ms' }} />
            <span className="w-0.5 bg-alert-400 rounded-full animate-bounce" style={{ height: '100%', animationDelay: '100ms' }} />
            <span className="w-0.5 bg-alert-400 rounded-full animate-bounce" style={{ height: '40%', animationDelay: '200ms' }} />
            <span className="w-0.5 bg-alert-400 rounded-full animate-bounce" style={{ height: '80%', animationDelay: '300ms' }} />
          </div>
        )}
      </div>

      {/* Send button */}
      <button
        onClick={handleSend}
        disabled={disabled || !value.trim()}
        className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-xl bg-brand-500 text-white hover:bg-brand-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors active:scale-95"
        aria-label="发送"
      >
        <Send size={18} />
      </button>
    </div>
  )
}
