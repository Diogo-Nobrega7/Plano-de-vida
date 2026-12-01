import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Check, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Badge, Button, Modal, Progress, cx } from '@/components/ui'
import { useTabela } from '@/data/hooks'
import { hojeISO } from '@/lib/datas'
import type { DiaPlano } from '@/lib/planoFerias'

interface Questao { autoral?: boolean; ano: number; numero: number; contexto: string; pergunta: string; alternativas: { letra: string; texto: string; imagem: string | null }[]; correta: string }

let banco: Promise<Record<string, Questao>> | null = null
const carregar = () => (banco ??= fetch(`${import.meta.env.BASE_URL}questoes-natureza.json`).then((r) => { if (!r.ok) throw new Error(); return r.json() }).catch((e) => { banco = null; throw e }))

const chave = (data: string) => `rumo:questoes:${data}`
function lerRespostas(data: string): Record<string, string> {
  try { return JSON.parse(localStorage.getItem(chave(data)) || '{}') } catch { return {} }
}

/** Texto das questões: só imagens, negrito, itálico e quebras de linha (sem HTML). */
function Texto({ md }: { md: string }) {
  const linhas = md.replace(/\\-/g, '-').replace(/\\\[/g, '[').replace(/\\\]/g, ']').split(/\n+/)
  return (
    <>{linhas.map((l, i) => {
      const partes: ReactNode[] = []
      const re = /!\[[^\]]*\]\((https?:[^)\s]+)\)|\*\*(.+?)\*\*|_(.+?)_/g
      let ult = 0, m: RegExpExecArray | null
      while ((m = re.exec(l))) {
        if (m.index > ult) partes.push(l.slice(ult, m.index))
        if (m[1]) partes.push(<img key={m.index} src={m[1]} alt="Figura da questão" loading="lazy" className="my-2 max-w-full rounded-md bg-white" />)
        else if (m[2]) partes.push(<b key={m.index}>{m[2]}</b>)
        else partes.push(<i key={m.index}>{m[3]}</i>)
        ult = re.lastIndex
      }
      if (ult < l.length) partes.push(l.slice(ult))
      return partes.length ? <span key={i} className="block mb-2 whitespace-pre-line">{partes.map((p, j) => <Fragment key={j}>{p}</Fragment>)}</span> : null
    })}</>
  )
}

/** Resolve as questões do ENEM separadas para um dia do plano. */
export function QuestoesDia({ dia, materiaId, aberto, onFechar }: { dia: DiaPlano; materiaId: string | null; aberto: boolean; onFechar: () => void }) {
  const sessoes = useTabela('sessoes')
  const revisoes = useTabela('revisoes')
  const [qs, setQs] = useState<Record<string, Questao> | null>(null)
  const [erro, setErro] = useState(false)
  const [i, setI] = useState(0)
  const [resp, setResp] = useState<Record<string, string>>(() => lerRespostas(dia.data))
  const [salvo, setSalvo] = useState(false)

  useEffect(() => { if (aberto) carregar().then(setQs, () => setErro(true)) }, [aberto])
  useEffect(() => { setResp(lerRespostas(dia.data)); setI(0); setSalvo(false) }, [dia.data])
  useEffect(() => { try { localStorage.setItem(chave(dia.data), JSON.stringify(resp)) } catch { /* sem armazenamento */ } }, [resp, dia.data])

  const ids = dia.questoes
  const id = ids[i]
  const q = qs?.[id]
  const marcada = resp[id]
  const respondidas = ids.filter((x) => resp[x])
  const acertos = qs ? respondidas.filter((x) => resp[x] === qs[x]?.correta).length : 0
  const fim = respondidas.length === ids.length

  async function salvar() {
    if (!qs) return
    const erradas = ids.filter((x) => resp[x] && resp[x] !== qs[x].correta)
    const ok = await sessoes.inserir({ data: hojeISO(), materia_id: materiaId, minutos: dia.materia === 'Biologia' ? 30 : 45, questoes: respondidas.length, acertos, observacoes: `Questões do plano: ${dia.assunto}`, cronograma_id: null }, `${acertos} de ${respondidas.length} certas · sessão salva`)
    if (ok && erradas.length) {
      await revisoes.inserir(erradas.map((x) => ({
        tipo: 'erro' as const, materia_id: materiaId, frente: `${qs[x].autoral ? 'Questão autoral' : `ENEM ${qs[x].ano} · questão ${qs[x].numero}`} (${dia.assunto})`, verso: `Resposta certa: ${qs[x].correta}. Você marcou ${resp[x]}.`,
        origem: 'Plano de férias', caixa: 1, proxima: hojeISO(), feitas: 0, ultima: null,
      })), `${erradas.length} erros enviados para Revisões`)
    }
    if (ok) setSalvo(true)
  }

  return (
    <Modal aberto={aberto} titulo={`Questões · ${dia.assunto}`} onFechar={onFechar}>
      {erro ? <p className="text-sm text-bad">Não deu para carregar as questões. Confira a internet e tente de novo.</p>
        : !q ? <p className="text-sm text-muted">Carregando questões…</p> : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 text-[12.5px] text-muted">
            <span>Questão {i + 1} de {ids.length} · <b className="text-ink font-medium">{q.autoral ? 'Questão autoral no estilo ENEM' : `ENEM ${q.ano}, nº ${q.numero}`}</b></span>
            <span className="num">{acertos}/{respondidas.length} certas</span>
          </div>
          <Progress valor={respondidas.length / ids.length} />
          <div className="max-h-[50vh] overflow-y-auto pr-1 text-[14px] leading-relaxed">
            <Texto md={q.contexto} />
            {q.pergunta && <div className="font-medium mt-2"><Texto md={q.pergunta} /></div>}
          </div>
          <div className="flex flex-col gap-1.5">
            {q.alternativas.map((a) => {
              const certa = a.letra === q.correta, escolhida = a.letra === marcada
              return (
                <button key={a.letra} type="button" disabled={!!marcada} onClick={() => setResp({ ...resp, [id]: a.letra })}
                  className={cx('flex items-start gap-2.5 rounded-lg px-3 py-2 text-left text-[13.5px] ring-1 transition',
                    !marcada && 'ring-line hover:ring-brand/50 hover:bg-brand-soft/40',
                    marcada && certa && 'ring-ok/50 bg-ok-soft', marcada && escolhida && !certa && 'ring-bad/50 bg-bad-soft', marcada && !certa && !escolhida && 'ring-line opacity-60')}>
                  <span className="font-semibold w-4 shrink-0">{a.letra}</span>
                  <span className="min-w-0 flex-1">{a.imagem ? <img src={a.imagem} alt={`Alternativa ${a.letra}`} className="max-w-full rounded bg-white" /> : <Texto md={a.texto} />}</span>
                  {marcada && certa && <Check size={16} className="text-ok shrink-0" />}
                  {marcada && escolhida && !certa && <X size={16} className="text-bad shrink-0" />}
                </button>
              )
            })}
          </div>
          <div className="flex items-center justify-between gap-2">
            <Button variante="fantasma" tamanho="sm" icone={<ChevronLeft size={15} />} disabled={i === 0} onClick={() => setI(i - 1)}>Anterior</Button>
            {fim && !salvo ? <Button tamanho="sm" onClick={salvar}>Salvar resultado</Button> : fim ? <Badge tom="ok">resultado salvo</Badge> : null}
            <Button variante="secundario" tamanho="sm" disabled={i === ids.length - 1} onClick={() => setI(i + 1)}>Próxima<ChevronRight size={15} /></Button>
          </div>
          {fim && !salvo && <p className="text-xs text-faint">Salvar registra a sessão com os acertos e manda as erradas para Revisões.</p>}
        </div>
      )}
    </Modal>
  )
}
