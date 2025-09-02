// src/pages/Users.jsx
import React from 'react'
import { useEffect, useMemo, useState } from 'react'
import { IoSearchOutline, IoTrashOutline, IoAddOutline, IoCloseOutline, IoEyeOutline, IoEyeOffOutline } from 'react-icons/io5'
import Sidebar from '../components/Sidebar.jsx'
import Avatar from '../components/Avatar.jsx'
import { api } from '../src/api/client.js'
import { Link } from 'react-router-dom'

// ----------------- helpers -----------------
const ROLES = [
  { value: 'CLIENTE', label: 'Cliente' },
  { value: 'AGENTE',  label: 'Agente'  },
  { value: 'ADMIN',   label: 'Admin'   },
]

function RoleSelect({ value, onChange }) {
  return (
    <select
      className="px-2 py-1.5 rounded-md border border-black/10 bg-white text-sm"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      {ROLES.map(r => (
        <option key={r.value} value={r.value}>{r.label}</option>
      ))}
    </select>
  )
}

function gen7() {
  // 7 dígitos numéricos
  return Math.floor(1000000 + Math.random() * 9000000).toString()
}

// --------------- Modal Criar Usuário ---------------
function CreateUserModal({ open, onClose, onCreated }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('CLIENTE')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (!open) {
      // reset ao fechar
      setName(''); setEmail(''); setRole('CLIENTE'); setPassword(''); setShow(false); setErr('')
    }
  }, [open])

  async function submit(e) {
    e?.preventDefault?.()
    setErr('')
    setSaving(true)
    try {
      const body = { name, email, role }
      if (password.trim()) body.password = password.trim()
      const r = await api('/users', { method: 'POST', body: JSON.stringify(body) })
      // r: { user, generatedPassword }
      onCreated?.(r.user, r.generatedPassword || null)
      onClose?.()
    } catch (e) {
      setErr(e.message || 'Erro ao criar usuário')
    } finally {
      setSaving(false)
    }
  }

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50">
      {/* backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      {/* modal */}
      <div className="absolute inset-x-2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 top-6 sm:top-16 w-auto sm:w-[520px] bg-white rounded-lg shadow-xl ring-1 ring-black/10 overflow-hidden">
        <div className="h-12 px-4 flex items-center justify-between border-b border-black/10">
          <div className="text-[15px] font-semibold">Criar usuário</div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-black/5" title="Fechar">
            <IoCloseOutline className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={submit} className="p-4 space-y-3">
          {err && <div className="text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">{err}</div>}

          <div>
            <label className="block text-xs text-ink/60 mb-1">Nome</label>
            <input
              className="w-full rounded-lg border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
              value={name} onChange={e=>setName(e.target.value)} required
            />
          </div>

          <div>
            <label className="block text-xs text-ink/60 mb-1">Email</label>
            <input
              type="email"
              className="w-full rounded-lg border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10"
              value={email} onChange={e=>setEmail(e.target.value)} required
            />
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1">
              <label className="block text-xs text-ink/60 mb-1">Função</label>
              <select
                className="w-full rounded-lg border border-black/10 px-3 py-2 outline-none focus:ring-2 focus:ring-black/10 bg-white"
                value={role} onChange={e=>setRole(e.target.value)}
              >
                {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
              </select>
            </div>

            <div className="flex-1">
              <label className="block text-xs text-ink/60 mb-1">Senha (opcional)</label>
              <div className="flex rounded-lg border border-black/10 overflow-hidden">
                <input
                  className="flex-1 px-3 py-2 outline-none"
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={e=>setPassword(e.target.value)}
                  placeholder="Deixe vazio para gerar"
                />
                <button type="button" onClick={()=>setShow(s=>!s)} className="px-2 text-ink/60 hover:text-ink/90">
                  {show ? <IoEyeOffOutline className="w-5 h-5"/> : <IoEyeOutline className="w-5 h-5" />}
                </button>
                <button type="button" onClick={()=>setPassword(gen7())} className="px-3 text-sm font-medium hover:bg-black/5">Gerar</button>
              </div>
            </div>
          </div>

          <div className="pt-1 flex items-center justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg border border-black/10 hover:bg-black/5">
              Cancelar
            </button>
            <button disabled={saving} className="px-4 py-2 rounded-lg bg-black text-white hover:bg-black/90 disabled:opacity-60">
              {saving ? 'Criando…' : 'Criar'}
            </button>
          </div>

          <p className="text-[11px] text-ink/50">
            Dica: se deixar a senha em branco, o sistema gera uma automaticamente (7 dígitos).
          </p>
        </form>
      </div>
    </div>
  )
}

// ----------------- Página -----------------
export default function Users() {
  const [q, setQ] = useState('')
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [notice, setNotice] = useState('') // para mostrar senha gerada

  const filtered = useMemo(() => items, [items])

  async function load() {
    setErr('')
    setLoading(true)
    try {
      const r = await api(`/users?search=${encodeURIComponent(q)}`)
      setItems(r.items || [])
    } catch (e) {
      setErr(e.message || 'Falha ao carregar usuários')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [q])

  async function changeRole(userId, newRole) {
    const prev = items
    setItems(list => list.map(u => (u.id === userId ? { ...u, role: newRole } : u)))
    try {
      await api(`/users/${userId}`, { method: 'PATCH', body: JSON.stringify({ role: newRole }) })
    } catch (e) {
      setItems(prev)
      alert(e.message || 'Erro ao atualizar função')
    }
  }

  async function removeUser(userId) {
    if (!confirm('Excluir este usuário?')) return
    const prev = items
    setItems(list => list.filter(u => u.id !== userId))
    try {
      await api(`/users/${userId}`, { method: 'DELETE' })
    } catch (e) {
      setItems(prev)
      alert(e.message || 'Erro ao excluir usuário')
    }
  }

  function onCreated(user, generatedPassword) {
    // adiciona no topo
    setItems(list => [user, ...list])
    if (generatedPassword) {
      setNotice(`Senha gerada para ${user.email}: ${generatedPassword}`)
      setTimeout(() => setNotice(''), 9000)
    }
  }

  return (
    <div className="h-screen min-h-0 w-full grid" style={{ gridTemplateColumns: 'auto 1fr' }}>
      <Sidebar active="users" />

      <div className="min-h-0 flex flex-col bg-[#f5f5f7]">
        {/* topo */}
        <header className="h-12 px-4 border-b border-black/10 bg-white/70 backdrop-blur-md flex items-center justify-between">
          <h1 className="text-[15px] font-semibold">Usuários</h1>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-black text-white hover:bg-black/90 text-sm leading-none"
            title="Criar usuário"
          >
            <IoAddOutline className="w-4 h-4" />
            <span>Criar</span>
          </button>
        </header>

        {/* conteúdo */}
        <main className="max-w-6xl w-full mx-auto px-4 py-5 min-h-0 flex-1">
          {/* busca */}
          <div className="mb-4 flex items-center gap-3">
            <div className="flex items-center gap-2 rounded-full h-9 px-3 bg-[#f1f1f4] shadow-inner w-80 max-w-full">
              <IoSearchOutline className="w-4 h-4 text-ink/40" />
              <input
                className="w-full bg-transparent outline-none text-sm placeholder:text-ink/40"
                placeholder="Buscar por nome ou email"
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </div>
          </div>

          {/* aviso de senha gerada */}
          {notice && (
            <div className="mb-4 text-sm rounded-lg p-3 border border-amber-200 bg-amber-50 text-amber-800">
              {notice}
            </div>
          )}

          {/* erros */}
          {err && (
            <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
              {err}
            </div>
          )}

          {/* tabela/lista */}
          <div className="bg-white rounded-lg border border-black/10 overflow-hidden">
            {/* head */}
            <div className="hidden md:grid grid-cols-[1.6fr_1.6fr_160px_80px] px-4 py-3 text-xs font-medium text-ink/60 border-b border-black/10">
              <div>Nome</div>
              <div>Email</div>
              <div>Função</div>
              <div className="text-right pr-1">Ações</div>
            </div>

            {/* rows */}
            {loading && <div className="px-4 py-10 text-sm text-ink/50">Carregando…</div>}

            {!loading && filtered.length === 0 && (
              <div className="px-4 py-12 text-sm text-ink/50">Nenhum usuário encontrado.</div>
            )}

            {!loading && filtered.map(u => (
              <div
                key={u.id}
                className="px-4 py-3 border-t border-black/5 hover:bg-black/[.02]"
              >
                {/* mobile (stack) */}
                <div className="md:hidden flex items-center gap-3">
                  <Link to={`/profile?id=${u.id}`} className="flex items-center gap-3 min-w-0">
                    <Avatar user={u} className="w-9 h-9" />
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-medium truncate hover:underline">{u.name}</div>
                      <div className="text-xs text-ink/60 truncate">{u.email}</div>
                    </div>
                  </Link>
                  <button
                    className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-black/5"
                    title="Excluir"
                    onClick={() => removeUser(u.id)}
                  >
                    <IoTrashOutline className="w-4 h-4" />
                  </button>
                </div>
                <div className="md:hidden mt-2 flex items-center justify-between">
                  <span className="text-xs text-ink/60">Função</span>
                  <RoleSelect
                    value={String(u.role || '').toUpperCase()}
                    onChange={(r) => changeRole(u.id, r)}
                  />
                </div>

                {/* desktop (grid) */}
                <div className="hidden md:grid grid-cols-[1.6fr_1.6fr_160px_80px] items-center">
                  <Link to={`/profile?id=${u.id}`} className="flex items-center gap-3 min-w-0">
                  <Avatar user={u} className="w-8 h-8" />
                  <div className="min-w-0">
                    <div className="text-sm truncate hover:underline">{u.name}</div>
                  </div>
                </Link>
                  <div className="text-sm text-ink/70 truncate">{u.email}</div>
                  <div>
                    <RoleSelect
                      value={String(u.role || '').toUpperCase()}
                      onChange={(r) => changeRole(u.id, r)}
                    />
                  </div>
                  <div className="text-right">
                    <button
                      className="inline-flex items-center justify-center w-8 h-8 rounded-lg hover:bg-black/5"
                      title="Excluir"
                      onClick={() => removeUser(u.id)}
                    >
                      <IoTrashOutline className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </main>
      </div>

      {/* modal criar */}
      <CreateUserModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={onCreated}
      />
    </div>
  )
}
