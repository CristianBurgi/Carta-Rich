// Si ya se bajó, vuelve al principio de la lista con la barra arriba.
// Se mide desde <main>: el offsetTop de la barra sticky cambia cuando queda pegada.
export function scrollToMenuTop() {
  const main = document.querySelector('main')
  const bar = document.querySelector('.tabs')
  if (!main || !bar) return
  const top = main.offsetTop - bar.offsetHeight
  if (window.scrollY > top) window.scrollTo({ top })
}
