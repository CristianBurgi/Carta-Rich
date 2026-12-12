import { useEffect, useRef, useState } from 'react'

export default function CategoryTabs({ sections }) {
  const [active, setActive] = useState(sections[0]?.id)
  const barRef = useRef(null)

  // La sección activa es la que cruza una franja fina debajo de la barra.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActive(Number(e.target.id.slice(4)))
        }
      },
      { rootMargin: '-60px 0px -70% 0px' },
    )
    for (const s of sections) observer.observe(document.getElementById(`cat-${s.id}`))
    return () => observer.disconnect()
  }, [sections])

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

  return (
    <nav className="tabs" ref={barRef}>
      {sections.map((s) => (
        <button
          key={s.id}
          className="tab"
          aria-current={s.id === active}
          onClick={() =>
            document.getElementById(`cat-${s.id}`).scrollIntoView({ behavior: 'smooth' })
          }
        >
          {s.name}
        </button>
      ))}
    </nav>
  )
}
