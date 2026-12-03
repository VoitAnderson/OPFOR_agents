import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

const Ctx = createContext(null)
const CACHE_KEY = 'brm5_cached_user'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CACHE_KEY))
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState(true)

  const saveUser = (u) => {
    setUser(u)
    if (u) localStorage.setItem(CACHE_KEY, JSON.stringify(u))
    else localStorage.removeItem(CACHE_KEY)
  }

  const loadUserProfile = async (sessionUser) => {
    if (!sessionUser) {
      saveUser(null)
      setLoading(false)
      return
    }

    const m = sessionUser.user_metadata || {}
    let { data: profile, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', sessionUser.id)
      .maybeSingle()

    // Если сеть временно отвалилась, но сессия жива — оставляем кэшированный профиль
    if (error && user?.id === sessionUser.id) {
      setLoading(false)
      return
    }

    // Если профиль ещё не создан триггером — создаём его вручную с ролью 'guest'
    if (!profile && !error) {
      const newProfile = {
        id: sessionUser.id,
        display_name: m.full_name || m.name || 'Оператор',
        discord_username: m.preferred_username || m.full_name || m.name || 'Operator',
        discord_avatar: m.avatar_url || null,
        role: 'guest',
      }
      const { data: created } = await supabase
        .from('profiles')
        .upsert(newProfile, { onConflict: 'id' })
        .select()
        .maybeSingle()
      profile = created || newProfile
    }

    const role = profile?.role || 'guest'

    saveUser({
      id: sessionUser.id,
      discord_username: profile?.discord_username || m.full_name || m.name || m.preferred_username || 'Operator',
      avatar_url: profile?.discord_avatar || m.avatar_url || null,
      roblox_username: profile?.roblox_username || null,
      roblox_verified: !!profile?.roblox_verified,
      role,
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
      if (session?.user) loadUserProfile(session.user)
      else {
        saveUser(null)
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        saveUser(null)
        setLoading(false)
      } else if (session?.user) {
        loadUserProfile(session.user)
      }
    })

    return () => subscription?.unsubscribe()
  }, [])

  const submitActorRequest = async ({ gear, experience }) => {
    if (!supabase || !user) return { error: 'Необходимо войти в аккаунт' }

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

  const checkClientPromotion = async (totalContractsCount) => {
    if (!supabase || !user || totalContractsCount < 4) return false
    if (user.role === 'guest' || user.role === 'actor') {
      const nextRole = user.role === 'actor' ? 'both' : 'client'
      const { error } = await supabase
        .from('profiles')
        .update({ role: nextRole })
        .eq('id', user.id)

      if (!error) {
        saveUser({ ...user, role: nextRole })
        return true
      }
    }
    return false
  }

  const loginDiscord = async () => {
    if (!supabase) return
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: { redirectTo: window.location.origin },
    })
  }

  const logout = async () => {
    if (!supabase) return
    await supabase.auth.signOut()
    saveUser(null)
  }

  return (
    <Ctx.Provider value={{ user, loading, loginDiscord, logout, submitActorRequest, checkClientPromotion }}>
      {children}
    </Ctx.Provider>
  )
}

export const useAuth = () => useContext(Ctx)
