import { useMemo, useState } from 'react'
import { CheckCircle2, ExternalLink, FileText, Plus, Trash2 } from 'lucide-react'
import { Badge, Button, Cabecalho, Campo, Card, CardTitulo, Input, Modal, NumberInput, Segmented, Select, Textarea, Vazio, cx } from '@/components/ui'
import { useTabela } from '@/data/hooks'
import { hojeISO } from '@/lib/datas'
import { dataBR, minutos as fmtMin } from '@/lib/format'
import { ANOS_PROVA, AREAS_DIA, NOME_AREA, PAGINA_INEP, QUESTOES_POR_AREA, acertosPorErradas, areaDaQuestao, lerQuestoes, type AreaProva } from '@/lib/provas'
import type { Prova } from '@/data/tipos'

const pct = (n: number) => `${Math.round((n / QUESTOES_POR_AREA) * 100)}%`

export function ProvasPage() {
  const provas = useTabela('provas', [{ coluna: 'data', asc: false }])
  const revisoes = useTabela('revisoes')
  const materias = useTabela('materias')
  const [modal, setModal] = useState(false)
  const [f, setF] = useState({ ano: ANOS_PROVA[0], dia: 1 as 1 | 2, data: hojeISO(), minutos: null as number | null, modo: 'erradas' as 'erradas' | 'total', erradas: '', acertos: {} as Partial<Record<AreaProva, number | null>>, observacoes: '', criarRevisoes: true })

  const [matErro, setMatErro] = useState<Record<number, string>>({})
  const natureza = materias.dados.filter((m) => m.area === 'Natureza')
  const errosCN = f.dia === 2 ? lerQuestoes(f.erradas, 2).filter((n) => areaDaQuestao(n) === 'cn') : []
  const lidas = useMemo(() => lerQuestoes(f.erradas, f.dia), [f.erradas, f.dia])
  const acertosCalc = f.modo === 'erradas' ? acertosPorErradas(lidas, f.dia) : f.acertos
  const melhor = (ano: number, dia: 1 | 2) => provas.dados.filter((p) => p.ano === ano && p.dia === dia)
    .sort((a, b) => total(b) - total(a))[0]

  function abrir(ano = ANOS_PROVA[0], dia: 1 | 2 = 1) {
    setF({ ...f, ano, dia, data: hojeISO(), erradas: '', acertos: {}, observacoes: '', minutos: null })
    setMatErro({})
    setModal(true)
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    const acertos = Object.fromEntries(AREAS_DIA[f.dia].map((a) => [a, Math.max(0, Math.min(QUESTOES_POR_AREA, Number(acertosCalc[a] ?? 0)))]))
    const ok = await provas.inserir({ ano: f.ano, dia: f.dia, data: f.data, minutos: f.minutos, acertos, erradas: f.modo === 'erradas' ? lidas : [], observacoes: f.observacoes || null }, 'Prova registrada')
    if (ok && f.modo === 'erradas' && f.criarRevisoes && lidas.length) {
      // Cada questão errada vira um item no banco de erros, já com a matéria da área quando dá para saber.
      const materiaDaArea: Partial<Record<AreaProva, string | undefined>> = {
        mt: materias.dados.find((m) => m.area === 'Matemática')?.id,
      }
      await revisoes.inserir(lidas.map((n) => ({
        tipo: 'erro' as const, materia_id: matErro[n] ?? materiaDaArea[areaDaQuestao(n)!] ?? null,
        frente: `ENEM ${f.ano} · ${f.dia}º dia · questão ${n} (${NOME_AREA[areaDaQuestao(n)!]})`, verso: null, origem: 'Prova oficial',
        caixa: 1, proxima: hojeISO(), feitas: 0, ultima: null,
      })), `${lidas.length} questões enviadas para Revisões`)
    }
    if (ok) setModal(false)
  }

  return (
    <div className="flex flex-col gap-6">
      <Cabecalho etiqueta="Estudos" titulo="Provas oficiais" sub="Faça as provas antigas do ENEM com tempo marcado, registre os erros e transforme cada um em revisão."
        acao={<>
          <a href={PAGINA_INEP} target="_blank" rel="noreferrer"><Button variante="secundario" icone={<ExternalLink size={15} />}>Provas no site do Inep</Button></a>
          <Button icone={<Plus size={16} />} onClick={() => abrir()}>Registrar prova</Button>
        </>} />

      <Card className="!p-4 text-[13px] text-muted flex flex-wrap gap-x-6 gap-y-1">
        <span><b className="text-ink font-medium">1º dia:</b> Linguagens (1–45) e Humanas (46–90) + redação · 5h30</span>
        <span><b className="text-ink font-medium">2º dia:</b> Natureza (91–135) e Matemática (136–180) · 5h</span>
        <span>Os PDFs e gabaritos oficiais estão no site do Inep, por ano.</span>
      </Card>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ANOS_PROVA.map((ano) => (
          <Card key={ano} className="!p-4">
            <div className="flex items-center justify-between mb-3">
              <p className="titulo text-lg">ENEM {ano}</p>
              <a href={PAGINA_INEP} target="_blank" rel="noreferrer" className="text-[12.5px] text-brand hover:underline flex items-center gap-1">PDF e gabarito <ExternalLink size={12} /></a>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([1, 2] as const).map((dia) => {
                const p = melhor(ano, dia)
                return (
                  <button key={dia} type="button" onClick={() => abrir(ano, dia)}
                    className={cx('rounded-lg border p-3 text-left transition-colors', p ? 'border-ok/30 bg-ok-soft/60 hover:border-ok/60' : 'border-dashed border-line hover:border-brand/50 hover:bg-brand-soft/40')}>
                    <span className="flex items-center justify-between text-[12.5px] font-medium">{dia}º dia{p && <CheckCircle2 size={14} className="text-ok" />}</span>
                    {p ? (
                      <span className="mt-1 block text-[12px] text-muted num">{AREAS_DIA[dia].map((a) => `${NOME_AREA[a].slice(0, 3)} ${p.acertos[a] ?? 0}`).join(' · ')}</span>
                    ) : <span className="mt-1 block text-[12px] text-faint">{AREAS_DIA[dia].map((a) => NOME_AREA[a]).join(' + ')}</span>}
                  </button>
                )
              })}
            </div>
          </Card>
        ))}
      </div>

      <Card className="!p-0 overflow-hidden">
        <div className="p-5 pb-0"><CardTitulo titulo="Histórico" sub={`${provas.dados.length} provas registradas`} icone={<FileText />} /></div>
        {provas.dados.length ? (
          <div className="overflow-x-auto">
            <table className="tabela min-w-[620px]">
              <thead><tr><th>Data</th><th>Prova</th><th>Acertos</th><th>Tempo</th><th>Erros</th><th /></tr></thead>
              <tbody>
                {provas.dados.map((p) => (
                  <tr key={p.id} className="group">
                    <td className="text-muted num">{dataBR(p.data)}</td>
                    <td className="font-medium">ENEM {p.ano} · {p.dia}º dia</td>
                    <td><span className="flex flex-wrap gap-1.5">{AREAS_DIA[p.dia].map((a) => <Badge key={a} tom={(p.acertos[a] ?? 0) / 45 >= 0.7 ? 'ok' : (p.acertos[a] ?? 0) / 45 >= 0.5 ? 'brand' : 'bad'}>{NOME_AREA[a]} {p.acertos[a] ?? 0}/45 · {pct(p.acertos[a] ?? 0)}</Badge>)}</span></td>
                    <td className="num text-muted">{p.minutos ? fmtMin(p.minutos) : '—'}</td>
                    <td className="text-[12.5px] text-muted max-w-[200px] truncate" title={p.erradas.join(', ')}>{p.erradas.length ? p.erradas.join(', ') : '—'}</td>
                    <td className="text-right"><button type="button" aria-label="Apagar prova" onClick={() => provas.remover(p.id, 'Prova apagada')} className="text-faint hover:text-bad md:opacity-0 group-hover:opacity-100"><Trash2 size={15} /></button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <Vazio icone={<FileText size={22} />} titulo="Nenhuma prova registrada" texto="Baixe uma prova no site do Inep, faça com o tempo real e depois registre aqui as questões que errou." />}
      </Card>

      <Modal aberto={modal} titulo="Registrar prova" onFechar={() => setModal(false)}>
        <form onSubmit={salvar} className="flex flex-col gap-4">
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-4">
            <Campo rotulo="Ano">{(id) => <Select id={id} value={f.ano} onChange={(e) => setF({ ...f, ano: Number(e.target.value) })}>{ANOS_PROVA.map((a) => <option key={a}>{a}</option>)}</Select>}</Campo>
            <Campo rotulo="Dia">{(id) => <Select id={id} value={f.dia} onChange={(e) => setF({ ...f, dia: Number(e.target.value) as 1 | 2, erradas: '' })}><option value={1}>1º dia</option><option value={2}>2º dia</option></Select>}</Campo>
            <Campo rotulo="Feita em">{(id) => <Input id={id} type="date" value={f.data} onChange={(e) => setF({ ...f, data: e.target.value })} />}</Campo>
            <Campo rotulo="Minutos">{(id) => <NumberInput id={id} min={1} value={f.minutos} onValor={(v) => setF({ ...f, minutos: v })} />}</Campo>
          </div>
          <Segmented rotulo="Como registrar" valor={f.modo} onChange={(v) => setF({ ...f, modo: v })} opcoes={[{ valor: 'erradas', rotulo: 'Questões que errei' }, { valor: 'total', rotulo: 'Só o total de acertos' }]} />
          {f.modo === 'erradas' ? (
            <>
              <Campo rotulo={`Números das questões erradas (${f.dia === 1 ? '1 a 90' : '91 a 180'})`} dica="Separe por vírgula; intervalos com hífen. Ex.: 3, 17, 40-42">{(id) => <Textarea id={id} rows={2} value={f.erradas} onChange={(e) => setF({ ...f, erradas: e.target.value })} />}</Campo>
              {errosCN.length > 0 && natureza.length > 0 && (
                <div>
                  <p className="text-[13px] font-medium mb-1">De que matéria é cada erro de Natureza? <span className="text-faint font-normal">(opcional, mostra onde está o ponto fraco)</span></p>
                  <div className="flex flex-wrap gap-1.5">
                    {errosCN.map((n) => (
                      <span key={n} className="flex items-center gap-1 rounded-lg bg-sunken p-1 text-[12px]">
                        <span className="px-1 font-medium num">{n}</span>
                        {natureza.map((m) => (
                          <button key={m.id} type="button" aria-pressed={matErro[n] === m.id} title={m.nome} onClick={() => setMatErro({ ...matErro, [n]: m.id })}
                            className={cx('h-6 w-6 rounded-md font-semibold', matErro[n] === m.id ? 'bg-brand text-white' : 'text-muted hover:bg-surface')}>{m.nome[0]}</button>
                        ))}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4" checked={f.criarRevisoes} onChange={(e) => setF({ ...f, criarRevisoes: e.target.checked })} />Mandar as questões erradas para Revisões (revisão espaçada)</label>
            </>
          ) : (
            <div className="grid gap-4 grid-cols-2">
              {AREAS_DIA[f.dia].map((a) => <Campo key={a} rotulo={`Acertos em ${NOME_AREA[a]} (de 45)`}>{(id) => <NumberInput id={id} min={0} max={45} value={f.acertos[a] ?? null} onValor={(v) => setF({ ...f, acertos: { ...f.acertos, [a]: v } })} />}</Campo>)}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            {AREAS_DIA[f.dia].map((a) => (
              <div key={a} className="rounded-lg bg-sunken p-3"><p className="text-[12px] text-muted">{NOME_AREA[a]}</p><p className="titulo text-xl num">{acertosCalc[a] ?? 0}<span className="text-sm text-faint font-normal">/45</span></p></div>
            ))}
          </div>
          <Campo rotulo="Observações (opcional)">{(id) => <Input id={id} placeholder="Ex.: faltou tempo no fim" value={f.observacoes} onChange={(e) => setF({ ...f, observacoes: e.target.value })} />}</Campo>
          <p className="text-xs text-faint">O ENEM usa TRI: a nota não é só o número de acertos. Para estimar a nota, registre um simulado com a correção de um cursinho.</p>
          <div className="flex justify-end"><Button type="submit">Salvar prova</Button></div>
        </form>
      </Modal>
    </div>
  )
}

function total(p: Prova) {
  return Object.values(p.acertos).reduce((a: number, b) => a + (b ?? 0), 0)
}
