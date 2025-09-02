// src/components/AvatarCropModal.jsx
import React, { useEffect, useRef, useState } from 'react'
import { API, getToken } from '../src/api/client.js'

export default function AvatarCropModal({ open, onClose, onUploaded }) {
  const [imgURL, setImgURL]   = useState(null)
  const [imgEl, setImgEl]     = useState(null)
  const [baseScale, setBaseScale] = useState(1)
  const [zoom, setZoom]       = useState(1)
  const [pos, setPos]         = useState({ x: 0, y: 0 })
  const [drag, setDrag]       = useState(null)
  const [saving, setSaving]   = useState(false)
  const [uiError, setUiError] = useState('')

  const canvasRef = useRef(null)
  const fileRef   = useRef(null)

  const SIZE = 380
  const R    = 150

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        if (imgURL) URL.revokeObjectURL(imgURL)
        setImgURL(null); setImgEl(null)
        setZoom(1); setPos({ x:0, y:0 }); setDrag(null)
        setSaving(false); setUiError('')
      }, 100)
    }
  }, [open, imgURL])

  function onPick(e) {
    const f = e.target.files?.[0]
    if (!f) return
    setUiError('')
    const url = URL.createObjectURL(f)
    setImgURL(url)
    const img = new Image()
    img.onload = () => {
      setImgEl(img)
      const minSide = Math.min(img.naturalWidth, img.naturalHeight)
      const needed  = (R * 2) / minSide
      setBaseScale(needed)
      setZoom(1)
      setPos({ x: 0, y: 0 })
      draw(img, { x:0, y:0 }, needed)
    }
    img.src = url
  }

  useEffect(() => {
    if (!imgEl) return
    draw(imgEl, pos, baseScale * zoom)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imgEl, pos.x, pos.y, baseScale, zoom])

  function draw(img, position, scale) {
    const c = canvasRef.current
    if (!c) return
    const ctx = c.getContext('2d')
    ctx.clearRect(0, 0, SIZE, SIZE)

    // imagem
    ctx.save()
    ctx.translate(SIZE/2, SIZE/2)
    ctx.scale(scale, scale)
    const iw = img.naturalWidth
    const ih = img.naturalHeight
    ctx.drawImage(img, -iw/2 + position.x/scale, -ih/2 + position.y/scale)
    ctx.restore()

    // overlay invertido (fora do círculo)
    ctx.save()
    ctx.fillStyle = 'rgba(255,255,255,0.55)'
    ctx.fillRect(0, 0, SIZE, SIZE)
    ctx.globalCompositeOperation = 'destination-out'
    ctx.beginPath()
    ctx.arc(SIZE/2, SIZE/2, R, 0, Math.PI*2)
    ctx.fill()
    ctx.restore()

    // borda suave
    ctx.beginPath()
    ctx.arc(SIZE/2, SIZE/2, R + 1, 0, Math.PI*2)
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'
    ctx.lineWidth = 2
    ctx.stroke()
  }

  function onPointerDown(e){ if (imgEl) setDrag(point(e)) }
  function onPointerMove(e){
    if (!imgEl || !drag) return
    const p = point(e)
    setPos(prev => ({ x: prev.x + (p.x - drag.x), y: prev.y + (p.y - drag.y) }))
    setDrag(p)
  }
  function onPointerUp(){ setDrag(null) }
  function point(e){
    const rect = canvasRef.current.getBoundingClientRect()
    return { x: e.clientX - rect.left - SIZE/2, y: e.clientY - rect.top - SIZE/2 }
  }

  async function onSave() {
    if (!imgEl || saving) return
    setSaving(true); setUiError('')
    const OUT = 512
    const out = document.createElement('canvas')
    out.width = OUT; out.height = OUT
    const ctx = out.getContext('2d')

    // recorte circular
    ctx.clearRect(0,0,OUT,OUT)
    ctx.beginPath()
    ctx.arc(OUT/2, OUT/2, OUT/2, 0, Math.PI*2)
    ctx.clip()

    const scale = baseScale * zoom
    const factor = OUT / SIZE
    const iw = imgEl.naturalWidth
    const ih = imgEl.naturalHeight

    ctx.save()
    ctx.translate(OUT/2, OUT/2)
    ctx.scale(scale * factor, scale * factor)
    ctx.drawImage(imgEl, -iw/2 + pos.x/scale, -ih/2 + pos.y/scale)
    ctx.restore()

    out.toBlob(async (blob) => {
      if (!blob) { setSaving(false); setUiError('Não foi possível gerar a imagem.'); return }
      try {
        const form = new FormData()
        form.append('avatar', new File([blob], 'avatar.webp', { type: 'image/webp' }))

        // endpoint único: eu mesmo
        const r = await fetch(`${API}/users/me/avatar`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${getToken()}` },
          body: form
        })

        if (r.ok) {
          let url = null
          const ct = r.headers.get('content-type') || ''
          if (ct.includes('application/json')) {
            try { url = (await r.json())?.avatar_url || null } catch {}
          }
          try { if (url && typeof onUploaded === 'function') onUploaded(url) } catch {}
          if (typeof onClose === 'function') onClose()
          setSaving(false)
          return
        }

        const bodyText = await r.text().catch(()=> '')
        setUiError(bodyText || `${r.status} ${r.statusText}` || 'Falha no upload')
      } catch (e) {
        setUiError(e.message || 'Erro de rede ao enviar imagem')
      } finally {
        setSaving(false)
      }
    }, 'image/webp', 0.9)
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-[92vw] max-w-[760px] p-4 md:p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold">Ajustar foto do perfil</h2>
          <button onClick={onClose} className="px-2 py-1 rounded-lg hover:bg-black/5">Fechar</button>
        </div>

        <div className="flex flex-col items-center">
          {!imgEl ? (
            <div className="p-6 border-2 border-dashed border-black/10 rounded-xl grid place-items-center w-full max-w-[420px]">
              <div className="text-center">
                <div className="text-sm mb-2">Escolha uma imagem para recortar</div>
                <button onClick={() => fileRef.current?.click()} className="px-3 py-2 rounded-lg bg-black text-white hover:bg-black/90 text-sm">
                  Selecionar imagem
                </button>
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={onPick} />
              </div>
            </div>
          ) : (
            <>
              <div className="rounded-xl overflow-hidden touch-none select-none bg-[#f1f1f4]" style={{ width: SIZE, height: SIZE }}>
                <canvas
                  ref={canvasRef}
                  width={SIZE}
                  height={SIZE}
                  style={{ width: '100%', height: '100%', display: 'block', cursor: drag ? 'grabbing' : 'grab' }}
                  onPointerDown={onPointerDown}
                  onPointerMove={onPointerMove}
                  onPointerUp={onPointerUp}
                  onPointerLeave={onPointerUp}
                />
              </div>

              <div className="w-full max-w-[420px] mt-4">
                <div className="mb-3">
                  <div className="text-sm mb-1">Zoom</div>
                  <input type="range" min={0.5} max={3} step={0.01} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full" />
                </div>

                {uiError && <div className="mb-2 text-sm text-rose-600">{uiError}</div>}

                <div className="flex gap-2 justify-end">
                  <button onClick={() => { setZoom(1); setPos({ x:0, y:0 }) }} className="px-3 py-2 rounded-lg border border-black/10 hover:bg-black/5 text-sm" disabled={saving}>
                    Resetar
                  </button>
                  <button onClick={onSave} className="px-3 py-2 rounded-lg bg-black text-white hover:bg-black/90 text-sm disabled:opacity-60" disabled={saving}>
                    {saving ? 'Salvando…' : 'Salvar'}
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
