import { useState } from 'react'
import { Send, Users, Search, ShieldCheck, Award } from 'lucide-react'
import { Avatar, EmptyState } from './UI'

export default function Actors({ actors = [], onInvite }) {
  const [search, setSearch] = useState('')
  const [onlyVerified, setOnlyVerified] = useState(false)

  const filtered = actors.filter(a => {
    if (onlyVerified && !a.roblox_verified) return false
    if (!search.trim()) return true
    const q = search.toLowerCase()
    const inName = (a.roblox_username || '').toLowerCase().includes(q) || (a.discord_username || '').toLowerCase().includes(q)
    const inTags = (a.tags || []).some(t => t.toLowerCase().includes(q))
    const inBio = (a.bio || '').toLowerCase().includes(q)
    return inName || inTags || inBio
  })

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 pb-4 border-b border-white/[0.07]">
        <div>
          <span className="font-mono text-[10px] text-slate-500 uppercase tracking-[0.2em]">ЛИЧНЫЙ СОСТАВ // БАЗА ОПЕРАТИВНИКОВ</span>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight mt-1">Каталог актёров BRM5</h1>
          <p className="text-xs text-slate-400 mt-1">В строю: <strong className="text-slate-200">{actors.length}</strong> • Показано: {filtered.length}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setOnlyVerified(!onlyVerified)}
            className={`px-3 py-1.5 rounded font-mono text-[11px] uppercase border flex items-center gap-1.5 transition-colors ${
              onlyVerified
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-white/[0.02] border-white/10 text-slate-400 hover:text-slate-200'
            }`}
          >
            <ShieldCheck size={13} /> Roblox Verified
          </button>

          <div className="relative w-56 sm:w-64">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Ник, GPNVG, Multicam..."
              className="tac-input !py-1.5 !pl-8 text-xs"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title={actors.length === 0 ? 'Состав формируется' : 'Никого не найдено'}
          hint={actors.length === 0 ? 'Игроки, прошедшие отбор в актёры, автоматически появятся в этом реестре.' : 'Попробуйте изменить поисковый запрос или отключить фильтр верификации.'}
        />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(a => {
            const displayName = a.roblox_username || a.discord_username || 'Оперативник'
            return (
              <article key={a.id} className="tac-panel tac-panel-interactive p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={displayName} size={42} />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="font-mono text-sm font-bold text-white truncate">{displayName}</h2>
                          {a.roblox_verified && (
                            <span title="Аккаунт Roblox подтверждён" className="text-emerald-400 shrink-0">
                              <ShieldCheck size={14} />
                            </span>
                          )}
                        </div>
                        {a.discord_username && (
                          <p className="font-mono text-[11px] text-slate-500 truncate">@{a.discord_username}</p>
                        )}
                      </div>
                    </div>

                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/10 text-slate-300 shrink-0">
                      {a.hourly_rate > 0 ? `${a.hourly_rate} R$` : 'ДОГОВОРНАЯ'}
                    </span>
                  </div>

                  {a.bio ? (
                    <p className="text-xs text-slate-300/90 leading-relaxed line-clamp-2 mb-3 bg-black/25 p-2.5 rounded border border-white/[0.04]">
                      {a.bio}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 italic mb-3">Специализация не указана</p>
                  )}

                  {Array.isArray(a.tags) && a.tags.length > 0 && (
                    <div className="flex gap-1.5 flex-wrap mb-4">
                      {a.tags.map((t, idx) => (
                        <span key={idx} className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.04] border border-white/[0.08] text-slate-300">
                          {t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-between items-center mt-auto border-t border-white/[0.06] pt-3">
                  <span className="text-[11px] font-mono text-slate-400 flex items-center gap-1.5">
                    <Award size={13} className="text-amber-400" />
                    Операций: <strong className="text-white">{a.completed_orders || 0}</strong>
                  </span>
                  <button onClick={() => onInvite(a)} className="tac-btn-ghost !py-1.5 !px-3 text-[11px]">
                    <Send size={12} /> Пригласить
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
