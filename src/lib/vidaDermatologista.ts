/**
 * Simulação (não é dado medido) da vida de um dermatologista em Natal, em reais de hoje.
 * Preços de consulta, procedimentos e custos pesquisados em dez/2026. Cenário de clientela que cresce bem:
 * o plano de saúde some até os 38 e o particular + procedimentos sustentam a clínica.
 */
import { proLaboreParaFatorR, simples, type EntradaClinica } from './clinica'
import type { Fase } from './financas'
import type { Cenario, Novo } from '@/data/tipos'

export const NOME_CENARIO_DERM = 'Dermatologista (simulação)'

/** Produção mensal da clínica numa idade (só o trabalho do próprio médico). */
export interface Producao {
  idade: number
  particulares: number; consulta: number
  toxinas: number; toxina: number
  preenchimentos: number; preenchimento: number
  outros: number // biópsias, peelings, crioterapia
  plano: number // consultas pelo plano de saúde
  fixos: number // sala, sistemas, contador, marketing, descartáveis, seguro
  equipe: number // secretária, técnicas, com encargos
  gastosFamilia: number
  dias: number // dias de trabalho por semana
}

const p = (idade: number, particulares: number, consulta: number, toxinas: number, toxina: number, preenchimentos: number, preenchimento: number,
  outros: number, plano: number, fixos: number, equipe: number, gastosFamilia: number, dias: number): Producao =>
  ({ idade, particulares, consulta, toxinas, toxina, preenchimentos, preenchimento, outros, plano, fixos, equipe, gastosFamilia, dias })

/** Idades de referência; entre elas, os valores andam em linha reta. */
export const PRODUCAO: Producao[] = [
  p(34, 80, 450, 25, 1500, 6, 2500, 6000, 64, 14300, 8500, 31000, 5),
  p(35, 90, 480, 28, 1550, 8, 2550, 7000, 48, 14800, 8500, 32000, 5),
  p(36, 100, 500, 32, 1600, 10, 2600, 8000, 32, 15300, 9000, 33000, 5),
  p(37, 110, 520, 36, 1600, 12, 2650, 9000, 16, 16000, 9500, 35000, 5),
  p(38, 115, 550, 40, 1650, 14, 2700, 10000, 8, 16500, 12500, 36500, 4.5),
  p(39, 120, 580, 42, 1700, 15, 2750, 11000, 8, 17000, 12500, 38000, 4.5),
  p(40, 120, 600, 45, 1700, 16, 2800, 12000, 8, 17500, 13000, 40000, 4.5),
  p(45, 120, 650, 48, 1800, 18, 2900, 13000, 0, 18500, 14000, 42000, 4.5),
  p(50, 110, 700, 50, 1850, 20, 3000, 14000, 0, 19000, 14000, 45000, 4),
  p(55, 100, 750, 45, 1900, 18, 3000, 13000, 0, 19000, 14000, 40000, 4),
  p(60, 70, 750, 30, 1900, 12, 3000, 9000, 0, 15000, 10000, 35000, 3),
  p(63, 45, 750, 20, 1900, 8, 3000, 6000, 0, 12000, 8000, 32000, 2),
]

export function producaoNaIdade(idade: number): Producao {
  const lista = PRODUCAO
  if (idade <= lista[0].idade) return lista[0]
  const fim = lista[lista.length - 1]
  if (idade >= fim.idade) return { ...fim, idade }
  const j = lista.findIndex((x) => x.idade > idade)
  const a = lista[j - 1], b = lista[j], t = (idade - a.idade) / (b.idade - a.idade)
  const mix = (k: keyof Producao) => (a[k] as number) + ((b[k] as number) - (a[k] as number)) * t
  return Object.fromEntries(Object.keys(a).map((k) => [k, k === 'idade' ? idade : mix(k as keyof Producao)])) as unknown as Producao
}

const CUSTO_TOXINA = 450, CUSTO_PREENCHIMENTO = 1300, PLANO_LIQUIDO = 120 * 0.7

/** A clínica de uma idade no formato do simulador (Simples com pró-labore no Fator R). */
export function clinicaNaIdade(idade: number): EntradaClinica {
  const x = producaoNaIdade(idade)
  const faturamento = x.particulares * x.consulta + x.toxinas * x.toxina + x.preenchimentos * x.preenchimento + x.outros + x.plano * PLANO_LIQUIDO
  const insumos = x.toxinas * CUSTO_TOXINA + x.preenchimentos * CUSTO_PREENCHIMENTO + x.outros * 0.15
  const e: EntradaClinica = { faturamento: Math.round(faturamento), custosFixos: Math.round(x.fixos), custosVariaveisPct: insumos / faturamento, equipe: Math.round(x.equipe), proLabore: 15000, socios: 1, issPct: 0.05 }
  return { ...e, proLabore: Math.max(15000, Math.ceil(proLaboreParaFatorR(e) / 100) * 100) }
}

export interface AnoDerm { idade: number; producao: Producao; faturamento: number; renda: number; gastos: number; aporte: number }

/** Renda líquida, gastos da família e quanto sobra para investir em cada idade (34 a 64). */
export function anoDerm(idade: number): AnoDerm {
  const e = clinicaNaIdade(idade), x = producaoNaIdade(idade)
  const renda = simples(e).rendaLiquidaPorSocio
  return { idade, producao: x, faturamento: e.faturamento, renda, gastos: x.gastosFamilia, aporte: Math.max(0, renda - x.gastosFamilia) }
}

/** Saque mensal na aposentadoria (a partir dos 65). */
export const SAQUE_APOSENTADORIA = 40000

const f = (nome: string, inicio: number, fim: number, rendaMin: number, rendaMax: number, aporte: number): Fase => ({ nome, inicio, fim, rendaMin, rendaMax, aporte })

/** Fases do cenário: antes dos 34, estimativas; dos 34 aos 64, uma fase por ano saída de anoDerm. */
export function fasesDerm(): Fase[] {
  const fases = [
    f('Ensino médio e ENEM', 16, 18, 0, 0, 0),
    f('Faculdade de Medicina', 18, 24, 0, 2000, 0),
    f('Residência em dermatologia + plantões', 24, 27, 10000, 14000, 1500),
    f('Dermatologista novo (plano + clínicas de terceiros)', 27, 30, 20000, 30000, 4000),
    f('Montando o consultório próprio', 30, 34, 30000, 40000, 7000),
  ]
  for (let idade = 34; idade < 65; idade++) {
    const a = anoDerm(idade), r = Math.round(a.renda / 1000) * 1000
    fases.push(f(`Clínica aos ${idade} (${a.producao.dias.toLocaleString('pt-BR')} dias/semana)`, idade, idade + 1, r, r, Math.round(a.aporte / 100) * 100))
  }
  fases.push(f('Aposentadoria: vivendo dos investimentos', 65, 100, 0, 0, -SAQUE_APOSENTADORIA))
  return fases
}

export function cenarioDermatologista(ordem = 4): Novo<Cenario> {
  return {
    nome: NOME_CENARIO_DERM, taxa_real: 0.05, ordem, fases: fasesDerm(),
    descricao: 'Consultório particular + estética em Natal, saindo do plano até os 38; agenda menor a partir dos 58; aos 65 saca R$ 40 mil/mês dos investimentos.',
  }
}

/** Idades com botão pronto no simulador da clínica. */
export const IDADES_CLINICA = [34, 36, 38, 40, 45, 50, 55, 60]
