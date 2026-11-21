import { useMemo, useState } from 'react'
import { ArrowDownRight, ArrowUpRight, BookOpen, CalendarCheck, ChevronLeft, ChevronRight, ClipboardCopy, Flag, Gauge, Printer, Timer } from 'lucide-react'
import { Badge, Button, Cabecalho, Card, CardTitulo, Carregando, Kpi, Progress, cx, toast } from '@/components/ui'
import { useTabela } from '@/data/hooks'
import { usePerfil } from '@/app/PerfilContext'
import { hojeISO, inicioSemana, somarDias } from '@/lib/datas'
import { dataBR, dataCurta, minutos, numero } from '@/lib/format'
import { relatorioSemanal } from '@/lib/relatorio'

const DIAS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom']
const pct = (v: number | null) => (v == null ? '—' : `${Math.round(v * 100)}%`)

function Variacao({ atual, anterior, formato }: { atual: number | null; anterior: number | null; formato: (v: number) => string }) {
  if (atual == null || anterior == null || !anterior) return <span className="text-faint">sem semana anterior para comparar</span>
  const sobe = atual >= anterior
  return <span className={cx('inline-flex items-center gap-0.5', sobe ? 'text-ok' : 'text-bad')}>{sobe ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{formato(anterior)} na anterior</span>
}

export function RelatorioPage() {
  const { perfil } = usePerfil()
  const hoje = hojeISO()
  const [inicio, setInicio] = useState(() => inicioSemana(hoje))
  const t = {
    sessoes: useTabela('sessoes'), revisoes: useTabela('revisoes'), aulas: useTabela('aulas'), redacoes: useTabela('redacoes'),
    simulados: useTabela('simulados'), conteudos: useTabela('conteudos'), materias: useTabela('materias'), cronograma: useTabela('cronograma'),
  }
  const r = useMemo(() => relatorioSemanal({
    inicio, hoje, metaMinutosDia: perfil.missoes.minutos, sessoes: t.sessoes.dados, revisoes: t.revisoes.dados, aulas: t.aulas.dados,
    redacoes: t.redacoes.dados, simulados: t.simulados.dados, conteudos: t.conteudos.dados, materias: t.materias.dados, blocos: t.cronograma.dados,
  }), [inicio, hoje, perfil.missoes.minutos, t.sessoes.dados, t.revisoes.dados, t.aulas.dados, t.redacoes.dados, t.simulados.dados, t.conteudos.dados, t.materias.dados, t.cronograma.dados]) // eslint-disable-line react-hooks/exhaustive-deps

  if (t.sessoes.carregando) return <Carregando />
  const atual = inicio === inicioSemana(hoje)
  const maxDia = Math.max(60, ...r.dias.map((d) => d.minutos))

  function copiar() {
    const linhas = [
      `Rumo · semana de ${dataBR(r.inicio)} a ${dataBR(r.fim)}`,
      `Foco: ${minutos(r.minutos)} em ${r.diasEstudados} dia(s)`,
      `Questões: ${r.questoes} (${pct(r.acerto)} de acerto)`,
      `Revisões: ${r.revisoesFeitas} · Aulas: ${r.aulasAssistidas} · Redações: ${r.redacoes}${r.mediaRedacao ? ` (média ${Math.round(r.mediaRedacao)})` : ''}`,
      r.prioridades.length ? `Prioridades: ${r.prioridades.map((p, i) => `${i + 1}) ${p}`).join(' ')}` : '',
    ].filter(Boolean)
    navigator.clipboard.writeText(linhas.join('\n')).then(() => toast('Resumo copiado'))
  }

  return (
    <div className="flex flex-col gap-5 md:gap-6">
      <Cabecalho etiqueta="Hoje" titulo="Relatório semanal" sub={`De ${dataBR(r.inicio)} a ${dataBR(r.fim)}${atual ? ' · semana atual, ainda em andamento' : ''}`}
        acao={<>
          <div className="inline-flex items-center rounded-lg border border-line bg-surface">
            <button type="button" aria-label="Semana anterior" onClick={() => setInicio(somarDias(inicio, -7))} className="grid h-10 w-10 place-items-center text-muted hover:text-ink"><ChevronLeft size={17} /></button>
            <span className="px-1 text-[13px] font-medium num">{dataCurta(r.inicio)} – {dataCurta(r.fim)}</span>
            <button type="button" aria-label="Próxima semana" disabled={atual} onClick={() => setInicio(somarDias(inicio, 7))} className="grid h-10 w-10 place-items-center text-muted hover:text-ink disabled:opacity-30"><ChevronRight size={17} /></button>
          </div>
          <Button variante="secundario" icone={<ClipboardCopy size={15} />} onClick={copiar}>Copiar resumo</Button>
          <Button variante="secundario" icone={<Printer size={15} />} onClick={() => window.print()} className="hidden sm:inline-flex">Imprimir</Button>
        </>} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Kpi rotulo="Tempo de foco" valor={minutos(r.minutos)} icone={<Timer />} tom="ok" sub={<Variacao atual={r.minutos} anterior={r.minutosAnterior} formato={minutos} />} />
        <Kpi rotulo="Dias estudados" valor={`${r.diasEstudados} de 7`} icone={<CalendarCheck />} tom="fire" sub={r.diasEstudados >= 5 ? 'Constância excelente' : 'Meta: 5 dias ou mais'}>
          <Progress valor={r.diasEstudados / 7} cor="bg-fire" />
        </Kpi>
        <Kpi rotulo="Acerto em questões" valor={pct(r.acerto)} icone={<Gauge />} sub={r.questoes ? <Variacao atual={r.acerto} anterior={r.acertoAnterior} formato={(v) => pct(v)} /> : 'Nenhuma questão registrada'} />
        <Kpi rotulo="Cronograma" valor={r.blocosPlanejados ? `${r.blocosFeitos}/${r.blocosPlanejados}` : '—'} icone={<Flag />} sub={r.blocosPlanejados ? 'blocos concluídos' : 'Sem cronograma montado'}>
          {r.blocosPlanejados > 0 && <Progress valor={r.blocosFeitos / r.blocosPlanejados} />}
        </Kpi>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_1fr] items-start">
        <Card>
          <CardTitulo titulo="Foco por dia" sub={`Verde = bateu a meta diária de ${minutos(perfil.missoes.minutos)}`} icone={<Timer />} />
          <div className="flex h-44 items-end gap-2 sm:gap-3">
            {r.dias.map((d, i) => (
              <div key={d.data} className="flex h-full flex-1 flex-col items-center justify-end gap-1.5" title={`${dataBR(d.data)}: ${minutos(d.minutos)}`}>
                <span className="text-[10.5px] text-muted num">{d.minutos ? minutos(d.minutos) : ''}</span>
                <span className={cx('w-full rounded-t-md transition-all duration-500', d.minutos ? (d.minutos >= perfil.missoes.minutos ? 'bg-gradient-to-t from-ok/70 to-ok' : 'bg-gradient-to-t from-brand/70 to-brand-2') : 'bg-sunken')}
                  style={{ height: `${d.minutos ? Math.max(6, (d.minutos / maxDia) * 82) : 3}%` }} />
                <span className={cx('text-[11px]', d.data === hoje ? 'font-semibold text-brand' : 'text-faint')}>{DIAS[i]}</span>
              </div>
            ))}
          </div>
        </Card>

        <section className="hero rounded-xl p-5 md:p-6 text-white">
          <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-white/50">Para a próxima semana</p>
          <p className="text-[17px] font-semibold mt-0.5 mb-4">Prioridades</p>
          {r.prioridades.length ? (
            <ol className="flex flex-col gap-2">
              {r.prioridades.map((p, i) => (
                <li key={p} className="flex gap-3 rounded-lg bg-white/[.07] px-3 py-2.5 ring-1 ring-inset ring-white/10 text-[13.5px]">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/15 text-[11px] font-semibold">{i + 1}</span>{p}
                </li>
              ))}
            </ol>
          ) : <p className="text-white/70 text-sm">Semana redonda: nenhuma prioridade urgente. Mantenha o ritmo.</p>}
        </section>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.55fr_1fr] items-start">
        <Card className="!p-0 overflow-hidden">
          <div className="p-5 pb-0"><CardTitulo titulo="Por matéria" sub="Tempo e acerto registrados nas sessões" icone={<BookOpen />} /></div>
          {r.porMateria.length ? (
            <div className="overflow-x-auto">
              <table className="tabela min-w-[460px]">
                <thead><tr><th>Matéria</th><th>Tempo</th><th>Questões</th><th>Acerto</th></tr></thead>
                <tbody>
                  {r.porMateria.map((m) => {
                    const a = m.questoes ? m.acertos / m.questoes : null
                    return (
                      <tr key={m.nome}>
                        <td className="font-medium">{m.nome}</td>
                        <td className="num">{minutos(m.minutos)}</td>
                        <td className="num">{m.questoes || '—'}</td>
                        <td>{a == null ? <span className="text-faint">—</span> : <Badge tom={a >= 0.8 ? 'ok' : a >= 0.6 ? 'brand' : 'bad'}>{pct(a)}</Badge>}</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : <p className="px-5 pb-5 text-sm text-muted">Nenhuma sessão registrada nesta semana.</p>}
        </Card>

        <Card>
          <CardTitulo titulo="O que você entregou" />
          <ul className="flex flex-col divide-y divide-line -my-1 text-[13.5px]">
            {[
              ['Revisões feitas', numero(r.revisoesFeitas)], ['Aulas assistidas', numero(r.aulasAssistidas)],
              ['Conteúdos revisados/dominados', numero(r.conteudosAvancados)],
              ['Redações', r.redacoes ? `${r.redacoes}${r.mediaRedacao ? ` · média ${Math.round(r.mediaRedacao)}` : ''}` : '0'],
              ['Simulados', r.simulados.length ? r.simulados.map((s) => s.nome).join(', ') : '0'],
            ].map(([k, v]) => <li key={k} className="flex justify-between gap-3 py-2.5"><span className="text-muted">{k}</span><span className="font-medium num text-right">{v}</span></li>)}
          </ul>
        </Card>
      </div>
    </div>
  )
}
