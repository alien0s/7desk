import React, { useEffect, useRef, useState } from 'react'
import Avatar from './Avatar.jsx'

export default function Conversation({
  ticket,
  onAddComment,
  onClose,
  typing = false,
  typingUser = null,
  onTypingPulse = () => {},
}) {
  const [msg, setMsg] = useState('')
  const [sending, setSending] = useState(false)
  const [err, setErr] = useState('')
  const listRef = useRef(null)
  const taRef   = useRef(null)
  const closed  = String(ticket?.status || '').toUpperCase() === 'FECHADO'

  // ---- novo: guardamos ticket anterior e qtd anterior p/ decidir animação
  const prevTicketIdRef = useRef(null)
  const prevCountRef    = useRef(0)
  // controles de scroll/anim
  const justChangedRef  = useRef(false)

  const comments = ticket?.comments || []
  const count    = comments.length



  // helper: rolar pro fim (instantâneo ou suave)
  function scrollToBottom({ instant = false } = {}) {
  const el = listRef.current
  if (!el) return
  if (instant) {
    // força scroll instantâneo ignorando qualquer CSS "scroll-behavior: smooth"
    const prev = el.style.scrollBehavior
    el.style.scrollBehavior = 'auto'
    el.scrollTop = el.scrollHeight + 200
    requestAnimationFrame(() => { el.style.scrollBehavior = prev || '' })
  } else {
    el.scrollTo({ top: el.scrollHeight + 200, behavior: 'smooth' })
  }
}

// 1) Troca de ticket → posiciona no fim SEM animação
useEffect(() => {
  if (!ticket?.id) return
  const changed = prevTicketIdRef.current !== ticket.id
  if (changed) {
    prevTicketIdRef.current = ticket.id
    prevCountRef.current = (ticket.comments || []).length
    justChangedRef.current = true  // evita animar a primeira atualização de contagem
    scrollToBottom({ instant: true })
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [ticket?.id])

// 2) Chegou nova mensagem no MESMO ticket → anima suavemente
useEffect(() => {
  if (!ticket?.id) return
  const comments = ticket.comments || []
  const count = comments.length
  const sameTicket = prevTicketIdRef.current === ticket.id

  if (sameTicket) {
    if (justChangedRef.current) {
      // primeira atualização após trocar de ticket (por ex. carregou do servidor)
      prevCountRef.current = count
      justChangedRef.current = false
    } else if (count > prevCountRef.current) {
      // de fato chegou mensagem nova → scroll suave
      scrollToBottom({ instant: false })
      prevCountRef.current = count
    } else {
      prevCountRef.current = count
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [ticket?.comments?.length])


  // 3) Se aparecer "digitando", mantemos o scroll suave
  useEffect(() => {
    if (!listRef.current) return
    if (typing) scrollToBottom({ smooth: true })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typing])

  function autoGrow(el) {
    if (!el) return
    el.style.height = 'auto'
    const max = 160
    el.style.height = Math.min(el.scrollHeight, max) + 'px'
  }

  if (!ticket) {
    return <div className="flex-1 min-w-0 grid place-items-center text-zinc-500">Selecione um ticket</div>
  }

  async function send() {
    const body = msg.trim()
    if (!body || closed || sending) return
    try {
      setSending(true)
      setErr('')
      await onAddComment(body)
      setMsg('')
      onTypingPulse(false)
      requestAnimationFrame(() => { if (taRef.current) taRef.current.style.height = '38px' })
      // garante scroll suave pro fim
      scrollToBottom({ smooth: true })
    } catch (e) {
      setErr(e?.message || 'Falha ao enviar a mensagem')
    } finally {
      setSending(false)
    }
  }

  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send()
    }
  }

  // Deve animar só a última mensagem quando count aumentou?
  const shouldAnimateLast =
    prevTicketIdRef.current === ticket.id && count > Math.max(prevCountRef.current, 0)

  return (
    <div className="flex-1 min-w-0 min-h-0 flex flex-col bg-white">
      {/* header */}
      <div className="px-3 h-12 border-b border-black/10 flex items-center gap-2">
        <div className="font-medium truncate">#{ticket.id} — {ticket.title}</div>
        <div className="ml-auto flex items-center gap-2">
          <span className="text-xs text-zinc-600">{ticket.priority} · {ticket.status}</span>
          <button
            onClick={onClose}
            disabled={closed}
            className={`px-3 py-1.5 text-sm rounded-lg text-white ${closed ? 'bg-emerald-400/50 cursor-not-allowed' : 'bg-emerald-600 hover:bg-emerald-700'}`}
            title={closed ? 'Ticket já está fechado' : 'Fechar ticket'}
          >
            Fechar ticket
          </button>
        </div>
      </div>

      {/* mensagens (classe msg-list dá scroll suave do CSS) */}
      <div ref={listRef} className="msg-list flex-1 min-h-0 overflow-y-auto nice-scroll p-4 space-y-3">
        {comments.length ? null : (
          <div className="text-sm text-zinc-500">Sem comentários ainda.</div>
        )}

        {comments.map((c, idx) => {
          const isLast = idx === comments.length - 1
          const animate = isLast && shouldAnimateLast
          return (
            <div
              key={c.id}
              className={`flex gap-3 ${animate ? 'msg-item' : ''}`}
              {...(animate ? { 'data-enter': '1' } : {})}
            >
              <Avatar user={c.author} className="w-8 h-8" />
              <div>
                <div className="text-sm">
                  <b>{c.author?.name || 'Usuário'}</b>{' '}
                  <span className="text-zinc-500 text-xs">· {new Date(c.createdAt).toLocaleString()}</span>
                </div>
                <div className="text-sm whitespace-pre-wrap">{c.body}</div>
              </div>
            </div>
          )
        })}

        {typing && (
          <div className="typing-bubble flex gap-3 items-center">
            {typingUser ? <Avatar user={typingUser} className="w-8 h-8" /> : <div className="w-8 h-8 rounded-full bg-zinc-200" />}
            <img src="/typing.gif" alt="digitando..." className="h-6 opacity-80" />
          </div>
        )}
      </div>

      {/* erro da tentativa anterior */}
      {err && <div className="px-4 text-sm text-rose-600">{err}</div>}

      {/* composer */}
      <div className="p-3 border-t border-black/10 bg-white/70 backdrop-blur">
        <div className={`relative flex items-center rounded-lg border border-black/10 ${closed ? 'opacity-60' : ''}`}>
          <textarea
            ref={taRef}
            rows={1}
            className="flex-1 h-[38px] px-3 py-2 outline-none resize-none rounded-lg leading-5"
            style={{ overflowY: 'auto' }}
            placeholder={closed ? 'Ticket fechado' : 'Escreva uma mensagem…'}
            value={msg}
            disabled={closed || sending}
            onChange={(e) => { setMsg(e.target.value); onTypingPulse(true); autoGrow(e.target) }}
            onInput={(e) => autoGrow(e.target)}
            onKeyDown={onKeyDown}
          />
          <button
            onClick={send}
            disabled={closed || !msg.trim() || sending}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-md hover:bg-black/5 disabled:opacity-50"
            title="Enviar"
          >
            <ion-icon name="send" class="w-5 h-5 block text-zinc-800"></ion-icon>
          </button>
        </div>
      </div>
    </div>
  )
}
