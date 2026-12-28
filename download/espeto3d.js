// OS ESPETOS DO SERJÃO EM 3D (v1.18.0): na mão (1ª pessoa), do lado do boneco (3ª pessoa) e mordido pedaço por pedaço.
//   criaEspeto(E, tipo) → { g, mordidas(n) }   tipo: 'espeto' | 'espetoInf' | 'espetao'. O cabo fica na origem e a ponta para +y
import { blocos } from './fases/piado.js';
export function criaEspeto(E, tipo, mat) {
  const { THREE } = E, g = new THREE.Group(), BG = tipo === 'espetao', INF = tipo === 'espetoInf', M = (l, p = g) => { const m = new THREE.Mesh(blocos(THREE, l), mat); p.add(m); return m; }, B = (x, y, z, w, h, d, c, r) => ({ x, y, z, w, h, d, c, r });
  // espetão: lâmina de churrasqueira e cabo de madeira com rebites. Os outros: palito de bambu
  if (BG) M([B(0, -.02, 0, .085, .3, .085, 0x6a4428), B(0, .02, 0, .095, .03, .095, 0x8a5c36), B(0, -.1, 0, .095, .03, .095, 0x8a5c36), B(0, -.18, 0, .1, .04, .1, 0xd8a83a), B(0, .145, 0, .13, .035, .06, 0xd8a83a), B(0, .72, 0, .035, 1.16, .016, 0xc4cad6), B(.011, .72, .002, .008, 1.14, .018, 0xf2f6ff), B(0, 1.33, 0, .024, .08, .014, 0xe4e8f0), B(0, 1.385, 0, .012, .05, .01, 0xffffff)]);
  else M([B(0, .22, 0, .022, .74, .022, INF ? 0xffd23a : 0xd8b080), B(0, .6, 0, .012, .05, .012, INF ? 0xfff0a0 : 0xf0d0a0), ...(INF ? [B(0, -.1, 0, .045, .05, .045, 0xffd23a), B(0, -.03, 0, .035, .02, .035, 0xe8a01a)] : [])]);
  const Q = BG ? [['c', .27], ['p', .39], ['c', .49], ['q', .61], ['c', .71], ['p', .83], ['c', .93], ['l', 1.05], ['c', 1.16]] : [['c', .15], ['p', .235], ['c', .305], ['q', .385], ['c', .46]], s = BG ? 1.75 : 1, pecas = Q.map(([k, y], i) => {
    const w = .085 * s, r = [0, i * .7, 0], l = k === 'c' ? [B(0, y, 0, w, w * .84, w, i % 4 ? 0x8a4a22 : 0x7a3a1a, r), B(0, y + w * .4, 0, w * .82, w * .16, w * .82, 0xb8682e, r), B(w * .3, y, w * .3, w * .5, w * .5, w * .5, 0x5a2a12, r), B(-w * .2, y + w * .1, w * .47, w * .5, w * .12, w * .1, 0x3a1a0c, r), B(w * .1, y + w * .49, 0, w * .3, w * .05, w * .2, 0xffd9a0, r)] : k === 'q' ? [B(0, y, 0, w * .92, w * .62, w * .92, 0xf2d27a, r), B(0, y + w * .2, 0, w * .95, w * .14, w * .95, 0xc88a2e, r), B(w * .3, y - w * .38, w * .3, w * .2, w * .3, w * .2, 0xffe6a0, r)] : k === 'l' ? [B(0, y, 0, w * .8, w * .9, w * .8, 0xc83a2a, r), B(0, y, 0, w * .9, w * .4, w * .9, 0xa82a1e, r)] : [B(0, y, 0, w * 1.02, w * .26, w * 1.02, i % 3 === 1 ? 0x4aa83a : 0xe03a2a, r), B(0, y + w * .2, 0, w * .86, w * .14, w * .86, 0xf0e8f4, r)]; return M(l);
  });
  // farofa: migalhas presas na carne
  { const l = []; for (let i = 0; i < (BG ? 26 : 12); i++) { const a = i * 2.4, y = (BG ? .26 : .13) + (i * 7 % 13) / 13 * (BG ? .92 : .36), r = .045 * s; l.push(B(Math.sin(a) * r, y, Math.cos(a) * r, .012 * s, .012 * s, .012 * s, i % 2 ? 0xf0d890 : 0xe0b860)); } pecas.farofa = M(l); }
  return { g, n: pecas.length, tipo, mordidas(k) { pecas.forEach((m, i) => { m.visible = i < pecas.length - k; }); pecas.farofa.visible = k < pecas.length / 2; } };
}
