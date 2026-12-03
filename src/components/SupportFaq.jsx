import { useState, useEffect } from 'react'
import { HelpCircle, ChevronDown, Send, CheckCircle2, Clock, MessageSquare } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

const FAQ_LIST = [
  {
    q: 'Как стать Актёром и попасть в каталог?',
    a: 'Нажмите на свой профиль в правом верхнем углу → выберите «Подать заявку на Актёра», укажите доступное снаряжение в BRM5 и ваш опыт. После проверки модерацией вам выдадут звание Актёра.'
  },
  {
    q: 'Как получить звание Заказчика?',
    a: 'Звание Заказчика выдаётся автоматически, как только вы создадите 4 или более контрактов. Если вы уже являетесь Актёром, ваш ранг обновится до «Актёр + Заказчик».'
  },
  {
    q: 'Как привязать аккаунт Roblox?',
    a: 'Откройте меню профиля → «Привязать аккаунты», введите свой точный никнейм в Roblox и нажмите «Привязать». Система проверит существование аккаунта и прикрепит его к вашей карточке.'
  },
  {
    q: 'Как происходит набор актёров на созданный заказ?',
    a: 'После одобрения контракта модератором он появляется на главной доске. Все отклики актёров приходят во вкладку «Мои заказы», где вы можете изучить их снаряжение и принять в отряд.'
  },
  {
    q: 'Куда приходят оповещения об одобрении заявок и откликов?',
    a: 'Все важные события (одобрение контракта, принятие в актёры, ответ заказчика или ответ поддержки) мгновенно приходят в колокольчик рядом с вашим профилем.'
  }
]

export default function SupportFaq({ showToast }) {
  const { user, loginDiscord } = useAuth()
  const [openIdx, setOpenIdx] = useState(0)
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [myTickets, setMyTickets] = useState([])

  const loadMyTickets = async () => {
    if (!user || !supabase) return
    const { data } = await supabase
      .from('support_tickets')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setMyTickets(data || [])
  }

  useEffect(() => {
    loadMyTickets()
  }, [user])

  const submitTicket = async (e) => {
    e.preventDefault()
    if (!user || !supabase || !subject.trim() || !message.trim()) return
    setSending(true)

    const { error } = await supabase.from('support_tickets').insert({
      user_id: user.id,
      sender_name: user.discord_username,
      subject: subject.trim(),
      message: message.trim(),
    })

    setSending(false)
    if (error) return showToast?.(error.message, 'error')

    setSubject('')
    setMessage('')
    showToast?.('Обращение отправлено в поддержку!', 'success')
    loadMyTickets()
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-10 animate-fade-up">
      <div className="mb-8 border-b border-white/10 pb-4">
        <h1 className="text-xl font-bold text-white uppercase font-mono tracking-wider flex items-center gap-2">
          <HelpCircle size={20} className="text-olive-light" /> База знаний (FAQ) и Поддержка
        </h1>
        <p className="text-xs text-slate-400 mt-1">Ответы на частые вопросы и прямая связь с администрацией BRM5 Casting</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Левая колонка: Частые вопросы */}
        <div>
          <h2 className="font-mono text-xs uppercase tracking-widest text-olive-light mb-4">Частые вопросы</h2>
          <div className="space-y-2.5">
            {FAQ_LIST.map((item, idx) => {
              const isOpen = openIdx === idx
              return (
                <div key={idx} className="tac-panel overflow-hidden">
                  <button
                    onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                    className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-white/[0.02] transition-colors"
                  >
                    <span className="text-sm font-medium text-white">{item.q}</span>
                    <ChevronDown size={16} className={`text-slate-400 shrink-0 transition-transform ${isOpen ? 'rotate-180 text-olive-light' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 text-xs text-slate-300 leading-relaxed border-t border-white/[0.05] pt-3">
                      {item.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>

        {/* Правая колонка: Форма обращения и мои тикеты */}
        <div className="space-y-6">
          <div className="tac-panel p-5">
            <h2 className="font-mono text-xs uppercase tracking-widest text-amber-tactical mb-3 flex items-center gap-2">
              <MessageSquare size={15} /> Написать в поддержку
            </h2>

            {user ? (
              <form onSubmit={submitTicket} className="space-y-4">
                <div>
                  <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Тема обращения *</label>
                  <input
                    type="text"
                    required
                    maxLength={80}
                    placeholder="Например: Проблема с контрактом или жалоба на игрока"
                    value={subject}
                    onChange={e => setSubject(e.target.value)}
                    className="tac-input w-full"
                  />
                </div>
                <div>
                  <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Подробное описание *</label>
                  <textarea
                    rows={4}
                    required
                    maxLength={600}
                    placeholder="Опишите вашу ситуацию..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    className="tac-input w-full resize-none"
                  />
                </div>
                <button type="submit" disabled={sending} className="tac-btn-primary w-full justify-center text-xs">
                  <Send size={14} /> {sending ? 'Отправка...' : 'Отправить обращение'}
                </button>
              </form>
            ) : (
              <div className="text-center py-6">
                <p className="text-xs text-slate-400 mb-4">Авторизуйтесь через Discord, чтобы создать обращение и отслеживать ответ.</p>
                <button onClick={loginDiscord} className="tac-btn-primary text-xs">Войти через Discord</button>
              </div>
            )}
          </div>

          {/* Мои обращения */}
          {user && myTickets.length > 0 && (
            <div className="tac-panel p-5">
              <h3 className="font-mono text-xs uppercase tracking-widest text-white mb-3">Мои обращения ({myTickets.length})</h3>
              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {myTickets.map(t => (
                  <div key={t.id} className="bg-white/[0.03] border border-white/[0.07] p-3 rounded space-y-2">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs font-bold text-white">{t.subject}</span>
                      {t.status === 'answered' ? (
                        <span className="font-mono text-[10px] text-emerald-400 flex items-center gap-1"><CheckCircle2 size={11} /> Отвечено</span>
                      ) : (
                        <span className="font-mono text-[10px] text-amber-400 flex items-center gap-1"><Clock size={11} /> В работе</span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">{t.message}</p>
                    {t.reply && (
                      <div className="bg-emerald-500/10 border-l-2 border-emerald-500 p-2.5 rounded text-xs text-emerald-200">
                        <span className="font-mono text-[10px] uppercase text-emerald-400 block mb-0.5">Ответ администрации:</span>
                        {t.reply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
