import { useState, useEffect, useRef } from 'react'
import { Send, Radio, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const ROLE_COLORS = {
  admin: 'text-red-400',
  moderator: 'text-purple-400',
  client: 'text-amber-400',
  both: 'text-sky-400',
  actor: 'text-emerald-400',
  guest: 'text-slate-400',
}

export default function LiveChat({ channel = 'global', title = 'Тактический канал связи (Общий чат)' }) {
  const { user, loginDiscord } = useAuth()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (!supabase) return

    // 1. Загружаем последние 50 сообщений
    supabase
      .from('chat_messages')
      .select('*')
      .eq('channel', channel)
      .order('created_at', { ascending: true })
      .limit(50)
      .then(({ data }) => setMessages(data || []))

    // 2. Подписываемся на новые сообщения в реальном времени
    const sub = supabase
      .channel(`chat-${channel}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'chat_messages',
        filter: `channel=eq.${channel}`,
      }, (payload) => {
        setMessages(prev => [...prev, payload.new])
      })
      .on('postgres_changes', {
        event: 'DELETE',
        schema: 'public',
        table: 'chat_messages',
      }, (payload) => {
        setMessages(prev => prev.filter(m => m.id !== payload.old.id))
      })
      .subscribe()

    return () => { supabase.removeChannel(sub) }
  }, [channel])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (e) => {
    e.preventDefault()
    if (!text.trim() || !user || !supabase || sending) return
    setSending(true)
    const msgText = text.trim()
    setText('')

    await supabase.from('chat_messages').insert({
      user_id: user.id,
      sender_name: user.discord_username,
      sender_role: user.role || 'guest',
      channel,
      text: msgText,
    })
    setSending(false)
  }

  const deleteMsg = async (id) => {
    if (!supabase || !user?.isMod) return
    await supabase.from('chat_messages').delete().eq('id', id)
  }

  return (
    <section className="max-w-4xl mx-auto px-4 py-8 animate-fade-up">
      <div className="tac-panel clip-corner flex flex-col h-[540px]">
        {/* Шапка чата */}
        <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
          <div className="flex items-center gap-2">
            <Radio size={16} className="text-emerald-400 animate-pulse" />
            <h2 className="font-mono text-xs uppercase tracking-widest text-white">{title}</h2>
          </div>
          <span className="font-mono text-[10px] text-emerald-400 uppercase">ONLINE // REALTIME</span>
        </div>

        {/* Лента сообщений */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 ? (
            <p className="text-center text-slate-500 text-xs font-mono py-20">Эфир чист. Напишите первое сообщение...</p>
          ) : (
            messages.map(m => {
              const isMe = m.user_id === user?.id
              return (
                <div key={m.id} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`font-mono text-[11px] font-bold ${ROLE_COLORS[m.sender_role] || 'text-slate-300'}`}>
                      {m.sender_name}
                    </span>
                    <span className="font-mono text-[9px] text-slate-500">
                      {new Date(m.created_at).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {user?.isMod && (
                      <button onClick={() => deleteMsg(m.id)} className="text-slate-600 hover:text-red-400">
                        <Trash2 size={11} />
                      </button>
                    )}
                  </div>
                  <div className={`max-w-[80%] px-3 py-2 rounded text-xs leading-relaxed break-words ${
                    isMe ? 'bg-olive/30 border border-olive-light/40 text-white' : 'bg-white/[0.05] border border-white/10 text-slate-200'
                  }`}>
                    {m.text}
                  </div>
                </div>
              )
            })
          )}
          <div ref={bottomRef} />
        </div>

        {/* Поле ввода */}
        <div className="p-3 border-t border-white/10 bg-ink-900/60">
          {user ? (
            <form onSubmit={sendMessage} className="flex gap-2">
              <input
                type="text"
                maxLength={400}
                value={text}
                onChange={e => setText(e.target.value)}
                placeholder="Передать сообщение в эфир..."
                className="tac-input flex-1 !py-2 text-xs"
              />
              <button type="submit" disabled={sending || !text.trim()} className="tac-btn-primary !py-2 !px-4 text-xs">
                <Send size={14} />
              </button>
            </form>
          ) : (
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Войдите через Discord, чтобы писать в чат</span>
              <button onClick={loginDiscord} className="tac-btn-primary !py-1.5 !px-3 text-xs">Войти</button>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
