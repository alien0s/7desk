import React from 'react'
import Avatar from './Avatar.jsx'

export default function TicketDetails({ ticket }) {
  if (!ticket) {
    return (
      <aside className="w-80 border-l border-black/10 bg-white/70 backdrop-blur-md hidden lg:block">
        <div className="h-12 px-4 border-b border-black/10 font-medium flex items-center">Detalhes do ticket</div>
        <div className="p-4 text-sm text-zinc-500">Selecione um ticket</div>
      </aside>
    )
  }
  const requester = ticket.requester || { id: ticket.requesterId, name: `Usuário #${ticket.requesterId}` }

  return (
    <aside className="w-80 border-l border-black/10 bg-white/70 backdrop-blur-md hidden lg:block">
      <div className="h-12 px-4 border-b border-black/10 font-medium flex items-center">Detalhes do ticket</div>
      <div className="p-4 space-y-4">
        <div className="flex items-center gap-3">
          <Avatar user={requester} className="w-10 h-10" />
          <div>
            <div className="font-medium">{requester.name}</div>
            <div className="text-xs text-zinc-600">Solicitante</div>
          </div>
        </div>
        <div>
          <div className="text-xs text-zinc-600 mb-1">Descrição</div>
          <div className="text-sm whitespace-pre-wrap">{ticket.description}</div>
        </div>
      </div>
    </aside>
  )
}
