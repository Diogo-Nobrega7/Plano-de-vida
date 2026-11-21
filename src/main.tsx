import React from 'react'
import ReactDOM from 'react-dom/client'
import { App } from './App'
import './index.css'
import { iniciarPwa } from './app/pwa'

iniciarPwa()

// Aplica o tema salvo antes do primeiro desenho (evita piscar).
// Sem escolha salva, o Rumo abre no tema escuro.
const t = localStorage.getItem('rumo:tema') ?? 'escuro'
if (t === 'claro' || t === 'escuro') document.documentElement.setAttribute('data-theme', t === 'escuro' ? 'dark' : 'light')

ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App /></React.StrictMode>)
