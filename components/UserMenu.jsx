import React, { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../src/context/AuthContext.jsx'
import Avatar from './Avatar.jsx'

export default function UserMenu({ onLogout, compact = false }) {
  const { user, logout } = useAuth()
  const doLogout = onLogout || logout
  const [open, setOpen] = useState(false)
  const wrapRef = useRef(null)

  useEffect(() => {
    const onDocDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false) }
    const onEsc = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', onDocDown, true)
    document.addEventListener('keydown', onEsc)
    return () => {
      document.removeEventListener('pointerdown', onDocDown, true)
      document.removeEventListener('keydown', onEsc)
    }
  }, [])

  const isAdmin = String(user?.role || '').toUpperCase() === 'ADMIN'

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className={[
          'w-full rounded-lg hover:bg-black/5 focus:outline-none focus:ring-2 focus:ring-black/10',
          compact ? 'p-1.5 grid place-items-center' : 'px-2 py-2 flex items-center gap-2',
        ].join(' ')}
        title="Menu do usuário"
      >
        <Avatar user={user} className={compact ? 'w-8 h-8' : 'w-9 h-9'} />
        {!compact && (
          <div className="min-w-0 text-left">
            <div className="text-sm font-medium truncate">{user?.name}</div>
            <div className="text-[11px] text-zinc-500">{user?.email}</div>
          </div>
        )}
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 bottom-full mb-2 rounded-xl bg-white shadow-md ring-1 ring-black/10 p-1 z-50 w-44"
        >
          <Link
            to="/profile"
            className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-black/[.04] text-sm"
            onClick={() => setOpen(false)}
          >
            <ion-icon name="person-outline" class="w-4 h-4"></ion-icon>
            <span>Perfil</span>
          </Link>

          {isAdmin && (
            <Link
              to="/users"
              className="flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-black/[.04] text-sm"
              onClick={() => setOpen(false)}
            >
              <ion-icon name="settings-outline" class="w-4 h-4"></ion-icon>
              <span>Configurações</span>
            </Link>
          )}

          <div className="my-1 h-px bg-black/10" />
          <button
            onClick={() => { setOpen(false); doLogout() }}
            className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg hover:bg-rose-50 text-sm text-rose-600"
          >
            <ion-icon name="log-out-outline" class="w-4 h-4"></ion-icon>
            <span>Sair</span>
          </button>
        </div>
      )}
    </div>
  )
}
