/** Relatório semanal: junta os registros de uma semana (segunda a domingo) e sugere prioridades. */
import { somarDias } from './datas'
import { notaTotal, COMPETENCIAS, type ChaveC } from './redacao'
import { vencida } from './revisao'

interface Sessao { data: string; materia_id: string | null; minutos: number; questoes: number | null; acertos: number | null; cronograma_id?: string | null }
interface Entrada {
  inicio: string // segunda-feira da semana (AAAA-MM-DD)
  sessoes: Sessao[]
  revisoes: { ultima: string | null; proxima: string }[]
  aulas: { assistida_em: string | null }[]
  redacoes: ({ data: string } & Partial<Record<ChaveC, number | null>>)[]
  simulados: { data: string; nome: string }[]
  conteudos: { materia_id: string; status: string; frequencia: string; revisado_em: string | null }[]
  materias: { id: string; nome: string }[]
  blocos: { id: string; dia: number; minutos: number }[]
  metaMinutosDia: number
  hoje: string
}

export interface PorMateria { materia_id: string | null; nome: string; minutos: number; questoes: number; acertos: number }

export function relatorioSemanal(e: Entrada) {
  const fim = somarDias(e.inicio, 6)
  const naSemana = (d: string | null | undefined, ini = e.inicio, f = fim) => !!d && d >= ini && d <= f
  const ses = e.sessoes.filter((s) => naSemana(s.data))
  const antIni = somarDias(e.inicio, -7), antFim = somarDias(e.inicio, -1)
  const sesAnt = e.sessoes.filter((s) => naSemana(s.data, antIni, antFim))
  const soma = (l: Sessao[], k: 'minutos' | 'questoes' | 'acertos') => l.reduce((a, s) => a + (s[k] ?? 0), 0)

  const dias = Array.from({ length: 7 }, (_, i) => {
    const d = somarDias(e.inicio, i)
    return { data: d, minutos: soma(ses.filter((s) => s.data === d), 'minutos') }
  })
  const nome = new Map(e.materias.map((m) => [m.id, m.nome]))
  const mapa = new Map<string, PorMateria>()
  for (const s of ses) {
    const k = s.materia_id ?? '—'
    const atual = mapa.get(k) ?? { materia_id: s.materia_id, nome: (s.materia_id && nome.get(s.materia_id)) || 'Sem matéria', minutos: 0, questoes: 0, acertos: 0 }
    atual.minutos += s.minutos; atual.questoes += s.questoes ?? 0; atual.acertos += s.acertos ?? 0
    mapa.set(k, atual)
  }
  const porMateria = [...mapa.values()].sort((a, b) => b.minutos - a.minutos)

  const questoes = soma(ses, 'questoes'), acertos = soma(ses, 'acertos')
  const qAnt = soma(sesAnt, 'questoes'), aAnt = soma(sesAnt, 'acertos')
  const redacoes = e.redacoes.filter((r) => naSemana(r.data))
  const notas = redacoes.map((r) => notaTotal(r)).filter((n): n is number => n != null)
  const blocosFeitos = ses.filter((s) => s.cronograma_id).length
  const minutos = soma(ses, 'minutos')

  // Prioridades da próxima semana (no máximo 4), da mais importante para a menos.
  const prioridades: string[] = []
  const fraca = porMateria.filter((m) => m.questoes >= 10).sort((a, b) => a.acertos / a.questoes - b.acertos / b.questoes)[0]
  if (fraca && fraca.acertos / fraca.questoes < 0.7) prioridades.push(`Reforçar ${fraca.nome}: acerto de ${Math.round((fraca.acertos / fraca.questoes) * 100)}% nas questões da semana.`)
  const pendentes = e.revisoes.filter((r) => vencida(r.proxima, e.hoje)).length
  if (pendentes) prioridades.push(`Zerar ${pendentes} ${pendentes === 1 ? 'revisão pendente' : 'revisões pendentes'}.`)
  const estudadas = new Set(ses.map((s) => s.materia_id))
  const esquecida = e.materias.find((m) => !estudadas.has(m.id) && e.conteudos.some((c) => c.materia_id === m.id && c.frequencia === 'Alta' && c.status === 'não estudado'))
  if (esquecida) prioridades.push(`Dar tempo a ${esquecida.nome}: tem conteúdo que cai muito e não foi estudada nesta semana.`)
  if (!redacoes.length) prioridades.push('Escrever uma redação (meta: uma por semana).')
  else {
    const chaves: ChaveC[] = ['c1', 'c2', 'c3', 'c4', 'c5']
    const corrigidas = redacoes.filter((r) => notaTotal(r) != null)
    if (corrigidas.length) {
      const pior = chaves.reduce((m, k) => (media(corrigidas, k) < media(corrigidas, m) ? k : m), 'c1' as ChaveC)
      if (media(corrigidas, pior) < 160) prioridades.push(`Na redação, treinar ${COMPETENCIAS[pior].nome} (média ${Math.round(media(corrigidas, pior))}).`)
    }
  }
  if (minutos < e.metaMinutosDia * 5) prioridades.push(`Aumentar o tempo de foco: foram ${Math.round(minutos / 60)}h; a meta dá cerca de ${Math.round((e.metaMinutosDia * 5) / 60)}h por semana.`)

  return {
    inicio: e.inicio, fim, dias, minutos, minutosAnterior: soma(sesAnt, 'minutos'),
    diasEstudados: dias.filter((d) => d.minutos > 0).length,
    questoes, acertos, acerto: questoes ? acertos / questoes : null, acertoAnterior: qAnt ? aAnt / qAnt : null,
    porMateria,
    revisoesFeitas: e.revisoes.filter((r) => naSemana(r.ultima)).length,
    aulasAssistidas: e.aulas.filter((a) => naSemana(a.assistida_em)).length,
    redacoes: redacoes.length, mediaRedacao: notas.length ? notas.reduce((a, b) => a + b, 0) / notas.length : null,
    simulados: e.simulados.filter((s) => naSemana(s.data)),
    conteudosAvancados: e.conteudos.filter((c) => naSemana(c.revisado_em)).length,
    blocosPlanejados: e.blocos.length, blocosFeitos,
    prioridades: prioridades.slice(0, 4),
  }
}

function media(l: Partial<Record<ChaveC, number | null>>[], k: ChaveC) {
  return l.reduce((s, r) => s + (r[k] ?? 0), 0) / (l.length || 1)
}
