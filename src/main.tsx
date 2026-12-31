import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/stranice.css'
import './styles/pokret.css'
import './styles/osnova.css'
import './styles/dodatno.css'
import App from './App.tsx'
import { bezUvoda, postaviJezikStrane } from './lib/jezik'
import { pripremiStranu } from './lib/strane'
import { preskociUvod } from './scena/uvod'

postaviJezikStrane()
// da paket strane krene odmah, a ne tek poslije prvog crtanja
pripremiStranu(window.location.pathname)

// Uvod ide samo kad posjeta počne na početnoj strani, a ne i poslije promjene jezika.
if (bezUvoda() || window.location.pathname !== '/') preskociUvod()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
