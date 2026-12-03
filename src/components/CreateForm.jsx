import { useState } from 'react'
import { Crosshair, CheckCircle2, AlertCircle } from 'lucide-react'
import { ROLE_TYPES, REWARD_TYPES } from '../lib/mock'
import { useAuth } from '../context/AuthContext'
import TacticalMap3D, { BRM5_LOCATIONS } from './TacticalMap3D'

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
    mapPoint: BRM5_LOCATIONS[0],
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
    const clientName = user.discord_username || user.display_name || 'Безымянный оператор'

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
      location: form.location.trim() || form.mapPoint.name, 
      map_point: form.mapPoint,
      requirements: []
    })
    
    setForm({ title: '', description: '', role: 'opfor', slots: 5, paymentType: 'robux', amount: 150, location: '', date: '', mapPoint: BRM5_LOCATIONS[0] })
    setSuccess(true)
    setTimeout(() => setSuccess(false), 3000)
  }

  return (
    <section className="max-w-3xl mx-auto px-4 py-10 animate-fade-up">
      <h2 className="font-mono text-lg font-bold text-white uppercase mb-6">Создать контракт</h2>
      
      {error && (
        <div className="mb-4 flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 p-3 rounded text-sm">
          <AlertCircle size={16}/> {error}
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 p-3 rounded text-sm">
          <CheckCircle2 size={16}/> Контракт успешно создан!
        </div>
      )}

      <form onSubmit={submit} className="tac-panel p-6 space-y-5">
        <div>
          <div className="flex justify-between items-end mb-1.5">
            <label className="tac-label !mb-0">Название операции *</label>
            <span className={`text-[10px] font-mono ${form.title.length > 60 ? 'text-red-400' : 'text-slate-500'}`}>
              {form.title.length} / 60
            </span>
          </div>
          <input 
            type="text" 
            value={form.title} 
            onChange={e => handleChange('title', e.target.value)} 
            placeholder="Например: Штурм комплекса «Blacksite»"
            className="tac-input" 
          />
        </div>

        <div>
          <div className="flex justify-between items-end mb-1.5">
            <label className="tac-label !mb-0">Брифинг / описание *</label>
            <span className={`text-[10px] font-mono ${form.description.length > 500 ? 'text-red-400' : 'text-slate-500'}`}>
              {form.description.length} / 500
            </span>
          </div>
          <textarea 
            rows={5} 
            value={form.description} 
            onChange={e => handleChange('description', e.target.value)} 
            placeholder="Опишите сценарий: какие роли нужны (POD, заложники, пилоты), снаряжение и цель операции."
            className="tac-input resize-none" 
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="tac-label">Тип роли</label>
            <select value={form.role} onChange={e => handleChange('role', e.target.value)} className="tac-input">
              {ROLE_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          <div>
            <label className="tac-label">Количество актеров (1-50)</label>
            <input type="number" min="1" max="50" value={form.slots} onChange={e => handleChange('slots', e.target.value)} className="tac-input" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="tac-label">Тип оплаты</label>
            <select value={form.paymentType} onChange={e => handleChange('paymentType', e.target.value)} className="tac-input">
              {REWARD_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>
          {form.paymentType === 'robux' && (
            <div>
              <label className="tac-label">Сумма R$</label>
              <input type="number" min="1" value={form.amount} onChange={e => handleChange('amount', e.target.value)} className="tac-input" />
            </div>
          )}
        </div>

        <div>
          <label className="tac-label">Точка операции на 3D-карте Ronograd</label>
          <TacticalMap3D value={form.mapPoint} onChange={pt => handleChange('mapPoint', pt)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="tac-label">Уточнение локации / Сервер</label>
            <input type="text" value={form.location} onChange={e => handleChange('location', e.target.value)} placeholder={form.mapPoint.name} className="tac-input" />
          </div>
          <div>
            <label className="tac-label">Дата и время (опционально)</label>
            <input type="datetime-local" value={form.date} onChange={e => handleChange('date', e.target.value)} className="tac-input" />
          </div>
        </div>

        <button type="submit" className="tac-btn-primary w-full !py-3.5 mt-2">
          <Crosshair size={18} /> Опубликовать контракт
        </button>
      </form>
    </section>
  )
}
