import { useState } from 'react'
import { Crosshair, ChevronDown, LogOut, Link2, ShieldAlert, UserPlus, Menu, X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import NotificationsBell from './NotificationsBell'

const TABS = [
  { id: 'board', label: 'Контракты' },
  { id: 'create', label: 'Создать' },
  { id: 'client_orders', label: 'Мои заказы' },
  { id: 'actors', label: 'Состав' },
  { id: 'apps', label: 'Отклики' },
  { id: 'chat', label: 'Эфир' },
  { id: 'support', label: 'FAQ' },
]

const ROLE_META = {
  guest: { label: 'ГОСТЬ', cls: 'text-slate-400 border-white/10 bg-white/5' },
  actor: { label: 'АКТЁР', cls: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
  client: { label: 'ЗАКАЗЧИК', cls: 'text-amber-400 border-amber-500/30 bg-amber-500/10' },
  both: { label: 'АКТЁР / ЗАКАЗЧИК', cls: 'text-sky-400 border-sky-500/30 bg-sky-500/10' },
  moderator: { label: 'МОДЕРАТОР', cls: 'text-purple-400 border-purple-500/30 bg-purple-500/10' },
  admin: { label: 'АДМИН', cls: 'text-red-400 border-red-500/30 bg-red-500/10' },
}

export default function Navbar({ tab, setTab, onLink, onApplyActor }) {
  const { user, loginDiscord, logout } = useAuth()
  const [menuOpen, setMenuOpen] = useState(false)
  const [mobileNav, setMobileNav] = useState(false)

  const role = user ? (ROLE_META[user.role] || ROLE_META.guest) : null
  const canApplyActor = user && (user.role === 'guest' || user.role === 'client')

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#080908]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        
        {/* Логотип */}
        <div className="flex items-center gap-3">
          <button onClick={() => setMobileNav(!mobileNav)} className="lg:hidden text-slate-400 hover:text-white">
            {mobileNav ? <X size={18} /> : <Menu size={18} />}
          </button>
          <button onClick={() => setTab('board')} className="flex items-center gap-2.5 text-left group">
            <div className="w-8 h-8 rounded bg-olive/15 border border-olive-light/30 grid place-items-center text-olive-light group-hover:border-olive-light/60 transition-colors">
              <Crosshair size={16} />
            </div>
            <div>
              <span className="block font-mono text-xs font-bold tracking-[0.16em] text-white leading-none">BRM5 CASTING</span>
              <span className="block font-mono text-[9px] tracking-[0.2em] text-slate-500 mt-1 leading-none">RU OPFOR NETWORK</span>
            </div>
          </button>
        </div>

        {/* Навигация */}
        <nav className="hidden lg:flex items-center gap-1">
          {TABS.map(t => {
            const active = tab === t.id
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-3 py-1.5 rounded font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  active
                    ? 'text-white bg-white/[0.07] border border-white/10'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {t.label}
              </button>
            )
          })}
          {user?.isMod && (
            <button
              onClick={() => setTab('admin')}
              className={`ml-1 px-3 py-1.5 rounded font-mono text-[11px] uppercase tracking-wider flex items-center gap-1.5 border transition-colors ${
                tab === 'admin'
                  ? 'text-red-300 bg-red-500/15 border-red-500/30'
                  : 'text-red-400/80 border-transparent hover:text-red-300'
              }`}
            >
              <ShieldAlert size={13} /> Штаб
            </button>
          )}
        </nav>

        {/* Правая панель: Колокольчик + Профиль */}
        <div className="flex items-center gap-2.5">
          {user && <NotificationsBell />}

          {user ? (
            <div className="relative">
              <button
                onClick={() => setMenuOpen(!menuOpen)}
                className="flex items-center gap-2.5 h-9 px-2.5 rounded border border-white/10 bg-white/[0.02] hover:border-white/20 transition-colors"
              >
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="w-5 h-5 rounded-sm object-cover" />
                ) : (
                  <span className="w-5 h-5 rounded-sm bg-olive/30 text-olive-light font-mono text-[10px] grid place-items-center font-bold">
                    {user.discord_username?.[0]?.toUpperCase() || 'O'}
                  </span>
                )}
                <span className="hidden sm:block text-xs font-medium text-slate-200 max-w-[110px] truncate">
                  {user.discord_username}
                </span>
                <span className={`font-mono text-[9px] px-1.5 py-0.5 rounded border ${role.cls}`}>
                  {role.label}
                </span>
                <ChevronDown size={13} className="text-slate-500" />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-20 tac-panel p-1.5 shadow-2xl">
                    <div className="px-3 py-2 border-b border-white/[0.06] mb-1">
                      <p className="font-mono text-[9px] text-slate-500 uppercase">Оперативник</p>
                      <p className="text-xs font-semibold text-white truncate mt-0.5">{user.discord_username}</p>
                      {user.roblox_username && (
                        <p className="font-mono text-[10px] text-emerald-400 mt-0.5">RBX: {user.roblox_username}</p>
                      )}
                    </div>

                    {canApplyActor && (
                      <button
                        onClick={() => { setMenuOpen(false); onApplyActor() }}
                        className="w-full text-left px-3 py-2 text-xs text-emerald-400 hover:bg-emerald-500/10 rounded flex items-center gap-2 transition-colors"
                      >
                        <UserPlus size={14} /> Заявка в состав актёров
                      </button>
                    )}

                    {user.isMod && (
                      <button
                        onClick={() => { setMenuOpen(false); setTab('admin') }}
                        className="w-full text-left px-3 py-2 text-xs text-red-400 hover:bg-red-500/10 rounded flex items-center gap-2 transition-colors"
                      >
                        <ShieldAlert size={14} /> Терминал управления
                      </button>
                    )}

                    <button
                      onClick={() => { setMenuOpen(false); onLink() }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-300 hover:bg-white/5 rounded flex items-center gap-2 transition-colors"
                    >
                      <Link2 size={14} /> Привязать Roblox
                    </button>

                    <div className="my-1 border-t border-white/[0.06]" />

                    <button
                      onClick={() => { setMenuOpen(false); logout() }}
                      className="w-full text-left px-3 py-2 text-xs text-slate-400 hover:text-red-400 hover:bg-white/5 rounded flex items-center gap-2 transition-colors"
                    >
                      <LogOut size={14} /> Выйти из системы
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button onClick={loginDiscord} className="tac-btn-primary !py-1.5 !px-3.5 text-[11px]">
              Войти через Discord
            </button>
          )}
        </div>
      </div>

      {/* Мобильное меню */}
      {mobileNav && (
        <div className="lg:hidden border-t border-white/10 bg-[#080908] px-4 py-3 flex flex-wrap gap-1.5">
          {TABS.map(t => (
            <button
              key={t.id}
              onClick={() => { setTab(t.id); setMobileNav(false) }}
              className={`px-3 py-1.5 rounded font-mono text-[11px] uppercase ${
                tab === t.id ? 'bg-olive/20 text-olive-light border border-olive-light/30' : 'text-slate-400 bg-white/[0.03]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}
    </header>
  )
}
