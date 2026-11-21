/** Provas oficiais do ENEM (aplicação regular). Desde 2017: dia 1 = Linguagens (1–45) + Humanas (46–90) + redação;
 *  dia 2 = Natureza (91–135) + Matemática (136–180). Os PDFs ficam na página oficial do Inep. */

export const PAGINA_INEP = 'https://www.gov.br/inep/pt-br/areas-de-atuacao/avaliacao-e-exames-educacionais/enem/provas-e-gabaritos'
export const ANOS_PROVA = [2025, 2024, 2023, 2022, 2021, 2020, 2019, 2018, 2017]

export type AreaProva = 'lc' | 'ch' | 'cn' | 'mt'
export const AREAS_DIA: Record<1 | 2, AreaProva[]> = { 1: ['lc', 'ch'], 2: ['cn', 'mt'] }
export const NOME_AREA: Record<AreaProva, string> = { lc: 'Linguagens', ch: 'Humanas', cn: 'Natureza', mt: 'Matemática' }
export const QUESTOES_POR_AREA = 45

/** Área de uma questão pelo número (1 a 180). */
export function areaDaQuestao(n: number): AreaProva | null {
  if (n < 1 || n > 180) return null
  return n <= 45 ? 'lc' : n <= 90 ? 'ch' : n <= 135 ? 'cn' : 'mt'
}

/** "12, 40-42, 7" → [7, 12, 40, 41, 42] (só números válidos do dia). */
export function lerQuestoes(texto: string, dia: 1 | 2): number[] {
  const [min, max] = dia === 1 ? [1, 90] : [91, 180]
  const out = new Set<number>()
  for (const parte of texto.split(/[,;\s]+/).filter(Boolean)) {
    const m = parte.match(/^(\d+)(?:-(\d+))?$/)
    if (!m) continue
    const a = Number(m[1]), b = m[2] ? Number(m[2]) : a
    for (let n = Math.min(a, b); n <= Math.max(a, b) && n - Math.min(a, b) < 90; n++) if (n >= min && n <= max) out.add(n)
  }
  return [...out].sort((x, y) => x - y)
}

/** Acertos por área a partir das questões erradas (as 45 de cada área menos as erradas). */
export function acertosPorErradas(erradas: number[], dia: 1 | 2): Partial<Record<AreaProva, number>> {
  const r: Partial<Record<AreaProva, number>> = {}
  for (const a of AREAS_DIA[dia]) r[a] = QUESTOES_POR_AREA - erradas.filter((n) => areaDaQuestao(n) === a).length
  return r
}
