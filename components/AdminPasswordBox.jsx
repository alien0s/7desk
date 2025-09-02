// src/components/AdminPasswordBox.jsx
import React from 'react'
import { useState } from 'react'
import { IoEyeOutline, IoEyeOffOutline, IoCopyOutline } from 'react-icons/io5'
import { api } from '../src/api/client.js'

export default function AdminPasswordBox({ userId }) {
  const [tempPass, setTempPass] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const [notice, setNotice] = useState('')

  async function genTempPassword() {
    setBusy(true)
    setErr('')
    setNotice('')
    setTempPass('')
    try {
      const r = await api(`/users/${userId}/reset-password`, { method: 'POST' }) // { temporaryPassword }
      setTempPass(r.temporaryPassword || '')
      setShow(false)
      setNotice('Senha temporária gerada. Ela será exibida apenas agora.')
    } catch (e) {
      setErr(e.message || 'Erro ao gerar senha temporária')
    } finally {
      setBusy(false)
    }
  }

  function copyTemp() {
    if (!tempPass) return
    navigator.clipboard?.writeText(tempPass).then(() => {
      setNotice('Senha copiada.')
      setTimeout(() => setNotice(''), 1500)
    })
  }

  return (
    <section className="bg-white rounded-xl border border-black/10 p-4">
      <div className="text-sm font-medium mb-2">Senha (somente admin)</div>
      <p className="text-sm text-ink/60 mb-3">
        Por segurança, a senha atual não é armazenada em texto. Gere uma
        <b> senha temporária (7 dígitos)</b>; ela será exibida apenas agora.
      </p>

      {err && (
        <div className="mb-3 text-sm text-red-700 bg-red-50 border border-red-100 rounded-lg p-3">
          {err}
        </div>
      )}
      {notice && (
        <div className="mb-3 text-sm text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg p-3">
          {notice}
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="flex-1">
          <div className="flex items-center rounded-xl border border-black/10 bg-black/[.03] px-3">
            <input
              className="flex-1 bg-transparent py-2 outline-none"
              type={show ? 'text' : 'password'}
              value={tempPass}
              readOnly
              placeholder="— gere uma senha temporária —"
            />
            <button
              onClick={() => setShow(s => !s)}
              className="p-2 rounded-lg hover:bg-black/5"
              title={show ? 'Ocultar' : 'Exibir'}
            >
              {show ? <IoEyeOffOutline className="w-5 h-5"/> : <IoEyeOutline className="w-5 h-5" />}
            </button>
            <button
              onClick={copyTemp}
              disabled={!tempPass}
              className="p-2 rounded-lg hover:bg-black/5 disabled:opacity-50"
              title="Copiar"
            >
              <IoCopyOutline className="w-5 h-5" />
            </button>
          </div>
        </div>

        <button
          onClick={genTempPassword}
          disabled={busy}
          className="px-4 py-2 rounded-xl bg-black text-white hover:bg-black/90 disabled:opacity-60"
        >
          {busy ? 'Gerando…' : 'Gerar senha temporária'}
        </button>
      </div>
    </section>
  )
}
