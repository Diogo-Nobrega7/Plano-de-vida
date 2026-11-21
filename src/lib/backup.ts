/** Cópia de segurança: todas as tabelas num arquivo JSON, e restauração sem duplicar o que já existe. */

/** Ordem de restauração: quem é referenciado vem antes (matérias antes de conteúdos, aulas, sessões…). */
export const TABELAS_BACKUP = ['perfil', 'materias', 'conteudos', 'aulas', 'cronograma', 'sessoes', 'revisoes', 'simulados', 'provas', 'temas',
  'redacoes', 'faculdades', 'lancamentos', 'investimentos', 'cenarios', 'metas', 'carreiras', 'decisoes'] as const
export type TabelaBackup = (typeof TABELAS_BACKUP)[number]
type Linha = Record<string, unknown> & { id?: string }

export interface Backup { app: 'rumo'; versao: 1; criado_em: string; tabelas: Partial<Record<TabelaBackup, Linha[]>> }

export function montarBackup(tabelas: Partial<Record<TabelaBackup, Linha[]>>, agora = new Date()): Backup {
  // user_id não vai no arquivo: na restauração, o banco usa a conta de quem está entrando.
  const limpas = Object.fromEntries(Object.entries(tabelas).map(([t, l]) => [t, (l ?? []).map(({ user_id: _u, ...resto }) => resto)]))
  return { app: 'rumo', versao: 1, criado_em: agora.toISOString(), tabelas: limpas }
}

export function lerBackup(texto: string): Backup {
  let j: unknown
  try { j = JSON.parse(texto) } catch { throw new Error('O arquivo não é um backup válido (JSON quebrado).') }
  const b = j as Backup
  if (!b || b.app !== 'rumo' || b.versao !== 1 || typeof b.tabelas !== 'object') throw new Error('Esse arquivo não é um backup do Rumo.')
  return b
}

/** O que inserir: só linhas cujo id ainda não existe; o perfil só entra se não houver nenhum. */
export function planoRestauracao(b: Backup, existentes: Partial<Record<TabelaBackup, Set<string>>>) {
  return TABELAS_BACKUP.map((t) => {
    const ja = existentes[t] ?? new Set<string>()
    let linhas = (b.tabelas[t] ?? []).filter((l) => !l.id || !ja.has(l.id)).map(({ user_id: _u, ...resto }) => resto as Linha)
    if (t === 'perfil' && ja.size) linhas = []
    return { tabela: t, linhas }
  }).filter((p) => p.linhas.length)
}

export function resumoBackup(b: Backup) {
  return TABELAS_BACKUP.map((t) => ({ tabela: t, total: b.tabelas[t]?.length ?? 0 })).filter((x) => x.total)
}
