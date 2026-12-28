import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/stranice.css'
import './styles/pokret.css'
import './styles/osnova.css'
import './styles/dodatno.css'
import App from './App.tsx'
import { preskociUvod } from './scena/uvod'

// Uvod ide samo kad posjeta počne na početnoj strani.
if (window.location.pathname !== '/') preskociUvod()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
