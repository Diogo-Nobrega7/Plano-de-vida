/** Lembretes do dia: o que precisa de atenção agora (revisões, blocos do cronograma, metas, decisões, sequência). */
import { diasEntre } from './datas'
import { vencida } from './revisao'

export type TipoLembrete = 'revisao' | 'bloco' | 'meta' | 'decisao' | 'sequencia'
export interface Lembrete { id: string; tipo: TipoLembrete; titulo: string; detalhe: string; secao: string; aba: string; urgente: boolean; hora?: string }

interface Entrada {
  hoje: string
  agoraMin: number // minutos desde 00:00
  revisoes: { proxima: string }[]
  blocosHoje: { id: string; inicio: string; titulo: string | null; materia?: string; feito: boolean }[]
  metas: { id: string; titulo: string; prazo: string | null; status: string }[]
  decisoes: { id: string; decisao: string; revisar_em: string | null }[]
  sequencia: number
  estudouHoje: boolean
}

const paraMin = (h: string) => { const [a, b] = h.split(':').map(Number); return a * 60 + b }

export function gerarLembretes(e: Entrada): Lembrete[] {
  const l: Lembrete[] = []
  const pend = e.revisoes.filter((r) => vencida(r.proxima, e.hoje))
  if (pend.length) {
    const atrasadas = pend.filter((r) => r.proxima < e.hoje).length
    l.push({ id: 'revisoes', tipo: 'revisao', titulo: `${pend.length} ${pend.length === 1 ? 'revisão para hoje' : 'revisões para hoje'}`,
      detalhe: atrasadas ? `${atrasadas} atrasada${atrasadas > 1 ? 's' : ''}` : 'Leva poucos minutos', secao: 'estudos', aba: 'revisoes', urgente: atrasadas > 0 })
  }
  for (const b of e.blocosHoje.filter((x) => !x.feito)) {
    const falta = paraMin(b.inicio) - e.agoraMin
    if (falta < -90) continue // bloco que já passou faz tempo: não fica lembrando
    l.push({ id: `bloco-${b.id}`, tipo: 'bloco', hora: b.inicio, titulo: `${b.inicio} · ${b.titulo || b.materia || 'Bloco de estudo'}`,
      detalhe: falta <= 0 ? 'Começou: bora!' : falta <= 15 ? `Começa em ${falta} min` : 'Hoje no cronograma', secao: 'estudos', aba: 'cronograma', urgente: falta <= 15 })
  }
  for (const m of e.metas.filter((x) => x.status !== 'concluída' && x.prazo)) {
    const d = diasEntre(e.hoje, m.prazo!)
    if (d <= 7) l.push({ id: `meta-${m.id}`, tipo: 'meta', titulo: m.titulo, detalhe: d < 0 ? `Atrasada há ${-d} dia${d < -1 ? 's' : ''}` : d === 0 ? 'Vence hoje' : `Vence em ${d} dia${d > 1 ? 's' : ''}`,
      secao: 'carreira', aba: 'metas', urgente: d <= 0 })
  }
  for (const d of e.decisoes.filter((x) => x.revisar_em && x.revisar_em <= e.hoje))
    l.push({ id: `decisao-${d.id}`, tipo: 'decisao', titulo: 'Revisar decisão', detalhe: d.decisao.slice(0, 70), secao: 'carreira', aba: 'diario', urgente: false })
  if (e.sequencia > 0 && !e.estudouHoje && e.agoraMin >= 18 * 60)
    l.push({ id: 'sequencia', tipo: 'sequencia', titulo: `Não perca ${e.sequencia} ${e.sequencia === 1 ? 'dia seguido' : 'dias seguidos'}`, detalhe: 'Qualquer estudo hoje mantém a sequência', secao: 'estudos', aba: 'foco', urgente: true })
  return l.sort((a, b) => Number(b.urgente) - Number(a.urgente))
}
