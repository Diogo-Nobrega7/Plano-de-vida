import { useEffect, useState } from 'react'

/** Respostas das questões do plano, por dia. Ficam neste navegador (conveniência), como o rascunho de uma lista. */
const chave = (data: string) => `rumo:questoes:${data}`
const EVENTO = 'rumo:respostas'

export function lerRespostas(data: string): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(chave(data)) || '{}') } catch { return {} }
}

export function salvarRespostas(data: string, resp: Record<string, string>) {
  try { localStorage.setItem(chave(data), JSON.stringify(resp)) } catch { /* sem armazenamento */ }
  window.dispatchEvent(new Event(EVENTO))
}

/** Número que muda sempre que alguma resposta é salva: use como dependência para reler. */
export function useVersaoRespostas() {
  const [v, setV] = useState(0)
  useEffect(() => {
    const f = () => setV((x) => x + 1)
    window.addEventListener(EVENTO, f)
    window.addEventListener('storage', f)
    return () => { window.removeEventListener(EVENTO, f); window.removeEventListener('storage', f) }
  }, [])
  return v
}
