import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Board from './components/Board'
import Actors from './components/Actors'
import CreateForm from './components/CreateForm'
import Applications from './components/Applications'
import AdminPanel from './components/AdminPanel'
import Footer from './components/Footer'
import Toast from './components/Toast'
import { ApplyModal, LinkAccountsModal, AuthPromptModal } from './components/Modals'
import { useAuth } from './context/AuthContext'

export default function App() {
  const { user } = useAuth()
  const [tab, setTab] = useState('board')
  
  const [contracts, setContracts] = useState([])
  const [actors, setActors] = useState([])
  const [applications, setApplications] = useState([])
  
  const [applyTarget, setApplyTarget] = useState(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)

  const [toasts, setToasts] = useState([])
  const showToast = (message, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }
  const removeToast = (id) => setToasts(prev => prev.filter(t => t.id !== id))

  // --- Логика для 3D-фона ---
  const [mouse, setMouse] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e) => {
      // Нормализуем координаты от -0.5 до 0.5
      const x = (e.clientX / window.innerWidth) - 0.5
      const y = (e.clientY / window.innerHeight) - 0.5
      setMouse({ x, y })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])
  // ---------------------------

  useEffect(() => {
    const savedCtrs = JSON.parse(localStorage.getItem('brm5_ctrs') || '[]')
    const savedActors = JSON.parse(localStorage.getItem('brm5_actors') || '[]')
    const savedApps = JSON.parse(localStorage.getItem('brm5_apps') || '[]')
    setContracts(savedCtrs)
    setActors(savedActors)
    setApplications(savedApps)
  }, [])

  const updateContracts = (newCtrs) => { setContracts(newCtrs); localStorage.setItem('brm5_ctrs', JSON.stringify(newCtrs)) }
  const updateActors = (newActors) => { setActors(newActors); localStorage.setItem('brm5_actors', JSON.stringify(newActors)) }
  const updateApps = (newApps) => { setApplications(newApps); localStorage.setItem('brm5_apps', JSON.stringify(newApps)) }

  const requireAuth = () => {
    if (!user) { setAuthPrompt(true); return false }
    return true
  }

  const handleApply = (contract) => {
    if (!requireAuth()) return
    setApplyTarget(contract)
  }

  const submitApplication = ({ contract, gear, message }) => {
    if (!user) return
    const exists = applications.some(a => a.contract_id === contract.id && a.actor_id === user.id)
    if (exists) { showToast('Вы уже откликнулись на этот контракт!', 'error'); return }

    updateApps([{
      id: `app-${Date.now()}`,
      contract_id: contract.id,
      actor_id: user.id,
      message,
      gear_listed: gear,
      status: 'pending',
      created_at: new Date().toISOString(),
    }, ...applications])
    showToast('Заявка успешно отправлена!', 'success')
  }

  const handleCreate = (payload) => {
    const newContract = { ...payload, id: `ctr-${Date.now()}` }
    updateContracts([newContract, ...contracts])
    showToast('Контракт опубликован!', 'success')
    setTab('board')
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-ink-900 overflow-hidden">
      
      {/* 3D Топографический узор, реагирующий на мышь */}
      <div className="topo-container">
        <div 
          className="topo-layer"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='p' width='200' height='200' patternUnits='userSpaceOnUse'%3E%3Cpath d='M50 0 C 100 50, 150 50, 200 100 M0 50 C 50 100, 100 100, 150 150 M50 200 C 100 150, 150 150, 200 100' stroke='rgba(107,142,35,0.3)' stroke-width='1.5' fill='none'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23p)' /%3E%3C/svg%3E")`,
            transform: `translate(${mouse.x * 50}px, ${mouse.y * 50}px) rotateX(${mouse.y * 10}deg) rotateY(${mouse.x * -10}deg) scale(1.1)`
          }}
        />
      </div>

      {/* Контент сайта поверх фона */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar tab={tab} setTab={setTab} onLink={() => setLinkOpen(true)} />
        <main className="flex-1">
          {tab === 'board' && (
            <Board 
              contracts={contracts} 
              myApps={applications.filter(a => a.actor_id === user?.id)} 
              actors={actors}
              onApply={handleApply} 
              onCreate={() => setTab('create')} 
              mouse={mouse} // Передаем координаты мыши для параллакса картинки
            />
          )}
          {tab === 'create' && <CreateForm onCreate={handleCreate} onRequireAuth={() => setAuthPrompt(true)} />}
          {tab === 'actors' && <Actors actors={actors} onInvite={(a) => showToast(`Приглашение отправлено ${a.roblox_username}`, 'info')} />}
          {tab === 'apps' && <Applications apps={applications.filter(a => a.actor_id === user?.id)} contracts={contracts} onBack={() => setTab('board')} />}
          {tab === 'admin' && user?.isAdmin && <AdminPanel contracts={contracts} setContracts={updateContracts} actors={actors} setActors={updateActors} onBack={() => setTab('board')} />}
        </main>
        <Footer />
      </div>

      <Toast toasts={toasts} removeToast={removeToast} />

      <ApplyModal contract={applyTarget} open={!!applyTarget} onClose={() => setApplyTarget(null)} onSubmit={submitApplication} user={user} onRequireAuth={() => { setApplyTarget(null); setAuthPrompt(true) }} />
      <LinkAccountsModal open={linkOpen} onClose={() => setLinkOpen(false)} />
      <AuthPromptModal open={authPrompt} onClose={() => setAuthPrompt(false)} onLink={() => setLinkOpen(true)} />
    </div>
  )
}