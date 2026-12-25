// A MASMORRA (v1.9.0): armas, melhorias, inimigos, salas e a conta de cada onda. Só dados e contas puras (testes/masmorra.mjs confere). Quem joga é o masmorra.js.
export const VIDA = 100;
// alc = alcance · arco = metade da abertura do golpe, em radianos · cd = intervalo · emp = empurrão · seq = multiplicador de cada golpe da sequência
// tiro = atira em vez de bater ('goiaba' reta · 'volta' bumerangue · 'bomba' estoura · 'guia' persegue) · rar = 0 inicial, 1 comum, 2 rara, 3 lendária · rouba = vida por acerto · gesto = corpo do boneco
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
};
export const RARO = ['Inicial', 'Comum', 'Rara', 'Lendária'], CORR = ['#c8bce0', '#9fe3aa', '#6ab8ff', '#ffb83a'];
// o que se compara na carta: dano por golpe (média da sequência), golpes por segundo, alcance e dano por segundo
export const atributos = a => { const m = a.seq.reduce((x, y) => x + y, 0) / a.seq.length, d = a.dano * m, v = 1 / (a.cd + (a.pente ? a.recarga / a.pente : 0)); return { dano: Math.round(d), vel: Math.round(v * 10) / 10, alc: Math.round(a.alc * 10) / 10, dps: Math.round(d * v) }; };
// a raridade abre aos poucos: rara a partir da onda 4, lendária a partir da 9
export const pesoRaro = n => [3, 4, n >= 4 ? Math.min(6, 1.5 + (n - 4) * .45) : 0, n >= 9 ? Math.min(5, .8 + (n - 9) * .4) : 0];
export function sorteiaArma(atual, n, U = Math.random, min = 0, vistas = []) { const p = pesoRaro(n); let l = Object.keys(ARMAS).filter(k => k !== atual && ARMAS[k].rar >= min && p[ARMAS[k].rar] > 0); const nao = l.filter(k => !vistas.includes(k)); if (nao.length) l = nao; if (!l.length) return null; const q = k => p[ARMAS[k].rar] / l.filter(j => ARMAS[j].rar === ARMAS[k].rar).length; let s = U() * l.reduce((a, k) => a + q(k), 0); for (const k of l) { s -= q(k); if (s <= 0) return k; } return l.at(-1); }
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
];
// prêmio de chefe: um de cada, uma vez por tentativa
export const PREMIOS = {
  rata: { id: 'queijo', nome: 'Queijo da RataBrumga', info: 'Cura tudo e aumenta a vida máxima em 35.', ico: '🧀', f: (m, R) => { m.vida += 35; R.hp = m.vida; } },
  sosia: { id: 'coroa', nome: 'Coroa de Abacaxi', info: 'Quando você apanha, folhas cortam quem está perto.', ico: '🍍', f: m => { m.coroa = 1; } },
  passarex: { id: 'folego', nome: 'Fôlego do Passarex', info: 'A habilidade volta na metade do tempo. Se não tiver nenhuma, você ganha o Fiu Fiu.', ico: '🌬️', f: m => { m.folego = .5; if (!m.hab) m.hab = 'fiufiu'; } },
  falso: { id: 'fantasia', nome: 'Fantasia de Passarex', info: 'Uma vez, em vez de cair, você se levanta com metade da vida.', ico: '🎭', f: m => { m.volta = 1; } },
  maligno: { id: 'fundo', nome: 'Cartola sem Fundo', info: 'Um em cada cinco golpes some dentro dela.', ico: '🎩', f: m => { m.some = .2; } },
  naodistinto: { id: 'gravata', nome: 'Gravata Torta', info: '+12% de crítico, e o crítico triplica o dano.', ico: '👔', f: m => { m.crit += .12; m.multCrit = 3; } },
  narradronga: { id: 'narracao', nome: 'Língua da Narradronga', info: 'A cada seis acertos, uma palavra explode em volta de você.', ico: '👅', f: m => { m.palavra = 1; } },
};
export const HAB = { fiufiu: { nome: 'FIU FIU', cd: 13 }, grito: { nome: '¡EL ROSENGO!', cd: 16 }, orelha: { nome: 'ORELHA', cd: 20 } };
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
  // chefes: um a cada cinco ondas. A ordem muda a cada tentativa (ordemChefes)
  rata: { nome: 'RATABRUMGA', chefe: 1, alt: 1.75, r: .8, hp: 300, vel: 2.3, dano: 15, pts: 250, atq: 'corridona', av: .7, rec: 1.6, perto: 9, cor: '#e86a7a' },
  sosia: { nome: 'O SÓSIA DO JERUALDO', chefe: 1, alt: 2.7, r: .85, hp: 420, vel: 1.5, dano: 18, pts: 350, atq: 'majestade', av: 1, rec: 1.6, perto: 5, raio: 3.4, cor: '#ffc83a' },
  passarex: { nome: 'O PASSAREX DO FUNDO', chefe: 1, alt: 3, r: .75, hp: 540, vel: 0, dano: 20, pts: 500, atq: 'assombro', av: .75, rec: 1.7, perto: 99, raio: 2.3, cor: '#ff6a5a' },
  falso: { nome: 'O FALSO PASSAREX', sub: 'a etiqueta está escrita errado', chefe: 1, alt: 2.6, r: .7, hp: 320, vel: 2, dano: 15, pts: 260, atq: 'fantasia', av: .72, rec: 1.7, perto: 12, raio: 2, cor: '#c8d86a' },
  maligno: { nome: 'ACEROLITO MALIGNO', sub: 'da cartola invertida', chefe: 1, alt: 2.6, r: .85, hp: 420, vel: 1.7, dano: 17, pts: 360, atq: 'cartolada', av: .9, rec: 1.6, perto: 12, raio: 2.9, cor: '#7affb0' },
  naodistinto: { nome: 'HOMEM NÃO DISTINTO', sub: 'ele não sabia', chefe: 1, alt: 3, r: .7, hp: 520, vel: 2.3, dano: 18, pts: 500, atq: 'grosseria', av: .7, rec: 1.7, perto: 12, raio: 1.9, cor: '#b8d86a' },
  narradronga: { nome: 'NARRADRONGA', sub: 'a porta que narra', chefe: 1, alt: 3.3, r: 1.05, hp: 460, vel: .8, dano: 18, pts: 450, atq: 'narra', av: .95, rec: 1.8, perto: 16, raio: 3.2, firme: 1, cor: '#ff8ab0' },
};
export const CHEFES = ['rata', 'sosia', 'passarex', 'falso', 'maligno', 'naodistinto', 'narradronga'];
// quem pode aparecer no 1º, 2º e 3º chefe; do 4º em diante, os que faltam e depois todos de novo, embaralhados
const DEGRAUS = [['rata', 'falso'], ['sosia', 'maligno', 'narradronga'], ['passarex', 'naodistinto', 'narradronga']];
export function ordemChefes(U = Math.random, ultima = []) {   // ultima = os da tentativa anterior: no mesmo degrau, nunca repete
  const r = []; DEGRAUS.forEach((d, i) => { const l = d.filter(c => c !== ultima[i] && !r.includes(c)); r.push(l[U() * l.length | 0]); }); const mistura = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = U() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } return l; };
  r.push(...mistura(CHEFES.filter(c => !r.includes(c)))); for (let k = 0; k < 6; k++) { const m = mistura(CHEFES); if (m[0] === r.at(-1)) m.push(m.shift()); r.push(...m); } return r;
}
// o jeito de cada onda: quem aparece mais
export const TEMAS = [
  { nome: 'ENXAME', p: { peruca: 4, rato: 4, olho: 3 } }, { nome: 'COBRANÇA', p: { cobrador: 4, peruca: 2, ossudo: 1, latao: 1 } }, { nome: 'OSSADA', p: { ossudo: 4, rato: 2, sombra: 1, batata: 1 } }, { nome: 'OLHO GORDO', p: { olho: 5, cobrador: 2, bicho: 1 } },
  { nome: 'SALADA DE FRUTA', p: { abacaxi: 4, batata: 3, peruca: 2, acerolito: 1 } }, { nome: 'ESCURIDÃO', p: { sombra: 4, rato: 3, olho: 1 } }, { nome: 'BOLICHE', p: { ourico: 5, ossudo: 2, moai: 1 } }, { nome: 'TRÂNSITO', p: { caminhao: 5, rato: 3, cobrador: 2 } },
  { nome: 'MURALHA', p: { moai: 5, batata: 3, cobrador: 2, latao: 2 } }, { nome: 'HORTA RUIM', p: { funga: 4, abacaxi: 2, olho: 2 } }, { nome: 'QUE ISSO?', p: { acerolito: 5, peruca: 2, sombra: 1 } }, { nome: 'PROVA SURPRESA', p: { bicho: 5, ossudo: 2, ourico: 2 } }, { nome: 'GUARDA DE HONRA', p: { latao: 4, ossudo: 3, moai: 2, acerolito: 2 } },
  { nome: 'TODO MUNDO', p: { peruca: 1, rato: 1, olho: 1, cobrador: 1, batata: 1, ossudo: 1, ourico: 1, abacaxi: 1, moai: 1, caminhao: 1, sombra: 1, funga: 1, acerolito: 1, bicho: 1, latao: 1 } },
];
const MAXI = { funga: 2, latao: 1, bicho: 2, moai: 3, caminhao: 2 };   // no máximo tantos destes por onda
export const ehChefe = n => n % 5 === 0;
export const temMelhoria = n => n % 2 === 1 || ehChefe(n);   // depois das ondas ímpares e de todo chefe
// quanto a onda n aperta. Vida e dano sobem devagar (v1.10.0): o resto do aperto vem de quem aparece junto. Cresce para sempre; os avisos encurtam, mas nunca abaixo de 60%
export const aperto = n => ({ hp: 1 + .085 * (n - 1) + .0045 * (n - 1) ** 2, dano: 1 + .038 * (n - 1), vel: Math.min(1.4, 1 + .016 * (n - 1)), av: Math.max(.6, 1 - .017 * (n - 1)), juntos: Math.min(8, 3 + Math.floor(n / 2.5)) });
export function montaOnda(n, U = Math.random, ultimo = '', ordem = CHEFES) {
  const pode = k => INIMIGOS[k].desde && INIMIGOS[k].desde <= n, chefe = ehChefe(n) ? ordem[(n / 5 - 1) % ordem.length] : null;
  const temas = TEMAS.filter(t => t.nome !== ultimo && Object.keys(t.p).filter(pode).length >= Math.min(2, n) && pode(Object.keys(t.p)[0])), tema = temas.length ? temas[U() * temas.length | 0] : TEMAS[0];
  let orc = chefe ? Math.max(0, (n - 5) * .7) : 3 + n * 1.35; const fila = [], op = Object.entries(tema.p).filter(([k]) => pode(k));
  while (orc >= 1 && fila.length < 40) { const da = op.filter(([k]) => INIMIGOS[k].custo <= orc && fila.filter(q => q === k).length < (MAXI[k] || 99)); if (!da.length) break; let s = U() * da.reduce((a, [, p]) => a + p, 0), q = da[0][0]; for (const [k, p] of da) { s -= p; if (s <= 0) { q = k; break; } } fila.push(q); orc -= INIMIGOS[q].custo; }
  if (!chefe && !fila.length) fila.push('peruca', 'peruca'); return { n, chefe, tema: chefe ? 'CHEFE' : tema.nome, fila };
}
export function sorteia(R, U = Math.random, q = 3) {   // três cartas diferentes; a variação da arma aparece mais cedo ou mais tarde
  const da = MELHORIAS.filter(x => (R.pego[x.id] || 0) < x.max && !(x.hab && R.m.hab === x.hab)), r = []; const p = x => x.id === 'vari' ? 1.6 : x.hab ? (R.m.hab ? .25 : .8) : x.id === 'doce' ? (R.hp < R.m.vida * .5 ? 3 : 1) : 1;
  while (r.length < q && da.length) { let s = U() * da.reduce((a, x) => a + p(x), 0), i = 0; for (; i < da.length - 1; i++) { s -= p(da[i]); if (s <= 0) break; } const x = da.splice(i, 1)[0]; r.push(x); if (x.hab) for (let k = da.length - 1; k >= 0; k--) if (da[k].hab) da.splice(k, 1); }
  return r;
}
// as salas: w × d (metros), pilares [x, z, raio], blocos [x, z, w, d, altura], tochas [x, z] (quatro). Cada onda sorteia uma, espelha ou não, e troca o entulho
export const SALAS = [
  { id: 'pilares', nome: 'O SALÃO DOS PILARES', w: 17, d: 17, pilares: [[-4.2, -4.2, .7], [4.2, -4.2, .7], [-4.2, 3.4, .7], [4.2, 3.4, .7]], blocos: [], tochas: [[-7.8, 0], [7.8, 0], [-5.4, -7.8], [5.4, -7.8]], cor: ['#4a4468', '#5a5478', '#2e2a44', 0xffa050] },
  { id: 'poco', nome: 'O POÇO SEM FUNDO', w: 16, d: 18, pilares: [], blocos: [[0, -1, 4, 4, 0]], tochas: [[-7.3, -5], [7.3, -5], [-7.3, 5], [7.3, 5]], cor: ['#345058', '#40626a', '#1c3038', 0x60e0d0], poco: 1 },
  { id: 'adega', nome: 'A ADEGA DO CARECA', w: 19, d: 14, pilares: [], blocos: [[-5.4, -2.6, 1.3, 4.6, 1.5], [5.4, -2.6, 1.3, 4.6, 1.5], [0, 1.6, 3.4, 1.1, 1.1]], tochas: [[-8.8, 3.6], [8.8, 3.6], [-3.2, -6.3], [3.2, -6.3]], cor: ['#5a4030', '#6a4e3a', '#33241a', 0xffb060], barris: 9 },
  { id: 'cripta', nome: 'A CRIPTA DOS PENTES', w: 14, d: 20, pilares: [[-3.4, -6, .5], [3.4, -6, .5], [-3.4, -1.4, .5], [3.4, -1.4, .5], [-3.4, 3.4, .5], [3.4, 3.4, .5]], blocos: [], tochas: [[-6.3, -4], [6.3, -4], [-6.3, 4], [6.3, 4]], cor: ['#4e3a5a', '#60486c', '#2c1e36', 0xc08aff], tumbas: 1 },
  { id: 'cruz', nome: 'A ENCRUZILHADA', w: 18, d: 18, pilares: [], blocos: [[-6.6, -6.6, 4.8, 4.8, 3.4], [6.6, -6.6, 4.8, 4.8, 3.4], [-6.6, 6.6, 4.8, 4.8, 3.4], [6.6, 6.6, 4.8, 4.8, 3.4]], tochas: [[-8.2, 0], [8.2, 0], [-3.4, -8.2], [3.4, -8.2]], cor: ['#58443a', '#6c5448', '#30241e', 0xff8a50] },
  { id: 'trono', nome: 'O TRONO VAZIO', w: 20, d: 20, pilares: [[-7, -5, .8], [7, -5, .8], [-7, 4, .8], [7, 4, .8]], blocos: [], tochas: [[-9.2, -1], [9.2, -1], [-5, -9.2], [5, -9.2]], cor: ['#5a2e3a', '#6e3a48', '#301820', 0xff6a50], chefe: 1 },
];
export const pontosDe = (tipo, n) => Math.round(INIMIGOS[tipo].pts * (1 + .06 * (n - 1)));
export const pontosOnda = (n, limpa) => 40 + n * 12 + (limpa ? 50 : 0);
