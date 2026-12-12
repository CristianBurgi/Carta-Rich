import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// El panel va en su propio chunk: la carta pública no carga nada de él.
// oxlint-disable-next-line react/only-export-components -- es el entry, no hay fast refresh que cuidar
const Admin = lazy(() => import('./admin/Admin.jsx'))
const isAdmin = /^\/admin\/?$/.test(location.pathname)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {isAdmin ? (
      <Suspense fallback={null}>
        <Admin />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
