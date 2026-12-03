import { useState } from 'react'
import { Crosshair, CheckCircle2, AlertCircle } from 'lucide-react'
import { ROLE_TYPES, REWARD_TYPES } from '../lib/mock'
import { useAuth } from '../context/AuthContext'

export default function CreateForm({ onCreate, onRequireAuth }) {
  const { user } = useAuth()
  const [form, setForm] = useState({
    title: '',
    description: '',
    role: 'opfor',
    slots: 5,
    paymentType: 'robux',
    amount: 150,
    location: '',
    date: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleChange = (field, value) => {
    setForm({ ...form, [field]: value })
    setError('')
  }

  const submit = (e) => {
    e.preventDefault()
    if (!user) return onRequireAuth()

    if (form.title.trim().length < 5) return setError('Название должно быть не короче 5 символов')
    if (form.title.length > 60) return setError('Название не должно превышать 60 символов')
    if (form.description.trim().length < 20) return setError('Описание должно быть не короче 20 символов')
    if (form.description.length > 500) return setError('Описание не должно превышать 500 символов')
    if (Number(form.slots) < 1 || Number(form.slots) > 50) return setError('Количество мест должно быть от 1 до 50')
    if (form.paymentType === 'robux' && Number(form.amount) < 1) return setError('Укажите сумму в R$ больше 0')

    setError('')
    const clientName = user.discord_username || user.display_name || 'Оператор'

    onCreate({
      title: form.title,
      description: form.description,
      briefing: form.description,
      client: clientName,
      clientVerified: user.roblox_verified,
      role: form.role,
      payment: { type: form.paymentType, amount: form.paymentType === 'robux' ? Number(form.amount) : 0 },
      slots: { filled: 0, total: Number(form.slots) },
      tags: ['Новый'],
      date: form.date || new Date().toISOString(),
      location: form.location.trim() || 'Приватный сервер BRM5',
      requirements: [],
    })

    setForm({ title: '', description: '', role: 'opfor', slots: 5, paymentType: 'robux', amount: 150, location: '', date: '' })
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6 pb-4 border-b border-white/[0.07]">
        <span className="font-mono text-[10px] text-slate-500 uppercase tracking-[0.2em]">БРИФИНГ // НОВЫЙ ЗАКАЗ</span>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">Разместить контракт</h1>
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded text-xs">
          <AlertCircle size={15} className="shrink-0" /> {error}
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded text-xs">
          <CheckCircle2 size={15} className="shrink-0" /> Контракт отправлен на проверку модерации.
        </div>
      )}

      <form onSubmit={submit} className="tac-panel p-6 space-y-5">
        <div>
          <div className="flex justify-between items-end mb-1.5">
            <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Название операции *</label>
            <span className={`text-[10px] font-mono ${form.title.length > 60 ? 'text-red-400' : 'text-slate-500'}`}>
              {form.title.length} / 60
            </span>
          </div>
          <input
            type="text"
            value={form.title}
            onChange={e => handleChange('title', e.target.value)}
            placeholder="Например: Штурм комплекса «Blacksite» (нужен отряд POD)"
            className="tac-input"
          />
        </div>

        <div>
          <div className="flex justify-between items-end mb-1.5">
            <label className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Брифинг и задачи *</label>
            <span className={`text-[10px] font-mono ${form.description.length > 500 ? 'text-red-400' : 'text-slate-500'}`}>
              {form.description.length} / 500
            </span>
          </div>
          <textarea
            rows={5}
            value={form.description}
            onChange={e => handleChange('description', e.target.value)}
            placeholder="Опишите сценарий: какие роли нужны (OPFOR/POD, заложники, пилоты), требования к снаряжению и правила боя."
            className="tac-input resize-none"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Тип роли</label>
            <select value={form.role} onChange={e => handleChange('role', e.target.value)} className="tac-input">
              {ROLE_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Количество актёров (1–50)</label>
            <input type="number" min="1" max="50" value={form.slots} onChange={e => handleChange('slots', e.target.value)} className="tac-input" />
          </div>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Вознаграждение</label>
            <select value={form.paymentType} onChange={e => handleChange('paymentType', e.target.value)} className="tac-input">
              {REWARD_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          {form.paymentType === 'robux' && (
            <div>
              <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Сумма (R$)</label>
              <input type="number" min="1" value={form.amount} onChange={e => handleChange('amount', e.target.value)} className="tac-input" />
            </div>
          )}
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Локация / Регион сервера</label>
            <input type="text" value={form.location} onChange={e => handleChange('location', e.target.value)} placeholder="Blacksite / Sochraina (EU)" className="tac-input" />
          </div>
          <div>
            <label className="block font-mono text-[10px] uppercase tracking-wider text-slate-400 mb-1.5">Дата и время (опционально)</label>
            <input type="datetime-local" value={form.date} onChange={e => handleChange('date', e.target.value)} className="tac-input" />
          </div>
        </div>

        <button type="submit" className="tac-btn-primary w-full !py-3 text-xs">
          <Crosshair size={16} /> Опубликовать контракт
        </button>
      </form>
    </section>
  )
}
