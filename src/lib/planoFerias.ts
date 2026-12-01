/**
 * Plano de férias de Ciências da Natureza (01/12/2026 a 30/01/2027).
 * Uma matéria por dia (seg/qui Química, ter/sex Física, qua Biologia), sábado de questões e 3 provas oficiais.
 * Vídeos: uma sequência de aulas do mesmo professor por matéria (Boaro, Gabriel Cabral, Samuel Cunha), tirada
 * das playlists oficiais no YouTube, na ordem do professor; complementos só onde a série não cobre o assunto.
 */
import { somarDias } from './datas'
import { diaDaSemana } from './cronograma'
import type { Bloco, Meta, Novo } from '@/data/tipos'
import { QUESTOES_ASSUNTO } from './questoesFerias'

export type MateriaFerias = 'Química' | 'Física' | 'Biologia'
/** dur e vis como o YouTube mostrava em 01/12/2026; extra = aprofundamento, se der tempo. */
export interface Video { titulo: string; canal: string; id: string; dur?: string; vis?: string; extra?: boolean }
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
/** Canais principais: uma sequência de aulas do mesmo professor por matéria. */
const BOARO = 'Professor Boaro', CABRAL = 'Professor Gabriel Cabral', SAMUEL = 'Biologia com Samuel Cunha'
/** Aula da sequência do dia. dur e vis copiados do YouTube em 01/12/2026; extra = aprofundamento, se der tempo. */
const a = (titulo: string, canal: string, id: string, dur?: string, vis?: string, extra = false): Video => ({ titulo, canal, id, dur, vis, extra })
const x = (titulo: string, canal: string, id: string, dur?: string, vis?: string): Video => a(titulo, canal, id, dur, vis, true)

export const ASSUNTOS: Record<MateriaFerias, Assunto[]> = {
  'Química': [
    { assunto: 'Separação de misturas e substâncias', foco: 'substância pura × mistura, fases, gráficos de mudança de estado, filtração, decantação, destilação simples e fracionada, tratamento de água', videos: [
      a('Substância simples e composta', CABRAL, 'mewSInM75rA', '9:47', '100 mil'), a('Misturas homogêneas e heterogêneas', CABRAL, 'Dq6LwZs7Br0', '8:35', '108 mil'),
      a('Gráficos de mudança de estado físico', CABRAL, 'uIrmp0ivLBo', '9:02', '62 mil'), a('Separação de misturas', CABRAL, 'yAjo43wIm-k', '14:19', '247 mil'),
      a('Separação de misturas: tudo o que você precisa saber', 'Café com Química · Prof. Michel', 'oCI-07oGg_s', '23:54', '808 mil'),
      x('Flotação', CABRAL, 'Iw1qeToGvJ0', '3:47', '84 mil')] },
    { assunto: 'Ligações químicas e propriedades', foco: 'iônica, covalente e metálica, geometria, polaridade, forças intermoleculares e ponto de ebulição', videos: [
      a('Ligação iônica e covalente', CABRAL, 'R1iYAzbVNX0', '12:02', '475 mil'), a('Ligação metálica', CABRAL, 'PX_eFPRjlZ0', '6:35', '468 mil'),
      a('Geometria molecular', CABRAL, '59XJCd0QMxg', '15:31', '806 mil'), a('Polaridade das moléculas', CABRAL, 'S-QAgrLI3dw', '17:30', '712 mil'),
      a('Forças intermoleculares', CABRAL, 'fJIadgJQzHw', '11:37', '818 mil')] },
    { assunto: 'Soluções: concentração', foco: 'concentração comum (g/L), molaridade (mol/L), título, ppm e conversão entre elas', videos: [
      a('Soluções: unidades de concentração (aula completa)', CABRAL, '4n_t_w2pBoo', '30:00', '587 mil'), a('Concentração comum passo a passo', CABRAL, 'vhgBFn8sra8', '6:41', '709 mil'),
      a('Molaridade', CABRAL, 'vVdImora76A', '10:14', '640 mil'), a('Soluções: ppm', CABRAL, 'w_FLWeY_rKs', '5:37', '143 mil'),
      a('Unidades de concentração: teoria + exercício do ENEM', CABRAL, 'rdSnCwtU_iY', '10:24', '149 mil'),
      x('Solução saturada, insaturada e supersaturada', CABRAL, 'fBmkPq_IXmg', '6:55', '83 mil')] },
    { assunto: 'Soluções: diluição e mistura', foco: 'C1·V1 = C2·V2, mistura de mesmo soluto, de solutos diferentes e com reação (neutralização/titulação)', videos: [
      a('Diluição: teoria e exercícios', CABRAL, 'GbIMj4AWFJo', '18:51', '308 mil'), a('Mistura de soluções de mesmo soluto', CABRAL, 'XpVt1bPWONw', '9:37', '193 mil'),
      a('Mistura de soluções diferentes sem reação', CABRAL, '3UuKCRB0VTQ', '9:03', '152 mil'), a('Mistura de soluções com reação química', CABRAL, 'UCE_gYcyQrQ', '6:58', '136 mil'),
      a('Mistura de soluções com reação: parte 2', CABRAL, 'F9c6KUCUKuI', '8:04', '70 mil')] },
    { assunto: 'Estequiometria I', foco: 'mol, massa molar, constante de Avogadro, balanceamento e proporção da equação (massa, mol e volume)', videos: [
      a('Mol: aprenda de uma vez por todas', CABRAL, 'kFZlZJqjPaw', '9:51', '658 mil'), a('Massa molecular passo a passo', CABRAL, 'zc7umtE7Xoc', '5:48', '448 mil'),
      a('Mol, massa e Avogadro', CABRAL, '-EbfwyU3DsE', '6:37', '337 mil'), a('Curso Estequiometria sem medo · aula 2: balanceamento', CABRAL, '7dUZJc2qhkw', '8:31', '39 mil'),
      a('Curso Estequiometria sem medo · aula 3: preciso saber', CABRAL, 'p74M2N4f3Ns', '10:11', '6,7 mil'), a('Estequiometria rápido e fácil', CABRAL, '9PH2whlpg4o', '14:41', '950 mil'),
      a('Curso Estequiometria sem medo · aula 4: exercícios de fixação', CABRAL, 'xcKZRP--tEc', '19:40', '4,7 mil')] },
    { assunto: 'Estequiometria II: pureza, rendimento, reagente limitante', foco: 'descontar impureza antes da conta, rendimento real × teórico, achar o limitante e o excesso, reações consecutivas', videos: [
      a('Curso Estequiometria sem medo · aula 5: pureza', CABRAL, 'k_vsLRb13Hc', '10:53', '2,4 mil'), a('Curso Estequiometria sem medo · aula 6: rendimento', CABRAL, 'f8XEyNu-F5k', '9:19', '1,8 mil'),
      a('Curso Estequiometria sem medo · aula 7: reagente em excesso', CABRAL, 'E9wk5koQLl0', '15:03', '1,7 mil'), a('Curso Estequiometria sem medo · aula 8: reações consecutivas', CABRAL, 'sjBDHNxSMqg', '8:41', '4,6 mil'),
      a('Estequiometria: você vai entender tudo', 'Café com Química · Prof. Michel', 'FV_hXHh3vNg', '38:47', '190 mil')] },
    { assunto: 'Termoquímica I: entalpia', foco: 'reação exo e endotérmica, ΔH, gráficos de entalpia, calor de formação e energia de ligação', videos: [
      a('O que é termoquímica? (Quer que desenhe)', 'Descomplica', 'esqhgvFljIY', '11:25', '635 mil'), a('Reação endotérmica e exotérmica: macete', CABRAL, '68rbHsgHAmw', '5:32', '626 mil'),
      a('Gráficos da termoquímica', CABRAL, 'tGBNGI7HOow', '9:31', '267 mil'), a('Variação de entalpia: calor de formação', CABRAL, 'yzVJ-TSjoAA', '9:03', '979 mil'),
      a('Energia de ligação passo a passo', CABRAL, 'pIwh699z_1c', '15:50', '529 mil')] },
    { assunto: 'Termoquímica II: Lei de Hess + Cinética', foco: 'somar e inverter equações (Hess), velocidade média, fatores que aceleram, catalisador e lei da velocidade', videos: [
      a('Lei de Hess passo a passo', CABRAL, 'YoU1GWt0Ga0', '12:53', '1,4 mi'), a('Lei de Hess no ENEM 2016', CABRAL, 'BQnQesiUcAs', '5:58', '157 mil'),
      a('Exercício de Lei de Hess', CABRAL, '5OiPbKJPSYQ', '2:56', '223 mil'), a('Cinética química: velocidade média', CABRAL, '5lTuLY-ZC1w', '16:24', '1 mi'),
      a('Fatores que alteram a velocidade das reações', CABRAL, 'j3oR-PuGaio', '19:19', '332 mil'), a('Lei da velocidade: reações elementares', CABRAL, 't9BF7bbEyeg', '6:23', '233 mil'),
      x('Lei da velocidade: reações não elementares', CABRAL, 'UVBSHpLdsO0', '9:12', '170 mil')] },
    { assunto: 'Orgânica: funções', foco: 'classificar carbonos e cadeias, reconhecer álcool, fenol, aldeído, cetona, ácido, éster, éter, amina e amida', videos: [
      a('Classificações do carbono (parte 1)', CABRAL, '1kADd0EgYZI', '6:23', '167 mil'), a('Representação de cadeias para o ENEM', CABRAL, '6vypZnYPblE', '10:17', '50 mil'),
      a('Funções orgânicas: identifique rápido', CABRAL, 'VbFMZhEViAM', '14:21', '591 mil'), a('Funções orgânicas: identifique sem medo', 'Café com Química · Prof. Michel', 'zRggv75T7B4', '18:19', '1,4 mi'),
      a('Funções oxigenadas: éster (parte 1)', CABRAL, 'lwfuZPfdwOI', '9:26', '295 mil'), a('Funções oxigenadas: éster (parte 2)', CABRAL, '43KGkC4t4CI', '6:06', '99 mil')] },
    { assunto: 'Orgânica: isomeria e propriedades', foco: 'isomeria plana, geométrica (cis-trans) e óptica (carbono quiral), solubilidade, tensoativos e ponto de ebulição', videos: [
      a('Isomeria plana: aprenda rápido', CABRAL, 'RHcMoQy1QQE', '6:09', '926 mil'), a('Isomeria geométrica passo a passo', CABRAL, 'ckP-dm7d-6s', '12:28', '561 mil'),
      a('Carbono quiral', CABRAL, '1WfwuAb4_XI', '8:04', '125 mil'), a('Isomeria óptica: conceitos iniciais', CABRAL, 'ycZTlsokeoM', '12:09', '110 mil'),
      a('Cálculo do número de isômeros ópticos', CABRAL, '8XBVuMLKllk', '8:02', '237 mil'), a('Solubilidade na orgânica (ENEM)', CABRAL, 'fuNgDL_P_0w', '9:51', '61 mil'),
      a('Tensoativo no ENEM', CABRAL, 'wU_gFRuh06U', '2:45', '4,6 mil')] },
    { assunto: 'Orgânica: reações', foco: 'adição em alcenos, substituição no benzeno, oxidação de álcool, esterificação, saponificação e polímeros', videos: [
      a('Reações de adição: hidrogenação e halogenação', CABRAL, 'ls1bn0m9P24', '8:47', '454 mil'), a('Reações de adição: hidratação e hidro-halogenação', CABRAL, 'iymiYhKMRfE', '9:12', '130 mil'),
      a('Todas as substituições do benzeno', CABRAL, 'DDvUlrOiKb0', '10:19', '51 mil'), a('Oxidação de álcool', CABRAL, 'rVtEPB7dLgM', '5:52', '132 mil'),
      a('Esterificação passo a passo', CABRAL, 'VZR2RKlzHmU', '4:12', '167 mil'), a('Saponificação passo a passo', CABRAL, 'uBKs5Tl8fIE', '8:16', '120 mil'),
      a('Polímeros vinílicos', CABRAL, 'e3KiNzzVeLs', '9:48', '44 mil'), x('Polímeros (aula completa)', 'Química do Monstro', 'rKTmRTLsU0Y', '33:16', '133 mil')] },
    { assunto: 'Equilíbrio químico e pH', foco: 'equilíbrio dinâmico, Le Chatelier (o que desloca), gráficos, pH e pOH, logaritmo e hidrólise de sais', videos: [
      a('Equilíbrio químico: o que é?', CABRAL, 'joQbc8s6DKE', '7:51', '622 mil'), a('Deslocamento do equilíbrio: princípio de Le Châtelier', CABRAL, 'YH0wiRnb4kQ', '12:12', '583 mil'),
      a('Gráficos do equilíbrio químico', CABRAL, 'NuUxAupdFxc', '6:30', '52 mil'), a('Conceito de pH e escala de pH', CABRAL, 'i1oTWCBSed0', '11:09', '565 mil'),
      a('Como entender o logaritmo no pH', CABRAL, 'Oa-YwUMl2xU', '4:12', '97 mil'), a('Hidrólise salina passo a passo', CABRAL, 'EIq0sdX32r8', '21:33', '324 mil'),
      x('Efeito do íon comum', CABRAL, 'hFVmFhnRPcs', '3:55', '42 mil')] },
    { assunto: 'Eletroquímica', foco: 'oxirredução, pilha (ânodo, cátodo, ddp), pilha de Daniell, eletrólise ígnea e aquosa e cálculos', videos: [
      a('O que é oxidação e redução?', CABRAL, '4anogFFC_BI', '7:09', '1,1 mi'), a('Eletroquímica: pilha', CABRAL, 'NnA2x4YAylQ', '15:30', '1 mi'),
      a('Pilha de Daniell: definitivo', CABRAL, 'ZmgQ4RlKpcM', '13:29', '366 mil'), a('Pilha: cálculo da ddp', CABRAL, 'MOpVKN2u3Es', '3:03', '145 mil'),
      a('Eletrólise ígnea', CABRAL, 'xWl5lw6ZR-g', '11:36', '267 mil'), a('Eletrólise no ENEM: macete', CABRAL, '36-X8zqlb8w', '16:09', '433 mil'),
      a('Cálculos da eletrólise', CABRAL, 'sES_U_fUZUw', '9:21', '224 mil')] },
    { assunto: 'Química ambiental e radioatividade', foco: 'emissões α, β e γ, meia-vida, fissão e fusão, chuva ácida, efeito estufa e camada de ozônio', videos: [
      a('Radioatividade: alfa, beta e gama', CABRAL, 'otearVRhL1U', '13:59', '753 mil'), a('Meia-vida passo a passo', CABRAL, 'QlWpyyI-IPA', '5:56', '251 mil'),
      a('Fissão nuclear passo a passo', CABRAL, 'gK2jQkhS58U', '5:21', '153 mil'), a('Fusão nuclear', CABRAL, 'F5lyLqa5B6w', '1:56', '98 mil'),
      a('Chuva ácida: aprenda agora', CABRAL, 'PnsPLIScF24', '5:16', '101 mil'), a('Química ambiental (Quer que desenhe)', 'Descomplica', 'B9vpbIbsg9A', '7:32', '305 mil'),
      a('Efeito estufa e chuva ácida', 'Química com Prof. Paulo Valim', 'gtFvNc_duhI', '21:19', '23 mil')] },
    { assunto: 'Revisão dos pontos fracos', foco: 'refazer as questões erradas de Química nas provas e rever, na lista de cada dia, o assunto com mais erros', videos: [
      x('Toda a Química do ENEM (use só o capítulo que precisa)', 'Pedro Assaad', '_EQm0Rg30lE', '10:26:47', '1,6 mi')] },
  ],
  'Física': [
    { assunto: 'Cinemática: MRU e MRUV', foco: 'referencial, velocidade média, MU, aceleração, funções do MUV e Torricelli', videos: [
      a('Física do Zero · Cinemática aula 1: conceitos iniciais', BOARO, 'g9pPmIZbw-8', '10:52', '39 mil'), a('Física do Zero · Cinemática aula 2: velocidade média', BOARO, '1iSdCM3N0SA', '10:37', '15 mil'),
      a('Física do Zero · Cinemática aula 3: movimento uniforme', BOARO, 'MeFieEIxfEw', '10:49', '14 mil'), a('Física do Zero · Cinemática aula 4: MUV (parte 1)', BOARO, 'WVRNcd3fNlk', '12:38', '17 mil'),
      a('Física do Zero · Cinemática aula 5: MUV (parte 2)', BOARO, 'U6RYlvMsiuY', '12:12', '13 mil')] },
    { assunto: 'Cinemática: gráficos e lançamentos', foco: 'queda livre, gráficos s×t e v×t (área = deslocamento), movimento circular, composição de movimentos, lançamento horizontal e oblíquo', videos: [
      a('Física do Zero · Cinemática aula 6: queda livre e lançamento para cima', BOARO, 'hcLmyw6c-0w', '9:42', '10 mil'), a('Física do Zero · Cinemática aula 7: gráficos do MU e do MUV', BOARO, 'LVBQUMULKY8', '9:36', '10 mil'),
      a('Física do Zero · Cinemática aula 8: movimento circular', BOARO, 'iqV4TQ9UrWQ', '15:36', '14 mil'), a('Física do Zero · Cinemática aula 10: composição de movimentos', BOARO, '5hjRqh2w1FY', '13:23', '6,4 mil'),
      a('Física do Zero · Cinemática aula 11: lançamento horizontal e oblíquo', BOARO, 'zAmUF3skHn4', '12:04', '27 mil')] },
    { assunto: 'Leis de Newton', foco: 'força resultante, inércia, F = m·a, ação e reação, peso, normal e tração', videos: [
      a('Dinâmica aula 1: conceitos fundamentais', BOARO, '8Odjs6gmMRA', '29:56', '1,4 mi'), a('Dinâmica aula 2: lei da inércia', BOARO, 'EF-SLtRmBb8', '21:27', '631 mil'),
      a('Dinâmica aula 3: 2ª lei de Newton', BOARO, '7GWni7Z4yKk', '19:13', '538 mil'), a('Dinâmica aula 4: ação e reação', BOARO, '0DPG181WAUw', '29:32', '447 mil'),
      x('Dinâmica aula 5: força elástica e associação de molas', BOARO, 'xDsm1ESKwKk', '22:01', '377 mil')] },
    { assunto: 'Dinâmica: atrito e plano inclinado', foco: 'decompor o peso no plano inclinado, atrito estático e cinético, blocos com e sem atrito', videos: [
      a('Dinâmica aula 8: plano inclinado sem atrito', BOARO, 'e-NOaJtqqV8', '20:13', '379 mil'), a('Dinâmica aula 10: força de atrito estático', BOARO, 'k0j-chbp32k', '19:31', '361 mil'),
      a('Dinâmica aula 11: força de atrito dinâmico', BOARO, '-kzcaiQ4CYs', '13:18', '243 mil'), a('Dinâmica aula 13: plano inclinado com atrito', BOARO, 'jggD82vw_7s', '19:44', '306 mil'),
      x('Dinâmica aula 6: polias e roldanas', BOARO, 'asKxvJkLiC4', '18:38', '448 mil'), x('Dinâmica aula 9: elevadores', BOARO, 'poC27r1xs9M', '25:32', '220 mil')] },
    { assunto: 'Energia e trabalho', foco: 'trabalho de uma força, do peso e da força elástica, energia cinética (teorema), potencial gravitacional e elástica', videos: [
      a('Dinâmica aula 18: trabalho de uma força', BOARO, 'NWRAAqRnUHs', '18:03', '682 mil'), a('Dinâmica aula 19: trabalho do peso e da força elástica', BOARO, 'i5n0m6ui83U', '21:42', '328 mil'),
      a('Dinâmica aula 22: energia cinética e teorema', BOARO, '0sI9UBM4knQ', '17:06', '386 mil'), a('Dinâmica aula 23: energia potencial gravitacional e elástica', BOARO, 'pLDA6ZguYbc', '19:27', '434 mil')] },
    { assunto: 'Potência e conservação de energia', foco: 'potência, rendimento, energia mecânica e sistemas conservativos, impulso e quantidade de movimento', videos: [
      a('Dinâmica aula 20: potência mecânica e rendimento', BOARO, 'HX_TtKmt7Tk', '13:12', '405 mil'), a('Dinâmica aula 21: potência de uma força', BOARO, 'jVPvppPkJIg', '16:30', '203 mil'),
      a('Dinâmica aula 24: energia mecânica e sistemas conservativos I', BOARO, 'cyRn0Hla-TM', '20:09', '428 mil'), a('Dinâmica aula 25: sistemas conservativos II', BOARO, 'rft9bR66m4s', '24:20', '166 mil'),
      x('Impulso e quantidade de movimento no ENEM', BOARO, 'fCqsa_4QFl8', '59:06', '1,2 mil')] },
    { assunto: 'Calorimetria', foco: 'temperatura × calor, calor sensível (Q = m·c·ΔT), capacidade térmica e trocas de calor', videos: [
      a('Termologia aula 1: conceitos fundamentais', BOARO, 'QUvmXOY2WvI', '28:20', '1,5 mi'), a('Termologia aula 5: quantidade de calor e calor específico', BOARO, 'ePwrxyCcqDg', '20:47', '749 mil'),
      a('Termologia aula 7: trocas de calor sem mudança de fase', BOARO, 'jkYPF_xPpoU', '21:52', '266 mil'),
      x('Termologia aula 2: escalas Celsius, Fahrenheit e Kelvin', BOARO, '6H5OOCTdPeo', '31:26', '733 mil'), x('Termologia aula 3: dilatação dos sólidos', BOARO, 'YI_khGcCPTM', '22:40', '698 mil')] },
    { assunto: 'Mudanças de fase e transmissão de calor', foco: 'calor latente, trocas com mudança de fase, condução, convecção e irradiação, máquinas térmicas', videos: [
      a('Termologia aula 6: calor latente', BOARO, 'V9khwIT1d0A', '13:47', '422 mil'), a('Termologia aula 8: trocas de calor com mudança de fase', BOARO, 'oGjcVkwjWao', '12:29', '219 mil'),
      a('Termologia aula 10: propagação de calor, condução', BOARO, 'To-x9-ZZrSQ', '22:33', '468 mil'), a('Termologia aula 11: convecção e irradiação', BOARO, 'MOlgEed22Ok', '23:35', '294 mil'),
      x('Termologia aula 9: mudança de estado e diagrama de fase', BOARO, '5ZVRNmXV8M8', '38:58', '255 mil'), x('Termologia aula 16: 1ª lei da termodinâmica', BOARO, 'kNzjPoNwU20', '19:01', '1,2 mi'),
      x('Termologia aula 18: máquinas térmicas', BOARO, 'WlxqaxFB_NQ', '21:18', '433 mil')] },
    { assunto: 'Ondulatória', foco: 'tipos de onda, v = λ·f, ondas eletromagnéticas, difração, polarização, interferência e ressonância', videos: [
      a('Ondulatória aula 1: conceitos iniciais', BOARO, '0WeaGRPun94', '23:45', '871 mil'), a('Ondulatória aula 2: equação fundamental', BOARO, 'nl7lKCY5Ed4', '18:45', '882 mil'),
      a('Ondulatória aula 6: difração e polarização', BOARO, '3xz3HyKV0NE', '17:40', '144 mil'), a('Ondulatória aula 7: ressonância e interferência', BOARO, '30T0C11fCKw', '41:17', '169 mil'),
      x('Ondulatória aula 3: ondas eletromagnéticas', BOARO, 'L8f3-O5P81s', '27:51', '246 mil'), x('Ondulatória aula 4: reflexão e refração de ondas', BOARO, 'Xnt66bf9ktQ', '29:14', '233 mil')] },
    { assunto: 'Acústica', foco: 'som como onda mecânica, altura, intensidade e timbre, nível sonoro (dB), efeito Doppler, cordas e tubos', videos: [
      a('Ondulatória aula 9: acústica, conceitos fundamentais', BOARO, 'Nlxs8r4xvpk', '32:06', '297 mil'), a('Ondulatória aula 10: timbre, altura e nível sonoro', BOARO, 'TMDHjcSNpcU', '43:04', '147 mil'),
      a('Ondulatória aula 13: efeito Doppler', BOARO, 'U6pEarIMtIk', '22:20', '176 mil'),
      x('Ondulatória aula 11: cordas sonoras', BOARO, 'P4xgTLgd3JU', '23:20', '149 mil'), x('Ondulatória aula 12: tubos sonoros', BOARO, '8I7dKNPKKPQ', '22:03', '126 mil')] },
    { assunto: 'Eletrodinâmica: circuitos', foco: 'corrente, 1ª lei de Ohm, resistores em série, paralelo e misto, amperímetro e voltímetro', videos: [
      a('Eletrodinâmica aula 2: corrente elétrica', BOARO, 'o3rHWIBeNUc', '18:59', '680 mil'), a('Eletrodinâmica aula 5: 1ª lei de Ohm', BOARO, 'sfcRdXncCqM', '19:17', '535 mil'),
      a('Eletrodinâmica aula 8: resistores em série', BOARO, 'igikE8euUmk', '17:24', '474 mil'), a('Eletrodinâmica aula 9: resistores em paralelo', BOARO, '7DwvrdegXP4', '23:04', '396 mil'),
      a('Eletrodinâmica aula 10: associação mista', BOARO, 'HN35JN31ges', '20:01', '368 mil'),
      x('Eletrodinâmica aula 7: 2ª lei de Ohm', BOARO, 'y3BEWkHRNt8', '26:26', '318 mil'), x('Eletrodinâmica aula 17: amperímetro e voltímetro', BOARO, 'Ylp3C4SQB_M', '19:10', '469 mil')] },
    { assunto: 'Eletrodinâmica: potência e consumo', foco: 'tensão, P = U·i, energia elétrica e kWh (conta de luz), potência no resistor (chuveiro), geradores', videos: [
      a('Eletrodinâmica aula 3: tensão (ddp) e potência elétrica', BOARO, 'lHxwOQykNR0', '20:43', '641 mil'), a('Eletrodinâmica aula 4: energia elétrica', BOARO, 'XLpTTcKCJh0', '25:40', '408 mil'),
      a('Eletrodinâmica aula 6: potência no resistor', BOARO, 'B_VQwbU2ckM', '13:59', '315 mil'), a('Eletrodinâmica aula 12: geradores elétricos', BOARO, 'ci_RBRQL98I', '29:21', '774 mil')] },
    { assunto: 'Eletromagnetismo', foco: 'eletrização, ímãs e campo magnético, fluxo, indução (Faraday), geradores e transformadores', videos: [
      a('Física do Zero · carga elétrica e eletrização', BOARO, 'BMrIHgI0PlU', '10:04', '1,8 mi'), a('Eletromagnetismo aula 1: ímãs, conceitos iniciais', BOARO, 'AFACIE-UH6A', '27:40', '822 mil'),
      a('Eletromagnetismo aula 10: fluxo magnético e indução', BOARO, 'PlD0OTDrc8c', '25:11', '401 mil'), a('Eletromagnetismo aula 12: lei de Faraday', BOARO, 'dv3Ili8mBvs', '23:24', '273 mil'),
      a('Eletromagnetismo aula 14: transformadores', BOARO, 'WoMSBM8JHZc', '21:25', '160 mil'),
      x('Eletromagnetismo aula 5: campo magnético de um fio (Oersted)', BOARO, 'n0Vm4pUCFQA', '27:08', '563 mil'), x('Eletromagnetismo aula 11: lei de Lenz', BOARO, 'VKayc7OGKhU', '30:06', '315 mil')] },
    { assunto: 'Óptica', foco: 'princípios da óptica, refração e dispersão, lentes, olho humano e defeitos da visão, espelhos', videos: [
      a('Óptica aula 1: conceitos fundamentais', BOARO, 'QKPj0f3mN5c', '24:15', '1,2 mi'), a('Óptica aula 8: refração e dispersão da luz', BOARO, 'gvUfJXHybIY', '23:11', '668 mil'),
      a('Óptica aula 13: lentes esféricas', BOARO, 'sJTrdArAeKY', '29:14', '603 mil'), a('Óptica aula 17: como funciona o olho humano', BOARO, 'CJ08cirBZkI', '20:57', '164 mil'),
      x('Óptica aula 3: espelho plano', BOARO, 'WDDJsiN-_aY', '31:26', '658 mil'), x('Óptica aula 5: espelhos esféricos', BOARO, 'q3bgLFmW4Rs', '29:52', '772 mil'),
      x('Óptica aula 9: reflexão total', BOARO, 'Bc6pHmIx6Wo', '21:15', '318 mil'), x('Óptica aula 18: miopia, hipermetropia e astigmatismo', BOARO, 'QJYxZk0JeC0', '42:24', '244 mil')] },
    { assunto: 'Hidrostática', foco: 'densidade, pressão, Stevin, Pascal (prensa hidráulica) e empuxo', videos: [
      a('Hidrostática aula 1: densidade e pressão', BOARO, 'EUEuBwxAFWE', '32:49', '640 mil'), a('Hidrostática aula 2: teorema de Stevin', BOARO, 'Bfn2Bed6nxk', '33:59', '330 mil'),
      a('Hidrostática aula 4: empuxo (Arquimedes)', BOARO, 'n5_qJ2cIr9s', '31:33', '332 mil'), x('Hidrostática aula 3: prensa hidráulica (Pascal)', BOARO, 'MgFKKbmkb3E', '24:09', '252 mil')] },
    { assunto: 'Revisão dos pontos fracos', foco: 'refazer as questões erradas de Física nas provas e assistir à mega revisão só da área em que mais errou', videos: [
      x('Mega revisão ENEM 2026: mecânica', BOARO, 'MrIOoT4bL9I', '1:36:51', '9,9 mil'), x('Mega revisão ENEM 2026: eletricidade', BOARO, 'Bzt0skXYll8', '1:16:46', '7,7 mil'),
      x('Mega revisão ENEM 2026: termologia', BOARO, 'iQvjhaB-1iQ', '1:34:56', '3,5 mil'), x('Mega revisão ENEM 2026: ondulatória', BOARO, 'tkscA7eNSY8', '1:39:36', '4,6 mil'),
      x('Mega revisão ENEM 2026: óptica', BOARO, 'mdUnXjxg-uM', '1:18:28', '3,6 mil')] },
  ],
  'Biologia': [
    { assunto: 'Ecologia: cadeias, teias e ciclos', foco: 'níveis tróficos, cadeia e teia, pirâmides, relações ecológicas, ciclos do carbono e do nitrogênio', videos: [
      a('Cadeia alimentar e teia alimentar', SAMUEL, 'QQAqN7qL8Yg', '33:25', '850 mil'), a('Pirâmides ecológicas', SAMUEL, 'Ihp38SxezhM', '8:27', '480 mil'),
      a('Relações ecológicas: harmônicas e desarmônicas', SAMUEL, 'cpmcIciaIWc', '22:11', '1,2 mi'), a('Ciclos biogeoquímicos (Quer que desenhe)', 'Descomplica', 'GkAdsxETLUs', '5:43', '912 mil'),
      a('Ciclo do nitrogênio', SAMUEL, 'WNtCkBjJ7EI', '23:00', '626 mil'), x('Ecologia: introdução e conceitos', SAMUEL, 'Z5cll6n3hHw', '45:35', '1,2 mi')] },
    { assunto: 'Ecologia: impactos ambientais', foco: 'efeito estufa, eutrofização, bioacumulação, fragmentação de habitat, sucessão ecológica e biomas brasileiros', videos: [
      a('Efeito estufa e aquecimento global', SAMUEL, '8UZUECa49Tc', '12:00', '166 mil'), a('Eutrofização', SAMUEL, 'YNuyEH5LFeM', '17:44', '92 mil'),
      a('Magnificação trófica e bioacumulação', SAMUEL, 'XEnQxkwAktM', undefined, '27 mil'), a('Corredor ecológico e fragmentação de habitat', SAMUEL, 'YMN139NCILE', undefined, '8,6 mil'),
      a('Sucessão ecológica', SAMUEL, 'vJxr097n9jI', '11:26', '14 mil'), a('Biomas brasileiros', 'Toda Matéria', 'eEPabXAVzNA', '12:20', '1,1 mi'),
      x('Impactos ambientais no ENEM: revisão completa', 'Me Gusta Bio', '-p62to6qUYk', '1:21:09', '2,3 mil')] },
    { assunto: 'Citologia', foco: 'célula procarionte × eucarionte, membrana e transportes (osmose), organelas, mitose × meiose', videos: [
      a('Introdução à citologia', SAMUEL, 'N33jWXzV8RU', '34:48', '2,3 mi'), a('Membrana plasmática: funções e estrutura', SAMUEL, 'rXL2mDLDy_0', '11:26', '874 mil'),
      a('Transporte ativo e passivo: diferenças', SAMUEL, 'PI-uXlIJXDI', '17:36', '488 mil'), a('Organelas citoplasmáticas: resumo', SAMUEL, 'qw0nCGTXEOM', '20:39', '2 mi'),
      x('Mitose e meiose: diferenças', SAMUEL, 'f5B5sZZ4vuQ', '22:26', '2,2 mi'), x('Respiração celular e fermentação: diferenças', SAMUEL, 'WKFiN_qBwNI', '20:32', '658 mil'),
      x('Fotossíntese: fase clara e escura', SAMUEL, 'SDNc_5qXa0Q', '32:47', '1,1 mi')] },
    { assunto: 'Fisiologia humana I (digestório, respiratório, circulatório)', foco: 'enzimas e órgãos da digestão, trocas gasosas, coração e pequena e grande circulação', videos: [
      a('Sistema digestório (aula)', SAMUEL, 'ccxiObyUGRA', '56:17', '1,9 mi'), a('Sistema respiratório', SAMUEL, '6BAypTlvWQM', '38:51', '1,5 mi'),
      a('Resumo sobre sistema cardiovascular', SAMUEL, 'RBh2lHA3LTE', '9:23', '372 mil'),
      x('Sistema circulatório (aula)', SAMUEL, '4_VfjPwECwY', '23:30', '895 mil'), x('Anatomia do coração', SAMUEL, '8SunmLyTfbQ', '25:14', '925 mil')] },
    { assunto: 'Fisiologia humana II (excretor, nervoso, endócrino)', foco: 'néfron e urina, neurônio e sinapse, hormônios e feedback (imunologia e vacinas ficam no dia de doenças)', videos: [
      a('Sistema nervoso (aula)', SAMUEL, 'I-OO-4Dhosw', '38:55', '2 mi'), a('Sistema endócrino: hormônios', SAMUEL, 'f8dra4Nuxn8', '47:17', '1,4 mi'),
      a('Órgãos do sistema urinário', SAMUEL, '73H8gs7578w', '12:31', '510 mil'), x('Homeostase e mecanismos de feedback', SAMUEL, 'mjrcoQE6kcE', '23:29', '477 mil')] },
    { assunto: 'Genética', foco: '1ª e 2ª leis de Mendel, heredograma, sistema ABO e Rh, herança ligada ao sexo', videos: [
      a('Genótipo e fenótipo', SAMUEL, 'FhgKfSSMOYI', '10:51', '563 mil'), a('1ª lei de Mendel', SAMUEL, '3SmyPBbmRmQ', '44:00', '1,3 mi'),
      a('Sistema ABO e Rh', SAMUEL, 'YHVGww7D7Ig', '42:00', '820 mil'),
      x('Introdução à genética', SAMUEL, 'tUtj4HIg4Wo', '42:42', '2,1 mi'), x('2ª lei de Mendel', SAMUEL, 'CVqfMN0ypoQ', '49:55', '812 mil'),
      x('Heranças sexuais: daltonismo e hemofilia', 'Prof. Bio Bio', '6e8BmeZUyxs', '15:53', '7,4 mil')] },
    { assunto: 'Doenças: vírus, bactérias, parasitoses e vacinas', foco: 'viroses, bacterioses, protozooses e verminoses (transmissão e prevenção), imunidade, soro × vacina', videos: [
      a('Doenças causadas por vírus', SAMUEL, 'rMIRzIHxdXY', '27:35', '434 mil'), a('Doenças causadas por bactérias', SAMUEL, 'kMp3_YrbJqs', '22:05', '387 mil'),
      a('Doenças causadas por protozoários', SAMUEL, 'GiJ44mg5MZw', '27:19', '442 mil'), a('Doenças causadas por vermes', SAMUEL, 'wbiFT880Puk', '28:05', '192 mil'),
      x('Sistema imunológico: imunidade inata e adaptativa', SAMUEL, 'pJnPe3M013w', '28:29', '852 mil'), x('Soro e vacina: principais diferenças', SAMUEL, 'Ltu7uYneynk', undefined, '277 mil')] },
    { assunto: 'Evolução e Biotecnologia', foco: 'Lamarck × Darwin, seleção natural, especiação, DNA recombinante, transgênicos, clonagem e células-tronco', videos: [
      a('Evolução: Darwin e Lamarck', SAMUEL, 'piRSx5SvYv8', '36:08', '1,3 mi'), a('Especiação alopátrica e simpátrica', SAMUEL, 'c4a6xfgngYs', '29:17', '107 mil'),
      a('Células-tronco, clonagem, transgênicos e teste de DNA', 'Paulo Jubilut', 'VYC9v9E9-xQ', '18:01', '1,2 mi'),
      x('Biotecnologia (aula completa)', SAMUEL, 'RDmb9OXtS4w', '45:14', '394 mil'), x('Evidências da evolução', SAMUEL, 'cQJlG16iL3o', '27:03', '264 mil')] },
    { assunto: 'Revisão dos pontos fracos', foco: 'refazer as questões erradas de Biologia nas provas e assistir ao aulão só nos temas em que mais errou', videos: [
      x('Aulão ENEM 2024: tudo de Biologia', SAMUEL, 'kbSV5W1fLpg', '2:17:35', '155 mil'), x('Aulão ENEM 2025: o que sempre é cobrado', SAMUEL, 'YaqlmznsNwE', '1:38:10', '39 mil')] },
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
      bloco1: `Assista às aulas na ordem e anote: ${a.foco}. Depois refaça os exemplos resolvidos.`,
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

/** Soma das durações ("m:ss" ou "h:mm:ss") das aulas principais, em minutos. */
export function minutosDasAulas(videos: Video[]): number {
  let seg = 0
  for (const v of videos) if (!v.extra && v.dur) seg += v.dur.split(':').reduce((t, n) => t * 60 + Number(n), 0)
  return Math.round(seg / 60)
}

export interface Pendencia { data: string; materia: MateriaFerias | null; assunto: string; faltam: number; total: number }

/** Dias de aula já passados (antes de `hoje`) com questões ainda sem resposta. */
export function questoesPendentes(dias: DiaPlano[], hoje: string, respostas: (data: string) => Record<string, string>): Pendencia[] {
  return dias.filter((d) => d.tipo === 'aula' && d.data < hoje && d.questoes.length).map((d) => {
    const r = respostas(d.data)
    return { data: d.data, materia: d.materia, assunto: d.assunto, total: d.questoes.length, faltam: d.questoes.filter((q) => !r[q]).length }
  }).filter((p) => p.faltam > 0)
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
