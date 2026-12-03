import { useState, useEffect, useRef } from 'react'
import { Crosshair, Shield, Users, Radio, Skull, Plane, UserCheck, Search, Plus, CheckCircle2, MapPin, Calendar, ChevronDown, Target, Film, Coins } from 'lucide-react'
import TacticalScene3D from './TacticalScene3D'

const PILLARS = [
  ['01', 'Живой интеллект вместо ботов', 'Наши актёры отыгрывают реальную тактику POD, устраивают засады и создают напряжение настоящего боя.', Target],
  ['02', 'Идеально для милсима и съёмок', 'Нужны заложники для CQB, пилоты для высадки или статисты для синематика? Собирайте состав за 10 минут.', Film],
  ['03', 'Честная система рангов и оплаты', 'Заказчики платят Robux или опытом, а проверенные игроки попадают в каталог Актёров.', Coins],
]

const ROLES = [
  ['opfor', 'OPFOR / POD', 'Боевики Patriots of Democracy для штурмов и зачисток', Skull, 'text-red-400 border-red-500/30 bg-red-500/10'],
  ['civ', 'Заложники / VIP', 'Гражданские и цели для эвакуации в CQB-сценариях', UserCheck, 'text-amber-400 border-amber-500/30 bg-amber-500/10'],
  ['pilot', 'Пилоты / Техника', 'Вертолётная поддержка и водители для масштабных рейдов', Plane, 'text-sky-400 border-sky-500/30 bg-sky-500/10'],
  ['rp', 'Милсим / Синематики', 'Массовка и отыгрыш ролей для съёмок и тренировок', Shield, 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'],
]

export default function Board({ contracts = [], myApps = [], actors = [], onApply, onCreate }) {
  const [roleFilter, setRoleFilter] = useState('all')
  const [payFilter, setPayFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [stage, setStage] = useState(0)
  const scrollProgress = useRef(0)

  useEffect(() => {
    const onScroll = () => {
      const p = Math.min(1, Math.max(0, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight)))
      scrollProgress.current = p
      setStage(p < 0.22 ? 0 : p < 0.48 ? 1 : p < 0.75 ? 2 : 3)
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const totalSlots = contracts.reduce((a, c) => a + ((c.slots?.total ?? c.slots ?? 0) - (c.slots?.filled ?? 0)), 0)
  const filtered = contracts.filter(c =>
    (roleFilter === 'all' || c.role === roleFilter) &&
    (payFilter === 'all' || c.payment?.type === payFilter) &&
    (!search || c.title.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="relative">
      <TacticalScene3D scrollProgress={scrollProgress} />

      <div className="hidden xl:flex fixed right-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-3">
        {['01 // КТО МЫ', '02 // ЗАЧЕМ МЫ', '03 // РОЛИ OPFOR', '04 // КОНТРАКТЫ'].map((l, i) => (
          <div key={i} className="flex items-center justify-end gap-2">
            <span className={`font-mono text-[10px] tracking-widest ${stage === i ? 'text-olive-light font-bold' : 'text-slate-600'}`}>{l}</span>
            <span className={`h-2 rounded-full transition-all ${stage === i ? 'w-6 bg-olive-light' : 'w-2 bg-white/20'}`} />
          </div>
        ))}
      </div>

      {/* 1. Титульный лист */}
      <section className="relative z-10 min-h-[90vh] flex items-center max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded bg-olive/20 border border-olive-light/40 font-mono text-[10px] tracking-[0.2em] text-olive-light uppercase mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" /> BRM5 CASTING // RU HUB
          </span>
          <h1 className="text-4xl sm:text-6xl font-black text-white uppercase leading-[1.05]">
            МЫ СОЕДИНЯЕМ <span className="text-olive-light">КОМАНДИРОВ</span> И АКТЁРОВ <span className="text-red-400">OPFOR / POD</span>
          </h1>
          <p className="text-slate-200 text-sm sm:text-base mt-5 leading-relaxed bg-black/45 backdrop-blur-md p-5 rounded border-l-4 border-olive-light">
            <b>BRM5 Casting</b> — первая платформа для русскоязычного комьюнити <b>Blackhawk Rescue Mission 5 (Roblox)</b>. Единый штаб, где лидеры фракций и ютуберы находят отыгрывающих противников POD, заложников и пилотов.
          </p>
          <div className="flex flex-wrap gap-3 mt-7">
            <button onClick={onCreate} className="tac-btn-primary !py-3.5 !px-7 text-xs"><Crosshair size={16} /> Разместить контракт</button>
            <a href="#why" className="tac-btn-ghost !py-3.5 !px-6 text-xs bg-black/40">Зачем это нужно <ChevronDown size={15} /></a>
          </div>
        </div>
      </section>

      {/* 2. Зачем мы */}
      <section id="why" className="relative z-10 py-20 border-t border-white/[0.06] bg-[#090b0a]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="font-mono text-[10px] text-red-400 uppercase tracking-widest">СЕКТОР 02 // МИССИЯ</span>
          <h2 className="text-3xl font-black text-white uppercase font-mono mt-1 mb-8">Зачем мы создали этот штаб?</h2>
          <div className="grid md:grid-cols-3 gap-5">
            {PILLARS.map(([num, title, text, Icon]) => (
              <div key={num} className="tac-panel tac-panel-hover clip-corner p-6 border-t-2 border-red-500/50">
                <div className="flex justify-between items-center mb-4">
                  <span className="font-mono text-xs font-bold text-red-400 bg-red-500/10 px-2 py-0.5 rounded">// {num}</span>
                  <Icon size={20} className="text-olive-light" />
                </div>
                <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* 3. Роли и статистика */}
      <section className="relative z-10 py-20 border-t border-white/[0.06] bg-[#090b0a]/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <span className="font-mono text-[10px] text-olive-light uppercase tracking-widest">СЕКТОР 03 // ЛИЧНЫЙ СОСТАВ</span>
          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase font-mono mt-1 mb-8">Кого можно нанять</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ROLES.map(([id, title, desc, Icon, color]) => (
              <button key={id} onClick={() => { setRoleFilter(roleFilter === id ? 'all' : id); document.getElementById('board')?.scrollIntoView({ behavior: 'smooth' }) }} className={`tac-panel tac-panel-hover p-5 text-left clip-corner ${roleFilter === id ? '!border-olive-light bg-olive/15' : ''}`}>
                <div className={`w-10 h-10 rounded border grid place-items-center mb-3 ${color}`}><Icon size={18} /></div>
                <h3 className="font-mono text-xs font-bold text-white uppercase">{title}</h3>
                <p className="text-xs text-slate-400 mt-1.5">{desc}</p>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
            {[
              [actors.length, 'Актёров в строю', Users, 'text-emerald-400'],
              [contracts.length, 'Активных задач', Radio, 'text-amber-400'],
              [Math.max(0, totalSlots), 'Свободных слотов', Crosshair, 'text-sky-400'],
              ['DISCORD + ROBLOX', 'Верификация', Shield, 'text-olive-light'],
            ].map(([val, lbl, Icon, clr], i) => (
              <div key={i} className="tac-panel p-4 flex items-center gap-3">
                <Icon size={18} className={`${clr} shrink-0`} />
                <div>
                  <p className="text-base font-bold font-mono text-white leading-none">{val}</p>
                  <p className="font-mono text-[9px] text-slate-400 uppercase mt-1">{lbl}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Биржа контрактов */}
      <section id="board" className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex justify-between items-end mb-6">
          <div>
            <span className="font-mono text-[10px] text-olive-light uppercase tracking-widest">СЕКТОР 04 // ОПЕРАТИВНАЯ ДОСКА</span>
            <h2 className="text-2xl font-bold text-white uppercase font-mono mt-1">Открытые контракты</h2>
          </div>
          <button onClick={onCreate} className="tac-btn-primary text-xs"><Plus size={15} /> Разместить</button>
        </div>

        <div className="tac-panel p-4 mb-6 grid sm:grid-cols-3 gap-3">
          <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="tac-input !py-2 text-xs">
            <option value="all">Все роли</option>
            <option value="opfor">OPFOR / POD</option>
            <option value="civ">Заложники / VIP</option>
            <option value="pilot">Пилоты / Техника</option>
            <option value="rp">Милсим / Синематики</option>
          </select>
          <select value={payFilter} onChange={e => setPayFilter(e.target.value)} className="tac-input !py-2 text-xs">
            <option value="all">Любая оплата</option>
            <option value="robux">Robux (R$)</option>
            <option value="free">Бесплатно / RP</option>
          </select>
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Поиск..." className="tac-input !py-2 !pl-9 text-xs" />
          </div>
        </div>

        {!filtered.length ? (
          <div className="tac-panel clip-corner p-12 text-center border-dashed border-white/15">
            <Radio size={28} className="mx-auto text-olive-light animate-pulse mb-3" />
            <h3 className="font-mono text-sm font-bold text-white uppercase">Активных контрактов пока нет</h3>
            <p className="text-xs text-slate-400 mt-1 mb-5">Станьте первым командиром, который откроет набор актёров.</p>
            <button onClick={onCreate} className="tac-btn-primary text-xs"><Plus size={14} /> Создать контракт</button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filtered.map(c => {
              const applied = myApps.some(a => String(a.contract_id) === String(c.id))
              return (
                <div key={c.id} className="tac-panel tac-panel-hover clip-corner p-5 flex flex-col justify-between border-l-4 border-olive-light">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-olive/20 text-olive-light uppercase">{c.role || 'OPFOR'}</span>
                      <span className="font-mono text-xs font-bold text-amber-tactical">{c.payment?.type === 'robux' ? `${c.payment.amount} R$` : 'Бесплатно'}</span>
                    </div>
                    <h3 className="text-base font-bold text-white">{c.title}</h3>
                    <p className="text-xs text-slate-400">Командир: {c.client}</p>
                    <p className="text-xs text-slate-300 mt-3 line-clamp-3 bg-black/35 p-3 rounded">{c.briefing || c.description}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between">
                    <div className="text-[11px] font-mono text-slate-400">
                      <span>Мест: <b className="text-white">{c.slots?.filled ?? 0}/{c.slots?.total ?? c.slots ?? 1}</b></span>
                      {c.location && <span className="ml-3 inline-flex items-center gap-1"><MapPin size={11} />{c.location}</span>}
                      {c.date && <div className="text-[10px] text-slate-500 flex items-center gap-1 mt-0.5"><Calendar size={10} />{new Date(c.date).toLocaleString('ru-RU')}</div>}
                    </div>
                    {applied ? (
                      <span className="font-mono text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 size={14} /> Отклик отправлен</span>
                    ) : (
                      <button onClick={() => onApply(c)} className="tac-btn-primary !py-2 !px-4 text-xs">Откликнуться</button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
