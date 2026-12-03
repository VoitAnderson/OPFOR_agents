import { useState } from 'react'
import { Crosshair, Plus, Search, CheckCircle2, MapPin, Calendar, Users, ShieldCheck, ArrowUpRight } from 'lucide-react'

const ROLE_TABS = [
  { id: 'all', label: 'Все заказы' },
  { id: 'opfor', label: 'OPFOR / POD' },
  { id: 'civ', label: 'Заложники / VIP' },
  { id: 'pilot', label: 'Пилоты / Техника' },
  { id: 'rp', label: 'Милсим / Съёмки' },
]

const ROLE_LABELS = {
  opfor: 'OPFOR / POD',
  civ: 'ЗАЛОЖНИК / VIP',
  pilot: 'ПИЛОТ / ТЕХНИКА',
  rp: 'МИЛСИМ / RP',
}

export default function Board({ contracts = [], myApps = [], actors = [], onApply, onCreate }) {
  const [roleFilter, setRoleFilter] = useState('all')
  const [payFilter, setPayFilter] = useState('all')
  const [search, setSearch] = useState('')

  const freeSlots = contracts.reduce((acc, c) => {
    const total = c.slots?.total ?? c.spots_total ?? 0
    const filled = c.slots?.filled ?? c.spots_filled ?? 0
    return acc + Math.max(0, total - filled)
  }, 0)

  const filtered = contracts.filter(c => {
    if (roleFilter !== 'all' && c.role !== roleFilter) return false
    if (payFilter !== 'all' && c.payment?.type !== payFilter) return false
    if (search && !c.title.toLowerCase().includes(search.toLowerCase()) && !(c.briefing || '').toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      
      {/* Верхний блок с фоновым артом /logo.png */}
      <div className="tac-panel relative overflow-hidden p-6 sm:p-9 mb-8 border-l-2 border-olive-light">
        <div
          className="absolute inset-y-0 right-0 w-full sm:w-2/3 pointer-events-none bg-no-repeat bg-right bg-cover opacity-25"
          style={{ backgroundImage: "url('/logo.png')" }}
        />
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#0e100f] via-[#0e100f]/90 to-[#0e100f]/30" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 font-mono text-[10px] text-slate-400 uppercase tracking-[0.2em] mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              <span>BLACKHAWK RESCUE MISSION 5 // RU CASTING</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-bold text-white tracking-tight leading-tight">
              Найди актёров <span className="text-olive-light">OPFOR</span> и <span className="text-red-400">POD</span> для своего сервера BRM5
            </h1>
            <p className="text-slate-300 text-xs sm:text-sm mt-3 leading-relaxed">
              Собирай отыгрывающих противников, заложников и пилотов на тренировки фракций, милсим-рейды и съёмки роликов — без долгого поиска в чатах.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button onClick={onCreate} className="tac-btn-primary !py-2.5 !px-5 text-xs">
              <Plus size={15} /> Разместить контракт
            </button>
            <div className="grid grid-cols-3 gap-2 pt-1">
              <div className="bg-black/50 backdrop-blur-sm border border-white/[0.08] rounded px-3 py-2 text-center">
                <span className="block font-mono text-sm font-bold text-white leading-none">{actors.length}</span>
                <span className="block font-mono text-[9px] text-slate-400 uppercase mt-1">Актёров</span>
              </div>
              <div className="bg-black/50 backdrop-blur-sm border border-white/[0.08] rounded px-3 py-2 text-center">
                <span className="block font-mono text-sm font-bold text-white leading-none">{contracts.length}</span>
                <span className="block font-mono text-[9px] text-slate-400 uppercase mt-1">Заказов</span>
              </div>
              <div className="bg-black/50 backdrop-blur-sm border border-white/[0.08] rounded px-3 py-2 text-center">
                <span className="block font-mono text-sm font-bold text-emerald-400 leading-none">{freeSlots}</span>
                <span className="block font-mono text-[9px] text-slate-400 uppercase mt-1">Слотов</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Панель фильтрации */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap gap-1.5">
          {ROLE_TABS.map(t => (
            <button
              key={t.id}
              onClick={() => setRoleFilter(t.id)}
              className={`px-3 py-1.5 rounded font-mono text-[11px] uppercase tracking-wider border transition-colors ${
                roleFilter === t.id
                  ? 'bg-olive/20 border-olive-light/50 text-white'
                  : 'bg-white/[0.02] border-white/[0.07] text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={payFilter}
            onChange={e => setPayFilter(e.target.value)}
            className="tac-input !w-auto !py-1.5 text-xs font-mono text-slate-300"
          >
            <option value="all">Любая оплата</option>
            <option value="robux">Robux (R$)</option>
            <option value="free">Без оплаты / RP</option>
          </select>

          <div className="relative w-48 sm:w-60">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Поиск операции..."
              className="tac-input !py-1.5 !pl-8 text-xs"
            />
          </div>
        </div>
      </div>

      {/* Сетка контрактов */}
      {filtered.length === 0 ? (
        <div className="tac-panel p-14 text-center">
          <Crosshair size={28} className="mx-auto text-slate-600 mb-3" />
          <p className="font-mono text-xs uppercase tracking-wider text-slate-300">Активных контрактов пока нет</p>
          <p className="text-xs text-slate-500 mt-1 mb-5">Создай первый заказ, чтобы собрать состав актёров на свой приватный сервер.</p>
          <button onClick={onCreate} className="tac-btn-primary text-xs">
            <Plus size={14} /> Создать контракт
          </button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filtered.map(c => {
            const applied = myApps.some(a => String(a.contract_id) === String(c.id))
            const filled = c.slots?.filled ?? c.spots_filled ?? 0
            const total = c.slots?.total ?? c.spots_total ?? 1
            const isFull = filled >= total

            return (
              <div key={c.id} className="tac-panel tac-panel-interactive p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.05] border border-white/10 text-olive-light uppercase">
                      {ROLE_LABELS[c.role] || c.role || 'OPFOR'}
                    </span>
                    <span className={`font-mono text-xs font-bold ${c.payment?.type === 'robux' ? 'text-amber-400' : 'text-slate-400'}`}>
                      {c.payment?.type === 'robux' ? `${c.payment.amount} R$` : 'ДОБРОВОЛЬНО / RP'}
                    </span>
                  </div>

                  <h2 className="text-base font-bold text-white leading-snug">{c.title}</h2>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                    <span>Командир: <strong className="font-medium text-slate-300">{c.client}</strong></span>
                    {c.clientVerified && <ShieldCheck size={13} className="text-emerald-400" />}
                  </div>

                  <p className="text-xs text-slate-300/90 mt-3 line-clamp-3 leading-relaxed bg-black/30 p-3 rounded border border-white/[0.04]">
                    {c.briefing || c.description}
                  </p>
                </div>

                <div className="mt-4 pt-3.5 border-t border-white/[0.06] flex items-center justify-between gap-3">
                  <div className="space-y-1 font-mono text-[11px] text-slate-400">
                    <div className="flex items-center gap-3">
                      <span className="flex items-center gap-1">
                        <Users size={12} className="text-slate-500" />
                        <b className={isFull ? 'text-red-400' : 'text-white'}>{filled}/{total}</b>
                      </span>
                      {c.location && (
                        <span className="flex items-center gap-1 truncate max-w-[160px]">
                          <MapPin size={12} className="text-slate-500 shrink-0" /> {c.location}
                        </span>
                      )}
                    </div>
                    {c.date && (
                      <div className="flex items-center gap-1 text-[10px] text-slate-500">
                        <Calendar size={11} /> {new Date(c.date).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </div>
                    )}
                  </div>

                  {applied ? (
                    <span className="font-mono text-[11px] text-emerald-400 flex items-center gap-1.5 px-3 py-1.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                      <CheckCircle2 size={13} /> Заявка подана
                    </span>
                  ) : (
                    <button
                      disabled={isFull}
                      onClick={() => onApply(c)}
                      className="tac-btn-primary !py-1.5 !px-3.5 text-[11px] disabled:opacity-40 disabled:pointer-events-none"
                    >
                      {isFull ? 'Мест нет' : <>Откликнуться <ArrowUpRight size={13} /></>}
                    </button>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
