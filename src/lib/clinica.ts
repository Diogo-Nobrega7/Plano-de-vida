/** Planejamento da clínica: compara Simples Nacional, Lucro Presumido e atuar como pessoa física (autônomo).
 *  Regras de 2026 — conferir todo ano e validar com um contador antes de decidir.
 *  - Simples Nacional, serviços médicos: Anexo III se o "Fator R" (folha ÷ faturamento, 12 meses) ≥ 28%; senão Anexo V.
 *  - Lucro Presumido, serviços: presunção de 32% para IRPJ e CSLL; PIS 0,65%; COFINS 3%; ISS do município.
 *  - Lei 15.270/2025: 10% retido sobre dividendos acima de R$ 50 mil/mês da mesma empresa para a mesma pessoa.
 *  - A reforma tributária (CBS/IBS) entra aos poucos a partir de 2026/2027 e não está no cálculo. */
import { DESCONTO_SIMPLIFICADO, FAIXAS_INSS, irTabela, redutor } from './impostos'

const TETO_INSS = FAIXAS_INSS[FAIXAS_INSS.length - 1][0]

// [receita bruta 12 meses até, alíquota nominal, parcela a deduzir]
export const ANEXO_III: [number, number, number][] = [
  [180000, 0.06, 0], [360000, 0.112, 9360], [720000, 0.135, 17640], [1800000, 0.16, 35640], [3600000, 0.21, 125640], [4800000, 0.33, 648000]]
export const ANEXO_V: [number, number, number][] = [
  [180000, 0.155, 0], [360000, 0.18, 4500], [720000, 0.195, 9900], [1800000, 0.205, 17100], [3600000, 0.23, 62100], [4800000, 0.305, 540000]]
export const LIMITE_SIMPLES = 4_800_000

/** Alíquota efetiva do Simples: (RBT12 × nominal − dedução) ÷ RBT12. null se passar do limite. */
export function aliquotaSimples(rbt12: number, anexo: [number, number, number][]): number | null {
  if (rbt12 <= 0) return 0
  const f = anexo.find(([lim]) => rbt12 <= lim)
  if (!f) return null
  return (rbt12 * f[1] - f[2]) / rbt12
}

export const fatorR = (folhaMensal: number, faturamentoMensal: number) => (faturamentoMensal > 0 ? folhaMensal / faturamentoMensal : 0)

/** IR mensal de quem recebe pró-labore (ou de autônomo): tabela progressiva + redutor da Lei 15.270. */
export function irPessoaFisica(rendimento: number, inssPago: number): number {
  const base = Math.max(0, rendimento - Math.max(inssPago, DESCONTO_SIMPLIFICADO))
  const imposto = irTabela(base)
  return Math.max(0, imposto - redutor(rendimento, imposto))
}

export interface EntradaClinica {
  faturamento: number // por mês
  custosFixos: number // aluguel, sistemas, contador… por mês
  custosVariaveisPct: number // insumos, taxas de cartão… (fração do faturamento)
  equipe: number // custo mensal da equipe, já com encargos
  proLabore: number // por sócio, por mês
  socios: number
  issPct: number // ISS do município (Lucro Presumido)
}

export interface Resultado {
  regime: 'Simples Nacional' | 'Lucro Presumido' | 'Pessoa física'
  detalhe: string
  possivel: boolean
  impostosEmpresa: number
  inssPatronal: number
  inssSocios: number
  irSocios: number
  lucroDistribuido: number
  retencaoDividendos: number
  rendaLiquidaPorSocio: number
  cargaTotal: number // todos os tributos ÷ faturamento
}

/** Imposto retido sobre dividendos de um sócio no mês (10% do que passar de R$ 50 mil). */
export const retencaoDividendo = (valor: number) => Math.max(0, valor - 50000) * 0.1

function proLaboreLiquido(proLabore: number) {
  const inss = Math.min(proLabore, TETO_INSS) * 0.11
  const ir = irPessoaFisica(proLabore, inss)
  return { inss, ir, liquido: proLabore - inss - ir }
}

function fechar(e: EntradaClinica, regime: Resultado['regime'], detalhe: string, impostosEmpresa: number, inssPatronal: number): Resultado {
  const socios = Math.max(1, e.socios)
  const pl = proLaboreLiquido(e.proLabore)
  const custos = e.custosFixos + e.faturamento * e.custosVariaveisPct + e.equipe
  const lucro = Math.max(0, e.faturamento - custos - impostosEmpresa - inssPatronal - e.proLabore * socios)
  const porSocio = lucro / socios
  const ret = retencaoDividendo(porSocio)
  const tributos = impostosEmpresa + inssPatronal + (pl.inss + pl.ir + ret) * socios
  return {
    regime, detalhe, possivel: true, impostosEmpresa, inssPatronal, inssSocios: pl.inss * socios, irSocios: pl.ir * socios,
    lucroDistribuido: lucro, retencaoDividendos: ret * socios, rendaLiquidaPorSocio: pl.liquido + porSocio - ret,
    cargaTotal: e.faturamento ? tributos / e.faturamento : 0,
  }
}

export function simples(e: EntradaClinica): Resultado {
  const rbt12 = e.faturamento * 12
  const fr = fatorR(e.proLabore * Math.max(1, e.socios) + e.equipe, e.faturamento)
  const anexoIII = fr >= 0.28
  const aliq = aliquotaSimples(rbt12, anexoIII ? ANEXO_III : ANEXO_V)
  if (aliq == null) return { ...fechar(e, 'Simples Nacional', 'Acima de R$ 4,8 mi por ano: fora do Simples', 0, 0), possivel: false }
  // No Anexo III e V a contribuição patronal (CPP) já está dentro do DAS.
  return fechar(e, 'Simples Nacional', `Anexo ${anexoIII ? 'III' : 'V'} · Fator R ${(fr * 100).toFixed(0)}% · alíquota efetiva ${(aliq * 100).toFixed(1)}%`, e.faturamento * aliq, 0)
}

export function lucroPresumido(e: EntradaClinica): Resultado {
  const base = e.faturamento * 0.32
  const irpj = base * 0.15 + Math.max(0, base - 20000) * 0.1
  const csll = base * 0.09
  const pisCofins = e.faturamento * (0.0065 + 0.03)
  const iss = e.faturamento * e.issPct
  const patronal = e.proLabore * Math.max(1, e.socios) * 0.2
  return fechar(e, 'Lucro Presumido', 'Presunção de 32% · IRPJ, CSLL, PIS, COFINS e ISS', irpj + csll + pisCofins + iss, patronal)
}

/** Autônomo (carnê-leão): custos dedutíveis no livro-caixa, INSS de 20% até o teto, IR progressivo. */
export function pessoaFisica(e: EntradaClinica): Resultado {
  const custos = e.custosFixos + e.faturamento * e.custosVariaveisPct + e.equipe
  const lucro = Math.max(0, e.faturamento - custos)
  const inss = Math.min(lucro, TETO_INSS) * 0.2
  const ir = irPessoaFisica(lucro, inss)
  const iss = e.faturamento * e.issPct
  const liquido = lucro - inss - ir - iss
  return {
    regime: 'Pessoa física', detalhe: 'Autônomo · carnê-leão com livro-caixa', possivel: true, impostosEmpresa: iss, inssPatronal: 0,
    inssSocios: inss, irSocios: ir, lucroDistribuido: 0, retencaoDividendos: 0, rendaLiquidaPorSocio: liquido,
    cargaTotal: e.faturamento ? (inss + ir + iss) / e.faturamento : 0,
  }
}

export function compararRegimes(e: EntradaClinica): Resultado[] {
  return [simples(e), lucroPresumido(e), pessoaFisica(e)]
}

/** Pró-labore mínimo para o Fator R chegar a 28% (e cair no Anexo III, mais barato). */
export function proLaboreParaFatorR(e: EntradaClinica): number {
  return Math.max(0, (0.28 * e.faturamento - e.equipe) / Math.max(1, e.socios))
}
