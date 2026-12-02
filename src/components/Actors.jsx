import { useState, useRef } from 'react'
import { Star, Send, Users } from 'lucide-react'
import { Avatar, VerifiedBadge, EmptyState } from './UI'

export default function Actors({ actors = [], onInvite }) {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 animate-fade-up">
      <div className="mb-6">
        <h2 className="font-mono text-lg font-bold text-white uppercase">База актеров</h2>
        <p className="text-xs text-slate-500 mt-1">{actors.length} операторов в базе</p>
      </div>
      
      {actors.length === 0 ? (
        <EmptyState icon={Users} title="База пуста" hint="Как только игроки начнут регистрироваться, они появятся здесь." />
      ) : (
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          {actors.map(a => <ActorCard key={a.id} a={a} onInvite={onInvite} />)}
        </div>
      )}
    </section>
  )
}

function ActorCard({ a, onInvite }) {
  const cardRef = useRef(null)

  const handleMouseMove = (e) => {
    if (!cardRef.current) return
    const rect = cardRef.current.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const rotateX = ((y - rect.height / 2) / (rect.height / 2)) * -10
    const rotateY = ((x - rect.width / 2) / (rect.width / 2)) * 10
    cardRef.current.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`
    cardRef.current.style.boxShadow = '0 25px 50px -12px rgba(107,142,35,0.3)'
  }

  const handleMouseLeave = () => {
    if (!cardRef.current) return
    cardRef.current.style.transform = `perspective(1000px) rotateX(0) rotateY(0) scale3d(1, 1, 1)`
    cardRef.current.style.boxShadow = ''
  }

  return (
    <article ref={cardRef} onMouseMove={handleMouseMove} onMouseLeave={handleMouseLeave} className="tilt-card tac-panel clip-corner p-4 flex flex-col">
      <div className="flex gap-3 mb-3">
        <Avatar name={a.roblox_username || 'Player'} size={48} />
        <div className="flex-1">
          <p className="font-mono text-[13.5px] font-bold text-white">{a.roblox_username}</p>
          <p className="text-[11px] text-slate-500">@{a.discord_username}</p>
          {a.roblox_verified && <VerifiedBadge className="mt-1" />}
        </div>
        <div className="text-right">
          <p className="font-mono text-[13px] font-bold text-amber-tactical">{a.hourly_rate > 0 ? `${a.hourly_rate} R$` : 'Free'}</p>
        </div>
      </div>
      <p className="text-[12.5px] text-slate-500 line-clamp-2 mb-3">{a.bio}</p>
      <div className="flex gap-1.5 mb-4 flex-wrap">{(a.tags || []).map(t => <span key={t} className="tac-chip">{t}</span>)}</div>
      <div className="flex justify-between items-center mt-auto border-t border-white/[0.06] pt-3">
        <span className="text-[11px] font-mono text-slate-500"><Star size={12} className="inline text-amber-tactical mr-1"/>{a.completed_orders || 0} заказов</span>
        <button onClick={() => onInvite(a)} className="tac-btn-ghost !py-1.5 !px-3 text-[11px]"><Send size={12} /> Пригласить</button>
      </div>
    </article>
  )
}