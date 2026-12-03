/**
 * Simulação (não é dado medido) da vida de um dermatologista em Natal, em reais de hoje.
 * Rendas e aportes estimados com os preços de consulta, procedimentos e custos pesquisados em dez/2026.
 */
import type { Fase } from './financas'
import type { EntradaClinica } from './clinica'
import type { Cenario, Novo } from '@/data/tipos'

export const NOME_CENARIO_DERM = 'Dermatologista (simulação)'

const f = (nome: string, inicio: number, fim: number, rendaMin: number, rendaMax: number, aporte: number): Fase => ({ nome, inicio, fim, rendaMin, rendaMax, aporte })

/** Aporte negativo = saque mensal (aposentadoria). */
export const FASES_DERM: Fase[] = [
  f('Ensino médio e ENEM', 16, 18, 0, 0, 0),
  f('Faculdade de Medicina', 18, 24, 0, 2000, 0),
  f('Residência em dermatologia + plantões', 24, 27, 10000, 14000, 1500),
  f('Dermatologista novo (plano + clínicas de terceiros)', 27, 30, 20000, 30000, 4000),
  f('Montando o consultório próprio', 30, 34, 30000, 40000, 7000),
  f('Consultório consolidado (semana simulada)', 34, 40, 38000, 50000, 9000),
  f('Clínica com equipe e mais procedimentos', 40, 50, 55000, 75000, 18000),
  f('Auge da carreira, filhos saindo de casa', 50, 58, 60000, 80000, 25000),
  f('Reduzindo a agenda (3 dias por semana)', 58, 65, 35000, 45000, 8000),
  f('Aposentadoria: vivendo dos investimentos', 65, 100, 0, 0, -40000),
]

export function cenarioDermatologista(ordem = 4): Novo<Cenario> {
  return {
    nome: NOME_CENARIO_DERM, taxa_real: 0.05, ordem, fases: FASES_DERM,
    descricao: 'Consultório particular + estética + uma manhã de plano em Natal; aos 65 passa a sacar R$ 40 mil/mês dos investimentos.',
  }
}

/** A clínica da semana simulada aos 34 anos (≈ R$ 102 mil brutos por mês). */
export const CLINICA_DERM_34: EntradaClinica = {
  faturamento: 102000, // 80 consultas particulares, 25 toxinas, 6 preenchimentos, pequenos procedimentos, 64 consultas de plano
  custosFixos: 14300, // sala, sistemas, contador, marketing, descartáveis, seguro, parte da clínica do plano
  custosVariaveisPct: 0.2, // insumos (toxina, ácido hialurônico)
  equipe: 8500, // secretária + técnica de enfermagem, com encargos
  proLabore: 20100, // mínimo para o Fator R (28%): Simples no Anexo III
  socios: 1,
  issPct: 0.05,
}
