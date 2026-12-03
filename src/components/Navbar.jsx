import { useState } from 'react'
import { Crosshair, ChevronDown, LogOut, Link2, ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { Avatar } from './UI'

const TABS = [
  { id: 'board', label: 'Контракты' },
  { id: 'create', label: 'Создать' },
  { id: 'actors', label: 'Актеры' },
  { id: 'apps', label: 'Мои отклики' },
]

export default function Navbar({ tab, setTab, onLink }) {
  const { user, loginDiscord, logout } = useAuth()
  const [menu, setMenu] = useState(false)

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
          {user?.isAdmin && (
            <button 
              onClick={() => setTab('admin')} 
              className={`px-3 py-2 rounded font-mono text-[11.5px] uppercase tracking-wider transition-colors flex items-center gap-1.5 ${tab === 'admin' ? 'text-red-400 bg-red-500/10' : 'text-red-400/60 hover:text-red-400'}`}
            >
              <ShieldAlert size={14} /> Админка
            </button>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <div className="relative">
              <button onClick={() => setMenu(!menu)} className="flex items-center gap-2 border border-white/10 rounded px-2 py-1 hover:border-olive-light/40 transition-colors">
                <Avatar name={user.discord_username} size={24} />
                <span className="hidden sm:block text-xs text-slate-300 max-w-[100px] truncate">{user.discord_username}</span>
                <ChevronDown size={12} className="text-slate-500" />
              </button>
              
              {menu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-20 tac-panel clip-corner p-2">
                    <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                      <p className="font-mono text-[10px] text-slate-500 uppercase">Оператор</p>
                      <p className="text-sm text-white truncate">{user.discord_username}</p>
                    </div>
                    {/* Кнопка админки для мобильных устройств */}
                    {user.isAdmin && (
                      <button onClick={() => { setMenu(false); setTab('admin') }} className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-white/5 rounded flex gap-2 items-center mb-1"><ShieldAlert size={14}/> Админ-панель</button>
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