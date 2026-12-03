import { useState } from 'react'
import { ArrowLeft, Clock, CheckCircle2, XCircle, MessageSquare } from 'lucide-react'
import LiveChat from './LiveChat'

export default function Applications({ apps = [], contracts = [], onBack }) {
  const [chatContract, setChatContract] = useState(null)

  return (
    <section className="max-w-4xl mx-auto px-4 py-10 animate-fade-up">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white uppercase font-mono">Мои отклики</h1>
          <p className="text-xs text-slate-400 mt-1">Статус ваших заявок на участие в операциях</p>
        </div>
        <button onClick={onBack} className="tac-btn-ghost text-xs"><ArrowLeft size={15} /> К заказам</button>
      </div>

      {chatContract && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-xs text-emerald-400 uppercase">Канал связи отряда</span>
            <button onClick={() => setChatContract(null)} className="tac-btn-ghost !py-1 !px-3 text-xs">Закрыть чат</button>
          </div>
          <LiveChat channel={`contract-${chatContract.id}`} title={`ОПЕРАЦИЯ // ${chatContract.title}`} />
        </div>
      )}

      {apps.length === 0 ? (
        <div className="tac-panel p-10 text-center">
          <p className="text-slate-400 text-sm mb-4">Вы ещё не откликались ни на один контракт.</p>
          <button onClick={onBack} className="tac-btn-primary text-xs">Перейти к контрактам</button>
        </div>
      ) : (
        <div className="space-y-3">
          {apps.map(app => {
            const c = contracts.find(x => String(x.id) === String(app.contract_id))
            return (
              <div key={app.id} className="tac-panel p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-l-4 border-olive-light">
                <div>
                  <h3 className="text-base font-bold text-white">{c?.title || 'Операция'}</h3>
                  <p className="text-xs text-slate-400 mt-0.5">Командир: {c?.client || '—'}</p>
                  {app.gear_listed?.length > 0 && (
                    <p className="text-xs text-slate-300 mt-1">Снаряжение: {app.gear_listed.join(', ')}</p>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  {app.status === 'pending' && (
                    <span className="font-mono text-xs text-amber-400 flex items-center gap-1 bg-amber-500/10 border border-amber-500/30 px-2.5 py-1 rounded">
                      <Clock size={13} /> На рассмотрении
                    </span>
                  )}
                  {app.status === 'accepted' && (
                    <>
                      <span className="font-mono text-xs text-emerald-400 flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-1 rounded">
                        <CheckCircle2 size={13} /> Принят
                      </span>
                      {c && (
                        <button onClick={() => setChatContract(c)} className="tac-btn-primary !py-1.5 !px-3 text-xs">
                          <MessageSquare size={13} /> Чат отряда
                        </button>
                      )}
                    </>
                  )}
                  {app.status === 'rejected' && (
                    <span className="font-mono text-xs text-red-400 flex items-center gap-1 bg-red-500/10 border border-red-500/30 px-2.5 py-1 rounded">
                      <XCircle size={13} /> Отклонён
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
