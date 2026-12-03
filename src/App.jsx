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
  
  // approved - на главной, pending - на модерации
  const [contracts, setContracts] = useState([])
  const [pendingContracts, setPendingContracts] = useState([])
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

  useEffect(() => {
    setContracts(JSON.parse(localStorage.getItem('brm5_contracts') || '[]'))
    setPendingContracts(JSON.parse(localStorage.getItem('brm5_pending') || '[]'))
    setActors(JSON.parse(localStorage.getItem('brm5_actors') || '[]'))
    setApplications(JSON.parse(localStorage.getItem('brm5_apps') || '[]'))
  }, [])

  const updateStore = (key, data, setter) => {
    setter(data)
    localStorage.setItem(key, JSON.stringify(data))
  }

  const handleCreate = (payload) => {
    const newContract = { ...payload, id: `ctr-${Date.now()}` }
    updateStore('brm5_pending', [newContract, ...pendingContracts], setPendingContracts)
    showToast('Контракт отправлен на модерацию!', 'success')
    setTab('board')
  }

  const handleApprove = (contract) => {
    updateStore('brm5_contracts', [contract, ...contracts], setContracts)
    updateStore('brm5_pending', pendingContracts.filter(c => c.id !== contract.id), setPendingContracts)
    showToast('Контракт одобрен и опубликован!', 'success')
  }

  const handleApply = (contract) => {
    if (!user) { setAuthPrompt(true); return }
    setApplyTarget(contract)
  }

  const submitApplication = ({ contract, gear, message }) => {
    const exists = applications.some(a => a.contract_id === contract.id && a.actor_id === user.id)
    if (exists) { showToast('Вы уже откликнулись!', 'error'); return }

    updateStore('brm5_apps', [{
      id: `app-${Date.now()}`, contract_id: contract.id, actor_id: user.id, message, gear_listed: gear, status: 'pending', created_at: new Date().toISOString()
    }, ...applications], setApplications)
    showToast('Заявка отправлена!', 'success')
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-ink-900 overflow-hidden">
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar tab={tab} setTab={setTab} onLink={() => setLinkOpen(true)} />
        
        <main className="flex-1">
          {tab === 'board' && <Board contracts={contracts} myApps={applications.filter(a => a.actor_id === user?.id)} actors={actors} onApply={handleApply} onCreate={() => setTab('create')} />}
          {tab === 'create' && <CreateForm onCreate={handleCreate} onRequireAuth={() => setAuthPrompt(true)} />}
          {tab === 'actors' && <Actors actors={actors} onInvite={(a) => showToast(`Приглашение для ${a.roblox_username}`, 'info')} />}
          {tab === 'apps' && <Applications apps={applications.filter(a => a.actor_id === user?.id)} contracts={contracts} onBack={() => setTab('board')} />}
          {tab === 'admin' && user?.isAdmin && (
            <AdminPanel 
              contracts={contracts} setContracts={(d) => updateStore('brm5_contracts', d, setContracts)} 
              pendingContracts={pendingContracts} onApprove={handleApprove}
              actors={actors} setActors={(d) => updateStore('brm5_actors', d, setActors)} 
              onBack={() => setTab('board')} 
            />
          )}
        </main>
        <Footer />
      </div>

      <Toast toasts={toasts} removeToast={(id) => setToasts(prev => prev.filter(t => t.id !== id))} />
      <ApplyModal contract={applyTarget} open={!!applyTarget} onClose={() => setApplyTarget(null)} onSubmit={submitApplication} user={user} onRequireAuth={() => { setApplyTarget(null); setAuthPrompt(true) }} />
      <LinkAccountsModal open={linkOpen} onClose={() => setLinkOpen(false)} />
      <AuthPromptModal open={authPrompt} onClose={() => setAuthPrompt(false)} onLink={() => setLinkOpen(true)} />
    </div>
  )
}