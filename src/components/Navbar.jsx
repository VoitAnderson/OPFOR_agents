import { useState } from 'react'
import { Crosshair, ChevronDown, LogOut, Link2, ShieldAlert, UserCheck, Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Avatar } from './UI'

const TABS = [
  { id: 'board', label: 'Контракты' },
  { id: 'create', label: 'Создать' },
  { id: 'actors', label: 'Актеры' },
  { id: 'apps', label: 'Мои отклики' },
]

const ROLE_BADGES = {
  actor: { label: 'АКТЁР', style: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30' },
  client: { label: 'ЗАКАЗЧИК', style: 'text-amber-400 bg-amber-500/10 border-amber-500/30' },
  both: { label: 'УНИВЕРСАЛ', style: 'text-sky-400 bg-sky-500/10 border-sky-500/30' },
  moderator: { label: 'МОДЕРАЦИЯ', style: 'text-purple-400 bg-purple-500/10 border-purple-500/30' },
  admin: { label: 'АДМИН', style: 'text-red-400 bg-red-500/10 border-red-500/30' },
}

export default function Navbar({ tab, setTab, onLink }) {
  const { user, loginDiscord, logout, updateRole } = useAuth()
  const [menu, setMenu] = useState(false)

  const badge = user ? (ROLE_BADGES[user.role] || ROLE_BADGES.actor) : null

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-ink-900/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16 gap-4">
        
        <button onClick={() => setTab('board')} className="flex items-center gap-3 shrink-0 group">
          <span className="grid place-items-center w-9 h-9 rounded bg-olive/20 border border-olive-light/40 text-olive-light group-hover:bg-olive/30 transition-colors">
            <Crosshair size={18} strokeWidth={2.2} />
          </span>
          <span className="hidden sm:block text-left">
            <span className="block font-mono text-[13px] font-bold tracking-[0.14em] text-white">BRM5 CASTING</span>
            <span className="block font-mono text-[9px] tracking-[0.24em] text-olive-light/80 mt-1">OPFOR & RP</span>
          </span>
        </button>

        <nav className="hidden lg:flex gap-1">
          {TABS.map(t => (
            <button 
              key={t.id} 
              onClick={() => setTab(t.id)} 
              className={`px-3 py-2 rounded font-mono text-[11.5px] uppercase tracking-wider transition-colors ${tab === t.id ? 'text-olive-light bg-olive/10' : 'text-slate-400 hover:text-white'}`}
            >
              {t.label}
            </button>
          ))}
          {user?.isMod && (
            <button 
              onClick={() => setTab('admin')} 
              className={`px-3 py-2 rounded font-mono text-[11.5px] uppercase tracking-wider transition-colors flex items-center gap-1.5 ${tab === 'admin' ? 'text-red-400 bg-red-500/10' : 'text-red-400/70 hover:text-red-400'}`}
            >
              <ShieldAlert size={14} /> {user.isAdmin ? 'Админка' : 'Модерация'}
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 border border-white/10 rounded px-2.5 py-1.5 hover:border-olive-light/40 transition-colors">
                <Avatar name={user.discord_username} size={24} />
                <span className="hidden sm:block text-xs text-slate-200 max-w-[100px] truncate">{user.discord_username}</span>
                <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${badge.style}`}>
                  {badge.label}
                </span>
                <ChevronDown size={12} className="text-slate-500" />
              </button>
              
              {menu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 mt-2 w-60 z-20 tac-panel clip-corner p-2">
                    <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                      <div className="flex items-center justify-between">
                        <p className="font-mono text-[10px] text-slate-500 uppercase">Оператор</p>
                        <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${badge.style}`}>{badge.label}</span>
                      </div>
                      <p className="text-sm text-white truncate mt-0.5">{user.discord_username}</p>
                    </div>

                    {/* Переключение ранга для обычных игроков */}
                    {!user.isMod && (
                      <div className="px-2 py-1.5 border-b border-white/[0.06] mb-1">
                        <p className="font-mono text-[9px] text-slate-500 uppercase px-1 mb-1">Режим профиля</p>
                        <div className="grid grid-cols-2 gap-1">
                          <button 
                            onClick={() => updateRole('actor')} 
                            className={`px-2 py-1.5 rounded text-[11px] flex items-center justify-center gap-1 border transition-colors ${user.role === 'actor' ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'border-white/5 text-slate-400 hover:bg-white/5'}`}
                          >
                            <UserCheck size={12} /> Актёр
                          </button>
                          <button 
                            onClick={() => updateRole('client')} 
                            className={`px-2 py-1.5 rounded text-[11px] flex items-center justify-center gap-1 border transition-colors ${user.role === 'client' ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'border-white/5 text-slate-400 hover:bg-white/5'}`}
                          >
                            <Briefcase size={12} /> Заказчик
                          </button>
                        </div>
                      </div>
                    )}

                    {user.isMod && (
                      <button onClick={() => { setMenu(false); setTab('admin') }} className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-white/5 rounded flex gap-2 items-center mb-1">
                        <ShieldAlert size={14}/> {user.isAdmin ? 'Админ-панель' : 'Панель модерации'}
                      </button>
                    )}
                    <button onClick={() => { setMenu(false); onLink() }} className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-white/5 rounded flex gap-2 items-center"><Link2 size={14}/> Привязать аккаунты</button>
                    <button onClick={() => { setMenu(false); logout() }} className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-white/5 rounded flex gap-2 items-center"><LogOut size={14}/> Выйти</button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button onClick={loginDiscord} className="tac-btn-primary !py-2 !px-4 text-xs">Войти через Discord</button>
          )}
        </div>
      </div>
    </header>
  )
}

