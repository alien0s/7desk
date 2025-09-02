// src/components/ProfileAvatarBox.jsx
import React, { useState } from 'react'
import Avatar from './Avatar.jsx'
import { IoCameraOutline } from 'react-icons/io5'
import AvatarCropModal from './AvatarCropModal.jsx'

export default function ProfileAvatarBox({ user, onUpdated, canEdit = true, size = 144 }) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="relative" style={{ width: size, height: size }}>
        <Avatar user={user} className="w-full h-full" />
        {canEdit && (
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="absolute right-[6px] bottom-[6px] p-2 rounded-full bg-black text-white hover:bg-black/90 shadow ring-2 ring-white"
            title="Trocar foto"
          >
            <IoCameraOutline className="w-5 h-5" />
          </button>
        )}
      </div>

      <AvatarCropModal
        open={open}
        onClose={() => setOpen(false)}
        onUploaded={(url) => { try { onUpdated?.(url) } catch {} }}
      />
    </>
  )
}
