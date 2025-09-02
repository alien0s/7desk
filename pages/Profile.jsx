// src/pages/Profile.jsx
import React, { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar.jsx'
import ProfileAvatarBox from '../components/ProfileAvatarBox.jsx'
import AdminPasswordBox from '../components/AdminPasswordBox.jsx'
import { useAuth } from '../src/context/AuthContext.jsx'
import { api } from '../src/api/client.js'

function useQueryId() {
  const loc = useLocation()
  const sp = useMemo(() => new URLSearchParams(loc.search), [loc.search])
  const v = sp.get('id')
  const n = Number(v)
  return Number.isInteger(n) && n > 0 ? n : null
}

export default function Profile() {
  const nav = useNavigate()
  const { user: me, updateUser } = useAuth()

  const qId = useQueryId()
  const isAdmin = String(me?.role || '').toUpperCase() === 'ADMIN'
  const viewingOther = Boolean(isAdmin && qId && qId !== me?.id)
  const targetId = viewingOther ? qId : me?.id

  // só o próprio usuário pode editar a própria foto
  const canEditAvatar = !viewingOther

  const [u, setU] = useState(null)
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [ticketsOpen, setTicketsOpen] = useState(null)

  useEffect(() => {
    if (!targetId) return
    let alive = true
    setLoading(true); setErr('')
    const p = viewingOther ? api(`/users/${targetId}`) : api(`/auth/me`)
    p.then(d => { if (alive) setU(d) })
     .catch(e => { if (alive) setErr(e.message || 'Erro ao carregar perfil') })
     .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [targetId, viewingOther])

  useEffect(() => {
    if (!targetId) return
    let alive = true
    api(`/tickets?status=ABERTO&requesterId=${targetId}`)
      .then(r => {
        if (!alive) return
        const total = typeof r?.total === 'number'
          ? r.total
          : Array.isArray(r?.items) ? r.items.length
          : Array.isArray(r) ? r.length : 0
        setTicketsOpen(total)
      })
      .catch(() => {})
    return () => { alive = false }
  }, [targetId])

  function onAvatarUpdated(url) {
    if (!viewingOther && typeof updateUser === 'function') {
      updateUser({ avatar_url: url })
    }
    setU(prev => prev ? { ...prev, avatar_url: url } : prev)
  }

  return (
    <div className="h-screen min-h-0 w-full grid" style={{ gridTemplateColumns: 'auto 1fr' }}>
      <Sidebar active={null} />

      <div className="min-h-0 flex flex-col bg-[#f5f5f7]">
        <header className="h-12 px-4 border-b border-black/10 bg-white/70 backdrop-blur-md flex items-center justify-between">
          <div className="inline-flex items-center gap-3">
            <button onClick={() => nav(-1)} className="px-2 py-1.5 rounded-lg hover:bg-black/5 text-sm" title="Voltar">
              ← Voltar
            </button>
            <h1 className="text-[15px] font-semibold">Perfil</h1>
          </div>
          <div className="text-sm text-ink/60"><Link to="/">Tickets</Link></div>
        </header>

        <main className="max-w-4xl w-full mx-auto px-4 py-6 min-h-0 flex-1">
          {loading && <div className="text-sm text-ink/50">Carregando…</div>}
          {err && <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">{err}</div>}

          {u && (
            <div className="space-y-6">
              <div className="flex items-center gap-6">
                <div className="shrink-0 transition-all duration-200">
                  <ProfileAvatarBox
                    user={u}
                    onUpdated={onAvatarUpdated}
                    canEdit={canEditAvatar}
                    size={144}
                  />
                </div>

                <div className="flex-1 min-w-0 transition-[opacity,transform] duration-200">
                  <div className="text-xl font-semibold truncate">{u.name}</div>
                  <div className="text-sm text-ink/60 truncate">{u.email}</div>
                  <div className="mt-3 flex items-center gap-6 text-sm">
                    <div><span className="font-semibold">{ticketsOpen ?? '—'}</span> tickets abertos</div>
                    <div className="text-ink/60">Função: <span className="font-medium">{String(u.role || '').toUpperCase()}</span></div>
                  </div>
                </div>
              </div>

              {isAdmin && <AdminPasswordBox userId={u.id} />}

              <section className="bg-white rounded-lg border border-black/10 p-4">
                <div className="text-sm font-medium mb-3">Dados</div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-ink/60 mb-1">Nome</label>
                    <input className="w-full rounded-lg border border-black/10 px-3 py-2 bg-black/5" value={u.name} readOnly />
                  </div>
                  <div>
                    <label className="block text-xs text-ink/60 mb-1">Email</label>
                    <input className="w-full rounded-lg border border-black/10 px-3 py-2 bg-black/5" value={u.email} readOnly />
                  </div>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}
