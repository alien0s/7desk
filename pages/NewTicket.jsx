import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { api } from '../src/api/client.js'

export default function NewTicket() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MÉDIA')
  const [associacao, setAssociacao] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  async function onSubmit(e) {
    e.preventDefault()
    setErr('')
    setLoading(true)
    try {
      await api('/tickets', {
        method: 'POST',
        body: JSON.stringify({ title, description, priority, associacao })
      })
      nav('/') // volta pro dashboard
    } catch (e) {
      setErr(e.message || 'Erro ao criar ticket')
    } finally {
      setLoading(false)
    }
  }

  const PILL = (val, label, classes) => (
    <button
      type="button"
      onClick={() => setPriority(val)}
      className={[
        'px-3 py-1.5 rounded-full text-sm border',
        priority === val ? classes : 'bg-white text-zinc-700 border-black/10 hover:bg-black/5'
      ].join(' ')}
    >{label}</button>
  )

  return (
    <div className="min-h-screen bg-[#f5f5f7]">
      <header className="sticky top-0 bg-white/70 backdrop-blur-md border-b border-black/10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="inline-flex items-center gap-2">
            <div className="win-dots mr-2">
              <span style={{ background: '#ff5f57' }}></span>
              <span style={{ background: '#febc2e', marginLeft: 6 }}></span>
              <span style={{ background: '#28c840', marginLeft: 6 }}></span>
            </div>
            <span className="font-semibold">helpdesk</span>
          </div>
          <Link to="/" className="px-3 py-1.5 rounded-lg bg-black text-white hover:bg-black/90 text-sm">Voltar</Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-6">
        <div className="bg-white/80 backdrop-blur rounded-2xl border border-black/10 p-6">
          <h1 className="text-lg font-semibold mb-4">Novo ticket</h1>

          {err && <div className="mb-3 text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg p-3">{err}</div>}

          <form onSubmit={onSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-600 mb-1">Título</label>
              <input
                className="w-full rounded-xl border border-black/10 px-3 py-3 outline-none focus:ring-2 focus:ring-black/10"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Erro ao logar"
                required
              />
            </div>

            <div>
              <label className="block text-sm text-zinc-600 mb-1">Descrição</label>
              <textarea
                className="w-full rounded-xl border border-black/10 px-3 py-3 outline-none focus:ring-2 focus:ring-black/10 min-h-[120px]"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Explique o problema com detalhes…"
                required
              />
            </div>

            <div className="space-y-2">
              <div className="block text-sm text-zinc-600">Prioridade</div>
              <div className="flex gap-2">
                {PILL('BAIXA',  'Baixa',  'bg-emerald-600 text-white border-emerald-600')}
                {PILL('MÉDIA',  'Média',  'bg-amber-600 text-white border-amber-600')}
                {PILL('ALTA',   'Alta',   'bg-rose-600 text-white border-rose-600')}
              </div>
            </div>

            <div>
              <label className="block text-sm text-zinc-600 mb-1">Associação (opcional)</label>
              <input
                className="w-full rounded-xl border border-black/10 px-3 py-3 outline-none focus:ring-2 focus:ring-black/10"
                value={associacao}
                onChange={(e) => setAssociacao(e.target.value)}
                placeholder="Ex.: #12345, contrato XYZ…"
              />
            </div>

            <div className="flex gap-2">
              <button type="submit" disabled={loading} className="px-4 py-3 rounded-xl bg-black text-white hover:bg-black/90 disabled:opacity-60">
                {loading ? 'Criando…' : 'Criar ticket'}
              </button>
              <Link to="/" className="px-4 py-3 rounded-xl border border-black/10 hover:bg-black/5">Cancelar</Link>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
