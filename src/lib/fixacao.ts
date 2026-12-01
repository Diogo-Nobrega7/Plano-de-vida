/**
 * Exercícios de fixação: o degrau entre a aula e a questão do ENEM.
 * Chave igual à de QUESTOES_ASSUNTO ("Matéria|posição do assunto"). Os dias de revisão não têm.
 */
export interface Fixacao { p: string; r: string }

export const FIXACAO: Record<string, Fixacao[]> = {
  'Química|0': [
    { p: 'Água com óleo é mistura homogênea ou heterogênea? Quantas fases?', r: 'Heterogênea, com 2 fases.' },
    { p: 'Qual método separa a água do sal dissolvido e recupera a água?', r: 'Destilação simples.' },
    { p: 'Por que a destilação fracionada separa os componentes do petróleo?', r: 'Eles têm pontos de ebulição diferentes: cada fração condensa em uma altura da coluna.' },
  ],
  'Química|1': [
    { p: 'Que tipo de ligação há no NaCl? E na água (H₂O)?', r: 'NaCl: iônica (metal com ametal). H₂O: covalente (ametais).' },
    { p: 'Qual a geometria do CO₂ e ele é polar ou apolar?', r: 'Linear e apolar: os dois dipolos C=O se anulam.' },
    { p: 'Por que a água ferve a 100 °C e o H₂S, parecido e mais pesado, a −60 °C?', r: 'A água faz ligações de hidrogênio, muito mais fortes que as forças entre moléculas de H₂S.' },
  ],
  'Química|2': [
    { p: '20 g de açúcar em 500 mL de solução. Concentração em g/L?', r: '20 g ÷ 0,5 L = 40 g/L.' },
    { p: '0,5 mol de NaCl em 250 mL de solução. Molaridade?', r: '0,5 mol ÷ 0,25 L = 2 mol/L.' },
    { p: 'NaOH (40 g/mol) a 0,1 mol/L. Quanto é em g/L?', r: 'C = M × massa molar = 0,1 × 40 = 4 g/L.' },
  ],
  'Química|3': [
    { p: '100 mL de solução 2 mol/L são diluídos até 400 mL. Nova concentração?', r: 'C₁V₁ = C₂V₂ → 2 × 100 = C₂ × 400 → 0,5 mol/L.' },
    { p: 'Misturam-se 200 mL a 1 mol/L e 300 mL a 2 mol/L do mesmo soluto. Concentração final?', r: '(0,2 + 0,6) mol ÷ 0,5 L = 1,6 mol/L.' },
    { p: 'Quantos mol de HCl há em 50 mL de solução 0,1 mol/L? Quanto NaOH neutraliza?', r: '0,005 mol de HCl; 0,005 mol de NaOH (proporção 1 : 1).' },
  ],
  'Química|4': [
    { p: 'Massa molar da água (H = 1; O = 16)?', r: '2 × 1 + 16 = 18 g/mol.' },
    { p: 'Quantas moléculas há em 2 mol de CO₂?', r: '2 × 6 × 10²³ = 1,2 × 10²⁴ moléculas.' },
    { p: 'Em 2 H₂ + O₂ → 2 H₂O, quantos gramas de água saem de 4 g de H₂?', r: '4 g de H₂ = 2 mol → 2 mol de H₂O = 36 g.' },
  ],
  'Química|5': [
    { p: 'Uma amostra de 100 g de CaCO₃ tem 90% de pureza. Quanto realmente reage?', r: '90 g (a impureza não reage).' },
    { p: 'Esperava-se 50 g de produto e obteve-se 40 g. Qual o rendimento?', r: '40 ÷ 50 = 80%.' },
    { p: 'Em N₂ + 3 H₂ → 2 NH₃, com 1 mol de N₂ e 2 mol de H₂, quem é o limitante?', r: 'O H₂: para 1 mol de N₂ seriam necessários 3 mol de H₂.' },
  ],
  'Química|6': [
    { p: 'ΔH negativo indica reação exotérmica ou endotérmica?', r: 'Exotérmica: libera calor.' },
    { p: 'Se ΔH = +50 kJ, os produtos têm mais ou menos entalpia que os reagentes?', r: 'Mais: a reação absorveu 50 kJ.' },
    { p: 'Quebrar ligações absorve ou libera energia? E formar ligações?', r: 'Quebrar absorve; formar libera.' },
  ],
  'Química|7': [
    { p: 'Se A → B tem ΔH = −100 kJ, qual o ΔH de B → A?', r: '+100 kJ: inverter a equação troca o sinal.' },
    { p: 'Multiplicando uma equação por 2, o que acontece com o ΔH?', r: 'Também é multiplicado por 2.' },
    { p: 'Cite quatro fatores que aumentam a velocidade de uma reação.', r: 'Temperatura, superfície de contato, concentração dos reagentes e catalisador.' },
  ],
  'Química|8': [
    { p: 'Qual função tem o grupo –OH ligado a um carbono saturado?', r: 'Álcool.' },
    { p: 'R–COO–R′ representa qual função?', r: 'Éster.' },
    { p: 'Qual a diferença entre aldeído e cetona?', r: 'Os dois têm C=O. No aldeído ele fica na ponta da cadeia; na cetona, entre dois carbonos.' },
  ],
  'Química|9': [
    { p: 'Butano e metilpropano (os dois C₄H₁₀) são que tipo de isômeros?', r: 'Isômeros planos de cadeia.' },
    { p: 'Qual a condição para um alceno ter isomeria cis-trans?', r: 'Cada carbono da dupla precisa ter dois ligantes diferentes entre si.' },
    { p: 'O que é carbono quiral?', r: 'Carbono com quatro ligantes diferentes. Ele gera isomeria óptica.' },
  ],
  'Química|10': [
    { p: 'Eteno + H₂ (com catalisador) forma o quê?', r: 'Etano: reação de adição (hidrogenação).' },
    { p: 'Ácido carboxílico + álcool formam o quê?', r: 'Éster + água (esterificação).' },
    { p: 'Gordura + base forte (NaOH) formam o quê?', r: 'Sabão + glicerol (saponificação).' },
  ],
  'Química|11': [
    { p: 'Em N₂ + 3 H₂ ⇌ 2 NH₃ (gases), aumentar a pressão desloca o equilíbrio para onde?', r: 'Para a direita: o lado com menos mols de gás (2 contra 4).' },
    { p: 'Uma solução tem [H⁺] = 10⁻³ mol/L. Qual o pH?', r: 'pH = 3 (ácida).' },
    { p: 'O bicarbonato de sódio (NaHCO₃) deixa a água ácida, neutra ou básica?', r: 'Básica: vem de base forte (NaOH) e ácido fraco (H₂CO₃).' },
  ],
  'Química|12': [
    { p: 'Na pilha, em qual eletrodo ocorre a oxidação?', r: 'No ânodo (polo negativo).' },
    { p: 'E°(Cu²⁺/Cu) = +0,34 V e E°(Zn²⁺/Zn) = −0,76 V. Qual a ddp da pilha?', r: '0,34 − (−0,76) = 1,10 V.' },
    { p: 'A eletrólise é um processo espontâneo?', r: 'Não: usa energia elétrica para forçar a reação.' },
  ],
  'Química|13': [
    { p: 'Do que é formada a partícula alfa?', r: '2 prótons e 2 nêutrons (núcleo de hélio).' },
    { p: 'Meia-vida de 5 anos: de 80 g, quanto resta depois de 15 anos?', r: '3 meias-vidas: 80 → 40 → 20 → 10 g.' },
    { p: 'Quais gases causam a chuva ácida?', r: 'Óxidos de enxofre (SO₂, SO₃) e de nitrogênio (NOₓ).' },
  ],
  'Física|0': [
    { p: 'Um carro percorre 150 km em 2 h. Qual a velocidade média?', r: '150 ÷ 2 = 75 km/h.' },
    { p: 'Quanto é 72 km/h em m/s?', r: '72 ÷ 3,6 = 20 m/s.' },
    { p: 'Um carro parte do repouso com a = 2 m/s². Velocidade e distância após 5 s?', r: 'v = a·t = 10 m/s; s = a·t²/2 = 25 m.' },
  ],
  'Física|1': [
    { p: 'No gráfico v × t, o que a área sob a curva representa?', r: 'O deslocamento.' },
    { p: 'Um objeto é solto de 20 m de altura (g = 10 m/s²). Quanto tempo leva para cair?', r: 'h = g·t²/2 → 20 = 5·t² → t = 2 s.' },
    { p: 'No lançamento horizontal, a velocidade horizontal muda durante o voo?', r: 'Não: é constante (MU). Só a vertical muda, por causa da gravidade.' },
  ],
  'Física|2': [
    { p: 'Força resultante de 20 N num bloco de 4 kg. Aceleração?', r: 'a = F ÷ m = 5 m/s².' },
    { p: 'Qual o peso de uma pessoa de 60 kg (g = 10 m/s²)?', r: 'P = m·g = 600 N.' },
    { p: 'Por que o passageiro vai para a frente quando o ônibus freia?', r: 'Inércia: o corpo tende a continuar em movimento.' },
  ],
  'Física|3': [
    { p: 'Bloco de 10 kg num piso horizontal, μ = 0,3, g = 10 m/s². Força de atrito cinético?', r: 'Fat = μ·N = 0,3 × 100 = 30 N.' },
    { p: 'Num plano inclinado de 30° sem atrito, que parte do peso puxa o bloco rampa abaixo?', r: 'P·sen 30° = P ÷ 2.' },
    { p: 'Em geral, o atrito estático máximo é maior ou menor que o cinético?', r: 'Maior: é mais difícil tirar do lugar do que manter em movimento.' },
  ],
  'Física|4': [
    { p: 'Uma força de 10 N desloca um objeto 5 m na mesma direção. Trabalho?', r: 'τ = F·d = 50 J.' },
    { p: 'Energia cinética de um corpo de 2 kg a 3 m/s?', r: 'Ec = m·v²/2 = 2 × 9 ÷ 2 = 9 J.' },
    { p: 'Energia potencial de 5 kg a 4 m de altura (g = 10 m/s²)?', r: 'Ep = m·g·h = 200 J.' },
  ],
  'Física|5': [
    { p: 'Um motor realiza 1 200 J em 4 s. Potência?', r: 'P = 1 200 ÷ 4 = 300 W.' },
    { p: 'Um motor recebe 1 000 W e entrega 800 W úteis. Rendimento?', r: '800 ÷ 1 000 = 80%.' },
    { p: 'Uma bola é solta de 5 m, sem atrito (g = 10 m/s²). Velocidade ao chegar ao chão?', r: 'm·g·h = m·v²/2 → v = √(2·10·5) = 10 m/s.' },
  ],
  'Física|6': [
    { p: 'Calor para aquecer 500 g de água de 20 °C a 30 °C (c = 1 cal/g·°C)?', r: 'Q = m·c·ΔT = 500 × 1 × 10 = 5 000 cal.' },
    { p: 'Qual a diferença entre calor e temperatura?', r: 'Temperatura mede a agitação das partículas; calor é a energia que passa do corpo mais quente para o mais frio.' },
    { p: '100 g de água a 60 °C + 100 g de água a 20 °C. Temperatura de equilíbrio?', r: 'Massas iguais: a média, 40 °C.' },
  ],
  'Física|7': [
    { p: 'Calor para vaporizar 10 g de água a 100 °C (L = 540 cal/g)?', r: 'Q = m·L = 5 400 cal.' },
    { p: 'Durante a fusão do gelo, a temperatura muda?', r: 'Não: fica em 0 °C até derreter tudo.' },
    { p: 'Por qual processo o calor do Sol chega à Terra?', r: 'Irradiação: não precisa de meio material.' },
  ],
  'Física|8': [
    { p: 'Uma onda tem λ = 2 m e f = 5 Hz. Velocidade?', r: 'v = λ·f = 10 m/s.' },
    { p: 'O som é onda mecânica ou eletromagnética? E a luz?', r: 'Som: mecânica (precisa de meio). Luz: eletromagnética (anda no vácuo).' },
    { p: 'Que fenômeno explica ouvir alguém atrás de um muro?', r: 'Difração: a onda contorna obstáculos.' },
  ],
  'Física|9': [
    { p: 'O que diferencia um som agudo de um grave?', r: 'A frequência (altura): o agudo tem frequência maior.' },
    { p: 'O que permite distinguir a mesma nota tocada no violão e no piano?', r: 'O timbre.' },
    { p: 'Uma ambulância se aproxima. O som fica mais agudo ou mais grave?', r: 'Mais agudo (efeito Doppler).' },
  ],
  'Física|10': [
    { p: 'Resistor de 10 Ω com corrente de 2 A. Tensão?', r: 'U = R·i = 20 V.' },
    { p: 'Dois resistores de 6 Ω: resistência equivalente em série e em paralelo?', r: 'Série: 12 Ω. Paralelo: 3 Ω.' },
    { p: 'Como se ligam o amperímetro e o voltímetro no circuito?', r: 'Amperímetro em série; voltímetro em paralelo.' },
  ],
  'Física|11': [
    { p: 'Chuveiro de 5 500 W em 220 V. Corrente?', r: 'i = P ÷ U = 25 A.' },
    { p: 'Lâmpada de 100 W ligada por 10 h. Consumo em kWh?', r: '0,1 kW × 10 h = 1 kWh.' },
    { p: 'Na posição "inverno" (mais quente), a resistência do chuveiro é maior ou menor?', r: 'Menor: P = U²/R, então menor R dá mais potência.' },
  ],
  'Física|12': [
    { p: 'Polos magnéticos de mesmo nome se atraem ou se repelem?', r: 'Repelem.' },
    { p: 'O que é preciso para induzir corrente numa espira?', r: 'Variar o fluxo magnético através dela (mexer o ímã, a espira ou mudar o campo).' },
    { p: 'Transformador com 100 espiras no primário (220 V) e 50 no secundário. Tensão de saída?', r: 'U₂ = 220 × 50 ÷ 100 = 110 V.' },
  ],
  'Física|13': [
    { p: 'A luz passa do ar para a água. A velocidade aumenta ou diminui?', r: 'Diminui: a água tem índice de refração maior.' },
    { p: 'Que tipo de lente corrige a miopia?', r: 'Divergente.' },
    { p: 'No espelho plano, a imagem é real ou virtual?', r: 'Virtual, do mesmo tamanho e simétrica.' },
  ],
  'Física|14': [
    { p: 'Pressão da água a 10 m de profundidade (d = 1 000 kg/m³, g = 10 m/s²), sem a atmosfera?', r: 'p = d·g·h = 100 000 Pa (cerca de 1 atm a mais).' },
    { p: 'Um corpo flutua quando a densidade dele é maior ou menor que a do líquido?', r: 'Menor.' },
    { p: 'Prensa hidráulica com áreas de 2 cm² e 100 cm². Força de 10 N no lado pequeno gera quanto no grande?', r: '10 × 100 ÷ 2 = 500 N.' },
  ],
  'Biologia|0': [
    { p: 'Na cadeia capim → gafanhoto → sapo → cobra, quem é o consumidor secundário?', r: 'O sapo.' },
    { p: 'Por que as cadeias raramente passam de 4 ou 5 níveis?', r: 'Cerca de 90% da energia se perde em cada nível (calor, respiração).' },
    { p: 'Quem transforma o N₂ do ar em compostos que as plantas usam?', r: 'Bactérias fixadoras, como o Rhizobium nas raízes de leguminosas.' },
  ],
  'Biologia|1': [
    { p: 'Por que a eutrofização mata peixes?', r: 'Excesso de nutrientes → algas se multiplicam e morrem → bactérias que as decompõem gastam o oxigênio da água.' },
    { p: 'Em que nível trófico o mercúrio se acumula mais?', r: 'No topo da cadeia (magnificação trófica).' },
    { p: 'Para que servem os corredores ecológicos?', r: 'Ligar fragmentos de mata, permitindo deslocamento e troca genética entre populações.' },
  ],
  'Biologia|2': [
    { p: 'Qual a diferença básica entre célula procarionte e eucarionte?', r: 'A procarionte não tem núcleo organizado (carioteca); a eucarionte tem.' },
    { p: 'Qual organela faz a respiração celular?', r: 'A mitocôndria.' },
    { p: 'O que acontece com uma hemácia colocada em água pura?', r: 'Ganha água por osmose e estoura (hemólise).' },
  ],
  'Biologia|3': [
    { p: 'Onde começa a digestão do amido?', r: 'Na boca, pela amilase salivar.' },
    { p: 'Onde ocorrem as trocas gasosas no pulmão?', r: 'Nos alvéolos.' },
    { p: 'Qual circulação leva o sangue do coração aos pulmões e de volta?', r: 'A pequena circulação (pulmonar).' },
  ],
  'Biologia|4': [
    { p: 'Qual a unidade funcional do rim?', r: 'O néfron.' },
    { p: 'Qual hormônio baixa a glicose no sangue e quem produz?', r: 'A insulina, produzida pelo pâncreas.' },
    { p: 'O que acontece na sinapse?', r: 'O neurônio libera neurotransmissores que passam o impulso para a célula seguinte.' },
  ],
  'Biologia|5': [
    { p: 'Cruzamento Aa × Aa (A dominante). Proporção de fenótipos?', r: '3 dominantes : 1 recessivo.' },
    { p: 'Uma pessoa do tipo O pode receber sangue de quais tipos?', r: 'Só do tipo O.' },
    { p: 'Por que o daltonismo é mais comum em homens?', r: 'O gene é recessivo e fica no cromossomo X; o homem tem um só X.' },
  ],
  'Biologia|6': [
    { p: 'Antibiótico funciona contra a gripe?', r: 'Não: gripe é causada por vírus; antibiótico age contra bactérias.' },
    { p: 'Qual a diferença entre soro e vacina?', r: 'Vacina faz o corpo produzir anticorpos (prevenção, duradoura). Soro traz anticorpos prontos (tratamento, passageiro).' },
    { p: 'Como se pega esquistossomose?', r: 'Em contato com água que tem larvas (cercárias) liberadas por caramujos.' },
  ],
  'Biologia|7': [
    { p: 'Qual a diferença central entre Lamarck e Darwin?', r: 'Lamarck: uso e desuso e herança do que foi adquirido. Darwin: variação natural + seleção natural.' },
    { p: 'O que é especiação alopátrica?', r: 'Surgimento de novas espécies depois de um isolamento geográfico.' },
    { p: 'O que é um organismo transgênico?', r: 'Um organismo que recebeu um gene de outra espécie.' },
  ],
}
