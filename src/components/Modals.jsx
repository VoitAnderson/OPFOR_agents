import { useState } from 'react'
import { Send, Link2, ShieldCheck, Unlink, Copy, CheckCircle2, ExternalLink } from 'lucide-react'
import { Modal } from './UI'
import { GEAR_PRESETS } from '../lib/mock'
import { useAuth } from '../context/AuthContext'

export function ApplyModal({ contract, open, onClose, onSubmit, user, onRequireAuth }) {
  const [gear, setGear] = useState([])
  const [msg, setMsg] = useState('')
  const toggle = g => setGear(p => p.includes(g) ? p.filter(x => x !== g) : [...p, g])
  
  const submit = e => {
    e.preventDefault()
    if (!user) return onRequireAuth()
    onSubmit({ contract, gear, message: msg })
    setGear([]); setMsg(''); onClose()
  }
  
  if (!contract) return null
  
  return (
    <Modal open={open} onClose={onClose} title="Заявка на роль" subtitle={contract.title} width="max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="tac-label">Ваше снаряжение</label>
          <div className="flex flex-wrap gap-1.5">
            {GEAR_PRESETS.map(g => (
              <button type="button" key={g} onClick={() => toggle(g)} className={`px-2.5 py-1 rounded-sm border font-mono text-[10.5px] uppercase tracking-wider transition-colors ${gear.includes(g) ? 'border-olive-light/60 bg-olive/25 text-olive-light' : 'border-white/10 bg-white/[0.03] text-slate-500 hover:text-slate-300'}`}>{g}</button>
            ))}
          </div>
        </div>
        <div><label className="tac-label">Короткое сообщение заказчику</label><textarea rows={4} value={msg} onChange={e => setMsg(e.target.value)} className="tac-input resize-none" placeholder="Опыт, доступное время, готовность к репетиции..." /></div>
        <div className="flex gap-2 pt-1">
          <button type="button" onClick={onClose} className="tac-btn-ghost flex-1">Отмена</button>
          <button type="submit" className="tac-btn-primary flex-1"><Send size={15} /> Отправить заявку</button>
        </div>
      </form>
    </Modal>
  )
}

export function LinkAccountsModal({ open, onClose }) {
  const { user, demoMode, linkRoblox, unlinkRoblox, loginDemo } = useAuth()
  const [code] = useState(() => `BRM5-${Math.random().toString(36).slice(2, 8).toUpperCase()}`)
  const [robloxName, setRobloxName] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  const startRobloxOAuth = () => {
    // Заглушка, если OAuth не настроен
    if (demoMode) {
      setBusy(true)
    } else {
      alert('Roblox OAuth не настроен в Демо-режиме. Используйте проверку по коду ниже.')
    }
  }

  const verifyByCode = async () => {
    if (!robloxName.trim()) return
    setBusy(true)
    // В демо-режиме просто эмулируем успех
    setTimeout(() => {
      linkRoblox({ roblox_username: robloxName.trim(), roblox_id: 'demo' })
      setBusy(false)
    }, 500)
  }

  return (
    <Modal open={open} onClose={onClose} title="Привязка аккаунтов" subtitle="Верификация Discord и Roblox для доступа к контрактам" width="max-w-xl">
      <div className="space-y-4">
        <div className="tac-panel rounded p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[12.5px] font-bold text-white uppercase tracking-wider">Discord</p>
              <p className="text-[12px] text-slate-500 mt-1">Аватар, никнейм и ID для прямой связи с заказчиком.</p>
            </div>
            {user ? (
              <span className="flex items-center gap-1 font-mono text-[11px] text-emerald-400 shrink-0"><CheckCircle2 size={13} /> @{user.discord_username}</span>
            ) : (
              <button onClick={demoMode ? loginDemo : startRobloxOAuth} className="tac-btn-primary !py-2 !px-3 text-[12px] shrink-0"><Link2 size={14} /> Привязать</button>
            )}
          </div>
        </div>

        <div className="tac-panel rounded p-4">
          <div className="flex items-start justify-between gap-3 mb-3">
            <div>
              <p className="font-mono text-[12.5px] font-bold text-white uppercase tracking-wider">Roblox</p>
              <p className="text-[12px] text-slate-500 mt-1">OAuth 2.0 или верификация секретным кодом в описании профиля.</p>
            </div>
            {user?.roblox_verified ? (
              <span className="flex items-center gap-1 font-mono text-[11px] text-emerald-400 shrink-0"><ShieldCheck size={13} /> {user.roblox_username}</span>
            ) : (
              <button onClick={startRobloxOAuth} className="tac-btn-ghost !py-2 !px-3 text-[12px] shrink-0"><ExternalLink size={13} /> OAuth</button>
            )}
          </div>

          {user?.roblox_verified ? (
            <button onClick={unlinkRoblox} className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500 hover:text-red-400 flex items-center gap-1.5 transition-colors"><Unlink size={12} /> Отвязать аккаунт</button>
          ) : (
            <div className="space-y-3 pt-3 border-t border-white/[0.06]">
              <div>
                <p className="tac-label">1. Вставьте этот код в описание профиля Roblox</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 bg-ink-900 border border-white/10 rounded px-3 py-2 font-mono text-[12px] text-amber-tactical tracking-wider">{code}</code>
                  <button onClick={() => { navigator.clipboard?.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1500) }} className="tac-btn-ghost !py-2 !px-3">
                    {copied ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  </button>
                </div>
              </div>
              <div>
                <p className="tac-label">2. Укажите ваш никнейм в Roblox</p>
                <div className="flex gap-2">
                  <input value={robloxName} onChange={e => setRobloxName(e.target.value)} className="tac-input" placeholder="Viper_Actual" />
                  <button onClick={verifyByCode} disabled={busy || !robloxName.trim()} className="tac-btn-primary !py-2 !px-4 shrink-0 text-[12px]">{busy ? 'Проверка…' : 'Проверить'}</button>
                </div>
              </div>
              {demoMode && <p className="font-mono text-[10.5px] text-slate-600">ДЕМО-РЕЖИМ: верификация проходит мгновенно без реального запроса к Roblox.</p>}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}

export function AuthPromptModal({ open, onClose, onLink }) {
  return (
    <Modal open={open} onClose={onClose} title="Требуется авторизация" width="max-w-sm">
      <p className="text-xs text-slate-400 mb-5 leading-relaxed">Чтобы откликаться на контракты и создавать заказы, войдите через Discord.</p>
      <div className="flex gap-2">
        <button onClick={onClose} className="tac-btn-ghost flex-1">Отмена</button>
        <button onClick={() => { onClose(); onLink() }} className="tac-btn-primary flex-1">Привязать Discord</button>
      </div>
    </Modal>
  )
}