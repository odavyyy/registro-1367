// OTIMIZAÇÃO DO DESENHO (v1.18.0): só vai para a placa de vídeo o que aparece na tela. Cinco economias, todos feitos na hora de desenhar:
//   1. FORA DA TELA: malha gigante (prédios da praça inteira numa peça só) é dividida em pedaços, e só os pedaços na frente da câmera são desenhados. As malhas comuns o three.js já corta.
//   2. ATRÁS DA PAREDE: parede, prédio e móvel grande tapam o que está atrás. A conta é exata para o lado seguro: só some o que está INTEIRO atrás de UMA caixa opaca.
//   3. LONGE (LOD): peça menor que um pixel não é desenhada, malha grande perde os detalhes miúdos, e a grama fica mais rala.
//   4. SOMBRA DE LÂMPADA que não alcança nada na tela espera para ser refeita.
//   5. SOMBRA PARADA: se nenhuma peça perto da lâmpada se mexeu, o mapa de sombra anterior continua valendo (cada lâmpada redesenhava a fase inteira 6 vezes, 30 vezes por segundo).
// Não existe "a câmera do jogador" aqui: o corte roda dentro de renderer.render, com a câmera que vai desenhar (1ª pessoa, por trás, de frente, cutscene, câmera de cinema, modo foto). Nenhum quadro usa a conta do anterior.
// Nada muda na fase: a marca é posta antes do three.js montar a lista e devolvida logo depois (em shadowMap.render, que vem em seguida). Mira, colisão, sombra e o código das fases continuam vendo tudo.
// Para uma peça nunca ser cortada: malha.userData.semCorte = true. Para comparar: ?semcorte na URL, ou G.E.otimiza.liga = false.
const PEDACO = 2500, MIN_TRI = 1500, MAX_TAPA = 20;
export function instalarOtimiza(E, { renderer, scene, OPT }) {
  const { THREE } = E, V = () => new THREE.Vector3(), malhaPadrao = THREE.Object3D.prototype.onBeforeRender, chavePadrao = THREE.Material.prototype.customProgramCacheKey, compPadrao = THREE.Material.prototype.onBeforeCompile;
  const O = { liga: !/[?&]semcorte/.test(location.search), tapa: true, lod: true, pedacos: true, sombra: true, n: { malhas: 0, tela: 0, parede: 0, longe: 0, tapam: 0, sombra: 0, parada: 0, feita: 0 } };
  // material que não mexe no lugar dos vértices nem fura a superfície. Efeito próprio (defeito do Passarex, nuvem, relva) fica de fora
  const manso = m => { if (m.isShaderMaterial) return false; if (m.onBeforeCompile === compPadrao || m.customProgramCacheKey === chavePadrao) return m.onBeforeCompile === compPadrao; const k = m.customProgramCacheKey(); return k === 'psx' || k === 'psx-real' || /^natal/.test(k); };
  const opaco = m => !m.transparent && m.opacity >= 1 && !m.alphaTest && !m.alphaHash && !m.alphaMap && m.depthWrite && m.depthTest && m.colorWrite && m.visible && !m.wireframe && m.blending === THREE.NormalBlending && !(m.clippingPlanes && m.clippingPlanes.length);

  /* ---------- a geometria: ilhas (peças soltas dentro da malha), caixas que tapam, pedaços ---------- */
  const geos = new WeakMap(), a = V(), b = V(), c = V(), n = V();
  function estuda(g) {
    let r = geos.get(g); if (r) return r; geos.set(g, r = { caixas: [], pedacos: null }); const p = g.attributes.position; if (!p || p.isInterleavedBufferAttribute || g.morphAttributes.position || g.drawRange.start || g.drawRange.count !== Infinity) return r;
    r.v = p.version; r.pos = p; const ix = g.index, nt = (ix ? ix.count : p.count) / 3 | 0; r.tris = nt; if (!g.boundingBox) g.computeBoundingBox(); if (!g.boundingSphere) g.computeBoundingSphere(); const t = g.type;
    if (t === 'PlaneGeometry') { const B = g.boundingBox, q = B.max.z - B.min.z; if (q < 1e-5 && nt === (g.parameters.widthSegments || 1) * (g.parameters.heightSegments || 1) * 2) { let ok = true; if (nt > 2) for (let i = 0; i < p.count && ok; i++) ok = Number.isFinite(p.getX(i)); if (ok && nt === 2) r.caixas.push(caixa([(B.min.x + B.max.x) / 2, (B.min.y + B.max.y) / 2, B.min.z], [1, 0, 0], [0, 1, 0], [0, 0, 1], (B.max.x - B.min.x) / 2, (B.max.y - B.min.y) / 2, 0, true)); } return r; }
    if (nt < 12 || nt > 90000 || (nt > 12 && g.boundingSphere.radius < 1.5) || (/Sphere|Cylinder|Cone|Torus|Circle|Ring|Capsule|hedron|Lathe|Tube|Shape|Extrude/.test(t))) return r;
    // vértices no mesmo lugar são o mesmo ponto; triângulos ligados formam uma ilha
    const idn = new Map(), id = new Int32Array(p.count), P = p.array, S = p.itemSize; if (p.normalized || !(P instanceof Float32Array)) return r; for (let i = 0; i < p.count; i++) { const k = Math.round(P[i * S] * 2048) + ',' + Math.round(P[i * S + 1] * 2048) + ',' + Math.round(P[i * S + 2] * 2048); let q = idn.get(k); if (q === undefined) idn.set(k, q = i); id[i] = q; }
    const pai = new Int32Array(p.count).map((_, i) => i), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; }, vt = ix ? k => ix.getX(k) : k => k; for (let k = 0; k < nt * 3; k += 3) { const x = raiz(id[vt(k)]), y = raiz(id[vt(k + 1)]), z = raiz(id[vt(k + 2)]); pai[y] = x; pai[raiz(z)] = x; }
    const ilhas = new Map(); for (let k = 0; k < nt * 3; k += 3) { const q = raiz(id[vt(k)]); let l = ilhas.get(q); if (!l) ilhas.set(q, l = { t: [], x0: 1e9, y0: 1e9, z0: 1e9, x1: -1e9, y1: -1e9, z1: -1e9 }); l.t.push(k); for (let j = 0; j < 3; j++) { const i = vt(k + j) * S, x = P[i], y = P[i + 1], z = P[i + 2]; if (x < l.x0) l.x0 = x; if (x > l.x1) l.x1 = x; if (y < l.y0) l.y0 = y; if (y > l.y1) l.y1 = y; if (z < l.z0) l.z0 = z; if (z > l.z1) l.z1 = z; } }
    for (const l of ilhas.values()) { l.d = Math.hypot(l.x1 - l.x0, l.y1 - l.y0, l.z1 - l.z0); if (l.t.length === 12 && l.d > 1.6) { const q = ehCaixa(l, vt, id, P, S); if (q) r.caixas.push(q); } }
    r.ilhas = ilhas; r.nt = nt; return r;
  }
  const caixa = (o, x, y, z, hx, hy, hz, plano = false) => ({ o, x, y, z, hx, hy, hz, plano, area: 4 * Math.max(hx * hy, hy * hz, hx * hz), m: null });
  // 8 cantos, 3 arestas em esquadro e a superfície inteira fechada: só assim uma ilha vale como parede
  function ehCaixa(l, vt, id, P, S) {
    const u = new Set(); let area = 0, vol = 0; for (const k of l.t) { const q = [id[vt(k)], id[vt(k + 1)], id[vt(k + 2)]]; q.forEach(i => u.add(i)); a.fromArray(P, q[0] * S); b.fromArray(P, q[1] * S); c.fromArray(P, q[2] * S); n.copy(b).sub(a).cross(c.clone().sub(a)); area += n.length() / 2; vol += a.dot(n) / 6; } if (u.size !== 8 || vol <= 0) return null;
    const pt = [...u].map(i => [P[i * S], P[i * S + 1], P[i * S + 2]]), p0 = pt[0], e = pt.slice(1).map(q => [q[0] - p0[0], q[1] - p0[1], q[2] - p0[2]]), dot = (p, q) => p[0] * q[0] + p[1] * q[1] + p[2] * q[2], L = q => Math.hypot(...q);
    for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) for (let k = j + 1; k < 7; k++) { const x = e[i], y = e[j], z = e[k], lx = L(x), ly = L(y), lz = L(z); if (Math.abs(dot(x, y)) > .002 * lx * ly || Math.abs(dot(y, z)) > .002 * ly * lz || Math.abs(dot(x, z)) > .002 * lx * lz) continue; const total = 2 * (lx * ly + ly * lz + lx * lz); if (Math.abs(area - total) > total * .004 || Math.abs(vol - lx * ly * lz) > total * .004) continue; const un = (q, d) => [q[0] / d, q[1] / d, q[2] / d]; return caixa([p0[0] + (x[0] + y[0] + z[0]) / 2, p0[1] + (x[1] + y[1] + z[1]) / 2, p0[2] + (x[2] + y[2] + z[2]) / 2], un(x, lx), un(y, ly), un(z, lz), lx / 2, ly / 2, lz / 2); } return null;
  }
  // a malha grande vira pedaços vizinhos: os triângulos só mudam de ORDEM. Dentro do pedaço, da ilha maior para a menor: de longe desenha-se só o começo
  function reparte(g, r) {
    const { ilhas, nt } = r; r.ilhas = null; if (r.pedacos || !ilhas || nt < MIN_TRI || g.groups.length > 1 || g.boundingSphere.radius < 12 || ilhas.size < 8) return; const ix = g.index, vt = ix ? k => ix.getX(k) : k => k, novo = new (g.attributes.position.count > 65535 ? Uint32Array : Uint16Array)(nt * 3), ped = []; let w = 0;
    const corta = l => { let t = 0, x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const i of l) { t += i.t.length; x0 = Math.min(x0, i.x0); y0 = Math.min(y0, i.y0); z0 = Math.min(z0, i.z0); x1 = Math.max(x1, i.x1); y1 = Math.max(y1, i.y1); z1 = Math.max(z1, i.z1); } const dx = x1 - x0, dz = z1 - z0; if (t > PEDACO && l.length > 1 && Math.max(dx, dz) > 14) { const k = dx > dz ? q => q.x0 + q.x1 : q => q.z0 + q.z1; l.sort((p, q) => k(p) - k(q)); let s = 0, i = 0; while (i < l.length - 1 && s < t / 2) s += l[i++].t.length; corta(l.slice(0, i)); corta(l.slice(i)); return; }
      l.sort((p, q) => q.d - p.d || p.t[0] - q.t[0]); const q = { start: w, count: t * 3, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, cz: (z0 + z1) / 2, hx: dx / 2, hy: (y1 - y0) / 2, hz: dz / 2, r: Math.hypot(dx, y1 - y0, dz) / 2, det: [] }; let ult = Infinity; for (const i of l) { if (i.d < ult * .8) { q.det.push([i.d, w - q.start]); ult = i.d; } for (const k of i.t) { novo[w++] = vt(k); novo[w++] = vt(k + 1); novo[w++] = vt(k + 2); } } ped.push(q); };
    corta([...ilhas.values()]); if (ped.length < 2) return; g.setIndex(new THREE.BufferAttribute(novo, 1)); r.ix = g.index; r.pedacos = ped;
  }

  /* ---------- a malha ---------- */
  const fichas = new WeakMap(), tampas = [], MIN_AREA = 2.6;
  function ficha(o) {
    const g = o.geometry, m = o.material; let f = fichas.get(o); if (f && f.g === g && f.m === m) return f; const novo = !f; if (novo) fichas.set(o, f = {}); else for (let i = tampas.length; i--;) if (tampas[i].f === f) tampas.splice(i, 1);
    Object.assign(f, { o, g, m, corta: false, ped: null, q: -1, vi: -1 }); if (!m || Array.isArray(m) || o.isSkinnedMesh || o.userData.semCorte || o.onBeforeRender !== malhaPadrao || !g || !g.attributes.position) return f;
    if (o.isInstancedMesh) { f.relva = o.userData.relva ? o.count : 0; f.corta = !!f.relva || manso(m); return f; }
    if (!manso(m) || g.isInstancedBufferGeometry) return f; const r = estuda(g); f.r = r; f.corta = !!r.pos; f.basico = m.isMeshBasicMaterial; if (!r.pos) return f;
    if (opaco(m) && !o.renderOrder) { if (m.side !== THREE.BackSide) for (const k of r.caixas) if (k.area > .4) tampas.push({ f, k, s: 0, x: 0, y: 0, z: 0, q: -1 }); reparte(g, r); f.ped = r.pedacos; } r.ilhas = null; return f;
  }
  // geometria ou posições das cópias mexidas depois de prontas (capa ao vento, pássaros): as medidas não valem mais
  const parada = f => { const r = f.r; if (r && r.pos && !r.solta && (r.v !== r.pos.version || f.g.attributes.position !== r.pos)) { r.solta = true; f.g.boundingSphere = null; } return f.corta && !(r && r.solta); };

  /* ---------- o corte ---------- */
  const lista = [], fila = [], mexidas = [], tronco = new THREE.Frustum(), mp = new THREE.Matrix4(), esf = new THREE.Sphere(), mi = new THREE.Matrix4(), mk = new THREE.Matrix4(), cx = new Float64Array(24), ativas = Array.from({ length: MAX_TAPA }, () => ({ f: null, e: new Float64Array(12), ex: 0, ey: 0, ez: 0, hx: 0, hy: 0, hz: 0 })), grupos = []; let quadro = 0, nA = 0, nG = 0, ox = 0, oy = 0, oz = 0;
  const junta = o => { if (!o.visible) return; if (o.isMesh && (o.layers.mask & 1)) lista.push(o); const k = o.children; for (let i = 0; i < k.length; i++) junta(k[i]); };
  const esconde = o => { mexidas.push(o, 0, o.layers.mask); o.layers.mask = 0; };
  // de volta ao que era. Chamado logo depois de a lista de desenho ficar pronta
  function devolve() { for (let i = mexidas.length - 3; i >= 0; i -= 3) { const o = mexidas[i]; if (mexidas[i + 1] === 0) o.layers.mask = mexidas[i + 2]; else { o.material = mexidas[i + 1]; o.geometry.groups = mexidas[i + 2]; } } mexidas.length = 0; }
  // as paredes que mais tapam nesta posição: tamanho visto da câmera
  function escolheTampas(cam) {
    nA = 0; if (!O.tapa || !tampas.length) return; const refaz = quadro % 6 === 0; fila.length = 0;
    for (const t of tampas) { if (t.f.q !== quadro) continue; const o = t.f.o, k = t.k; if (refaz || t.q < 0) { a.fromArray(k.o).applyMatrix4(o.matrixWorld); t.x = a.x; t.y = a.y; t.z = a.z; t.r = Math.hypot(k.hx, k.hy, k.hz) * o.matrixWorld.getMaxScaleOnAxis(); t.q = quadro; } const dx = t.x - ox, dy = t.y - oy, dz = t.z - oz, d2 = dx * dx + dy * dy + dz * dz; t.s = k.area / Math.max(.3, d2 - t.r * t.r * .7); if (t.s < .012) continue; fila.push(t); }
    fila.sort((p, q) => q.s - p.s);
    for (const t of fila) {
      if (nA >= MAX_TAPA) break; const o = t.f.o, k = t.k, m = t.f.m; if (!opaco(m) || o.layers.mask === 0 || !parada(t.f)) continue; esf.center.set(t.x, t.y, t.z); esf.radius = t.r * 1.05 + .5; if (!tronco.intersectsSphere(esf)) continue; if (o.matrixWorld.determinant() <= 0) continue;
      // a conta é refeita com a posição de AGORA (porta que abre, barco que balança)
      mk.set(k.x[0], k.y[0], k.z[0], k.o[0], k.x[1], k.y[1], k.z[1], k.o[1], k.x[2], k.y[2], k.z[2], k.o[2], 0, 0, 0, 1).premultiply(o.matrixWorld); const e = mk.elements, sx = Math.hypot(e[0], e[1], e[2]), sy = Math.hypot(e[4], e[5], e[6]), sz = Math.hypot(e[8], e[9], e[10]); if (Math.min(sx, sy, sz) < 1e-4 || Math.abs(e[0] * e[4] + e[1] * e[5] + e[2] * e[6]) > .003 * sx * sy || Math.abs(e[4] * e[8] + e[5] * e[9] + e[6] * e[10]) > .003 * sy * sz || Math.abs(e[0] * e[8] + e[1] * e[9] + e[2] * e[10]) > .003 * sx * sz) continue;
      const A = ativas[nA], w = A.e; w[0] = e[0] / sx; w[1] = e[1] / sx; w[2] = e[2] / sx; w[3] = -(w[0] * e[12] + w[1] * e[13] + w[2] * e[14]); w[4] = e[4] / sy; w[5] = e[5] / sy; w[6] = e[6] / sy; w[7] = -(w[4] * e[12] + w[5] * e[13] + w[6] * e[14]); w[8] = e[8] / sz; w[9] = e[9] / sz; w[10] = e[10] / sz; w[11] = -(w[8] * e[12] + w[9] * e[13] + w[10] * e[14]);
      const FG = .012; A.hx = k.hx * sx - FG; A.hy = k.hy * sy - FG; A.hz = k.plano ? 0 : Math.max(0, k.hz * sz - FG); const dim = [A.hx, A.hy, k.hz * sz].sort((p, q) => q - p); if (A.hx <= 0 || A.hy <= 0 || dim[0] * dim[1] * 4 < MIN_AREA || dim[1] < .45) continue;
      A.ex = w[0] * ox + w[1] * oy + w[2] * oz + w[3]; A.ey = w[4] * ox + w[5] * oy + w[6] * oz + w[7]; A.ez = w[8] * ox + w[9] * oy + w[10] * oz + w[11];
      if (Math.hypot(Math.max(0, Math.abs(A.ex) - A.hx), Math.max(0, Math.abs(A.ey) - A.hy), Math.max(0, Math.abs(A.ez) - A.hz)) < .45) continue;   // câmera colada (ou dentro): o plano de corte da frente fura a parede
      if (k.plano && (m.side === THREE.FrontSide ? A.ez <= .02 : Math.abs(A.ez) <= .02)) continue;   // parede de uma face só não tapa nada vista de trás
      A.f = t.f; nA++;
    }
    O.n.tapam = nA;
  }
  // o segmento câmera → ponto atravessa a caixa A?
  function cruza(A, x, y, z) {
    const w = A.e; let t0 = 0, t1 = 1, d = w[0] * x + w[1] * y + w[2] * z + w[3] - A.ex, e = A.ex, h = A.hx; if (d > 1e-9 || d < -1e-9) { let p = (-h - e) / d, q = (h - e) / d; if (p > q) { const s = p; p = q; q = s; } if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return false; } else if (e > h || e < -h) return false;
    d = w[4] * x + w[5] * y + w[6] * z + w[7] - A.ey; e = A.ey; h = A.hy; if (d > 1e-9 || d < -1e-9) { let p = (-h - e) / d, q = (h - e) / d; if (p > q) { const s = p; p = q; q = s; } if (p > t0) t0 = p; if (q < t1) t1 = q; if (t0 > t1) return false; } else if (e > h || e < -h) return false;
    d = w[8] * x + w[9] * y + w[10] * z + w[11] - A.ez; e = A.ez; h = A.hz; if (d > 1e-9 || d < -1e-9) { let p = (-h - e) / d, q = (h - e) / d; if (p > q) { const s = p; p = q; q = s; } if (p > t0) t0 = p; if (q < t1) t1 = q; return t0 <= t1; } return e <= h && e >= -h;
  }
  // os 8 cantos da caixa (centro, meias medidas) levada ao mundo por m, com uma folga em volta
  function cantos(m, x, y, z, hx, hy, hz, folga) { const e = m.elements, X = e[0] * x + e[4] * y + e[8] * z + e[12], Y = e[1] * x + e[5] * y + e[9] * z + e[13], Z = e[2] * x + e[6] * y + e[10] * z + e[14]; const ax = Math.hypot(e[0], e[1], e[2]) || 1, ay = Math.hypot(e[4], e[5], e[6]) || 1, az = Math.hypot(e[8], e[9], e[10]) || 1; hx += folga / ax; hy += folga / ay; hz += folga / az; for (let i = 0; i < 8; i++) { const p = i & 1 ? hx : -hx, q = i & 2 ? hy : -hy, r = i & 4 ? hz : -hz; cx[i * 3] = X + e[0] * p + e[4] * q + e[8] * r; cx[i * 3 + 1] = Y + e[1] * p + e[5] * q + e[9] * r; cx[i * 3 + 2] = Z + e[2] * p + e[6] * q + e[10] * r; } }
  // convexo atrás de convexo: se os 8 cantos estão atrás da MESMA caixa, tudo entre eles também está
  function tapado(f, X, Y, Z, poe) { let feito = false; for (let i = 0; i < nA; i++) { const A = ativas[i]; if (A.f === f || !cruza(A, X, Y, Z)) continue; if (!feito) { poe(); feito = true; } let ok = true; for (let k = 0; k < 24 && ok; k += 3) ok = cruza(A, cx[k], cx[k + 1], cx[k + 2]); if (ok) return true; } return false; }

  function corta(cam, alvo) {
    const n = O.n; n.malhas = n.tela = n.parede = n.longe = n.tapam = n.pedacos = 0; quadro++; lista.length = 0; nG = 0; junta(scene); n.malhas = lista.length; const P = cam.matrixWorld.elements; ox = P[12]; oy = P[13]; oz = P[14];
    tronco.setFromProjectionMatrix(mp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); const alt = alvo ? alvo.height : renderer.domElement.height, foco = cam.projectionMatrix.elements[5] * alt / 2, real = OPT.grafico !== 'fita', q = E.grafico ? E.grafico.qualidade() : 'alta', px = O.lod ? (E.state.foto ? .5 : !real ? .8 : q === 'alta' ? 1 : q === 'media' ? 1.2 : 1.5) : 0, fg = real ? .0006 : 1.6 / foco;
    for (const o of lista) { const f = ficha(o); f.q = quadro; } escolheTampas(cam);
    for (const o of lista) {   // a esfera das cópias (InstancedMesh) quem mede é o three.js, no primeiro desenho
      const f = fichas.get(o); if (!f.corta || !o.frustumCulled || o.renderOrder || !f.m.depthTest || !parada(f)) continue; const inst = o.isInstancedMesh, bs = inst ? o.boundingSphere : f.g.boundingSphere; if (!bs) continue; if (inst) { if (f.vi < 0) f.vi = o.instanceMatrix.version; else if (f.vi !== o.instanceMatrix.version) continue; } esf.copy(bs).applyMatrix4(o.matrixWorld); if (!(esf.radius >= 0) || !Number.isFinite(esf.radius)) continue;
      if (!tronco.intersectsSphere(esf)) { esconde(o); n.tela++; continue; } const C = esf.center, d = Math.hypot(C.x - ox, C.y - oy, C.z - oz), r = esf.radius;
      if (f.relva && O.lod) o.count = Math.max(1, Math.round(f.relva * Math.max(.5, Math.min(1, 1 - (d - r - 22) / 60))));
      if (d > r + .5) {
        if (px && !inst && 2 * r * foco / d < (f.basico ? px * .4 : px)) { esconde(o); n.longe++; continue; }
        if (nA && tapado(f, C.x, C.y, C.z, () => { if (inst) cantos(mi, C.x, C.y, C.z, r, r, r, .3); else { const B = f.g.boundingBox, m = B.min, M = B.max; cantos(o.matrixWorld, (m.x + M.x) / 2, (m.y + M.y) / 2, (m.z + M.z) / 2, (M.x - m.x) / 2, (M.y - m.y) / 2, (M.z - m.z) / 2, .012 + d * fg); } })) { esconde(o); n.parede++; continue; }
      }
      if (f.ped && O.pedacos && f.g.index === f.r.ix && f.r.qg !== quadro) { f.r.qg = quadro;
        const gr = [], e = o.matrixWorld, es = e.getMaxScaleOnAxis(); let u = null; for (const k of f.ped) { a.set(k.cx, k.cy, k.cz).applyMatrix4(e); esf.center.copy(a); esf.radius = k.r * es; if (!tronco.intersectsSphere(esf)) continue; const D = Math.hypot(a.x - ox, a.y - oy, a.z - oz); if (nA && D > esf.radius + .5 && tapado(f, a.x, a.y, a.z, () => cantos(e, k.cx, k.cy, k.cz, k.hx, k.hy, k.hz, .012 + D * fg))) continue; let ct = k.count; if (px && D > esf.radius + 1) { const min = px * (D - esf.radius) / foco / es; for (const t of k.det) if (t[0] < min) { ct = t[1]; break; } } if (!ct) continue; if (u && u.start + u.count === k.start) u.count += ct; else { u = grupos[nG] || (grupos[nG] = { start: 0, count: 0, materialIndex: 0 }); nG++; u.start = k.start; u.count = ct; gr.push(u); } }
        n.pedacos += f.ped.length; if (!gr.length) { esconde(o); n.parede++; } else if (gr.length > 1 || gr[0].count < f.r.tris * 3) { mexidas.push(o, o.material, o.geometry.groups); o.geometry.groups = gr; o.material = [o.material]; }
      }
    }
  }

  /* ---------- ligação com o three.js ---------- */
  const sm = renderer.shadowMap, sombra = sm.render, guardadas = [], marcas = new WeakMap(), F = new Float64Array(1), Z = new Int32Array(F.buffer);
  // um número que resume tudo o que entra neste mapa de sombra: lugar da luz e, de cada peça ao alcance que projeta sombra, lugar, forma e material
  function conta(l, cam) {
    let h1 = 17, h2 = 91; const poe = v => { F[0] = v; h1 = Math.imul(h1 ^ Z[0], 16777619) ^ Z[1]; h2 = Math.imul(h2 + Z[1], 1597334677) ^ Z[0] ^ (h2 >>> 13); }, e = l.matrixWorld.elements; poe(e[12]); poe(e[13]); poe(e[14]); poe(l.distance || 0); if (l.target) { const t = l.target.matrixWorld.elements; poe(t[12]); poe(t[13]); poe(t[14]); } const sh = l.shadow; poe(sh.mapSize.x); poe(sh.bias); poe(sh.normalBias); poe(sh.radius); const alc = l.isPointLight && l.distance > 0 ? l.distance : 0;
    const anda = o => { if (!o.visible) return; if (o.castShadow && (o.isMesh || o.isLine || o.isPoints) && o.layers.test(cam.layers)) { const w = o.matrixWorld.elements, g = o.geometry; let dentro = true; if (alc && o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && g.boundingSphere && o.frustumCulled) { esf.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); dentro = Math.hypot(esf.center.x - e[12], esf.center.y - e[13], esf.center.z - e[14]) < alc + esf.radius + .5; } if (dentro) { for (let i = 0; i < 15; i++) if ((i & 3) !== 3) poe(w[i]); poe(g.id); const p = g.attributes.position; poe(p ? p.version : 0); if (o.isInstancedMesh) { poe(o.count); poe(o.instanceMatrix.version); } const m = o.material; if (Array.isArray(m)) for (const x of m) poe(x.id * 2 + (x.visible ? 1 : 0)); else { poe(m.id * 2 + (m.visible ? 1 : 0)); poe(m.side); poe(m.alphaTest || 0); } if (g.drawRange.count !== Infinity) poe(g.drawRange.count); } } const k = o.children; for (let i = 0; i < k.length; i++) anda(k[i]); };
    anda(scene); return h1 + '_' + h2;
  }
  scene.onBeforeRender = (r, s, cam, alvo) => { if (mexidas.length) devolve(); if (!O.liga || !cam.isPerspectiveCamera || !(cam.layers.mask & 1)) return; try { corta(cam, alvo); } catch (e) { devolve(); O.liga = false; console.error('otimiza', e); } };   // qualquer erro aqui: desliga e o jogo desenha tudo, como sempre foi
  sm.render = function (luzes, s, cam) {
    if (s !== scene || !this.enabled) { devolve(); return sombra.call(this, luzes, s, cam); } if (!this.autoUpdate && !this.needsUpdate) { devolve(); return sombra.call(this, luzes, s, cam); } devolve(); let k = 0; if (O.liga && luzes.length && cam.isPerspectiveCamera) for (const l of luzes) if (l.isPointLight && l.distance > 0 && l.shadow.map && l.shadow.needsUpdate) { esf.center.setFromMatrixPosition(l.matrixWorld); esf.radius = l.distance; if (!tronco.intersectsSphere(esf)) { l.shadow.needsUpdate = false; guardadas[k++] = l; } } O.n.sombra = k; if (O.liga && O.sombra) for (const l of luzes) { const h = l.shadow; if (!h.needsUpdate || !h.map) continue; const c = conta(l, cam); if (marcas.get(h.map) === c) { h.needsUpdate = false; O.n.parada++; } else { marcas.set(h.map, c); O.n.feita++; } }
    try { return sombra.call(this, luzes, s, cam); } finally { for (let i = 0; i < k; i++) guardadas[i].shadow.needsUpdate = true; }
  };
  // fase nova: esquece as paredes da anterior e já estuda as malhas (no escuro da troca de tela, e não no primeiro quadro)
  O.fase = L => { tampas.length = 0; quadro++; devolve(); if (!O.liga) return; try { L.group.traverse(o => { if (o.isMesh) ficha(o); }); } catch (e) { O.liga = false; console.error('otimiza', e); } };
  O.tampas = tampas; E.otimiza = O; return O;
}
