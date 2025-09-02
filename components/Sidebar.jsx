import React from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../src/context/AuthContext.jsx'
import UserMenu from './UserMenu.jsx'

export default function Sidebar({
  active = 'tickets',        // 'tickets' | 'dashboard' | 'users' | 'none'
  badgeCount = 0,
  showUsers = true,
  collapsed = false,         // rail recolhido
  onToggle = () => {},
}) {
  const { user } = useAuth()
  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN'
  const none = active === 'none' || active == null

  const COUNT = Number.isFinite(Number(badgeCount)) ? Number(badgeCount) : 0
  const HAS_BADGE = COUNT > 0
  const COUNT_LABEL = COUNT > 99 ? '99+' : String(COUNT)

  function Item({ to, icon, label, isActive, title }) {
    return (
      <Link to={to} title={title || label}>
        <div
          className={[
            'relative h-10 flex items-center rounded-lg text-sm transition-colors',
            collapsed ? 'justify-center px-2' : 'px-3 gap-2',
            isActive && !none ? 'bg-black/5' : 'hover:bg-black/[.04]',
          ].join(' ')}
        >
          <ion-icon name={icon} class="w-5 h-5 text-zinc-700"></ion-icon>
          {!collapsed && <span className="truncate text-zinc-800">{label}</span>}

          {HAS_BADGE && label === 'Tickets' && (
            collapsed ? (
              <span
                className="absolute -right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-5 h-5 rounded-full text-[11px] bg-orange-600 text-white ring-2 ring-white"
                aria-label={`${COUNT} novos tickets`}
              >
                {COUNT_LABEL.length > 2 ? '!' : COUNT_LABEL}
              </span>
            ) : (
              <span
                className="ml-auto inline-flex items-center justify-center min-w-[22px] h-5 px-1.5 rounded-full text-[11px] bg-orange-600 text-white"
                aria-label={`${COUNT} novos tickets`}
              >
                {COUNT_LABEL}
              </span>
            )
          )}
        </div>
      </Link>
    )
  }

  return (
    <aside
      className={[
        'h-screen overflow-hidden border-r border-black/10 bg-white/70 backdrop-blur-md',
        'grid grid-rows-[48px,1fr,64px]',
        'transition-[width] duration-200 ease-out',
        collapsed ? 'w-14' : 'w-56',
      ].join(' ')}
    >
      {/* Header */}
      <div className="h-12 flex items-center justify-between px-2 border-b border-black/10">
  {/* Esquerda: hambúrguer + logo */}
  <div className="flex items-center gap-2">
    <button
      onClick={onToggle}
      className="p-2 rounded-lg hover:bg-black/5"
      aria-label="Alternar menu"
      title="Alternar menu"
    >
      <ion-icon name="menu-outline" class="w-5 h-5 text-zinc-700"></ion-icon>
    </button>

    {/* Logo (sem texto) */}
    <img
      src="/logo-7desk.svg"
      alt="Logo"
      className="logo-sidebar"
    />
  </div>

  {/* Direita: “bolinhas” */}
  
</div>


      {/* NAV */}
      <nav className="overflow-y-auto py-2 px-2 space-y-1 text-sm">
        <Item
          to="/overview"
          icon="grid-outline"
          label="Dashboard"
          isActive={!none && active === 'dashboard'}
          title="Dashboard"
        />
        <Item
          to="/"
          icon="ticket-outline"
          label="Tickets"
          isActive={!none && active === 'tickets'}
          title="Tickets"
        />
        {isAdmin && showUsers && (
          <Item
            to="/users"
            icon="people-outline"
            label="Usuários"
            isActive={!none && active === 'users'}
            title="Usuários"
          />
        )}
      </nav>

      {/* Footer */}
      <div className="h-16 border-t border-black/10 px-2">
        <UserMenu compact={collapsed} />
      </div>
    </aside>
  )
}
