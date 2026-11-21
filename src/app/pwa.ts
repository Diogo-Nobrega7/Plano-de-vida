/** App instalável: registro do service worker, botão "Instalar" e notificações do navegador. */
import { useEffect, useState } from 'react'

interface EventoInstalar extends Event { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> }
let pedido: EventoInstalar | null = null
const ouvintes = new Set<() => void>()

export function iniciarPwa() {
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); pedido = e as EventoInstalar; ouvintes.forEach((f) => f()) })
  window.addEventListener('appinstalled', () => { pedido = null; ouvintes.forEach((f) => f()) })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { /* sem cache offline */ }))
  }
}

export const instalado = () => window.matchMedia?.('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true
export const ehIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent)

/** Botão de instalar: disponível quando o navegador oferece (Chrome/Edge/Android). */
export function useInstalar() {
  const [, setV] = useState(0)
  useEffect(() => { const f = () => setV((v) => v + 1); ouvintes.add(f); return () => { ouvintes.delete(f) } }, [])
  return {
    podeInstalar: !!pedido && !instalado(),
    instalar: async () => { if (!pedido) return; await pedido.prompt(); await pedido.userChoice; pedido = null; ouvintes.forEach((f) => f()) },
  }
}

export function useOnline() {
  const [on, setOn] = useState(() => navigator.onLine)
  useEffect(() => {
    const a = () => setOn(true), b = () => setOn(false)
    window.addEventListener('online', a); window.addEventListener('offline', b)
    return () => { window.removeEventListener('online', a); window.removeEventListener('offline', b) }
  }, [])
  return on
}

/* Notificações: preferência deste aparelho (cada navegador decide se permite). */
const CHAVE = 'rumo:notificar'
export const notificacoesSuportadas = () => typeof Notification !== 'undefined'
export function notificacoesAtivas() {
  try { return notificacoesSuportadas() && Notification.permission === 'granted' && localStorage.getItem(CHAVE) === '1' } catch { return false }
}
export async function ativarNotificacoes(): Promise<boolean> {
  if (!notificacoesSuportadas()) return false
  const p = Notification.permission === 'granted' ? 'granted' : await Notification.requestPermission()
  try { localStorage.setItem(CHAVE, p === 'granted' ? '1' : '0') } catch { /* sem armazenamento */ }
  return p === 'granted'
}
export function desativarNotificacoes() {
  try { localStorage.setItem(CHAVE, '0') } catch { /* sem armazenamento */ }
}

export async function notificar(titulo: string, corpo: string, hash: string, tag: string) {
  const opcoes = { body: corpo, tag, icon: './icone-192.png', badge: './icone-192.png', data: { hash } }
  try {
    const reg = 'serviceWorker' in navigator ? await navigator.serviceWorker.getRegistration() : undefined
    if (reg) await reg.showNotification(titulo, opcoes)
    else new Notification(titulo, opcoes)
  } catch { /* navegador recusou */ }
}
