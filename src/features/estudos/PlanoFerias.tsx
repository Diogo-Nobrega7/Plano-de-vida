import { useMemo, useRef, useState } from 'react'
import { ChevronDown, ExternalLink, ListChecks, Palmtree, PlayCircle, Sparkles } from 'lucide-react'
import { QuestoesDia } from './QuestoesDia'
import { lerRespostas, useVersaoRespostas } from './respostasPlano'
import { FIXACAO } from '@/lib/fixacao'
import { Badge, Button, Card, CardTitulo, Modal, cx } from '@/components/ui'
import { useTabela } from '@/data/hooks'
import { hojeISO, inicioSemana } from '@/lib/datas'
import { dataBR } from '@/lib/format'
import { DIAS_CURTOS, diaDaSemana } from '@/lib/cronograma'
import { ASSUNTOS, FIM_FERIAS, questoesPendentes, blocosFerias, diasDoPlano, metasFerias, proximoDiaDeEstudo, urlVideo, videosDoPlano, minutosDasAulas, type DiaPlano, type MateriaFerias, type Video } from '@/lib/planoFerias'

const COR: Record<string, string> = { 'Química': '#34D399', 'Física': '#5482FF', 'Biologia': '#FB923C' }

/** Plano de férias de Natureza: o dia de hoje com os vídeos, todos os dias e o botão para aplicar. */
export function PlanoFerias() {
  const hoje = hojeISO()
  const blocos = useTabela('cronograma')
  const metas = useTabela('metas')
  const aulas = useTabela('aulas')
  const materias = useTabela('materias')
  const [todos, setTodos] = useState(false)
  const [confirmar, setConfirmar] = useState(false)
  const [sel, setSel] = useState<string | null>(null)
  const topo = useRef<HTMLDivElement>(null)
  const dias = useMemo(() => diasDoPlano(), [])
  const versao = useVersaoRespostas()
  const pendentes = useMemo(() => questoesPendentes(dias, hoje, lerRespostas), [dias, hoje, versao]) // eslint-disable-line react-hooks/exhaustive-deps
  if (hoje > FIM_FERIAS) return null

  const faltamTotal = pendentes.reduce((t, p) => t + p.faltam, 0)
  const proximo = proximoDiaDeEstudo(hoje)
  const dia = (sel && dias.find((d) => d.data === sel)) || proximo
  const rotulo = !dia ? '' : dia.data === hoje ? 'Hoje' : dia === proximo && !sel ? `Próximo: ${DIAS_CURTOS[diaDaSemana(dia.data)]} ${dataBR(dia.data).slice(0, 5)}` : `${DIAS_CURTOS[diaDaSemana(dia.data)]} ${dataBR(dia.data).slice(0, 5)}`
  const idMat = (m: MateriaFerias | null) => (m ? materias.dados.find((x) => x.nome === m)?.id ?? null : null)
  const urlsAulas = new Set(aulas.dados.map((a) => a.url))
  const doPlano = videosDoPlano()
  const videosFaltando = doPlano.filter((x) => !urlsAulas.has(urlVideo(x.video)) && idMat(x.materia))
  // Vídeos de versões antigas do plano que você ainda não assistiu: saem da lista quando ela é atualizada.
  const assuntosPlano = new Set(doPlano.map((x) => x.assunto)), urlsPlano = new Set(doPlano.map((x) => urlVideo(x.video)))
  const antigos = aulas.dados.filter((a) => !a.assistida && a.conteudo && assuntosPlano.has(a.conteudo) && !urlsPlano.has(a.url))
  const escolher = (data: string) => { setSel(data === proximo?.data ? null : data); topo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }
  async function adicionarVideos() {
    if (antigos.length) await aulas.remover(antigos.map((a) => a.id), `${antigos.length} vídeos antigos do plano saíram de Aulas`)
    await aulas.inserir(videosFaltando.map((x) => ({ materia_id: idMat(x.materia)!, conteudo: x.assunto, titulo: x.video.titulo, url: urlVideo(x.video), canal: x.video.canal, assistida: false, assistida_em: null, notas: null })), `${videosFaltando.length} vídeos novos em Aulas`)
  }
  const aplicado = blocos.dados.some((b) => b.titulo?.endsWith(': aula + exercícios'))
  const semanas = dias.reduce<Record<string, DiaPlano[]>>((acc, d) => { (acc[inicioSemana(d.data)] ??= []).push(d); return acc }, {})

  async function aplicar() {
    const ids: Partial<Record<MateriaFerias, string>> = {}
    for (const n of ['Química', 'Física', 'Biologia'] as const) ids[n] = materias.dados.find((m) => m.nome === n)?.id
    if (blocos.dados.length) await blocos.remover(blocos.dados.map((b) => b.id), 'Cronograma anterior apagado')
    const ok = await blocos.inserir(blocosFerias(ids), 'Plano de férias aplicado')
    if (!ok) return
    const titulos = new Set(metas.dados.map((m) => m.titulo))
    const novasMetas = metasFerias().filter((m) => !titulos.has(m.titulo))
    if (novasMetas.length) await metas.inserir(novasMetas, `${novasMetas.length} metas criadas`)
    const urls = new Set(aulas.dados.map((a) => a.url))
    const novas = videosDoPlano().filter((x) => !urls.has(urlVideo(x.video))).map((x) => ({
      materia_id: ids[x.materia] ?? null, conteudo: x.assunto, titulo: x.video.titulo, url: urlVideo(x.video), canal: x.video.canal, assistida: false, assistida_em: null, notas: null,
    })).filter((a): a is typeof a & { materia_id: string } => !!a.materia_id)
    if (novas.length) await aulas.inserir(novas, `${novas.length} aulas na sua lista`)
    setConfirmar(false)
  }

  return (
    <Card>
      <CardTitulo titulo="Férias · Ciências da Natureza" sub={`Uma matéria por dia, de ${dataBR('2026-12-01').slice(0, 5)} a ${dataBR(FIM_FERIAS).slice(0, 5)}`} icone={<Palmtree size={18} />}
        acao={!aplicado ? <Button tamanho="sm" icone={<Sparkles size={14} />} onClick={() => setConfirmar(true)}>Aplicar plano</Button> : videosFaltando.length ? <Button tamanho="sm" variante="secundario" onClick={adicionarVideos}>Atualizar Aulas ({videosFaltando.length} vídeos novos)</Button> : <Badge tom="ok">aplicado</Badge>} />

      {pendentes.length > 0 && (
        <div className={cx('mb-4 rounded-xl p-3.5 ring-1', diaDaSemana(hoje) === 5 ? 'bg-fire-soft ring-fire/30' : 'bg-sunken ring-line')}>
          <p className="text-[13.5px] font-semibold">{faltamTotal} {faltamTotal === 1 ? 'questão pendente' : 'questões pendentes'} de dias anteriores{diaDaSemana(hoje) === 5 ? ' · hoje é o dia de pôr em dia' : ''}</p>
          <p className="text-[12.5px] text-muted mt-0.5">Faça no bloco de sábado ou como aquecimento no próximo dia da mesma matéria. As respostas que você já marcou ficam salvas.</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {pendentes.map((p) => (
              <button key={p.data} type="button" onClick={() => escolher(p.data)} className="rounded-full bg-surface px-2.5 py-1 text-[12px] ring-1 ring-line hover:ring-brand/50">
                <span className="text-muted num">{dataBR(p.data).slice(0, 5)}</span> {p.materia}: {p.assunto} · <b className="font-semibold num">{p.faltam}/{p.total}</b>
              </button>
            ))}
          </div>
        </div>
      )}

      <div ref={topo} className="scroll-mt-20">
        {dia && <DiaDetalhe key={dia.data} d={dia} rotulo={rotulo} destaque={dia.data === hoje} materiaId={idMat(dia.materia)} />}
        {sel && <button type="button" onClick={() => setSel(null)} className="mt-2 text-[12.5px] font-medium text-brand hover:underline">← Voltar para o dia de hoje</button>}
      </div>

      <button type="button" onClick={() => setTodos(!todos)} className="mt-4 flex items-center gap-1.5 text-[13px] font-medium text-brand hover:underline">
        <ChevronDown size={15} className={cx('transition-transform', todos && 'rotate-180')} />{todos ? 'Esconder os dias' : `Ver todos os ${dias.length} dias (toque em um para abrir)`}
      </button>
      {todos && (
        <div className="mt-3 flex flex-col gap-4">
          {Object.entries(semanas).map(([seg, lista], i) => (
            <div key={seg}>
              <p className="rotulo mb-1.5">Semana {i + 1}</p>
              <ul className="flex flex-col divide-y divide-line rounded-lg ring-1 ring-line">
                {lista.map((d) => (
                  <li key={d.data}><button type="button" onClick={() => escolher(d.data)} aria-current={d.data === dia?.data}
                    className={cx('flex w-full flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-left text-[13px] transition hover:bg-sunken', d.data === hoje && 'bg-brand-soft', d.data === dia?.data && 'ring-2 ring-inset ring-brand/50', d.data < hoje && 'opacity-60')}>
                    <span className="w-[4.75rem] shrink-0 whitespace-nowrap text-muted num">{DIAS_CURTOS[diaDaSemana(d.data)]} {dataBR(d.data).slice(0, 5)}</span>
                    {d.materia ? <span className="h-2 w-2 rounded-full shrink-0" style={{ background: COR[d.materia] }} /> : null}
                    <span className={cx('min-w-0 flex-1 basis-40', d.tipo === 'livre' || d.tipo === 'folga' ? 'text-faint' : 'font-medium')}>{d.materia ? `${d.materia}: ` : ''}{d.assunto}</span>
                    {d.videos.length > 0 && <span className="flex items-center gap-1 text-[12px] text-muted"><PlayCircle size={13} />{d.videos.length}</span>}
                    {d.questoes.length > 0 && <span className="flex items-center gap-1 text-[12px] text-muted"><ListChecks size={13} />{d.questoes.length}</span>}
                  </button></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}

      <Modal aberto={confirmar} titulo="Aplicar plano de férias" onFechar={() => setConfirmar(false)}>
        <div className="flex flex-col gap-4 text-sm">
          <p>O Rumo vai:</p>
          <ul className="list-disc pl-5 text-muted flex flex-col gap-1">
            <li>trocar o cronograma atual{blocos.dados.length ? ` (${blocos.dados.length} blocos)` : ''} por 12 blocos: seg/qui Química, ter/sex Física, qua Biologia (9h–10h30 aula, 10h45 questões) e sábado de questões;</li>
            <li>criar 12 metas: uma por semana e uma para cada prova (19/12, 09/01 e 30/01);</li>
            <li>colocar os vídeos do plano na sua lista de Aulas.</li>
          </ul>
          <p className="text-xs text-faint">Dá para desfazer o cronograma apagado pelo aviso que aparece embaixo.</p>
          <div className="flex justify-end gap-2"><Button variante="fantasma" onClick={() => setConfirmar(false)}>Cancelar</Button><Button onClick={aplicar}>Aplicar</Button></div>
        </div>
      </Modal>
    </Card>
  )
}

export function DiaDetalhe({ d, rotulo, destaque, materiaId = null }: { d: DiaPlano; rotulo: string; destaque: boolean; materiaId?: string | null }) {
  const [praticar, setPraticar] = useState(false)
  const principais = d.videos.filter((v) => !v.extra), extras = d.videos.filter((v) => v.extra)
  const min = minutosDasAulas(d.videos)
  const pos = d.materia ? ASSUNTOS[d.materia].findIndex((a) => a.assunto === d.assunto) : -1
  const fixacao = d.tipo === 'aula' && pos >= 0 ? FIXACAO[`${d.materia}|${pos}`] ?? [] : []
  return (
    <div className="rounded-xl bg-sunken p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tom={destaque ? 'brand' : 'neutro'}>{rotulo}</Badge>
        {d.materia && <span className="text-[12.5px] font-semibold" style={{ color: COR[d.materia] }}>{d.materia}</span>}
      </div>
      <p className="titulo text-lg mt-2">{d.assunto}</p>
      <dl className="mt-3 grid gap-2 text-[13px] sm:grid-cols-2">
        <div><dt className="rotulo">{d.tipo === 'aula' ? 'Bloco 1 · 9h–10h30' : 'Bloco 1'}</dt><dd className="text-muted mt-0.5">{d.bloco1}</dd></div>
        {d.bloco2 && <div><dt className="rotulo">{d.tipo === 'aula' ? `Bloco 2 · 10h45–${d.materia === 'Biologia' ? '11h15' : '11h30'}` : 'Bloco 2'}</dt><dd className="text-muted mt-0.5">{d.bloco2}</dd></div>}
      </dl>
      {principais.length > 0 && (
        <div className="mt-4">
          <p className="rotulo">Sequência do dia · {principais.length} {principais.length === 1 ? 'aula' : 'aulas'}{min ? ` · ${min} min` : ''}</p>
          {min > 80 && <p className="text-[12px] text-faint mt-0.5">Passa de 1h20: assista em 1,25x para caber no bloco 1, ou termine no começo do bloco 2.</p>}
          <ol className="mt-2 flex flex-col gap-1.5">{principais.map((v, i) => <LinhaVideo key={v.id} v={v} n={i + 1} />)}</ol>
        </div>
      )}
      {extras.length > 0 && (
        <div className="mt-3">
          <p className="rotulo">{principais.length ? 'Se der tempo (aprofundamento)' : 'Escolha a revisão da área em que mais errou'}</p>
          <ul className="mt-2 flex flex-col gap-1.5">{extras.map((v) => <LinhaVideo key={v.id} v={v} />)}</ul>
        </div>
      )}
      {fixacao.length > 0 && (
        <div className="mt-4">
          <p className="rotulo">Fixação antes do ENEM · {fixacao.length} exercícios rápidos</p>
          <p className="text-[12px] text-faint mt-0.5">Faça no caderno e só depois abra a resposta. São o degrau entre a aula e a questão da prova.</p>
          <ol className="mt-2 flex flex-col gap-1.5">
            {fixacao.map((f, i) => (
              <li key={i}>
                <details className="group rounded-lg bg-surface px-3 py-2 ring-1 ring-line open:ring-brand/40">
                  <summary className="flex cursor-pointer list-none items-start gap-2.5 text-[13px]">
                    <span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-sunken text-[11px] font-semibold text-muted num">{i + 1}</span>
                    <span className="flex-1">{f.p}</span>
                    <span className="shrink-0 text-[12px] font-medium text-brand group-open:hidden">ver resposta</span>
                  </summary>
                  <p className="mt-2 pl-7 text-[13px] text-ok">{f.r}</p>
                </details>
              </li>
            ))}
          </ol>
        </div>
      )}
      {d.questoes.length > 0 && (
        <>
          <Button className="mt-3" tamanho="sm" icone={<ListChecks size={15} />} onClick={() => setPraticar(true)}>Fazer as {d.questoes.length} questões do dia</Button>
          <QuestoesDia dia={d} materiaId={materiaId} aberto={praticar} onFechar={() => setPraticar(false)} />
        </>
      )}
    </div>
  )
}

function LinhaVideo({ v, n }: { v: Video; n?: number }) {
  return (
    <li>
      <a href={urlVideo(v)} target="_blank" rel="noreferrer" className={cx('group flex items-start gap-2.5 rounded-lg px-3 py-2 ring-1 ring-line hover:ring-brand/40', n ? 'bg-surface' : 'bg-surface/60')}>
        {n ? <span className="mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-soft text-[11px] font-semibold text-brand num">{n}</span> : <PlayCircle size={17} className="mt-0.5 shrink-0 text-faint" />}
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] font-medium group-hover:text-brand">{v.titulo}</span>
          <span className="block text-[12px] text-muted">{[v.canal, v.dur, v.vis && `${v.vis} de visualizações`].filter(Boolean).join(' · ')}</span>
        </span>
        <ExternalLink size={13} className="mt-1 shrink-0 text-faint" />
      </a>
    </li>
  )
}
