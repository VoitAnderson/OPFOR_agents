import { Crosshair } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.07] bg-[#080908]/95 mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Crosshair size={14} className="text-olive-light" />
            <span className="font-mono text-xs font-bold text-slate-300 tracking-[0.16em] uppercase">BRM5 CASTING</span>
            <span className="font-mono text-[10px] text-slate-600">// RU COMMUNITY</span>
          </div>
          <p className="text-[11px] text-slate-500 max-w-xl leading-relaxed">
            Независимая платформа координации игроков. Проект не аффилирован с Platinum Five или Roblox Corporation.
          </p>
        </div>

        <div className="flex items-center gap-4 font-mono text-[10px] text-slate-500 uppercase shrink-0">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            DB: ONLINE
          </span>
          <span>© {new Date().getFullYear()}</span>
        </div>
      </div>
    </footer>
  )
}
