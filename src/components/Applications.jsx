import { ClipboardList, Clock, CheckCircle2, XCircle } from 'lucide-react'
import { EmptyState } from './UI'
import { ROLE_TYPES } from '../lib/mock'

const STATUS = {
  pending: { label: 'На рассмотрении', icon: Clock, cls: 'text-amber-tactical border-amber-tactical/30 bg-amber-tactical/10' },
  accepted: { label: 'Принят', icon: CheckCircle2, cls: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10' },
  rejected: { label: 'Отклонен', icon: XCircle, cls: 'text-slate-500 border-white/10 bg-white/[0.03]' },
}

export default function Applications({ apps, contracts, onBack }) {
  const rows = apps.map(a => ({ ...a, contract: contracts.find(c => c.id === a.contract_id) }))
  
  return (
    <section className="max-w-5xl mx-auto px-4 py-10 animate-fade-up">
      <h2 className="font-mono text-lg font-bold text-white uppercase mb-6">Мои отклики</h2>
      {rows.length === 0 ? <EmptyState icon={ClipboardList} title="Нет откликов" /> : (
        <div className="space-y-3">
          {rows.map(r => {
            const st = STATUS[r.status] || STATUS.pending
            const I = st.icon
            const roleLabel = ROLE_TYPES.find(t => t.value === r.contract?.role)?.label || 'Роль'
            
            return (
              <div key={r.id} className="tac-panel p-4 flex justify-between items-center">
                <div>
                  <p className="text-[10px] font-mono text-olive-light uppercase mb-1">{roleLabel}</p>
                  <p className="text-sm font-semibold text-white">{r.contract?.title || 'Контракт был удален'}</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Отправлено: {new Date(r.created_at).toLocaleDateString('ru-RU')}
                    {r.gear_listed.length > 0 && ` · Снаряжение: ${r.gear_listed.join(', ')}`}
                  </p>
                </div>
                <span className={`text-xs font-mono border px-2 py-1 rounded flex items-center gap-1 ${st.cls}`}><I size={12}/> {st.label}</span>
              </div>
            )
          })}
        </div>
      )}
      <button onClick={onBack} className="tac-btn-ghost mt-6">Назад</button>
    </section>
  )
}