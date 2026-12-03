import { useState, useEffect } from 'react'
import Navbar from './components/Navbar'
import Board from './components/Board'
import Actors from './components/Actors'
import CreateForm from './components/CreateForm'
import Applications from './components/Applications'
import ClientOrders from './components/ClientOrders'
import LiveChat from './components/LiveChat'
import SupportFaq from './components/SupportFaq'
import AdminPanel from './components/AdminPanel'
import Footer from './components/Footer'
import Toast from './components/Toast'
import { ApplyModal, LinkAccountsModal, AuthPromptModal, ActorApplyModal } from './components/Modals'
import { useAuth } from './context/AuthContext'
import { supabase, sendNotification } from './lib/supabase'

export default function App() {
  const { user, checkClientPromotion } = useAuth()
  const [tab, setTab] = useState('board')
  const [contracts, setContracts] = useState([])
  const [pendingContracts, setPendingContracts] = useState([])
  const [actors, setActors] = useState([])
  const [applications, setApplications] = useState([])

  const [applyTarget, setApplyTarget] = useState(null)
  const [linkOpen, setLinkOpen] = useState(false)
  const [authPrompt, setAuthPrompt] = useState(false)
  const [actorModalOpen, setActorModalOpen] = useState(false)
  const [toasts, setToasts] = useState([])

  const showToast = (message, type = 'info') => {
    const id = Date.now()
    setToasts(prev => [...prev, { id, message, type }])
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 4000)
  }

  const loadActors = async () => {
    if (!supabase) return
    const { data } = await supabase.from('profiles').select('*').in('role', ['actor', 'both'])
    setActors(data?.length ? data : JSON.parse(localStorage.getItem('brm5_actors') || '[]'))
  }

  useEffect(() => {
    setContracts(JSON.parse(localStorage.getItem('brm5_contracts') || '[]'))
    setPendingContracts(JSON.parse(localStorage.getItem('brm5_pending') || '[]'))
    setApplications(JSON.parse(localStorage.getItem('brm5_apps') || '[]'))
    loadActors()
  }, [])

  const updateStore = (key, data, setter) => {
    setter(data)
    localStorage.setItem(key, JSON.stringify(data))
  }

  const handleCreate = async (payload) => {
    const newItem = {
      ...payload,
      id: `ctr-${Date.now()}`,
      client_id: user?.id || null,
      client: payload.client || user?.discord_username || 'Оператор',
    }
    const nextPending = [newItem, ...pendingContracts]
    updateStore('brm5_pending', nextPending, setPendingContracts)
    showToast('Контракт отправлен на модерацию!', 'success')

    if (user) {
      const total = [...contracts, ...nextPending].filter(c => c.client_id === user.id).length
      if (await checkClientPromotion(total)) {
        showToast('За 4+ контракта вам присвоено звание ЗАКАЗЧИКА!', 'success')
        sendNotification(user.id, 'Повышение ранга!', 'За публикацию 4+ контрактов вам присвоено звание ЗАКАЗЧИКА.', 'success')
      }
    }
    setTab('client_orders')
  }

  const handleApprove = (contract) => {
    updateStore('brm5_contracts', [contract, ...contracts], setContracts)
    updateStore('brm5_pending', pendingContracts.filter(c => String(c.id) !== String(contract.id)), setPendingContracts)
    showToast('Контракт одобрен и опубликован!', 'success')

    if (contract.client_id) {
      sendNotification(
        contract.client_id,
        'Контракт опубликован',
        `Ваш заказ «${contract.title}» прошёл модерацию и виден актёрам.`,
        'success'
      )
    }
  }

  const handleReject = (contractId) => {
    const target = pendingContracts.find(c => String(c.id) === String(contractId))
    const next = pendingContracts.filter(c => String(c.id) !== String(contractId))
    updateStore('brm5_pending', next, setPendingContracts)
    showToast('Контракт отклонён и удалён', 'info')

    if (target?.client_id) {
      sendNotification(
        target.client_id,
        'Контракт отклонён',
        `Ваш заказ «${target.title}» был отклонён модератором.`,
        'error'
      )
    }
  }

  const submitApplication = ({ contract, gear, message }) => {
    if (applications.some(a => String(a.contract_id) === String(contract.id) && a.actor_id === user.id)) {
      return showToast('Вы уже откликнулись!', 'error')
    }
    const newApp = {
      id: `app-${Date.now()}`,
      contract_id: contract.id,
      actor_id: user.id,
      actor_name: user.discord_username,
      actor_roblox: user.roblox_username || null,
      message,
      gear_listed: gear,
      status: 'pending',
      created_at: new Date().toISOString(),
    }
    updateStore('brm5_apps', [newApp, ...applications], setApplications)
    showToast('Заявка отправлена заказчику!', 'success')

    if (contract.client_id) {
      sendNotification(
        contract.client_id,
        'Новый отклик на заказ',
        `Игрок ${user.discord_username} откликнулся на ваш контракт «${contract.title}».`,
        'info'
      )
    }
  }

  const handleUpdateAppStatus = (appId, status) => {
    const nextApps = applications.map(a => (String(a.id) === String(appId) ? { ...a, status } : a))
    updateStore('brm5_apps', nextApps, setApplications)

    const targetApp = applications.find(a => String(a.id) === String(appId))
    if (targetApp) {
      const targetContract = contracts.find(c => String(c.id) === String(targetApp.contract_id))
      const acceptedCount = nextApps.filter(a => String(a.contract_id) === String(targetApp.contract_id) && a.status === 'accepted').length

      const nextContracts = contracts.map(c => {
        if (String(c.id) !== String(targetApp.contract_id)) return c
        const total = c.slots?.total ?? c.slots ?? 1
        return { ...c, slots: { filled: acceptedCount, total } }
      })
      updateStore('brm5_contracts', nextContracts, setContracts)

      sendNotification(
        targetApp.actor_id,
        status === 'accepted' ? 'Вы приняты в операцию!' : 'Отклик отклонён',
        status === 'accepted'
          ? `Заказчик утвердил вашу кандидатуру на «${targetContract?.title || 'контракт'}».`
          : `Заказчик отклонил ваш отклик на «${targetContract?.title || 'контракт'}».`,
        status === 'accepted' ? 'success' : 'warning'
      )
    }

    showToast(status === 'accepted' ? 'Актёр принят в операцию!' : 'Отклик отклонён', status === 'accepted' ? 'success' : 'info')
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-transparent overflow-x-hidden">
      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar tab={tab} setTab={setTab} onLink={() => setLinkOpen(true)} onApplyActor={() => setActorModalOpen(true)} />

        <main className="flex-1">
          {tab === 'board' && <Board contracts={contracts} myApps={applications.filter(a => a.actor_id === user?.id)} actors={actors} onApply={(c) => user ? setApplyTarget(c) : setAuthPrompt(true)} onCreate={() => setTab('create')} />}
          {tab === 'create' && <CreateForm onCreate={handleCreate} onRequireAuth={() => setAuthPrompt(true)} />}
          {tab === 'client_orders' && (
            <ClientOrders
              contracts={contracts}
              pendingContracts={pendingContracts}
              applications={applications}
              onUpdateAppStatus={handleUpdateAppStatus}
              onCreate={() => setTab('create')}
            />
          )}
          {tab === 'actors' && <Actors actors={actors} onInvite={(a) => showToast(`Приглашение для ${a.roblox_username || a.discord_username}`, 'info')} />}
          {tab === 'apps' && <Applications apps={applications.filter(a => a.actor_id === user?.id)} contracts={contracts} onBack={() => setTab('board')} />}
          {tab === 'chat' && <LiveChat />}
          {tab === 'support' && <SupportFaq showToast={showToast} />}
          {tab === 'admin' && user?.isMod && (
            <AdminPanel
              contracts={contracts}
              setContracts={(next) => updateStore('brm5_contracts', next, setContracts)}
              pendingContracts={pendingContracts}
              onApprove={handleApprove}
              onReject={handleReject}
              onRolesUpdated={loadActors}
              showToast={showToast}
              onBack={() => setTab('board')}
            />
          )}
        </main>

        <Footer />
      </div>

      {applyTarget && <ApplyModal contract={applyTarget} onClose={() => setApplyTarget(null)} onSubmit={(d) => { submitApplication(d); setApplyTarget(null) }} />}
      {linkOpen && <LinkAccountsModal onClose={() => setLinkOpen(false)} showToast={showToast} />}
      {authPrompt && <AuthPromptModal onClose={() => setAuthPrompt(false)} />}
      {actorModalOpen && <ActorApplyModal onClose={() => setActorModalOpen(false)} showToast={showToast} />}
      <Toast toasts={toasts} />
    </div>
  )
}
