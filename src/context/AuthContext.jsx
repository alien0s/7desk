// src/context/AuthContext.jsx
import React, { createContext, useContext, useEffect, useState } from 'react'
import { api, setToken } from '../api/client.js'

const Ctx = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [ready, setReady] = useState(false)

  // carrega sessão se houver token no storage
  useEffect(() => {
    (async () => {
      try {
        const t = localStorage.getItem('token')
        if (!t) { setReady(true); return }
        const me = await api('/auth/me')
        setUser(me)
      } catch (e) {
        console.error('[AuthProvider] /auth/me falhou:', e)
        localStorage.removeItem('token')
      } finally {
        setReady(true)
      }
    })()
  }, [])

  // login padrão
  async function login(email, password) {
    const r = await api('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
    setToken(r.token)
    setUser(r.user)
    return r.user
  }

  // logout padrão
  function logout() {
    setToken('')
    setUser(null)
  }

  // 👇 atualiza SOMENTE no estado local (sem request)
  // aceita objeto patch ou função (prev => patch)
  function updateUser(patchOrFn) {
    setUser(prev => {
      const patch = typeof patchOrFn === 'function' ? patchOrFn(prev || {}) : (patchOrFn || {})
      return { ...(prev || {}), ...patch }
    })
  }

  // 👇 revalida com o backend se quiser sincronizar
  async function refreshMe() {
    const me = await api('/auth/me')
    setUser(me)
    return me
  }

  return (
    <Ctx.Provider
      value={{
        user,
        ready,
        login,
        logout,
        // novos
        updateUser,
        refreshMe,
        // compat (caso algo seu use diretamente)
        setUser,
      }}
    >
      {children}
    </Ctx.Provider>
  )
}

export function useAuth() {
  return useContext(Ctx)
}
