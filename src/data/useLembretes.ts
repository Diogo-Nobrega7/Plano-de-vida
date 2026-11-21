/** Lembretes do momento, recalculados a cada minuto (para o sino e as notificações). */
import { useEffect, useMemo, useState } from 'react'
import { useTabela } from './hooks'
import { useProgresso } from './useProgresso'
import { gerarLembretes } from '@/lib/lembretes'
import { diaDaSemana } from '@/lib/cronograma'
import { hojeISO } from '@/lib/datas'

export function useLembretes() {
  const [agora, setAgora] = useState(() => new Date())
  useEffect(() => { const t = setInterval(() => setAgora(new Date()), 60_000); return () => clearInterval(t) }, [])
  const revisoes = useTabela('revisoes')
  const cronograma = useTabela('cronograma', [{ coluna: 'inicio' }])
  const metas = useTabela('metas')
  const decisoes = useTabela('decisoes')
  const materias = useTabela('materias')
  const { sessoes, seq } = useProgresso()

  return useMemo(() => {
    const hoje = hojeISO(agora)
    const nome = new Map(materias.dados.map((m) => [m.id, m.nome]))
    const blocosHoje = cronograma.dados.filter((b) => b.dia === diaDaSemana(hoje)).map((b) => ({
      id: b.id, inicio: b.inicio, titulo: b.titulo, materia: (b.materia_id && nome.get(b.materia_id)) || undefined,
      feito: sessoes.some((s) => s.cronograma_id === b.id && s.data === hoje),
    }))
    return gerarLembretes({
      hoje, agoraMin: agora.getHours() * 60 + agora.getMinutes(), revisoes: revisoes.dados, blocosHoje,
      metas: metas.dados, decisoes: decisoes.dados, sequencia: seq.atual, estudouHoje: seq.estudouHoje,
    })
  }, [agora, revisoes.dados, cronograma.dados, metas.dados, decisoes.dados, materias.dados, sessoes, seq])
}
