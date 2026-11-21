import { useRef, useState } from 'react'
import { BellRing, DatabaseBackup, Download, Smartphone, Upload } from 'lucide-react'
import { Button, Card, CardTitulo, Modal, toast } from '@/components/ui'
import { db } from '@/data/db'
import { recarregarTabela } from '@/data/hooks'
import { modoLocal } from '@/data/supabase'
import type { NomeTabela } from '@/data/tipos'
import { TABELAS_BACKUP, lerBackup, montarBackup, planoRestauracao, resumoBackup, type Backup } from '@/lib/backup'
import { hojeISO } from '@/lib/datas'
import { ativarNotificacoes, desativarNotificacoes, ehIos, instalado, notificacoesAtivas, notificacoesSuportadas, useInstalar } from '@/app/pwa'

const NOMES: Record<string, string> = { perfil: 'Perfil', materias: 'Matérias', conteudos: 'Conteúdos', aulas: 'Aulas', cronograma: 'Blocos do cronograma', sessoes: 'Sessões de estudo', revisoes: 'Revisões', simulados: 'Simulados', provas: 'Provas oficiais', temas: 'Temas de redação', redacoes: 'Redações', faculdades: 'Faculdades', lancamentos: 'Lançamentos', investimentos: 'Investimentos', cenarios: 'Cenários', metas: 'Metas', carreiras: 'Carreiras', decisoes: 'Decisões' }

/** Backup em um clique, restauração, notificações e instalação do app. */
export function DadosCard() {
  const arquivo = useRef<HTMLInputElement>(null)
  const [lido, setLido] = useState<Backup | null>(null)
  const [ocupado, setOcupado] = useState(false)
  const [notif, setNotif] = useState(notificacoesAtivas)
  const { podeInstalar, instalar } = useInstalar()

  async function baixar() {
    setOcupado(true)
    try {
      const tabelas: Record<string, Record<string, unknown>[]> = {}
      for (const t of TABELAS_BACKUP) {
        try { tabelas[t] = (await db.listar(t as NomeTabela)) as unknown as Record<string, unknown>[] } catch { /* tabela ainda não criada: pula */ }
      }
      const b = montarBackup(tabelas)
      const url = URL.createObjectURL(new Blob([JSON.stringify(b, null, 2)], { type: 'application/json' }))
      const a = document.createElement('a')
      a.href = url; a.download = `rumo-backup-${hojeISO()}.json`; a.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      toast(`Backup baixado · ${resumoBackup(b).reduce((s, x) => s + x.total, 0)} registros`)
    } finally { setOcupado(false) }
  }

  async function escolher(f: File | undefined) {
    if (!f) return
    try { setLido(lerBackup(await f.text())) } catch (e) { toast((e as Error).message, 'erro') }
    if (arquivo.current) arquivo.current.value = ''
  }

  async function restaurar(substituir: boolean) {
    if (!lido) return
    setOcupado(true)
    try {
      const existentes: Partial<Record<string, Set<string>>> = {}
      for (const t of TABELAS_BACKUP) {
        try { existentes[t] = new Set((await db.listar(t as NomeTabela)).map((l) => l.id)) } catch { existentes[t] = new Set() }
      }
      if (substituir) {
        // Apaga o que existe (ordem inversa, por causa das ligações entre tabelas) e põe o backup no lugar.
        for (const t of [...TABELAS_BACKUP].reverse()) {
          const ids = [...(existentes[t] ?? [])]
          for (let i = 0; i < ids.length; i += 200) await db.remover(t as NomeTabela, ids.slice(i, i + 200))
          existentes[t] = new Set()
        }
      }
      const plano = planoRestauracao(lido, existentes)
      let total = 0
      for (const p of plano) { await db.inserir(p.tabela as NomeTabela, p.linhas as never); total += p.linhas.length }
      await Promise.all(TABELAS_BACKUP.map((t) => recarregarTabela(t as NomeTabela)))
      toast(total ? `${total} registros restaurados` : 'Nada a restaurar: tudo já estava aqui')
      setLido(null)
    } catch (e) {
      toast(`Restauração interrompida: ${(e as Error).message}`, 'erro')
    } finally { setOcupado(false) }
  }

  return (
    <Card className="lg:col-span-2">
      <CardTitulo titulo="Dados, app e lembretes" sub={modoLocal ? 'Modo local: os dados estão só neste navegador.' : 'Seus dados estão no Supabase; só a sua conta lê ou altera.'} icone={<DatabaseBackup />} />
      <div className="grid gap-3 md:grid-cols-3">
        <div className="rounded-lg border border-line p-4 flex flex-col gap-3">
          <p className="text-sm font-medium flex items-center gap-2"><Download size={15} className="text-brand" />Backup</p>
          <p className="text-[12.5px] text-muted flex-1">Baixa tudo (estudos, redações, finanças, metas) num arquivo. Guarde no Drive ou no computador.</p>
          <div className="flex flex-wrap gap-2">
            <Button tamanho="sm" onClick={baixar} disabled={ocupado} icone={<Download size={14} />}>Baixar backup</Button>
            <Button tamanho="sm" variante="secundario" onClick={() => arquivo.current?.click()} disabled={ocupado} icone={<Upload size={14} />}>Restaurar</Button>
            <input ref={arquivo} type="file" accept="application/json,.json" className="hidden" onChange={(e) => escolher(e.target.files?.[0])} />
          </div>
        </div>
        <div className="rounded-lg border border-line p-4 flex flex-col gap-3">
          <p className="text-sm font-medium flex items-center gap-2"><Smartphone size={15} className="text-brand" />App no celular</p>
          <p className="text-[12.5px] text-muted flex-1">
            {instalado() ? 'O Rumo já está instalado neste aparelho.' : ehIos() ? 'No iPhone: toque em Compartilhar e depois em "Adicionar à Tela de Início".' : 'Ícone na tela inicial, tela cheia e abertura mesmo sem internet.'}
          </p>
          {podeInstalar ? <Button tamanho="sm" onClick={instalar} icone={<Smartphone size={14} />}>Instalar o app</Button>
            : !instalado() && !ehIos() && <p className="text-[12px] text-faint">Se o botão não aparecer, use o menu do navegador › "Instalar app" ou "Adicionar à tela inicial".</p>}
        </div>
        <div className="rounded-lg border border-line p-4 flex flex-col gap-3">
          <p className="text-sm font-medium flex items-center gap-2"><BellRing size={15} className="text-brand" />Notificações</p>
          <p className="text-[12.5px] text-muted flex-1">Avisa de blocos do cronograma, revisões atrasadas, metas vencendo e sequência em risco, enquanto o Rumo estiver aberto (mesmo em segundo plano).</p>
          {notificacoesSuportadas() ? (
            <Button tamanho="sm" variante={notif ? 'secundario' : 'primario'} onClick={async () => {
              if (notif) { desativarNotificacoes(); setNotif(false); return }
              const ok = await ativarNotificacoes(); setNotif(ok)
              toast(ok ? 'Notificações ativadas neste aparelho' : 'O navegador não permitiu notificações', ok ? 'ok' : 'erro')
            }}>{notif ? 'Desativar' : 'Ativar notificações'}</Button>
          ) : <p className="text-[12px] text-faint">Este navegador não oferece notificações. Os lembretes continuam no sino.</p>}
        </div>
      </div>

      <Modal aberto={!!lido} titulo="Restaurar backup" onFechar={() => setLido(null)}>
        {lido && (
          <div className="flex flex-col gap-4">
            <p className="text-sm text-muted">Backup de <b className="text-ink">{new Date(lido.criado_em).toLocaleString('pt-BR')}</b>.</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-1 text-[13px]">
              {resumoBackup(lido).map((r) => <li key={r.tabela} className="flex justify-between"><span className="text-muted">{NOMES[r.tabela] ?? r.tabela}</span><span className="num">{r.total}</span></li>)}
            </ul>
            <div className="grid gap-2 sm:grid-cols-2">
              <button type="button" disabled={ocupado} onClick={() => restaurar(true)} className="card p-3 text-left hover:border-brand/50 disabled:opacity-50">
                <p className="text-sm font-medium">Substituir tudo</p><p className="text-[12px] text-muted mt-0.5">Apaga os dados atuais e deixa exatamente como no backup. Use num aparelho ou conta nova.</p>
              </button>
              <button type="button" disabled={ocupado} onClick={() => restaurar(false)} className="card p-3 text-left hover:border-brand/50 disabled:opacity-50">
                <p className="text-sm font-medium">Só juntar o que falta</p><p className="text-[12px] text-muted mt-0.5">Não apaga nada; acrescenta os registros do backup que não existem aqui.</p>
              </button>
            </div>
            {ocupado && <p className="text-sm text-muted">Restaurando…</p>}
          </div>
        )}
      </Modal>
    </Card>
  )
}
