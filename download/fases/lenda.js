// A HISTÓRIA DOS ACEROLITOS SEGUNDO EL ROSENGO (v1.9.0) · a cutscene do primeiro encontro com o El Rosengo, nas colinas.
// Tudo é desenhado aqui, em 160×100, em seis tons de sépia (PAL): cada quadro pinta em tons de cinza (T[0..5]) e a tela troca cinza por sépia.
// Os Acerolitos e a RataBrumga são os desenhos do próprio elenco, reduzidos. O texto da narração é do Davy, palavra por palavra: NÃO corrigir nada.
// v1.15.0: a história não tem voz em nenhum idioma (pedido do Davy): só a legenda com o bip e a música da cutscene. No inglês a legenda é a adaptação dele (`en`), que não passa pelo dicionário.
//   cenaLenda(E) → promessa. Toca uma vez por jogo salvo (S.flags.cenas.lenda), nunca no passeio, e dá pra pular (cena.js).
export const RO = '#ff8fb1';
export const ANTES = [['EL ROSENGO', 'El Rosengo!', RO, { anim: 'pulo' }], ['EL ROSENGO', 'El Rosengo! El Rosengo precisa te explicar uma história. Uma história lendária dos Acerolitos.', RO]];
// [quem, texto, quadros, opções]. quadros: um nome, ou [[nome, a partir de que letra]...] · v = letras por segundo · fica = segundos depois de escrever · dist = [distorção no começo, no fim] · en = a legenda em inglês · enTroca = a partir de que letra cada quadro entra no inglês
export const LENDA = [
  ['NARRAÇÃO', 'Os acerolitos dizem: que isso?\nOs acerolitos dizem: que isso?\nOs acerolitos dizem: que nada!', 'reuniao', { fica: 2.4, en: "The Acerolites say: What the?!\nThe Acerolites say: What the?!\nThe Acerolites say: No way!" }],
  ['NARRAÇÃO', 'Estavam andandando vários acerolitox quando a Ratabrumga os parou e os esferolopol.', [['caminhada', 0], ['rata', 37]], { fica: 2.2, en: "Several Acerolitex were walkadoodling when Ratabrumga stopped them and flabberwhacked them.", enTroca: [0, 38] }],
  ['NARRAÇÃO', 'Que nada!', 'quenada', { fica: 1.7, en: "No way!" }],
  ['NARRAÇÃO', 'Mas destemidos, eles a olhorrufaram e disseram:', 'encarada', { fica: 2, en: "But fearlessly, they stared her down and said:" }],
  ['NARRAÇÃO', 'Xis, olha o caminhanão!', 'caminhanao', { fica: 2, en: "Jeez, look at that Truckn't!" }],
  ['NARRAÇÃO', 'Brum brum brum fez o som, uau!', 'brum', { fica: 2, en: "Vroom vroom vroom went the sound, wow!" }],
  ['NARRAÇÃO', 'Todas as esforrolilhosas da rua os emprogolavam\nPra lá e pra cá, os acerolitos continuaram.', 'rua', { fica: 2.4, en: "All the street's scrufflewuffles were bamboozling them.\nBack and forth, the Acerolites carried on." }],
  ['NARRAÇÃO', 'Que isso!', 'queisso', { fica: 1.6, en: "What the?!" }],
  ['NARRAÇÃO', 'Não pararam até a rata brunga desforrilhar.', 'fuga', { fica: 2.1, en: "They wouldn't stop until Ratabrumga got unfluffled." }],
  ['NARRAÇÃO', 'Uau!', 'uau', { fica: 1.6, en: "Wow!" }],
  ['NARRAÇÃO', 'Todos ficaram impressionados\nAté onde iriam os acerolitosos todos imprognosos', 'multidao', { fica: 2.4, en: "Everyone was astonished.\nHow far would those splendiferously Acerolitetotes go?" }],
  ['NARRAÇÃO', 'Aiaua uaui, que nada!', 'montanha', { fica: 2, en: "Ayawawa, no way!" }],
  ['NARRAÇÃO', 'Eles caminharam estrozoides até o lestese.', 'horizonte', { fica: 2.3, en: "They strode all wonkadoodly towards the Eastest." }],
  ['NARRAÇÃO', 'Sem dúvidas, sem medos, sem segredos\nAndaradando e perrilhando', 'marcha', { fica: 2.3, en: "No doubts, no fears, no secrets,\nWalkadoodling and flibbering." }],
  ['NARRAÇÃO', 'Até que encontraram a zalabosta cheia de bosta\nE disseram: que nada!', 'zalabosta', { fica: 2.6, dist: [0, .06], en: "Until they found the poopadoodle full of poop\nAnd said: No way!" }],
  ['NARRAÇÃO', 'Não se ouvia nenhum pio\nCorriam desfolados até a narradronga', 'narradronga', { fica: 2.3, dist: [.06, .2], en: "Not a single peep could be heard.\nThey ran all scruffernaked towards the Narradronga." }],
  ['NARRAÇÃO', 'Pugenose que isso mi-i-i-i-i-i-i-i-i-i-i-i-i-i-', 'pugenose', { v: 12, fica: .5, dist: [.2, 1.05], en: "Pugenose, what the, me-e-e-e-e-e-e-e-e-e-e-e-e-e—" }],
  ['NARRAÇÃO', 'EY-E! E-E! EY EY Ê!', 'ey', { v: 34, fica: .75, dist: [.3, .12], grito: 1, en: "EY-E! E-E! EY EY EH!" }],
];

const W = 160, H = 100, PAL = [[0, 0, 0], [46, 28, 14], [98, 62, 28], [160, 108, 52], [214, 164, 92], [244, 226, 182]];
const T = PAL.map((_, i) => { const v = Math.round(i * 51); return `rgb(${v},${v},${v})`; });
const PI2 = Math.PI * 2, ingles = () => !!(window.I18N && I18N.lang === 'en');

// os desenhos do elenco viram bonequinhos em tons de cinza, com a borda dura
function criaBonecos(E) {
  const c = {}, tmp = document.createElement('canvas');
  return (nome, alt, clareia = 0) => {
    const k = nome + alt + '|' + clareia; if (c[k]) return c[k]; const ci = E.clubImg(nome); if (!ci.img.complete || !(ci.img.naturalWidth || ci.img.width)) return null;
    const w = Math.max(1, Math.round(alt * ci.aspect)), o = document.createElement('canvas'); o.width = w; o.height = alt; const g = o.getContext('2d', { willReadFrequently: true });
    tmp.width = w * 3; tmp.height = alt * 3; const q = tmp.getContext('2d'); q.clearRect(0, 0, w * 3, alt * 3); q.imageSmoothingQuality = 'high'; q.drawImage(ci.img, 0, 0, w * 3, alt * 3); g.drawImage(tmp, 0, 0, w, alt);
    const d = g.getImageData(0, 0, w, alt), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = Math.min(255, (p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11) * (1 + clareia) + clareia * 40 + 14); p[i] = p[i + 1] = p[i + 2] = l; p[i + 3] = p[i + 3] > 110 ? 255 : 0; } g.putImageData(d, 0, 0); return (c[k] = o);
  };
}

function criaQuadros(E) {
  const pega = criaBonecos(E), EN = ingles(), NAO = EN ? "N'T" : 'NÃO', BRUM = EN ? 'VROOM' : 'BRUM', XIS = EN ? 'JEEZ' : 'X';   // o que está escrito dentro dos desenhos
  const cx = (g, c, x, y, w, h) => { g.fillStyle = T[c]; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const po = (g, c, pts) => { g.fillStyle = T[c]; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); };
  const el = (g, c, x, y, a, b) => { g.fillStyle = T[c]; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fill(); };
  const li = (g, c, w, ...pts) => { g.strokeStyle = T[c]; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  // figura com os pés em (x, y). o: flip, rot, sil (só a silhueta, no tom dado), bravo (sobrancelhas), sx/sy
  const fig = (g, nome, x, y, alt, o = {}) => {
    const s = pega(nome, alt, o.claro || 0); if (!s) return; g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(o.rot || 0); g.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); g.imageSmoothingEnabled = false;
    if (o.sil !== undefined) { const c = document.createElement('canvas'); c.width = s.width; c.height = s.height; const q = c.getContext('2d'); q.drawImage(s, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = T[o.sil]; q.fillRect(0, 0, c.width, c.height); g.drawImage(c, -(s.width >> 1), -s.height + 1); }
    else { g.drawImage(s, -(s.width >> 1), -s.height + 1); if (o.bravo) { const w = s.width, h = s.height, u = Math.max(1.4, h * .045); li(g, 0, u, [-w * .42, -h * .66], [-w * .06, -h * .57]); li(g, 0, u, [w * .42, -h * .7], [w * .06, -h * .57]); } }
    g.restore();
  };
  const ac = (g, x, y, alt, o) => fig(g, 'acerolito', x, y, alt, o), rata = (g, x, y, alt, o = {}) => fig(g, 'ratabrumga', x, y, alt, { claro: .9, ...o });
  const passo = (t, i, v = 3) => Math.round(Math.abs(Math.sin(t * v + i * 1.3)) * 1.6);
  // moldura de quadro antigo: a cena mora numa janela com a borda gasta
  const janela = (g, ceu, chao, y) => { cx(g, ceu, 6, 6, 148, 88); cx(g, chao, 6, y, 148, 94 - y); };
  const gasta = g => { for (let i = 0; i < 90; i++) { const a = i * 7.31, l = i % 4, k = (i * 37) % 100 / 100, r = 1 + (i * 13) % 3; if (l < 2) cx(g, 0, 6 + k * 148, l ? 94 - r + (a % 2) : 6 - (a % 1), 2 + i % 3, r); else cx(g, 0, l === 2 ? 6 : 154 - r, 6 + k * 88, r, 2 + i % 3); } };
  const mato = (g, y, c, n = 34, s = 0) => { for (let i = 0; i < n; i++) { const x = 6 + (i * 47.3 + s) % 148; li(g, c, 1, [x, y + (i * 5) % 6], [x + (i % 3) - 1, y - 3 - i % 4]); } };
  const arvore = (g, x, y, h, c, c2) => { cx(g, c, x - 1, y - h * .5, 3, h * .5); el(g, c2, x, y - h * .7, h * .3, h * .36); el(g, c, x + 2, y - h * .6, h * .2, h * .2); };
  const sol = (g, x, y, r, c = 5, c2 = 4) => { for (let k = 0; k < 14; k++) { const a = k / 14 * PI2; li(g, c2, 1, [x + Math.cos(a) * (r + 3), y + Math.sin(a) * (r + 3)], [x + Math.cos(a) * (r + 6 + k % 2 * 3), y + Math.sin(a) * (r + 6 + k % 2 * 3)]); } el(g, c, x, y, r, r); };
  const nuvem = (g, c, x, y, s) => { el(g, c, x, y, 9 * s, 3 * s); el(g, c, x - 5 * s, y - 2 * s, 4 * s, 3 * s); el(g, c, x + 3 * s, y - 3 * s, 5 * s, 4 * s); };
  const caminhao = (g, x, y, k, abre = 0) => {   // o caminhanão: metade caminhão, metade não
    cx(g, 2, x - 34, y - 34, 46, 28); cx(g, 3, x - 32, y - 32, 42, 24); cx(g, 5, x - 28, y - 27, 34, 13); g.fillStyle = T[1]; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(NAO, x - 11, y - 17);
    po(g, 4, [[x + 13, y - 28], [x + 26, y - 28], [x + 34, y - 16], [x + 34, y - 6], [x + 13, y - 6]]); po(g, 1, [[x + 17, y - 25], [x + 25, y - 25], [x + 30, y - 16], [x + 17, y - 16]]); el(g, 5, x + 23, y - 20 + (k % 2), 2.6, 3); el(g, 0, x + 24, y - 20 + (k % 2), 1, 1.4);
    po(g, 0, [[x + 20, y - 11], [x + 35, y - 12 - abre], [x + 35, y - 7 + abre], [x + 20, y - 8]]); for (let i = 0; i < 4; i++) po(g, 5, [[x + 22 + i * 3.4, y - 11], [x + 24.6 + i * 3.4, y - 11], [x + 23.4 + i * 3.4, y - 8.6 + abre * .4]]);
    for (const dx of [-26, -12, 22]) { const px = x + dx; li(g, 1, 3, [px - 2, y - 7], [px + Math.sin(k * 1.7 + dx) * 4, y - 1]); el(g, 0, px + Math.sin(k * 1.7 + dx) * 4, y, 4, 2); el(g, 2, px, y - 6, 5, 5); el(g, 4, px, y - 6, 2, 2); }   // tem roda e tem perna
    cx(g, 2, x + 12, y - 44, 3, 12);
  };
  const fumaca = (g, x, y, t, c = 3) => { for (let i = 0; i < 5; i++) { const k = (t * .7 + i / 5) % 1; el(g, c, x - k * 20 + Math.sin(i * 3 + t) * 2, y - k * 16, 2 + k * 5, 2 + k * 4); } };
  const narra = (g, x, y, h, t) => {   // a narradronga: uma porta com boca, que narra
    po(g, 2, [[x - h * .36, y], [x - h * .3, y - h * .8], [x, y - h], [x + h * .3, y - h * .8], [x + h * .36, y]]); po(g, 1, [[x - h * .26, y], [x - h * .22, y - h * .74], [x, y - h * .9], [x + h * .22, y - h * .74], [x + h * .26, y]]);
    for (const s of [-1, 1]) { el(g, 5, x + s * h * .11, y - h * .62, h * .07, h * .09); el(g, 0, x + s * h * .11 + Math.sin(t * 2) * h * .02, y - h * .62, h * .03, h * .05); } el(g, 0, x, y - h * .26, h * .15, h * (.13 + Math.abs(Math.sin(t * 5)) * .07)); for (let i = -2; i < 3; i++) po(g, 5, [[x + i * h * .055 - 1.6, y - h * .39], [x + i * h * .055 + 1.6, y - h * .39], [x + i * h * .055, y - h * .32]]);
  };

  return {
    // 1 · a apresentação solene: em degraus, de frente, com estandartes
    reuniao(g, t) { janela(g, 2, 1, 72); for (let k = 0; k < 9; k++) po(g, 3, [[80, 40], [80 + Math.cos(k * .7) * 150, 40 + Math.sin(k * .7) * 150], [80 + Math.cos(k * .7 + .22) * 150, 40 + Math.sin(k * .7 + .22) * 150]]); cx(g, 1, 0, 76, 160, 24); el(g, 4, 80, 34, 23, 23); el(g, 5, 80, 34, 19, 19); cx(g, 1, 38, 74, 84, 20); cx(g, 2, 38, 72, 84, 3); cx(g, 1, 10, 82, 140, 12); cx(g, 2, 10, 80, 140, 3);
      for (const x of [18, 142]) { li(g, 4, 2, [x, 82], [x, 16]); po(g, 4, [[x - 7, 18], [x + 7, 18], [x + 7, 46], [x, 40], [x - 7, 46]]); ac(g, x, 36, 16, { sil: 1 }); } for (const [x, i] of [[34, 0], [126, 1]]) ac(g, x, 92 - passo(t, i, 1), 30, { flip: i }); for (const [x, i] of [[56, 2], [104, 3]]) ac(g, x, 84 - passo(t, i, 1), 34, { flip: i % 2 }); ac(g, 80, 80, 50); cx(g, 0, 0, 94, 160, 6); gasta(g); },
    // 2 · andandando pelo Matagalé
    caminhada(g, t) { janela(g, 3, 2, 70); el(g, 4, 118, 28, 9, 9); for (let i = 0; i < 7; i++) arvore(g, 14 + i * 23, 72 + (i % 2) * 2, 40 + (i * 11) % 18, 1, 2); po(g, 4, [[6, 92], [60, 74], [110, 74], [154, 88], [154, 94], [6, 94]]); mato(g, 74, 1); for (let i = 0; i < 5; i++) ac(g, 26 + i * 26, 88 - passo(t, i, 4) - (i % 2) * 3, 26 + (i % 2) * 4, { flip: 1, rot: Math.sin(t * 4 + i) * .06 }); mato(g, 95, 1, 26, 9); gasta(g); },
    // 3 · a RataBrumga se põe na frente
    rata(g, t) { janela(g, 2, 1, 68); po(g, 3, [[154, 8], [70, 94], [154, 94]]); po(g, 4, [[154, 24], [96, 94], [154, 94]]); for (let i = 0; i < 4; i++) arvore(g, 12 + i * 20, 70, 44, 1, 1); rata(g, 112, 88 - passo(t, 0, 2) * .5, 46, { flip: 1 }); for (let i = 0; i < 3; i++) ac(g, 20 + i * 15, 90 + (i === 1 ? 2 : 0), 24, { flip: 1, rot: -.14 }); li(g, 5, 1.4, [59, 62], [62, 54]); li(g, 5, 1.4, [55, 60], [54, 52]); gasta(g); },
    // que nada: um só, enorme, de frente
    quenada(g, t) { janela(g, 1, 1, 94); el(g, 2, 80, 56, 62, 40); el(g, 3, 80, 56, 46, 34); ac(g, 80, 98, 84 + passo(t, 0, 2)); gasta(g); },
    // 4 · olhorrufando
    encarada(g, t) { janela(g, 3, 1, 78); for (let k = 0; k < 16; k++) { const a = k / 16 * PI2; po(g, 4, [[80, 50], [80 + Math.cos(a) * 130, 50 + Math.sin(a) * 130], [80 + Math.cos(a + .14) * 130, 50 + Math.sin(a + .14) * 130]]); } cx(g, 1, 0, 82, 160, 20); const tr = Math.sin(t * 20) * .6; ac(g, 62 + tr, 94, 46, { flip: 1, bravo: 1 }); ac(g, 26 + tr, 92, 38, { flip: 1, bravo: 1 }); rata(g, 124 - tr, 90, 34, { flip: 1 }); li(g, 5, 1, [82, 60], [92, 62]); li(g, 5, 1, [84, 66], [92, 67]); cx(g, 0, 0, 94, 160, 6); gasta(g); },
    // 5 · xis, o caminhanão
    caminhanao(g, t) { janela(g, 2, 1, 74); nuvem(g, 3, 30, 22, 1); nuvem(g, 3, 126, 18, 1.2); po(g, 3, [[6, 74], [30, 52], [52, 74]]); po(g, 3, [[90, 74], [128, 46], [154, 70], [154, 74]]); cx(g, 3, 6, 78, 148, 16); for (let i = 0; i < 7; i++) cx(g, 5, 12 + i * 22, 85, 11, 2); fumaca(g, 58, 32, t); caminhao(g, 72, 84, Math.floor(t * 4)); ac(g, 134, 92, 30); g.fillStyle = T[5]; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText(XIS, EN ? 131 : 134, 54 + passo(t, 0, 3)); gasta(g); },
    brum(g, t) { janela(g, 1, 1, 94); const k = Math.floor(t * 9), dx = (k % 2) * 2 - 1; for (let i = 0; i < 12; i++) { const y = 12 + i * 7; cx(g, 2 + i % 2, 6 + (i * 53 - t * 160) % 150, y, 26, 1); cx(g, 2, 6 + ((i * 53 - t * 160) % 150 + 150) % 140, y, 14, 1); } g.save(); g.translate(76 + dx, 90 + (k % 3 === 0 ? -1 : 0)); g.scale(1.75, 1.75); caminhao(g, 0, 0, k, 2 + k % 3); g.restore(); g.fillStyle = T[5]; g.textAlign = 'center'; [[BRUM, 28, 20, 11], [BRUM, 118, 17, 13], [BRUM, 130, 40, 9]].forEach(([s, x, y, z], i) => { g.font = `bold ${z}px monospace`; if ((k + i) % 3) g.fillText(s, x, y); }); gasta(g); },
    // 6 · a rua e as esforrolilhosas
    rua(g, t) { janela(g, 1, 2, 62); for (let i = 0; i < 6; i++) { const h = 26 + (i * 17) % 22; cx(g, 2, 8 + i * 25, 62 - h, 21, h); po(g, 3, [[6 + i * 25, 62 - h], [18 + i * 25, 52 - h], [31 + i * 25, 62 - h]]); el(g, i % 2 ? 4 : 1, 18 + i * 25, 62 - h * .55, 3, 4); } cx(g, 3, 6, 62, 148, 3); for (let i = 0; i < 6; i++) po(g, 4, [[14 + i * 26, 68], [26 + i * 26, 68], [22 + i * 26, 92], [6 + i * 26, 92]]);
      for (let i = 0; i < 6; i++) { const x = 16 + i * 26, y = 34 + Math.sin(t * 1.5 + i * 2) * 8 + (i % 2) * 14; el(g, 5, x, y, 6, 4.4); el(g, 1, x + Math.sin(t + i) * 2, y, 2.2, 2.6); for (let k = 0; k < 5; k++) li(g, 4, 1, [x - 4 + k * 2, y + 4], [x - 5 + k * 2.4 + Math.sin(t * 4 + k + i) * 2, y + 12]); }   // olhos com perninhas, ninguém sabe
      for (let i = 0; i < 4; i++) ac(g, 32 + i * 32 + Math.sin(t * 1.2 + i * Math.PI) * 7, 91 - passo(t, i, 5), 27, { flip: Math.cos(t * 1.2 + i * Math.PI) > 0, rot: Math.sin(t * 5 + i) * .08 }); gasta(g); },
    queisso(g, t) { janela(g, 2, 2, 94); el(g, 1, 80, 54, 66, 42); for (const [x, y, h, r] of [[40, 104, 66, .12], [122, 106, 70, -.12], [80, 108, 78, 0]]) ac(g, x, y - passo(t, x, 2), h, { rot: r, flip: x < 60 }); cx(g, 0, 0, 94, 160, 6); gasta(g); },
    // 7 · a rata desforrilhou
    fuga(g, t) { janela(g, 3, 2, 72); sol(g, 28, 28, 8); po(g, 4, [[60, 72], [104, 50], [154, 72]]); po(g, 1, [[6, 94], [6, 86], [154, 80], [154, 94]]); const x = 118 + Math.sin(t * .8) * 6; rata(g, x, 74 - passo(t, 0, 9), 24, { rot: -.1 }); for (let i = 0; i < 4; i++) el(g, 5, x - 24 - i * 7, 74 - i % 2 * 2 - passo(t, i, 6), 4 - i * .7, 3 - i * .5); li(g, 5, 1, [x + 6, 48], [x + 8, 42]); li(g, 5, 1, [x + 12, 50], [x + 17, 45]); for (let i = 0; i < 3; i++) ac(g, 24 + i * 20, 90 - passo(t, i, 4) * 2, 32, { flip: 1, bravo: 1, rot: .1 }); gasta(g); },
    uau(g, t) { janela(g, 1, 1, 94); for (let k = 0; k < 20; k++) { const a = k / 20 * PI2 + t * .1; po(g, k % 2 ? 2 : 3, [[80, 54], [80 + Math.cos(a) * 130, 54 + Math.sin(a) * 130], [80 + Math.cos(a + .2) * 130, 54 + Math.sin(a + .2) * 130]]); } ac(g, 80, 96, 74); el(g, 0, 84, 74, 9, 8 + passo(t, 0, 3)); el(g, 2, 84, 78, 5, 3); cx(g, 0, 0, 94, 160, 6); gasta(g); },
    // 8 · a multidão
    multidao(g, t) { janela(g, 2, 1, 54); el(g, 4, 80, 30, 60, 26); el(g, 5, 80, 28, 38, 18); po(g, 1, [[60, 54], [100, 54], [96, 42], [64, 42]]); ac(g, 72, 44, 22, { flip: 1 }); ac(g, 89, 44, 22); for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const x = 80 + (i - (8 - r) / 2) * (17 + r * 3), y = 68 + r * 10 - passo(t, i * 2 + r * 3, 3); ac(g, x, y, 18 + r * 4, { sil: r < 3 ? undefined : 0, flip: (i + r) % 2 }); } cx(g, 0, 0, 94, 160, 6); gasta(g); },
    // aiaua uaui: um profeta em cima da pedra
    montanha(g, t) { janela(g, 3, 3, 94); for (let i = 0; i < 5; i++) cx(g, 4, 6, 14 + i * 9, 148, 2 + i); po(g, 2, [[6, 94], [34, 60], [60, 78], [92, 70], [130, 52], [154, 74], [154, 94]]); po(g, 1, [[40, 94], [62, 58], [74, 54], [92, 54], [112, 94]]); el(g, 5, 82, 30, 17, 17); ac(g, 82, 55, 34); for (const s of [-1, 1]) li(g, 0, 2.4, [82 + s * 8, 41], [82 + s * 19, 29 + Math.sin(t * 2) * 2]); nuvem(g, 5, 28 + t * 1.5 % 20, 34, .8); nuvem(g, 5, 134 - t % 20, 44, .8); gasta(g); },
    // 9 · rumo ao lestese
    horizonte(g, t) { janela(g, 4, 2, 62); for (let i = 0; i < 4; i++) cx(g, 5, 6, 44 + i * 5, 148, 2); el(g, 5, 116, 60, 21, 21); el(g, 3, 116, 60, 16, 16); cx(g, 2, 6, 62, 148, 32); po(g, 3, [[6, 62], [34, 44], [58, 62]]); po(g, 1, [[134, 62], [134, 46], [137, 40], [140, 46], [140, 62]]); cx(g, 1, 144, 50, 6, 12); po(g, 4, [[108, 62], [122, 62], [92, 94], [30, 94]]); for (let i = 0; i < 6; i++) ac(g, 104 - i * 11, 68 + i * 4.5 - passo(t, i, 3) * .6, 12 + i * 3.4, { sil: 0, flip: 1 }); gasta(g); },
    // andaradando e perrilhando: contra o sol, em fila
    marcha(g, t) { janela(g, 5, 0, 74); el(g, 4, 80, 74, 66, 58); el(g, 3, 80, 74, 50, 44); el(g, 2, 80, 74, 34, 30); cx(g, 0, 0, 74, 160, 26); for (let i = 0; i < 6; i++) ac(g, 22 + i * 24, 78 - passo(t, i, 5) * 1.6, 32, { sil: 0, flip: 1, rot: Math.sin(t * 5 + i * 1.2) * .16 }); for (let i = 0; i < 6; i++) cx(g, 2, 14 + (i * 29 + t * 22) % 136, 84 + i % 3 * 3, 6, 1); gasta(g); },
    // 10 · a zalabosta. Ela está cheia
    zalabosta(g, t) { janela(g, 1, 1, 76); for (let k = 0; k < 11; k++) { const a = -Math.PI + k / 10 * Math.PI; li(g, 3, 1.4, [80 + Math.cos(a) * 46, 58 + Math.sin(a) * 44], [80 + Math.cos(a) * (56 + k % 2 * 8), 58 + Math.sin(a) * (54 + k % 2 * 8)]); } cx(g, 2, 6, 76, 148, 18); cx(g, 3, 44, 74, 72, 6); cx(g, 2, 48, 80, 64, 8);
      for (let i = 0; i < 4; i++) { const w = [21, 16, 11, 6][i], y = 40 - i * 8 + Math.sin(t * 2 + i) * .6; el(g, 2, 80 + Math.sin(t + i) * .8, y, w, 6); el(g, 3, 78 + Math.sin(t + i) * .8, y - 2, w * .7, 3); } po(g, 3, [[78, 12], [84, 11], [86, 4]]); el(g, 4, 80, 45, 25, 6); po(g, 4, [[55, 45], [105, 45], [97, 74], [63, 74]]); po(g, 5, [[60, 48], [70, 48], [71, 72], [66, 72]]); el(g, 1, 80, 58, 7, 5); el(g, 5, 80, 58, 4, 3); el(g, 0, 80 + Math.sin(t) * 2, 58, 1.5, 2.4);
      for (const s of [-1, 1]) li(g, 4, 3, [80 + s * 23, 52], [80 + s * 33, 56], [80 + s * 21, 66]); for (let i = 0; i < 5; i++) { const a = t * 2 + i * 1.7; cx(g, 5, 80 + Math.cos(a) * (24 + i * 4), 24 + Math.sin(a * 1.4) * 14, 1.6, 1.6); } for (const [x, f] of [[24, 1], [42, 1], [120, 0], [138, 0]]) ac(g, x, 91, 24, { flip: f, rot: (f ? 1 : -1) * .1 }); gasta(g); },
    // 11 · desfolados
    narradronga(g, t) { janela(g, 2, 1, 70); for (let i = 0; i < 6; i++) { const x = 14 + i * 20; li(g, 0, 2, [x, 74], [x + 3, 40 + i % 2 * 8]); li(g, 0, 1.4, [x + 2, 54], [x + 10, 42]); li(g, 0, 1.4, [x + 2, 50], [x - 6, 40]); } po(g, 3, [[6, 94], [118, 70], [146, 70], [110, 94]]); narra(g, 128, 74, 62, t); for (let i = 0; i < 5; i++) { ac(g, 16 + i * 21 + Math.sin(t * 9 + i) * 2, 91 - i * 3 - passo(t, i, 11) * 2, 29 - i * 3, { flip: 1, rot: .3 + Math.sin(t * 9 + i) * .12 }); li(g, 5, 1, [2 + i * 21, 78 - i * 3], [8 + i * 21, 77 - i * 3]); } for (let i = 0; i < 9; i++) cx(g, 4, 10 + (i * 41 + t * 30) % 130, 16 + (i * 23 + t * 14) % 60, 2, 1); gasta(g); },
    // 12 · pugenose: a imagem desiste aos poucos
    pugenose(g, t, k) { janela(g, 1, 1, 94); for (let i = 7; i > 0; i--) el(g, i % 2 ? 2 : 3, 80 + Math.sin(t * 1.4 + i) * i * k * 2, 52 + Math.cos(t + i) * i * k, i * 14, i * 9.5); const n = 1 + Math.floor(k * 6); for (let i = 0; i < n; i++) { const a = i * 2.4 + t * k * 2, d = i ? 14 + i * 6 : 0; ac(g, 80 + Math.cos(a) * d, 78 + Math.sin(a) * d * .5, Math.round((i ? 26 : 56) * (1 + k * .5)), { rot: i ? a * k : Math.sin(t * 6) * k * .5, sx: 1 + Math.sin(t * 5 + i) * k * .5, flip: i % 2 }); } if (k > .35) narra(g, 34, 96, 34 + k * 26, t * 2); if (k > .55) rata(g, 124, 40, 26, { rot: Math.PI + Math.sin(t * 3) }); if (k > .75) { g.save(); g.translate(128, 90); g.scale(.7, .7); caminhao(g, 0, 0, Math.floor(t * 9), 3); g.restore(); } gasta(g); },
    ey(g, t) { cx(g, 3, 0, 0, W, H); const s = pega('rosengo', 96, .15); for (let i = 0; i < 16; i++) { const a = i / 16 * PI2 + t * 1.2; po(g, i % 2 ? 2 : 4, [[80, 50], [80 + Math.cos(a) * 130, 50 + Math.sin(a) * 130], [80 + Math.cos(a + .2) * 130, 50 + Math.sin(a + .2) * 130]]); } if (s) { g.imageSmoothingEnabled = false; const z = 2.1 + Math.floor(t * 14) % 3 * .12; g.drawImage(s, 80 - s.width * z * .56, 4, s.width * z, s.height * z); } el(g, 0, 87, 73, 13, 13 + Math.sin(t * 40) * 4); },
  };
}

let CSS = false;
function criaTela() {
  if (!CSS) { CSS = true; const s = document.createElement('style'); s.textContent = `
    #lenda{position:absolute;inset:0;z-index:9;background:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3.4%;opacity:0;transition:opacity .9s linear;pointer-events:none}
    #lenda.on{opacity:1} #lenda canvas{height:56%;aspect-ratio:${W}/${H};max-width:88%;object-fit:contain;image-rendering:pixelated;image-rendering:crisp-edges;transition:opacity .28s steps(4)} #lenda canvas.sai{opacity:0}
    #lenda p{margin:0;width:min(88%,24.5em);height:4.1em;font-family:'VT323',monospace;font-size:clamp(17px,calc(4.7vmin*var(--leg,1)),40px);line-height:1.22;letter-spacing:.05em;color:#f4e2b6;white-space:pre-wrap;text-align:left}
    #lenda.grito p{text-align:center;font-size:clamp(26px,9vmin,76px);height:2.4em;color:#fff;letter-spacing:.08em}`; document.head.appendChild(s); }
  const d = document.createElement('div'); d.id = 'lenda'; d.setAttribute('data-no-tr', ''); d.innerHTML = `<canvas width="${W}" height="${H}"></canvas><p></p>`; document.getElementById('wrap').appendChild(d); return d;
}

export async function cenaLenda(E, alvo) {
  const S = E.state, L = E.L, P = E.player.pos; E.clubImg('acerolito'); E.clubImg('ratabrumga'); E.clubImg('rosengo');
  await E.conversa(ANTES); if (E.L !== L || !S.started) return;
  (S.flags.cenas = S.flags.cenas || {}).lenda = 1; E.salvaFlags && E.salvaFlags();
  if (alvo) { E.player.yaw = Math.atan2(-(alvo.x - P.x), -(alvo.z - P.z)); E.player.pitch = 0; }
  const tela = criaTela(), cv = tela.firstChild, p = tela.lastChild, g = cv.getContext('2d'), Q = criaQuadros(E), base = document.createElement('canvas'), tr = document.createElement('canvas'); base.width = tr.width = W; base.height = tr.height = H;
  const b = base.getContext('2d', { willReadFrequently: true }), m = tr.getContext('2d'), saida = m.createImageData(W, H), px = new Uint32Array(saida.data.buffer), cor = PAL.map(([r, v, a]) => (255 << 24 | a << 16 | v << 8 | r) >>> 0), calma = E.calma();
  let adianta = false; const toca = e => { if (e.type === 'keydown' && !['KeyE', 'Enter', 'Space'].includes(e.code)) return; if (e.repeat || (e.target && e.target.closest && e.target.closest('.cenaPula'))) return; adianta = true; };
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, toca);
  // o cinza vira sépia; a distorção empurra cada linha para um lado (na opção de conforto, quase nada)
  const pinta = (nome, t, k, d) => {
    b.save(); b.fillStyle = '#000'; b.fillRect(0, 0, W, H); if (nome !== 'ey') { b.beginPath(); b.rect(6, 6, 148, 88); b.clip(); } Q[nome](b, t, k); b.restore(); const s = b.getImageData(0, 0, W, H).data, a = d * (.35 + .65 * calma);
    for (let y = 0; y < H; y++) { const dx = a ? Math.round(Math.sin(y * .13 + t * 5) * a * 12 + (Math.sin(y * 1.9 + Math.floor(t * 9)) > 1 - a * .55 ? Math.sin(y * 7 + t * 31) * a * 30 : 0)) : 0, sy = a ? Math.max(0, Math.min(H - 1, Math.round(y + Math.sin(y * .07 + t * 3.1) * a * 9))) : y; for (let x = 0; x < W; x++) { const q = ((sy * W + ((x + dx) % W + W) % W) * 4); px[y * W + x] = cor[Math.min(5, Math.round(s[q] / 51))]; } }
    m.putImageData(saida, 0, 0); g.drawImage(tr, 0, 0);
  };
  try { await E.cena(async c => {
    L.lenda = true; E.falaPara(); E.soMusicaDaCena(true); void tela.offsetWidth; tela.classList.add('on'); await c.espera(1.4);
    for (let i = 0; i < LENDA.length && !c.pulou; i++) {
      const [, pt, quadros, o] = LENDA[i], EN = ingles(), txt = EN ? o.en : pt, lista = Array.isArray(quadros) ? quadros.map((q, k) => [q[0], EN ? o.enTroca[k] : q[1]]) : [[quadros, 0]], v = o.v || 21, d = o.dist || [0, 0]; let t0 = L.t, n = 0, pronto = -1, atual = '', bip = 0;
      p.textContent = ''; adianta = false; tela.classList.toggle('grito', !!o.grito); if (o.grito) { E.noiseHit(.5, .3, 2600, null, 'bandpass'); for (const [f, q] of [[620, 0], [740, .22], [620, .5], [830, .66], [990, .86]]) E.tone(f, .2, .1, 'sawtooth', null, q, 0, f * 1.12); }
      while (!c.pulou) {
        const t = L.t - t0; if (pronto < 0) { n = adianta ? txt.length : Math.min(txt.length, Math.floor(t * v)); adianta = false; if (n >= txt.length) pronto = L.t; if (p.textContent.length !== n) { p.textContent = txt.slice(0, n); if (!o.grito && n - bip > 2 && /\S/.test(txt[n - 1])) { bip = n; E.tone(208 + (i === 16 ? n * 9 : 0), .045, .028, 'square'); } } }
        else if (L.t - pronto > o.fica || (adianta && !o.grito)) break;
        const nome = lista.filter(q => n >= q[1]).at(-1)[0], k = Math.min(1, n / txt.length); if (nome !== atual) { atual = nome; cv.classList.remove('sai'); }
        pinta(nome, Math.floor(t * 12) / 12, k, d[0] + (d[1] - d[0]) * k); if (o.grito) tela.style.transform = `translate(${(Math.random() - .5) * 12 * calma}px,${(Math.random() - .5) * 12 * calma}px)`;
        await c.espera(1 / 30);
      }
      if (i < LENDA.length - 2 && !c.pulou) { cv.classList.add('sai'); await c.espera(.3); }
    }
  }); } finally {   // corte seco: num quadro é a lenda, no outro é a colina
    for (const ev of ['pointerdown', 'keydown']) removeEventListener(ev, toca); tela.remove(); L.lenda = false; if (E.L === L) { E.noiseHit(.12, .3, 500); } E.soMusicaDaCena(false);
  }
}
