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

    // Загружаем профиль и роль из базы Supabase
    const { data: profile } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sessionUser.id)
      .single()

    const role = profile?.role || 'actor'

    setUser({
      id: sessionUser.id,
      discord_username: profile?.discord_username || m.full_name || m.name || m.preferred_username || 'Operator',
      avatar_url: profile?.discord_avatar || m.avatar_url || null,
      roblox_username: profile?.roblox_username || null,
      roblox_verified: !!profile?.roblox_verified,
      role, // 'actor' | 'client' | 'both' | 'moderator' | 'admin'
      isMod: role === 'moderator' || role === 'admin',
      isAdmin: role === 'admin',
    })
    setLoading(false)
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    supabase.auth.getSession().then(({ data: { session } }) => {
      loadUserProfile(session?.user)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUserProfile(session?.user)
    })

    return () => subscription?.unsubscribe()
  }, [])

  // Смена обычного ранга (Актёр <-> Заказчик) из меню профиля
  const updateRole = async (newRole) => {
    if (!supabase || !user) return
    // Не даём случайно затереть права модератора/админа при клике
    if (user.isMod) return

    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', user.id)

    if (!error) {
      setUser(prev => ({ ...prev, role: newRole }))
    }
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
    <Ctx.Provider value={{ user, loading, loginDiscord, logout, updateRole }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
