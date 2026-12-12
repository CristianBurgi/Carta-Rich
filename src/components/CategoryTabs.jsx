import { useEffect, useRef } from 'react'

export default function CategoryTabs({ sections, active, onSelect }) {
  const barRef = useRef(null)

  // Mantiene la pestaña activa visible dentro de la barra.
  useEffect(() => {
    const bar = barRef.current
    const tab = bar.querySelector('[aria-current="true"]')
    if (tab) {
      bar.scrollTo({
        left: tab.offsetLeft - (bar.clientWidth - tab.offsetWidth) / 2,
        behavior: 'smooth',
      })
    }
  }, [active])

  function select(id) {
    onSelect(id)
    // Si ya se bajó, vuelve al principio de la categoría (la barra queda arriba).
    const top = barRef.current.offsetTop
    if (window.scrollY > top) window.scrollTo({ top })
  }

  return (
    <nav className="tabs" ref={barRef}>
      {sections.map((s) => (
        <button
          key={s.id}
          className="tab"
          aria-current={s.id === active}
          onClick={() => select(s.id)}
        >
          {s.name}
        </button>
      ))}
    </nav>
  )
}
