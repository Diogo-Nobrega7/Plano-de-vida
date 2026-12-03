import { describe, expect, it } from 'vitest'
import { CLINICA_DERM_34, FASES_DERM, cenarioDermatologista } from './vidaDermatologista'
import { simples } from './clinica'
import { idadeQueAtinge, simularPatrimonio } from './financas'

describe('simulação dermatologista', () => {
  it('fases contínuas, dos 16 aos 100', () => {
    for (let i = 1; i < FASES_DERM.length; i++) expect(FASES_DERM[i].inicio).toBe(FASES_DERM[i - 1].fim)
    expect(FASES_DERM[0].inicio).toBe(16)
    expect(FASES_DERM.at(-1)!.aporte).toBeLessThan(0)
  })
  it('patrimônio a 5% reais: ~R$ 640 mil aos 34, ~R$ 16 mi aos 65 e não acaba sacando R$ 40 mil', () => {
    const c = cenarioDermatologista()
    const p = simularPatrimonio(c.fases, c.taxa_real, 16, 0, 100)
    const em = (a: number) => p.find((x) => Math.round(x[0]) === a)![1]
    expect(em(34)).toBeGreaterThan(600e3); expect(em(34)).toBeLessThan(700e3)
    expect(em(65)).toBeGreaterThan(15e6); expect(em(65)).toBeLessThan(17e6)
    expect(em(95)).toBeGreaterThan(em(65))
    expect(idadeQueAtinge(p, 12e6)).toBe(60) // R$ 40 mil/mês pela regra dos 4%
  })

  it('clínica aos 34: Simples no Anexo III sobra ~R$ 40 mil', () => {
    const r = simples(CLINICA_DERM_34)
    expect(r.detalhe).toContain('Anexo III')
    expect(r.rendaLiquidaPorSocio).toBeGreaterThan(38000); expect(r.rendaLiquidaPorSocio).toBeLessThan(42000)
  })
})
