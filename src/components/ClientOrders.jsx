import { useState } from 'react'
import { CheckCircle2, XCircle, Users, Clock, ShieldCheck, MessageSquare, Flag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import LiveChat from './LiveChat'

export default function ClientOrders({ contracts, pendingContracts, applications, onUpdateAppStatus, onCompleteContract, onCreate }) {
  const { user } = useAuth()
  const [activeChatContract, setActiveChatContract] = useState(null)

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 text-center px-4">
        <p className="text-slate-400 text-sm mb-4">Войдите через Discord, чтобы управлять своими заказами.</p>
      </div>
    )
  }

  const myPublished = contracts.filter(c => c.client_id === user.id)
  const myPending = pendingContracts.filter(c => c.client_id === user.id)
  const allMyContracts = [
    ...myPending.map(c => ({ ...c, _modStatus: 'pending' })),
    ...myPublished.map(c => ({ ...c, _modStatus: c.status === 'completed' ? 'completed' : 'approved' })),
  ]

  return (
    <section className="max-w-5xl mx-auto px-4 py-10 animate-fade-up">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <div>
          <h1 className="text-xl font-bold text-white uppercase font-mono tracking-wider">Меню заказчика</h1>
          <p className="text-xs text-slate-400 mt-1">Управление контрактами, набор актёров и приватный чат отряда</p>
        </div>
        <button onClick={onCreate} className="tac-btn-primary text-xs">+ Новый заказ</button>
      </div>

      {/* Если открыт приватный чат операции */}
      {activeChatContract && (
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="font-mono text-xs text-emerald-400 uppercase">Приватный канал операции (передайте код сервера BRM5)</span>
            <button onClick={() => setActiveChatContract(null)} className="tac-btn-ghost !py-1 !px-3 text-xs">Закрыть чат</button>
          </div>
          <LiveChat channel={`contract-${activeChatContract.id}`} title={`БРИФИНГ // ${activeChatContract.title}`} />
        </div>
      )}

      {allMyContracts.length === 0 ? (
        <div className="tac-panel p-10 text-center">
          <p className="text-slate-400 text-sm mb-4">Вы ещё не создали ни одного контракта.</p>
          <button onClick={onCreate} className="tac-btn-primary text-xs">Создать первый контракт</button>
        </div>
      ) : (
        <div className="space-y-6">
          {allMyContracts.map(contract => {
            const contractApps = applications.filter(a => String(a.contract_id) === String(contract.id))
            const acceptedCount = contractApps.filter(a => a.status === 'accepted').length
            const totalSlots = contract.slots?.total ?? contract.spots_total ?? 1

            return (
              <div key={contract.id} className="tac-panel p-5 border-l-4 border-amber-tactical">
                <div className="flex flex-wrap justify-between items-start gap-3 mb-4 pb-3 border-b border-white/[0.07]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-bold text-white">{contract.title}</h2>
                      {contract._modStatus === 'pending' && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                          <Clock size={11} /> На модерации
                        </span>
                      )}
                      {contract._modStatus === 'approved' && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                          <ShieldCheck size={11} /> Активен
                        </span>
                      )}
                      {contract._modStatus === 'completed' && (
                        <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-sky-500/15 text-sky-400 border border-sky-500/30">
                          Завершён
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{contract.briefing || contract.description}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs text-slate-400 mr-2">
                      Набрано: <b className="text-emerald-400">{acceptedCount}/{totalSlots}</b>
                    </span>
                    {contract._modStatus === 'approved' && (
                      <>
                        <button
                          onClick={() => setActiveChatContract(contract)}
                          className="tac-btn-ghost !py-1.5 !px-3 text-xs border-emerald-500/30 text-emerald-300"
                        >
                          <MessageSquare size={13} /> Чат отряда
                        </button>
                        <button
                          onClick={() => onCompleteContract(contract.id)}
                          className="tac-btn-primary !py-1.5 !px-3 text-xs"
                        >
                          <Flag size={13} /> Завершить
                        </button>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-mono text-[11px] uppercase text-slate-400 mb-3 flex items-center gap-1.5">
                    <Users size={14} className="text-olive-light" /> Отклики актёров ({contractApps.length})
                  </h3>

                  {contractApps.length === 0 ? (
                    <p className="text-xs text-slate-500 bg-white/[0.02] p-3 rounded">Пока никто не откликнулся на этот заказ.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {contractApps.map(app => (
                        <div key={app.id} className="bg-white/[0.03] border border-white/[0.07] p-3.5 rounded flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-bold text-white">{app.actor_name || 'Оператор'}</span>
                              {app.actor_roblox && (
                                <span className="font-mono text-[11px] text-emerald-400">[Roblox: {app.actor_roblox}]</span>
                              )}
                              {app.status === 'accepted' && <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">ПРИНЯТ</span>}
                              {app.status === 'rejected' && <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300">ОТКЛОНЁН</span>}
                            </div>
                            {Array.isArray(app.gear_listed) && app.gear_listed.length > 0 && (
                              <p className="text-xs text-slate-300"><span className="text-slate-500">Снаряжение:</span> {app.gear_listed.join(', ')}</p>
                            )}
                            {app.message && <p className="text-xs text-slate-400 italic">«{app.message}»</p>}
                          </div>

                          <div className="flex gap-2 shrink-0">
                            {app.status !== 'accepted' && (
                              <button onClick={() => onUpdateAppStatus(app.id, 'accepted')} className="tac-btn-primary !py-1.5 !px-3 text-xs">
                                <CheckCircle2 size={14} /> Принять
                              </button>
                            )}
                            {app.status !== 'rejected' && (
                              <button onClick={() => onUpdateAppStatus(app.id, 'rejected')} className="tac-btn-ghost !py-1.5 !px-3 text-xs text-red-400 border-red-400/20">
                                <XCircle size={14} /> Отклонить
                              </button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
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
