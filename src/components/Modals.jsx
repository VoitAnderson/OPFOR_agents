import { useState } from 'react'
import { X, CheckCircle2, ShieldAlert, UserPlus, Send, Loader2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'

// 1. Модалка отклика на контракт
export function ApplyModal({ contract, onClose, onSubmit }) {
  const [gear, setGear] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    const gearList = gear.split(',').map(s => s.trim()).filter(Boolean)
    onSubmit({ contract, gear: gearList, message: message.trim() })
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4">
      <div className="tac-panel clip-corner w-full max-w-md p-6 relative animate-fade-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={18} />
        </button>
        <p className="font-mono text-[10px] text-olive-light uppercase tracking-widest mb-1">Отклик на операцию</p>
        <h2 className="text-lg font-bold text-white mb-4">{contract.title}</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Ваше снаряжение (через запятую)</label>
            <input
              type="text"
              required
              placeholder="Multicam, GPNVG-18, M4A1, радио..."
              value={gear}
              onChange={(e) => setGear(e.target.value)}
              className="tac-input w-full"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Сопроводительное сообщение</label>
            <textarea
              rows={3}
              placeholder="Опыт, часовой пояс, готовность к брифингу..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="tac-input w-full"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="tac-btn-ghost text-xs">Отмена</button>
            <button type="submit" className="tac-btn-primary text-xs flex items-center gap-1.5">
              <Send size={14} /> Отправить отклик
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// 2. Модалка привязки Roblox аккаунта
export function LinkAccountsModal({ onClose, showToast }) {
  const { user } = useAuth()
  const [robloxName, setRobloxName] = useState(user?.roblox_username || '')
  const [loading, setLoading] = useState(false)

  const handleVerify = async (e) => {
    e.preventDefault()
    if (!robloxName.trim() || !supabase || !user) return
    setLoading(true)

    try {
      const { data, error } = await supabase.functions.invoke('verify-roblox', {
        body: { username: robloxName.trim() }
      })

      if (error || !data?.verified) {
        showToast?.(data?.error || 'Игрок не найден в Roblox', 'error')
        setLoading(false)
        return
      }

      const { error: dbErr } = await supabase
        .from('profiles')
        .update({
          roblox_id: String(data.id),
          roblox_username: data.name,
          roblox_verified: true,
        })
        .eq('id', user.id)

      if (dbErr) {
        showToast?.('Ошибка сохранения в базу: ' + dbErr.message, 'error')
      } else {
        showToast?.(`Аккаунт Roblox (${data.name}) успешно привязан! Обновите страницу.`, 'success')
        onClose()
      }
    } catch (err) {
      showToast?.('Ошибка соединения с сервером проверки', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4">
      <div className="tac-panel clip-corner w-full max-w-md p-6 relative animate-fade-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={18} />
        </button>
        <h2 className="font-mono text-sm uppercase tracking-wider text-white mb-1">Привязка аккаунтов</h2>
        <p className="text-xs text-slate-400 mb-4">Укажите ваш точный никнейм в Roblox для верификации профиля.</p>

        <div className="bg-white/[0.03] border border-white/10 rounded p-3 mb-4 flex items-center justify-between">
          <div>
            <p className="font-mono text-[10px] text-slate-500 uppercase">Discord</p>
            <p className="text-xs text-white font-medium">{user?.discord_username}</p>
          </div>
          <span className="text-emerald-400 text-xs font-mono flex items-center gap-1">
            <CheckCircle2 size={14} /> Подключен
          </span>
        </div>

        <form onSubmit={handleVerify} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Никнейм Roblox (Username)</label>
            <input
              type="text"
              required
              placeholder="Введите никнейм..."
              value={robloxName}
              onChange={(e) => setRobloxName(e.target.value)}
              className="tac-input w-full"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="tac-btn-ghost text-xs">Закрыть</button>
            <button type="submit" disabled={loading} className="tac-btn-primary text-xs flex items-center gap-1.5">
              {loading ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
              {loading ? 'Проверка...' : 'Привязать Roblox'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

// 3. Модалка требования авторизации
export function AuthPromptModal({ onClose }) {
  const { loginDiscord } = useAuth()

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4">
      <div className="tac-panel clip-corner w-full max-w-sm p-6 text-center relative animate-fade-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={18} />
        </button>
        <ShieldAlert size={36} className="mx-auto text-amber-tactical mb-3" />
        <h2 className="text-base font-bold text-white uppercase font-mono mb-2">Требуется авторизация</h2>
        <p className="text-xs text-slate-400 mb-5">Войдите через Discord, чтобы создавать контракты, откликаться на заказы и подавать заявки.</p>
        <div className="flex flex-col gap-2">
          <button onClick={loginDiscord} className="tac-btn-primary w-full justify-center text-xs">Войти через Discord</button>
          <button onClick={onClose} className="tac-btn-ghost w-full justify-center text-xs">Отмена</button>
        </div>
      </div>
    </div>
  )
}

// 4. Модалка заявки на звание Актёра
export function ActorApplyModal({ onClose, showToast }) {
  const { submitActorRequest } = useAuth()
  const [gear, setGear] = useState('')
  const [experience, setExperience] = useState('')
  const [sending, setSending] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!gear.trim()) return
    setSending(true)
    const { error } = await submitActorRequest({ gear: gear.trim(), experience: experience.trim() })
    setSending(false)

    if (error) {
      showToast?.(error, 'error')
    } else {
      showToast?.('Заявка на звание Актёра отправлена на проверку!', 'success')
      onClose()
    }
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-sm p-4">
      <div className="tac-panel clip-corner w-full max-w-md p-6 relative animate-fade-up">
        <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-white">
          <X size={18} />
        </button>
        <div className="flex items-center gap-2 text-emerald-400 mb-1">
          <UserPlus size={16} />
          <h2 className="font-mono text-sm uppercase tracking-wider">Заявка в состав актёров</h2>
        </div>
        <p className="text-xs text-slate-400 mb-4">Укажите ваше снаряжение в BRM5 и опыт участия в РП/OPFOR.</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Снаряжение и униформа *</label>
            <input
              type="text"
              required
              placeholder="Multicam, GPNVG-18, M4A1, техника..."
              value={gear}
              onChange={(e) => setGear(e.target.value)}
              className="tac-input w-full"
            />
          </div>

          <div>
            <label className="block font-mono text-[10px] uppercase text-slate-400 mb-1">Опыт и специализация</label>
            <textarea
              rows={3}
              placeholder="Участие в милсим-ивентах, съёмках синематиков..."
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              className="tac-input w-full"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="tac-btn-ghost text-xs">Отмена</button>
            <button type="submit" disabled={sending} className="tac-btn-primary text-xs">
              {sending ? 'Отправка...' : 'Отправить заявку'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
