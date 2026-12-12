import { useEffect } from 'react'

// Para capas modales: Escape cierra (vía history.back(), como Atrás) y el fondo no scrollea.
export function useModal() {
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && history.back()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [])
}
