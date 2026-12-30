// AS GRAVURAS DOS LIVROS (v1.19.0) · desenhos originais, feitos por código em 360 × 220 e passados por uma prensa: poucas tintas sobre pergaminho, com pontilhado.
// Os personagens são os modelos de verdade do jogo (E.clubImg, drawPassarex, cerolitos-man.js): mudou o modelo, muda a gravura.
//   GRAVURAS.nome = (g, K) => { ... }     K: ajudantes (céu, montanhas, chão, casa, lua, figura...)     pinta(E, 'nome') → Promise<canvas>
import { canvasCerolitosMan } from './cerolitos-man.js';
export const LW = 360, LH = 220;
const TINTAS = [[24, 16, 10], [58, 36, 20], [96, 62, 34], [138, 98, 56], [178, 138, 84], [214, 182, 122], [236, 214, 162], [248, 236, 200], [122, 30, 26], [186, 62, 40], [206, 150, 34], [242, 204, 84], [66, 84, 48], [118, 132, 76], [38, 52, 74], [92, 116, 132], [78, 48, 92], [198, 138, 112], [226, 128, 36], [70, 64, 62], [108, 100, 96], [150, 140, 130], [196, 160, 112], [226, 196, 142]];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function prensa(g) {
  const im = g.getImageData(0, 0, LW, LH), d = im.data;
  for (let y = 0; y < LH; y++) for (let x = 0; x < LW; x++) {
    const i = (y * LW + x) * 4, b = (BAYER[(y & 3) * 4 + (x & 3)] / 16 - .47) * 34, R = d[i] * .93 + 16 + b, G = d[i + 1] * .9 + 13 + b, B = d[i + 2] * .82 + 8 + b; let m = 1e9, q = TINTAS[0];
    for (const t of TINTAS) { const a = R - t[0], e = G - t[1], c = B - t[2], k = a * a * .9 + e * e * 1.2 + c * c * .7; if (k < m) { m = k; q = t; } } d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2];
  }
  g.putImageData(im, 0, 0);
}
function sorte(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const GRAVURAS = {
  nasce(g, K) {
    K.ceu(['#8fa8b0', '#f0d8a0', '#f8e8c0']); K.sol(270, 92, 26, '#f8d868'); K.serra(118, 34, '#a89a78', 3); K.serra(136, 20, '#8a8a5a', 9); K.chao(150, '#7a8a4a', '#5a6a34');
    K.casa(52, 160, 40, '#c8a068', '#8a4a2a'); K.casa(112, 152, 30, '#d8b888', '#6a5a2a'); K.casa(318, 162, 44, '#b89060', '#7a3a2a'); K.cerca(150, 176, 14);
    K.trilha([[210, 220], [196, 190], [214, 168], [262, 150], [286, 132]], 16, '#c8a878'); for (const [x, y, a] of [[84, 190, 34], [120, 196, 36], [330, 194, 33]]) K.fig('acerolito', x, y, a); K.fig('acerolito', 214, 200, 46); K.raios(214, 176, 60, 'rgba(255,240,180,.5)');
  },
  montanhas(g, K) {
    K.ceu(['#2a3448', '#5a6a80', '#98a0a0']); K.nuvens(36, '#3a4458', 8); K.serra(120, 86, '#7a8490', 5, true); K.serra(170, 104, '#5a5a5e', 11, true); g.strokeStyle = '#f8f0c8'; g.lineWidth = 2; K.linha([[78, 20], [70, 48], [82, 52], [68, 88]]); K.linha([[70, 48], [58, 62]]);
    g.fillStyle = '#3a3230'; K.poli([[0, 220], [0, 190], [60, 176], [130, 186], [176, 150], [206, 160], [250, 118], [274, 126], [320, 78], [360, 62], [360, 220]]); K.hachura(0, 90, 360, 220, 6, 'rgba(255,240,210,.10)');
    K.fig('acerolito', 262, 122, 24); g.fillStyle = '#f8d060'; g.beginPath(); g.arc(274, 112, 3, 0, 7); g.fill(); K.brilho(274, 112, 22, 'rgba(250,210,110,.55)'); K.chuva(150, 'rgba(230,236,240,.45)');
  },
  escuro(g, K) {
    g.fillStyle = '#0e0a0c'; g.fillRect(0, 0, LW, LH); const r = K.r; for (let i = 0; i < 16; i++) { const x = 20 + r() * 320, y = 40 + r() * 120, s = 2 + r() * 3; if (Math.abs(x - 180) < 52) continue; g.fillStyle = '#e8dcb0'; g.beginPath(); g.ellipse(x, y, s, s * .7, 0, 0, 7); g.ellipse(x + s * 3.4, y, s, s * .7, 0, 0, 7); g.fill(); g.fillStyle = '#0e0a0c'; g.fillRect(x - 1, y - 1, 2, 2); g.fillRect(x + s * 3.4 - 1, y - 1, 2, 2); }
    K.brilho(180, 150, 96, 'rgba(216,160,80,.55)'); g.fillStyle = '#2a1c14'; g.beginPath(); g.ellipse(180, 206, 130, 18, 0, 0, 7); g.fill(); K.fig('acerolito', 180, 206, 84); g.strokeStyle = 'rgba(248,232,190,.35)'; g.lineWidth = 1; for (const [x, a] of [[96, 58], [262, 66], [306, 48], [58, 44]]) { g.beginPath(); g.ellipse(x, 204 - a / 2, a * .24, a / 2, 0, 0, 7); g.stroke(); }
  },
  portoes(g, K) {
    K.ceu(['#e8c878', '#f8e8b0', '#fff4d0']); K.raios(180, 90, 220, 'rgba(255,250,220,.5)'); K.nuvens(150, '#f8ecc8', 9); K.portao(180, 196, 132, false); g.fillStyle = '#c8a060'; g.fillRect(0, 196, LW, 24); K.hachura(0, 196, LW, 220, 5, 'rgba(90,60,30,.35)');
    K.fig('acerolito', 180, 212, 26); g.fillStyle = 'rgba(60,36,20,.4)'; K.poli([[172, 212], [188, 212], [214, 220], [180, 220]]);
  },
  nomeia(g, K) {
    K.ceu(['#a88040', '#e8c878', '#f8e8b0']); K.portao(180, 178, 150, true); K.raios(180, 86, 240, 'rgba(255,248,200,.55)'); g.fillStyle = '#b88a50'; g.fillRect(0, 178, LW, 42); K.hachura(0, 178, LW, 220, 5, 'rgba(90,60,30,.3)');
    K.fig('homemDistinto', 180, 200, 128); [[40, 214, 40], [84, 210, 38], [122, 216, 42], [240, 216, 42], [280, 210, 38], [324, 214, 40]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate((x < 180 ? 1 : -1) * .22); g.scale(1, .8); K.fig('acerolito', 0, 0, a, { vira: x > 180 }); g.restore(); });
  },
  essencia(g, K) {
    g.fillStyle = '#e8d8a8'; g.fillRect(0, 0, LW, LH); K.hachura(0, 0, LW, LH, 9, 'rgba(120,80,40,.10)'); K.fig('acerolito', 180, 196, 160, { alfa: .5 }); K.brilho(180, 124, 58, 'rgba(240,150,40,.95)'); K.brilho(180, 124, 26, 'rgba(255,250,210,1)');
    g.strokeStyle = '#8a4a1a'; g.lineWidth = 1.4; for (const q of [34, 48, 66]) { g.setLineDash(q === 48 ? [] : [3, 4]); g.beginPath(); g.arc(180, 124, q, 0, 7); g.stroke(); } g.setLineDash([]); for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, u = i % 2 ? 78 : 88; g.beginPath(); g.moveTo(180 + Math.cos(a) * 70, 124 + Math.sin(a) * 70); g.lineTo(180 + Math.cos(a) * u, 124 + Math.sin(a) * u); g.stroke(); }
    for (const [x, y, s] of [[52, 58, 'casa'], [308, 58, 'vela'], [52, 160, 'mao'], [308, 160, 'sopa']]) { g.strokeStyle = '#6a3a18'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, y, 26, 0, 7); g.stroke(); g.fillStyle = '#6a3a18';
      if (s === 'casa') { K.poli([[x - 14, y], [x, y - 14], [x + 14, y]]); g.fillRect(x - 10, y, 20, 13); g.fillStyle = '#f0c040'; g.fillRect(x - 3, y + 4, 6, 9); } else if (s === 'vela') { g.fillRect(x - 4, y - 2, 8, 16); g.fillStyle = '#d87820'; g.beginPath(); g.ellipse(x, y - 9, 4, 7, 0, 0, 7); g.fill(); } else if (s === 'mao') { g.lineWidth = 5; g.beginPath(); g.moveTo(x - 16, y + 6); g.quadraticCurveTo(x, y - 10, x + 16, y + 6); g.stroke(); g.fillStyle = '#d87820'; g.beginPath(); g.arc(x, y + 6, 5, 0, 7); g.fill(); } else { g.beginPath(); g.arc(x, y, 14, 0, Math.PI); g.fill(); g.lineWidth = 1.4; for (const k of [-6, 0, 6]) { g.beginPath(); g.moveTo(x + k, y - 4); g.quadraticCurveTo(x + k + 4, y - 9, x + k, y - 15); g.stroke(); } } }
  },
  transforma(g, K) {
    K.ceu(['#3a2a5a', '#8a6a8a', '#e8c890']); g.fillStyle = '#5a4030'; g.fillRect(0, 188, LW, 32); K.hachura(0, 188, LW, 220, 5, 'rgba(240,210,150,.18)');
    K.fig('acerolito', 62, 200, 62); K.brilho(62, 172, 26, 'rgba(250,190,80,.6)'); K.brilho(180, 140, 88, 'rgba(255,240,190,.95)'); K.raios(180, 140, 110, 'rgba(255,250,220,.7)'); K.sombra('acerolito', 166, 200, 84, '#a86a20', .55); K.sombra('homemDistinto', 186, 202, 126, '#6a3a14', .8);
    K.sombra('homemDistinto', 300, 202, 156, '#1a1018', 1); K.contorno(300, 124, 40, 82); g.strokeStyle = '#f0c850'; g.lineWidth = 1.5; for (const x of [112, 240]) { g.beginPath(); g.moveTo(x - 9, 160); g.lineTo(x + 9, 160); g.lineTo(x + 3, 154); g.moveTo(x + 9, 160); g.lineTo(x + 3, 166); g.stroke(); }
  },
  heroi(g, K) {
    K.ceu(['#141a34', '#2a3458', '#5a5a80']); K.estrelas(70); K.lua(268, 58, 34); K.serra(150, 20, '#1a2236', 4); for (const [x, y, s, t] of [[46, 196, 52, '#3a2a4a'], [128, 204, 44, '#4a2a2a'], [220, 212, 58, '#2a3a4a'], [320, 200, 50, '#4a3a2a']]) K.casa(x, y, s, '#5a4a4a', t, true);
    g.fillStyle = '#1a1018'; K.poli([[96, 168], [128, 138], [160, 168]]); K.img(K.heroi, 128, 144, 92); K.brilho(128, 100, 62, 'rgba(240,200,90,.28)');
  },
  abrigo(g, K) {
    K.ceu(['#2a2a3a', '#6a5a58', '#b8925a']); K.chuva(170, 'rgba(220,226,230,.4)'); K.portao(250, 196, 150, false, .7); g.fillStyle = '#4a3628'; g.fillRect(0, 196, LW, 24); K.brilho(196, 130, 110, 'rgba(250,214,130,.65)'); K.fig('homemDistinto', 200, 206, 158); [[116, 210, 50], [146, 214, 44], [250, 214, 46], [282, 210, 52], [90, 212, 38]].forEach(([x, y, a]) => K.fig('acerolito', x, y, a, { vira: x > 200 }));
  },
  todos(g, K) {
    g.fillStyle = '#ecdcae'; g.fillRect(0, 0, LW, LH); K.brilho(180, 110, 170, 'rgba(250,220,130,.8)'); for (let l = 0; l < 3; l++) for (let i = 0; i < 7 + l; i++) { const n = 7 + l, x = 180 + (i - (n - 1) / 2) * (46 - l * 2), y = 96 + l * 52; if (l === 1 && i === 4) { g.setLineDash([4, 3]); g.strokeStyle = '#8a3a1a'; g.lineWidth = 1.8; g.beginPath(); g.ellipse(x, y - 20, 14, 21, 0, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#8a3a1a'; g.font = '20px serif'; g.textAlign = 'center'; g.fillText('?', x, y - 13); continue; } K.fig('acerolito', x, y, 42, { vira: (i + l) % 2 }); }
  },
  prancha(g, K) {
    g.fillStyle = '#ecdcae'; g.fillRect(0, 0, LW, LH); K.hachura(0, 0, LW, LH, 11, 'rgba(120,80,40,.09)'); g.strokeStyle = '#6a4420'; g.lineWidth = 1; g.strokeRect(10, 8, LW - 20, LH - 16); g.fillStyle = '#8a6a3a'; g.fillRect(118, 196, 124, 5); K.passaro(180, 196, 178);
    g.fillStyle = '#4a2a14'; g.font = 'italic 12px serif'; g.textAlign = 'left'; const nota = (x, y, t, a, b) => { g.fillText(t, x, y); g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); }; const T = K.t;
    nota(22, 44, T('rosto de homem', 'face of a man'), [106, 41], [152, 46]); nota(22, 120, T('penas pardas', 'dun feathers'), [92, 117], [134, 118]); nota(262, 34, T('não pisca', 'never blinks'), [258, 31], [198, 42]); nota(262, 112, T('peito de canário', 'a canary’s breast'), [258, 109], [212, 116]); nota(262, 184, T('não deixa rastro', 'leaves no tracks'), [258, 181], [204, 188]);
  },
  tamanhos(g, K) {
    K.ceu(['#8a8a78', '#c8b888', '#e8d8a8']); K.serra(140, 24, '#9a9270', 6); g.fillStyle = '#7a6a44'; g.fillRect(0, 190, LW, 30); K.hachura(0, 190, LW, 220, 5, 'rgba(60,40,20,.3)'); K.passaro(264, 236, 230, .92); g.fillStyle = '#7a6a44'; g.fillRect(170, 196, 190, 24); K.passaro(124, 198, 78); K.fig('acerolito', 82, 200, 42); g.fillStyle = '#5a3a22'; g.fillRect(16, 176, 34, 24); g.fillStyle = '#8a5a32'; g.fillRect(12, 172, 42, 5); K.passaro(33, 172, 17); g.strokeStyle = '#4a2a14'; g.lineWidth = 1; for (const [x, a, b] of [[56, 155, 172], [152, 120, 198], [346, 12, 212]]) { g.beginPath(); g.moveTo(x - 4, a); g.lineTo(x + 4, a); g.moveTo(x, a); g.lineTo(x, b); g.moveTo(x - 4, b); g.lineTo(x + 4, b); g.stroke(); }
  },
  mar(g, K) {
    K.ceu(['#c89a58', '#e8c888', '#f4e4b0']); K.sol(80, 74, 20, '#f8e098'); g.fillStyle = '#4a6a78'; g.fillRect(0, 142, LW, 78); for (let y = 148; y < 220; y += 8) { g.strokeStyle = y % 16 ? 'rgba(236,220,170,.5)' : 'rgba(20,30,40,.4)'; g.lineWidth = 1.4; g.beginPath(); for (let x = -10; x < 370; x += 20) { g.moveTo(x + (y % 16), y); g.quadraticCurveTo(x + 5 + (y % 16), y - 5, x + 10 + (y % 16), y); } g.stroke(); }
    g.fillStyle = '#4a2a18'; K.poli([[96, 150], [214, 150], [200, 178], [112, 178]]); g.fillRect(150, 56, 4, 96); g.fillRect(118, 74, 3, 76); g.fillRect(188, 78, 3, 72); g.fillStyle = '#ecdcae'; K.poli([[130, 66], [178, 66], [184, 104], [126, 104]]); K.poli([[106, 82], [134, 82], [138, 116], [102, 116]]); K.poli([[176, 86], [204, 86], [208, 118], [172, 118]]); g.fillStyle = '#c03828'; g.beginPath(); g.arc(154, 85, 8, 0, 7); g.fill(); g.strokeStyle = '#ecdcae'; g.lineWidth = 1; g.beginPath(); g.moveTo(98, 158); g.lineTo(212, 158); g.stroke();
    K.passaro(292, 96, 52); g.strokeStyle = '#6a4420'; g.lineWidth = 1; for (const q of [10, 17, 24]) { g.beginPath(); g.arc(270, 58, q, 2.5, 3.8); g.stroke(); }
  },
  galho(g, K) {
    K.ceu(['#4a5058', '#8a8a80', '#c8bc98']); K.lua(92, 60, 26, true); g.strokeStyle = '#1e1410'; g.lineCap = 'round'; const ramo = (x, y, a, l, w) => { if (l < 9) return; const u = x + Math.cos(a) * l, v = y + Math.sin(a) * l; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(u, v); g.stroke(); ramo(u, v, a - .3 - K.r() * .3, l * .7, w * .66); ramo(u, v, a + .25 + K.r() * .3, l * .66, w * .6); }; ramo(330, 226, -1.9, 66, 13); g.lineWidth = 7; g.beginPath(); g.moveTo(300, 150); g.quadraticCurveTo(230, 134, 128, 142); g.stroke(); g.lineWidth = 1.2; g.strokeStyle = '#ecdcae'; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(176 + k * 5, 137); g.lineTo(173 + k * 5, 131); g.stroke(); }
    g.save(); g.translate(184, 184); g.rotate(.5); g.fillStyle = '#5a4030'; g.beginPath(); g.ellipse(0, 0, 5, 17, 0, 0, 7); g.fill(); g.strokeStyle = '#ecdcae'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, -16); g.lineTo(0, 20); g.stroke(); g.restore();
  },
  janela(g, K) {
    g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, LW, LH); K.hachura(0, 0, LW, LH, 7, 'rgba(230,200,140,.09)'); g.fillStyle = '#1a2030'; g.fillRect(112, 24, 136, 134); g.save(); g.beginPath(); g.rect(112, 24, 136, 134); g.clip(); K.lua(224, 48, 13); K.passaro(180, 214, 176, 1); g.fillStyle = 'rgba(14,16,28,.62)'; g.fillRect(112, 24, 136, 134); g.fillStyle = '#f8ecc0'; g.fillRect(K.olho[0] - 1, K.olho[2], 3, 3); g.fillRect(K.olho[1] - 1, K.olho[2], 3, 3); g.restore();
    g.strokeStyle = '#7a5430'; g.lineWidth = 8; g.strokeRect(112, 24, 136, 134); g.lineWidth = 4; g.beginPath(); g.moveTo(180, 24); g.lineTo(180, 158); g.moveTo(112, 92); g.lineTo(248, 92); g.stroke(); g.fillStyle = '#5a3a20'; g.fillRect(0, 186, LW, 34); g.fillStyle = '#ecdcae'; K.poli([[64, 194], [120, 188], [132, 206], [74, 214]]); g.strokeStyle = '#1c120a'; g.lineWidth = 2; g.beginPath(); g.moveTo(116, 202); g.lineTo(148, 176); g.stroke(); g.fillStyle = '#e8d8b0'; g.fillRect(290, 164, 9, 24); g.fillStyle = '#e88a28'; g.beginPath(); g.ellipse(294, 156, 4, 8, 0, 0, 7); g.fill(); K.brilho(294, 156, 46, 'rgba(240,180,80,.45)');
  },
  linhagem(g, K) {
    g.fillStyle = '#e4d29c'; g.fillRect(0, 0, LW, LH); K.hachura(0, 0, LW, LH, 10, 'rgba(120,80,40,.10)'); g.fillStyle = '#7a5430'; g.fillRect(16, 178, 328, 6); for (let i = 0; i < 7; i++) { const x = 42 + i * 46, a = 40 + i * 5; g.fillStyle = 'rgba(80,50,24,.18)'; g.beginPath(); g.ellipse(x, 176, 18, 4, 0, 0, 7); g.fill(); K.fig('acerolito', x, 178, a + 22, { vira: i % 2, alfa: .45 + i * .09 }); g.fillStyle = '#4a2a14'; g.font = '11px serif'; g.textAlign = 'center'; g.fillText(['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'][i], x, 200); } g.strokeStyle = '#a87828'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(30, 40); g.quadraticCurveTo(180, 4, 330, 40); g.stroke();
  },
  ratazar(g, K) {
    K.ceu(['#141420', '#2a2430', '#4a3a34']); g.fillStyle = '#3a2a1e'; g.fillRect(0, 176, LW, 44); K.hachura(0, 176, LW, 220, 6, 'rgba(230,200,140,.15)'); g.fillStyle = '#6a4428'; g.fillRect(36, 132, 120, 46); g.fillStyle = '#d8c8a0'; g.fillRect(44, 122, 104, 20); K.fig('acerolito', 92, 138, 66); K.brilho(214, 74, 90, 'rgba(230,200,130,.22)'); K.fig('ratabrumga', 244, 194, 104, { vira: 1, escuro: .25 }); g.strokeStyle = '#ecdcae'; g.lineWidth = 1; g.setLineDash([3, 4]); g.beginPath(); g.moveTo(170, 122); g.quadraticCurveTo(140, 56, 104, 72); g.stroke(); g.setLineDash([]); K.lua(320, 38, 18);
  },
  guerra(g, K) {
    K.ceu(['#2a1418', '#7a2a20', '#d8803a']); K.serra(130, 24, '#4a2420', 7); g.fillStyle = '#3a2018'; g.fillRect(0, 172, LW, 48); for (const [x, y, s, t] of [[40, 176, 44, '#2a1410'], [316, 178, 48, '#2a1410']]) K.casa(x, y, s, '#4a3028', t, true); K.fig('ratabrumga', 122, 206, 60, { vira: 1, escuro: .35 }); K.fig('ratabrumga', 262, 212, 74, { escuro: .15 }); K.fig('ratabrumga', 200, 186, 40, { escuro: .5 }); const r = K.r; for (let i = 0; i < 22; i++) K.cartola(24 + r() * 312, 24 + r() * 108, 8 + r() * 9, (r() - .5) * 2.4); K.fig('acerolito', 176, 212, 40); K.fig('acerolito', 70, 212, 38);
  },
  rata(g, K) {
    g.fillStyle = '#e8d6a4'; g.fillRect(0, 0, LW, LH); K.hachura(0, 0, LW, LH, 9, 'rgba(120,80,40,.10)'); K.brilho(180, 110, 130, 'rgba(255,244,206,.8)'); K.fig('ratabrumga', 180, 186, 150); g.strokeStyle = '#6a4420'; g.lineWidth = 2; g.strokeRect(12, 10, LW - 24, LH - 20); g.lineWidth = 1; g.strokeRect(17, 15, LW - 34, LH - 30); K.cartola(62, 44, 18, -.2); g.strokeStyle = '#4a2a14'; g.beginPath(); g.moveTo(40, 66); g.lineTo(90, 66); g.stroke();
  },
  altar(g, K) {
    g.fillStyle = '#120e14'; g.fillRect(0, 0, LW, LH); K.raios(180, -20, 260, 'rgba(240,210,130,.28)'); K.brilho(180, 60, 92, 'rgba(240,200,110,.6)'); g.fillStyle = '#5a5054'; K.poli([[140, 96], [220, 96], [236, 220], [124, 220]]); g.fillStyle = '#7a7074'; g.fillRect(126, 84, 108, 14); K.hachura(124, 84, 236, 220, 6, 'rgba(0,0,0,.25)'); K.cartola(180, 84, 40, 0); K.fig('ratabrumga', 62, 214, 58, { escuro: .3 }); g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, 206, LW, 14); for (const x of [112, 248]) { g.fillStyle = '#ecdcae'; g.fillRect(x - 3, 184, 6, 26); g.fillStyle = '#e88a28'; g.beginPath(); g.ellipse(x, 177, 3, 7, 0, 0, 7); g.fill(); K.brilho(x, 177, 26, 'rgba(240,170,70,.5)'); }
  },
  espiral(g, K) {
    g.fillStyle = '#ecdcae'; g.fillRect(0, 0, LW, LH); for (let i = 0; i < 46; i++) { const a = i * .5, q = 6 + i * 2.5; K.cartola(180 + Math.cos(a) * q * 1.35, 112 + Math.sin(a) * q * .8, 3 + i * .3, a + 1.6); } g.fillStyle = '#1c120a'; g.beginPath(); g.arc(180, 112, 5, 0, 7); g.fill(); g.fillStyle = '#7a1e1a'; g.font = 'italic 15px serif'; g.textAlign = 'right'; g.fillText(K.t('para quem?', 'for whom?'), 338, 206);
  },
};

const cache = new Map();
export async function pinta(E, nome) {
  const en = !!(window.I18N && I18N.lang === 'en'), chave = nome + en; if (cache.has(chave)) return cache.get(chave);
  const c = document.createElement('canvas'); c.width = LW; c.height = LH; const g = c.getContext('2d', { willReadFrequently: true }); g.imageSmoothingEnabled = true;
  const nomes = ['acerolito', 'homemDistinto', 'ratabrumga', 'passarex'], im = {}; await Promise.all(nomes.map(async n => { const i = E.clubImg(n); await i.ready; im[n] = i; }));
  const r = sorte([...nome].reduce((a, x) => a * 31 + x.charCodeAt(0) | 0, 7) >>> 1 || 7);
  const tinge = (i, cor, k) => { const q = document.createElement('canvas'); q.width = i.W; q.height = i.H; const f = q.getContext('2d'); f.drawImage(i.img, 0, 0, i.W, i.H); f.globalCompositeOperation = 'source-atop'; f.globalAlpha = k; f.fillStyle = cor; f.fillRect(0, 0, q.width, q.height); return { ...i, img: q }; };
  const K = {
    r, heroi: canvasCerolitosMan(), t: (pt, e) => en ? e : pt, olho: [0, 0, 0],
    img(i, x, y, alt) { const w = alt * i.width / i.height; g.imageSmoothingEnabled = false; g.drawImage(i, x - w / 2, y - alt, w, alt); g.imageSmoothingEnabled = true; },
    fig(n, x, y, alt, o = {}) { let i = im[n]; if (o.escuro) i = tinge(i, '#0c0608', o.escuro); const w = alt * i.aspect; g.save(); g.globalAlpha = o.alfa ?? 1; g.translate(x, y); if (o.vira) g.scale(-1, 1); g.drawImage(i.img, -w / 2, -alt, w, alt); g.restore(); },
    sombra(n, x, y, alt, cor, k) { const i = tinge(im[n], cor, k), w = alt * i.aspect; g.drawImage(i.img, x - w / 2, y - alt, w, alt); },
    passaro(x, y, alt, alfa = 1) { const i = im.passarex, w = alt * i.aspect; K.olho = [x - w * .09, x + w * .09, y - alt * .835]; K.fig('passarex', x, y, alt, { alfa }); },
    contorno(x, y, a, b) { g.strokeStyle = 'rgba(250,220,130,.8)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.stroke(); },
    ceu(cs) { const f = g.createLinearGradient(0, 0, 0, LH * .85); cs.forEach((q, i) => f.addColorStop(i / (cs.length - 1), q)); g.fillStyle = f; g.fillRect(0, 0, LW, LH); },
    poli(p) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }, linha(p) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); },
    serra(base, alt, cor, sem, neve) { const q = sorte(sem * 7919), p = [[0, LH]]; for (let x = 0; x <= LW; x += 18 + q() * 16) p.push([x, base - q() * alt]); p.push([LW, base - q() * alt], [LW, LH]); g.fillStyle = cor; K.poli(p); if (neve) { g.fillStyle = 'rgba(248,240,220,.8)'; for (let i = 2; i < p.length - 2; i++) if (p[i][1] < p[i - 1][1] && p[i][1] < p[i + 1][1]) K.poli([p[i], [p[i][0] - 7, p[i][1] + 12], [p[i][0] - 1, p[i][1] + 9], [p[i][0] + 6, p[i][1] + 13]]); } g.strokeStyle = 'rgba(30,18,10,.55)'; g.lineWidth = 1.4; K.linha(p.slice(1, -1)); },
    chao(y, a, b) { const f = g.createLinearGradient(0, y, 0, LH); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.fillRect(0, y, LW, LH - y); K.hachura(0, y, LW, LH, 6, 'rgba(30,24,8,.2)'); },
    hachura(x0, y0, x1, y1, p, cor) { g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip(); g.strokeStyle = cor; g.lineWidth = 1; g.beginPath(); for (let k = x0 - (y1 - y0); k < x1; k += p) { g.moveTo(k, y1); g.lineTo(k + (y1 - y0), y0); } g.stroke(); g.restore(); },
    casa(x, y, s, par, tel, acesa) { g.fillStyle = par; g.fillRect(x - s * .4, y - s * .5, s * .8, s * .5); g.fillStyle = tel; K.poli([[x - s * .56, y - s * .48], [x, y - s], [x + s * .56, y - s * .48]]); g.strokeStyle = 'rgba(24,14,8,.7)'; g.lineWidth = 1.2; g.strokeRect(x - s * .4, y - s * .5, s * .8, s * .5); g.fillStyle = '#3a2414'; g.fillRect(x - s * .1, y - s * .3, s * .2, s * .3); g.fillStyle = acesa ? '#f0b840' : '#f4e0a0'; for (const k of [-.27, .2]) g.fillRect(x + s * k, y - s * .36, s * .12, s * .13); },
    cerca(x, y, n) { g.fillStyle = '#6a4a28'; for (let i = 0; i < n; i++) g.fillRect(x - 40 + i * 9, y - 12, 2, 12); g.fillRect(x - 42, y - 9, n * 9, 2); },
    trilha(p, w, cor) { g.strokeStyle = cor; g.lineJoin = 'round'; p.forEach((q, i) => { if (!i) return; g.lineWidth = w * (1 - i / p.length * .8); g.beginPath(); g.moveTo(...p[i - 1]); g.lineTo(...q); g.stroke(); }); },
    sol(x, y, q, cor) { K.brilho(x, y, q * 3, 'rgba(255,236,170,.6)'); g.fillStyle = cor; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); }, lua(x, y, q, velada) { K.brilho(x, y, q * 2.4, 'rgba(240,230,190,.35)'); g.fillStyle = velada ? '#d8ceb0' : '#f4e8c0'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = 'rgba(150,130,90,.35)'; for (const [a, b, z] of [[-.3, -.2, .22], [.3, .25, .16], [.1, -.45, .12]]) { g.beginPath(); g.arc(x + a * q, y + b * q, z * q, 0, 7); g.fill(); } },
    brilho(x, y, q, cor) { const f = g.createRadialGradient(x, y, 1, x, y, q); f.addColorStop(0, cor); f.addColorStop(1, cor.replace(/[\d.]+\)$/, '0)')); g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); },
    raios(x, y, q, cor) { g.strokeStyle = cor; g.lineWidth = 1.4; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283; g.beginPath(); g.moveTo(x + Math.cos(a) * q * .35, y + Math.sin(a) * q * .35); g.lineTo(x + Math.cos(a) * q * (i % 2 ? .75 : 1), y + Math.sin(a) * q * (i % 2 ? .75 : 1)); g.stroke(); } },
    nuvens(y, cor, n) { g.fillStyle = cor; for (let i = 0; i < n; i++) { const x = r() * LW, v = y + (r() - .5) * 34; for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(x + k * 14 - 20, v + (k % 2) * 4, 17, 8, 0, 0, 7); g.fill(); } } },
    chuva(n, cor) { g.strokeStyle = cor; g.lineWidth = 1; for (let i = 0; i < n; i++) { const x = r() * LW, y = r() * LH; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 13); g.stroke(); } }, estrelas(n) { g.fillStyle = '#f4e8c0'; for (let i = 0; i < n; i++) g.fillRect(r() * LW | 0, r() * 120 | 0, i % 9 ? 1 : 2, i % 9 ? 1 : 2); },
    portao(x, y, alt, aberto, w = 1) {   // os portões da Confraria: dois pilares, arco e grades douradas
      const L = alt * .62 * w, D = '#c89428', C = '#f0d078'; g.fillStyle = '#d8c8a0'; for (const s of [-1, 1]) { g.fillRect(x + s * L - alt * .08, y - alt * .92, alt * .16, alt * .92); g.fillStyle = '#b8a070'; g.fillRect(x + s * L - alt * .11, y - alt * .97, alt * .22, alt * .07); g.fillStyle = C; g.beginPath(); g.arc(x + s * L, y - alt * 1.03, alt * .06, 0, 7); g.fill(); g.fillStyle = '#d8c8a0'; }
      g.strokeStyle = D; g.lineWidth = 4; g.beginPath(); g.ellipse(x, y - alt * .8, L * .92, alt * .3, 0, Math.PI, 0); g.stroke(); g.lineWidth = 2; for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const k = (i + .5) / 6, px = aberto ? x + s * (L * .9 - k * L * .24) : x + s * k * L * .88, topo = y - alt * (.8 + .28 * Math.sqrt(Math.max(0, 1 - k * k))) * (aberto ? .96 : 1); g.beginPath(); g.moveTo(px, y); g.lineTo(px, topo); g.stroke(); g.fillStyle = C; K.poli([[px - 2.5, topo], [px, topo - 7], [px + 2.5, topo]]); } if (!aberto) { g.fillStyle = C; g.beginPath(); g.arc(x, y - alt * .48, alt * .09, 0, 7); g.fill(); g.strokeStyle = '#7a4a14'; g.stroke(); }
    },
    cartola(x, y, s, a) { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#18120e'; g.beginPath(); g.ellipse(0, 0, s * .82, s * .17, 0, 0, 7); g.fill(); K.poli([[-s * .46, 0], [-s * .5, -s * .92], [s * .5, -s * .92], [s * .46, 0]]); g.fillStyle = '#a82a22'; g.fillRect(-s * .47, -s * .28, s * .94, s * .17); g.restore(); },
  };
  GRAVURAS[nome](g, K); prensa(g); cache.set(chave, c); return c;
}
export const NOMES_GRAVURAS = Object.keys(GRAVURAS);
