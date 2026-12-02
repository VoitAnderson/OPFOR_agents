import { useMemo, useState, useRef, useEffect } from 'react'
import { Crosshair, Users, FileText, ShieldCheck, SlidersHorizontal, Search, X, Award, Clock } from 'lucide-react'
import { VerifiedBadge, ProgressBar, EmptyState } from './UI'
import { ROLE_TYPES, REWARD_TYPES } from '../lib/mock'

export default function Board({ contracts = [], myApps = [], actors = [], onApply, onCreate, mouse }) {
  const appliedIds = new Set(myApps.map(a => a.contract_id))
  
  const stats = useMemo(() => {
    let slots = 0; let activeContracts = 0;
    contracts.forEach(c => {
      const filled = c.slots?.filled || 0;
      const total = c.slots?.total || 0;
      if (filled < total) { activeContracts++; slots += (total - filled); }
    });
    return { actors: actors.length, contracts: activeContracts, slots };
  }, [contracts, actors])

  return (
    <div className="animate-fade-up">
      <Hero stats={stats} mouse={mouse} onCreate={onCreate} onScroll={() => document.getElementById('board')?.scrollIntoView({ behavior: 'smooth' })} />
      <Filters contracts={contracts} appliedIds={appliedIds} onApply={onApply} onCreate={onCreate} />
    </div>
  )
}

function Hero({ stats, onCreate, onScroll, mouse }) {
  // Защита на случай, если mouse не передан
  const m = mouse || { x: 0, y: 0 }

  return (
    <section className="relative overflow-hidden min-h-[750px] flex flex-col justify-center py-20">
      
      {/* 1. ФОНОВАЯ КАРТИНКА (Солдат) */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-80 pointer-events-none transition-transform duration-100 ease-out"
        style={{ 
          backgroundImage: 'url("/logo.png")',
          // Картинка двигается в ту же сторону, что и мышь, но медленнее (параллакс)
          transform: `translate(${m.x * 30}px, ${m.y * 30}px) scale(1.05)` 
        }}
      />
      
      {/* 2. ГРАДИЕНТ СЛЕВА (Чтобы текст читался, но картинку не закрывает) */}
      <div className="absolute inset-0 bg-gradient-to-r from-ink-900 via-ink-900/70 to-transparent pointer-events-none w-full md:w-3/4" />
      
      {/* 3. ПЕРЕХОД СНИЗУ (Чтобы плавно уходило в контракты) */}
      <div className="absolute bottom-0 left-0 w-full h-40 bg-gradient-to-t from-ink-900 to-transparent z-10 pointer-events-none" />

      {/* КОНТЕНТ */}
      <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 w-full flex flex-col items-start text-left">
        
        <div className="inline-flex items-center gap-2 tac-chip mb-6 !text-olive-light !border-olive-light/30 bg-ink-900/80 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-olive-light animate-pulse" /> Система онлайн
        </div>

        <h1 className="font-mono font-bold text-white leading-[1.15] text-[32px] sm:text-[46px] lg:text-[56px] drop-shadow-2xl max-w-3xl">
          НАЙМИ ПРОВЕРЕННЫХ <span className="text-olive-light">РП-АКТЕРОВ</span><br /> 
          И <span className="text-amber-tactical">OPFOR</span> ДЛЯ ОПЕРАЦИИ
        </h1>

        <p className="mt-6 text-slate-200 text-sm sm:text-base max-w-xl drop-shadow-lg leading-relaxed font-medium">
          Тактическая биржа фриланса для лидеров фракций BRM5. Найди надежных актеров для тренировок, синематиков и кастомных РП-сценариев за пару кликов.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <button onClick={onCreate} className="tac-btn-primary !px-8 !py-3.5 text-base shadow-[0_0_30px_rgba(107,142,35,0.4)]"><Crosshair size={20} /> Разместить кастинг</button>
          <button onClick={onScroll} className="tac-btn-ghost !px-8 !py-3.5 text-base bg-ink-900/60 backdrop-blur-md hover:bg-ink-800">Найти заказ →</button>
        </div>
        
        <div className="mt-16 grid grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
          <Stat icon={Users} v={stats.actors} l="Актеров в базе" />
          <Stat icon={FileText} v={stats.contracts} l="Контрактов" />
          <Stat icon={ShieldCheck} v="Discord + Roblox" l="Привязка" small />
          <Stat icon={Crosshair} v={stats.slots} l="Свободно мест" />
        </div>
      </div>
    </section>
  )
}

const Stat = ({ icon: I, v, l, small }) => (
  <div className="tac-panel clip-corner px-4 py-4 backdrop-blur-lg bg-ink-900/70 border-white/20 hover:border-olive-light/60 transition-all duration-300 shadow-2xl hover:-translate-y-1">
    <div className="flex justify-start mb-2"><I size={18} className="text-olive-light" /></div>
    <p className={`font-mono font-bold text-white ${small ? 'text-[14px]' : 'text-2xl'}`}>{v}</p>
    <p className="font-mono text-[10px] text-slate-400 mt-1 uppercase tracking-widest">{l}</p>
  </div>
)

function Filters({ contracts, appliedIds, onApply, onCreate }) {
  const [role, setRole] = useState('all'); const [reward, setReward] = useState('all'); const [gear, setGear] = useState('any'); const [verified, setVerified] = useState(false); const [q, setQ] = useState(''); const [activeId, setActiveId] = useState(null)

  const filtered = useMemo(() => contracts.filter(c => {
    if (role !== 'all' && c.role !== role) return false
    if (reward !== 'all' && c.payment?.type !== reward) return false
    if (gear === 'need' && (!c.tags || !c.tags.some(t => t.includes('ПНВ') || t.includes('Форма')))) return false
    if (gear === 'none' && c.tags && c.tags.some(t => t.includes('ПНВ') || t.includes('Форма'))) return false
    if (verified && !c.clientVerified) return false
    if (q && !`${c.title} ${c.description}`.toLowerCase().includes(q.toLowerCase())) return false
    return true
  }), [contracts, role, reward, gear, verified, q])

  const activeContract = contracts.find(c => c.id === activeId)

  return (
    <section id="board" className="max-w-[100vw] py-12 overflow-hidden relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex justify-between items-end mb-6">
        <div><h2 className="font-mono text-xl font-bold text-white uppercase tracking-widest drop-shadow-md">Открытые контракты</h2><p className="text-xs text-slate-400 mt-1">Найдено <span className="text-olive-light font-bold">{filtered.length}</span> из {contracts.length}</p></div>
        <button onClick={onCreate} className="tac-btn-primary !py-2.5 text-[13px]">+ Разместить</button>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="tac-panel clip-corner p-4 mb-8">
          <div className="flex items-center gap-2 mb-4"><SlidersHorizontal size={14} className="text-olive-light" /><span className="font-mono text-[11px] text-slate-400 uppercase tracking-widest">Тактические фильтры</span><button onClick={() => { setRole('all'); setReward('all'); setGear('any'); setVerified(false); setQ('') }} className="ml-auto text-[10px] text-slate-500 hover:text-amber-tactical flex items-center gap-1"><X size={12} /> Сброс</button></div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div><label className="tac-label">Роль</label><select value={role} onChange={e => setRole(e.target.value)} className="tac-input"><option value="all">Все роли</option>{ROLE_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
            <div><label className="tac-label">Оплата</label><select value={reward} onChange={e => setReward(e.target.value)} className="tac-input"><option value="all">Любая</option>{REWARD_TYPES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}</select></div>
            <div><label className="tac-label">Снаряжение</label><select value={gear} onChange={e => setGear(e.target.value)} className="tac-input"><option value="any">Любое</option><option value="need">Нужна форма / ПНВ</option><option value="none">Не требуется</option></select></div>
            <div><label className="tac-label">Поиск</label><div className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600" /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Название..." className="tac-input !pl-9" /></div></div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="max-w-7xl mx-auto px-4">
          <EmptyState icon={FileText} title="Контрактов пока нет" hint="Станьте первым, кто разместит кастинг на этой неделе." />
        </div>
      ) : (
        <div className="py-4 relative w-full overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-ink-900 to-transparent z-10" /><div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-ink-900 to-transparent z-10" />
          <div className="flex w-max animate-marquee gap-6 px-6">
            {[...filtered, ...filtered].map((c, i) => <Card key={`${c.id}-${i}`} c={c} applied={appliedIds.has(c.id)} onClick={() => setActiveId(c.id)} isHidden={activeId === c.id} />)}
          </div>
        </div>
      )}

      {activeContract && <ContractDetail contract={activeContract} applied={appliedIds.has(activeContract.id)} onApply={() => onApply(activeContract)} onClose={() => setActiveId(null)} />}
    </section>
  )
}

function Card({ c, applied, onClick, isHidden }) {
  const roleLabel = ROLE_TYPES.find(r => r.value === c.role)?.label || c.role
  const full = (c.slots?.filled || 0) >= (c.slots?.total || 0)
  const cardRef = useRef(null)

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = rect.width / 2
    const centerY = rect.height / 2
    const rotateX = ((y - centerY) / centerY) * -10
    const rotateY = ((x - centerX) / centerX) * 10
    
    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    cardRef.current.style.boxShadow = '0 25px 50px -12px rgba(107,142,35,0.4)'
  }

  const handleMouseLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`
    cardRef.current.style.boxShadow = ''
  }

  const rewardLabel = c.payment?.type === 'robux' ? `${c.payment.amount} R$` : c.payment?.type === 'nitro' ? 'Discord Nitro' : c.payment?.type === 'service' ? 'Услуги' : 'Бесплатно';

  return (
    <article 
      ref={cardRef} 
      onMouseMove={handleMouseMove} 
      onMouseLeave={handleMouseLeave} 
      onClick={onClick} 
      className={`tilt-card tac-panel clip-corner flex flex-col w-[350px] shrink-0 cursor-pointer group ${isHidden ? 'opacity-0 scale-90 blur-sm pointer-events-none' : ''} ${applied ? 'border-emerald-500/40' : ''}`}
    >
      <div className="p-4 pb-3 flex-1 pointer-events-none">
        <div className="flex justify-between gap-3 mb-3"><span className="tac-chip !text-amber-tactical">{roleLabel}</span><span className={`font-mono text-[10.5px] px-2 py-0.5 border ${full ? 'text-slate-500' : 'text-emerald-400'}`}>{full ? 'Закрыт' : 'Открыт'}</span></div>
        <h3 className="font-semibold text-white text-[15px] mb-3 group-hover:text-olive-light leading-snug">{c.title}</h3>
        <p className="text-[12.5px] text-slate-500 line-clamp-2 mb-4">{c.description}</p>
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.06]"><div className="w-6 h-6 rounded bg-olive/25 border border-olive-light/30 grid place-items-center text-[9px] text-olive-light font-bold">{(c.client || '??').slice(0, 2).toUpperCase()}</div><div className="min-w-0"><p className="font-mono text-[11.5px] text-slate-300 truncate">{c.client}</p></div>{c.clientVerified && <VerifiedBadge className="ml-auto" />}</div>
        <ProgressBar value={c.slots?.filled || 0} max={c.slots?.total || 0} label="Нанято актеров" />
        <div className="flex flex-wrap gap-1.5 mt-4">{(c.tags || []).map(r => <span key={r} className="tac-chip">{r}</span>)}</div>
      </div>
      <div className="px-4 py-3 border-t border-white/[0.06] bg-ink-900/40 flex justify-between gap-3">
        <div className="pointer-events-none"><p className="flex items-center gap-1.5 font-mono text-[12.5px] font-bold text-amber-tactical"><Award size={13} /> {rewardLabel}</p><p className="flex items-center gap-1.5 font-mono text-[10px] text-slate-600 mt-1"><Clock size={11} /> {(c.date || '').replace('T', ' ')}</p></div>
        <button className={`tac-btn shrink-0 !py-2 !px-3 text-[12px] ${applied ? 'tac-btn-ghost !text-emerald-400' : 'tac-btn-primary'}`}>{applied ? 'Отправлен' : 'Подробнее'}</button>
      </div>
    </article>
  )
}

function ContractDetail({ contract, applied, onApply, onClose }) {
  const c = contract; const full = (c.slots?.filled || 0) >= (c.slots?.total || 0)
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setTimeout(() => setMounted(true), 10) }, [])
  const handleClose = () => { setMounted(false); setTimeout(onClose, 500) }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 overflow-hidden">
      <div className={`absolute inset-0 bg-ink-900/80 backdrop-blur-md transition-opacity duration-500 ${mounted ? 'opacity-100' : 'opacity-0'}`} onClick={handleClose} />
      <div className={`relative w-full max-w-3xl tac-panel bg-ink-800 transition-all duration-500 ${mounted ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-full sm:translate-y-[100px] opacity-0 scale-95'}`}>
        <div className="p-6 sm:p-8">
          <div className="flex justify-between gap-4 mb-6"><div><span className="tac-chip !text-amber-tactical mb-2">{ROLE_TYPES.find(r => r.value === c.role)?.label}</span><h2 className="font-mono text-2xl font-bold text-white">{c.title}</h2></div><button onClick={handleClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10"><X size={22} /></button></div>
          <p className="text-[15px] text-slate-300 mb-8 border-l-2 border-olive-light/50 pl-4 leading-relaxed">{c.briefing}</p>
          <div className="grid sm:grid-cols-2 gap-6 mb-8">
            <div><p className="tac-label">Заказчик</p><div className="bg-white/[0.03] p-3 rounded flex gap-3"><div className="w-10 h-10 bg-olive/25 grid place-items-center rounded font-bold text-olive-light">{(c.client || '??').slice(0, 2).toUpperCase()}</div><div><p className="text-white text-sm">{c.client}</p>{c.clientVerified && <VerifiedBadge />}</div></div></div>
            <div><p className="tac-label">Награда</p><div className="bg-amber-tactical/10 border border-amber-tactical/20 p-3 rounded flex items-center gap-3"><Award className="text-amber-tactical" size={20} /><span className="font-bold text-amber-tactical">{c.payment?.type === 'robux' ? `${c.payment.amount} R$` : c.payment?.type}</span></div></div>
          </div>
          <div className="mb-8 p-4 bg-ink-900/50 rounded border border-white/5"><ProgressBar value={c.slots?.filled || 0} max={c.slots?.total || 0} label="Нанято актеров" /></div>
          <div className="flex gap-3"><button onClick={handleClose} className="tac-btn-ghost flex-1">Закрыть</button><button onClick={() => { onApply(); handleClose(); }} disabled={full || applied} className={`flex-[2] ${applied ? 'tac-btn-ghost' : 'tac-btn-primary'}`}>{applied ? 'Вы откликнулись' : full ? 'Мест нет' : 'Откликнуться на роль'}</button></div>
        </div>
      </div>
    </div>
  )
}