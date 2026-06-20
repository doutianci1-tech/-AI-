/**
 * Supabase 服务端 Client
 *
 * 使用 service_role key（仅后端使用，前端不可见）。
 * 所有数据库写操作通过此后端模块执行，确保 RLS 策略安全。
 */

import { createClient, SupabaseClient } from '@supabase/supabase-js'

let supabaseInstance: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (supabaseInstance) return supabaseInstance

  const url = process.env['SUPABASE_URL']
  const key = process.env['SUPABASE_SERVICE_ROLE_KEY']

  if (!url || url === 'https://your-project.supabase.co') {
    console.warn('[supabase] SUPABASE_URL 未配置，数据库功能暂不可用。')
    // 返回一个不会 crash 但会报错的 client
    supabaseInstance = createClient(
      'http://localhost:54321',
      'placeholder-key',
    )
    return supabaseInstance
  }

  if (!key) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY 未配置')
  }

  supabaseInstance = createClient(url, key, {
    auth: { persistSession: false },
  })

  console.log('[supabase] Client 已初始化')
  return supabaseInstance
}

/**
 * 检查 Supabase 是否已正确配置
 */
export function isSupabaseConfigured(): boolean {
  const url = process.env['SUPABASE_URL']
  return !!url && url !== 'https://your-project.supabase.co'
}
