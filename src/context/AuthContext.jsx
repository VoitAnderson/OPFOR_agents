import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadUserProfile = async (sessionUser) => {
    if (!sessionUser) {
      setUser(null)
      setLoading(false)
      return
    }

    const m = sessionUser.user_metadata || {}
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sessionUser.id)
      .single()

    const role = profile?.role || 'guest'

    setUser({
      id: sessionUser.id,
      discord_username: profile?.discord_username || m.full_name || m.name || m.preferred_username || 'Operator',
      avatar_url: profile?.discord_avatar || m.avatar_url || null,
      roblox_username: profile?.roblox_username || null,
      roblox_verified: !!profile?.roblox_verified,
      role, // 'guest' | 'actor' | 'client' | 'both' | 'moderator' | 'admin'
      isMod: role === 'moderator' || role === 'admin',
      isAdmin: role === 'admin',
    })
    setLoading(false)
  }

  useEffect(() => {
    if (!supabase) { setLoading(false); return }
    supabase.auth.getSession().then(({ data: { session } }) => loadUserProfile(session?.user))
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => loadUserProfile(session?.user))
    return () => subscription?.unsubscribe()
  }, [])

  // Подача заявки на звание Актёра
  const submitActorRequest = async ({ gear, experience }) => {
    if (!supabase || !user) return { error: 'Необходимо войти в аккаунт' }
    
    // Проверяем, нет ли уже активной заявки
    const { data: existing } = await supabase
      .from('actor_requests')
      .select('id')
      .eq('user_id', user.id)
      .eq('status', 'pending')
      .maybeSingle()

    if (existing) return { error: 'Ваша заявка уже находится на рассмотрении' }

    const { error } = await supabase
      .from('actor_requests')
      .insert({ user_id: user.id, gear, experience })

    return { error: error?.message }
  }

  // Проверка количества контрактов (4+ -> звание Заказчика)
  const checkClientPromotion = async (totalContractsCount) => {
    if (!supabase || !user) return false
    if (totalContractsCount < 4) return false

    // Повышаем только Гостя (в Заказчика) или Актёра (в Универсала)
    if (user.role === 'guest' || user.role === 'actor') {
      const nextRole = user.role === 'actor' ? 'both' : 'client'
      const { error } = await supabase
        .from('profiles')
        .update({ role: nextRole })
        .eq('id', user.id)

      if (!error) {
        setUser(prev => ({ ...prev, role: nextRole }))
        return true // Сообщаем UI, что ранг повышен!
      }
    }
    return false
  }

  const loginDiscord = async () => {
    if (!supabase) return
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: { redirectTo: window.location.origin }
    })
  }

  const logout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <Ctx.Provider value={{ user, loading, loginDiscord, logout, submitActorRequest, checkClientPromotion }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
