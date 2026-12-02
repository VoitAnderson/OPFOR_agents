import { ShieldCheck } from 'lucide-react'

export const VerifiedBadge = ({ className = '' }) => (
  <span className={`inline-flex items-center gap-1 text-[10px] font-mono uppercase tracking-wider text-emerald-400/90 ${className}`}>
    <ShieldCheck size={12} strokeWidth={2.4} /> Roblox Verified
  </span>
)

export const ProgressBar = ({ value, max, label }) => {
  const pct = Math.min(100, Math.round((value / Math.max(max, 1)) * 100))
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-mono text-[10.5px] uppercase tracking-wider text-slate-500">{label}</span>
        <span className="font-mono text-[11px] text-slate-300">{value}<span className="text-slate-600">/{max}</span></span>
      </div>
      <div className="h-1.5 w-full bg-ink-900 rounded-full overflow-hidden border border-white/5">
        <div className="h-full bg-gradient-to-r from-olive to-olive-light transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}

export const Avatar = ({ name, accent = 'from-olive-dark to-olive-light', size = 40 }) => {
  const initials = (name || '??').replace(/[^a-zA-Zа-яА-Я0-9]/g, '').slice(0, 2).toUpperCase()
  return (
    <div className={`shrink-0 rounded bg-gradient-to-br ${accent} flex items-center justify-center font-mono font-bold text-white/90 ring-1 ring-white/10`} style={{ width: size, height: size, fontSize: size * 0.34 }}>{initials}</div>
  )
}

export const Modal = ({ open, onClose, title, subtitle, children, width = 'max-w-lg' }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 overflow-y-auto">
      <div className="fixed inset-0 bg-ink-900/85 backdrop-blur-sm" onClick={onClose} />
      <div className={`relative w-full ${width} tac-panel clip-corner my-8`}>
        <div className="flex items-start justify-between gap-4 p-5 border-b border-white/[0.06]">
          <div>
            <h3 className="font-mono text-sm uppercase tracking-[0.16em] text-white">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors text-xl leading-none px-1">×</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

export const EmptyState = ({ icon: I, title, hint }) => (
  <div className="tac-panel clip-corner p-10 text-center">
    <I className="mx-auto text-slate-600 mb-3" size={32} />
    <p className="font-mono text-sm text-slate-400 uppercase tracking-wider">{title}</p>
    {hint && <p className="text-xs text-slate-600 mt-2">{hint}</p>}
  </div>
)