/**
 * Plano de férias de Ciências da Natureza (01/12/2026 a 30/01/2027).
 * Uma matéria por dia (seg/qui Química, ter/sex Física, qua Biologia), sábado de questões e 3 provas oficiais.
 * Vídeos: canais conhecidos escolhidos por visualizações (vidIQ, nov/2026) e por busca no YouTube.
 * `views` só aparece quando o número foi conferido; sem ele, o vídeo veio da busca e não tem contagem.
 */
import { somarDias } from './datas'
import { diaDaSemana } from './cronograma'
import type { Bloco, Meta, Novo } from '@/data/tipos'
import { QUESTOES_ASSUNTO } from './questoesFerias'

export type MateriaFerias = 'Química' | 'Física' | 'Biologia'
export interface Video { titulo: string; canal: string; id: string; views?: number }
export interface Assunto { assunto: string; foco: string; videos: Video[] }
export interface DiaPlano {
  data: string
  tipo: 'aula' | 'sabado' | 'prova' | 'folga' | 'livre'
  materia: MateriaFerias | null
  assunto: string
  bloco1: string
  bloco2: string
  videos: Video[]
  /** questões do ENEM separadas para o dia (ids "AA-número") */
  questoes: string[]
}

export const INICIO_FERIAS = '2026-12-01'
export const FIM_FERIAS = '2027-01-30'
export const FOLGAS: Record<string, string> = { '2026-12-24': 'Véspera de Natal', '2026-12-25': 'Natal', '2026-12-31': 'Véspera de Ano-Novo', '2027-01-01': 'Ano-Novo' }
export const PROVAS_FERIAS: Record<string, number> = { '2026-12-19': 2023, '2027-01-09': 2024, '2027-01-30': 2025 }
const SABADOS_LEVES = new Set(['2026-12-26', '2027-01-02'])
/** dia da semana (0 = segunda) → matéria do dia */
export const MATERIA_DO_DIA: Partial<Record<number, MateriaFerias>> = { 0: 'Química', 1: 'Física', 2: 'Biologia', 3: 'Química', 4: 'Física' }

export const urlVideo = (v: Video) => `https://www.youtube.com/watch?v=${v.id}`
const v = (titulo: string, canal: string, id: string, views?: number): Video => ({ titulo, canal, id, views })

export const ASSUNTOS: Record<MateriaFerias, Assunto[]> = {
  'Química': [
    { assunto: 'Separação de misturas e substâncias', foco: 'substância pura × mistura, fases, filtração, decantação, destilação simples e fracionada, tratamento de água', videos: [v('Separação de Misturas no Enem', 'Brasil Escola', '-oBzojZSxI4'), v('Separação de misturas homogêneas: destilação simples e fracionada', 'YouTube', 'qBZ2tngUQGk')] },
    { assunto: 'Ligações químicas e propriedades', foco: 'iônica, covalente e metálica, polaridade, forças intermoleculares e ponto de ebulição', videos: [v('Ligações químicas: regra do octeto, iônica, covalente e metálica', 'Professor Igor Química', 'UjXlHX3EEi0', 1585114), v('Geometria molecular (mapa mental)', 'Descomplica', 'FTsU0vE9Gik', 918663), v('Polaridade e forças intermoleculares (ENEM)', 'YouTube', '1-pgbCOkDFE')] },
    { assunto: 'Soluções: concentração', foco: 'concentração comum (g/L), molaridade (mol/L), título e ppm, conversão entre elas', videos: [v('Soluções: as 3 principais concentrações', 'YouTube', 'RoF6YU0zoww'), v('Concentração comum e molaridade · Estudo das soluções aula 5', 'YouTube', 'dJAXQnF7BVI')] },
    { assunto: 'Soluções: diluição e mistura', foco: 'C1·V1 = C2·V2, mistura de mesmo soluto, mistura com reação (titulação simples)', videos: [v('Diluição de soluções', 'Brasil Escola', 'a76XYmgL3WU'), v('Diluição e mistura de soluções (ENEM)', 'YouTube', 'IToU6K-aKz4'), v('Titulação ácido-base', 'Prof. Guilherme Vargas', 'QPNulENxvoM')] },
    { assunto: 'Estequiometria I', foco: 'mol, massa molar, proporção da equação balanceada, regra de três com massa, mol e volume', videos: [v('Estequiometria: rápido e fácil', 'Professor Gabriel Cabral', '9PH2whlpg4o', 947956), v('Leis ponderais: Lavoisier e Proust', 'Professor Gabriel Cabral', 'XHYlXfl6k4Q', 831167), v('Cálculos químicos: mol e número de Avogadro para o ENEM', 'Fiq com Helena Bonaparte', 'HldgZZgp14k')] },
    { assunto: 'Estequiometria II: pureza, rendimento e reagente limitante', foco: 'descontar impureza antes da conta, rendimento real × teórico, achar o limitante e o excesso', videos: [v('Casos especiais de estequiometria', 'YouTube', '8_Yh03B5Ttw'), v('Estequiometria: resolução de questões (ENEM)', 'YouTube', 'FameMKDku3o')] },
    { assunto: 'Termoquímica I: entalpia', foco: 'reação exo e endotérmica, ΔH, gráficos de entalpia, energia de ligação', videos: [v('O que é Termoquímica? (Quer que desenhe)', 'Descomplica', 'esqhgvFljIY', 634781), v('Entalpia: introdução à Termoquímica', 'Curso Enem Gratuito', 'S37QQTPpHxs', 194955), v('Entalpia de ligação: cálculo do ΔH com exercícios', 'YouTube', 'ra40y5E685s')] },
    { assunto: 'Termoquímica II: Lei de Hess + Cinética', foco: 'somar e inverter equações (Hess), velocidade de reação, fatores que aceleram, catalisador', videos: [v('Lei de Hess (prova, vestibular, ENEM)', 'Olhar Químico', 'zW1Va8DTyrU'), v('Cinética química em 8 minutos', 'Descomplica', 'tj638Wk3GNg', 568252)] },
    { assunto: 'Orgânica: funções', foco: 'reconhecer álcool, fenol, aldeído, cetona, ácido, éster, éter, amina e amida em moléculas do dia a dia', videos: [v('Funções orgânicas: identifique sem medo', 'Café com Química · Prof. Michel', 'zRggv75T7B4', 1365405), v('Química orgânica: comece aqui', 'Toda Matéria', 'fY8E1dhNGNc', 1115713)] },
    { assunto: 'Orgânica: isomeria e propriedades', foco: 'isomeria plana, geométrica (cis-trans) e óptica (carbono quiral), solubilidade e ponto de ebulição', videos: [v('Isomeria em mapa mental', 'Descomplica', 'wjMbsrisOzo', 1140151), v('Isomeria espacial: geométrica e óptica', 'YouTube', 'K0hy5B7rCGs')] },
    { assunto: 'Orgânica: reações', foco: 'adição, substituição, eliminação, oxidação, esterificação, saponificação e polímeros', videos: [v('Reações orgânicas: classificações', 'YouTube', 'fHLyAuPC6vo'), v('Reações orgânicas de adição e substituição', 'YouTube', 'wKslffEnkFw'), v('O que é preciso saber de polímeros para a prova', 'YouTube', 'P4rSAPa01lg')] },
    { assunto: 'Equilíbrio químico e pH', foco: 'Le Chatelier (o que desloca o equilíbrio), Kc, pH e pOH, ácido × básico, hidrólise de sais', videos: [v('Equilíbrio químico: o que é?', 'Professor Gabriel Cabral', 'joQbc8s6DKE', 620661), v('Química no Enem: pH e pOH', 'Brasil Escola', '3P9I1Bin_qE'), v('Deslocamento de equilíbrio: temperatura, pressão e concentração', 'YouTube', 'bRgPB4l587E')] },
    { assunto: 'Eletroquímica', foco: 'oxirredução, pilha (ânodo, cátodo, ddp), eletrólise e corrosão', videos: [v('Eletroquímica: pilhas e eletrólise, tudo que cai no ENEM', 'YouTube', 'qh7_pJ123C0'), v('Pilha e eletrólise (aula completa)', 'YouTube', 'WnwxTBiBoVU')] },
    { assunto: 'Química ambiental e radioatividade', foco: 'chuva ácida, efeito estufa, camada de ozônio, emissões α, β e γ, meia-vida', videos: [v('Efeito estufa e chuva ácida', 'Química com Prof. Paulo Valim', 'gtFvNc_duhI'), v('Radioatividade para o ENEM', 'Descomplica', 'wphktISJEIM', 760691), v('Como calcular o tempo de meia-vida', 'Profª Ana Paula', 'HM362uTUFsE')] },
    { assunto: 'Revisão dos pontos fracos', foco: 'refazer as questões erradas de Química nas provas e revisar o assunto com mais erros', videos: [v('Toda a Química do ENEM em 12 horas (consulte só o capítulo que precisa)', 'Pedro Assaad', '_EQm0Rg30lE', 1580602)] },
  ],
  'Física': [
    { assunto: 'Cinemática: MRU e MRUV', foco: 'velocidade média, MRU, aceleração, equações do MRUV e Torricelli', videos: [v('Velocidade média · Física do zero, aula 01', 'Professor Boaro', 'wlTa_yTElGM', 3814978), v('Movimento uniforme · Física do zero', 'Professor Boaro', 'g61dy6E8JNo', 2218320), v('Movimento uniformemente variado, parte 1 · Física do zero', 'Professor Boaro', 'WVRNcd3fNlk'), v('Movimento uniformemente variado, parte 2 · Física do zero', 'Professor Boaro', 'U6RYlvMsiuY')] },
    { assunto: 'Cinemática: gráficos e lançamentos', foco: 'ler gráficos s×t e v×t (área = deslocamento), queda livre, lançamento horizontal e oblíquo', videos: [v('Qual fórmula usar? Cinemática do zero', 'Eureka Matemática', 'AnOKxNhpRPo', 1553925), v('Revisão de Cinemática', 'YouTube', '0jk9aWfu02Q'), v('Lançamento oblíquo e lançamento horizontal', 'YouTube', '0frVfr7Vwmw')] },
    { assunto: 'Leis de Newton', foco: 'inércia, F = m·a, ação e reação, peso e normal, diagrama de forças', videos: [v('As 3 leis de Newton em 5 minutos', 'Toda Matéria', 'W9fnE9NdFzo', 1242237), v('Leis de Newton e suas aplicações', 'Eureka Matemática', 'iuPrkzJp20I', 864608)] },
    { assunto: 'Dinâmica: atrito e plano inclinado', foco: 'atrito estático e cinético, decompor o peso no plano inclinado, blocos ligados', videos: [v('Plano inclinado sem atrito · Dinâmica aula 8', 'Professor Boaro', 'e-NOaJtqqV8'), v('Plano inclinado com atrito · Dinâmica aula 13', 'Professor Boaro', 'jggD82vw_7s')] },
    { assunto: 'Energia e trabalho', foco: 'trabalho de uma força, energia cinética, potencial gravitacional e elástica', videos: [v('Energia cinética, potencial gravitacional e elástica', 'Maurício Física', '3ESkxyY9qio', 1020525), v('Trabalho e potência · Física para o ENEM', 'YouTube', 'vDGJE-OKiqk')] },
    { assunto: 'Potência e conservação de energia', foco: 'potência e rendimento, conservação da energia mecânica, energia dissipada', videos: [v('Conservação da energia mecânica (videoaula)', 'YouTube', '2_AdL24kyrU'), v('Trabalho e potência · Física para o ENEM', 'YouTube', 'vDGJE-OKiqk')] },
    { assunto: 'Calorimetria', foco: 'calor sensível (Q = m·c·ΔT), capacidade térmica, trocas de calor e equilíbrio térmico', videos: [v('Calorimetria: calor latente × calor sensível', 'YouTube', 'o69TIqxomEE'), v('Calorimetria: balanço energético (teoria e exercícios)', 'YouTube', 'nL7c4XFI1FI')] },
    { assunto: 'Mudanças de fase e transmissão de calor', foco: 'calor latente, curva de aquecimento, condução, convecção e irradiação', videos: [v('Calorimetria aula 03: calor latente', 'YouTube', 'op5vkU5srAM'), v('Propagação de calor: condução, convecção e irradiação', 'YouTube', 'Bfnz4oN76GY')] },
    { assunto: 'Ondulatória', foco: 'v = λ·f, período, tipos de onda, reflexão, refração, difração, interferência e ressonância', videos: [v('Ondulatória: conceitos iniciais', 'Professor Boaro', '0WeaGRPun94', 870077), v('O que é uma onda?', 'Ciência Todo Dia', 'M2D5-zXlD6A', 1235589)] },
    { assunto: 'Acústica', foco: 'altura, intensidade e timbre, decibéis, efeito Doppler, ondas estacionárias e tubos', videos: [v('Previsão ENEM #09: acústica, Doppler e estacionárias', 'YouTube', 'MwyDcs75IX0'), v('Ondas sonoras no ENEM e UERJ', 'YouTube', 'iIbg_GIPW3c')] },
    { assunto: 'Eletrodinâmica: circuitos', foco: 'corrente, 1ª lei de Ohm, resistores em série, paralelo e misto, amperímetro e voltímetro', videos: [v('Corrente elétrica em mapa mental', 'Descomplica', 'q_evMCsfE_I', 1491328), v('Circuitos elétricos no Enem: associação de resistores', 'Brasil Escola', 'vBUijNvs1xg'), v('1ª lei de Ohm', 'Brasil Escola', 'gab_y1lxEyo')] },
    { assunto: 'Eletrodinâmica: potência e consumo', foco: 'P = U·i, efeito Joule, consumo em kWh e conta de luz, chuveiro e disjuntor', videos: [v('Revisão ENEM 2026: potência elétrica, efeito Joule e consumo', 'Descomplica', 'dU1WnYGbJj0'), v('Consumo de energia elétrica de um equipamento', 'Brasil Escola', 'TiM_ifd5A_4')] },
    { assunto: 'Eletromagnetismo', foco: 'ímãs e campo magnético, força magnética, indução (geradores e transformadores)', videos: [v('Magnetismo (Quer que desenhe)', 'Descomplica', 'DOHUL_ddpNM', 905840), v('Indução eletromagnética: Faraday e Lenz (ENEM)', 'YouTube', 'LdtSUzF8kVA')] },
    { assunto: 'Óptica', foco: 'reflexão, espelhos, refração (índice e Snell), lentes, olho humano e defeitos da visão', videos: [v('Refração da luz (mapa mental)', 'Descomplica', '-GMtjKlPCOw', 702467), v('Como resolver questões de lentes e espelhos esféricos', 'YouTube', 'ah8QYF77U7Y'), v('Reflexão: espelhos planos e esféricos', 'YouTube', 'vGIN-V1HoNE'), v('Óptica da visão: olho humano', 'YouTube', '3JDl2PgZW2c')] },
    { assunto: 'Hidrostática', foco: 'densidade, pressão, Stevin, Pascal (prensa hidráulica) e empuxo', videos: [v('Densidade, pressão e o princípio de Pascal', 'Ciência Todo Dia', '5cmtwJcTXzw', 1010260), v('Empuxo e o princípio de Arquimedes', 'Ciência Todo Dia', '57qs91GBscU', 1014262), v('Hidrostática: teorema de Stevin', 'YouTube', 'sCjTxxDZ49g')] },
    { assunto: 'Revisão dos pontos fracos', foco: 'refazer as questões erradas de Física nas provas e revisar o assunto com mais erros', videos: [v('Toda a Física do ENEM (consulte só o capítulo que precisa)', 'Pedro Assaad', '8kH1oxiolFk', 1035556)] },
  ],
  'Biologia': [
    { assunto: 'Ecologia: cadeias, teias e ciclos', foco: 'níveis tróficos, fluxo de energia, pirâmides, relações ecológicas, ciclos do carbono e do nitrogênio', videos: [v('Ecologia: conceitos básicos e fluxo de energia em 7 minutos', 'Descomplica', 'TsclSi3nNsI', 2588232), v('Ciclos biogeoquímicos', 'Descomplica', 'GkAdsxETLUs', 910960), v('Relações ecológicas: harmônicas e desarmônicas', 'Biologia com Samuel Cunha', 'cpmcIciaIWc', 1203606)] },
    { assunto: 'Ecologia: impactos ambientais', foco: 'efeito estufa, eutrofização, bioacumulação, desmatamento, lixo e biomas brasileiros', videos: [v('Impactos ambientais no ENEM: revisão completa', 'YouTube', '-p62to6qUYk'), v('Biomas brasileiros', 'Toda Matéria', 'eEPabXAVzNA', 1075277)] },
    { assunto: 'Citologia', foco: 'membrana, organelas e funções, núcleo, mitose × meiose', videos: [v('Citologia: a célula e as organelas (Quer que desenhe)', 'Descomplica', 'rjH2xzCwNx0', 3507077), v('Organelas citoplasmáticas', 'Biologia com Samuel Cunha', 'qw0nCGTXEOM', 2094269), v('Mitose e meiose: diferenças', 'Biologia com Samuel Cunha', 'f5B5sZZ4vuQ', 2166020)] },
    { assunto: 'Fisiologia humana I (digestório, respiratório, circulatório)', foco: 'enzimas da digestão, trocas gasosas, coração e circulação', videos: [v('Sistema digestório (aula)', 'Biologia com Samuel Cunha', 'ccxiObyUGRA', 1898733), v('Sistema respiratório', 'Biologia com Samuel Cunha', '6BAypTlvWQM', 1520173), v('Sistema cardiovascular', 'Toda Matéria', '8T-y6XQRYF0', 2243029)] },
    { assunto: 'Fisiologia humana II (excretor, nervoso, endócrino, imunológico)', foco: 'néfron, neurônio e sinapse, hormônios, imunidade inata e adaptativa', videos: [v('Sistema nervoso (aula)', 'Biologia com Samuel Cunha', 'I-OO-4Dhosw', 2026469), v('Sistema endócrino: hormônios', 'Biologia com Samuel Cunha', 'f8dra4Nuxn8', 1432887), v('Sistema imunológico: imunidade inata e adaptativa', 'Biologia com Samuel Cunha', 'pJnPe3M013w'), v('Órgãos do sistema urinário', 'Biologia com Samuel Cunha', '73H8gs7578w')] },
    { assunto: 'Genética', foco: '1ª e 2ª leis de Mendel, heredograma, sistema ABO e Rh, herança ligada ao sexo', videos: [v('Introdução à genética', 'Biologia com Samuel Cunha', 'tUtj4HIg4Wo', 2139608), v('1ª lei de Mendel', 'Biologia com Samuel Cunha', '3SmyPBbmRmQ', 1255511), v('Genética: leis de Mendel (Quer que desenhe)', 'Descomplica', '-Vv3USW7iRU', 3384321), v('Heranças sexuais: hemofilia e daltonismo', 'YouTube', '6e8BmeZUyxs')] },
    { assunto: 'Doenças: vírus, bactérias, parasitoses e vacinas', foco: 'viroses e bacterioses, transmissão e prevenção, verminoses, soro × vacina', videos: [v('Vírus: microbiologia (aula)', 'Biologia com Samuel Cunha', 'StO7aM4JUzc', 2270348), v('Reino Monera: bactérias', 'Biologia com Samuel Cunha', '94dH_cu99-I', 1214301), v('Soro e vacina: principais diferenças', 'YouTube', 'Ltu7uYneynk'), v('Resumão de parasitoses para o ENEM', 'YouTube', 'DzD6saUI5Ps')] },
    { assunto: 'Evolução e Biotecnologia', foco: 'Darwin × Lamarck, seleção natural, especiação, DNA recombinante, transgênicos, clonagem e células-tronco', videos: [v('Evolução: Darwin e Lamarck', 'Biologia com Samuel Cunha', 'piRSx5SvYv8', 1273766), v('Células-tronco, clonagem, transgênicos e teste de DNA', 'Paulo Jubilut', 'VYC9v9E9-xQ', 1184514)] },
    { assunto: 'Revisão dos pontos fracos', foco: 'refazer as questões erradas de Biologia nas provas e revisar o assunto com mais erros', videos: [v('Resumo sobre evolução (Quer que desenhe)', 'Descomplica', '4WO-A_GaA1o', 1444191)] },
  ],
}

const QUESTOES = (n: number) => `Resolva as ${n} questões do ENEM separadas para hoje (provas de 2010 a 2022 e algumas autorais no mesmo estilo), no botão abaixo. Os erros vão para Revisões.`

/** Gera todos os dias do plano, em ordem, de INICIO_FERIAS a FIM_FERIAS. */
export function diasDoPlano(): DiaPlano[] {
  const fila: Record<MateriaFerias, number> = { 'Química': 0, 'Física': 0, 'Biologia': 0 }
  const dias: DiaPlano[] = []
  let ultimaProva: number | null = null
  for (let d = INICIO_FERIAS; d <= FIM_FERIAS; d = somarDias(d, 1)) {
    const ds = diaDaSemana(d)
    if (FOLGAS[d]) { dias.push({ data: d, tipo: 'folga', materia: null, assunto: FOLGAS[d], bloco1: 'Folga. Aproveite com a família.', bloco2: '', videos: [], questoes: [] }); continue }
    if (ds === 6) { dias.push({ data: d, tipo: 'livre', materia: null, assunto: 'Domingo livre', bloco1: 'Descanso. Se quiser, só revise os cartões vencidos.', bloco2: '', videos: [], questoes: [] }); continue }
    if (ds === 5) {
      const ano = PROVAS_FERIAS[d]
      if (ano) {
        ultimaProva = ano
        dias.push({ data: d, tipo: 'prova', materia: null, assunto: `Prova: ENEM ${ano} · Natureza (91–135)`, bloco1: `Faça as questões 91 a 135 do 2º dia do ENEM ${ano} em 2h30, sem consulta (PDF no site do Inep).`, bloco2: 'Corrija pelo gabarito e registre em Estudos › Provas, dizendo a matéria de cada erro.', videos: [], questoes: [] })
      } else if (SABADOS_LEVES.has(d)) {
        dias.push({ data: d, tipo: 'sabado', materia: null, assunto: 'Sábado leve (opcional)', bloco1: 'Se der vontade: 10 questões mistas de Natureza.', bloco2: 'Revise os cartões vencidos.', videos: [], questoes: [] })
      } else {
        dias.push({ data: d, tipo: 'sabado', materia: null, assunto: 'Questões mistas da semana', bloco1: '20 questões de Natureza sobre os assuntos da semana (Química, Física e Biologia misturadas).', bloco2: 'Revise os erros: entenda cada um e mande para Revisões.', videos: [], questoes: [] })
      }
      continue
    }
    const mat = MATERIA_DO_DIA[ds]!
    const pos = Math.min(fila[mat]++, ASSUNTOS[mat].length - 1)
    const a = ASSUNTOS[mat][pos]
    const questoes = QUESTOES_ASSUNTO[`${mat}|${pos}`] ?? []
    const revisaProva = ds === 0 && dias[dias.length - 2]?.tipo === 'prova'
    dias.push({
      data: d, tipo: 'aula', materia: mat, assunto: a.assunto, videos: a.videos, questoes,
      bloco1: `Assista à aula e anote: ${a.foco}. Depois refaça os exemplos resolvidos.`,
      bloco2: revisaProva ? `Revise os erros da prova do ENEM ${ultimaProva} (Estudos › Revisões).` : QUESTOES(questoes.length),
    })
  }
  return dias
}

export function diaDoPlano(iso: string): DiaPlano | undefined {
  return iso < INICIO_FERIAS || iso > FIM_FERIAS ? undefined : diasDoPlano().find((d) => d.data === iso)
}

/** Próximo dia de estudo a partir de `iso` (inclusive). */
export function proximoDiaDeEstudo(iso: string): DiaPlano | undefined {
  return diasDoPlano().find((d) => d.data >= iso && (d.tipo === 'aula' || d.tipo === 'prova' || d.tipo === 'sabado'))
}

/** Os 12 blocos semanais do plano. `ids` liga o nome da matéria ao id cadastrado. */
export function blocosFerias(ids: Partial<Record<MateriaFerias, string>>): Novo<Bloco>[] {
  const b: Novo<Bloco>[] = []
  for (const [dia, mat] of Object.entries(MATERIA_DO_DIA) as [string, MateriaFerias][]) {
    b.push({ dia: Number(dia), inicio: '09:00', minutos: 90, materia_id: ids[mat] ?? null, titulo: `${mat}: aula + exercícios` })
    b.push({ dia: Number(dia), inicio: '10:45', minutos: mat === 'Biologia' ? 30 : 45, materia_id: ids[mat] ?? null, titulo: `${mat}: questões ENEM` })
  }
  b.push({ dia: 5, inicio: '09:00', minutos: 60, materia_id: null, titulo: 'Natureza: 20 questões mistas (ou prova)' })
  b.push({ dia: 5, inicio: '10:15', minutos: 60, materia_id: null, titulo: 'Natureza: revisão dos erros' })
  return b
}

/** Metas: uma por semana (prazo no domingo) e uma por prova. */
export function metasFerias(): Novo<Meta>[] {
  const dias = diasDoPlano()
  const metas: Novo<Meta>[] = []
  let semana = 1
  for (let seg = '2026-11-30'; seg <= FIM_FERIAS; seg = somarDias(seg, 7), semana++) {
    const dom = somarDias(seg, 6)
    const aulas = dias.filter((d) => d.tipo === 'aula' && d.data >= seg && d.data <= dom)
    if (!aulas.length) continue
    metas.push({ titulo: `Férias · semana ${semana}: Natureza`, area: 'Estudos', prazo: dom, status: 'não iniciada', notas: aulas.map((d) => `${d.materia}: ${d.assunto}`).join('\n') })
  }
  for (const [data, ano] of Object.entries(PROVAS_FERIAS)) {
    metas.push({ titulo: `Prova ENEM ${ano} · Natureza (91–135)`, area: 'Estudos', prazo: data, status: 'não iniciada', notas: 'Fazer em 2h30 e registrar os erros em Estudos › Provas.' })
  }
  return metas
}

/** Vídeos únicos do plano, com a matéria e o assunto (para a lista de Aulas). */
export function videosDoPlano(): { materia: MateriaFerias; assunto: string; video: Video }[] {
  const vistos = new Set<string>()
  const out: { materia: MateriaFerias; assunto: string; video: Video }[] = []
  for (const mat of Object.keys(ASSUNTOS) as MateriaFerias[]) {
    for (const a of ASSUNTOS[mat]) for (const vd of a.videos) {
      if (vistos.has(vd.id)) continue
      vistos.add(vd.id)
      out.push({ materia: mat, assunto: a.assunto, video: vd })
    }
  }
  return out
}
