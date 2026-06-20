/**
 * DeepSeek API Client
 *
 * 封装对 DeepSeek API 的调用，支持流式和非流式。
 * API 文档：https://api-docs.deepseek.com/
 *
 * 重要：API key 仅在此模块中使用，通过环境变量注入，绝不出现在前端。
 */

const DEEPSEEK_BASE_URL = 'https://api.deepseek.com/chat/completions'

export interface DeepSeekMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface DeepSeekRequest {
  model: string
  messages: DeepSeekMessage[]
  stream: boolean
  temperature?: number
  max_tokens?: number
  response_format?: { type: 'json_object' }
}

interface DeepSeekStreamChunk {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    delta: {
      role?: string
      content?: string
    }
    finish_reason: string | null
  }>
}

export interface DeepSeekCompletion {
  id: string
  object: string
  created: number
  model: string
  choices: Array<{
    index: number
    message: {
      role: string
      content: string
    }
    finish_reason: string
  }>
  usage: {
    prompt_tokens: number
    completion_tokens: number
    total_tokens: number
  }
}

function getApiKey(): string {
  const key = process.env['DEEPSEEK_API_KEY']
  if (!key || key === 'sk-your-key-here') {
    throw new Error(
      'DEEPSEEK_API_KEY 未配置。请复制 .env.example 为 .env 并填入真实的 DeepSeek API key。',
    )
  }
  return key
}

/**
 * 流式调用 DeepSeek，返回 ReadableStream
 * 用于实时打字机效果
 */
export async function streamDeepSeek(
  messages: DeepSeekMessage[],
  options?: {
    temperature?: number
    maxTokens?: number
  },
): Promise<ReadableStream<Uint8Array>> {
  const apiKey = getApiKey()

  const body: DeepSeekRequest = {
    model: 'deepseek-v4-pro',
    messages,
    stream: true,
    temperature: options?.temperature ?? 0.7,
    max_tokens: options?.maxTokens ?? 4096,
  }

  const response = await fetch(DEEPSEEK_BASE_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(
      `DeepSeek API 错误 (${response.status}): ${errorText}`,
    )
  }

  if (!response.body) {
    throw new Error('DeepSeek API 未返回流式响应体')
  }

  return response.body
}

/**
 * 非流式调用 DeepSeek，返回完整 JSON
 * 用于出题、判分类等需要结构化输出的场景
 */
export async function callDeepSeek(
  messages: DeepSeekMessage[],
  options?: {
    temperature?: number
    maxTokens?: number
    jsonMode?: boolean
  },
): Promise<DeepSeekCompletion> {
  const apiKey = getApiKey()

  const body: DeepSeekRequest = {
    model: 'deepseek-v4-pro',
    messages,
    stream: false,
    temperature: options?.temperature ?? 0.3,
    max_tokens: options?.maxTokens ?? 4096,
  }

  if (options?.jsonMode) {
    body.response_format = { type: 'json_object' }
  }

  const response = await fetch(DEEPSEEK_BASE_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(
      `DeepSeek API 错误 (${response.status}): ${errorText}`,
    )
  }

  return response.json() as Promise<DeepSeekCompletion>
}

/**
 * 解析 SSE 流，逐块 yield delta content
 */
export async function* parseSSEStream(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<{ content: string; done: boolean }> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break

      buffer += decoder.decode(value, { stream: true })
      const lines = buffer.split('\n')
      // 保留最后一个可能不完整的行
      buffer = lines.pop() || ''

      for (const line of lines) {
        const trimmed = line.trim()
        if (!trimmed || !trimmed.startsWith('data: ')) continue

        const data = trimmed.slice(6) // 去掉 "data: " 前缀
        if (data === '[DONE]') {
          yield { content: '', done: true }
          return
        }

        try {
          const chunk = JSON.parse(data) as DeepSeekStreamChunk
          const deltaContent = chunk.choices?.[0]?.delta?.content
          if (deltaContent) {
            yield { content: deltaContent, done: false }
          }
          // 检查 finish_reason
          if (chunk.choices?.[0]?.finish_reason) {
            yield { content: '', done: true }
            return
          }
        } catch {
          // 忽略解析失败的行
        }
      }
    }

    // 处理末尾 buffer
    if (buffer.trim().startsWith('data: ')) {
      const data = buffer.trim().slice(6)
      if (data !== '[DONE]') {
        try {
          const chunk = JSON.parse(data) as DeepSeekStreamChunk
          const deltaContent = chunk.choices?.[0]?.delta?.content
          if (deltaContent) {
            yield { content: deltaContent, done: false }
          }
        } catch {
          // ignore
        }
      }
    }
  } finally {
    reader.releaseLock()
  }

  yield { content: '', done: true }
}
