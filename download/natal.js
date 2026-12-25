// Decoração de Natal: aplicada por cima de cada fase depois que ela é montada.
// Nada aqui tem colisão, então missões e puzzles continuam iguais.
// v1.3.0: tem temporada (1º de dezembro a 6 de janeiro, Dia de Reis) e uma opção no menu. ?natal liga e ?semnatal desliga, para testes.
import * as THREE from 'three';

export function natalLigado(OPT = {}) {
  const q = new URLSearchParams(location.search);
  if (q.has('semnatal')) return false; if (q.has('natal')) return true;
  if (OPT.natal === 'sim') return true; if (OPT.natal === 'nao') return false;
  const d = new Date(), m = d.getMonth(); return m === 11 || (m === 0 && d.getDate() <= 6);
}
// a árvore do Passarex é a fase de furtividade: pinheiro aceso e presente no chão entregavam o clima
const SEM_ENFEITE = new Set(['arvore']);

const CORES = [0xff3b30, 0x34d058, 0xffd60a, 0x3aa0ff, 0xff7ad9];
const G = {
  cone: new THREE.ConeGeometry(1, 1, 8), cil: new THREE.CylinderGeometry(1, 1, 1, 6),
  bola: new THREE.IcosahedronGeometry(1, 0), neve: new THREE.IcosahedronGeometry(1, 1), cubo: new THREE.BoxGeometry(1, 1, 1),
};

const floco = E => E.canvasTex(8, 8, g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(4, 4, 3.4, 0, 7); g.fill(); });

// neve e pisca-pisca por cima da tela das lutas
function enfeitaLuta() {
  if (document.getElementById('natalCss')) return;
  const st = document.createElement('style'); st.id = 'natalCss';
  const p = (x, y, r) => `radial-gradient(circle at ${x}px ${y}px,#fff ${r}px,transparent ${r + 1}px)`;
  st.textContent = `#chefao::after{content:'';position:absolute;inset:0;pointer-events:none;opacity:.7;background-image:${p(20, 30, 2)},${p(90, 110, 1.5)},${p(150, 60, 2.5)},${p(60, 170, 1.5)};background-size:190px 200px;animation:natalNeve 5s linear infinite}
    #chefao::before{content:'';position:absolute;left:0;right:0;top:0;height:14px;pointer-events:none;z-index:1;background:radial-gradient(circle at 12px 7px,#ff3b30 5px,transparent 6px),radial-gradient(circle at 36px 7px,#34d058 5px,transparent 6px),radial-gradient(circle at 60px 7px,#ffd60a 5px,transparent 6px),radial-gradient(circle at 84px 7px,#3aa0ff 5px,transparent 6px);background-size:96px 14px;animation:natalPisca 1s steps(2) infinite}
    @keyframes natalNeve{to{background-position:190px 400px}} @keyframes natalPisca{50%{opacity:.45}}`;
  document.head.appendChild(st);
}

export function decorar(E, L) {
  if (!natalLigado(E.OPT)) return;
  enfeitaLuta();
  if (SEM_ENFEITE.has(L.id)) return;
  let sm = 2512;
  const R = () => (sm = (sm * 16807) % 2147483647) / 2147483647;
  const mats = {};
  const lam = c => mats['l' + c] || (mats['l' + c] = E.lam({ color: c, emissive: c, emissiveIntensity: .25 }));
  const luz = c => mats['b' + c] || (mats['b' + c] = E.basic({ color: c, fog: false }));
  let feitas = [];   // as peças paradas: no fim viram poucas malhas (junta). Antes cada lâmpada era um objeto: 85% das chamadas de desenho da avenida
  const peca = (pai, geo, mat, x, y, z, sx, sy = sx, sz = sx) => {
    const m = new THREE.Mesh(G[geo], mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); pai.add(m); if (feitas) feitas.push(m); return m;
  };
  const piscas = [];   // [material, fase]
  const matPisca = i => {
    const k = 'p' + (i % CORES.length);
    if (!mats[k]) { mats[k] = E.basic({ color: CORES[i % CORES.length], fog: false }); piscas.push([mats[k], new THREE.Color(CORES[i % CORES.length]), i % CORES.length]); }
    return mats[k];
  };

  /* ---------- enfeites ---------- */
  function arvore(h) {
    const g = new THREE.Group();
    peca(g, 'cil', lam(0x6b4226), 0, h * .08, 0, h * .05, h * .16, h * .05);
    for (let i = 0; i < 3; i++) {
      const r = h * (.3 - i * .07), a = h * .36, y = h * (.3 + i * .22);
      peca(g, 'cone', lam(0x1f7a3d), 0, y, 0, r, a, r);
      for (let k = 0; k < 6; k++) { const t = k / 6 * 6.283 + i; peca(g, 'bola', matPisca(k + i), Math.cos(t) * r * .72, y - a * .3, Math.sin(t) * r * .72, h * .028); }
    }
    peca(g, 'bola', luz(0xffe45c), 0, h * .96, 0, h * .065);
    return g;
  }
  function presente() {
    const g = new THREE.Group(), n = 1 + (R() * 3 | 0);
    for (let i = 0; i < n; i++) {
      const s = .16 + R() * .14, c = CORES[R() * 5 | 0], p = new THREE.Group();
      peca(p, 'cubo', lam(c), 0, s / 2, 0, s); const f = lam(c === 0xffd60a ? 0xd0201a : 0xffe9a8);
      peca(p, 'cubo', f, 0, s / 2, 0, s * 1.04, s * 1.04, s * .18); peca(p, 'cubo', f, 0, s / 2, 0, s * .18, s * 1.04, s * 1.04);
      peca(p, 'bola', f, 0, s * 1.08, 0, s * .17);
      p.position.set((i - (n - 1) / 2) * .26, 0, (R() - .5) * .2); p.rotation.y = R() * 3; g.add(p);
    }
    return g;
  }
  function boneco() {
    const g = new THREE.Group(), b = lam(0xeef4ff);
    peca(g, 'neve', b, 0, .27, 0, .3); peca(g, 'neve', b, 0, .68, 0, .22); peca(g, 'neve', b, 0, 1.01, 0, .16);
    peca(g, 'cil', lam(0xd0201a), 0, .85, 0, .17, .07, .17);
    const n = peca(g, 'cone', lam(0xff8a1c), 0, 1.0, .22, .035, .16, .035); n.rotation.x = Math.PI / 2;
    for (const x of [-.06, .06]) peca(g, 'bola', lam(0x111111), x, 1.07, .14, .022);
    peca(g, 'cil', lam(0x16161c), 0, 1.15, 0, .17, .025, .17); peca(g, 'cil', lam(0x16161c), 0, 1.25, 0, .11, .19, .11);
    return g;
  }
  function bengala() {
    const g = new THREE.Group();
    for (let i = 0; i < 8; i++) peca(g, 'cil', lam(i % 2 ? 0xffffff : 0xd0201a), 0, .08 + i * .15, 0, .04, .15, .04);
    for (let i = 1; i <= 4; i++) { const a = i / 4 * Math.PI; peca(g, 'bola', lam(i % 2 ? 0xd0201a : 0xffffff), .13 - Math.cos(a) * .13, 1.22 + Math.sin(a) * .13, 0, .055); }
    return g;
  }
  let nLuz = 0;
  function fio(pai, a, b, caida = .18) {
    const n = Math.max(3, Math.ceil(a.distanceTo(b) / .22)), pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n, p = a.clone().lerp(b, k); p.y -= Math.sin(k * Math.PI) * caida; pts.push(p); if (i < n) peca(pai, 'bola', matPisca(nLuz++), p.x, p.y - .04, p.z, .035); }
    fios.push([pai, pts]);
  }
  const fios = [];   // [pai, pontos] de cada fio de luz

  /* ---------- junta as peças paradas: uma malha por tipo de material em cada trecho ---------- */
  function junta() {
    const raizes = new Set([L.group, ...(L.trechos || []).map(t => t.g)]), lotes = new Map();
    const raizDe = o => { while (o && !raizes.has(o)) o = o.parent; return o || L.group; };
    const inv = new THREE.Matrix4(), M = new THREE.Matrix4(), N = new THREE.Matrix3(), v = new THREE.Vector3();
    L.group.updateMatrixWorld(true);
    for (const m of feitas) {
      const r = raizDe(m.parent), pinta = m.material.isMeshLambertMaterial, tipo = pinta ? 'e' + m.material.emissiveIntensity : m.material.uuid, k = r.uuid + tipo;
      if (!lotes.has(k)) lotes.set(k, { r, pinta, mat: m.material, p: [], n: [], c: [], i: [] });
      const g = lotes.get(k), pos = m.geometry.attributes.position, nor = m.geometry.attributes.normal, ix = m.geometry.index, base = g.p.length / 3, cor = m.material.color;
      M.multiplyMatrices(inv.copy(r.matrixWorld).invert(), m.matrixWorld); N.getNormalMatrix(M);
      for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i).applyMatrix4(M); g.p.push(v.x, v.y, v.z);
        v.fromBufferAttribute(nor, i).applyMatrix3(N).normalize(); g.n.push(v.x, v.y, v.z); if (pinta) g.c.push(cor.r, cor.g, cor.b);
      }
      for (let i = 0; i < (ix ? ix.count : pos.count); i++) g.i.push(base + (ix ? ix.getX(i) : i));
      m.removeFromParent();
    }
    for (const g of lotes.values()) {
      const geo = new THREE.BufferGeometry(); let mat = g.mat;
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); geo.setIndex(g.i);
      if (g.pinta) {   // a cor (e o brilho próprio, que é a mesma cor) vem do vértice: um material só para todas
        const forca = g.mat.emissiveIntensity.toFixed(3); geo.setAttribute('color', new THREE.Float32BufferAttribute(g.c, 3));
        mat = E.lam({ vertexColors: true }); const antes = mat.onBeforeCompile; mat.customProgramCacheKey = () => 'natal' + forca;
        mat.onBeforeCompile = sh => { antes(sh); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * ' + forca + ';'); };
      }
      const m = new THREE.Mesh(geo, mat); m.userData.sombra = g.pinta; g.r.add(m);
    }
    const cabos = new Map();
    for (const [pai, pts] of fios) { if (!cabos.has(pai)) cabos.set(pai, []); const c = cabos.get(pai); for (let i = 1; i < pts.length; i++) c.push(pts[i - 1], pts[i]); }
    const matFio = new THREE.LineBasicMaterial({ color: 0x14401f });
    for (const [pai, pts] of cabos) pai.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), matFio));
    feitas = null;
  }

  /* ---------- presépio na catedral (com respeito: lá dentro não entra gorro, neve nem outro enfeite) ---------- */
  const sagrado = (x, z) => !!(L.zonaCalma && L.zonaCalma(x, z));
  if (L.id === 'centro') presepio(3.35, -29.55, .35);   // no presbitério da catedral, à direita do altar
  function presepio(x, z, y) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = -.28; L.group.add(g);
    const cor = c => mats['s' + c] || (mats['s' + c] = E.lam({ color: c, emissive: c, emissiveIntensity: .18 }));
    const madeira = cor(0x6b4a2c), palha = cor(0xd9b45a), pele = cor(0xd9a985);
    peca(g, 'cubo', palha, 0, .02, 0, 2.1, .04, 1.1);
    // estábulo
    for (const px of [-.95, .95]) for (const pz of [-.45, .3]) peca(g, 'cubo', madeira, px, .62, pz, .08, 1.2, .08);
    peca(g, 'cubo', cor(0x4a3220), 0, .62, -.5, 1.95, 1.2, .05);
    for (const s of [-1, 1]) { const t = peca(g, 'cubo', madeira, s * .53, 1.4, -.08, 1.2, .07, 1.0); t.rotation.z = -s * .36; }
    // estrela de Belém
    const ouro = luz(0xffe45c);
    peca(g, 'bola', ouro, 0, 1.86, .32, .1);
    for (const [w, h] of [[.46, .035], [.035, .46]]) peca(g, 'cubo', ouro, 0, 1.86, .32, w, h, .03);
    // manjedoura com o Menino Jesus
    for (const s of [-1, 1]) { const p = peca(g, 'cubo', madeira, s * .15, .13, .18, .05, .3, .26); p.rotation.z = s * .5; }
    peca(g, 'cubo', madeira, 0, .25, .18, .46, .1, .28); peca(g, 'cubo', palha, 0, .31, .18, .42, .05, .25);
    peca(g, 'neve', cor(0xf6f2e8), -.03, .37, .18, .15, .065, .08); peca(g, 'neve', pele, .13, .39, .18, .062);
    const aureola = new THREE.Mesh(new THREE.TorusGeometry(.085, .01, 5, 14), ouro); aureola.position.set(.14, .4, .12); g.add(aureola);
    // Maria e José
    const pessoa = (px, h, manto, veu) => {
      const p = new THREE.Group(); p.position.set(px, .04, .03); p.rotation.y = -px * .9; g.add(p);
      peca(p, 'cone', cor(manto), 0, h * .38, 0, h * .26, h * .76, h * .22);
      peca(p, 'neve', pele, 0, h * .78, .02, h * .12);
      peca(p, 'neve', cor(veu), 0, h * .82, -.025, h * .14, h * .135, h * .12);
      peca(p, 'bola', pele, 0, h * .55, h * .17, h * .045);
      return p;
    };
    pessoa(-.46, .76, 0x2f56a8, 0xe9eef8);
    const jose = pessoa(.48, .9, 0x7a4f2e, 0x5a3b22);
    peca(jose, 'cubo', madeira, .22, .45, .08, .03, .9, .03);
    // o boi e o burrinho
    const bicho = (px, c, orelha) => {
      const b = new THREE.Group(); b.position.set(px, .04, -.27); b.rotation.y = -Math.sign(px) * .85; g.add(b);
      peca(b, 'neve', cor(c), 0, .25, 0, .17, .15, .25); peca(b, 'neve', cor(c), 0, .43, .24, .11, .11, .13);
      for (const sx of [-1, 1]) { peca(b, 'cone', cor(orelha), sx * .08, .57, .22, .025, .13, .025); for (const sz of [-.12, .12]) peca(b, 'cil', cor(c), sx * .09, .07, sz, .03, .16, .03); }
    };
    bicho(-.68, 0x8a5a38, 0xeadfc4); bicho(.7, 0x8d8a86, 0x6e6a66);
    const l = new THREE.PointLight(0xffd890, 2.2, 3, 1.5); l.position.set(0, 1.05, .45); g.add(l);
    E.interact(E.hitbox(1.9, 1.3, 1, x, y + .65, z), { label: () => E.state.dlg ? '' : '[E] Presépio', act: () => E.say('(O presépio: Maria, José e o Menino Jesus na manjedoura. Feliz Natal.)', 6) });
  }

  /* ---------- gorro de Papai Noel nos personagens (figurinhas) ---------- */
  const semGorro = new Set(L.billboards);
  function gorro(grp) {
    if (grp.userData.semGorro) return true;   // já tem chapéu próprio (o de festa do El Larenjo)
    { const w = grp.getWorldPosition(new THREE.Vector3()); if (sagrado(w.x, w.z)) return true; }
    const m = grp.children.find(c => c.isMesh && c.material.map && c.geometry.parameters && c.geometry.parameters.height);
    if (!m) return true;
    const img = m.material.map.image, W = img && img.width, H = img && img.height;
    const { width: pw, height: ph } = m.geometry.parameters;
    if (!W || ph < .45) return !!W;
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, W, H).data, op = (x, y) => d[(y * W + x) * 4 + 3] > 127;
    let topo = -1;
    for (let y = 0; y < H && topo < 0; y++) for (let x = 0; x < W; x++) if (op(x, y)) { topo = y; break; }
    if (topo < 0) return false;   // desenho ainda carregando: tenta de novo
    let x0 = W, x1 = 0;
    for (let y = topo; y < Math.min(H, topo + H * .13); y++) for (let x = 0; x < W; x++) if (op(x, y)) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); }
    if (topo === 0 && x1 - x0 > W * .9) return true;   // quadro ou placa, não é personagem
    const r = Math.min(Math.max((x1 - x0) / W * pw * .34, ph * .075), ph * .15);
    const h = new THREE.Group();
    peca(h, 'cone', lam(0xd0201a), 0, r * .9, 0, r * .85, r * 1.8, r * .85);
    peca(h, 'cil', lam(0xffffff), 0, 0, 0, r, r * .42, r);
    peca(h, 'neve', lam(0xffffff), 0, r * 1.82, 0, r * .3);
    h.position.set(m.position.x + ((x0 + x1) / 2 / W - .5) * pw, m.position.y + (.5 - topo / H) * ph - r * .35, m.position.z + .02);
    h.rotation.z = -.14; grp.add(h);
    return true;
  }

  /* ---------- onde dá pra andar: espalha a partir do começo e enfeita as beiradas ---------- */
  L.group.updateMatrixWorld(true);
  const solidos = [];
  L.group.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.material && !o.material.transparent) solidos.push(o); });
  const ray = new THREE.Raycaster(), cima = new THREE.Vector3(0, 1, 0);
  const bate = (o, dir, far) => { ray.set(o, dir); ray.far = far; ray.camera = E.camera; try { return ray.intersectObjects(solidos, false)[0]; } catch (e) { return null; } };
  const teto = (x, y, z) => bate(new THREE.Vector3(x, y + 1.7, z), cima, 4.5);

  function enfeita(pai, origem, sementes, andavel, chao) {
    const P = .5, visto = new Set(), fila = [], beira = [];
    const poe = (i, j) => { const k = i + ',' + j; if (!visto.has(k)) { visto.add(k); fila.push([i, j]); } };
    for (const [x, z] of sementes) poe(Math.round(x / P), Math.round(z / P));
    for (let n = 0; n < fila.length && n < 9000; n++) {
      const [i, j] = fila[n]; let fx = 0, fz = 0;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (andavel((i + di) * P, (j + dj) * P)) poe(i + di, j + dj); else { fx += di; fz += dj; }
      }
      if ((fx || fz) && andavel(i * P, j * P) && !(L.semNatal && L.semNatal(i * P, j * P))) beira.push({ x: i * P, z: j * P, fx: Math.sign(fx), fz: Math.sign(fz) });
    }
    for (let i = beira.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [beira[i], beira[j]] = [beira[j], beira[i]]; }
    const livre = (p, usados, d) => usados.every(q => Math.hypot(p.x - q.x, p.z - q.z) > d)
      && !sagrado(p.x, p.z)
      && Math.hypot(p.x - L.spawn.x, p.z - L.spawn.z) > 1.7
      && L.interactables.every(o => { const w = o.getWorldPosition(new THREE.Vector3()); return Math.hypot(p.x - w.x, p.z - w.z) > 1.1; });
    const coloca = (obj, x, y, z) => { obj.position.set(x - origem.x, y - origem.y, z - origem.z); pai.add(obj); };
    const usados = [], cobertos = [], abertos = [];
    for (const p of beira.filter(p => !sagrado(p.x, p.z))) { p.y = chao(p.x, p.z); p.teto = teto(p.x, p.y, p.z); (p.teto ? cobertos : abertos).push(p); }

    // árvores, bonecos de neve, presentes e bengalas
    const max = Math.min(46, 4 + beira.length / 7);
    let n = 0;
    for (const p of beira) {
      if (usados.length >= max) break;
      if (!livre(p, usados, p.teto ? 1.8 : 3)) continue;
      const alt = p.teto ? Math.min(1.5, p.teto.distance + 1.2) : 1.5 + R() * 1.1;
      const t = n++ % 4;
      const o = t === 0 ? arvore(alt) : t === 1 ? presente() : t === 2 ? (p.teto ? presente() : boneco()) : (p.teto ? arvore(alt * .7) : bengala());
      o.rotation.y = Math.atan2(-p.fx, -p.fz);
      const rec = t === 0 ? .22 : .12;
      coloca(o, p.x + p.fx * rec, p.y, p.z + p.fz * rec);
      usados.push(p);
    }

    // pisca-pisca: dentro, pendurado nas paredes; fora, entre postes de bengala
    const luzes = [];
    for (const p of cobertos) {
      if (luzes.length >= 60) break;
      if (!luzes.every(q => Math.hypot(p.x - q.x, p.z - q.z) > 1.25)) continue;
      const y = p.y + Math.min(2.7, p.teto.distance + 1.7) - .12;
      const dir = Math.abs(p.fx) ? new THREE.Vector3(p.fx, 0, 0) : new THREE.Vector3(0, 0, p.fz);
      const hit = bate(new THREE.Vector3(p.x, y - .15, p.z), dir, 1.4);
      if (!hit) continue;
      const c = hit.point.clone().addScaledVector(dir, -.07); c.y = y;
      const lado = new THREE.Vector3(-dir.z, 0, dir.x).multiplyScalar(.7);
      fio(pai, c.clone().add(lado).sub(origem), c.clone().sub(lado).sub(origem), .16);
      luzes.push(p);
    }
    const postes = [];
    let fios = 0;
    for (const p of abertos) {
      if (fios >= 18) break;
      if (!livre(p, usados, 1) || !postes.every(q => Math.hypot(p.x - q.x, p.z - q.z) > 3.2)) continue;
      const q = abertos.find(q => { const d = Math.hypot(p.x - q.x, p.z - q.z); return d > 2 && d < 3.6 && q.fx === p.fx && q.fz === p.fz && livre(q, usados, 1); });
      if (!q) continue;
      const topo = v => new THREE.Vector3(v.x + v.fx * .2, v.y + 1.75, v.z + v.fz * .2);
      for (const v of [p, q]) { const poste = new THREE.Group(); for (let i = 0; i < 7; i++) peca(poste, 'cil', lam(i % 2 ? 0xffffff : 0xd0201a), 0, .125 + i * .25, 0, .035, .25, .035); coloca(poste, topo(v).x, v.y, topo(v).z); postes.push(v); }
      fio(pai, topo(p).sub(origem), topo(q).sub(origem), .25); fios++;
    }
  }

  /* ---------- fases ao ar livre: um corredor de luzes e árvores bem no caminho ---------- */
  function arco(pai, origem, x, z, dx, dz, larg, chao, i) {
    if (sagrado(x, z)) return;
    const lx = -dz, lz = dx, pontas = [-1, 1].map(s => {
      const px = x + lx * larg * s, pz = z + lz * larg * s, y = chao(px, pz);
      const p = new THREE.Group(); for (let k = 0; k < 12; k++) peca(p, 'cil', lam(k % 2 ? 0xffffff : 0xd0201a), 0, .125 + k * .25, 0, .045, .25, .045);
      p.position.set(px - origem.x, y - origem.y, pz - origem.z); pai.add(p);
      const a = arvore(1.5 + (i % 2) * .4), tx = px + lx * .65 * s, tz = pz + lz * .65 * s;
      a.position.set(tx - origem.x, chao(tx, tz) - origem.y, tz - origem.z); pai.add(a);
      return new THREE.Vector3(px - origem.x, y + 3 - origem.y, pz - origem.z);
    });
    fio(pai, pontas[0], pontas[1], .35);
  }
  function corredor(pai, origem, caminho, larg, chao) {
    let resto = 3.5, n = 0;
    for (let i = 0; i < caminho.length - 1 && n < 7; i++) {
      const [ax, az] = caminho[i], [bx, bz] = caminho[i + 1], d = Math.hypot(bx - ax, bz - az);
      for (; resto < d && n < 7; resto += 5.5, n++) arco(pai, origem, ax + (bx - ax) * resto / d, az + (bz - az) * resto / d, (bx - ax) / d, (bz - az) / d, larg, chao, n);
      resto -= d;
    }
  }
  const RETA = { colinas: [22, 2], centro: [24, 3.4], floresta: [12, 2], portoes: null };
  if (L.trechos) for (const t of L.trechos) corredor(t.g, t.g.position, t.caminho.map(([x, z]) => [x + t.ox, z]), Math.min(2.6, (t.larg || 4.4) / 2 + .25), (x, z) => t.ground(x - t.ox, z));
  else if (L.avenida) { corredor(L.group, new THREE.Vector3(), [[138, 0], [108, 0]], 3.1, E.ground); corredor(L.group, new THREE.Vector3(), [[0, 34], [0, 10]], 3.4, E.ground); }   // Naviraí: uma fila em cada avenida
  else if (RETA[L.id]) {
    const [d, larg] = RETA[L.id], { x, z, yaw = 0 } = L.spawn;
    corredor(L.group, new THREE.Vector3(), [[x, z], [x - Math.sin(yaw) * d, z - Math.cos(yaw) * d]], larg, E.ground);
  }

  const zero = new THREE.Vector3();
  if (L.trechos) {
    for (const t of L.trechos) {
      const sementes = t.caminho.map(([x, z]) => [x + t.ox, z]);
      const anda = (x, z) => {
        const lx = x - t.ox;
        if (t.livre) return t.livre(lx, z);
        if (t.area) { const [x0, x1, z0, z1] = t.area; return lx > x0 && lx < x1 && z > z0 && z < z1; }
        const perto = t.caminho.some((a, i) => { const b = t.caminho[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((lx - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(lx - a[0] - dx * k, z - a[1] - dz * k) < t.larg / 2; });
        return perto || (t.clareiras || []).some(([cx, cz, r]) => Math.hypot(lx - cx, z - cz) < r);
      };
      t.g.updateMatrixWorld(true);
      enfeita(t.g, t.g.getWorldPosition(new THREE.Vector3()), sementes, anda, (x, z) => t.ground(x - t.ox, z));
    }
  } else {
    const sementes = L.avenida ? [[0, 34]] : [[L.spawn.x, L.spawn.z], ...(L.sementesNatal || [])];
    if (L.avenida) enfeita(L.group, zero, [[138, 0]], (x, z) => x > 17.5 && !E.blocked(x, z), E.ground);
    enfeita(L.group, zero, sementes, (x, z) => Math.abs(x) < 80 && Math.abs(z) < 80 && !(L.avenida && x > 26) && !E.blocked(x, z), E.ground);
  }

  junta();

  /* ---------- neve caindo (só onde não tem teto) ---------- */
  const N = 650, pos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) { const a = R() * 6.283, d = 1.8 + R() * 8; pos[i * 3] = Math.cos(a) * d; pos[i * 3 + 1] = R() * 7; pos[i * 3 + 2] = Math.sin(a) * d; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const neve = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffffff, size: .05, map: floco(E), alphaTest: .4, transparent: true, depthWrite: false }));
  neve.frustumCulled = false; neve.visible = false; L.group.add(neve);

  let t = 0, olha = 0;
  L.natal = dt => {
    t += dt; olha -= dt;
    const cam = E.camera.position;
    if (olha <= 0) {
      olha = .4;
      neve.visible = !sagrado(cam.x, cam.z) && !bate(cam.clone(), cima, 12);
      for (const b of L.billboards) if (b.parent) semGorro.add(b);
      for (const b of [...semGorro]) { if (b.userData.temGorro) semGorro.delete(b); else if (gorro(b)) { b.userData.temGorro = true; semGorro.delete(b); } }
    }
    if (neve.visible) {
      neve.position.set(cam.x, cam.y - 2.5, cam.z);
      for (let i = 0; i < N; i++) {
        pos[i * 3 + 1] -= dt * (.55 + (i % 7) * .07); pos[i * 3] += Math.sin(t + i) * dt * .18;
        if (pos[i * 3 + 1] < 0) pos[i * 3 + 1] += 7;
      }
      geo.attributes.position.needsUpdate = true;
    }
    for (const [m, cor, i] of piscas) m.color.copy(cor).multiplyScalar(Math.sin(t * 3.2 + i * 1.9) > -.25 ? 1 : .3);
  };
  L.natal(0);
}
