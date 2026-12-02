import { Trash2, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AdminPanel({ contracts, setContracts, actors, setActors, onBack }) {
  const { user } = useAuth()
  if (!user?.isAdmin) return <div className="text-center py-20 text-white font-mono">ДОСТУП ЗАПРЕЩЕН</div>

  return (
    <section className="max-w-7xl mx-auto px-4 py-10 animate-fade-up">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h1 className="text-xl font-bold text-red-400 uppercase font-mono tracking-widest">Терминал модератора</h1>
        <button onClick={onBack} className="tac-btn-ghost"><ArrowLeft size={16}/> Назад</button>
      </div>
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="tac-panel p-4">
          <h2 className="text-sm font-mono text-white mb-4 uppercase">Контракты ({contracts.length})</h2>
          <div className="space-y-2">
            {contracts.map(c => (
              <div key={c.id} className="flex justify-between items-center bg-white/5 p-3 rounded text-sm text-white border border-white/5">
                <div className="truncate pr-4">
                  <p className="truncate">{c.title}</p>
                  <p className="text-[10px] text-slate-500 font-mono mt-1">{c.id}</p>
                </div>
                <button onClick={() => {
                  if (window.confirm('Удалить контракт? Все отклики на него останутся в базе.')) {
                    setContracts(contracts.filter(x => x.id !== c.id))
                  }
                }} className="text-red-400 hover:text-red-300 p-2"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </div>
        <div className="tac-panel p-4">
          <h2 className="text-sm font-mono text-white mb-4 uppercase">Актеры ({actors.length})</h2>
          <div className="space-y-2">
            {actors.map(a => (
              <div key={a.id} className="flex justify-between items-center bg-white/5 p-3 rounded text-sm text-white border border-white/5">
                <span className="truncate pr-4">{a.roblox_username || a.nickname}</span>
                <button onClick={() => {
                  if (window.confirm('Удалить актера?')) {
                    setActors(actors.filter(x => x.id !== a.id))
                  }
                }} className="text-red-400 hover:text-red-300 p-2"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}