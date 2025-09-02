// src/components/Avatar.jsx
import React, { useMemo, useState, useEffect } from 'react'
import { API } from '../src/api/client.js'

export default function Avatar({ user, className = 'w-9 h-9', alt = '' }) {
  const [errored, setErrored] = useState(false)
  const raw = user?.avatar_url || ''

  const src = useMemo(() => {
    if (!raw) return ''
    if (/^https?:\/\//i.test(raw)) return raw
    const clean = raw.startsWith('/') ? raw : `/${raw}`
    return `${API.replace(/\/$/, '')}${clean}`
  }, [raw])

  useEffect(() => setErrored(false), [src])

  if (!src || errored) {
    const initials = (user?.name || 'U').split(' ').map(p => p[0]).join('').slice(0,2).toUpperCase()
    return <div className={`${className} rounded-full bg-zinc-200 grid place-items-center text-xs font-semibold`}>{initials}</div>
  }

  return (
    <img
      key={src}
      src={src}
      alt={alt || user?.name || ''}
      className={`${className} rounded-full object-cover bg-zinc-100`}
      onError={() => setErrored(true)}
    />
  )
}
