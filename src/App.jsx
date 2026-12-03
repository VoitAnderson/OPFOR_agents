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

const normalizeContract = (row) => ({
  ...row,
  briefing: row.briefing || row.description,
  description: row.briefing || row.description,
  client: row.client_name || row.client || 'Оператор',
  role: row.role_type || row.role || 'opfor',
  payment: { type: row.reward_type || 'free', amount: row.reward_amount || 0 },
  slots: { filled: row.spots_filled || 0, total: row.spots_total || 1 },
  date: row.scheduled_at || row.created_at,
})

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

  const loadAllData = async () => {
    if (!supabase) return
    const [{ data: cData }, { data: pData }, { data: aData }] = await Promise.all([
      supabase.from('contracts').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').in('role', ['actor', 'both']),
      supabase.from('applications').select('*').order('created_at', { ascending: false }),
    ])
    const all = (cData || []).map(normalizeContract)
    setContracts(all.filter(c => c.status === 'open' || c.status === 'completed'))
    setPendingContracts(all.filter(c => c.status === 'pending'))
    setActors(pData || [])
    setApplications(aData || [])
  }

  useEffect(() => {
    loadAllData()

    if (!supabase) return
    const sub = supabase
      .channel('public-contracts-sync')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'contracts' }, () => {
        loadAllData()
      })
      .subscribe()

    return () => { supabase.removeChannel(sub) }
  }, [user?.id])

  const handleCreate = async (payload) => {
    if (!supabase || !user) return setAuthPrompt(true)

    const { error } = await supabase.from('contracts').insert({
      client_id: user.id,
      client_name: user.discord_username,
      title: payload.title,
      briefing: payload.briefing || payload.description,
      role_type: payload.role || 'opfor',
      spots_total: payload.slots?.total ?? 5,
      reward_type: payload.payment?.type === 'robux' ? 'robux' : 'free',
      reward_amount: payload.payment?.amount || 0,
      location: payload.location || 'Приватный сервер BRM5',
      scheduled_at: payload.date || null,
      status: 'pending',
    })

    if (error) return showToast('Ошибка создания заказа: ' + error.message, 'error')
    showToast('Контракт отправлен на модерацию!', 'success')

    const { count } = await supabase.from('contracts').select('id', { count: 'exact', head: true }).eq('client_id', user.id)
    if (await checkClientPromotion(count || 0)) {
      showToast('За 4+ контракта вам присвоено звание ЗАКАЗЧИКА!', 'success')
      sendNotification(user.id, 'Повышение ранга!', 'За публикацию 4+ контрактов вам присвоено звание ЗАКАЗЧИКА.', 'success')
    }

    await loadAllData()
    setTab('client_orders')
  }

  const handleApprove = async (contract) => {
    if (!supabase) return
    const { error } = await supabase.from('contracts').update({ status: 'open' }).eq('id', contract.id)
    if (error) return showToast(error.message, 'error')

    showToast('Контракт одобрен и опубликован!', 'success')
    if (contract.client_id) {
      sendNotification(contract.client_id, 'Контракт опубликован', `Ваш заказ «${contract.title}» прошёл модерацию и виден всем актёрам.`, 'success')
    }
    loadAllData()
  }

  const handleReject = async (contractId) => {
    if (!supabase) return
    const target = [...pendingContracts, ...contracts].find(c => String(c.id) === String(contractId))
    const { error } = await supabase.from('contracts').delete().eq('id', contractId)
    if (error) return showToast(error.message, 'error')

    showToast('Контракт удалён', 'info')
    if (target?.client_id) {
      sendNotification(target.client_id, 'Контракт отклонён', `Ваш заказ «${target.title}» был отклонён модератором.`, 'error')
    }
    loadAllData()
  }
  const submitApplication = async ({ contract, gear, message }) => {
    if (!supabase || !user) return

    const filled = contract.slots?.filled ?? contract.spots_filled ?? 0
    const total = contract.slots?.total ?? contract.spots_total ?? 1
    if (filled >= total) return showToast('Все места уже заняты!', 'error')

    const { error } = await supabase.from('applications').insert({
      contract_id: contract.id,
      actor_id: user.id,
      actor_name: user.discord_username,
      actor_roblox: user.roblox_username || null,
      gear_listed: gear,
      message,
      status: 'pending',
    })

    if (error) {
      if (error.code === '23505') return showToast('Вы уже откликнулись на этот контракт!', 'error')
      return showToast(error.message, 'error')
    }

    await supabase.rpc('sync_contract_spots', { target_contract_id: contract.id })

    showToast('Вы записаны на операцию! Заявка отправлена командиру.', 'success')
    if (contract.client_id) {
      sendNotification(contract.client_id, 'Новый отклик на заказ', `Игрок ${user.discord_username} откликнулся на ваш контракт «${contract.title}».`, 'info')
    }
    loadAllData()
  }

  const handleUpdateAppStatus = async (appId, status) => {
    if (!supabase) return
    const { error } = await supabase.from('applications').update({ status }).eq('id', appId)
    if (error) return showToast(error.message, 'error')

    const targetApp = applications.find(a => String(a.id) === String(appId))
    if (targetApp) {
      await supabase.rpc('sync_contract_spots', { target_contract_id: targetApp.contract_id })
      const targetContract = contracts.find(c => String(c.id) === String(targetApp.contract_id))

      sendNotification(
        targetApp.actor_id,
        status === 'accepted' ? 'Вы приняты в операцию!' : 'Отклик отклонён',
        status === 'accepted'
          ? `Заказчик утвердил вашу кандидатуру на «${targetContract?.title || 'контракт'}». Откройте «Отклики» -> Чат отряда.`
          : `Заказчик отклонил ваш отклик на «${targetContract?.title || 'контракт'}».`,
        status === 'accepted' ? 'success' : 'warning'
      )
    }

    showToast(status === 'accepted' ? 'Актёр принят в отряд!' : 'Отклик отклонён, место освобождено', status === 'accepted' ? 'success' : 'info')
    loadAllData()
  }

  const handleCompleteContract = async (contractId) => {
    if (!supabase) return
    await supabase.from('contracts').update({ status: 'completed' }).eq('id', contractId)

    const acceptedActors = applications
      .filter(a => String(a.contract_id) === String(contractId) && a.status === 'accepted')
      .map(a => a.actor_id)

    if (acceptedActors.length > 0) {
      await supabase.rpc('increment_completed_orders', { actor_ids: acceptedActors })
      const targetContract = contracts.find(c => String(c.id) === String(contractId))
      for (const actorId of acceptedActors) {
        sendNotification(actorId, 'Операция завершена!', `Контракт «${targetContract?.title || 'Операция'}» успешно выполнен (+1 в статистику).`, 'success')
      }
    }

    showToast('Операция завершена! Статистика актёров обновлена.', 'success')
    loadAllData()
  }

  return (
    <div className="min-h-screen flex flex-col relative bg-transparent overflow-x-hidden">
      <div
        className="fixed inset-0 z-0 pointer-events-none bg-no-repeat bg-right-top bg-contain opacity-15"
        style={{ backgroundImage: "url('/logo.png')" }}
      />
      <div className="fixed inset-0 z-0 pointer-events-none bg-gradient-to-r from-[#080908] via-[#080908]/85 to-transparent" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Navbar tab={tab} setTab={setTab} onLink={() => setLinkOpen(true)} onApplyActor={() => setActorModalOpen(true)} />

        <main className="flex-1">
          {tab === 'board' && (
            <Board
              contracts={contracts.filter(c => c.status === 'open')}
              myApps={applications.filter(a => a.actor_id === user?.id)}
              actors={actors}
              onApply={(c) => user ? setApplyTarget(c) : setAuthPrompt(true)}
              onCreate={() => setTab('create')}
            />
          )}
          {tab === 'create' && <CreateForm onCreate={handleCreate} onRequireAuth={() => setAuthPrompt(true)} />}
          {tab === 'client_orders' && (
            <ClientOrders
              contracts={contracts}
              pendingContracts={pendingContracts}
              applications={applications}
              onUpdateAppStatus={handleUpdateAppStatus}
              onCompleteContract={handleCompleteContract}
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
              setContracts={() => {}}
              pendingContracts={pendingContracts}
              onApprove={handleApprove}
              onReject={handleReject}
              onRolesUpdated={loadAllData}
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
