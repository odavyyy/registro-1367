// A MASMORRA (v1.9.0): armas, melhorias, inimigos, salas e a conta de cada onda. Só dados e contas puras (testes/masmorra.mjs confere). Quem joga é o masmorra.js.
export const VIDA = 100;
// alc = alcance · arco = metade da abertura do golpe, em radianos · cd = intervalo · emp = empurrão · seq = multiplicador de cada golpe da sequência
// elem = gelo desacelera e congela · fogo queima · agua encharca e empurra · areia cega (o inimigo erra mais) · veneno · so = só aparece no segmento opcional
// tiro = atira em vez de bater ('goiaba' reta · 'volta' bumerangue · 'bomba' estoura · 'guia' persegue · os novos estão em masmorra-arsenal.js) · rar = 0 inicial, 1 comum, 2 rara, 3 lendária · rouba = vida por acerto · gesto = corpo do boneco
export const ARMAS = {
  pente: { nome: 'Pente de Ouro', tipo: 'Espada', rar: 0, info: 'Golpes largos em sequência. O terceiro é o que dói.', dano: 13, alc: 2.15, arco: 1.05, cd: .36, emp: 1.6, seq: [1, 1, 1.9], cor: 0xffd23a, barras: [3, 3, 3], gesto: ['corta', 'corta2', 'marreta'], vari: ['Pente de Dente Novo', 'O terceiro golpe solta uma onda dourada.'] },
  espeto: { nome: 'Espeto do Serjão', tipo: 'Lança', rar: 0, info: 'Rápido, comprido e estreito. Fura mais de um em fila.', dano: 10, alc: 3.1, arco: .36, cd: .27, emp: .9, seq: [1, 1.1], cor: 0xffa040, barras: [2, 5, 4], gesto: ['estoca'], vari: ['Espeto Duplo', 'Cada estocada acerta duas vezes.'] },
  colher: { nome: 'Colher da Fuga', tipo: 'Martelo', rar: 0, info: 'Lenta e pesada. Joga longe e deixa tonto.', dano: 31, alc: 2.3, arco: .95, cd: .78, emp: 4.6, seq: [1], cor: 0xd8a070, barras: [5, 1, 3], tonto: 1, gesto: ['marreta'], vari: ['Colher de Ferro', 'A pancada racha o chão em volta.'] },
  goiaba: { nome: 'Máquina de Goiaba', tipo: 'À distância', rar: 0, tiro: 'goiaba', info: 'Atira goiaba azeda. Oito tiros e recarrega sozinha.', dano: 9, alc: 15, arco: .2, cd: .25, emp: .7, seq: [1], cor: 0xff8fb1, pente: 8, recarga: 1.15, barras: [2, 4, 5], gesto: ['atira'], vari: ['Goiaba Tripla', 'Três goiabas por tiro.'] },
  // daqui para baixo só aparecem como recompensa
  fleguis: { nome: 'Chute Fléguis', tipo: 'Pés', rar: 1, info: 'Cinco chutes voando. O último joga longe.', dano: 7, alc: 1.8, arco: .95, cd: .17, emp: .7, seq: [1, 1, 1, 1, 2.6], cor: 0xffffff, gesto: ['corta', 'corta2'], vari: ['Fléguis Sagradas', 'O quinto chute abre uma roda de luz no chão.'] },
  microfone: { nome: 'Microfone do Rosengo', tipo: 'Som', rar: 1, info: 'Um berro em leque. Alcança longe, empurra e passa por escudo.', dano: 15, alc: 4.3, arco: .6, cd: .52, emp: 2.8, seq: [1, 1, 1.7], cor: 0xff8fb1, fura: 1, gesto: ['atira'], vari: ['Microfone com Retorno', 'O terceiro berro sai para todos os lados.'] },
  cartola: { nome: 'Cartola Bumerangue', tipo: 'À distância', rar: 2, tiro: 'volta', info: 'Vai, atravessa todo mundo e volta batendo de novo.', dano: 19, alc: 8, arco: .3, cd: .74, emp: 1.4, seq: [1], cor: 0xd0202c, gesto: ['corta'], vari: ['Duas Cartolas', 'Joga uma de cada lado.'] },
  caminhao: { nome: 'Caminhanão de Brinquedo', tipo: 'Explosivo', rar: 2, tiro: 'bomba', info: 'Brum brum. Estoura numa área grande.', dano: 36, alc: 9, arco: .3, cd: 1.05, emp: 3.4, seq: [1], cor: 0xffa040, gesto: ['marreta'], vari: ['Comboio', 'Cada estouro solta mais dois pequenos.'] },
  espetao: { nome: 'Espetão Sessenta e Sete', tipo: 'Espadão', rar: 2, info: 'Um giro que pega a sala inteira em volta de você.', dano: 27, alc: 3.05, arco: 1.75, cd: .64, emp: 2.6, seq: [1, 1.25], cor: 0xffd08a, gesto: ['corta', 'corta2'], vari: ['Espetão em Brasa', 'Quem apanha fica queimando.'] },
  cajado: { nome: 'Cajado do Mago', tipo: 'Magia', rar: 3, tiro: 'guia', info: 'Estrelas que perseguem sozinhas quem você mirou.', dano: 18, alc: 14, arco: .3, cd: .44, emp: .8, seq: [1], cor: 0xb08aff, gesto: ['atira'], vari: ['Cajado de Sócio', 'O Macaco assina embaixo: duas estrelas por vez.'] },
  pena: { nome: 'Pena do Passarex', tipo: 'Lâmina', rar: 3, info: 'Corta mais rápido que o assobio. Cada acerto devolve 1 de vida.', dano: 15, alc: 2.5, arco: 1.2, cd: .23, emp: .9, seq: [1, 1, 1.7], cor: 0xff6a5a, rouba: 1, gesto: ['corta', 'corta2', 'corta'], vari: ['Asa do Passarex', 'O terceiro corte solta três penas.'] },
  // v1.14.0: as elementais
  gelida: { nome: 'Espada Glacial', tipo: 'Espada', rar: 1, elem: 'gelo', info: 'Cada corte deixa o inimigo mais lento, até congelar.', dano: 12, alc: 2.3, arco: 1, cd: .38, emp: 1.2, seq: [1, 1, 1.8], cor: 0x9fe8ff, gesto: ['corta', 'corta2', 'marreta'], vari: ['Espada do Zero Absoluto', 'O terceiro corte espalha cacos de gelo.'] },
  flamejante: { nome: 'Espada Flamejante', tipo: 'Espada', rar: 2, elem: 'fogo', info: 'Quem apanha fica queimando por três segundos.', dano: 13, alc: 2.35, arco: 1.1, cd: .36, emp: 1.4, seq: [1, 1, 1.9], cor: 0xff7a2a, gesto: ['corta', 'corta2', 'marreta'], vari: ['Espada de Churrasco', 'O terceiro corte deixa fogo no chão.'] },
  tridente: { nome: 'Tridente Aquático', tipo: 'Lança', rar: 2, elem: 'agua', info: 'Estoca de longe. O terceiro golpe solta uma onda.', dano: 14, alc: 3.2, arco: .5, cd: .36, emp: 1.6, seq: [1, 1, 1.5], cor: 0x4ac8ff, gesto: ['estoca'], vari: ['Tridente de Maré Cheia', 'Todo golpe solta uma onda pequena.'] },
  areia: { nome: 'Lâmina de Areia', tipo: 'Lâmina', rar: 2, elem: 'areia', tiro: 'lamina', info: 'Corta o ar e o corte continua andando.', dano: 17, alc: 7, arco: .5, cd: .42, emp: 1.2, seq: [1, 1.2], cor: 0xe8c87a, gesto: ['corta', 'corta2'], vari: ['Lâmina do Vento Seco', 'Cada golpe solta três cortes.'] },
  cajgelo: { nome: 'Cajado de Gelo', tipo: 'Magia', rar: 2, elem: 'gelo', tiro: 'fragmento', info: 'Três fragmentos congelantes de uma vez.', dano: 9, mult: 3, alc: 11, arco: .4, cd: .5, emp: .6, seq: [1], cor: 0xb8f0ff, gesto: ['atira'], vari: ['Cajado de Picolé', 'Cinco fragmentos, e eles atravessam.'] },
  vulcao: { nome: 'Cajado Vulcânico', tipo: 'Magia', rar: 3, elem: 'fogo', tiro: 'erupcao', info: 'O chão embaixo do inimigo entra em erupção.', dano: 34, alc: 12, arco: .4, cd: .95, emp: 2.4, seq: [1], cor: 0xff5a1a, gesto: ['atira'], vari: ['Cajado do Vulcão Bravo', 'Cada erupção chama mais duas em volta.'] },
  redemoinho: { nome: 'Cajado de Redemoinhos', tipo: 'Magia', rar: 3, elem: 'agua', tiro: 'redemoinho', info: 'Um redemoinho puxa todo mundo para o meio.', dano: 11, mult: 3, alc: 10, arco: .4, cd: 1.15, emp: .2, seq: [1], cor: 0x3a9ae8, gesto: ['atira'], vari: ['Ralo do Fim do Mundo', 'O redemoinho dura o dobro.'] },
  bonegelo: { nome: 'Boné do Vô do Rosengo', tipo: 'À distância', rar: 3, elem: 'gelo', tiro: 'bone', info: 'Voa, estoura em gelo e congela quem está perto.', dano: 29, alc: 9, arco: .3, cd: .9, emp: 1.4, seq: [1], cor: 0x8ad8ff, gesto: ['corta'], vari: ['Dois Bonés do Vô', 'Um de cada lado. Ele tinha outro na gaveta.'] },
  casco: { nome: 'Ferradura em Brasa', tipo: 'Martelo', rar: 2, elem: 'fogo', info: 'Pesada. A pancada abre um anel de fogo.', dano: 30, alc: 2.3, arco: 1, cd: .74, emp: 3.4, seq: [1], cor: 0xff9a3a, tonto: 1, gesto: ['marreta'], vari: ['Quatro Ferraduras', 'O anel de fogo fica duas vezes maior.'] },
  concha: { nome: 'Concha de Bolhas', tipo: 'À distância', rar: 1, elem: 'agua', tiro: 'bolha', info: 'Bolhas lentas que procuram o inimigo e estouram.', dano: 11, alc: 10, arco: .4, cd: .3, emp: .8, seq: [1], cor: 0x8ae8ff, gesto: ['atira'], vari: ['Concha Gigante', 'As bolhas estouram em área.'] },
  // só nos segmentos opcionais
  canhao: { nome: 'Canhão Pirata Portátil', tipo: 'Explosivo', rar: 3, so: 'navio', tiro: 'bala', info: 'Uma bala de canhão de verdade. No ombro.', dano: 46, alc: 13, arco: .3, cd: 1.05, emp: 4, seq: [1], cor: 0xffc06a, gesto: ['atira'], vari: ['Bombordo Inteiro', 'Três balas em leque.'] },
  plasma: { nome: 'Pistola de Plasma', tipo: 'À distância', rar: 3, so: 'lua', tiro: 'plasma', info: 'Tiros rápidos que atravessam e quicam na parede.', dano: 9, alc: 15, arco: .3, cd: .19, emp: .4, seq: [1], cor: 0x8aff9a, gesto: ['atira'], vari: ['Plasma Zuprum', 'Dois feixes ao mesmo tempo.'] },
  esporos: { nome: 'Cajado de Cogumelos', tipo: 'Magia', rar: 3, so: 'cogu', elem: 'veneno', tiro: 'esporo', info: 'Solta nuvens de esporo que ficam no chão.', dano: 12, mult: 2.6, alc: 10, arco: .4, cd: .8, emp: .4, seq: [1], cor: 0xc88aff, gesto: ['atira'], vari: ['Cajado do Mago Verde', 'As nuvens são bem maiores.'] },
};
export const ELEM = { gelo: ['❄', '#9fe8ff'], fogo: ['🔥', '#ff8a3a'], agua: ['💧', '#5ac8ff'], areia: ['🏜', '#e8c87a'], veneno: ['☣', '#9fe35a'] };
export const RARO = ['Inicial', 'Comum', 'Rara', 'Lendária'], CORR = ['#c8bce0', '#9fe3aa', '#6ab8ff', '#ffb83a'];
// o que se compara na carta: dano por golpe (média da sequência), golpes por segundo, alcance e dano por segundo
export const atributos = a => { const m = a.seq.reduce((x, y) => x + y, 0) / a.seq.length, d = a.dano * m * (a.mult || 1), v = 1 / (a.cd + (a.pente ? a.recarga / a.pente : 0)); return { dano: Math.round(d), vel: Math.round(v * 10) / 10, alc: Math.round(a.alc * 10) / 10, dps: Math.round(d * v) }; };
// a raridade abre aos poucos: rara a partir da onda 4, lendária a partir da 9
export const pesoRaro = n => [3, 4, n >= 4 ? Math.min(6, 1.5 + (n - 4) * .45) : 0, n >= 9 ? Math.min(5, .8 + (n - 9) * .4) : 0];
export function sorteiaArma(atual, n, U = Math.random, min = 0, vistas = [], seg = '') { const p = pesoRaro(n); let l = Object.keys(ARMAS).filter(k => k !== atual && (!ARMAS[k].so || ARMAS[k].so === seg) && ARMAS[k].rar >= min && p[ARMAS[k].rar] > 0); const nao = l.filter(k => !vistas.includes(k)); if (nao.length) l = nao; if (!l.length) return null; const q = k => p[ARMAS[k].rar] / l.filter(j => ARMAS[j].rar === ARMAS[k].rar).length; let s = U() * l.reduce((a, k) => a + q(k), 0); for (const k of l) { s -= q(k); if (s <= 0) return k; } return l.at(-1); }
// f(m, R): m = o que a tentativa acumulou. max = quantas vezes pode aparecer · hab = ocupa o lugar da habilidade especial
export const MELHORIAS = [
  { id: 'farofa', nome: 'Farofa na Ponta', info: '+25% de dano.', ico: '💥', max: 5, f: m => { m.dano *= 1.25; } },
  { id: 'cafe', nome: 'Café de Naviraí', info: 'Ataca 18% mais rápido.', ico: '☕', max: 4, f: m => { m.vel *= 1.18; } },
  { id: 'doce', nome: 'Goiaba Doce', info: 'Cura metade da vida e aumenta o máximo em 20.', ico: '🍐', max: 9, f: (m, R) => { m.vida += 20; R.hp = Math.min(m.vida, R.hp + m.vida * .5); } },
  { id: 'azeda', nome: 'Goiaba Azeda', info: 'Seus golpes envenenam por 3 segundos.', ico: '🤢', max: 3, f: m => { m.veneno++; } },
  { id: 'nabuco', nome: 'Olho do Nabuco', info: '+18% de chance de golpe crítico, que dobra o dano.', ico: '👁', max: 3, f: m => { m.crit += .18; } },
  { id: 'espinho', nome: 'Espinhos do Ouriço', info: 'Esquivar por dentro de um inimigo machuca. Squik!', ico: '🦔', max: 3, f: m => { m.espinho++; } },
  { id: 'flegui', nome: 'Uper Fléguis', info: 'Anda 14% mais rápido e a esquiva vai mais longe.', ico: '👟', max: 3, f: m => { m.passo *= 1.14; m.esq *= 1.15; } },
  { id: 'aura', nome: 'Aura Distinta', info: 'Um escudo segura um golpe e volta depois de um tempo.', ico: '✨', max: 3, f: m => { m.aura++; } },
  { id: 'infinito', nome: 'Espetinho Infinito', info: 'Cada inimigo derrotado cura 3 de vida.', ico: '🍢', max: 3, f: m => { m.cura += 3; } },
  { id: 'fofoca', nome: 'Fofoca Expressa', info: 'O golpe passa de boca em boca: atinge mais um por perto.', ico: '💬', max: 2, f: m => { m.fofoca++; } },
  { id: 'bone', nome: 'Boné Virado', info: 'Esquivar na hora certa deixa o mundo devagar.', ico: '🧢', max: 1, f: m => { m.bone = 1; } },
  { id: 'vari', nome: '', info: '', ico: '⭐', max: 1, f: m => { m.vari = 1; } },   // o nome vem da arma
  { id: 'fiufiu', nome: 'Habilidade: Fiu Fiu', info: 'Um assobio deixa todo mundo tonto.', ico: '🎵', max: 1, hab: 'fiufiu', f: m => { m.hab = 'fiufiu'; } },
  { id: 'grito', nome: 'Habilidade: ¡El Rosengo!', info: 'Um grito que machuca e empurra a sala inteira.', ico: '📣', max: 1, hab: 'grito', f: m => { m.hab = 'grito'; } },
  { id: 'orelha', nome: 'Habilidade: Cachorro Orelha', info: 'Ele vem, morde seis vezes e vai embora.', ico: '🐶', max: 1, hab: 'orelha', f: m => { m.hab = 'orelha'; } },
  // v1.14.0: habilidades dos elementos e de chamar ajuda
  { id: 'nevasca', nome: 'Habilidade: Nevasca', info: 'Congela a sala inteira por um instante.', ico: '🌨', max: 1, hab: 'nevasca', f: m => { m.hab = 'nevasca'; } },
  { id: 'erupcao', nome: 'Habilidade: Churrasco do Chão', info: 'Uma erupção embaixo de cada inimigo.', ico: '🌋', max: 1, hab: 'erupcao', f: m => { m.hab = 'erupcao'; } },
  { id: 'mare', nome: 'Habilidade: Maré Alta', info: 'Uma onda redonda empurra e encharca todo mundo.', ico: '🌊', max: 1, hab: 'mare', f: m => { m.hab = 'mare'; } },
  { id: 'areal', nome: 'Habilidade: Areia nos Olhos', info: 'Por oito segundos eles ficam cegos e lentos.', ico: '🏜️', max: 1, hab: 'areal', f: m => { m.hab = 'areal'; } },
  { id: 'turma', nome: 'Habilidade: Turma da Vila', info: 'Dois Acerolitos vêm bater junto com você.', ico: '🎩', max: 1, hab: 'turma', f: m => { m.hab = 'turma'; } },
  { id: 'cardume', nome: 'Habilidade: Cardume Amigo', info: 'Quatro piranhas do bem. Elas prometeram.', ico: '🐟', max: 1, hab: 'cardume', f: m => { m.hab = 'cardume'; } },
  // o seu golpe ganha um elemento, qualquer que seja a arma
  { id: 'tgelo', nome: 'Pedra de Gelo na Arma', info: 'Seus golpes também desaceleram.', ico: '🧊', max: 1, f: m => { m.inf.gelo = 1; } },
  { id: 'tfogo', nome: 'Pimenta na Arma', info: 'Seus golpes também queimam.', ico: '🌶️', max: 1, f: m => { m.inf.fogo = 1; } },
  { id: 'tagua', nome: 'Arma Molhada', info: 'Seus golpes também encharcam.', ico: '💧', max: 1, f: m => { m.inf.agua = 1; } },
  { id: 'tareia', nome: 'Areia na Arma', info: 'Seus golpes também cegam.', ico: '⏳', max: 1, f: m => { m.inf.areia = 1; } },
  // sinergia entre arma e elemento
  { id: 'afin', nome: 'Afinidade Elemental', info: 'Arma com elemento bate 20% mais forte.', ico: '🔮', max: 3, sin: 'elem', f: m => { m.afin += .2; } },
  { id: 'choque', nome: 'Choque Térmico', info: 'Fogo em inimigo gelado, ou gelo em quem queima, estoura.', ico: '💢', max: 1, sin: 'elem', f: m => { m.choque = 1; } },
  { id: 'vapor', nome: 'Panela de Pressão', info: 'Fogo em inimigo molhado solta vapor em volta.', ico: '♨️', max: 1, sin: 'elem', f: m => { m.vapor = 1; } },
  { id: 'lama', nome: 'Lama de Naviraí', info: 'Areia em inimigo molhado prende ele no lugar.', ico: '🟤', max: 1, sin: 'elem', f: m => { m.lama = 1; } },
  { id: 'cabo', nome: 'Cabo Comprido', info: 'Armas de perto alcançam 18% mais longe.', ico: '📏', max: 2, sin: 'perto', f: m => { m.cabo *= 1.18; } },
  { id: 'mirinha', nome: 'Mira de Goiaba', info: 'Seus tiros atravessam o primeiro inimigo.', ico: '🎯', max: 1, sin: 'longe', f: m => { m.furo = 1; } },
  { id: 'peso', nome: 'Braço de Caminhanão', info: 'Armas lentas batem 30% mais forte.', ico: '💪', max: 2, sin: 'pesada', f: m => { m.peso += .3; } },
  { id: 'ritmo', nome: 'Ritmo de Batidão', info: 'Armas rápidas ganham 4% de dano por acerto seguido.', ico: '🥁', max: 1, sin: 'rapida', f: m => { m.ritmo = 1; } },
  { id: 'banha', nome: 'Pele Grossa', info: 'Você leva 12% menos dano.', ico: '🐘', max: 3, f: m => { m.def *= .88; } },
  { id: 'amigo', nome: 'Amizade é Tudo', info: 'Quem você chama fica mais tempo e bate mais forte.', ico: '🤝', max: 1, sin: 'invoca', f: m => { m.amigo = 1; } },
];
// para quem cada sinergia serve (só entra no sorteio quando ajuda a montagem atual)
export const SINERGIA = { elem: (a, m) => !!a.elem || Object.values(m.inf || {}).some(Boolean), perto: a => !a.tiro, longe: a => !!a.tiro && !a.pesado, pesada: a => a.cd >= .7, rapida: a => a.cd <= .4, invoca: (a, m) => ['orelha', 'turma', 'cardume', 'marujada'].includes(m.hab) };
// prêmio de chefe: um de cada, uma vez por tentativa
export const PREMIOS = {
  rata: { id: 'queijo', nome: 'Queijo da RataBrumga', info: 'Cura tudo e aumenta a vida máxima em 35.', ico: '🧀', f: (m, R) => { m.vida += 35; R.hp = m.vida; } },
  sosia: { id: 'coroa', nome: 'Coroa de Abacaxi', info: 'Quando você apanha, folhas cortam quem está perto.', ico: '🍍', f: m => { m.coroa = 1; } },
  passarex: { id: 'folego', nome: 'Fôlego do Passarex', info: 'A habilidade volta na metade do tempo. Se não tiver nenhuma, você ganha o Fiu Fiu.', ico: '🌬️', f: m => { m.folego = .5; if (!m.hab) m.hab = 'fiufiu'; } },
  falso: { id: 'fantasia', nome: 'Fantasia de Passarex', info: 'Uma vez, em vez de cair, você se levanta com metade da vida.', ico: '🎭', f: m => { m.volta = 1; } },
  maligno: { id: 'fundo', nome: 'Cartola sem Fundo', info: 'Um em cada cinco golpes some dentro dela.', ico: '🎩', f: m => { m.some = .2; } },
  naodistinto: { id: 'gravata', nome: 'Gravata Torta', info: '+12% de crítico, e o crítico triplica o dano.', ico: '👔', f: m => { m.crit += .12; m.multCrit = 3; } },
  narradronga: { id: 'narracao', nome: 'Língua da Narradronga', info: 'A cada seis acertos, uma palavra explode em volta de você.', ico: '👅', f: m => { m.palavra = 1; } },
  gelado: { id: 'dentadura', nome: 'Dentadura do Vô', info: 'Inimigo congelado leva 50% a mais de dano.', ico: '🦷', f: m => { m.frio = 1; m.inf.gelo = 1; } },
  foguinho: { id: 'crina', nome: 'Crina de Fogo', info: 'Sua esquiva deixa um rastro de fogo no chão.', ico: '🐴', f: m => { m.crina = 1; } },
  aqua: { id: 'perola', nome: 'Pérola da Aqua-Mulher', info: 'Você se cura devagar, sempre. Correnteza não te leva.', ico: '🫧', f: m => { m.regen = 1; m.ancora = 1; } },
  areiudo: { id: 'ampulheta', nome: 'Ampulheta do Areiudo', info: 'Quando você apanha, o tempo dos inimigos anda devagar.', ico: '⌛', f: m => { m.ampulheta = 1; } },
  corsario: { id: 'papagaio', nome: 'Habilidade: Marujada', info: 'Três marujos esqueletos lutam por você.', ico: '🏴‍☠️', f: m => { m.hab = 'marujada'; m.dano *= 1.1; } },
  zorb: { id: 'antena', nome: 'Habilidade: Sem Gravidade', info: 'Todo mundo flutua, indefeso, por quatro segundos.', ico: '🛸', f: m => { m.hab = 'gravidade'; m.passo *= 1.08; } },
  cogurei: { id: 'cogumelao', nome: 'Habilidade: Cogumelo Gigante', info: 'Você cresce: dano dobrado e nada te derruba por seis segundos.', ico: '🍄', f: m => { m.hab = 'gigante'; m.vida += 20; } },
};
export const HAB = { fiufiu: { nome: 'FIU FIU', cd: 13 }, grito: { nome: '¡EL ROSENGO!', cd: 16 }, orelha: { nome: 'ORELHA', cd: 20 }, nevasca: { nome: 'NEVASCA', cd: 17 }, erupcao: { nome: 'CHURRASCO DO CHÃO', cd: 15 }, mare: { nome: 'MARÉ ALTA', cd: 14 }, areal: { nome: 'AREIA NOS OLHOS', cd: 18 }, turma: { nome: 'TURMA DA VILA', cd: 22 }, cardume: { nome: 'CARDUME', cd: 18 }, marujada: { nome: 'MARUJADA', cd: 22 }, gravidade: { nome: 'SEM GRAVIDADE', cd: 18 }, gigante: { nome: 'COGUMELO GIGANTE', cd: 24 } };
// custo = quanto pesa no orçamento da onda · desde = primeira onda · atq = jeito de atacar · av = aviso antes do golpe (s) · rec = descanso depois
export const INIMIGOS = {
  peruca: { nome: 'PERUCA FUJONA', alt: .8, r: .36, hp: 17, vel: 2.5, dano: 8, pts: 10, custo: 1, desde: 1, atq: 'salto', av: .5, rec: .85, perto: 3.4, cor: '#e8b83a' },
  rato: { nome: 'FILHOTE DE RATA', alt: .62, r: .34, hp: 13, vel: 3.1, dano: 7, pts: 12, custo: 1, desde: 2, atq: 'corrida', av: .45, rec: .8, perto: 5.2, cor: '#a8a0a8' },
  cobrador: { nome: 'COBRADOR DE MASMORRA', alt: 1.45, r: .4, hp: 25, vel: 2, dano: 9, pts: 18, custo: 2, desde: 3, atq: 'moeda', av: .6, rec: 1.2, perto: 8, longe: 4.4, cor: '#a8d86a' },
  ossudo: { nome: 'OSSO TEIMOSO', alt: 1.75, r: .42, hp: 42, vel: 1.6, dano: 15, pts: 26, custo: 3, desde: 4, atq: 'pancada', av: .75, rec: 1.25, perto: 1.9, raio: 1.75, escudo: .35, cor: '#f0ead8' },
  abacaxi: { nome: 'CAPANGA ABACAXI', alt: 1.4, r: .46, hp: 36, vel: 1.55, dano: 17, pts: 28, custo: 3, desde: 6, atq: 'estouro', av: 1.05, rec: 1.5, perto: 2.1, raio: 2.5, cor: '#ffc83a' },
  sombra: { nome: 'SOMBRA DO PASSAREX', alt: 1.9, r: .4, hp: 32, vel: 0, dano: 16, pts: 36, custo: 4, desde: 8, atq: 'some', av: .62, rec: 1.3, perto: 99, raio: 1.8, cor: '#b06aff' },
  olho: { nome: 'ESFORROLILHOSA', alt: .95, r: .34, hp: 15, vel: 3.7, dano: 8, pts: 16, custo: 1, desde: 3, atq: 'rasante', av: .38, rec: .7, perto: 6, voa: .5, cor: '#ff9ac8' },   // rápida
  batata: { nome: 'BATATA AMARGURADA', alt: 1.15, r: .38, hp: 28, vel: 1.7, dano: 13, pts: 22, custo: 2, desde: 5, atq: 'morteiro', av: .55, rec: 1.3, perto: 10, longe: 5, cor: '#d8a85a' },   // de longe, por cima
  ourico: { nome: 'OURIÇO BRABO', alt: 1.05, r: .42, hp: 32, vel: 2, dano: 12, pts: 26, custo: 2, desde: 6, atq: 'ricochete', av: .7, rec: 1.8, perto: 8, cor: '#b88a60' },   // quica nas paredes
  moai: { nome: 'MOAI DE PAPELÃO', alt: 2.1, r: .58, hp: 88, vel: .95, dano: 19, pts: 38, custo: 4, desde: 7, atq: 'pancada', av: 1, rec: 1.5, perto: 2.4, raio: 2.35, firme: 1, cor: '#c89a5a' },   // aguenta
  caminhao: { nome: 'CAMINHANÃO', alt: 1.35, r: .62, hp: 50, vel: 1.4, dano: 20, pts: 36, custo: 4, desde: 8, atq: 'atropela', av: .95, rec: 2.2, perto: 11, firme: 1, cor: '#e8b83a' },   // investe em linha
  funga: { nome: 'FUNGA CHOCADEIRA', alt: 1.6, r: .45, hp: 40, vel: 1.5, dano: 8, pts: 40, custo: 4, desde: 9, atq: 'esporos', av: .8, rec: 3, perto: 12, longe: 6, cor: '#ff9ab0' },   // invoca
  esporo: { nome: 'ESPORO', alt: .6, r: .26, hp: 5, vel: 3.2, dano: 11, pts: 4, custo: 1, desde: 99, atq: 'kamikaze', av: .5, rec: .5, perto: 1.25, raio: 1.5, cor: '#9fe35a' },
  acerolito: { nome: 'ACEROLITO RACHADO', alt: 1.35, r: .42, hp: 34, vel: 2.1, dano: 12, pts: 24, custo: 3, desde: 10, atq: 'salto', av: .5, rec: .9, perto: 4, divide: 'metade', cor: '#c89aff' },   // vira dois
  metade: { nome: 'MEIO ACEROLITO', alt: .8, r: .3, hp: 13, vel: 3, dano: 8, pts: 8, custo: 1, desde: 99, atq: 'salto', av: .42, rec: .7, perto: 3.4, cor: '#c89aff' },
  bicho: { nome: 'BICHO QUE NÃO SABE', alt: 2, r: .42, hp: 44, vel: 1.5, dano: 14, pts: 40, custo: 4, desde: 11, atq: 'duvidas', av: .7, rec: 1.7, perto: 9, longe: 4, cor: '#8aa8ff' },   // enche o chão de dúvida
  latao: { nome: 'DOURADEX DE LATÃO', alt: 1.75, r: .4, hp: 38, vel: 1.7, dano: 9, pts: 46, custo: 4, desde: 12, atq: 'bencao', av: .8, rec: 3.4, perto: 14, longe: 6, cor: '#ffd23a' },   // protege os outros
  // v1.14.0 · bio = de que ambiente é · ef = o que o golpe faz com você (gelo, queima, veneno, preso, lento)
  morcego: { nome: 'MORCEGUINHO CHATO', alt: .75, r: .26, hp: 11, vel: 4.6, dano: 5, pts: 18, custo: 1, desde: 3, atq: 'belisca', av: .3, rec: .35, perto: 3.6, voa: .9, cor: '#a88ac8' },   // vem, belisca e foge
  picole: { nome: 'PICOLÉ ZANGADO', alt: 1.35, r: .38, hp: 26, vel: 1.8, dano: 9, pts: 26, custo: 2, desde: 6, bio: 'gelo', atq: 'geladas', av: .6, rec: 1.3, perto: 9, longe: 4.6, ef: 'lento', cor: '#8ae0ff' },
  boneco: { nome: 'BONECO DE NEVE TORTO', alt: 1.8, r: .52, hp: 58, vel: 1.2, dano: 15, pts: 34, custo: 3, desde: 6, bio: 'gelo', atq: 'nevada', av: .95, rec: 1.6, perto: 5.5, raio: 2.1, ef: 'gelo', cor: '#e8f8ff' },
  brasa: { nome: 'BRASINHA FUJONA', alt: .85, r: .32, hp: 18, vel: 3.3, dano: 9, pts: 20, custo: 1, desde: 6, bio: 'fogo', atq: 'risca', av: .45, rec: .9, perto: 6, ef: 'queima', cor: '#ff8a3a' },
  fogareu: { nome: 'FOGARÉU DE LATA', alt: 1.55, r: .48, hp: 46, vel: 1.4, dano: 13, pts: 34, custo: 3, desde: 6, bio: 'fogo', atq: 'labareda', av: .7, rec: 1.5, perto: 10, longe: 5, ef: 'queima', cor: '#ff5a2a' },
  piranha: { nome: 'PIRANHA DE CORREDOR', alt: .7, r: .32, hp: 16, vel: 3.5, dano: 9, pts: 18, custo: 1, desde: 6, bio: 'agua', atq: 'rasante', av: .4, rec: .7, perto: 6, voa: .45, cor: '#5ac8a8' },
  baiacu: { nome: 'BAIACU BOLHUDO', alt: 1.2, r: .46, hp: 38, vel: 1.4, dano: 11, pts: 30, custo: 2, desde: 6, bio: 'agua', atq: 'bolhas', av: .7, rec: 1.6, perto: 10, longe: 4.5, voa: .35, cor: '#ffd86a' },
  bagre: { nome: 'BAGRE MERGULHADOR', alt: 1.5, r: .46, hp: 44, vel: 0, dano: 14, pts: 38, custo: 3, desde: 6, bio: 'agua', atq: 'mergulha', av: .75, rec: 1.7, perto: 99, raio: 1.9, cor: '#5a8ac8' },
  escorpiao: { nome: 'ESCORPIÃO DE CHINELO', alt: 1, r: .46, hp: 34, vel: 2.4, dano: 10, pts: 30, custo: 2, desde: 6, bio: 'deserto', atq: 'ferroada', av: .5, rec: 1.2, perto: 3.4, raio: 1.4, ef: 'veneno', cor: '#c86a3a' },
  tatu: { nome: 'TATU DE EMBOSCADA', alt: 1.1, r: .48, hp: 46, vel: 0, dano: 16, pts: 36, custo: 3, desde: 6, bio: 'deserto', atq: 'cava', av: .8, rec: 1.8, perto: 99, raio: 1.8, escudo: .5, cor: '#d8a86a' },
  arremessador: { nome: 'OSSO ARREMESSADOR', alt: 1.6, r: .4, hp: 24, vel: 1.7, dano: 10, pts: 22, custo: 2, desde: 6, bio: 'deserto', atq: 'ossos', av: .55, rec: 1.3, perto: 9, longe: 4.5, cor: '#f4e4b8' },
  pirata: { nome: 'PIRATA SEM MAPA', alt: 1.7, r: .42, hp: 42, vel: 2, dano: 13, pts: 32, custo: 3, desde: 1, bio: 'navio', atq: 'pirataria', av: .6, rec: 1.3, perto: 8, raio: 1.7, cor: '#c8503a' },
  marujo: { nome: 'MARUJO DE OSSO', alt: 1.7, r: .42, hp: 36, vel: 1.8, dano: 14, pts: 28, custo: 2, desde: 1, bio: 'navio', atq: 'pancada', av: .7, rec: 1.2, perto: 2, raio: 1.8, escudo: .4, cor: '#e8f0f8' },
  siri: { nome: 'SIRI DO PORÃO', alt: .8, r: .42, hp: 26, vel: 3, dano: 10, pts: 22, custo: 2, desde: 1, bio: 'navio', atq: 'ricochete', av: .55, rec: 1.5, perto: 7, cor: '#ff7a4a' },
  verdinho: { nome: 'VERDINHO DA LUA', alt: 1.3, r: .36, hp: 28, vel: 2.1, dano: 9, pts: 28, custo: 2, desde: 1, bio: 'lua', atq: 'plasmas', av: .5, rec: 1.2, perto: 10, longe: 5, cor: '#8aff9a' },
  pulga: { nome: 'PULGA LUNAR', alt: .8, r: .36, hp: 22, vel: 2.6, dano: 11, pts: 22, custo: 1, desde: 1, bio: 'lua', atq: 'pulga', av: .5, rec: .7, perto: 7, cor: '#c8c8e8' },
  disco: { nome: 'DISCO DE BOLSO', alt: 1, r: .5, hp: 34, vel: 2.4, dano: 13, pts: 34, custo: 3, desde: 1, bio: 'lua', atq: 'raio', av: .8, rec: 1.5, perto: 7, voa: 1.3, cor: '#8ad8ff' },
  cogu: { nome: 'COGUMELO ANDANTE', alt: 1.2, r: .42, hp: 34, vel: 1.9, dano: 12, pts: 26, custo: 2, desde: 1, bio: 'cogu', atq: 'esporada', av: .7, rec: 1.3, perto: 2.6, raio: 2.2, ef: 'veneno', cor: '#e85a6a' },
  champi: { nome: 'CHAMPIGNON ATIRADOR', alt: 1.4, r: .4, hp: 30, vel: 1.5, dano: 9, pts: 28, custo: 2, desde: 1, bio: 'cogu', atq: 'esporao', av: .6, rec: 1.5, perto: 10, longe: 5, ef: 'veneno', cor: '#e8d8b8' },
  // v1.16.0 · o Carambufa Bibilulu mora na Floresta dos Cogumelos: vem sempre na 2ª e na 4ª rodada (montaSegmento). Estourar a bolha não resolve de primeira: ele sopra outra, duas vezes
  bibilulu: { nome: 'CARAMBUFA BIBILULU', elite: 1, bio: 'cogu', alt: 1.5, r: .52, hp: 62, vel: 1.9, dano: 11, pts: 140, custo: 5, desde: 99, atq: 'bibilulu', av: .8, rec: 1.3, perto: 11, longe: 3.6, raio: 2.7, voa: .55, ef: 'empurra', cor: '#8ae8ff' },
  // elites: minichefes no meio das ondas normais, sem barra
  sapo: { nome: 'SAPO DAS ESFERAS', elite: 1, alt: 1.5, r: .55, hp: 95, vel: 1.4, dano: 12, pts: 120, custo: 5, desde: 4, atq: 'kame', av: .75, rec: 1.5, perto: 12, longe: 4.5, cor: '#5ae8ff' },
  cobra: { nome: 'COBRA DE BONÉ', elite: 1, alt: 1.15, r: .5, hp: 80, vel: 3, dano: 11, pts: 120, custo: 5, desde: 6, atq: 'cobra', av: .55, rec: 1.1, perto: 7, ef: 'veneno', cor: '#7ae05a' },
  driade: { nome: 'DRÍADE', elite: 1, alt: 2.1, r: .5, hp: 110, vel: 1.3, dano: 12, pts: 140, custo: 6, desde: 8, atq: 'driade', av: .85, rec: 1.7, perto: 11, longe: 3.5, ef: 'preso', cor: '#8ae06a' },
  mumia: { nome: 'MÚMIA ESQUECIDA', elite: 1, alt: 1.8, r: .5, hp: 70, vel: 1.6, dano: 14, pts: 140, custo: 6, desde: 10, atq: 'mumia', av: .75, rec: 1.3, perto: 5, raio: 2, ef: 'lento', cor: '#e8d8a8' },
  // chefes: um a cada cinco ondas. A ordem muda a cada tentativa (ordemChefes)
  rata: { nome: 'RATABRUMGA', chefe: 1, alt: 1.75, r: .8, hp: 300, vel: 2.3, dano: 15, pts: 250, atq: 'corridona', av: .7, rec: 1.6, perto: 9, cor: '#e86a7a' },
  sosia: { nome: 'O SÓSIA DO JERUALDO', chefe: 1, alt: 2.7, r: .85, hp: 420, vel: 1.5, dano: 18, pts: 350, atq: 'majestade', av: 1, rec: 1.6, perto: 5, raio: 3.4, cor: '#ffc83a' },
  passarex: { nome: 'O PASSAREX DO FUNDO', chefe: 1, alt: 3, r: .75, hp: 540, vel: 0, dano: 20, pts: 500, atq: 'assombro', av: .75, rec: 1.7, perto: 99, raio: 2.3, cor: '#ff6a5a' },
  falso: { nome: 'O FALSO PASSAREX', sub: 'a etiqueta está escrita errado', chefe: 1, alt: 2.6, r: .7, hp: 320, vel: 2, dano: 15, pts: 260, atq: 'fantasia', av: .72, rec: 1.7, perto: 12, raio: 2, cor: '#c8d86a' },
  maligno: { nome: 'ACEROLITO MALIGNO', sub: 'da cartola invertida', chefe: 1, alt: 2.6, r: .85, hp: 420, vel: 1.7, dano: 17, pts: 360, atq: 'cartolada', av: .9, rec: 1.6, perto: 12, raio: 2.9, cor: '#7affb0' },
  naodistinto: { nome: 'HOMEM NÃO DISTINTO', sub: 'ele não sabia', chefe: 1, alt: 3, r: .7, hp: 520, vel: 2.3, dano: 18, pts: 500, atq: 'grosseria', av: .7, rec: 1.7, perto: 12, raio: 1.9, cor: '#b8d86a' },
  narradronga: { nome: 'NARRADRONGA', sub: 'a porta que narra', chefe: 1, alt: 3.3, r: 1.05, hp: 460, vel: .8, dano: 18, pts: 450, atq: 'narra', av: .95, rec: 1.8, perto: 16, raio: 3.2, firme: 1, cor: '#ff8ab0' },
  gelado: { nome: 'VÔ DO ROSENGO GELADO', sub: 'esqueceram ele no congelador', chefe: 1, bio: 'gelo', alt: 2.6, r: .7, hp: 430, vel: 1.8, dano: 15, pts: 380, atq: 'gelado', av: .85, rec: 1.9, perto: 16, raio: 2.3, ef: 'gelo', cor: '#9fe8ff' },
  foguinho: { nome: 'CAVALO FOGUINHO', sub: 'puro-sangue e pavio curto', chefe: 1, bio: 'fogo', alt: 2.7, r: .85, hp: 470, vel: 2.2, dano: 16, pts: 420, atq: 'foguinho', av: .8, rec: 1.7, perto: 14, raio: 2.6, ef: 'queima', cor: '#ff7a2a' },
  aqua: { nome: 'AQUA-MULHER', sub: 'o encanamento é dela', chefe: 1, bio: 'agua', alt: 2.7, r: .7, hp: 440, vel: 2, dano: 15, pts: 420, atq: 'aqua', av: .8, rec: 2, perto: 16, raio: 2.4, cor: '#4ac8ff' },
  areiudo: { nome: 'ESQUELETO AREIUDO', sub: 'tem areia até no osso', chefe: 1, bio: 'deserto', alt: 2.9, r: .75, hp: 470, vel: 1.7, dano: 16, pts: 440, atq: 'areiudo', av: .85, rec: 1.8, perto: 16, raio: 2.5, ef: 'lento', cor: '#e8c87a' },
  corsario: { nome: 'CAPITÃO BARBA DE ESPETO', sub: 'o navio nunca foi do Colombo', chefe: 1, bio: 'navio', alt: 2.7, r: .75, hp: 430, vel: 2, dano: 16, pts: 480, atq: 'corsario', av: .75, rec: 1.7, perto: 14, raio: 2.3, cor: '#e8503a' },
  zorb: { nome: 'IMPERADOR ZUPRUM', sub: 'zuprum carambufa', chefe: 1, bio: 'lua', alt: 2.8, r: .75, hp: 420, vel: 1.6, dano: 15, pts: 480, atq: 'zorb', av: .75, rec: 1.7, perto: 16, raio: 2.4, voa: .3, cor: '#8aff9a' },
  cogurei: { nome: 'REI COGUMELO', sub: 'o chapéu é a cabeça', chefe: 1, bio: 'cogu', alt: 3, r: .95, hp: 500, vel: 1.3, dano: 16, pts: 480, atq: 'cogurei', av: .9, rec: 1.8, perto: 14, raio: 3, ef: 'veneno', cor: '#ff6a7a' },
};
export const ELITES = ['sapo', 'cobra', 'driade', 'mumia'];
export const CHEFES = ['rata', 'sosia', 'passarex', 'falso', 'maligno', 'naodistinto', 'narradronga', 'gelado', 'foguinho', 'aqua', 'areiudo'];
// quem pode aparecer no 1º, 2º e 3º chefe; do 4º em diante, os que faltam e depois todos de novo, embaralhados
const DEGRAUS = [['rata', 'falso'], ['sosia', 'maligno', 'narradronga'], ['passarex', 'naodistinto', 'narradronga']];
export function ordemChefes(U = Math.random, ultima = [], rota = ROTA) {   // ultima = os da tentativa anterior: no mesmo degrau, nunca repete. O dono do ambiente vem na maioria das vezes; os antigos continuam na roda
  const r = []; [...DEGRAUS, DEGRAUS[2], DEGRAUS[2]].forEach((d, i) => { const dono = BIOMAS[rota[i]].chefe; if (dono && dono !== ultima[i] && U() < .68) return r.push(dono); let l = d.filter(c => c !== ultima[i] && !r.includes(c)); if (!l.length) l = CHEFES.filter(c => c !== ultima[i] && !r.includes(c) && !rota.some(b => BIOMAS[b].chefe === c)); r.push(l[U() * l.length | 0]); }); const mistura = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = U() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  r.push(...mistura(CHEFES.filter(c => !r.includes(c)))); for (let k = 0; k < 6; k++) { const m = mistura(CHEFES); if (m[0] === r.at(-1)) m.push(m.shift()); r.push(...m); } return r;
}
// o jeito de cada onda: quem aparece mais
export const TEMAS = [
  { nome: 'ENXAME', p: { peruca: 4, rato: 4, olho: 3 } }, { nome: 'COBRANÇA', p: { cobrador: 4, peruca: 2, ossudo: 1, latao: 1 } }, { nome: 'OSSADA', p: { ossudo: 4, rato: 2, sombra: 1, batata: 1 } }, { nome: 'OLHO GORDO', p: { olho: 5, cobrador: 2, bicho: 1 } },
  { nome: 'SALADA DE FRUTA', p: { abacaxi: 4, batata: 3, peruca: 2, acerolito: 1 } }, { nome: 'ESCURIDÃO', p: { sombra: 4, rato: 3, olho: 1 } }, { nome: 'BOLICHE', p: { ourico: 5, ossudo: 2, moai: 1 } }, { nome: 'TRÂNSITO', p: { caminhao: 5, rato: 3, cobrador: 2 } },
  { nome: 'MURALHA', p: { moai: 5, batata: 3, cobrador: 2, latao: 2 } }, { nome: 'HORTA RUIM', p: { funga: 4, abacaxi: 2, olho: 2 } }, { nome: 'QUE ISSO?', p: { acerolito: 5, peruca: 2, sombra: 1 } }, { nome: 'PROVA SURPRESA', p: { bicho: 5, ossudo: 2, ourico: 2 } }, { nome: 'GUARDA DE HONRA', p: { latao: 4, ossudo: 3, moai: 2, acerolito: 2 } },
  { nome: 'TODO MUNDO', p: { peruca: 1, rato: 1, olho: 1, cobrador: 1, batata: 1, ossudo: 1, ourico: 1, abacaxi: 1, moai: 1, caminhao: 1, sombra: 1, funga: 1, acerolito: 1, bicho: 1, latao: 1 } },
];
const MAXI = { funga: 2, latao: 1, bicho: 2, moai: 3, caminhao: 2, morcego: 3, boneco: 3, fogareu: 2, bagre: 2, tatu: 2, disco: 2 };   // no máximo tantos destes por onda
export const ehChefe = n => n % 5 === 0;
export const temMelhoria = n => n % 2 === 1 || ehChefe(n);   // depois das ondas ímpares e de todo chefe
// quanto a onda n aperta. Vida e dano sobem devagar (v1.10.0): o resto do aperto vem de quem aparece junto. Cresce para sempre; os avisos encurtam, mas nunca abaixo de 60%
export const aperto = n => ({ hp: 1 + .085 * (n - 1) + .0045 * (n - 1) ** 2, dano: 1 + .038 * (n - 1), vel: Math.min(1.4, 1 + .016 * (n - 1)), av: Math.max(.6, 1 - .017 * (n - 1)), juntos: Math.min(8, 3 + Math.floor(n / 2.5)) });
// v1.14.0 · os ambientes. A tentativa começa na pedra e muda de ambiente a cada chefe; os quatro novos vêm embaralhados depois da primeira vez (rotaBiomas)
// cor = [parede, detalhe, junta, luz] · p = inimigos da casa e o peso deles (os antigos entram junto) · chefe = quem manda ali
export const BIOMAS = {
  pedra: { nome: 'A MASMORRA', p: {}, ceu: 0x07060c, fog: 0x0c0a14, nev: .03 },
  gelo: { nome: 'O CONGELADOR ABANDONADO', cor: ['#7aa8c8', '#a8d0e4', '#3a5a7a', 0x9fe0ff], chao: ['#8ac0dc', '#a8dcf0'], ceu: 0x0a1420, fog: 0x18283a, nev: .026, p: { picole: 4, boneco: 3 }, chefe: 'gelado', temas: ['FRIO DE JULHO', 'GELADEIRA ABERTA', 'PICOLÉ DE GENTE'] },
  fogo: { nome: 'A CHURRASQUEIRA SEM FIM', cor: ['#5a2c22', '#7a3a28', '#200c0a', 0xff6a2a], chao: ['#3a1c18', '#54261c'], ceu: 0x140504, fog: 0x2a0c06, nev: .028, p: { brasa: 4, fogareu: 3 }, chefe: 'foguinho', temas: ['CARVÃO ACESO', 'PASSOU DO PONTO', 'FUMAÇA NOS OLHOS'] },
  agua: { nome: 'O ENCANAMENTO DE NAVIRAÍ', cor: ['#2a5a6a', '#3a7a88', '#102a38', 0x5ae0e8], chao: ['#1e4a62', '#2a6078'], ceu: 0x04121c, fog: 0x0a2836, nev: .03, p: { piranha: 4, baiacu: 3, bagre: 2 }, chefe: 'aqua', temas: ['CANO ESTOURADO', 'DIA DE PEIXE', 'MARÉ DE DENTRO'] },
  deserto: { nome: 'O AREIÃO DE BAIXO', cor: ['#a87a44', '#c89a5c', '#6a4420', 0xffc870], chao: ['#c8a060', '#d8b478'], ceu: 0x2a1a0a, fog: 0x5a3c1c, nev: .026, p: { escorpiao: 4, tatu: 2, arremessador: 3 }, chefe: 'areiudo', temas: ['AREIA NO SAPATO', 'SOL DE MEIO-DIA', 'CADÊ A ÁGUA?'] },
  // opcionais: portas laterais, cinco rodadas cada
  navio: { nome: 'O NAVIO DE COLOMBO', porta: 'NAVIO DE COLOMBO', ico: '⛵', opc: 1, cor: ['#6a4426', '#8a5c34', '#2c1a0e', 0xffc070], chao: ['#7a5230', '#8c6238'], ceu: 0x0a1626, fog: 0x122238, nev: .024, p: { pirata: 4, marujo: 4, siri: 3, piranha: 2 }, chefe: 'corsario', arma: 'canhao', temas: ['ABORDAGEM', 'PORÃO CHEIO', 'HOMEM AO MAR', 'MOTIM'] },
  lua: { nome: 'A LUA', porta: 'A LUA', ico: '🌙', opc: 1, cor: ['#8a8a9c', '#a8a8ba', '#4a4a5c', 0xb8c8ff], chao: ['#9a9aac', '#aeaec0'], ceu: 0x020208, fog: 0x0a0a1c, nev: .018, p: { verdinho: 4, pulga: 4, disco: 3, olho: 1 }, chefe: 'zorb', arma: 'plasma', temas: ['UM PEQUENO PASSO', 'SINAL DE FORA', 'CRATERA CHEIA', 'ZUPRUM ZUPRUM'] },
  cogu: { nome: 'A FLORESTA DOS COGUMELOS', porta: 'FLORESTA DOS COGUMELOS', ico: '🍄', opc: 1, cor: ['#3a5a3a', '#5a7a44', '#1a2c1e', 0xc88aff], chao: ['#34502e', '#426238'], ceu: 0x0a0a1c, fog: 0x1a2038, nev: .026, p: { cogu: 4, champi: 3, funga: 1, esporo: 2 }, chefe: 'cogurei', arma: 'esporos', temas: ['CHUVA DE ESPORO', 'NÃO COMA ISSO', 'CHAPÉU VERMELHO', 'RAIZ PROFUNDA'] },
};
export const ROTA = ['pedra', 'gelo', 'fogo', 'agua', 'deserto'], OPCIONAIS = ['navio', 'lua', 'cogu'];
export function rotaBiomas(U = Math.random, primeira = false) { if (primeira) return ROTA.slice(); const l = ROTA.slice(1), r = ['pedra']; while (l.length) r.push(l.splice(U() * l.length | 0, 1)[0]); return r; }
export const biomaDe = (n, rota = ROTA) => { const s = Math.floor((n - 1) / 5); return s < 5 ? rota[s] : rota[(s * 2) % 5]; };   // depois do quinto chefe os ambientes voltam, noutra ordem
export const crescimento = n => 1 + Math.min(.24, Math.floor((n - 1) / 5) * .05);   // as salas crescem um pouco a cada chefe
// quantas elites vêm nesta onda (nunca com chefe). Aparecem cedo de vez em quando e depois podem vir juntas
export function elitesDa(n, U = Math.random) { const da = ELITES.filter(k => INIMIGOS[k].desde <= n), r = []; if (!da.length) return r; const p = [Math.min(.8, .3 + (n - 4) * .035), n >= 12 ? Math.min(.55, .2 + (n - 12) * .03) : 0, n >= 20 ? Math.min(.4, (n - 18) * .04) : 0]; for (const q of p) { if (U() >= q || !da.length) break; r.push(da.splice(U() * da.length | 0, 1)[0]); } return r; }
// com amigos: mais inimigos e mais vida, mas menos do que a conta direta (o grupo também divide a atenção deles)
export const apertoGrupo = (a, k) => k < 2 ? a : { ...a, hp: a.hp * (1 + .55 * (k - 1)), juntos: Math.min(12, a.juntos + Math.round((k - 1) * 1.5)) };
const enche = (tema, orc, pode) => { const fila = [], op = Object.entries(tema).filter(([k]) => pode(k)); return (U) => { while (orc >= 1 && fila.length < 60) { const da = op.filter(([k]) => INIMIGOS[k].custo <= orc && fila.filter(q => q === k).length < (MAXI[k] || 99)); if (!da.length) break; let s = U() * da.reduce((a, [, p]) => a + p, 0), q = da[0][0]; for (const [k, p] of da) { s -= p; if (s <= 0) { q = k; break; } } fila.push(q); orc -= INIMIGOS[q].custo; } return fila; }; };
// segmento opcional: k = 1 a 5; na 5ª vem o chefe só dele
export function montaSegmento(id, k, n, U = Math.random, grupo = 1) {
  const B = BIOMAS[id], chefe = k === 5 ? B.chefe : null, orc = (chefe ? 2 + n * .3 : 5 + n * .9 + k * 1.6) * (1 + .45 * (grupo - 1)), fila = enche({ ...B.p, morcego: 1 }, orc, () => true)(U); if (id === 'cogu' && (k === 2 || k === 4)) fila.splice(Math.min(2, fila.length), 0, 'bibilulu'); else if (!chefe && k > 1 && U() < .35) fila.splice(fila.length >> 1, 0, ...elitesDa(Math.max(4, n), () => U() * .5).slice(0, 1));
  return { n, chefe, tema: chefe ? 'CHEFE' : B.temas[k - 1], fila, bio: id };
}
export function montaOnda(n, U = Math.random, ultimo = '', ordem = CHEFES, rota = ROTA, grupo = 1) {
  const pode = k => INIMIGOS[k].desde && INIMIGOS[k].desde <= n, chefe = ehChefe(n) ? ordem[(n / 5 - 1) % ordem.length] : null;
  const bio = biomaDe(n, rota), B = BIOMAS[bio], temas = TEMAS.filter(t => t.nome !== ultimo && Object.keys(t.p).filter(pode).length >= Math.min(2, n) && pode(Object.keys(t.p)[0])), tema = temas.length ? temas[U() * temas.length | 0] : TEMAS[0];
  // no ambiente novo, a casa entra com os bichos dela e o tema antigo vem junto, mais fraco
  const p = { morcego: .7 }; for (const k in tema.p) p[k] = tema.p[k] * (B.chefe ? .55 : 1); for (const k in B.p) p[k] = B.p[k] * 1.3;
  const orc = (chefe ? Math.max(0, (n - 5) * .7) : 3 + n * 1.35) * (1 + .45 * (grupo - 1)), fila = enche(p, orc, pode)(U);
  if (!chefe) for (const e of elitesDa(n, U)) fila.splice(Math.ceil(fila.length * (.3 + U() * .5)), 0, e);
  if (!chefe && !fila.length) fila.push('peruca', 'peruca'); return { n, chefe, tema: chefe ? 'CHEFE' : B.temas && U() < .6 ? B.temas[U() * B.temas.length | 0] : tema.nome, fila, bio };
}
export function sorteia(R, U = Math.random, q = 3) {   // três cartas diferentes; a variação da arma aparece mais cedo ou mais tarde
  const da = MELHORIAS.filter(x => (R.pego[x.id] || 0) < x.max && !(x.hab && R.m.hab === x.hab) && (!x.sin || SINERGIA[x.sin](ARMAS[R.arma] || ARMAS.pente, R.m))), r = []; const p = x => x.id === 'vari' ? 1.6 : x.hab ? (R.m.hab ? .1 : .32) : x.sin ? 1.5 : /^t(gelo|fogo|agua|areia)$/.test(x.id) ? .45 : x.id === 'doce' ? (R.hp < R.m.vida * .5 ? 3 : 1) : 1;
  while (r.length < q && da.length) { let s = U() * da.reduce((a, x) => a + p(x), 0), i = 0; for (; i < da.length - 1; i++) { s -= p(da[i]); if (s <= 0) break; } const x = da.splice(i, 1)[0]; r.push(x); if (x.hab) for (let k = da.length - 1; k >= 0; k--) if (da[k].hab) da.splice(k, 1); }
  return r;
}
// as salas: w × d (metros), pilares [x, z, raio], blocos [x, z, w, d, altura], tochas [x, z] (quatro). Cada onda sorteia uma, espelha ou não, e troca o entulho
const BASE = [
  { id: 'pilares', nome: 'O SALÃO DOS PILARES', w: 17, d: 17, pilares: [[-4.2, -4.2, .7], [4.2, -4.2, .7], [-4.2, 3.4, .7], [4.2, 3.4, .7]], blocos: [], tochas: [[-7.8, 0], [7.8, 0], [-5.4, -7.8], [5.4, -7.8]], cor: ['#4a4468', '#5a5478', '#2e2a44', 0xffa050] },
  { id: 'poco', nome: 'O POÇO SEM FUNDO', w: 16, d: 18, pilares: [], blocos: [[0, -1, 4, 4, 0]], tochas: [[-7.3, -5], [7.3, -5], [-7.3, 5], [7.3, 5]], cor: ['#345058', '#40626a', '#1c3038', 0x60e0d0], poco: 1 },
  { id: 'adega', nome: 'A ADEGA DO CARECA', w: 19, d: 14, pilares: [], blocos: [[-5.4, -2.6, 1.3, 4.6, 1.5], [5.4, -2.6, 1.3, 4.6, 1.5], [0, 1.6, 3.4, 1.1, 1.1]], tochas: [[-8.8, 3.6], [8.8, 3.6], [-3.2, -6.3], [3.2, -6.3]], cor: ['#5a4030', '#6a4e3a', '#33241a', 0xffb060], barris: 9 },
  { id: 'cripta', nome: 'A CRIPTA DOS PENTES', w: 14, d: 20, pilares: [[-3.4, -6, .5], [3.4, -6, .5], [-3.4, -1.4, .5], [3.4, -1.4, .5], [-3.4, 3.4, .5], [3.4, 3.4, .5]], blocos: [], tochas: [[-6.3, -4], [6.3, -4], [-6.3, 4], [6.3, 4]], cor: ['#4e3a5a', '#60486c', '#2c1e36', 0xc08aff], tumbas: 1 },
  { id: 'cruz', nome: 'A ENCRUZILHADA', w: 18, d: 18, pilares: [], blocos: [[-6.6, -6.6, 4.8, 4.8, 3.4], [6.6, -6.6, 4.8, 4.8, 3.4], [-6.6, 6.6, 4.8, 4.8, 3.4], [6.6, 6.6, 4.8, 4.8, 3.4]], tochas: [[-8.2, 0], [8.2, 0], [-3.4, -8.2], [3.4, -8.2]], cor: ['#58443a', '#6c5448', '#30241e', 0xff8a50] },
  { id: 'trono', nome: 'O TRONO VAZIO', w: 20, d: 20, pilares: [[-7, -5, .8], [7, -5, .8], [-7, 4, .8], [7, 4, .8]], blocos: [], tochas: [[-9.2, -1], [9.2, -1], [-5, -9.2], [5, -9.2]], cor: ['#5a2e3a', '#6e3a48', '#301820', 0xff6a50], chefe: 1 },
  // v1.14.0: plantas novas (já no tamanho novo; tam = 1)
  { id: 'arcos', nome: 'O CORREDOR DOS ARCOS', tam: 1, w: 21, d: 27, pilares: [[-5, -8, .8], [5, -8, .8], [-5, 0, .8], [5, 0, .8], [-5, 8, .8], [5, 8, .8]], blocos: [], tochas: [[-9.8, -7], [9.8, -7], [-9.8, 7], [9.8, 7]], cor: ['#4a5068', '#5c6480', '#282c40', 0xffb060] },
  { id: 'ilhas', nome: 'AS QUATRO ILHAS', tam: 1, w: 27, d: 24, pilares: [[0, -1, 1.5]], blocos: [[-7.5, -5, 3, 2, 1.1], [7.5, 5, 3, 2, 1.1], [-7.5, 5, 2, 3, 1.1], [7.5, -5, 2, 3, 1.1]], tochas: [[-12.8, 0], [12.8, 0], [-6, -11.3], [6, -11.3]], cor: ['#504a40', '#645c50', '#2c2820', 0xffc070] },
  { id: 'ferradura', nome: 'A FERRADURA', tam: 1, w: 25, d: 25, pilares: [[-8, -8, 1], [8, -8, 1]], blocos: [[-5, 1.5, 1.4, 8, 1.6], [5, 1.5, 1.4, 8, 1.6]], tochas: [[-11.8, -3], [11.8, -3], [-7, -11.8], [7, -11.8]], cor: ['#4c3c58', '#60506e', '#2a2032', 0xc890ff] },
  { id: 'coroa', nome: 'O SALÃO DA COROA', tam: 1, w: 30, d: 29, pilares: [[-11, -9, 1], [11, -9, 1], [-11, 8, 1], [11, 8, 1]], blocos: [], tochas: [[-14.2, 0], [14.2, 0], [-7, -13.8], [7, -13.8]], cor: ['#583040', '#6c3e50', '#2e1822', 0xff7a5a], chefe: 1 },
];
// v1.14.0: todas as arenas ficaram maiores. As antigas crescem 35% (o vão entre as colunas cresce junto; a grossura delas, um pouco)
export const amplia = (s, k) => ({ ...s, w: Math.round(s.w * k * 2) / 2, d: Math.round(s.d * k * 2) / 2, pilares: s.pilares.map(([x, z, r]) => [x * k, z * k, r * (1 + (k - 1) * .5)]), blocos: s.blocos.map(([x, z, w, d, h]) => [x * k, z * k, w * k, d * k, h]), tochas: s.tochas.map(([x, z]) => [Math.abs(x) > s.w / 2 - 1 ? Math.sign(x) * (s.w * k / 2 - .7) : x * k, Math.abs(z) > s.d / 2 - 1 ? Math.sign(z) * (s.d * k / 2 - .7) : z * k]), k: (s.k || 1) * k });
export const SALAS = BASE.map(s => amplia(s, s.tam || 1.35));
export const pontosDe = (tipo, n) => Math.round(INIMIGOS[tipo].pts * (1 + .06 * (n - 1)));
export const pontosOnda = (n, limpa) => 40 + n * 12 + (limpa ? 50 : 0);
