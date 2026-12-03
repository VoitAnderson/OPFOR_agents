import { useState, useEffect } from 'react'
import { Bell, CheckCheck, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const TYPE_STYLES = {
  success: 'border-l-emerald-500',
  warning: 'border-l-amber-400',
  error: 'border-l-red-500',
  info: 'border-l-sky-400',
}

export default function NotificationsBell() {
  const { user } = useAuth()
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!user || !supabase) return

    // 1. Загружаем последние 30 уведомлений пользователя
    supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => setItems(data || []))

    // 2. Слушаем новые уведомления в реальном времени
    const sub = supabase
      .channel(`notif-${user.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'notifications',
        filter: `user_id=eq.${user.id}`,
      }, (payload) => {
        setItems(prev => [payload.new, ...prev])
      })
      .subscribe()

    return () => { supabase.removeChannel(sub) }
  }, [user])

  if (!user) return null

  const unreadCount = items.filter(n => !n.is_read).length

  const markAllRead = async () => {
    if (!supabase || unreadCount === 0) return
    setItems(prev => prev.map(n => ({ ...n, is_read: true })))
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false)
  }

  const clearAll = async () => {
    if (!supabase) return
    setItems([])
    await supabase.from('notifications').delete().eq('user_id', user.id)
  }

  const toggleOpen = () => {
    const next = !open
    setOpen(next)
    if (next && unreadCount > 0) markAllRead()
  }

  return (
    <div className="relative">
      <button
        onClick={toggleOpen}
        title="Уведомления"
        className="relative grid place-items-center w-9 h-9 rounded border border-white/10 hover:border-olive-light/40 text-slate-300 hover:text-white transition-colors"
      >
        <Bell size={16} />
        {unreadCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white font-mono text-[10px] font-bold grid place-items-center animate-pulse">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 sm:w-96 z-20 tac-panel clip-corner p-3 shadow-2xl">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10">
              <span className="font-mono text-[11px] uppercase tracking-wider text-white">
                Оповещения ({items.length})
              </span>
              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <button onClick={markAllRead} className="text-[11px] text-emerald-400 hover:underline flex items-center gap-1">
                    <CheckCheck size={12} /> Прочитать
                  </button>
                )}
                {items.length > 0 && (
                  <button onClick={clearAll} className="text-[11px] text-slate-400 hover:text-red-400 flex items-center gap-1">
                    <Trash2 size={12} /> Очистить
                  </button>
                )}
              </div>
            </div>

            <div className="max-h-80 overflow-y-auto space-y-2 pr-1">
              {items.length === 0 ? (
                <p className="text-center text-xs text-slate-500 py-8 font-mono">Новых сообщений нет</p>
              ) : (
                items.map(n => (
                  <div
                    key={n.id}
                    className={`p-2.5 rounded bg-white/[0.03] border border-white/[0.06] border-l-4 ${TYPE_STYLES[n.type] || TYPE_STYLES.info} ${!n.is_read ? 'bg-white/[0.07]' : ''}`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <p className="text-xs font-bold text-white">{n.title}</p>
                      <span className="font-mono text-[9px] text-slate-500 shrink-0">
                        {new Date(n.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{n.message}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
