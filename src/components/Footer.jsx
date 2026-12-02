import { Crosshair } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.07] mt-10">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-4">
          <Crosshair size={16} className="text-olive-light" />
          <span className="font-mono text-xs text-slate-500 uppercase tracking-widest">BRM5 CASTING</span>
        </div>
        <p className="text-[11px] text-slate-600 max-w-2xl leading-relaxed">
          Фанатский проект сообщества. Не связан с Platinum Five или Roblox Corporation. Все контракты виртуальны, вся драма реальна.
        </p>
      </div>
    </footer>
  )
}