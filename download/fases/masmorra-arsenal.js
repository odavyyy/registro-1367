// O ARSENAL DA v1.14.0: a cara das armas novas (na mão e no cartão), os tiros delas, o que os elementos fazem nos inimigos e as habilidades. Os números estão em masmorra-dados.js.
import { ARMAS } from './masmorra-dados.js';
const PI = Math.PI;
// as figurinhas do que voa. f = E.canvasTex
export function bolasNovas(f) {
  const c = (w, h, d) => f(w, h, g => { g.lineJoin = g.lineCap = 'round'; d(g); }), bola = (g, x, y, r, k) => { g.fillStyle = k; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, pol = (g, p, k, o) => { g.beginPath(); p.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fillStyle = k; g.fill(); if (o) { g.strokeStyle = o; g.lineWidth = 2; g.stroke(); } };
  return {
    cacogelo: c(16, 24, g => { pol(g, [[8, 1], [14, 10], [8, 23], [2, 10]], '#8ae0ff', '#1a4a7a'); pol(g, [[8, 3], [10, 10], [8, 18], [6, 10]], '#f0fcff'); }), neve: c(20, 20, g => { bola(g, 10, 10, 10, '#6a90b0'); bola(g, 10, 10, 8.4, '#f4fbff'); bola(g, 7, 7, 2.4, '#fff'); bola(g, 13, 13, 1.6, '#a8c8dc'); }),
    bolafogo: c(24, 24, g => { bola(g, 12, 12, 12, '#7a1404'); bola(g, 12, 12, 10, '#ff5a1a'); bola(g, 12, 13, 7, '#ffa82a'); bola(g, 12, 14, 3.6, '#fff4b0'); }), bolha: c(28, 28, g => { g.fillStyle = 'rgba(120,220,255,.45)'; g.beginPath(); g.arc(14, 14, 12.6, 0, 7); g.fill(); g.strokeStyle = '#d8f8ff'; g.lineWidth = 2.4; g.stroke(); bola(g, 9, 8, 3, '#fff'); }),
    osso: c(28, 14, g => { for (const [k, r] of [['#241726', 1.6], ['#f4ecd0', 0]]) { for (const [x, y] of [[4.5, 4.5], [4.5, 9.5], [23.5, 4.5], [23.5, 9.5]]) bola(g, x, y, 2.9 + r, k); g.fillStyle = k; g.fillRect(4, 5 - r, 20, 4 + r * 2); } }), bala: c(20, 20, g => { bola(g, 10, 10, 10, '#0a0a10'); bola(g, 10, 10, 8.6, '#3a3a4a'); bola(g, 7, 7, 2.6, '#8a8aa0'); }),
    plasma: c(20, 20, g => { bola(g, 10, 10, 10, '#0a5a3a'); bola(g, 10, 10, 8, '#5aff8a'); bola(g, 10, 10, 4.4, '#f0fff4'); }), esporo: c(20, 20, g => { bola(g, 10, 10, 10, '#4a1a6a'); bola(g, 10, 10, 8, '#c88aff'); for (const [x, y] of [[6, 7], [12, 6], [10, 13]]) bola(g, x, y, 1.8, '#f4dcff'); }),
    esfera: c(24, 24, g => { bola(g, 12, 12, 12, '#0a3a7a'); bola(g, 12, 12, 10, '#3ab8ff'); bola(g, 12, 12, 6, '#c8f4ff'); bola(g, 9, 8, 2.4, '#fff'); }), atadura: c(40, 14, g => { g.fillStyle = '#6a5a34'; g.fillRect(0, 1, 40, 12); g.fillStyle = '#f0e4c0'; g.fillRect(1, 2, 38, 10); g.fillStyle = '#b8a878'; for (let x = 5; x < 40; x += 8) g.fillRect(x, 2, 2, 10); }),
    bonegelo: c(32, 22, g => { g.fillStyle = '#12405e'; g.beginPath(); g.arc(13, 13, 12, PI, 0); g.fill(); g.fillRect(0, 12, 32, 6); g.fillStyle = '#5ac0f0'; g.beginPath(); g.arc(13, 13, 10, PI, 0); g.fill(); g.fillStyle = '#3a90d0'; g.fillRect(2, 13, 28, 3.4); g.fillStyle = '#d8f8ff'; for (const x of [5, 13, 22, 28]) pol(g, [[x - 2, 17], [x + 2, 17], [x, 22]], '#d8f8ff'); g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.fillText('VÔ', 8, 11); }),
    estalactite: c(20, 40, g => { pol(g, [[1, 1], [19, 1], [13, 18], [10, 39], [7, 20]], '#7ac8ec', '#1a4a7a'); pol(g, [[5, 3], [10, 3], [10, 28]], '#e8faff'); }), meteoro: c(28, 28, g => { pol(g, [[4, 10], [12, 2], [22, 4], [27, 14], [21, 25], [9, 26], [1, 18]], '#8a86a0', '#2a2440'); for (const [x, y, r] of [[10, 11, 3], [18, 17, 3.6], [17, 8, 2]]) bola(g, x, y, r, '#5a5670'); }),
    gancho: c(24, 24, g => { for (const [k, w] of [['#101018', 7], ['#c8d0e0', 3.4]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(12, 2); g.lineTo(12, 12); g.arc(12, 14, 7, -PI / 2, PI * .75); g.stroke(); } }), lamina: c(40, 24, g => { g.strokeStyle = '#8a5a1e'; g.lineWidth = 8; g.beginPath(); g.arc(20, 30, 24, PI * 1.18, PI * 1.82); g.stroke(); g.strokeStyle = '#ffe6a8'; g.lineWidth = 4; g.stroke(); }),
    ondagua: c(40, 24, g => { g.strokeStyle = '#0a4a8a'; g.lineWidth = 9; g.beginPath(); g.arc(20, 30, 23, PI * 1.15, PI * 1.85); g.stroke(); g.strokeStyle = '#6ae0ff'; g.lineWidth = 5; g.stroke(); g.strokeStyle = '#fff'; g.lineWidth = 1.6; g.stroke(); }), giroagua: c(32, 32, g => { bola(g, 16, 16, 15, 'rgba(30,110,190,.75)'); g.strokeStyle = '#c8f4ff'; g.lineWidth = 2.6; g.beginPath(); for (let a = 0; a < 15; a += .3) g.lineTo(16 + Math.cos(a) * a * .95, 16 + Math.sin(a) * a * .95); g.stroke(); }),
  };
}
// a arma na mão: b = (cor, largura, altura, fundo, x, y abaixo da mão, z) · v = com a variação
export function forjaNova(id, b, v) {
  const cabo = (c = 0x4a3422) => b(c, .1, .3, .1, 0, -.05, 0), sela = c => b(c, .34, .08, .16, 0, -.2, 0), vara = c => b(c, .09, 1.6, .09, 0, -.45, 0), giro = (m, a = .6) => m.rotation.set(a, a, 0);
  const T = {
    gelida() { cabo(0x2a4a6a); sela(0xd8f4ff); b(0x6ac8f0, .13, 1.2, .1, 0, -.82, 0); b(0xe8fcff, .05, 1.1, .12, 0, -.82, 0); giro(b(0xd8f8ff, .2, .2, .12, 0, -1.42, 0), .78); if (v) for (const y of [-.5, -.8, -1.1]) giro(b(0xb8f0ff, .34, .08, .08, 0, y, 0), .3); },
    flamejante() { cabo(0x3a1a10); sela(0xffc03a); b(0xff6a1a, .14, 1.2, .1, 0, -.82, 0); b(0xffe06a, .06, 1.1, .13, 0, -.8, 0); for (let i = 0; i < (v ? 6 : 4); i++) giro(b(i % 2 ? 0xffb02a : 0xff4a10, .18, .18, .08, (i % 2 ? .09 : -.09), -.45 - i * .19, 0), .7); },
    tridente() { b(0x2a7a8a, .08, 1.9, .08, 0, -.5, 0); b(0xffd23a, .46, .08, .08, 0, -1.42, 0); for (const x of [-.2, 0, .2]) b(v ? 0xe8ffff : 0xffe48a, .07, x ? .4 : .56, .07, x, -1.62 - (x ? 0 : .08), 0); if (v) giro(b(0x5ae0ff, .2, .2, .2, 0, -1.3, 0)); },
    areia() { cabo(0x6a4420); b(0xd8a850, .1, .5, .16, 0, -.45, .02); b(0xe8c87a, .09, .5, .18, 0, -.86, .1); b(0xf8e4a8, .07, .36, .14, 0, -1.18, .24); if (v) b(0xfff0c0, .05, 1, .06, 0, -.8, -.12); },
    cajgelo() { vara(0x3a6a9a); giro(b(0x8ae0ff, .3, .3, .3, 0, -1.4, 0)); for (const x of [-.18, .18]) giro(b(0xe8fcff, .1, .34, .1, x, -1.36, 0), .4); if (v) b(0xff8ab8, .2, .16, .2, 0, -1.6, 0); },
    vulcao() { vara(0x3a2420); b(0x5a342a, .36, .2, .36, 0, -1.28, 0); b(0x4a2a22, .26, .16, .26, 0, -1.44, 0); b(0xff6a1a, .18, .1, .18, 0, -1.55, 0); if (v) giro(b(0xffd23a, .14, .14, .14, 0, -1.68, 0)); },
    redemoinho() { vara(0x1a4a7a); for (let i = 0; i < 4; i++) b(i % 2 ? 0x8ae8ff : 0x2a8ad8, .16 + i * .09, .07, .16 + i * .09, 0, -1.2 - i * .1, 0); if (v) b(0xffffff, .12, .12, .12, 0, -1.62, 0); },
    bonegelo() { b(0x5ac0f0, .5, .3, .5, 0, -.3, 0); b(0x3a90d0, .52, .07, .86, 0, -.18, .16); for (const x of [-.2, 0, .2]) b(0xe0faff, .05, .18, .05, x, -.06, .5); if (v) b(0x8ad8ff, .46, .24, .46, 0, -.56, 0); },
    casco() { cabo(0x3a2418); b(0x6a4a34, .1, .9, .1, 0, -.6, 0); for (const x of [-.2, .2]) b(0xff8a2a, .14, .5, .2, x, -1.16, 0); b(0xffb84a, .54, .16, .2, 0, -1.4, 0); if (v) for (const x of [-.2, .2]) b(0xffe48a, .08, .4, .28, x, -1.14, 0); },
    concha() { b(0xffb0a0, .34, .3, .24, 0, -.3, 0); b(0xffe0d0, .24, .24, .28, 0, -.48, 0); b(0xff8a80, .4, .1, .2, 0, -.18, 0); giro(b(0x8ae8ff, .16, .16, .16, 0, -.7, 0)); if (v) b(0xffd23a, .44, .06, .3, 0, -.36, 0); },
    canhao() { b(0x5a3a1e, .16, .4, .2, 0, 0, .12); b(0x2a2a34, .32, .95, .32, 0, -.42, 0); b(0xffc06a, .37, .1, .37, 0, -.2, 0); b(0xffc06a, .39, .12, .39, 0, -.88, 0); b(0x08080c, .2, .04, .2, 0, -.96, 0); if (v) for (const x of [-.26, .26]) b(0x3a3a48, .16, .7, .16, x, -.45, 0); },
    plasma() { b(0x3a3a5a, .12, .3, .16, 0, 0, .04); b(0xb8c0d8, .18, .5, .2, 0, -.3, 0); b(0x5aff8a, .1, .3, .24, 0, -.32, 0); for (const y of [-.52, -.62]) b(0x5ae8ff, .26, .05, .26, 0, y, 0); b(0x8aff9a, .1, .1, .1, 0, -.72, 0); if (v) b(0xff5a8a, .3, .08, .1, 0, -.12, 0); },
    esporos() { vara(0xd8c8a8); b(0xf4e8d0, .16, .24, .16, 0, -1.24, 0); b(0xa85ae8, .5, .16, .5, 0, -1.42, 0); b(0xc88aff, .34, .14, .34, 0, -1.55, 0); for (const [x, z] of [[-.16, .2], [.16, .18], [0, -.2]]) b(0xffffff, .09, .06, .09, x, -1.5, z); if (v) b(0x5ad06a, .24, .1, .24, .2, -1.1, 0); },
  }; if (!T[id]) return false; T[id](); return true;
}
// o desenho do cartão (32 × 32, já deitado na diagonal). r(cor, x, y, w, h, ...) · reto = sem girar
export function iconeNovo(id, r, reto) {
  const lam = (a, b, c, g) => { r('#241726', 11, -3, 9, 25, 7, 20, 17, 5, 13, 24, 5, 10); r(a, 12, -2, 7, 24); r(b, 14, 0, 3, 21); r(c, 8, 21, 15, 3); r(g, 14, 25, 3, 8); }, caj = (a, b, c) => { r('#241726', 13, 6, 6, 32); r(a, 14, 7, 4, 30); r('#241726', 8, -7, 16, 15); r(b, 9, -6, 14, 13); r(c, 13, -3, 5, 6); };
  const T = {
    gelida: () => { lam('#6ac8f0', '#f0fcff', '#d8f4ff', '#2a4a6a'); r('#e8fcff', 8, 4, 4, 2, 19, 10, 4, 2); }, flamejante: () => { lam('#ff6a1a', '#ffe06a', '#ffc03a', '#3a1a10'); r('#ff4a10', 8, 2, 4, 5, 19, 8, 4, 5, 8, 14, 4, 4); }, tridente: () => { r('#2a7a8a', 14, 6, 4, 32); r('#ffd23a', 7, 5, 18, 3, 7, -6, 3, 12, 14, -9, 4, 15, 22, -6, 3, 12); }, areia: () => { r('#6a4420', 14, 24, 4, 10); r('#241726', 11, -4, 10, 28, 17, -8, 8, 12); r('#e8c87a', 12, -3, 7, 26); r('#f8e4a8', 17, -7, 6, 9, 12, -3, 3, 24); },
    cajgelo: () => { caj('#3a6a9a', '#8ae0ff', '#fff'); r('#e8fcff', 5, -4, 3, 8, 24, -4, 3, 8); }, vulcao: () => { caj('#3a2420', '#5a342a', '#ff8a2a'); r('#ffd23a', 13, -9, 5, 4); r('#ff5a1a', 10, -7, 12, 3); }, redemoinho: () => { caj('#1a4a7a', '#2a8ad8', '#c8f4ff'); r('#8ae8ff', 10, -5, 10, 2, 19, -5, 2, 9, 11, 3, 9, 2, 11, -1, 2, 5); },
    bonegelo: () => { reto(); r('#12405e', 3, 6, 20, 16, 1, 19, 30, 7); r('#5ac0f0', 5, 8, 16, 12); r('#3a90d0', 3, 20, 26, 4); r('#d8f8ff', 5, 25, 3, 5, 14, 25, 3, 6, 24, 25, 3, 4); r('#fff', 9, 11, 2, 6, 13, 11, 5, 2, 13, 15, 5, 2, 12, 12, 2, 4, 17, 12, 2, 4); }, casco: () => { reto(); r('#241726', 4, 3, 24, 26); r('#ff8a2a', 6, 5, 7, 22, 19, 5, 7, 22); r('#ffb84a', 6, 5, 20, 7); r('#241726', 13, 12, 6, 17); r('#ffe48a', 8, 14, 2, 3, 8, 20, 2, 3, 22, 14, 2, 3, 22, 20, 2, 3); },
    concha: () => { reto(); r('#241726', 5, 8, 22, 20); r('#ffb0a0', 7, 10, 18, 16); r('#ff8a80', 10, 10, 2, 16, 15, 10, 2, 16, 20, 10, 2, 16); r('#ffe0d0', 11, 22, 10, 4); r('#8ae8ff', 3, 2, 6, 6, 22, 1, 8, 8); r('#fff', 4, 3, 2, 2, 24, 3, 2, 2); }, canhao: () => { reto(); r('#241726', 1, 9, 30, 14); r('#3a3a48', 3, 11, 25, 10); r('#ffc06a', 7, 10, 3, 12, 25, 9, 4, 14); r('#5a3a1e', 6, 22, 10, 7); r('#ff8a2a', 1, 5, 4, 5); }, plasma: () => { reto(); r('#241726', 3, 8, 27, 11, 5, 17, 10, 12); r('#b8c0d8', 5, 10, 18, 7); r('#5aff8a', 8, 12, 12, 3); r('#5ae8ff', 23, 9, 2, 9, 26, 10, 2, 7); r('#3a3a5a', 7, 18, 6, 9); r('#ff5a8a', 15, 7, 4, 2); },
    esporos: () => { r('#d8c8a8', 14, 6, 4, 32); r('#241726', 5, -8, 22, 14); r('#a85ae8', 7, -4, 18, 8); r('#c88aff', 10, -7, 12, 5); r('#fff', 9, -2, 4, 3, 18, -4, 4, 3, 14, 1, 3, 2); },
  }; if (!T[id]) return false; T[id](); return true;
}
export function instalaArsenal(X) {
  const { E, L, R, U, THREE, tiro, zona, anel, estoura, numero, add, tex, poeSt, faixa, bate, ref } = X, pos = E.player.pos;
  const vivos = () => R.ini.filter(e => e.vivo && e.est !== 'sumiu' && e.est !== 'nasce' && !e.sob);
  // tiro das armas novas. c = { ux, uz, l: distância até o alvo, e, dano, A, vari }. true = cuidou
  function atira(c) {
    const { A, ux, uz, dano } = c, v = c.vari, el = A.elem, m = R.m; const T = {
      lamina: { v: 13, tex: 'lamina', tam: .8, larg: 1.4, vida: .56, leque: v ? [-.34, 0, .34] : [0], k: v ? .7 : 1, r: .6, fura: 1, reto: 1 }, fragmento: { v: 14, tex: 'cacogelo', tam: .6, larg: .4, vida: .8, leque: v ? [-.3, -.15, 0, .15, .3] : [-.16, 0, .16], k: 1, r: .32, fura: v ? 1 : 0, reto: 1 },
      redemoinho: { v: 9, tex: 'giroagua', tam: .7, vida: Math.min(1, Math.max(.25, c.l / 9)), leque: [0], k: .5, cria: { ef: 'puxa', r: 2.9, dura: v ? 6 : 3, dano: dano * .62, forca: 2.6, cor: 0x3a9ae8 } }, bone: { v: 11, tex: 'bonegelo', tam: .6, larg: .9, vida: Math.min(.85, Math.max(.25, c.l / 11)), leque: v ? [-.32, .32] : [0], k: v ? .68 : 1, r: .45, bomba: 2.5, frio: 3 },
      bolha: { v: 7, tex: 'bolha', tam: .55, vida: 1.7, leque: [0], k: 1, r: .4, guia: 1, reto: 1, bomba: v ? 1.6 : 0 }, bala: { v: 15, tex: 'bala', tam: .55, vida: .95, leque: v ? [-.22, 0, .22] : [0], k: v ? .62 : 1, r: .45, bomba: 2.1 }, plasma: { v: 20, tex: 'plasma', tam: .36, vida: .9, leque: v ? [-.09, .09] : [0], k: v ? .68 : 1, r: .3, fura: 1, reto: 1, quica: 1 },
      esporo: { v: 9.5, tex: 'esporo', tam: .55, vida: Math.min(1.05, Math.max(.2, c.l / 9.5)), leque: [0], k: .6, cria: { ef: 'veneno', r: v ? 2.9 : 1.9, dura: 4, dano: dano * .42, cor: 0xc88aff } },
    }[A.tiro];
    if (A.tiro === 'erupcao') { const x = pos.x + ux * Math.min(c.l, 11), z = pos.z + uz * Math.min(c.l, 11), er = (x, z, k, w) => zona({ tipo: 'circ', meu: 1, x, z, r: 1.7 * (k < 1 ? .8 : 1), t: .3, espera: w, dano: dano * k, el, emp: A.emp, cor: 0xff7a2a, coluna: 1 }); er(x, z, 1, 0); if (v) for (const s of [-1, 1]) er(x + s * 1.8, z + (U() - .5) * 2.4, .5, .22); ref.som('fogo', .5); return true; }
    if (!T) return false; for (const k of T.leque) { const x = ux * Math.cos(k) - uz * Math.sin(k), z = ux * Math.sin(k) + uz * Math.cos(k); tiro({ meu: 1, y: 1, ...T, fura: T.fura || (m.furo && !T.bomba && !T.cria ? 2 : 0), x: pos.x + x * .6, z: pos.z + z * .6, vx: x * T.v, vz: z * T.v, dano: dano * T.k, emp: A.emp, el, w: 1, t: 0 }); }
    ({ bala: () => ref.som('canhao', .6), plasma: () => ref.som('plasma', .6), bolha: () => ref.som('pop', .7), lamina: () => E.noiseHit(.14, .1, 2600, null, 'bandpass'), redemoinho: () => ref.som('agua', .6), esporo: () => ref.som('pop', .6) }[A.tiro] || (() => ref.som('gelo', .5)))(); return true;
  }
  // o que cada arma de perto faz a mais. ult = foi o último golpe da sequência
  function extra(id, { fx, fz, yaw, dano, ult, vari, alc }) {
    const x = pos.x + fx * 1.4, z = pos.z + fz * 1.4, frag = (tx, el, n, v, k, o) => { for (let i = 0; i < n; i++) { const a = yaw + (i - (n - 1) / 2) * .28; tiro({ meu: 1, x: pos.x, z: pos.z, y: .95, vx: -Math.sin(a) * v, vz: -Math.cos(a) * v, dano: dano * k, emp: .8, tex: tx, tam: .55, vida: .7, r: .35, el, w: 1, reto: 1, ...o }); } };
    if (id === 'gelida' && vari && ult) { frag('cacogelo', 'gelo', 5, 12, .4); ref.som('gelo', .6); } if (id === 'flamejante' && vari && ult) zona({ tipo: 'chao', meu: 1, x, z, r: 1.6, t: 0, dura: 3, ef: 'fogo', el: 'fogo', dano: 6 * R.m.dano });
    if (id === 'tridente' && (ult || vari)) { frag('ondagua', 'agua', 1, 10, ult ? .9 : .45, { larg: ult ? 1.7 : 1, tam: ult ? .9 : .55, r: ult ? .8 : .5, fura: 1, emp: 2 }); ref.som('agua', .5); }
    if (id === 'casco') { const r = vari ? 5 : 2.7; anel(pos.x, pos.z, r, '#ff8a2a'); X.fereArea(pos.x, pos.z, r, dano * .45, { el: 'fogo', emp: 1.5, naoEm: alc }); R.shake = Math.max(R.shake, .16); ref.som('fogo', .5); }
  }

  /* ---------- elementos ---------- */
  // roda na tela de quem bateu (as sinergias são dele); os estados quem guarda é o líder (poeSt)
  function elemento(e, el, d, o) {
    const m = R.m, c = e.D.chefe, s = {}; let mais = 0;
    if (el === 'gelo') { if (m.choque && e.quei > 0) mais = reage(e, d, 'CHOQUE TÉRMICO!', '#ffffff', 2); s.lento = 2.6; s.frio = o.frio || 1; }
    if (el === 'fogo') { if (m.choque && (e.lento > 0 || e.gelado > 0)) mais = reage(e, d, 'CHOQUE TÉRMICO!', '#ffffff', 2); if (m.vapor && e.molha > 0) { s.seca = 1; mais = reage(e, d * .7, 'VAPOR!', '#e8f8ff', 2.8); } s.quei = 3; s.queiN = 2.4 * m.dano; }
    if (el === 'agua') { s.molha = 5; s.lento = 1; } if (el === 'areia') { s.cego = 3; if (m.lama && e.molha > 0) { s.preso = c ? .6 : 1.8; numero(e.x, e.D.alt + .5, e.z, X.tr('LAMA!'), 'pt'); } } if (el === 'veneno') { s.ven = 3; s.venN = Math.max(1.4, m.veneno); }
    poeSt(e, s); return mais;
  }
  function reage(e, d, txt, cor, r) { if (e.reaT > L.t) return 0; e.reaT = L.t + .7; numero(e.x, e.D.alt + .5, e.z, X.tr(txt), 'cr'); anel(e.x, e.z, r, cor); estoura(e.x, 1, e.z, 10, cor, 5); E.noiseHit(.25, .2, 1800); X.depois(.05, () => X.fereArea(e.x, e.z, r, d * .9, { emp: 1.5 })); return d * .5; }
  // quanto a arma ganha com a montagem atual
  function soma(A, e) { const m = R.m; let k = 1; if (A.elem || m.inf.gelo || m.inf.fogo || m.inf.agua || m.inf.areia) k *= 1 + m.afin; if (A.cd >= .7) k *= 1 + m.peso; if (m.ritmo && A.cd <= .4) { R.comp = L.t - (R.compT || 0) < 1.6 ? Math.min(12, (R.comp || 0) + 1) : 1; R.compT = L.t; k *= 1 + R.comp * .04; } if (e.gelado > 0) k *= m.frio ? 1.5 : 1.15; if (R.gig > 0) k *= 2; return k; }

  /* ---------- quem luta do seu lado ---------- */
  R.aliados = [];
  function chama(q, o) { const m = R.m, k = m.amigo ? 1.6 : 1; for (let i = 0; i < o.q; i++) { const [t, asp] = tex(q), g = new THREE.Group(), me = new THREE.Mesh(new THREE.PlaneGeometry(o.alt * asp, o.alt), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .45, side: THREE.DoubleSide, color: o.cor || 0xffffff })), a = i / o.q * 6.283; me.position.y = o.alt / 2 + (o.voa || 0); g.add(me); add(g); L.billboards.push(g); let x = pos.x + Math.sin(a) * 1.1, z = pos.z + Math.cos(a) * 1.1; if (bate(x, z, .2)) { x = pos.x; z = pos.z; } g.position.set(x, 0, z); estoura(x, .6, z, 8, '#ffe9a0', 2); R.aliados.push({ g, m: me, n: Math.round(o.n * k), v: 0, vida: o.vida * k, dano: o.dano * (m.amigo ? 1.35 : 1), t: i * .12, vel: o.vel, ca: o.cad || .4, el: o.el, som: o.som, lado: i % 2 ? 1 : -1 }); } }
  const tiraAliado = a => { a.g.removeFromParent(); a.m.geometry.dispose(); a.m.material.dispose(); const i = L.billboards.indexOf(a.g); if (i >= 0) L.billboards.splice(i, 1); };
  const limpaAliados = () => { R.aliados.forEach(tiraAliado); R.aliados = []; };
  function tickAliados(dt) {
    if (!R.aliados.length) return; const v = vivos(); R.aliados = R.aliados.filter(a => {
      const q = a.g.position; a.t -= dt; a.v += dt; if (a.n <= 0 || a.v > a.vida || R.fase !== 'luta') { estoura(q.x, .5, q.z, 8, '#d8b080', 2); tiraAliado(a); return false; }
      const e = v.filter(o => o.vivo).sort((x, y) => Math.hypot(x.x - q.x, x.z - q.z) - Math.hypot(y.x - q.x, y.z - q.z))[a.lado > 0 && v.length > 1 ? 1 : 0]; if (!e) return true; const dx = e.x - q.x, dz = e.z - q.z, d = Math.hypot(dx, dz) || 1; a.m.scale.x = dx > 0 ? 1 : -1;
      if (d > e.D.r + .45) { let ux = dx / d, uz = dz / d; if (bate(q.x + ux * .6, q.z + uz * .6, .1) && !X.ve(q.x, q.z, e.x, e.z)) { a.rumo = a.rumoT > L.t ? a.rumo : (a.rumoT = L.t + .6, R.campo(e.x, e.z)); const r = a.rumo(q.x, q.z); if (r) [ux, uz] = r; } q.x += ux * a.vel * dt; q.z += uz * a.vel * dt; q.y = Math.abs(Math.sin(L.t * 13 + a.lado)) * .25; }
      else if (a.t <= 0) { a.t = a.ca; a.n--; X.fere(e, a.dano * R.m.dano, { ux: dx / d, uz: dz / d, emp: 1.2, tonto: .4, fura: 1, el: a.el }); if (a.som) a.som(); } return true; });
  }

  /* ---------- habilidades novas ---------- */
  const HABS = {
    orelha() { chama('orelha', { q: 1, n: 6, vida: 14, dano: 20, vel: 8, alt: 1.1, som: () => E.tone(320, .08, .07, 'square', null, 0, 0, 200) }); E.tone(300, .12, .08, 'square', null, 0, 0, 180); E.say('(Au! Au!)', 1.4); },
    turma() { chama('amigo', { q: 2, n: 9, vida: 15, dano: 15, vel: 5.4, alt: 1.3, cad: .55, som: () => E.noiseHit(.08, .12, 700) }); faixa('', 'A Turma da Vila chegou!'); }, cardume() { chama('piranha', { q: 4, n: 6, vida: 12, dano: 9, vel: 8.4, alt: .6, voa: .4, cad: .34, el: 'agua', cor: 0xffb0d0, som: () => E.noiseHit(.05, .1, 2200) }); ref.som('agua'); }, marujada() { chama('marujo', { q: 3, n: 8, vida: 16, dano: 17, vel: 4.8, alt: 1.6, cad: .6, cor: 0xb8ffd0, som: () => E.noiseHit(.08, .14, 900) }); ref.som('riso', .6); },
    nevasca() { ref.som('gelo'); anel(pos.x, pos.z, 11, '#d8f8ff'); for (const e of vivos()) { X.fere(e, 12 * R.m.dano, { fura: 1, sem: 1 }); estoura(e.x, 1, e.z, 8, '#d8f8ff', 3); if (e.vivo) poeSt(e, { gelado: 2.6, lento: 5 }); } },
    erupcao() { ref.som('fogo'); R.shake = .3; for (const e of vivos().slice(0, 9)) zona({ tipo: 'circ', meu: 1, x: e.x, z: e.z, r: 1.6, t: .4, dano: 40 * R.m.dano, el: 'fogo', emp: 2, cor: 0xff7a2a, coluna: 1 }); },
    mare() { ref.som('agua'); for (const r of [4, 7, 10]) X.depois((r - 4) * .05, () => anel(pos.x, pos.z, r, '#5ac8ff')); X.fereArea(pos.x, pos.z, 10, 24 * R.m.dano, { el: 'agua', emp: 5.5, fura: 1 }); for (const b of R.tiros) if (!b.meu && Math.hypot(b.x - pos.x, b.z - pos.z) < 10) b.vida = 0; },
    areal() { ref.som('areia'); anel(pos.x, pos.z, 11, '#e8c87a'); for (const e of vivos()) { poeSt(e, { cego: 8, lento: 8 }); estoura(e.x, 1.2, e.z, 8, '#e8c87a', 2); } },
    gravidade() { ref.som('zuprum'); anel(pos.x, pos.z, 11, '#8aff9a'); for (const e of vivos()) poeSt(e, { flutua: e.D.chefe ? 1.6 : 4 }); }, gigante() { R.gig = 6; ref.som('pop'); estoura(pos.x, 1, pos.z, 20, '#ff8a9a', 5); [262, 330, 392, 523].forEach((f, i) => E.tone(f, .16, .06, 'square', null, i * .07)); },
  };
  return { atira, extra, elemento, soma, chama, tickAliados, limpaAliados, HABS, vivos };
}
