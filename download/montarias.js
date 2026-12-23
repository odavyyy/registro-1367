// AS MONTARIAS EM 3D (v1.6.0): o Orelha, o TED e a Marivalda em cubinhos, com quatro patas que andam, trotam e galopam.
// Soltos na praça eles continuam sendo as figurinhas de sempre; o corpo 3D entra quando você monta.
//   criaCao(E, kind, mat) → { g, sela, pose(dt, { v, marcha, t, agacha }), fase, fim() }   · olha para +z
import { vox } from './fases/piado.js';
const S = Math.sin, PI = Math.PI, h3 = (x, y, z) => { const s = S(x * 12.99 + y * 78.23 + z * 37.72) * 43758.55; return s - Math.floor(s); };
const tom = (p, k) => p[Math.max(0, Math.min(p.length - 1, Math.floor(k * p.length)))];
export const CAES3D = ['orelha', 'ted', 'mari'];
const BK = [0x1c1816, 0x262120, 0x312b28], TN = [0x9a6234, 0xb0743e, 0xc48a52], CA = [0x8a4a22, 0xa35a2c, 0xb86c38, 0xc98250], BR = [0xc9bfb0, 0xdad1c3, 0xe8e1d5], PT = [0x15181a, 0x1e2325, 0x2a3032], RS = 0xd9a48c;
const TIPO = {
  orelha: { corpo: [9, 8, 21], perna: .34, pesc: .1, lp: .15, cab: [13, 12, 12], foc: [7, 5, 6], col: 0xc8202c, rabo: 9, passo: [1.05, 1.6, 2.3] },
  ted: { corpo: [7, 8, 17], perna: .56, pesc: .3, lp: .12, cab: [10, 10, 11], foc: [5, 4, 8], col: 0x2a6ac8, rabo: 8, passo: [1.25, 1.9, 2.8] },
  mari: { corpo: [8, 9, 18], perna: .5, pesc: .2, lp: .14, cab: [13, 12, 13], foc: [7, 5, 8], col: 0, rabo: 11, passo: [1.2, 1.85, 2.7] },
};
const U = .05, UH = .034;   // a cabeça usa cubinhos menores: é onde está a cara de cada um
// a pelagem: z vai do rabo (-1) ao peito (+1), y da barriga (-1) às costas (+1), x é o lado
function pelo(k, z, y, x, n) {
  if (k === 'orelha') return y < -.55 || (z > .72 && y < .1) ? tom(TN, n) : tom(BK, n);
  if (k === 'ted') return y < -.6 ? 0xd8a878 : tom(CA, .15 + n * .6 + y * .18);
  // Marivalda: branca pintadinha, a sela preta no meio das costas, outra mancha preta na anca e a faixa branca entre as duas (como na foto)
  const w = S(y * 3 + x * 2) * .06, sela = z > -.38 + w && z < .4 + w * .5 && y > -.42 + (z + .4) * -.25, anca = z < -.52 + w && z > -.97 && y > -.12;
  if (sela || anca) return tom(PT, n); if (y < -.75) return n < .5 ? RS : tom(BR, n); return n > .945 ? 0x5a5a5c : tom(BR, .2 + n * .8);
}
export function criaCao(E, kind, mat) {
  const { THREE } = E, T = TIPO[kind], g = new THREE.Group(), raiz = new THREE.Group(); g.add(raiz);
  const M = (geo, pai, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); pai.add(m); return m; }, G = (pai, x, y, z) => { const n = new THREE.Group(); n.position.set(x, y, z); pai.add(n); return n; };
  const [bw, bh, bl] = T.corpo, cy = T.perna + bh * U * .42, corpo = G(raiz, 0, cy, 0), mari = kind === 'mari';
  M(vox(THREE, bw, bh, bl, U, (x, y, z, a, b, c) => { const k = z / (bl / 2), rx = bw / 2 * (1 - .1 * k * k) * (k < -.1 && k > -.6 ? .9 : 1), ry = bh / 2 * (k < .1 && k > -.7 ? .88 : 1.02); if ((x / rx) ** 2 + (y / ry) ** 2 > 1.12 || Math.abs(k) > .97 - (x * x + y * y) * .006) return 0; return pelo(kind, k, y / (bh / 2), x / (bw / 2), h3(a, b, c)); }), corpo);
  // pescoço e cabeça
  const pescoco = G(corpo, 0, bh * U * .22, bl * U * .42), ln = Math.round(T.pesc / U) + 4;
  const pg = kind === 'ted' ? 4 : 5; M(vox(THREE, pg, ln, pg, U, (x, y, z, a, b, c) => { if (x * x + z * z > pg * 1.5) return 0; const n = h3(a, b, c); if (T.col && b === ln - 3) return b === ln - 3 && z > 1.5 && Math.abs(x) < 1 ? 0xffd23a : T.col; if (mari) return Math.abs(x) > 1 && z < 1 && b > 1 ? tom(PT, n) : z > 1 && b < ln - 2 && n > .8 ? RS : tom(BR, n); return pelo(kind, .5, z > 1 ? -.7 : .4, 0, n); }, { oy: -1 }), pescoco); pescoco.rotation.x = kind === 'ted' ? .3 : .5;
  const cabeca = G(pescoco, 0, (ln - 2) * U, .02), [hw, hh, hl] = T.cab;
  M(vox(THREE, hw, hh, hl, UH, (x, y, z, a, b, c) => { if ((x / (hw / 2)) ** 2 + (y / (hh / 2)) ** 2 + (z / (hl / 2)) ** 2 > 1.16) return 0; const n = h3(a, b, c), fr = z > hl * .12;
    if (mari) return fr && Math.abs(x) < (y > 1 ? .6 : 1.6) && y < hh * .4 ? 0xece6da : tom(PT, n);                                                                   // a listra branca, fininha na testa e larga perto do focinho
    if (kind === 'orelha') return fr && y > hh * .2 && y < hh * .36 && Math.abs(Math.abs(x) - 3) < 1.1 ? TN[2] : fr && y < -1 && Math.abs(x) > 3 ? tom(TN, n) : tom(BK, n);   // as "sobrancelhas" e as bochechas cor de caramelo
    return y > hh * .22 && fr ? 0xe6cdb0 : y < -hh * .25 && fr ? 0xe0c0a0 : tom(CA, .3 + n * .6); }, { oy: -3 }), cabeca);
  const cyH = (hh / 2 - 3) * UH, [fw, fh, fl] = T.foc, foc = G(cabeca, 0, cyH - hh * UH * .3, hl * UH * .3);
  M(vox(THREE, fw, fh, fl, UH, (x, y, z, a, b, c) => { const ap = c / fl, w = fw / 2 * (1.02 - ap * (kind === 'ted' ? .45 : .25)); if (Math.abs(x) > w || (b === fh - 1 && Math.abs(x) > w - 1)) return 0; if (c === fl - 1 && b >= fh - 3 && Math.abs(x) < 1.6) return 0x0a0a0c; const n = h3(a, b, c); return mari ? (b === fh - 1 && c < fl * .55 ? 0xe4ddd2 : n > .75 ? 0x747a7e : n > .4 ? 0x454c50 : 0x30363a) : kind === 'orelha' ? tom(TN, n) : n > .4 ? 0xeadbc8 : 0xd8b898; }, { oy: 0, oz: 0 }), foc);
  const boca = G(foc, 0, 0, .02); M(vox(THREE, fw - 2, 1, fl - 2, UH, () => mari ? 0x2a2e30 : kind === 'orelha' ? TN[0] : 0xc9a488, { oy: -1, oz: 0 }), boca); const lingua = M(vox(THREE, 3, 1, 4, UH, () => 0xe07a8a, { oy: -1, oz: 0 }), boca, 0, .012, fl * UH * .5);
  const eb = E.basic({ color: 0x0c0a0c }), ei = E.basic({ color: mari ? 0x9a6238 : kind === 'ted' ? 0x4a2a16 : 0x2a1c14 }), ew = E.basic({ color: 0xffffff }), eg = E.basic({ color: mari ? 0x6a5a50 : kind === 'ted' ? 0x7a4224 : 0x5a4030 }), olhos = [], mat3 = [eb, ei, ew, eg], bx = new THREE.BoxGeometry(1, 1, 1);
  for (const s of [-1, 1]) { const o = G(cabeca, s * hw * UH * .3, cyH + hh * UH * .1, hl * UH * .37); o.rotation.y = s * .42; for (const [m, w, z, x, y] of [[eg, .1, -.006, 0, 0], [ei, .078, .006, 0, 0], [eb, .044, .016, 0, 0], [ew, .02, .024, .014, .018]]) { const k = new THREE.Mesh(bx, m); k.scale.set(w, w * .9, .05); k.position.set(x, y, z); o.add(k); } olhos.push(o); }
  // orelhas
  const orelhas = [-1, 1].map(s => {
    const o = G(cabeca, s * hw * UH * .36, cyH + hh * UH * (kind === 'orelha' ? .28 : .36), -.02);
    if (kind === 'orelha') M(vox(THREE, 12, 21, 2, U, (x, y, z, a, b) => { const k = (20 - b) / 20, l = s > 0 ? a : 11 - a, w = 4 + S(k * PI * .82) * 8; return l < w && k < .98 - (l > 8 ? .12 : 0) ? tom(BK, h3(a, b, 1) * .8 + (z > 0 ? .2 : 0)) : 0; }, { ox: s > 0 ? 0 : -12, oy: -20 }), o);
    else if (kind === 'ted') M(vox(THREE, 7, 12, 2, UH, (x, y, z, a, b) => Math.abs(x) < 3.7 * (1 - (b / 12.5) ** 1.6) + .2 ? (z > 0 && Math.abs(x) < 2.1 - b * .14 ? 0x5a2a14 : tom(CA, h3(a, b, 2) * .6)) : 0, { oy: 0 }), o);
    else {   // as da Marivalda: em pé na base, com a ponta dobrada para o lado
      M(vox(THREE, 8, 5, 2, UH, (x, y, z, a, b) => z > 0 && Math.abs(x) < 2.6 ? 0x3c3032 : tom(PT, h3(a, b, 3)), { oy: 0 }), o); const p = G(o, 0, .155, 0); M(vox(THREE, 8, 7, 2, UH, (x, y, z, a, b) => Math.abs(x) < 4.4 - b * .55 ? tom(PT, .2 + h3(a, b, 4) * .8) : 0, { oy: 0 }), p); o.userData.p = p; }
    return { o, s };
  });
  // patas: coxa e canela, com a pintura de cada um
  const lc = T.perna * .52, pernas = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([s, f]) => {
    const q = G(corpo, s * bw * U * .33, -bh * U * .22, f * bl * U * .36), topo = bh * U * .2, nc = Math.round((lc + topo) / U), nb = Math.max(3, Math.round((T.perna - lc) / U)), gr = f < 0 ? 4 : 3;
    M(vox(THREE, gr, nc, gr + (f < 0 ? 1 : 0), U, (x, y, z, a, b, c) => { const n = h3(a + s, b, c + f); return mari ? (n > .9 ? 0x55585a : tom(BR, n)) : kind === 'orelha' ? (b < 2 ? tom(TN, n) : tom(BK, n)) : tom(CA, .2 + n * .6); }, { oy: -nc + 2 }), q);
    const j = G(q, 0, -(nc - 2) * U + .02, 0);
    M(vox(THREE, 3, nb + 1, 4, U, (x, y, z, a, b, c) => { if (b > 1 && c > 2) return 0; const n = h3(a + s * 3, b, c + f * 5); if (mari) return b < 2 && n > .55 ? 0x3a3e42 : n > .72 ? 0x6a6e70 : tom(BR, n); return kind === 'orelha' ? tom(TN, n) : b < 1 ? 0xe0c0a0 : tom(CA, .1 + n * .5); }, { oy: -nb }), j);
    return { q, j, s, f };
  });
  const rabo = G(corpo, 0, bh * U * .3, -bl * U * .46); M(vox(THREE, 2, 2, T.rabo, U, (x, y, z, a, b, c) => mari ? (c < 2 ? 0xe8e1d5 : tom(PT, h3(a, b, c))) : kind === 'orelha' ? tom(BK, h3(a, b, c)) : tom(CA, h3(a, b, c) * .6), { oz: -T.rabo }), rabo);
  let fase = 0, t = Math.random() * 9; const X = { ag: 0, or: 0, mo: 0, rx: 0, cx: 0 };
  // a altura do chão até o assento, já com a pata no chão
  const alt = Math.round((lc + bh * U * .2) / U - 2) * U - .02 + Math.max(3, Math.round((T.perna - lc) / U)) * U + bh * U * .22; corpo.position.y = alt;
  const topo = alt + bh * U * .46;
  return {
    g, kind, sela: { y: topo, z: -.04 }, alt0: alt, get fase() { return fase; }, partes: { corpo, cabeca, orelhas, pernas, rabo },
    pose(dt, e) {
      const v = Math.abs(e.v || 0), m = v > .3 ? e.marcha || 0 : -1, k = 1 - Math.exp(-dt * 10); t += dt; if (m >= 0) fase += v * dt / T.passo[m];
      const f = fase * 2 * PI, q = S(f), DES = [[0, PI, PI * 1.5, PI * .5], [0, PI, PI, 0], [0, .5, PI * .95, PI * 1.15]][Math.max(0, m)], am = [.42, .68, 1.02][Math.max(0, m)];
      X.ag += ((e.agacha || 0) - X.ag) * (1 - Math.exp(-dt * 16)); X.mo += ((m < 0 ? 0 : 1) - X.mo) * k;
      const pul = m === 2 ? q * .1 : m === 1 ? Math.abs(q) * .055 : m === 0 ? Math.abs(q) * .018 : 0; corpo.position.y = alt + pul - X.ag * T.perna * .38 + (m < 0 ? S(t * 2.4) * .006 : 0);
      X.rx += ((m === 2 ? S(f + .7) * .15 : 0) - X.rx) * Math.min(1, dt * 22); corpo.rotation.set(X.rx, 0, m === 0 ? S(f) * .035 : 0);
      pernas.forEach((p, i) => { const a = f + DES[i], sw = Math.max(0, Math.cos(a)); p.q.rotation.x = -S(a) * am * X.mo + (p.f < 0 ? .1 : -.04) - X.rx - X.ag * (p.f > 0 ? .7 : -.6); p.j.rotation.x = (sw * (m === 2 ? 1.25 : .85) * X.mo + X.ag * (p.f > 0 ? 1.25 : -.9)) * (p.f > 0 ? 1 : .9) + (p.f < 0 ? -.12 : 0); });
      const olha = m < 0 ? S(t * .7) * .4 * (S(t * .23) > 0 ? 1 : .2) : 0; X.cx += ((m === 2 ? -.12 : m < 0 ? S(t * 1.1) * .06 : -.02) - X.cx) * k; cabeca.rotation.set(-pescoco.rotation.x + X.cx - X.rx * .8 + (m === 0 ? S(f * 2) * .05 : 0), olha, mari && m < 0 ? S(t * .37) * .24 : 0);   // a Marivalda entorta a cabeça quando presta atenção
      const ab = m === 2 ? 1 : m < 0 ? .35 + .25 * S(t * 7) : .4; boca.rotation.x = ab * .4; lingua.position.y = .01 + S(t * 9) * .008; lingua.rotation.x = .3 + ab * .3;
      rabo.rotation.set(kind === 'ted' ? 1.15 : m === 2 ? .15 : .7, S(t * (m < 0 ? 11 : 16)) * (m < 0 ? .6 : .3), 0);
      const vento = [.12, .35, .95][Math.max(0, m)] * X.mo; X.or += (vento - X.or) * k;
      for (const { o, s } of orelhas) {
        if (kind === 'orelha') o.rotation.set(-X.or * .55, 0, s * (.2 + X.or * .95 + S(f * 2 - .8) * .42 * X.or + S(t * 1.7) * .03));       // as orelhonas batem como asas no galope
        else if (kind === 'ted') o.rotation.set(-X.or * .55, s * .3, s * -(.5 + X.or * .25 + (m < 0 && S(t * 1.9 + s) > .96 ? .35 : 0)));
        else { o.rotation.set(-X.or * .5, s * .2, s * -(.62 + X.or * .15)); o.userData.p.rotation.set(.35 - X.or * .7, 0, s * -(.75 + S(f * 2) * .3 * X.or + (m < 0 && S(t * 2.3 + s * 2) > .95 ? -.5 : 0))); }
      }
      const pis = t % 3.4 < .12 ? .12 : 1; for (const o of olhos) o.scale.y = pis;
    },
    fim() { g.removeFromParent(); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); mat3.forEach(m => m.dispose()); },
  };
}
