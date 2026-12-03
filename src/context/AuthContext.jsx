import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const formatUser = (sessionUser) => {
    if (!sessionUser) return null
    const m = sessionUser.user_metadata || {}
    return {
      id: sessionUser.id,
      discord_username: m.full_name || m.name || m.preferred_username || m.custom_claims?.global_name || 'Operator',
      avatar_url: m.avatar_url || null,
      roblox_username: m.roblox_username || null,
      roblox_verified: !!m.roblox_verified,
      isAdmin: localStorage.getItem('brm5_admin') === 'true',
    }
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    // 1. Проверяем текущую сессию сразу при загрузке страницы (и после возврата с Discord)
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(formatUser(session?.user))
      setLoading(false)
    })

    // 2. Слушаем дальнейшие изменения (вход, выход, обновление токена)
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(formatUser(session?.user))
      setLoading(false)
    })

    return () => subscription?.unsubscribe()
  }, [])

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
    localStorage.removeItem('brm5_admin')
    setUser(null)
  }

  const loginAdmin = (password) => {
    if (password === 'admin123') {
      localStorage.setItem('brm5_admin', 'true')
      setUser(prev => (prev ? { ...prev, isAdmin: true } : null))
      return true
    }
    return false
  }

  return (
    <Ctx.Provider value={{ user, loading, loginDiscord, logout, loginAdmin }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
