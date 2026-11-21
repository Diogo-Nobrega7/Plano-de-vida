import { describe, expect, it } from 'vitest'
import { ANEXO_III, aliquotaSimples, compararRegimes, lucroPresumido, pessoaFisica, proLaboreParaFatorR, retencaoDividendo, simples, type EntradaClinica } from './clinica'
import { irTabela } from './impostos'
import { relatorioSemanal } from './relatorio'
import { gerarLembretes } from './lembretes'
import { lerBackup, montarBackup, planoRestauracao } from './backup'
import { acertosPorErradas, areaDaQuestao, lerQuestoes } from './provas'

const clinica: EntradaClinica = { faturamento: 100000, custosFixos: 15000, custosVariaveisPct: 0.05, equipe: 10000, proLabore: 15000, socios: 1, issPct: 0.05 }

describe('clínica', () => {
  it('alíquota efetiva do Simples', () => {
    expect(aliquotaSimples(180000, ANEXO_III)).toBeCloseTo(0.06)
    expect(aliquotaSimples(1_200_000, ANEXO_III)).toBeCloseTo((192000 - 35640) / 1_200_000)
    expect(aliquotaSimples(5_000_000, ANEXO_III)).toBeNull()
  })
  it('Fator R decide o anexo', () => {
    const v = simples(clinica) // Fator R 25% → Anexo V
    expect(v.detalhe).toContain('Anexo V')
    expect(v.impostosEmpresa).toBeCloseTo(100000 * ((1_200_000 * 0.205 - 17100) / 1_200_000), 2)
    expect(proLaboreParaFatorR(clinica)).toBeCloseTo(18000)
    const iii = simples({ ...clinica, proLabore: 18000 })
    expect(iii.detalhe).toContain('Anexo III')
    expect(iii.impostosEmpresa).toBeLessThan(v.impostosEmpresa)
  })
  it('Lucro Presumido', () => {
    const r = lucroPresumido(clinica)
    expect(r.impostosEmpresa).toBeCloseTo(6000 + 2880 + 3650 + 5000, 2) // IRPJ (+adicional), CSLL, PIS/COFINS, ISS
    expect(r.inssPatronal).toBeCloseTo(3000)
  })
  it('pessoa física e dividendos', () => {
    const r = pessoaFisica(clinica)
    expect(r.inssSocios).toBeCloseTo(8475.55 * 0.2, 2)
    expect(r.irSocios).toBeCloseTo(irTabela(70000 - 8475.55 * 0.2), 2)
    expect(retencaoDividendo(60000)).toBeCloseTo(1000)
    expect(retencaoDividendo(40000)).toBe(0)
  })
  it('renda líquida bate com a soma das partes', () => {
    for (const r of compararRegimes(clinica)) {
      expect(r.rendaLiquidaPorSocio).toBeGreaterThan(0)
      expect(r.cargaTotal).toBeGreaterThan(0)
      expect(r.cargaTotal).toBeLessThan(0.5)
    }
  })
})

describe('relatório semanal', () => {
  const base = {
    inicio: '2026-11-16', hoje: '2026-11-23', metaMinutosDia: 120,
    sessoes: [
      { data: '2026-11-16', materia_id: 'q', minutos: 60, questoes: 20, acertos: 10, cronograma_id: 'b1' },
      { data: '2026-11-18', materia_id: 'm', minutos: 30, questoes: 10, acertos: 9 },
      { data: '2026-11-10', materia_id: 'm', minutos: 120, questoes: 10, acertos: 5 },
    ],
    revisoes: [{ ultima: '2026-11-17', proxima: '2026-11-20' }, { ultima: null, proxima: '2026-11-30' }],
    aulas: [{ assistida_em: '2026-11-19' }], redacoes: [], simulados: [],
    conteudos: [{ materia_id: 'b', status: 'não estudado', frequencia: 'Alta', revisado_em: null }],
    materias: [{ id: 'q', nome: 'Química' }, { id: 'm', nome: 'Matemática' }, { id: 'b', nome: 'Biologia' }],
    blocos: [{ id: 'b1', dia: 0, minutos: 50 }],
  }
  it('soma a semana e compara com a anterior', () => {
    const r = relatorioSemanal(base)
    expect(r.minutos).toBe(90)
    expect(r.minutosAnterior).toBe(120)
    expect(r.diasEstudados).toBe(2)
    expect(r.acerto).toBeCloseTo(19 / 30)
    expect(r.porMateria[0].nome).toBe('Química')
    expect(r.revisoesFeitas).toBe(1)
    expect(r.aulasAssistidas).toBe(1)
    expect(r.blocosFeitos).toBe(1)
  })
  it('sugere prioridades', () => {
    const p = relatorioSemanal(base).prioridades.join(' ')
    expect(p).toContain('Química') // acerto de 50%
    expect(p).toContain('Biologia') // conteúdo de alta frequência sem estudo
    expect(p).toContain('redação')
    expect(relatorioSemanal(base).prioridades.length).toBeLessThanOrEqual(4)
  })
})

describe('lembretes', () => {
  const e = {
    hoje: '2026-11-21', agoraMin: 19 * 60, sequencia: 4, estudouHoje: false,
    revisoes: [{ proxima: '2026-11-20' }, { proxima: '2026-11-21' }, { proxima: '2026-12-01' }],
    blocosHoje: [{ id: 'a', inicio: '19:10', titulo: null, materia: 'Física', feito: false }, { id: 'b', inicio: '14:00', titulo: 'Velho', feito: false }, { id: 'c', inicio: '20:00', titulo: 'Feito', feito: true }],
    metas: [{ id: 'm', titulo: 'Meta', prazo: '2026-11-25', status: 'em andamento' }, { id: 'n', titulo: 'Longe', prazo: '2027-05-01', status: 'não iniciada' }],
    decisoes: [{ id: 'd', decisao: 'Plano v1', revisar_em: '2026-11-11' }],
  }
  it('lista o que importa e esconde o resto', () => {
    const l = gerarLembretes(e)
    const ids = l.map((x) => x.id)
    expect(ids).toContain('revisoes')
    expect(ids).toContain('bloco-a')
    expect(ids).not.toContain('bloco-b') // passou faz mais de 1h30
    expect(ids).not.toContain('bloco-c') // já feito
    expect(ids).toContain('meta-m')
    expect(ids).not.toContain('meta-n')
    expect(ids).toContain('decisao-d')
    expect(ids).toContain('sequencia')
    expect(l[0].urgente).toBe(true)
    expect(gerarLembretes({ ...e, agoraMin: 10 * 60 }).map((x) => x.id)).not.toContain('sequencia')
  })
})

describe('backup', () => {
  it('monta, lê e restaura só o que falta', () => {
    const b = montarBackup({ metas: [{ id: '1', titulo: 'A', user_id: 'x' }, { id: '2', titulo: 'B' }], perfil: [{ id: 'p', nome: 'Davi' }] }, new Date('2026-11-21T12:00:00Z'))
    expect(b.tabelas.metas![0]).not.toHaveProperty('user_id')
    const lido = lerBackup(JSON.stringify(b))
    const plano = planoRestauracao(lido, { metas: new Set(['1']), perfil: new Set(['outro']) })
    expect(plano).toEqual([{ tabela: 'metas', linhas: [{ id: '2', titulo: 'B' }] }])
    expect(() => lerBackup('{"app":"outro"}')).toThrow()
    expect(() => lerBackup('não é json')).toThrow()
  })
})

describe('provas oficiais', () => {
  it('área pelo número e leitura das questões erradas', () => {
    expect([1, 45, 46, 90, 91, 135, 136, 180].map(areaDaQuestao)).toEqual(['lc', 'lc', 'ch', 'ch', 'cn', 'cn', 'mt', 'mt'])
    expect(lerQuestoes('12, 40-42, 7, 200, x', 1)).toEqual([7, 12, 40, 41, 42])
    expect(lerQuestoes('91,180 90', 2)).toEqual([91, 180])
    expect(acertosPorErradas([3, 50, 51], 1)).toEqual({ lc: 44, ch: 43 })
  })
})
