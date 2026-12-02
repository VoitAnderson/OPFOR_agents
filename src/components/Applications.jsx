import { ClipboardList, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { EmptyState } from './UI'
import { ROLE_TYPES } from '../lib/mock'

const STATUS = {
  pending: { label: 'На рассмотрении', icon: Clock, cls: 'text-amber-tactical border-amber-tactical/30 bg-amber-tactical/10' },
  accepted: { label: 'Принят', icon: CheckCircle2, cls: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
  rejected: { label: 'Отклонен', icon: XCircle, cls: 'text-slate-500 border-white/10 bg-white/[0.03]' },
}

export default function Applications({ apps, contracts, onBack }) {
  // Поддержка разных структур данных (contract_id или contractId)
  const rows = apps.map(a => ({ 
    ...a, 
    contract: contracts.find(c => c.id === (a.contract_id || a.contractId)) 
  }))
  
  return (
    <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10 animate-fade-up">
      <h2 className="font-mono text-lg sm:text-xl font-bold text-white uppercase tracking-[0.12em] mb-1.5">Мои отклики</h2>
      <p className="text-xs text-slate-500 mb-6"><span className="font-mono text-olive-light">{rows.length}</span> активных заявок</p>
      
      {rows.length === 0 ? (
        <EmptyState icon={ClipboardList} title="Откликов пока нет" hint="Перейдите на доску контрактов и откликнитесь на подходящую роль." />
      ) : (
        <div className="space-y-3">
          {rows.map(r => {
            const st = STATUS[r.status] || STATUS.pending
            const I = st.icon
            const role = r.contract?.role || r.contract?.role_type;
            const roleLabel = ROLE_TYPES.find(t => t.value === role)?.label || role || 'Роль';
            
            return (
              <div key={r.id} className="tac-panel clip-corner p-4 flex flex-wrap items-center gap-4">
                <div className="min-w-0 flex-1">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-olive-light mb-1">{roleLabel}</p>
                  <p className="text-[14px] font-semibold text-white truncate">{r.contract?.title || 'Контракт удален'}</p>
                  <p className="font-mono text-[10.5px] text-slate-600 mt-1">
                    Отправлено: {new Date(r.created_at || Date.now()).toLocaleDateString('ru-RU')}
                    {r.gear_listed && r.gear_listed.length > 0 && ` · ${r.gear_listed.join(', ')}`}
                  </p>
                </div>
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm border font-mono text-[10.5px] uppercase tracking-wider shrink-0 ${st.cls}`}><I size={12} /> {st.label}</span>
              </div>
            )
          })}
        </div>
      )}
      <button onClick={onBack} className="tac-btn-ghost mt-6">Вернуться к контрактам</button>
    </section>
  )
}