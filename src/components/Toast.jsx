import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

export default function Toast({ toasts, removeToast }) {
  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-3 pointer-events-none">
      {toasts.map(t => (
        <div 
          key={t.id} 
          className={`pointer-events-auto flex items-start gap-3 p-4 rounded shadow-2xl border backdrop-blur-md min-w-[300px] max-w-[400px] animate-slide-in
            ${t.type === 'success' ? 'bg-emerald-950/80 border-emerald-500/40 text-emerald-200' : 
              t.type === 'error' ? 'bg-red-950/80 border-red-500/40 text-red-200' : 
              'bg-ink-800/90 border-white/10 text-slate-200'}`}
        >
          <div className="shrink-0 mt-0.5">
            {t.type === 'success' && <CheckCircle2 size={18} className="text-emerald-400" />}
            {t.type === 'error' && <AlertTriangle size={18} className="text-red-400" />}
            {t.type === 'info' && <Info size={18} className="text-olive-light" />}
          </div>
          <div className="flex-1 text-sm font-medium leading-snug">{t.message}</div>
          <button onClick={() => removeToast(t.id)} className="shrink-0 text-white/40 hover:text-white transition-colors">
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  )
}