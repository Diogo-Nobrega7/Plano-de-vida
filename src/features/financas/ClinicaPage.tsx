import { useEffect, useMemo, useState } from 'react'
import { Building2, Lightbulb, Scale, Trophy } from 'lucide-react'
import { Badge, Button, Cabecalho, Campo, Card, CardTitulo, NumberInput, cx } from '@/components/ui'
import { IDADES_CLINICA, clinicaNaIdade } from '@/lib/vidaDermatologista'
import { compararRegimes, proLaboreParaFatorR, simples, type EntradaClinica } from '@/lib/clinica'
import { salarioLiquido } from '@/lib/impostos'
import { brl, pct } from '@/lib/format'

const PADRAO: EntradaClinica = { faturamento: 120000, custosFixos: 25000, custosVariaveisPct: 0.06, equipe: 15000, proLabore: 15000, socios: 1, issPct: 0.05 }
const CHAVE = 'rumo:clinica' // só uma conveniência deste navegador: os números da simulação

export function ClinicaPage() {
  const [e, setE] = useState<EntradaClinica>(() => {
    try { return { ...PADRAO, ...JSON.parse(localStorage.getItem(CHAVE) || '{}') } } catch { return PADRAO }
  })
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(e)) } catch { /* sem armazenamento */ } }, [e])
  const muda = (k: keyof EntradaClinica, v: number | null) => setE({ ...e, [k]: v ?? 0 })

  const res = useMemo(() => compararRegimes(e), [e])
  const validos = res.filter((r) => r.possivel)
  const melhor = validos.reduce((m, r) => (r.rendaLiquidaPorSocio > m.rendaLiquidaPorSocio ? r : m), validos[0])
  const s = simples(e)
  const plFatorR = proLaboreParaFatorR(e)
  const comFatorR = simples({ ...e, proLabore: Math.ceil(plFatorR / 100) * 100 })
  const clt = salarioLiquido(e.faturamento / Math.max(1, e.socios))

  return (
    <div className="flex flex-col gap-6">
      <Cabecalho etiqueta="Finanças" titulo="Planejamento da clínica" sub="Quanto sobra para você em cada forma de trabalhar: Simples Nacional, Lucro Presumido ou como pessoa física. Valores por mês." />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[340px_1fr] items-start">
        <Card>
          <CardTitulo titulo="Sua clínica" icone={<Building2 />} />
          <div className="mb-4">
            <p className="text-[12px] text-muted mb-1.5">Simulação: dermatologista em Natal aos</p>
            <div className="flex flex-wrap gap-1.5">{IDADES_CLINICA.map((i) => <Button key={i} tamanho="sm" variante="secundario" className="!h-7 !px-2.5" onClick={() => setE(clinicaNaIdade(i))}>{i}</Button>)}</div>
          </div>
          <div className="grid grid-cols-2 gap-3.5">
            <Campo rotulo="Faturamento mensal" className="col-span-2">{(id) => <NumberInput id={id} min={0} step={5000} value={e.faturamento} onValor={(v) => muda('faturamento', v)} />}</Campo>
            <input aria-label="Ajustar faturamento" type="range" min={10000} max={400000} step={5000} value={e.faturamento} onChange={(x) => muda('faturamento', Number(x.target.value))} className="col-span-2" />
            <Campo rotulo="Custos fixos" dica="Aluguel, sistemas, contador">{(id) => <NumberInput id={id} min={0} step={1000} value={e.custosFixos} onValor={(v) => muda('custosFixos', v)} />}</Campo>
            <Campo rotulo="Custos variáveis (%)" dica="Insumos, cartão">{(id) => <NumberInput id={id} min={0} max={80} step={1} value={Math.round(e.custosVariaveisPct * 1000) / 10} onValor={(v) => muda('custosVariaveisPct', (v ?? 0) / 100)} />}</Campo>
            <Campo rotulo="Equipe (com encargos)">{(id) => <NumberInput id={id} min={0} step={1000} value={e.equipe} onValor={(v) => muda('equipe', v)} />}</Campo>
            <Campo rotulo="Pró-labore por sócio">{(id) => <NumberInput id={id} min={0} step={500} value={e.proLabore} onValor={(v) => muda('proLabore', v)} />}</Campo>
            <Campo rotulo="Sócios">{(id) => <NumberInput id={id} min={1} max={10} value={e.socios} onValor={(v) => muda('socios', Math.max(1, v ?? 1))} />}</Campo>
            <Campo rotulo="ISS do município (%)" dica="Lucro Presumido e autônomo">{(id) => <NumberInput id={id} min={2} max={5} step={0.5} value={Math.round(e.issPct * 1000) / 10} onValor={(v) => muda('issPct', (v ?? 0) / 100)} />}</Campo>
          </div>
        </Card>

        <div className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {res.map((r) => {
              const top = r === melhor
              return (
                <section key={r.regime} className={cx('card p-5 flex flex-col gap-3 relative', top && 'ring-1 ring-brand/50 shadow-[var(--brilho)]', !r.possivel && 'opacity-60')}>
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-semibold">{r.regime}</p>
                    {top ? <Badge tom="brand"><Trophy />melhor</Badge> : !r.possivel && <Badge tom="bad">não se aplica</Badge>}
                  </div>
                  <div>
                    <p className="text-[12px] text-muted">Sobra para você por mês</p>
                    <p className="titulo text-[26px] num">{r.possivel ? brl(r.rendaLiquidaPorSocio) : '—'}</p>
                  </div>
                  <p className="text-[12px] text-faint min-h-[32px]">{r.detalhe}</p>
                  <dl className="flex flex-col gap-1.5 border-t border-line pt-3 text-[12.5px]">
                    {[['Tributos da empresa', r.impostosEmpresa], ['INSS patronal', r.inssPatronal], ['INSS dos sócios', r.inssSocios], ['IR dos sócios', r.irSocios], ['Retenção de dividendos', r.retencaoDividendos], ['Lucro distribuído', r.lucroDistribuido]]
                      .filter(([, v]) => (v as number) > 0 || r.regime !== 'Pessoa física')
                      .map(([k, v]) => <div key={k as string} className="flex justify-between gap-2"><dt className="text-muted">{k}</dt><dd className="num">{brl(v as number)}</dd></div>)}
                  </dl>
                  <div className="mt-auto">
                    <div className="flex justify-between text-[12px] mb-1"><span className="text-muted">Carga total</span><span className="font-medium num">{pct(r.cargaTotal, 1)}</span></div>
                    <div className="h-1.5 rounded-full bg-sunken overflow-hidden"><div className={cx('h-full rounded-full', top ? 'bg-brand' : 'bg-faint')} style={{ width: `${Math.min(100, (r.cargaTotal / 0.4) * 100)}%` }} /></div>
                  </div>
                </section>
              )
            })}
          </div>

          {s.possivel && s.detalhe.includes('Anexo V') && plFatorR > e.proLabore && (
            <section className="hero rounded-xl p-5 text-white flex gap-4">
              <Lightbulb size={22} className="shrink-0 text-[#FACC15]" />
              <div className="text-[13.5px]">
                <p className="font-semibold text-[15px]">Dica do Fator R</p>
                <p className="text-white/80 mt-1">Com pró-labore de <b className="text-white">{brl(Math.ceil(plFatorR / 100) * 100)}</b> por sócio, a folha chega a 28% do faturamento e a clínica vai para o <b className="text-white">Anexo III</b> do Simples (alíquota menor).
                  Nesse caso sobrariam <b className="text-white">{brl(comFatorR.rendaLiquidaPorSocio)}</b> por mês para você, contra {brl(s.rendaLiquidaPorSocio)} hoje.</p>
              </div>
            </section>
          )}

          <Card>
            <CardTitulo titulo="Para comparar" icone={<Scale />} />
            <p className="text-[13.5px] text-muted">Se esse faturamento ({brl(e.faturamento / Math.max(1, e.socios))} por sócio) fosse um salário de carteira assinada, sobrariam <b className="text-ink">{brl(clt.liquido)}</b> líquidos, sem os custos da clínica, mas também sem o lucro dela.</p>
            <ul className="mt-4 grid gap-2 text-[12.5px] text-faint sm:grid-cols-2">
              <li>• Simples: Anexo III (6% a 33%) ou V (15,5% a 30,5%), conforme o Fator R; limite de R$ 4,8 mi por ano.</li>
              <li>• Lucro Presumido: presunção de 32%; alguns procedimentos podem ter equiparação hospitalar (8%/12%).</li>
              <li>• Dividendos: 10% retidos sobre o que passar de R$ 50 mil por mês, por sócio (Lei 15.270/2025).</li>
              <li>• A reforma tributária (CBS/IBS) entra aos poucos a partir de 2026/2027 e não está no cálculo.</li>
            </ul>
            <p className="mt-3 text-[12px] text-faint">Estimativa para estudo. Antes de abrir a empresa, valide com um contador.</p>
          </Card>
        </div>
      </div>
    </div>
  )
}
