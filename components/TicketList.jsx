// src/components/TicketList.jsx
import React from 'react'
import { Link } from 'react-router-dom'

function PriBadge({ v }) {
  const up = String(v || '').toUpperCase()
  if (up === 'ALTA')   return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-100">ALTA</span>
  if (up === 'MÉDIA' || up === 'MEDIA')  return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100">MÉDIA</span>
  return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">BAIXA</span>
}
function StaBadge({ v }) {
  const up = String(v || '').toUpperCase()
  if (up === 'PENDENTE')  return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-100">PENDENTE</span>
  if (up === 'RESOLVIDO') return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-slate-50 text-slate-700 border border-slate-200">RESOLVIDO</span>
  if (up === 'FECHADO')   return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200">FECHADO</span>
  return <span className="inline-block text-[11px] px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-100">ABERTO</span>
}

export default function TicketList({
  title = 'Meus Tickets',
  query,
  setQuery,
  items = [],
  selectedId,
  onSelect,
  unreadMap = {},       // { [id]: true }
}) {
  return (
    <div className="w-72 border-r border-black/10 bg-white/70 backdrop-blur-md flex flex-col min-h-0">
      {/* header */}
      <div className="h-12 px-3 border-b border-black/10 flex items-center justify-between shrink-0">
        <h2 className="text-sm font-semibold text-zinc-900 truncate">{title}</h2>
        <Link
          to="/new"
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-black text-white hover:bg-black/90 text-sm leading-none"
          title="Criar novo ticket"
        >
          <ion-icon name="add-outline" class="w-4 h-4"></ion-icon>
          <span>Novo</span>
        </Link>
      </div>

      {/* busca estilo iOS */}
      <div className="p-3 border-b border-black/10 shrink-0">
        <div className="flex items-center gap-2 rounded-full h-9 px-3 bg-[#f1f1f4] shadow-inner">
          <ion-icon name="search-outline" class="w-4 h-4 text-zinc-500"></ion-icon>
          <input
            className="w-full bg-transparent outline-none text-sm placeholder:text-zinc-500"
            placeholder="Buscar"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
      </div>

      {/* lista */}
      <div className="flex-1 min-h-0 overflow-y-auto nice-scroll">
        {items.length === 0 && (
          <div className="p-4 text-sm text-zinc-500">
            Nenhum ticket encontrado. <Link to="/new" className="underline">Criar</Link>
          </div>
        )}

        {items.map((t) => {
          const active = t.id === selectedId
          const unread = !!unreadMap[String(t.id)]
          return (
            <button
              key={t.id}
              onClick={() => onSelect(t.id)}
              className={`w-full text-left px-3 py-3 border-b border-black/10 ${
                active ? 'bg-black/5' : 'hover:bg-black/[.04]'
              }`}
            >
              <div className="flex items-start gap-2">
                <div className="min-w-0 flex-1">
                  <div className={`text-sm truncate ${unread ? 'font-semibold' : 'font-medium'}`}>
                    {t.title}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <PriBadge v={t.priority} />
                    <StaBadge v={t.status} />
                  </div>
                </div>

                <div className={`text-xs whitespace-nowrap ${unread ? 'text-zinc-700' : 'text-zinc-500'}`}>
                  {new Date(t.createdAt || t.updatedAt).toLocaleDateString()}
                </div>
              </div>
            </button>
          )
        })}
      </div>
    </div>
  )
}
