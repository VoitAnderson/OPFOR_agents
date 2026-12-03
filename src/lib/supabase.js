import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || null
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || null

export const supabase = SUPABASE_URL && SUPABASE_ANON_KEY
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'brm5-auth-session',
      },
    })
  : null

export const isSupabaseEnabled = Boolean(supabase)

export async function sendNotification(userId, title, message, type = 'info') {
  if (!supabase || !userId) return
  await supabase.from('notifications').insert({ user_id: userId, title, message, type })
}
