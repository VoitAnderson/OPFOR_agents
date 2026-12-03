import { useState } from 'react'
import { Trash2, ArrowLeft, CheckCircle2, ShieldAlert } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function AdminPanel({ contracts, setContracts, pendingContracts, onApprove, actors, setActors, onBack }) {
  const { user, loginAdmin } = useAuth()
  const [password, setPassword] = useState('')
  const [error, setError] = useState(false)

  // Если не админ - просим пароль
  if (!user?.isAdmin) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center">
        <ShieldAlert size={48} className="mx-auto text-red-500 mb-4" />
        <h2 className="text-xl font-bold text-white mb-4">Вход в админ-панель</h2>
        <input 
          type="password" 
          placeholder="Секретный код" 
          value={password} 
          onChange={e => setPassword(e.target.value)}
          className="tac-input mb-4 text-center" 
        />
        {error && <p className="text-red-400 text-xs mb-4">Неверный код доступа</p>}
        <button onClick={() => {
          if (loginAdmin(password)) onBack() // Если пароль верный, пускаем
          else setError(true)
        }} className="tac-btn-primary w-full">Войти</button>
      </div>
    )
  }

  return (
    <section className="max-w-7xl mx-auto px-4 py-10 animate-fade-up">
      <div className="flex justify-between items-center mb-6 border-b border-white/10 pb-4">
        <h1 className="text-xl font-bold text-red-400 uppercase font-mono tracking-widest">Терминал модератора</h1>
        <button onClick={onBack} className="tac-btn-ghost"><ArrowLeft size={16}/> Назад</button>
      </div>

      {/* Блок модерации */}
      <div className="mb-10">
        <h2 className="text-sm font-mono text-amber-tactical mb-4 uppercase">Заявки на модерацию ({pendingContracts.length})</h2>
        {pendingContracts.length === 0 ? <p className="text-slate-500 text-sm">Нет новых заказов.</p> : (
          <div className="space-y-2">
            {pendingContracts.map(c => (
              <div key={c.id} className="tac-panel p-4 flex justify-between items-center border-l-4 border-amber-tactical">
                <div>
                  <p className="text-white font-bold">{c.title}</p>
                  <p className="text-xs text-slate-400">Автор: {c.client}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => onApprove(c)} className="tac-btn-primary !py-1.5 text-xs"><CheckCircle2 size={14}/> Одобрить</button>
                  <button onClick={() => setContracts([c, ...contracts]) /* заглушка */} className="hidden">...</button>
                  <button onClick={() => onApprove({ ...c, id: 'rejected' })} className="tac-btn-ghost !py-1.5 text-xs text-red-400 border-red-400/20">Отклонить</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Существующие списки */}
      <div className="grid lg:grid-cols-2 gap-6">
        <div className="tac-panel p-4">
          <h2 className="text-sm font-mono text-white mb-4">Опубликованные контракты</h2>
          <div className="space-y-2">
            {contracts.map(c => (
              <div key={c.id} className="flex justify-between items-center bg-white/5 p-2 rounded text-sm text-white">
                <span className="truncate pr-4">{c.title}</span>
                <button onClick={() => setContracts(contracts.filter(x => x.id !== c.id))} className="text-red-400 hover:text-red-300"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </div>
        <div className="tac-panel p-4">
          <h2 className="text-sm font-mono text-white mb-4">Актеры</h2>
          <div className="space-y-2">
            {actors.map(a => (
              <div key={a.id} className="flex justify-between items-center bg-white/5 p-2 rounded text-sm text-white">
                <span>{a.roblox_username}</span>
                <button onClick={() => setActors(actors.filter(x => x.id !== a.id))} className="text-red-400 hover:text-red-300"><Trash2 size={16}/></button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}