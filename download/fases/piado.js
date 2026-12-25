// O PIADO SUPREMO (v1.4.0): os modelos 3D da batalha do final C, feitos de cubinhos (pixel art em três dimensões).
//   vox(THREE, nx, ny, nz, u, cor) → geometria só com as faces de fora, cor por vértice: um desenho por peça
//   blocos(THREE, lista)           → uma cidade inteira de caixas numa malha só
//   criaPiado(E, pai)              → o chefe: { g, pose(dt, o), bico(v), corpo(v), pisca() }
//   criaMaquina(E)                 → a máquina de goiabas em 1ª pessoa · criaArmas(E) → o que cada amigo arremessa
const FACES = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const CANTO = [[[1, 0, 0], [1, 1, 0], [1, 1, 1], [1, 0, 1]], [[0, 0, 1], [0, 1, 1], [0, 1, 0], [0, 0, 0]], [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], [[0, 1, 0], [1, 1, 0], [1, 0, 0], [0, 0, 0]]];
const ruido = (x, y, z) => { const s = Math.sin(x * 12.99 + y * 78.23 + z * 37.72) * 43758.55; return s - Math.floor(s); };
const paleta = (p, k) => p[Math.max(0, Math.min(p.length - 1, Math.floor(k * p.length)))];
export function vox(THREE, nx, ny, nz, u, cor, o = {}) {
  const V = new Map(), k = (x, y, z) => x + nx * (y + ny * z), pos = [], nor = [], col = [], idx = [], c = new THREE.Color();
  for (let z = 0; z < nz; z++) for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) { const v = cor(x - (nx - 1) / 2, y - (ny - 1) / 2, z - (nz - 1) / 2, x, y, z); if (v) V.set(k(x, y, z), v); }
  const tem = (x, y, z) => x >= 0 && y >= 0 && z >= 0 && x < nx && y < ny && z < nz && V.has(k(x, y, z));
  const ox = o.ox ?? -nx / 2, oy = o.oy ?? -ny / 2, oz = o.oz ?? -nz / 2;
  for (const [i, v] of V) {
    const x = i % nx, y = Math.floor(i / nx) % ny, z = Math.floor(i / nx / ny); c.setHex(v);
    for (let f = 0; f < 6; f++) { const n = FACES[f]; if (tem(x + n[0], y + n[1], z + n[2])) continue; const b = pos.length / 3;
      for (const q of CANTO[f]) { pos.push((x + q[0] + ox) * u, (y + q[1] + oy) * u, (z + q[2] + oz) * u); nor.push(...n); col.push(c.r, c.g, c.b); } idx.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}
// lista de { x, y, z, w, h, d, c, r: [rx, ry, rz] } (y = centro)
export function blocos(THREE, lista) {
  const pos = [], nor = [], col = [], idx = [], c = new THREE.Color(), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3(), t = new THREE.Vector3(), s = new THREE.Vector3(), um = new THREE.Vector3(1, 1, 1);
  for (const b of lista) {
    c.setHex(b.c); e.set(...(b.r || [0, 0, 0])); q.setFromEuler(e); m.compose(t.set(b.x, b.y, b.z), q, um); s.set(b.w, b.h, b.d);
    for (let f = 0; f < 6; f++) { const k = pos.length / 3; for (const v of CANTO[f]) { p.set((v[0] - .5) * s.x, (v[1] - .5) * s.y, (v[2] - .5) * s.z).applyMatrix4(m); pos.push(p.x, p.y, p.z); p.set(...FACES[f]).applyQuaternion(q); nor.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); return g;
}

const PENA = [0x21150f, 0x33221a, 0x4a3226, 0x634534, 0x7a5a43], CREME = [0x8f7350, 0xb0905f, 0xcdac77, 0xe0c794], BICO = [0xb8620f, 0xdc8418, 0xf4a92c, 0xffd05a];
export function criaPiado(E, pai) {
  const { THREE } = E, U = .2, mat = o => E.lam({ vertexColors: true, ...o }), mp = mat(), mb = mat({ emissive: 0x3a1c00 }), M = (g, m, p, x = 0, y = 0, z = 0) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); p.add(k); return k; };
  const g = new THREE.Group(), corpo = new THREE.Group(); g.add(corpo); pai.add(g);
  // o corpo: um ovo de penas, barriga creme em degraus
  M(vox(THREE, 21, 25, 23, U, (x, y, z, a, b, c) => { const ry = 12, k = y / ry, rx = 9.8 * (1 - .22 * k), rz = 10.8 * (1 - .16 * k); if ((x / rx) ** 2 + (y / ry) ** 2 + (z / rz) ** 2 > 1 + (ruido(a, b >> 1, c) - .6) * .16) return 0;
    const n = ruido(a, b >> 1, c), bar = z > 2 && Math.abs(x) < 6.6 - Math.abs(y + 1) * .28 && (b + (Math.abs(a - 10) >> 1)) % 7 !== 0; return bar ? paleta(CREME, .25 + n * .5 + (z - 6) * .05) : paleta(PENA, .3 + n * .45 + y * .018 - ((b + (Math.abs(a - 10) >> 1)) % 5 === 0 ? .25 : 0)); }), mp, corpo);
  // o rabo em leque
  const rabo = new THREE.Group(); rabo.position.set(0, -.9, -1.9); corpo.add(rabo);
  for (let i = -2; i <= 2; i++) { const r = M(vox(THREE, 4, 2, 14, U, (x, y, z, a, b, c) => c < 2 && (a === 0 || a === 3) ? 0 : paleta(PENA, .2 + ruido(a, i, c >> 1) * .3 + (c % 5 === 0 ? .35 : 0)), { oz: -14 }), mp, rabo); r.rotation.set(.35, i * .3, 0); }
  // o pescoço comprido, em três nós, e a cabeça (sem rosto de gente: agora é bicho inteiro)
  const nos = []; let no = corpo; for (let i = 0; i < 3; i++) { const n = new THREE.Group(); n.position.set(0, i ? .82 : 1.75, i ? .1 : 1); no.add(n); M(vox(THREE, 9 - i, 6, 9 - i, U, (x, y, z, a, b, c) => { const r = 4.3 - i * .5; return x * x + z * z > r * r ? 0 : paleta(PENA, .15 + ruido(a + i, b, c) * .5 + (z > 1.5 ? .25 : 0)); }, { oy: 0 }), mp, n); nos.push(n); no = n; }
  const cabeca = new THREE.Group(); cabeca.position.set(0, .95, .12); no.add(cabeca);
  M(vox(THREE, 13, 12, 13, U, (x, y, z, a, b, c) => { if ((x / 6.3) ** 2 + (y / 5.8) ** 2 + (z / 6.4) ** 2 > 1) return 0; if (y > 2.6 - (z > 2 ? -1 : 0)) return paleta([0x120b0a, 0x1d1311, 0x2a1c17], ruido(a, b, c)); return paleta(PENA, .4 + ruido(a, b, c) * .45); }, { oy: 0 }), mp, cabeca);
  for (let i = -1; i <= 1; i++) { const t = M(vox(THREE, 2, 7 - Math.abs(i) * 2, 2, U, (x, y, z, a, b) => paleta([0x120b0a, 0x3a1410, 0x8a2418], b / 7), { oy: 0 }), mp, cabeca, i * .5, 2.1, -.2); t.rotation.set(-.5, 0, -i * .4); }   // a crista
  // olhos acesos: dois grandes e quatro que não deviam estar ali
  const olho = E.basic({ color: 0xfff0a8, fog: false }), pup = E.basic({ color: 0x0a0406 }), olhos = [];
  for (const [x, y, z, r] of [[1.02, 1.45, .72, .42], [-1.02, 1.45, .72, .42], [.52, 2.02, .98, .16], [-.52, 2.02, .98, .16], [1.2, .72, .3, .14], [-1.2, .72, .3, .14]]) { const o = M(new THREE.BoxGeometry(r * .5, r * 1.5, r * 1.5), olho, cabeca, x, y, z), s = Math.sign(x); M(new THREE.BoxGeometry(r * .3, r * .7, r * .7), pup, o, s * r * .2, 0, r * .25); olhos.push(o); }
  // o bico de verdade: em cima com gancho, embaixo mais curto, língua dentro
  const bs = new THREE.Group(), bi = new THREE.Group(); bs.position.set(0, 1.05, 1.05); bi.position.set(0, .95, 1.05); cabeca.add(bs, bi);
  M(vox(THREE, 9, 9, 13, U, (x, y, z, a, b, c) => { const l = c / 12, w = 4.4 * (1 - l * .82), topo = 7.6 - l * l * 4.2, base = c > 9 ? 3.2 - (c - 9) * 1.5 : 3; if (Math.abs(x) > w || b > topo - Math.abs(x) * .7 || b < base) return 0; if (c === 4 && b === 6 && Math.abs(x) === 2) return 0x2a1206; return paleta(BICO, .15 + (b - 3) * .15 + ruido(a, b, c) * .2 - l * .1); }, { oy: -3, oz: 0 }), mb, bs);
  M(vox(THREE, 7, 3, 10, U, (x, y, z, a, b, c) => { const w = 3.4 * (1 - c / 12); return Math.abs(x) > w || (b === 0 && c > 7) ? 0 : b === 2 && Math.abs(x) < w - 1 ? 0x9a1c24 : paleta(BICO, .1 + b * .14 + ruido(a, b, c) * .2); }, { oy: -3, oz: 0 }), mb, bi);
  const brilho = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.canvasTex(32, 32, c => { const r = c.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,240,170,.95)'); r.addColorStop(.35, 'rgba(255,150,40,.45)'); r.addColorStop(1, 'rgba(255,80,20,0)'); c.fillStyle = r; c.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); brilho.position.set(0, 1, 2.6); brilho.visible = false; cabeca.add(brilho);
  // as asas: duas partes, penas compridas recortadas na borda de trás
  const asas = [-1, 1].map(s => {
    const a = new THREE.Group(), b = new THREE.Group(); a.position.set(s * 1.65, 1, .1); corpo.add(a);
    const geo = (n, fora) => vox(THREE, n, 3, 21, U, (x, y, z, i, j, c) => { const k = s > 0 ? i : n - 1 - i, t = (fora ? 13 + k * .45 - (k > n - 5 ? (k - n + 5) * 2.4 : 0) : 15 - k * .12) + (k % 3) * -1.6, f = 20 - c; if (f > t || (j === 2 && f > 6) || (j === 0 && f < 2)) return 0; const n2 = ruido(k, j, c >> 1); return paleta(PENA, f < 5 ? .55 + n2 * .4 : (k % 3 === 0 ? .05 : .25) + n2 * .25 + (f > t - 2 ? .4 : 0)); }, { ox: s > 0 ? 0 : -n, oy: -1.5, oz: -18 });
    M(geo(14, false), mp, a); b.position.set(s * 2.8, 0, 0); a.add(b); M(geo(18, true), mp, b); return { a, b, s };
  });
  // pernas e garras
  const pernas = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .95, -2, .1); corpo.add(p);
    M(vox(THREE, 7, 12, 11, U, (x, y, z, a, b, c) => { if (b >= 9) return x * x + (z + .5) ** 2 < 8 ? paleta(PENA, .4 + ruido(a, b, c) * .3) : 0; if (b > 1) return Math.abs(x) < 1.1 && Math.abs(z) < 1.1 ? paleta(BICO, (b % 3) * .2) : 0; const d = Math.abs(x) < .6 ? c < 11 : Math.abs(Math.abs(x) - Math.max(0, z) * .6) < .8 && z > 0 && c < 10; return d && (b === 0 || c < 9) ? (c > 8 ? 0x1c1210 : paleta(BICO, .3 + ruido(a, b, c) * .3)) : 0; }, { oy: -12 }), mp, p); return p; });
  const est = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(vox(THREE, 3, 3, 1, .13, (x, y) => Math.abs(x) + Math.abs(y) < 1.5 ? 0xffe04a : 0), E.basic({ vertexColors: true, fog: false })); m.visible = false; g.add(m); return m; });
  let flash = 0, t = 0; const A = { asa: 0, abre: 0, tomba: 0, inc: 0, pern: 0, cab: 0, brilha: 0 };
  return {
    g, partes: { corpo, cabeca, asas, pernas, nos, bs, bi }, A,
    bico: v => bi.getWorldPosition(v).addScaledVector(new THREE.Vector3(0, .05, 1).transformDirection(cabeca.matrixWorld), 1.05), cabeca: v => cabeca.getWorldPosition(v).setY(v.y + 1), corpo: v => corpo.getWorldPosition(v),
    pisca() { flash = .1; },
    // o: { voa 0..1, abre 0..1, tonto, mira -1..1 (inclinação da cabeça), freq, mergulha, fala }
    pose(dt, o) {
      t += dt; const k = Math.min(1, dt * 7), vai = (n, v) => { A[n] += (v - A[n]) * k; };
      vai('asa', o.voa); vai('abre', o.tonto ? .55 : o.abre || 0); vai('tomba', o.tonto ? 1 : 0); vai('inc', o.mergulha ? .75 : o.voa ? .28 : 0); vai('pern', o.voa ? 1 : 0); vai('cab', o.cab || 0); vai('brilha', o.brilha ? 1 : 0);
      const f = o.freq || 6, bat = Math.sin(t * f), res = Math.sin(t * 2.2) * .04;
      for (const w of asas) { const voa = o.mergulha ? .1 + bat * .06 : bat * .62 + .12, dobr = -1.15 + Math.sin(t * 1.7) * .03 + (o.tonto ? .75 + Math.sin(t * 9) * .05 : 0); w.a.rotation.z = w.s * (dobr * (1 - A.asa) + voa * A.asa); w.a.rotation.y = w.s * (o.mergulha ? .55 : 0) * A.asa; w.b.rotation.z = w.s * ((1 - A.asa) * (o.tonto ? .3 : -.55) + A.asa * (Math.sin(t * f - .9) * .5)); }
      corpo.position.y = 4.35 * (1 - A.tomba) + 2.15 * A.tomba + bat * -.22 * A.asa; corpo.rotation.set(A.inc + A.tomba * 1.0, 0, A.tomba * .28 + Math.sin(t * 1.3) * .03 * A.asa); corpo.scale.set(1 + res, 1 - res * .6, 1 + res);
      const nz = [.42, .1, -.34]; nos.forEach((n, i) => { n.rotation.x = nz[i] + A.inc * .16 + A.tomba * (i ? .25 : .1) + A.cab * (A.cab > 0 ? .34 : .16) + Math.sin(t * 1.9 + i) * .05; n.rotation.z = Math.sin(t * 1.1 + i * .8) * .06 * (1 + A.tomba * 2); });
      cabeca.rotation.set(-.12 - A.inc * .85 - A.cab * (A.cab > 0 ? .62 : -.3) - A.tomba * .7, 0, o.tonto ? Math.sin(t * 3) * .25 : Math.sin(t * .9) * .12);   // tique de passarinho: a cabeça nunca fica reta
      const fala = o.fala ? Math.abs(Math.sin(t * 11)) * .35 : 0; bs.rotation.x = -(A.abre + fala) * .32; bi.rotation.x = (A.abre + fala) * .62;
      pernas.forEach((p, i) => { p.rotation.x = A.pern * .95 + A.tomba * -1.2 + (o.voa ? Math.sin(t * 2 + i) * .1 : 0); }); rabo.rotation.x = Math.sin(t * 2.6) * .1 + A.inc * .3;
      brilho.visible = A.brilha > .05; brilho.scale.setScalar((3.4 + Math.sin(t * 9) * .5) * A.brilha); if (flash > 0) flash -= dt; mb.emissive.setHex(flash > 0 ? 0xc8b090 : A.brilha > .3 ? 0x8a4200 : 0x3a1c00); olho.color.setHex(o.furia ? 0xff5a3a : 0xfff0a8);
      est.forEach((m, i) => { m.visible = !!o.tonto; if (m.visible) { const a = t * 3 + i * 1.257; cabeca.getWorldPosition(m.position); g.worldToLocal(m.position); m.position.x += Math.cos(a) * 1.9; m.position.z += Math.sin(a) * 1.9; m.position.y += 2.2 + Math.sin(a * 2) * .15; m.rotation.y = -g.rotation.y + a; } });
    },
  };
}

// a máquina de goiabas do Mago e do Macaco: tambor de vidro, cano, manivela e a mão de quem segura
export function criaMaquina(E) {
  const { THREE } = E, m = E.lam({ vertexColors: true, emissive: 0x1a1410 }), g = new THREE.Group(), u = .017, B = [0x5a3a22, 0x74502e, 0x8f683c], F = [0x3a3f4a, 0x515866, 0x6d7686];
  const add = (geo, x, y, z, p = g) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); p.add(k); return k; };
  add(vox(THREE, 7, 8, 18, u, (x, y, z, a, b, c) => Math.abs(x) > 3 - (b === 0 || b === 7 ? 1 : 0) ? 0 : b === 4 && c % 5 === 2 ? 0xe0b040 : paleta(B, ruido(a, b, c >> 2) * .8 + b * .03)), 0, 0, 0);
  const cano = add(vox(THREE, 7, 7, 14, u, (x, y, z, a, b, c) => { const d = Math.hypot(x, y), r = c < 3 ? 3.6 : 2.7; return d > r || (d < 1.6 && c < 12) ? 0 : c < 3 ? paleta([0xb8923a, 0xe0b850, 0xffdc80], ruido(a, b, c)) : paleta(F, .2 + y * .1 + ruido(a, b, c) * .3); }), 0, .012, -.25);
  add(vox(THREE, 9, 9, 9, u, (x, y, z, a, b, c) => { const d = Math.hypot(x, y * .9, z); if (d > 4.4) return 0; if (Math.abs(y) > 3.4) return 0xc8a040; return paleta([0xc8506a, 0xe8708a, 0xff9ab0, 0x9ac850], ruido(a, b, c)); }), 0, .13, .03);
  add(vox(THREE, 5, 3, 5, u, () => 0x9a7430), 0, .21, .03);
  const man = new THREE.Group(); man.position.set(.075, .01, .06); g.add(man); add(vox(THREE, 1, 6, 1, u, (x, y, z, a, b) => b > 4 ? 0xb03020 : 0x9aa0ac, { oy: 0 }), 0, 0, 0, man);
  const c = E.avatar && E.avatar.corpo ? E.avatar.corpo() : null, pele = new THREE.Color((c && c.pele) || '#e8b48c').getHex(), manga = new THREE.Color((c && E.avatar.manga()) || '#3a4a6a').getHex();
  add(vox(THREE, 6, 6, 14, u, (x, y, z, a, b, k) => k > 4 ? (Math.hypot(x, y) < 3 ? manga : 0) : Math.abs(x) < 2.6 ? pele : 0), .01, -.1, .17); add(vox(THREE, 5, 5, 12, u, (x, y, z, a, b, k) => k > 4 ? (Math.hypot(x, y) < 2.6 ? manga : 0) : pele), -.09, -.075, -.03).rotation.set(.35, -.55, 0);
  g.scale.setScalar(.62); g.visible = false; E.add(g); let coice = 0, gira = 0; const v = new THREE.Vector3();
  return { g, tiro() { coice = 1; }, boca: o => o.set(0, .012, -.38).applyMatrix4(g.matrixWorld),
    tick(dt, ver) { coice = Math.max(0, coice - dt * 9); gira += dt * (coice > 0 ? 24 : .6); man.rotation.x = gira; cano.position.z = -.25 + coice * .03; g.visible = ver; if (!ver) return; const cam = E.camera, b = E.player.bob || 0;
      v.set(.19 + Math.sin(b * .5) * .008, -.17 + Math.abs(Math.sin(b * .5)) * .01, -.46 + coice * .05).applyQuaternion(cam.quaternion); g.position.copy(cam.position).add(v); g.quaternion.copy(cam.quaternion); g.rotateX(coice * .07 + .03); g.rotateY(.06); g.updateMatrixWorld(); } };
}

// o que voa pela praça: desenhos de 16×16 em sprites
export function criaArmas(E) {
  const { THREE } = E, d = (f, s = .7) => ({ m: new THREE.SpriteMaterial({ map: E.canvasTex(16, 16, f), transparent: true, alphaTest: .3 }), s }), r = (g, c, ...a) => { g.fillStyle = c; for (let i = 0; i < a.length; i += 4) g.fillRect(a[i], a[i + 1], a[i + 2], a[i + 3]); };
  const vidro = (a, b) => g => { r(g, '#e8f4ff', 6, 1, 4, 5, 4, 6, 8, 8); r(g, a, 5, 8, 6, 6); r(g, b, 6, 9, 2, 2, 9, 12, 1, 1); r(g, '#8a5a2e', 6, 0, 4, 2); };
  return {
    espeto: d(g => { for (let i = 0; i < 15; i++) r(g, '#d8b080', i, 15 - i, 1, 1); r(g, '#8a3a1a', 3, 9, 4, 4, 7, 5, 4, 4); r(g, '#c8602a', 4, 9, 2, 2, 8, 5, 2, 2); r(g, '#5aa03a', 6, 8, 2, 2); }, .9),
    bone: d(g => { r(g, '#d5922e', 3, 4, 8, 6); r(g, '#e4a53b', 4, 3, 6, 5, 9, 8, 6, 3); r(g, '#000', 3, 10, 12, 1, 2, 5, 1, 5); }, .8), ouro: d(g => { r(g, '#8a5a08', 2, 5, 12, 7); r(g, '#ffd23a', 3, 5, 10, 5); r(g, '#fff2a0', 4, 6, 5, 1); }, .7),
    pocao: d(vidro('#6ad040', '#d8ffb0'), .7), magia: d(vidro('#8b5bd6', '#e2d2ff'), .8), livro: d(g => { r(g, '#2a5a3a', 2, 3, 12, 10); r(g, '#efe7cf', 3, 4, 10, 8); r(g, '#4a8a5a', 2, 3, 5, 10); r(g, '#ffe9a8', 3, 6, 3, 2); }, .75),
    tenis: d(g => { r(g, '#f2f0ea', 2, 5, 5, 6, 6, 7, 8, 4); r(g, '#3b2a20', 1, 11, 14, 2); r(g, '#9fd8ff', 6, 7, 3, 1, 4, 5, 2, 1); }, .8), acerola: d(g => { r(g, '#b0201a', 4, 5, 8, 8); r(g, '#e8402a', 5, 5, 5, 5); r(g, '#4a9a3a', 7, 2, 3, 3); }, .5),
    confete: d(g => { ['#5ac8fa', '#ff5fa2', '#ffe04a', '#9fe3aa'].forEach((c, i) => r(g, c, (i * 5) % 13, (i * 7) % 12, 3, 3, (i * 9 + 4) % 14, (i * 3 + 6) % 14, 2, 2)); }, 1), aura: d(g => { r(g, '#ffe9a8', 5, 2, 6, 12, 2, 5, 12, 6); r(g, '#fff', 6, 5, 4, 6); }, .9),
    bolsa: d(g => { r(g, '#6a3a1a', 5, 1, 6, 1, 4, 2, 1, 4, 11, 2, 1, 4); r(g, '#8a4a22', 2, 6, 12, 8); r(g, '#e0b040', 7, 8, 2, 2); }, .8),
    goiaba: d(g => { r(g, '#9ac850', 4, 3, 8, 10, 3, 5, 10, 6); r(g, '#e8708a', 5, 5, 6, 6); r(g, '#ffd0d8', 6, 6, 2, 2); }, .34), dourada: d(g => { r(g, '#c88a10', 4, 3, 8, 10, 3, 5, 10, 6); r(g, '#ffd23a', 5, 4, 6, 8); r(g, '#fff8c0', 6, 5, 2, 2); }, .8),
  };
}
