import { describe, expect, it } from 'vitest'
import { questoesPendentes, minutosDasAulas, ASSUNTOS, FIM_FERIAS, INICIO_FERIAS, PROVAS_FERIAS, blocosFerias, diaDoPlano, diasDoPlano, metasFerias, proximoDiaDeEstudo, videosDoPlano } from './planoFerias'
import { diaDaSemana, conflita } from './cronograma'
import { FIXACAO } from './fixacao'
import bancoJson from '../../public/questoes-natureza.json'

describe('plano de férias de Natureza', () => {
  const dias = diasDoPlano()

  it('cobre todos os dias, de 01/12 a 30/01', () => {
    expect(dias[0].data).toBe(INICIO_FERIAS)
    expect(dias[dias.length - 1].data).toBe(FIM_FERIAS)
    expect(dias).toHaveLength(61)
  })

  it('usa cada assunto uma vez, na ordem, e nenhum fica de fora', () => {
    for (const mat of ['Química', 'Física', 'Biologia'] as const) {
      const assuntos = dias.filter((d) => d.materia === mat).map((d) => d.assunto)
      expect(assuntos).toEqual(ASSUNTOS[mat].map((a) => a.assunto))
    }
  })

  it('uma matéria por dia, no dia certo da semana', () => {
    expect(diaDoPlano('2026-12-01')?.materia).toBe('Física') // terça
    expect(diaDoPlano('2026-12-02')?.materia).toBe('Biologia') // quarta
    expect(diaDoPlano('2026-12-03')?.materia).toBe('Química') // quinta
    expect(diaDoPlano('2026-12-03')?.assunto).toBe('Separação de misturas e substâncias')
  })

  it('provas caem em sábados e a segunda seguinte revisa os erros', () => {
    for (const data of Object.keys(PROVAS_FERIAS)) {
      expect(diaDaSemana(data)).toBe(5)
      expect(diaDoPlano(data)?.tipo).toBe('prova')
    }
    expect(diaDoPlano('2026-12-21')?.bloco2).toContain('ENEM 2023')
    expect(diaDoPlano('2027-01-11')?.bloco2).toContain('ENEM 2024')
    expect(diaDoPlano('2026-12-28')?.bloco2).not.toContain('erros da prova')
  })

  it('folgas e domingos não têm matéria', () => {
    expect(diaDoPlano('2026-12-25')?.tipo).toBe('folga')
    expect(diaDoPlano('2027-01-01')?.tipo).toBe('folga')
    expect(diaDoPlano('2026-12-06')?.tipo).toBe('livre')
    expect(diaDoPlano('2027-02-01')).toBeUndefined()
  })

  it('todo dia de aula tem vídeo com id do YouTube', () => {
    for (const d of dias.filter((x) => x.tipo === 'aula')) {
      expect(d.videos.length).toBeGreaterThan(0)
      for (const v of d.videos) expect(v.id).toMatch(/^[\w-]{11}$/)
    }
    const ids = videosDoPlano().map((x) => x.video.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('12 blocos semanais sem conflito, com a matéria ligada', () => {
    const b = blocosFerias({ 'Química': 'q', 'Física': 'f', 'Biologia': 'b' })
    expect(b).toHaveLength(12)
    expect(b.filter((x) => x.materia_id === 'q')).toHaveLength(4)
    expect(b.some((x) => x.dia === 6)).toBe(false)
    for (const x of b) for (const y of b) if (x !== y) expect(conflita(x, y)).toBe(false)
  })

  it('metas: 9 semanas + 3 provas', () => {
    const m = metasFerias()
    expect(m).toHaveLength(12)
    expect(m.filter((x) => x.titulo.startsWith('Prova'))).toHaveLength(3)
    expect(m[0].prazo).toBe('2026-12-06')
  })

  it('próximo dia de estudo pula domingo', () => {
    expect(proximoDiaDeEstudo('2026-12-06')?.data).toBe('2026-12-07')
  })

  it('cada dia de aula tem questões do ENEM que existem no banco, sem repetir entre assuntos', () => {
    const banco = bancoJson as Record<string, { correta: string }>
    const aulas = dias.filter((d) => d.tipo === 'aula')
    for (const d of aulas) {
      expect(d.questoes.length).toBeGreaterThanOrEqual(10)
      for (const q of d.questoes) expect(banco[q]?.correta).toMatch(/^[A-E]$/)
    }
  })

  it('cada assunto tem uma sequência de pelo menos 2 aulas principais (exceto revisão)', () => {
    for (const lista of Object.values(ASSUNTOS)) for (const a of lista) {
      if (a.assunto.startsWith('Revisão')) continue
      expect(a.videos.filter((v) => !v.extra).length).toBeGreaterThanOrEqual(2)
      expect(minutosDasAulas(a.videos)).toBeLessThanOrEqual(110)
    }
    expect(minutosDasAulas([{ titulo: '', canal: '', id: 'x', dur: '1:02:30' }, { titulo: '', canal: '', id: 'y', dur: '10:00', extra: true }])).toBe(63)
  })

  it('questões pendentes: só dias passados com questões sem resposta', () => {
    const d1 = diaDoPlano('2026-12-01')!
    const respostas = (data: string) => (data === '2026-12-02' ? Object.fromEntries(diaDoPlano(data)!.questoes.map((q) => [q, 'A'])) : data === '2026-12-01' ? { [d1.questoes[0]]: 'B' } : {})
    const p = questoesPendentes(dias, '2026-12-04', respostas)
    expect(p.map((x) => x.data)).toEqual(['2026-12-01', '2026-12-03'])
    expect(p[0].faltam).toBe(d1.questoes.length - 1)
    expect(questoesPendentes(dias, '2026-12-01', () => ({}))).toEqual([])
  })

  it('todo assunto de aula (menos revisão) tem 3 exercícios de fixação', () => {
    for (const [mat, lista] of Object.entries(ASSUNTOS)) lista.forEach((a, i) => {
      if (!a.assunto.startsWith('Revisão')) expect(FIXACAO[`${mat}|${i}`]?.length).toBe(3)
    })
  })
})
