import React from 'react'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../src/context/AuthContext'

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [email, setEmail] = useState('admin@helpdesk.io')
  const [password, setPassword] = useState('123456')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')

  async function onSubmit(e){
    e.preventDefault()
    setErr('')
    try {
      await login(email, password)
      nav('/')
    } catch (e) {
      setErr(e.message || 'Falha no login')
    }
  }

  return (
    <div className="min-h-screen grid place-items-center bg-[#f5f5f7]">
      <div className="w-[92vw] max-w-[420px] bg-white/80 backdrop-blur rounded-xl border border-black/10 p-6 shadow-sm">
        <div className="mb-5 text-center">
          <div className="flex items-center justify-center mb-3">
            <img src="/logo-7desk.svg" alt="Logo" className="logo-svg" />
          </div>
          <p className="text-sm text-zinc-500 mt-1">Entre com sua conta</p>
        </div>

        {err && <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{err}</div>}

        <form onSubmit={onSubmit} className="space-y-3">
          <div>
            <label className="block text-sm text-zinc-600 mb-1">Email</label>
            <input
              className="w-full rounded-lg border border-black/10 px-3 py-3 outline-none focus:ring-2 focus:ring-black/10"
              value={email} onChange={e=>setEmail(e.target.value)} type="email" placeholder="voce@empresa.com" required
            />
          </div>
          <div>
            <label className="block text-sm text-zinc-600 mb-1">Senha</label>
            <div className="flex rounded-lg border border-black/10 overflow-hidden">
              <input
                className="w-full px-3 py-3 outline-none"
                value={password} onChange={e=>setPassword(e.target.value)}
                type={show?'text':'password'} placeholder="••••••" required
              />
              <button type="button" onClick={()=>setShow(s=>!s)} className="px-3 text-zinc-500 hover:text-zinc-700">{show?'🙈':'👁️'}</button>
            </div>
          </div>
          <button className="w-full bg-black text-white rounded-lg py-3 font-semibold hover:bg-black/90">Entrar</button>
        </form>

        <p className="text-center text-xs text-zinc-500 mt-4">© 7desk 2025</p>
      </div>
    </div>
  )
}
