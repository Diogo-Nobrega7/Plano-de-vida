import { useMemo, useState } from 'react'
import { ChevronDown, ExternalLink, ListChecks, Palmtree, PlayCircle, Sparkles } from 'lucide-react'
import { QuestoesDia } from './QuestoesDia'
import { Badge, Button, Card, CardTitulo, Modal, cx } from '@/components/ui'
import { useTabela } from '@/data/hooks'
import { hojeISO, inicioSemana } from '@/lib/datas'
import { dataBR, numero } from '@/lib/format'
import { DIAS_CURTOS, diaDaSemana } from '@/lib/cronograma'
import { FIM_FERIAS, blocosFerias, diasDoPlano, metasFerias, proximoDiaDeEstudo, urlVideo, videosDoPlano, type DiaPlano, type MateriaFerias } from '@/lib/planoFerias'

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
  const dias = useMemo(() => diasDoPlano(), [])
  if (hoje > FIM_FERIAS) return null

  const dia = proximoDiaDeEstudo(hoje)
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
        acao={!aplicado ? <Button tamanho="sm" icone={<Sparkles size={14} />} onClick={() => setConfirmar(true)}>Aplicar plano</Button> : <Badge tom="ok">aplicado</Badge>} />

      {dia && <DiaDetalhe d={dia} hoje={dia.data === hoje} materiaId={dia.materia ? materias.dados.find((m) => m.nome === dia.materia)?.id ?? null : null} />}

      <button type="button" onClick={() => setTodos(!todos)} className="mt-4 flex items-center gap-1.5 text-[13px] font-medium text-brand hover:underline">
        <ChevronDown size={15} className={cx('transition-transform', todos && 'rotate-180')} />{todos ? 'Esconder os dias' : `Ver todos os ${dias.length} dias`}
      </button>
      {todos && (
        <div className="mt-3 flex flex-col gap-4">
          {Object.entries(semanas).map(([seg, lista], i) => (
            <div key={seg}>
              <p className="rotulo mb-1.5">Semana {i + 1}</p>
              <ul className="flex flex-col divide-y divide-line rounded-lg ring-1 ring-line">
                {lista.map((d) => (
                  <li key={d.data} className={cx('flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-[13px]', d.data === hoje && 'bg-brand-soft', d.data < hoje && 'opacity-60')}>
                    <span className="w-16 shrink-0 text-muted num">{DIAS_CURTOS[diaDaSemana(d.data)]} {dataBR(d.data).slice(0, 5)}</span>
                    {d.materia ? <span className="h-2 w-2 rounded-full shrink-0" style={{ background: COR[d.materia] }} /> : null}
                    <span className={cx('min-w-0 flex-1', d.tipo === 'livre' || d.tipo === 'folga' ? 'text-faint' : 'font-medium')}>{d.materia ? `${d.materia}: ` : ''}{d.assunto}</span>
                    {d.videos[0] && <a href={urlVideo(d.videos[0])} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[12px] text-brand hover:underline"><PlayCircle size={13} />{d.videos.length} {d.videos.length === 1 ? 'vídeo' : 'vídeos'}</a>}
                  </li>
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

export function DiaDetalhe({ d, hoje, materiaId = null }: { d: DiaPlano; hoje: boolean; materiaId?: string | null }) {
  const [praticar, setPraticar] = useState(false)
  return (
    <div className="rounded-xl bg-sunken p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Badge tom={hoje ? 'brand' : 'neutro'}>{hoje ? 'Hoje' : `Próximo: ${DIAS_CURTOS[diaDaSemana(d.data)]} ${dataBR(d.data).slice(0, 5)}`}</Badge>
        {d.materia && <span className="text-[12.5px] font-semibold" style={{ color: COR[d.materia] }}>{d.materia}</span>}
      </div>
      <p className="titulo text-lg mt-2">{d.assunto}</p>
      <dl className="mt-3 grid gap-2 text-[13px] sm:grid-cols-2">
        <div><dt className="rotulo">{d.tipo === 'aula' ? 'Bloco 1 · 9h–10h30' : 'Bloco 1'}</dt><dd className="text-muted mt-0.5">{d.bloco1}</dd></div>
        {d.bloco2 && <div><dt className="rotulo">{d.tipo === 'aula' ? `Bloco 2 · 10h45–${d.materia === 'Biologia' ? '11h15' : '11h30'}` : 'Bloco 2'}</dt><dd className="text-muted mt-0.5">{d.bloco2}</dd></div>}
      </dl>
      {d.videos.length > 0 && (
        <ul className="mt-3 flex flex-col gap-1.5">
          {d.videos.map((v) => (
            <li key={v.id}>
              <a href={urlVideo(v)} target="_blank" rel="noreferrer" className="group flex items-start gap-2 rounded-lg bg-surface px-3 py-2 ring-1 ring-line hover:ring-brand/40">
                <PlayCircle size={17} className="mt-0.5 shrink-0 text-bad" />
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-medium group-hover:text-brand">{v.titulo}</span>
                  <span className="block text-[12px] text-muted">{v.canal}{v.views ? ` · ${numero(v.views)} visualizações` : ''}</span>
                </span>
                <ExternalLink size={13} className="mt-1 shrink-0 text-faint" />
              </a>
            </li>
          ))}
        </ul>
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
