import { useState, useEffect } from 'react'
import { Trash2, ArrowLeft, CheckCircle2, XCircle, ShieldAlert, UserCheck, Users, HelpCircle, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase, sendNotification } from '../lib/supabase'

const ROLES = [
  ['guest', 'Гость'],
  ['actor', 'Актёр'],
  ['client', 'Заказчик'],
  ['both', 'Актёр + Заказчик'],
  ['moderator', 'Модерация'],
  ['admin', 'Администрация'],
]
const ROLE_LABELS = Object.fromEntries(ROLES)

export default function AdminPanel({
  contracts,
  pendingContracts,
  onApprove,
  onReject,
  onRolesUpdated,
  showToast,
  onBack,
}) {
  const { user } = useAuth()
  const [reqs, setReqs] = useState([])
  const [profiles, setProfiles] = useState([])
  const [tickets, setTickets] = useState([])
  const [replies, setReplies] = useState({})
  const [loading, setLoading] = useState(true)

  const load = async () => {
    if (!supabase) return
    setLoading(true)
    const [{ data: u }, { data: r }, { data: t }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('actor_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false }),
      supabase.from('support_tickets').select('*').eq('status', 'open').order('created_at', { ascending: false }),
    ])
    const map = Object.fromEntries((u || []).map(x => [x.id, x]))
    setProfiles(u || [])
    setReqs((r || []).map(x => ({ ...x, profile: map[x.user_id] })))
    setTickets(t || [])
    setLoading(false)
  }

  useEffect(() => {
    if (user?.isMod) load()
  }, [user])

  if (!user?.isMod) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <ShieldAlert size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-4">Доступ запрещён</h2>
        <button onClick={onBack} className="tac-btn-primary">На главную</button>
      </div>
    )
  }

  const handleActor = async (req, ok) => {
    const { error } = await supabase.from('actor_requests').update({ status: ok ? 'approved' : 'rejected' }).eq('id', req.id)
    if (error) return showToast?.(error.message, 'error')

    if (ok) {
      const cur = req.profile?.role || 'guest'
      const role = cur === 'guest' ? 'actor' : cur === 'client' ? 'both' : cur
      const { error: profErr } = await supabase
        .from('profiles')
        .update({
          role,
          bio: req.experience || null,
          tags: req.gear.split(',').map(s => s.trim()).filter(Boolean),
        })
        .eq('id', req.user_id)

      if (profErr) return showToast?.('Ошибка обновления роли: ' + profErr.message, 'error')
      onRolesUpdated?.()
    }

    await sendNotification(
      req.user_id,
      ok ? 'Заявка на Актёра одобрена!' : 'Заявка отклонена',
      ok ? 'Вам выдано звание Актёра.' : 'Анкета не прошла проверку модерацией.',
      ok ? 'success' : 'error'
    )
    showToast?.(ok ? 'Принят в актёры!' : 'Отклонено', ok ? 'success' : 'info')
    load()
  }

  const replyTicket = async (t) => {
    const text = (replies[t.id] || '').trim()
    if (!text) return
    const { error } = await supabase.from('support_tickets').update({ reply: text, status: 'answered' }).eq('id', t.id)
    if (error) return showToast?.(error.message, 'error')
    await sendNotification(t.user_id, `Ответ поддержки: ${t.subject}`, text, 'info')
    setReplies(p => ({ ...p, [t.id]: '' }))
    showToast?.('Ответ отправлен!', 'success')
    load()
  }

  const changeRole = async (id, role) => {
    const { data, error } = await supabase
      .from('profiles')
      .update({ role })
      .eq('id', id)
      .select()

    if (error) return showToast?.('Ошибка смены ранга: ' + error.message, 'error')
    if (!data || data.length === 0) {
      return showToast?.('Нет прав на изменение этого профиля (проверьте RLS в Supabase)', 'error')
    }

    setProfiles(p => p.map(x => (x.id === id ? { ...x, role } : x)))
    onRolesUpdated?.()
    await sendNotification(id, 'Изменён ранг профиля', `Администратор назначил вам новый ранг: ${ROLE_LABELS[role] || role}`, 'warning')
    showToast?.(`Ранг изменён на «${ROLE_LABELS[role] || role}»!`, 'success')
  }
  return (
    <section className="max-w-7xl mx-auto px-4 py-10 animate-fade-up">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h1 className="text-xl font-bold text-red-400 uppercase font-mono">
          {user.isAdmin ? 'Админ-панель' : 'Модерация'}
        </h1>
        <button onClick={onBack} className="tac-btn-ghost"><ArrowLeft size={16}/> Назад</button>
      </div>

      {/* 1. Тикеты поддержки */}
      <div className="mb-8">
        <h2 className="text-sm font-mono text-sky-400 mb-3 uppercase flex items-center gap-2">
          <HelpCircle size={16}/> Поддержка ({tickets.length})
        </h2>
        {!tickets.length ? <p className="text-slate-500 text-sm">Нет обращений.</p> : tickets.map(t => (
          <div key={t.id} className="tac-panel p-4 mb-2 border-l-4 border-sky-400 space-y-2">
            <p className="text-white font-bold text-sm">{t.subject} <span className="text-xs font-normal text-slate-400">• {t.sender_name}</span></p>
            <p className="text-xs text-slate-300 bg-black/30 p-2 rounded">{t.message}</p>
            <div className="flex gap-2">
              <input value={replies[t.id] || ''} onChange={e => setReplies(p => ({ ...p, [t.id]: e.target.value }))} placeholder="Ответ..." className="tac-input flex-1 !py-1.5 text-xs" />
              <button onClick={() => replyTicket(t)} className="tac-btn-primary !py-1.5 text-xs"><Send size={13}/> Ответить</button>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Заявки на Актёра */}
      <div className="mb-8">
        <h2 className="text-sm font-mono text-emerald-400 mb-3 uppercase flex items-center gap-2">
          <UserCheck size={16}/> Заявки на Актёра ({reqs.length})
        </h2>
        {!reqs.length ? <p className="text-slate-500 text-sm">Пусто.</p> : reqs.map(r => (
          <div key={r.id} className="tac-panel p-4 mb-2 flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-l-4 border-emerald-500">
            <div>
              <p className="text-white font-bold">{r.profile?.discord_username || 'Оператор'} {r.profile?.roblox_username && <span className="text-xs font-mono text-emerald-400">[{r.profile.roblox_username}]</span>}</p>
              <p className="text-xs text-slate-300">Снаряжение: {r.gear}</p>
              {r.experience && <p className="text-xs text-slate-400">Опыт: {r.experience}</p>}
            </div>
            <div className="flex gap-2">
              <button onClick={() => handleActor(r, true)} className="tac-btn-primary !py-1.5 text-xs"><CheckCircle2 size={14}/> Принять</button>
              <button onClick={() => handleActor(r, false)} className="tac-btn-ghost !py-1.5 text-xs text-red-400"><XCircle size={14}/> Отклонить</button>
            </div>
          </div>
        ))}
      </div>

      {/* 3. Контракты на модерации */}
      <div className="mb-8">
        <h2 className="text-sm font-mono text-amber-tactical mb-3 uppercase">Контракты на модерации ({pendingContracts.length})</h2>
        {!pendingContracts.length ? <p className="text-slate-500 text-sm">Нет заказов.</p> : pendingContracts.map(c => (
          <div key={c.id} className="tac-panel p-4 mb-3 flex flex-col lg:flex-row justify-between gap-4 border-l-4 border-amber-tactical">
            <div className="space-y-2 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-white font-bold">{c.title}</span>
                {c.role && <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-olive/20 text-olive-light uppercase">{c.role}</span>}
                <span className="text-xs text-slate-400">• {c.client}</span>
              </div>
              <p className="bg-black/30 p-2 rounded text-xs text-slate-300 whitespace-pre-line">{c.briefing || c.description}</p>
              <div className="flex flex-wrap gap-4 text-xs font-mono text-slate-400">
                <span>Мест: <b className="text-white">{c.slots?.total ?? c.slots}</b></span>
                <span>Оплата: <b className="text-amber-tactical">{c.payment?.type === 'robux' ? `${c.payment.amount} R$` : (c.payment?.type || 'Бесплатно')}</b></span>
                {c.location && <span>Локация: <b className="text-slate-200">{c.location}</b></span>}
                {c.date && <span>Дата: <b className="text-slate-200">{new Date(c.date).toLocaleString('ru-RU')}</b></span>}
              </div>
            </div>
            <div className="flex lg:flex-col justify-end gap-2 shrink-0">
              <button onClick={() => onApprove(c)} className="tac-btn-primary !py-1.5 text-xs"><CheckCircle2 size={14}/> Одобрить</button>
              <button onClick={() => onReject(c.id)} className="tac-btn-ghost !py-1.5 text-xs text-red-400">Отклонить</button>
            </div>
          </div>
        ))}
      </div>

      {/* 4. Управление рангами */}
      {user.isAdmin && (
        <div className="mb-8 tac-panel p-4">
          <h2 className="text-sm font-mono text-white mb-3 uppercase flex items-center gap-2">
            <Users size={16} className="text-red-400"/> Ранги ({profiles.length})
          </h2>
          {loading ? <p className="text-xs text-slate-500">Загрузка...</p> : (
            <div className="space-y-1.5 max-h-72 overflow-y-auto">
              {profiles.map(p => (
                <div key={p.id} className="flex justify-between items-center bg-white/[0.03] p-2 rounded">
                  <span className="text-sm text-white truncate">{p.discord_username || p.display_name || 'Без имени'}</span>
                  <select
                    value={p.role || 'guest'}
                    disabled={p.id === user.id}
                    onChange={e => changeRole(p.id, e.target.value)}
                    className="bg-ink-900 border border-white/15 rounded px-2 py-1 text-xs font-mono text-slate-200"
                  >
                    {ROLES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. Активные контракты (теперь удаляются из базы через onReject) */}
      <div className="tac-panel p-4">
        <h2 className="text-sm font-mono text-white mb-3 uppercase">Активные контракты ({contracts.length})</h2>
        {!contracts.length ? <p className="text-xs text-slate-500">Активных контрактов нет.</p> : contracts.map(c => (
          <div key={c.id} className="flex justify-between items-center bg-white/5 p-2.5 mb-1.5 rounded text-sm text-white">
            <div className="truncate pr-4">
              <span className="font-medium">{c.title}</span>
              <span className="text-xs text-slate-400 ml-2">({c.client})</span>
            </div>
            <button
              onClick={() => onReject(c.id)}
              title="Удалить контракт"
              className="text-red-400 hover:text-red-300 p-1 rounded hover:bg-red-500/10 transition-colors"
            >
              <Trash2 size={16}/>
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
