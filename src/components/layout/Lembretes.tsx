import { useEffect, useState } from 'react'
import { Bell, BellOff, BellRing, CalendarClock, Flame, Flag, RotateCcw, ScrollText } from 'lucide-react'
import { link } from '@/app/routes'
import { ativarNotificacoes, desativarNotificacoes, notificacoesAtivas, notificacoesSuportadas, notificar } from '@/app/pwa'
import { useLembretes } from '@/data/useLembretes'
import { hojeISO } from '@/lib/datas'
import type { TipoLembrete } from '@/lib/lembretes'
import { Camada, cx, toast } from '@/components/ui'

const ICONE: Record<TipoLembrete, typeof Bell> = { revisao: RotateCcw, bloco: CalendarClock, meta: Flag, decisao: ScrollText, sequencia: Flame }

/** Sino com os lembretes do momento. Com notificações ativas, avisa também pelo sistema (uma vez por lembrete por dia). */
export function Lembretes() {
  const lista = useLembretes()
  const [aberto, setAberto] = useState(false)
  const [ativas, setAtivas] = useState(notificacoesAtivas)
  const urgentes = lista.filter((l) => l.urgente).length
  useEffect(() => {
    if (!aberto) return
    const fechar = () => setAberto(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && fechar()
    window.addEventListener('hashchange', fechar); window.addEventListener('keydown', esc)
    return () => { window.removeEventListener('hashchange', fechar); window.removeEventListener('keydown', esc) }
  }, [aberto])

  useEffect(() => {
    if (!ativas) return
    const chave = `rumo:avisados:${hojeISO()}`
    let ja: string[] = []
    try { ja = JSON.parse(localStorage.getItem(chave) || '[]') } catch { /* sem armazenamento */ }
    const novos = lista.filter((l) => l.urgente && !ja.includes(l.id))
    for (const l of novos) notificar(l.titulo, l.detalhe, link(l.secao, l.aba), l.id)
    if (novos.length) try { localStorage.setItem(chave, JSON.stringify([...ja, ...novos.map((l) => l.id)])) } catch { /* idem */ }
  }, [lista, ativas])

  async function alternar() {
    if (ativas) { desativarNotificacoes(); setAtivas(false); return }
    const ok = await ativarNotificacoes()
    setAtivas(ok)
    toast(ok ? 'Notificações ativadas neste aparelho' : 'O navegador não permitiu notificações', ok ? 'ok' : 'erro')
  }

  return (
    <div className="relative">
      <button type="button" onClick={() => setAberto(!aberto)} aria-label={`Lembretes${lista.length ? ` (${lista.length})` : ''}`} aria-expanded={aberto}
        className="relative grid h-8 w-8 place-items-center rounded-md text-muted hover:text-ink hover:bg-sunken transition-colors">
        {urgentes ? <BellRing size={17} /> : <Bell size={17} />}
        {lista.length > 0 && <span className={cx('absolute -top-0.5 -right-0.5 grid h-4 min-w-4 place-items-center rounded-full px-1 text-[10px] font-semibold text-white num', urgentes ? 'bg-bad' : 'bg-brand')}>{lista.length}</span>}
      </button>
      {aberto && (
        <>
          <Camada><div className="fixed inset-0 z-30" onClick={() => setAberto(false)} /></Camada>
          <div className="surgir absolute right-0 top-full z-40 mt-2 w-[min(340px,calc(100vw-24px))] card shadow-lg overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <p className="text-sm font-semibold">Lembretes</p>
              <span className="text-xs text-faint">{lista.length ? `${lista.length} agora` : 'tudo em dia'}</span>
            </div>
            <ul className="max-h-[60vh] overflow-auto p-1.5">
              {lista.map((l) => {
                const Icone = ICONE[l.tipo]
                return (
                  <li key={l.id}>
                    <a href={link(l.secao, l.aba)} onClick={() => setAberto(false)} className="flex items-start gap-3 rounded-md px-2.5 py-2.5 hover:bg-sunken">
                      <span className={cx('mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-md', l.urgente ? 'bg-bad-soft text-bad' : 'bg-brand-soft text-brand')}><Icone size={14} /></span>
                      <span className="min-w-0"><span className="block text-[13px] font-medium truncate">{l.titulo}</span><span className="block text-[12px] text-faint truncate">{l.detalhe}</span></span>
                    </a>
                  </li>
                )
              })}
              {!lista.length && <li className="px-3 py-6 text-center text-sm text-muted">Nada pendente agora. 🎉</li>}
            </ul>
            {notificacoesSuportadas() && (
              <button type="button" onClick={alternar} className="flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-[12.5px] text-muted hover:text-ink hover:bg-sunken">
                {ativas ? <BellOff size={14} /> : <BellRing size={14} />}{ativas ? 'Desativar notificações neste aparelho' : 'Avisar por notificação neste aparelho'}
              </button>
            )}
          </div>
        </>
      )}
    </div>
  )
}
