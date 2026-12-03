import { describe, expect, it } from 'vitest'
import { IDADES_CLINICA, anoDerm, cenarioDermatologista, clinicaNaIdade, fasesDerm, producaoNaIdade } from './vidaDermatologista'
import { idadeQueAtinge, simularPatrimonio } from './financas'
import { simples } from './clinica'

describe('simulação dermatologista', () => {
  it('fases contínuas, dos 16 aos 100, com saque na aposentadoria', () => {
    const f = fasesDerm()
    for (let i = 1; i < f.length; i++) expect(f[i].inicio).toBe(f[i - 1].fim)
    expect(f[0].inicio).toBe(16)
    expect(f.at(-1)!.aporte).toBe(-40000)
  })
  it('interpola entre as idades de referência', () => {
    const a = producaoNaIdade(42.5)
    expect(a.particulares).toBe(120)
    expect(a.consulta).toBe(625)
    expect(producaoNaIdade(70).idade).toBe(70)
  })
  it('aos 34 sobra ~R$ 39 mil; aos 40 ~R$ 87 mil; plano some até os 45', () => {
    expect(anoDerm(34).renda).toBeGreaterThan(37000); expect(anoDerm(34).renda).toBeLessThan(41000)
    expect(anoDerm(40).renda).toBeGreaterThan(84000); expect(anoDerm(40).renda).toBeLessThan(90000)
    expect(producaoNaIdade(45).plano).toBe(0)
    for (const i of IDADES_CLINICA) expect(simples(clinicaNaIdade(i)).detalhe).toContain('Anexo III')
  })
  it('patrimônio a 5% reais: ~R$ 3 mi aos 40 e independência (R$ 40 mil/mês) por volta dos 50', () => {
    const c = cenarioDermatologista()
    const p = simularPatrimonio(c.fases, c.taxa_real, 16, 0, 100)
    const em = (a: number) => p.find((x) => Math.round(x[0]) === a)![1]
    expect(em(40)).toBeGreaterThan(2.7e6); expect(em(40)).toBeLessThan(3.3e6)
    expect(idadeQueAtinge(p, 12e6)).toBe(50)
    expect(em(95)).toBeGreaterThan(em(65))
  })
})
