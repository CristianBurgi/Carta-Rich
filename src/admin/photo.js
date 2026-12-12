import { useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { storagePath } from './lib.js'

const BUCKET = 'product-images'
const MAX_SIDE = 1000
const TARGET_BYTES = 200_000

// JPEG y no WebP: Safari en iPhone no genera WebP desde canvas (devuelve PNG).
// Baja la calidad de a 0,1 hasta quedar debajo de 200 KB.
export async function compressImage(file) {
  let bitmap
  try {
    bitmap = await createImageBitmap(file) // respeta la rotación EXIF de las fotos del celular
  } catch {
    throw Object.assign(new Error('unreadable image'), { unreadable: true })
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#1e1e1e' // un PNG transparente no queda con fondo negro
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  let blob
  for (const quality of [0.8, 0.7, 0.6, 0.5]) {
    blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
    if (!blob) throw Object.assign(new Error('canvas toBlob failed'), { unreadable: true })
    if (blob.size <= TARGET_BYTES) break
  }
  return blob
}

export async function uploadImage(blob, prefix) {
  const path = `${prefix}-${Date.now()}.jpg`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, blob, { contentType: 'image/jpeg', cacheControl: '31536000' })
  if (error) throw error
  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl
}

// Si falla, queda un archivo suelto en el bucket: no vale la pena frenar al admin por eso.
export async function removeImage(url) {
  const path = storagePath(url, BUCKET)
  if (!path) return
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) console.error(error)
}

// Foto de un formulario. Lo que se sube queda "temporal" hasta guardar:
// al guardar se borra la foto anterior; al cancelar, la recién subida.
export function usePhoto(original, prefix, ctx) {
  const [url, setUrl] = useState(original ?? null)
  const [saved, setSaved] = useState(original ?? null) // la que está guardada en la base
  const [busy, setBusy] = useState(false)
  const temp = url && url !== saved ? url : null

  async function pick(file) {
    if (!file) return
    setBusy(true)
    try {
      const next = await uploadImage(await compressImage(file), prefix)
      if (temp) removeImage(temp)
      setUrl(next)
    } catch (e) {
      if (e.unreadable) ctx.notify('No se pudo leer la imagen, probá con otra', true)
      else ctx.fail(e)
    } finally {
      setBusy(false)
    }
  }

  function clear() {
    if (temp) removeImage(temp)
    setUrl(null)
  }

  return {
    url,
    busy,
    pick,
    clear,
    commit() {
      if (saved && saved !== url) removeImage(saved)
      setSaved(url)
    },
    discard: () => (temp ? removeImage(temp) : undefined),
  }
}
