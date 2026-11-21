import { useState } from 'react'
import { AlertTriangle, CheckCircle2, Clock, Loader, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, Cabecalho, Campo, Input, Kpi, Modal, Progress, Segmented, Select, Textarea, cx } from '@/components/ui'
import { useTabela } from '@/data/hooks'
import { situacaoMeta } from '@/lib/carreira'
import { dataBR } from '@/lib/format'
import type { Meta } from '@/data/tipos'

const AREAS = ['Carreira', 'Estudos', 'Finanças', 'Família', 'Saúde', 'Pessoal']
const COLUNAS: [Meta['status'], string, Meta['status'] | null][] = [['não iniciada', 'A fazer', 'em andamento'], ['em andamento', 'Em andamento', 'concluída'], ['concluída', 'Concluídas', null]]
const ROT = { concluida: ['Concluída', 'ok'], atrasada: ['Atrasada', 'bad'], 'em-breve': ['Vence em breve', 'fire'], 'no-prazo': ['No prazo', 'brand'], 'sem-prazo': ['Sem prazo', 'neutro'] } as const

export function MetasPage() {
  const metas = useTabela('metas', [{ coluna: 'prazo' }])
  const [filtro, setFiltro] = useState('Todas')
  const [edit, setEdit] = useState<Partial<Meta> | null>(null)
  const lista = metas.dados.filter((m) => filtro === 'Todas' || m.area === filtro)
  const feitas = metas.dados.filter((m) => m.status === 'concluída').length

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    const d = { titulo: edit!.titulo!.trim(), area: edit!.area ?? 'Pessoal', prazo: edit!.prazo || null, status: edit!.status ?? 'não iniciada', notas: edit!.notas || null }
    const ok = edit!.id ? await metas.atualizar(edit!.id, d, 'Meta salva') : await metas.inserir(d, 'Meta criada')
    if (ok) setEdit(null)
  }

  return (
    <div className="flex flex-col gap-6">
      <Cabecalho etiqueta="Carreira" titulo="Metas" sub="O que você quer conquistar, com prazo. O painel Hoje mostra as próximas."
        acao={<Button onClick={() => setEdit({ area: 'Carreira', status: 'não iniciada' })} icone={<Plus size={16} />}>Nova meta</Button>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Kpi rotulo="Concluídas" valor={`${feitas}/${metas.dados.length}`} icone={<CheckCircle2 />} tom="ok"><Progress valor={metas.dados.length ? feitas / metas.dados.length : 0} cor="bg-ok" /></Kpi>
        <Kpi rotulo="Em andamento" valor={metas.dados.filter((m) => m.status === 'em andamento').length} icone={<Loader />} />
        <Kpi rotulo="Vencem em 30 dias" valor={metas.dados.filter((m) => situacaoMeta(m.prazo, m.status) === 'em-breve').length} icone={<Clock />} tom="fire" />
        <Kpi rotulo="Atrasadas" valor={metas.dados.filter((m) => situacaoMeta(m.prazo, m.status) === 'atrasada').length} icone={<AlertTriangle />} tom="bad" />
      </div>
      <div className="overflow-x-auto -mx-1 px-1"><Segmented rotulo="Área" valor={filtro} onChange={setFiltro} opcoes={['Todas', ...AREAS].map((a) => ({ valor: a, rotulo: a }))} /></div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-start">
        {COLUNAS.map(([status, titulo, proximo]) => {
          const col = lista.filter((m) => m.status === status)
          return (
            <section key={status} className="rounded-xl border border-line bg-sunken/40 p-2.5">
              <div className="flex items-center justify-between px-2 py-1.5">
                <span className="text-[13px] font-semibold flex items-center gap-2"><span className={cx('h-2 w-2 rounded-full', status === 'concluída' ? 'bg-ok' : status === 'em andamento' ? 'bg-brand' : 'bg-faint')} />{titulo}</span>
                <span className="text-xs text-faint num">{col.length}</span>
              </div>
              <ul className="mt-1 flex flex-col gap-2">
                {col.map((m) => {
                  const s = situacaoMeta(m.prazo, m.status)
                  return (
                    <li key={m.id} className="group card !rounded-lg p-3.5 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-md">
                      <button type="button" className="w-full text-left" onClick={() => setEdit(m)}>
                        <p className={cx('text-[13.5px] font-medium leading-snug', m.status === 'concluída' && 'line-through text-muted')}>{m.titulo}</p>
                        {m.notas && <p className="mt-1 text-[12px] text-faint line-clamp-2">{m.notas}</p>}
                      </button>
                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <Badge>{m.area}</Badge>
                        {m.prazo && <Badge tom={ROT[s][1]}>{s === 'concluida' ? dataBR(m.prazo) : `${ROT[s][0]} · ${dataBR(m.prazo)}`}</Badge>}
                        <span className="ml-auto flex items-center gap-1">
                          {proximo && <button type="button" onClick={() => metas.atualizar(m.id, { status: proximo }, proximo === 'concluída' ? 'Meta concluída! 🎉' : 'Meta em andamento')}
                            className="rounded-md px-2 py-1 text-[12px] font-medium text-brand hover:bg-brand-soft">{proximo === 'concluída' ? 'Concluir' : 'Começar'} →</button>}
                          <button type="button" aria-label="Apagar meta" onClick={() => metas.remover(m.id, 'Meta apagada')} className="p-1 text-faint hover:text-bad md:opacity-0 group-hover:opacity-100"><Trash2 size={14} /></button>
                        </span>
                      </div>
                    </li>
                  )
                })}
                {!col.length && <li className="rounded-lg border border-dashed border-line px-3 py-5 text-center text-[12.5px] text-faint">Nada aqui</li>}
              </ul>
            </section>
          )
        })}
      </div>
      <Modal aberto={!!edit} titulo={edit?.id ? 'Editar meta' : 'Nova meta'} onFechar={() => setEdit(null)}>
        {edit && (
          <form onSubmit={salvar} className="flex flex-col gap-4">
            <Campo rotulo="Meta">{(id) => <Input id={id} required value={edit.titulo ?? ''} onChange={(e) => setEdit({ ...edit, titulo: e.target.value })} />}</Campo>
            <div className="grid gap-4 sm:grid-cols-3">
              <Campo rotulo="Área">{(id) => <Select id={id} value={edit.area} onChange={(e) => setEdit({ ...edit, area: e.target.value })}>{AREAS.map((a) => <option key={a}>{a}</option>)}</Select>}</Campo>
              <Campo rotulo="Prazo">{(id) => <Input id={id} type="date" value={edit.prazo ?? ''} onChange={(e) => setEdit({ ...edit, prazo: e.target.value })} />}</Campo>
              <Campo rotulo="Status">{(id) => <Select id={id} value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Meta['status'] })}>{['não iniciada', 'em andamento', 'concluída'].map((s) => <option key={s}>{s}</option>)}</Select>}</Campo>
            </div>
            <Campo rotulo="Notas">{(id) => <Textarea id={id} rows={3} value={edit.notas ?? ''} onChange={(e) => setEdit({ ...edit, notas: e.target.value })} />}</Campo>
            <div className="flex justify-end"><Button type="submit">Salvar</Button></div>
          </form>
        )}
      </Modal>
    </div>
  )
}
