import { useState } from 'react'
import { Send, CheckCircle2, Unlink, Loader2 } from 'lucide-react'
import { Modal } from './UI'
import { GEAR_PRESETS } from '../lib/mock'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

export function ApplyModal({ contract, open, onClose, onSubmit, user, onRequireAuth }) {
  const [gear, setGear] = useState([]); const [msg, setMsg] = useState('')
  if (!contract) return null
  const submit = e => { e.preventDefault(); if (!user) return onRequireAuth(); onSubmit({ contract, gear, message: msg }); setGear([]); setMsg(''); onClose(); }
  
  return (
    <Modal open={open} onClose={onClose} title="Заявка" subtitle={contract.title}>
      <form onSubmit={submit} className="space-y-4">
        <div className="flex flex-wrap gap-1.5">{GEAR_PRESETS.map(g => <button type="button" key={g} onClick={() => setGear(p => p.includes(g) ? p.filter(x => x !== g) : [...p, g])} className={`tac-chip ${gear.includes(g) ? '!border-olive-light !text-olive-light' : ''}`}>{g}</button>)}</div>
        <textarea required rows={3} value={msg} onChange={e => setMsg(e.target.value)} className="tac-input" placeholder="Сообщение..." />
        <div className="flex gap-2"><button type="button" onClick={onClose} className="tac-btn-ghost flex-1">Отмена</button><button type="submit" className="tac-btn-primary flex-1"><Send size={14} /> Отправить</button></div>
      </form>
    </Modal>
  )
}

export function LinkAccountsModal({ open, onClose }) {
  const { user } = useAuth()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleVerifyRoblox = async () => {
    if (!name.trim() || !user) return
    setLoading(true); setError('')

    try {
      // Вызываем функцию Supabase
      const { data, error: funcError } = await supabase.functions.invoke('verify-roblox', {
        body: { username: name }
      })

      if (funcError) throw funcError

      if (data.verified) {
        // Сохраняем данные в профиль пользователя (в Supabase Auth)
        await supabase.auth.updateUser({ 
          data: { 
            roblox_username: data.name, 
            roblox_id: data.id,
            roblox_verified: true 
          } 
        })
        // Перезагружаем, чтобы Navbar и профиль обновились
        window.location.reload()
      } else {
        setError('Игрок с таким ником не найден в Roblox.')
      }
    } catch (err) {
      setError('Ошибка при проверке. Попробуйте позже.')
    } finally {
      setLoading(false)
    }
  }

  const handleUnlink = async () => {
    await supabase.auth.updateUser({ data: { roblox_username: null, roblox_id: null, roblox_verified: false } })
    window.location.reload()
  }

  return (
    <Modal open={open} onClose={onClose} title="Привязка аккаунтов" subtitle="Верификация Roblox для доступа к контрактам">
      <div className="space-y-4">
        
        {/* Discord блок */}
        <div className="tac-panel p-4 flex justify-between items-center">
          <div>
            <p className="font-mono text-[12.5px] font-bold text-white uppercase">Discord</p>
            <p className="text-[11px] text-slate-500 mt-1">Основной аккаунт</p>
          </div>
          {user ? <span className="text-xs text-emerald-400 flex gap-1"><CheckCircle2 size={14}/> {user.discord_username}</span> : <span className="text-xs text-red-400">Войдите</span>}
        </div>
        
        {/* Roblox блок */}
        <div className="tac-panel p-4">
          <div className="flex justify-between items-start mb-3">
            <div>
              <p className="font-mono text-[12.5px] font-bold text-white uppercase">Roblox</p>
              <p className="text-[11px] text-slate-500 mt-1">Проверка через API Roblox</p>
            </div>
            {user?.roblox_verified ? (
               <span className="text-xs text-emerald-400 flex gap-1"><CheckCircle2 size={14}/> {user.roblox_username}</span>
            ) : null}
          </div>

          {user?.roblox_verified ? (
             <button onClick={handleUnlink} className="text-xs text-red-400 flex gap-1.5 mt-2 hover:text-red-300"><Unlink size={14}/> Отвязать аккаунт</button>
          ) : (
            <div>
              <div className="flex gap-2">
                <input 
                  value={name} 
                  onChange={e => setName(e.target.value)} 
                  className="tac-input" 
                  placeholder="Ваш ник в Roblox" 
                />
                <button 
                  onClick={handleVerifyRoblox} 
                  disabled={loading || !name.trim()} 
                  className="tac-btn-primary !py-2 !px-4 text-xs shrink-0"
                >
                  {loading ? <Loader2 className="animate-spin" size={14}/> : 'Проверить'}
                </button>
              </div>
              {error && <p className="text-red-400 text-[10px] mt-2 font-mono">{error}</p>}
            </div>
          )}
        </div>

      </div>
    </Modal>
  )
}

export function AuthPromptModal({ open, onClose, onLink }) {
  return (
    <Modal open={open} onClose={onClose} title="Требуется вход">
      <p className="text-xs text-slate-400 mb-5">Войдите через Discord, чтобы продолжить.</p>
      <div className="flex gap-2"><button onClick={onClose} className="tac-btn-ghost flex-1">Отмена</button><button onClick={() => { onClose(); onLink() }} className="tac-btn-primary flex-1">Войти</button></div>
    </Modal>
  )
}