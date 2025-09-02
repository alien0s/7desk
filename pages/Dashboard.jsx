//Dashboard.jsx
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../src/context/AuthContext.jsx'
import { api, getToken, API } from '../src/api/client.js'
import Sidebar from '../components/Sidebar.jsx'
import TicketList from '../components/TicketList.jsx'
import Conversation from '../components/Conversation.jsx'
import TicketDetails from '../components/TicketDetails.jsx'

export default function Dashboard() {
  const { user } = useAuth()

  const [q, setQ] = useState('')
  const [list, setList] = useState({ items: [], total: 0 })
  const [selectedId, setSelectedId] = useState(null)
  const [fullTicket, setFullTicket] = useState(null)
  const [collapsed, setCollapsed] = useState(false)

  // ---------------- Unread (não lidos) com persistência ----------------
  const UNREAD_KEY = user?.id ? `unread_v1::u${user.id}` : 'unread_v1::anon'
  const [unreadMap, setUnreadMap] = useState(() => {
    try { return JSON.parse(localStorage.getItem(UNREAD_KEY) || '{}') } catch { return {} }
  })
  useEffect(() => {
    try { localStorage.setItem(UNREAD_KEY, JSON.stringify(unreadMap)) } catch {}
  }, [UNREAD_KEY, unreadMap])

  const unreadCount = Object.keys(unreadMap).length
  const markUnread = (ticketId) =>
    setUnreadMap((m) => (m[ticketId] ? m : { ...m, [ticketId]: true }))
  const clearUnread = (ticketId) =>
    setUnreadMap((m) => {
      if (!m[ticketId]) return m
      const copy = { ...m }
      delete copy[ticketId]
      return copy
    })

  // -------- helpers p/ notificação e reordenação ----------
  function getTid(payload) {
    return [
      payload?.ticketId,
      payload?.ticket_id,
      payload?.comment?.ticketId,
      payload?.comment?.ticket_id,
      payload?.comment?.ticket?.id,
    ].find((v) => v != null)
  }
  function getAuthorId(payload) {
    return [
      payload?.comment?.authorId,
      payload?.comment?.author_id,
      payload?.authorId,
      payload?.author_id,
    ].find((v) => v != null)
  }
  function bumpTicket(tid, when) {
    setList((prev) => {
      const items = Array.isArray(prev?.items) ? [...prev.items] : []
      const i = items.findIndex((t) => Number(t.id) === Number(tid))
      if (i === -1) return prev
      const updated = { ...items[i], updatedAt: when || new Date().toISOString() }
      items.splice(i, 1)
      items.unshift(updated)
      return { ...prev, items }
    })
  }

  // NOTIFICAÇÕES GLOBAIS (todos os tickets deste usuário)
  useEffect(() => {
    if (!user?.id) return
    const base  = API
    const token = getToken()
    const es = new EventSource(`${base}/events?token=${encodeURIComponent(token)}`)

    function onGlobalComment(e) {
      try {
        const payload  = JSON.parse(e.data) // { ticketId, comment: {...} }
        const tid      = getTid(payload)
        const authorId = getAuthorId(payload)
        if (!tid) return

        if (Number(tid) !== Number(selectedId) && Number(authorId) !== Number(user.id)) {
          markUnread(String(tid))
          bumpTicket(tid, payload?.comment?.createdAt)
        }
      } catch {}
    }

    es.addEventListener('comment', onGlobalComment)
    es.onerror = () => {}

    return () => {
      es.removeEventListener('comment', onGlobalComment)
      es.close()
    }
  }, [user?.id, selectedId])

  // -------- cache de tickets (memória + localStorage) --------
  const memCache = useRef({})
  const TTL = 60000
  const cacheKey = (query) =>
    `tickets_cache_v1::u${user?.id || 'anon'}::${(query || '').trim().toLowerCase()}`
  function readCache(query) {
    const k = cacheKey(query)
    if (memCache.current[k]) return memCache.current[k]
    try {
      const raw = localStorage.getItem(k)
      if (!raw) return null
      const parsed = JSON.parse(raw)
      memCache.current[k] = parsed
      return parsed
    } catch { return null }
  }
  function writeCache(query, data) {
    const k = cacheKey(query)
    const v = { ts: Date.now(), data }
    memCache.current[k] = v
    try { localStorage.setItem(k, JSON.stringify(v)) } catch {}
  }
  function normalizeList(r) {
    const items = Array.isArray(r?.items) ? r.items : Array.isArray(r) ? r : []
    const total =
      typeof r?.total === 'number'
        ? r.total
        : Array.isArray(r?.items)
          ? r.items.length
          : Array.isArray(r)
            ? r.length
            : 0
    return { items, total }
  }
  async function loadList({ preferCache = true } = {}) {
    const cached = readCache(q); const now = Date.now()
    if (preferCache && cached && now - cached.ts < TTL) {
      setList(normalizeList(cached.data))
      api(`/tickets?search=${encodeURIComponent(q)}`)
        .then(r => { writeCache(q, r); setList(normalizeList(r)) })
        .catch(() => {})
      return
    }
    const r = await api(`/tickets?search=${encodeURIComponent(q)}`)
    writeCache(q, r)
    setList(normalizeList(r))
  }

  // carregar lista
  useEffect(() => { loadList().catch(console.error) }, [q])

  // selecionar primeiro item quando lista muda
  const items = list.items || []
  useEffect(() => {
    if (!selectedId && items.length) setSelectedId(items[0].id)
  }, [items, selectedId])

  // cache de detalhes por ticket (memória)
  const detailsCache = useRef(new Map())

  useEffect(() => {
    if (!selectedId) return

    // mostra cache se existe
    if (detailsCache.current.has(selectedId)) {
      setFullTicket(detailsCache.current.get(selectedId))
    } else {
      setFullTicket(null)
    }

    // busca em background e atualiza
    let alive = true
    api(`/tickets/${selectedId}`)
      .then((r) => {
        if (!alive) return
        detailsCache.current.set(selectedId, r)
        setFullTicket(r)
        clearUnread(String(selectedId))
      })
      .catch(console.error)

    return () => { alive = false }
  }, [selectedId])

  // ---- SSE do ticket aberto (comentários + typing)
  const seenCommentsRef = useRef(new Set())
const typingClearRef  = useRef(null)
const [typingUser, setTypingUser] = useState(null)


useEffect(() => { seenCommentsRef.current = new Set() }, [selectedId])

function pushCommentLocally(c) {
  if (!c || !c.id) return
  if (seenCommentsRef.current.has(c.id)) return
  seenCommentsRef.current.add(c.id)
  setFullTicket((ft) => {
    const tid = c.ticketId || c.ticket_id || selectedId
    if (!ft || ft.id !== tid) return ft
    return { ...ft, comments: [ ...(ft.comments || []), c ] }
  })
}


  useEffect(() => {
    if (!selectedId) return
    const base  = API
    const token = getToken()
    const es = new EventSource(`${base}/tickets/${selectedId}/stream?token=${encodeURIComponent(token)}`)

    function ingestComment(c) {
      if (!c || !c.id) return
      if (seenCommentsRef.current.has(c.id)) return
      seenCommentsRef.current.add(c.id)
      setFullTicket((ft) => {
        if (!ft || ft.id !== selectedId) return ft
        return { ...ft, comments: [ ...(ft.comments || []), c ] }
      })
    }

    function onComment(e) {
      try {
        const c = JSON.parse(e.data)
        pushCommentLocally(c)
        // se quem digitava acabou de enviar mensagem, some o indicador
        setTypingUser((tu) => (tu && Number(tu.id) === Number(c.authorId) ? null : tu))
        bumpTicket(c.ticketId || c.ticket_id || selectedId, c.createdAt)
        clearUnread(String(c.ticketId || c.ticket_id || selectedId))
      } catch {}
    }

function onTyping(e) {
  try {
    const msg = JSON.parse(e.data)
    if (!msg) return

    // não mostra “digitando” quando o evento é do próprio usuário
    if (Number(msg.userId) === Number(user?.id)) return

    if (msg.typing) {
      setTypingUser({
        id: msg.userId,
        name: msg.name,
        avatar_url: msg.avatarUrl || null,
      })
      clearTimeout(typingClearRef.current)
      typingClearRef.current = setTimeout(() => setTypingUser(null), 1200)
    } else {
      setTypingUser(null)
    }
  } catch {}
}


    es.addEventListener('comment', onComment)
    es.addEventListener('typing', onTyping)
    es.onerror = () => {}

    return () => {
      es.removeEventListener('comment', onComment)
      es.removeEventListener('typing', onTyping)
      es.close()
    }
  }, [selectedId, user?.id])

  // cria comentário
  async function addComment(body) {
  try {
    const c = await api(`/tickets/${selectedId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    })
    // atualiza imediatamente a conversa
    pushCommentLocally(c)        // marca no seenCommentsRef e evita duplicar quando o SSE chegar
    return c // <-- importante: retorna o comentário para o Conversation poder "await"
  } catch (e) {
    // exponha o erro para o Conversation exibir
    throw e
  }
}


  async function closeTicket() {
    await api(`/tickets/${selectedId}`, { method: 'PATCH', body: JSON.stringify({ status: 'FECHADO' }) })
    const fresh = await api(`/tickets/${selectedId}`)
    setFullTicket(fresh)
    const r = await api(`/tickets?search=${encodeURIComponent(q)}`)
    writeCache(q, r)
    setList(normalizeList(r))
  }

  // typing pulse
  const typingUsersRef  = useRef(new Set())
  const typingTimersRef = useRef(new Map())
  function sendTyping(flag) {
    if (!selectedId) return
    const now  = Date.now()
    const base = API
    const token = getToken()
    if (flag) {
      if (!typingUsersRef.current.has('me') || now - (typingTimersRef.current.get('last') || 0) > 1000) {
        typingUsersRef.current.add('me')
        typingTimersRef.current.set('last', now)
        fetch(`${base}/tickets/${selectedId}/typing`, {
          method:'POST',
          headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
          body: JSON.stringify({ typing:true })
        }).catch(()=>{})
      }
      clearTimeout(typingTimersRef.current.get('stop'))
      const t = setTimeout(() => sendTyping(false), 1500)
      typingTimersRef.current.set('stop', t)
      return
    }
    if (!typingUsersRef.current.has('me')) return
    typingUsersRef.current.delete('me')
    fetch(`${base}/tickets/${selectedId}/typing`, {
      method:'POST',
      headers: { 'Content-Type':'application/json', Authorization:`Bearer ${token}` },
      body: JSON.stringify({ typing:false })
    }).catch(()=>{})
  }

  const selected = useMemo(
    () => items.find((t) => t.id === selectedId) || null,
    [items, selectedId]
  )

  return (
    <div className="h-screen min-h-0 w-full grid" style={{ gridTemplateColumns: 'auto auto 1fr auto' }}>
      <Sidebar
        active="tickets"
        badgeCount={unreadCount}
        collapsed={collapsed}
        onToggle={() => setCollapsed(v => !v)}
      />
      <TicketList
        query={q}
        setQuery={setQ}
        items={items}
        selectedId={selectedId}
        onSelect={setSelectedId}
        unreadMap={unreadMap}
      />
      <Conversation
        ticket={fullTicket || selected}
        onAddComment={addComment}
        onClose={closeTicket}
        typing={!!typingUser}
        typingUser={typingUser}
        onTypingPulse={sendTyping}
      />
      <TicketDetails ticket={fullTicket || selected} />
      <div className="absolute right-4 top-3 text-sm text-zinc-600">Olá, <b>{user?.name}</b></div>
    </div>
  )
}
