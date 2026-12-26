// SALAS AMARELAS · os quatro ambientes (v1.12). Cada um tem planta, medidas, paredes, luz e som próprios; o jogo (penas, Passarex, fuga) continua em amarelas.js.
//   0 · O pátio das janelas   um pátio enorme cercado de prédios; quatro alas que só se ligam pelo pátio
//   1 · O corredor infantil   um corredor de escola comprido demais, vazio e mudo; a saída fica atrás de uma das salas
//   2 · A locadora sem fim    um galpão escuro com estantes de fitas no lugar das paredes
//   3 · As salas de sempre    o labirinto amarelo original (v1.0 a v1.10), de volta na v1.12: a mesma planta, papel de parede e corredor que estica
// Nada aqui aponta o caminho: sem seta, rastro ou luz guia.
//
// planta(P) recebe { NX, NZ, vW, hW, vazio, rnd } com tudo fechado e abre o que quiser:
//   vW[i][j] = parede entre (i,j) e (i+1,j) · hW[i][j] = parede entre (i,j) e (i,j+1) · vazio[i][j] = célula maciça, fora do mapa
// monta(A) desenha e devolve { tick(dt, { p, cel, fuga }) }.
const matriz = (a, b, v) => [...Array(a)].map(() => Array(b).fill(v));

export function criaPlanta(PRE, rnd) {
  const { NX, NZ } = PRE, P = { NX, NZ, rnd, vW: matriz(NX - 1, NZ, true), hW: matriz(NX, NZ - 1, true), vazio: matriz(NX, NZ, false) };
  PRE.planta(P); conecta(P); return P;
}
// labirinto sorteado só dentro de um retângulo de salas, com umas paredes a mais abertas
function sorteia(P, x0, z0, x1, z1, extra = .25) {
  const { vW, hW, vazio, rnd } = P, visto = new Set(), k = (i, j) => i + ',' + j, dentro = (i, j) => i >= x0 && i <= x1 && j >= z0 && j <= z1 && !vazio[i][j];
  for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) {
    if (!dentro(a, b) || visto.has(k(a, b))) continue; const pilha = [[a, b]]; visto.add(k(a, b));
    while (pilha.length) {
      const [i, j] = pilha[pilha.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => [i + x, j + z]).filter(([x, z]) => dentro(x, z) && !visto.has(k(x, z)));
      if (!nb.length) { pilha.pop(); continue; }
      const [x, z] = nb[(rnd() * nb.length) | 0]; if (x !== i) vW[Math.min(x, i)][j] = false; else hW[i][Math.min(z, j)] = false; visto.add(k(x, z)); pilha.push([x, z]);
    }
  }
  for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { if (i < x1 && dentro(i, j) && dentro(i + 1, j) && rnd() < extra) vW[i][j] = false; if (j < z1 && dentro(i, j) && dentro(i, j + 1) && rnd() < extra) hW[i][j] = false; }
}
const abre = (P, x0, z0, x1, z1) => { for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { if (i < x1) P.vW[i][j] = false; if (j < z1) P.hW[i][j] = false; } };
// garantia: nenhuma sala fica presa. O que sobrar isolado ganha uma passagem
function conecta(P) {
  const { NX, NZ, vW, hW, vazio } = P;
  for (;;) {
    const visto = matriz(NX, NZ, false); let ini = null; for (let i = 0; i < NX && !ini; i++) for (let j = 0; j < NZ && !ini; j++) if (!vazio[i][j]) ini = [i, j];
    const f = [ini]; visto[ini[0]][ini[1]] = true;
    while (f.length) { const [i, j] = f.pop(); for (const [a, b, w] of [[i + 1, j, i < NX - 1 && vW[i][j]], [i - 1, j, i > 0 && vW[i - 1][j]], [i, j + 1, j < NZ - 1 && hW[i][j]], [i, j - 1, j > 0 && hW[i][j - 1]]]) if (a >= 0 && b >= 0 && a < NX && b < NZ && !w && !vazio[a][b] && !visto[a][b]) { visto[a][b] = true; f.push([a, b]); } }
    let abriu = false;
    for (let i = 0; i < NX && !abriu; i++) for (let j = 0; j < NZ && !abriu; j++) { if (vazio[i][j] || visto[i][j]) continue;
      for (const [a, b] of [[i, j + 1], [i, j - 1], [i + 1, j], [i - 1, j]]) if (a >= 0 && b >= 0 && a < NX && b < NZ && !vazio[a][b] && visto[a][b]) { if (a !== i) vW[Math.min(a, i)][j] = false; else hW[i][Math.min(b, j)] = false; abriu = true; break; } }
    if (!abriu) return;
  }
}

/* ---------- desenho em lote: muitas peças do mesmo material viram uma malha só ---------- */
function lote(A) {
  const { E, L, THREE } = A, grupos = new Map();
  // tu, tv: metros por repetição da textura (0 = a textura inteira em cada face)
  function caixa(mat, w, h, d, x, y, z, o = {}) {
    const chave = mat.uuid + (o.occ === false ? 'n' : 's') + ((x / 26) | 0) + '_' + ((z / 26) | 0); if (!grupos.has(chave)) grupos.set(chave, { mat, occ: o.occ !== false, p: [], n: [], u: [] });
    const g = grupos.get(chave), geo = new THREE.BoxGeometry(w, h, d).toNonIndexed(), P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, tu = o.tu || 0, tv = o.tv || tu;
    for (let i = 0; i < P.count; i++) {
      const lx = Math.abs(N.getX(i)) > .5 ? d : w, ly = Math.abs(N.getY(i)) > .5 ? d : h; g.p.push(P.getX(i) + x, P.getY(i) + y, P.getZ(i) + z); g.n.push(N.getX(i), N.getY(i), N.getZ(i));
      g.u.push(U.getX(i) * (tu ? lx / tu : 1), U.getY(i) * (tv ? ly / tv : 1));
    }
    geo.dispose(); if (o.solid) E.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  }
  function placa(mat, w, h, x, y, z, ry = 0, rx = 0) {
    const chave = mat.uuid + 'p' + ((x / 26) | 0) + '_' + ((z / 26) | 0); if (!grupos.has(chave)) grupos.set(chave, { mat, occ: false, p: [], n: [], u: [] });
    const g = grupos.get(chave), geo = new THREE.PlaneGeometry(w, h).toNonIndexed(); if (rx) geo.rotateX(rx); if (ry) geo.rotateY(ry); geo.translate(x, y, z); g.p.push(...geo.attributes.position.array); g.n.push(...geo.attributes.normal.array); g.u.push(...geo.attributes.uv.array); geo.dispose();
  }
  function fecha() {
    for (const g of grupos.values()) {
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(g.p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(g.n, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.u, 2));
      const m = E.add(new THREE.Mesh(geo, g.mat)); if (g.occ) L.occluders.push(m);
    }
    grupos.clear();
  }
  return { caixa, placa, fecha };
}
// percorre toda divisa entre duas salas: fn({ v: parede na vertical?, i, j, x, z, fechada, a, b })
function divisas({ NX, NZ, CS, HX, HZ, vW, hW, vazio, cx, cz }, fn) {
  const v = (i, j) => i < 0 || j < 0 || i >= NX || j >= NZ || vazio[i][j];
  for (let i = -1; i < NX; i++) for (let j = 0; j < NZ; j++) { const a = v(i, j), b = v(i + 1, j); if (a && b) continue; fn({ v: true, i, j, x: -HX + (i + 1) * CS, z: cz(j), fechada: a || b || vW[i][j], borda: a || b, a: [i, j], b: [i + 1, j] }); }
  for (let i = 0; i < NX; i++) for (let j = -1; j < NZ; j++) { const a = v(i, j), b = v(i, j + 1); if (a && b) continue; fn({ v: false, i, j, x: cx(i), z: -HZ + (j + 1) * CS, fechada: a || b || hW[i][j], borda: a || b, a: [i, j], b: [i, j + 1] }); }
}
// parede com um vão de porta no meio
// v1.14.0: os pedaços se sobrepõem nas emendas. Na mesma espessura, as faces ficavam no mesmo plano e piscavam: agora um sim, um não é 1,6 cm mais fino, e a ponta para um pouco antes da face da parede que cruza
function parede(B, mat, d, CS, H, esp, o, vao = 0, altV = 2.25) {
  const ponta = CS + esp - .04; if ((d.v ? d.j : d.i) & 1) esp -= .016;
  const c = (w, h, off, y, solid) => d.v ? B.caixa(mat, esp, h, w, d.x, y, d.z + off, { ...o, solid }) : B.caixa(mat, w, h, esp, d.x + off, y, d.z, { ...o, solid });
  if (!vao) return c(ponta, H, 0, H / 2, true);
  const s = (ponta - vao) / 2; for (const k of [-1, 1]) c(s, H, k * (vao / 2 + s / 2), H / 2, true); c(vao, H - altV, 0, altV + (H - altV) / 2, false);
}
function lampadas(A, H, chance, ok, w = .7, h = 1.4, cor = 0xfffbe2, apagada = 0x6f6a48) {
  const { E, THREE, cx, cz, NX, NZ, vazio, rnd } = A, liga = E.basic({ color: cor }), desl = E.basic({ color: apagada }), panels = [], geo = new THREE.PlaneGeometry(w, h);
  for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { if (vazio[i][j] || !ok(i, j)) continue; const m = E.add(new THREE.Mesh(geo, rnd() < chance ? desl : liga)); m.rotation.x = Math.PI / 2; m.position.set(cx(i), H - .03, cz(j)); m.userData.base = m.material; panels.push(m); }
  return { panels, liga, desl };
}
const plano = (A, mat, w, d, x, y, z, baixo) => { const m = A.E.add(new A.THREE.Mesh(new A.THREE.PlaneGeometry(w, d, Math.max(1, Math.round(w / 5)), Math.max(1, Math.round(d / 5))), mat)); m.rotation.x = baixo ? Math.PI / 2 : -Math.PI / 2; m.position.set(x, y, z); return m; };

/* ================================================================== 0 · O PÁTIO DAS JANELAS ================================================================== */
const C0 = 3, C1 = 9, noPatio = (i, j) => i >= C0 && i <= C1 && j >= C0 && j <= C1;
const PATIO = {
  id: 'patio', nome: 'O pátio das janelas', dica: 'Tem gente atrás dos vidros. Ninguém acena.', seed: 1880,
  NX: 13, NZ: 13, CS: 4.8, H: 3, inicio: [2, 12], saida: [10, 0], fone: [11, 7], longe: 95,
  moedas: [[1, 10], [6, 9], [1, 5], [11, 4], [6, 1]], fundo: 0x5d5a44, nevoa: [.046, .021], luz: [1.08, 1.15], corLuz: 0xfff0c0, zumbe: 1,
  planta(P) {
    const { hW, vW, vazio } = P;
    for (const [i, j] of [[6, 5], [6, 6], [5, 6]]) vazio[i][j] = true;   // um prédio no meio do pátio: de lugar nenhum dá pra ver o pátio inteiro
    sorteia(P, 0, 0, 12, 2); sorteia(P, 0, 10, 12, 12); sorteia(P, 0, 3, 2, 9); sorteia(P, 10, 3, 12, 9);   // quatro alas que não se falam
    abre(P, C0, C0, C1, C1);
    for (const i of [4, 8]) hW[i][2] = false; for (const i of [3, 7]) hW[i][9] = false; for (const j of [4, 8]) vW[2][j] = false; for (const j of [5, 9]) vW[9][j] = false;   // oito portas iguais
  },
  monta(A) {
    const { E, L, THREE, CS, H, HX, HZ, cx, cz, rnd } = A, { lam, basic } = E, B = lote(A), ALT = 25, ANDAR = 3.1;
    const papel = lam({ map: E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#cdbd7c'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0b06e'; for (let x = 0; x < w; x += 16) g.fillRect(x, 0, 7, h); g.fillStyle = '#b3a260'; for (let y = 4; y < h - 8; y += 16) for (let x = 3; x < w; x += 16) { g.fillRect(x, y, 1, 5); g.fillRect(x - 1, y + 2, 3, 1); } E.speckle(g, w, h, 150, ['#b9a966', '#d8ca8c']); g.fillStyle = '#7d6d3c'; g.fillRect(0, h - 5, w, 5); }, [1, 1]) });
    const reboco = lam({ map: E.canvasTex(96, 64, (g, w, h) => {   // um andar do prédio: 4,8 m com duas janelas apagadas
      g.fillStyle = '#b5aa84'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 500, ['#a99e78', '#c0b590', '#9f946f']); g.fillStyle = '#9c9170'; g.fillRect(0, h - 4, w, 4); g.fillStyle = 'rgba(70,62,40,.22)'; for (const x of [16, 40, 66, 85]) g.fillRect(x, 46, 2, 8 + (x % 7));
      for (const x of [13, 61]) { g.fillStyle = '#857a5a'; g.fillRect(x - 2, 11, 26, 37); g.fillStyle = '#23262a'; g.fillRect(x, 13, 22, 33); g.fillStyle = '#30353a'; g.fillRect(x + 1, 14, 9, 14); g.fillStyle = '#857a5a'; g.fillRect(x + 10, 13, 2, 33); g.fillRect(x, 28, 22, 2); g.fillStyle = '#cfc4a0'; g.fillRect(x - 3, 47, 28, 3); } }) });
    const terreo = lam({ map: E.canvasTex(96, 64, (g, w, h) => { g.fillStyle = '#a89d78'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 520, ['#9a8f6b', '#b3a884', '#8d825f']); g.fillStyle = '#7f7556'; g.fillRect(0, h - 11, w, 11); g.fillStyle = 'rgba(50,58,38,.35)'; for (let x = 0; x < w; x += 5) g.fillRect(x, h - 13 - (x * 7) % 9, 5, 14); g.fillStyle = '#8c8262'; g.fillRect(0, 2, w, 3); }) });
    const carp = lam({ map: E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#8f7f4a'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 420, ['#81723f', '#9c8c55', '#776838']); }, [40, 40]) });
    const teto = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#cfc6a0'; g.fillRect(0, 0, w, h); g.fillStyle = '#a89f7c'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); E.speckle(g, w, h, 80, ['#c2b992', '#d9d1ae']); }, [1, 1]);
    const lajota = lam({ map: E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#7c7860'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 700, ['#726e57', '#87836a', '#6a664f']); g.fillStyle = '#5b5844'; for (let k = 0; k < 64; k += 16) { g.fillRect(k, 0, 1, h); g.fillRect(0, k, w, 1); } g.fillStyle = '#646a46'; for (let k = 0; k < 26; k++) g.fillRect((E.rnd() * 4 | 0) * 16 + (E.rnd() * 3 | 0), E.rnd() * h, 1, 2); }, [11, 11]) });
    const quadro = lam({ color: 0x6b6144 });
    plano(A, carp, HX * 2, HZ * 2, 0, 0, 0); const TP = (C1 - C0 + 1) * CS; plano(A, lajota, TP, TP, 0, .02, 0);
    // tetos só nas alas: o pátio é aberto para uma névoa sem céu
    for (const [w, d, x, z] of [[HX * 2, 3 * CS, 0, -HZ + 1.5 * CS], [HX * 2, 3 * CS, 0, HZ - 1.5 * CS], [3 * CS, 7 * CS, -HX + 1.5 * CS, 0], [3 * CS, 7 * CS, HX - 1.5 * CS, 0]]) { const t = teto.clone(); t.repeat.set(w / 1.2, d / 1.2); t.needsUpdate = true; plano(A, lam({ map: t }), w, d, x, H, z, true); }
    const janelas = [];
    // a fachada de uma divisa do pátio: nx, nz apontam para dentro do pátio
    const fachada = (d, nx, nz, porta) => {
      const ry = Math.atan2(nx, nz), o = .16 + ((d.v ? d.j : d.i) & 1) * .014, x = d.x + nx * o, z = d.z + nz * o; if (!porta) B.placa(terreo, CS + .3, ANDAR, x, ANDAR / 2, z, ry); else { B.placa(terreo, CS + .3, ANDAR - 2.35, x, 2.35 + (ANDAR - 2.35) / 2, z, ry); for (const k of [-1, 1]) B.placa(terreo, (CS + .3 - 1.7) / 2, 2.35, x + (d.v ? 0 : k * (1.7 / 2 + (CS + .3 - 1.7) / 4)), 1.175, z + (d.v ? k * (1.7 / 2 + (CS + .3 - 1.7) / 4) : 0), ry); }
      for (let k = 1; k < 8; k++) { B.placa(reboco, CS + .001, ANDAR, x, ANDAR * k + ANDAR / 2, z, ry); for (const s of [-1, 1]) janelas.push({ x: x + (d.v ? 0 : s * CS * .25) + nx * .03, y: ANDAR * k + ANDAR * .54, z: z + (d.v ? s * CS * .25 : 0) + nz * .03, ry, k }); }
    };
    divisas(A, d => {
      const pa = d.a[0] >= 0 && d.a[1] >= 0 && noPatio(...d.a), pb = d.b[0] < 13 && d.b[1] < 13 && noPatio(...d.b), va = !pa || A.vazio[d.a[0]][d.a[1]], vb = !pb || A.vazio[d.b[0]][d.b[1]];
      const noMeio = pa && pb; if (noMeio && !d.borda) return;
      const patio = pa !== pb || noMeio, vao = d.fechada ? 0 : patio ? 1.7 : 0; if (!d.fechada && !patio) return;
      parede(B, papel, d, CS, H, .24, { tu: 1.6, tv: 3 }, vao, 2.35);
      if (patio) { const s = pb && !vb ? 1 : -1; fachada(d, d.v ? s : 0, d.v ? 0 : s, !!vao);
        if (vao) for (const k of [-1, 1]) B.caixa(quadro, d.v ? .4 : .12, 2.4, d.v ? .12 : .4, d.x + (d.v ? 0 : k * .88), 1.2, d.z + (d.v ? k * .88 : 0), { occ: false }); }
    });
    // paredes altas também barram a mira (o prédio inteiro)
    B.fecha();
    /* as janelas: a maioria apagada, algumas acesas e, em umas poucas, alguém */
    const LW = 1.1, LH = 1.62;
    const luzT = (cor, cort, f) => basic({ map: E.canvasTex(24, 36, g => { const q = g.createLinearGradient(0, 0, 0, 36); q.addColorStop(0, cor); q.addColorStop(1, cort); g.fillStyle = q; g.fillRect(0, 0, 24, 36); f(g); g.fillStyle = '#6d6345'; g.fillRect(11, 0, 2, 36); g.fillRect(0, 16, 24, 2); }) });
    const vaziaM = [luzT('#ffe9a0', '#d8a850', g => { g.fillStyle = 'rgba(120,80,30,.45)'; g.fillRect(0, 0, 6, 36); g.fillRect(19, 0, 5, 36); }), luzT('#f3e2a6', '#c89a4c', g => { g.fillStyle = 'rgba(80,50,20,.5)'; g.fillRect(3, 24, 9, 12); g.fillRect(15, 7, 5, 6); }), luzT('#cfe0c0', '#8fa888', g => { g.fillStyle = 'rgba(40,60,50,.35)'; for (let y = 2; y < 36; y += 4) g.fillRect(0, y, 24, 1); })];
    const gente = (cab, larg, x, extra) => luzT('#ffe08a', '#c98f3c', g => { g.fillStyle = '#17120c'; g.beginPath(); g.ellipse(x, 36 - cab, 3.4, 4.3, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - larg, 37); g.quadraticCurveTo(x - larg, 41 - cab, x, 40 - cab); g.quadraticCurveTo(x + larg, 41 - cab, x + larg, 37); g.fill(); extra && extra(g, x); });
    const genteM = [gente(22, 7, 9), gente(24, 7.5, 14, (g, x) => { g.fillRect(x + 5, 8, 2, 12); g.fillRect(x + 4, 6, 4, 3); }), gente(17, 6, 12), gente(26, 8, 12), gente(20, 6, 7, g => { g.beginPath(); g.ellipse(17, 24, 2.6, 3.2, 0, 0, 7); g.fill(); g.fillRect(14, 27, 6, 10); })];
    const geoJ = new THREE.PlaneGeometry(LW, LH), o3 = new THREE.Object3D(), livres = janelas.map((j, k) => [rnd(), j, k]).sort((a, b) => a[0] - b[0]).map(q => q[1]);
    const comLuz = livres.slice(0, Math.round(janelas.length * .2)), baixas = livres.slice(comLuz.length).filter(j => j.k < 4).slice(0, 60);
    vaziaM.forEach((m, n) => { const l = comLuz.filter((_, k) => k % 3 === n), im = new THREE.InstancedMesh(geoJ, m, l.length); l.forEach((j, k) => { o3.position.set(j.x, j.y, j.z); o3.rotation.set(0, j.ry, 0); o3.updateMatrix(); im.setMatrixAt(k, o3.matrix); }); im.computeBoundingSphere(); E.add(im); });
    const gent = []; for (let k = 0; k < 24; k++) { const m = E.add(new THREE.Mesh(geoJ, genteM[k % 5])); gent.push({ m, olho: 0, t: 0 }); }
    const poe = (q, j) => { if (q.j) q.j.usada = false; q.j = j; j.usada = true; q.olho = 0; q.m.visible = true; q.m.position.set(j.x, j.y, j.z); q.m.rotation.y = j.ry; };
    gent.forEach((q, k) => poe(q, baixas[k]));
    // bancos, canteiros e uma cadeira virada para a parede, sempre nos cantos das lajes (ninguém tropeça neles)
    { const B2 = lote(A), pedra = lam({ color: 0x8f8a70 }), terraM = lam({ color: 0x4d4830 }), mad = lam({ color: 0x6a5434 }), q = (i, j) => [-HX + i * CS, -HZ + j * CS];
      for (const [i, j, r] of [[5, 5, 0], [8, 4, 1], [4, 8, 1], [8, 8, 0], [9, 6, 1]]) { const [x, z] = q(i, j); B2.caixa(pedra, r ? .5 : 1.7, .12, r ? 1.7 : .5, x, .48, z, { occ: false }); for (const s of [-.6, .6]) B2.caixa(pedra, .3, .44, .3, x + (r ? 0 : s), .22, z + (r ? s : 0), { occ: false }); E.solid(x - (r ? .28 : .86), x + (r ? .28 : .86), z - (r ? .86 : .28), z + (r ? .86 : .28)); }
      for (const [i, j] of [[4, 4], [9, 9], [9, 4], [5, 9]]) { const [x, z] = q(i, j); B2.caixa(pedra, 1.5, .4, 1.5, x, .2, z, { occ: false }); B2.caixa(terraM, 1.3, .06, 1.3, x, .42, z, { occ: false }); for (let k = 0; k < 5; k++) B2.caixa(mad, .04, .5 + rnd() * .5, .04, x + (rnd() - .5) * .9, .7, z + (rnd() - .5) * .9, { occ: false }); E.solid(x - .76, x + .76, z - .76, z + .76); }
      const [x, z] = [cx(7) + 1.6, cz(3) - 1.5]; B2.caixa(mad, .46, .05, .46, x, .45, z, { occ: false }); B2.caixa(mad, .46, .5, .05, x, .72, z + .22, { occ: false }); for (const a of [-.2, .2]) for (const b of [-.2, .2]) B2.caixa(mad, .04, .45, .04, x + a, .22, z + b, { occ: false }); E.circle(x, z, .3); B2.fecha(); }
    const LP = lampadas(A, H, .3, (i, j) => !noPatio(i, j)), v = new THREE.Vector3(); let troca = 6, fora = 0;
    return { ...LP, janelas: gent, noPatio,
      tick(dt, { p, cel, fuga }) {
        const f = noPatio(cel[0], cel[1]) ? 1 : 0; fora += (f - fora) * Math.min(1, dt * 1.6); A.abre = fora;
        // quem é encarado apaga a luz. Quem você não vê troca de janela, e às vezes chega mais perto
        for (const q of gent) { if (!q.m.visible) { q.t -= dt; if (q.t <= 0) { const n = baixas.filter(j => !j.usada && !E.looking(v.set(j.x, j.y, j.z), .7)); if (n.length) poe(q, n[(Math.random() * n.length) | 0]); else q.t = 2; } continue; }
          if (f && E.looking(v.copy(q.m.position), .992)) q.olho += dt; else q.olho = Math.max(0, q.olho - dt * .5);
          if (q.olho > (fuga ? 9 : 1.6)) { q.m.visible = false; q.t = 5 + Math.random() * 9; E.noiseHit(.05, .05, 2200, null, 'bandpass'); } }
        troca -= dt; if (troca <= 0) { troca = fuga ? 1.2 : 5 + Math.random() * 6; const q = gent.filter(q => q.m.visible && !E.looking(v.copy(q.m.position), .6)), n = baixas.filter(j => !j.usada && j.k <= 2 && !E.looking(v.set(j.x, j.y, j.z), .6)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z)); if (q.length && n.length) poe(q[(Math.random() * q.length) | 0], n[(Math.random() * Math.min(5, n.length)) | 0]); }
      } };
  },
};

/* ================================================================== 1 · O CORREDOR INFANTIL ================================================================== */
// colunas: 0 corredor de trás · 1 salas · 2 o corredor principal · 3 salas · 4 corredor do outro lado · 5 salas
const SALAS1 = [   // [coluna, j0, j1, abre para a esquerda em j, abre para a direita em j]
  [1, 3, 4, 4, 3], [1, 7, 8, 8, null], [1, 11, 12, null, 11], [1, 15, 16, 15, 16], [1, 24, 25, null, 25], [1, 29, 30, null, 29],
  [3, 5, 6, 6, null], [3, 10, 11, 10, 11], [3, 16, 17, 17, 16], [3, 20, 21, 20, null], [3, 24, 25, null, 24], [3, 28, 29, 29, 28],
  [5, 13, 14, 13, null], [5, 19, 20, 20, null], [5, 26, 27, 26, null]];
const CORREDOR = {
  id: 'corredor', nome: 'O corredor infantil', dica: 'Não tem ninguém. Não tem som nenhum.', seed: 7071,
  NX: 6, NZ: 34, CS: 4.2, H: 3.1, inicio: [3, 21], saida: [1, 7], fone: [5, 19], longe: 150, mudo: 1,
  moedas: [[2, 30], [1, 12], [3, 5], [4, 12], [0, 14]], fundo: 0x8d9490, nevoa: [.021, .021], luz: [.98, 1.12], corLuz: 0xf4fbff, estica: { i: 2, de: 5, ate: 30, frase: '(Eu já passei por esta porta.)' },
  planta(P) {
    const { hW, vW, vazio } = P;
    for (let i = 0; i < 6; i++) for (let j = 0; j < 34; j++) vazio[i][j] = true;
    const fila = (i, a, b) => { for (let j = a; j <= b; j++) { vazio[i][j] = false; if (j < b) hW[i][j] = false; } };
    fila(2, 0, 33); fila(0, 2, 18); fila(4, 9, 30);
    for (const [i, a, b, e, d] of SALAS1) { fila(i, a, b); if (e !== null) vW[i - 1][e] = false; if (d !== null) vW[i][d] = false; }
  },
  monta(A) {
    const { E, L, THREE, CS, H, HX, HZ, cx, cz, rnd, NX, NZ, vazio } = A, { lam, basic } = E, B = lote(A), corr = i => i % 2 === 0;
    // paredes de escola: barrado de tinta até o meio, faixa de papel colado e manchas de umidade
    const par = (alto, baixo, faixa) => lam({ map: E.canvasTex(128, 96, (g, w, h) => {
      g.fillStyle = alto; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 500, ['rgba(255,255,255,.12)', 'rgba(60,60,50,.07)']); g.fillStyle = baixo; g.fillRect(0, 58, w, 38); g.fillStyle = faixa; g.fillRect(0, 55, w, 3);
      for (const [x, y, r] of [[8, 0, 20], [74, 0, 28], [108, 90, 22]]) { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, 'rgba(84,78,58,.2)'); q.addColorStop(.75, 'rgba(84,78,58,.1)'); q.addColorStop(1, 'rgba(84,78,58,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
      g.fillStyle = '#6d7470'; g.fillRect(0, h - 4, w, 4); }) });
    const pCor = par('#e9e2cf', '#a9cdb9', '#e2b9b2'), pSala = par('#dfe6ea', '#e8c7c0', '#a9c4d8'), esp = .2;
    const piso = lam({ map: E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#c9c8b6'; g.fillRect(0, 0, w, h); g.fillStyle = '#a9b8ae'; g.fillRect(0, 0, 16, 16); g.fillRect(16, 16, 16, 16); E.speckle(g, w, h, 130, ['rgba(70,70,60,.18)', 'rgba(255,255,255,.18)']); }, [NX * CS / 1.4, NZ * CS / 1.4]) });
    const forro = lam({ map: E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#d9dcd4'; g.fillRect(0, 0, w, h); g.fillStyle = '#b4b8ae'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); E.speckle(g, w, h, 60, ['#cdd0c7', '#e4e7df']); }, [NX * CS / 1.4, NZ * CS / 1.4]) });
    plano(A, piso, HX * 2, HZ * 2, 0, 0, 0); plano(A, forro, HX * 2, HZ * 2, 0, H, 0, true);
    const portaT = (cor, cor2) => lam({ map: E.canvasTex(48, 96, (g, w, h) => { g.fillStyle = '#efe9da'; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.fillRect(4, 4, w - 8, h - 4); E.speckle(g, w, h, 120, ['rgba(255,255,255,.12)', 'rgba(0,0,0,.08)']); g.fillStyle = cor2; g.beginPath(); g.arc(24, 27, 11, 0, 7); g.fill(); g.fillStyle = '#1b2024'; g.beginPath(); g.arc(24, 27, 8.5, 0, 7); g.fill(); g.fillStyle = 'rgba(200,220,230,.16)'; g.fillRect(19, 21, 3, 11); g.fillStyle = cor2; g.fillRect(9, 60, 30, 26); g.fillStyle = cor; g.fillRect(11, 62, 26, 22); g.fillStyle = '#c9b45a'; g.fillRect(38, 50, 4, 4); }) });
    const portas = [portaT('#d9a3a0', '#f0cfc8'), portaT('#9dbfd2', '#cfe2ea'), portaT('#d8c58a', '#efe4bd')], batente = lam({ color: 0xefe9da }), folha = [lam({ color: 0xd9a3a0 }), lam({ color: 0x9dbfd2 }), lam({ color: 0xd8c58a })];
    const fechadas = [];
    divisas(A, d => {
      if (!d.fechada && !d.v) return;
      const ladoC = d.v ? (corr(d.a[0]) && d.a[0] >= 0 && !vazio[d.a[0]][d.j] ? -1 : 0) + (d.b[0] < NX && corr(d.b[0]) && !vazio[d.b[0]][d.j] ? 1 : 0) : 0, dentroSala = d.v ? !ladoC : !corr(d.i);
      parede(B, d.v && ladoC || !dentroSala ? pCor : pSala, d, CS, H, esp, { tu: CS, tv: H }, d.fechada ? 0 : 1.3, 2.2);
      if (!d.v) return;
      if (!d.fechada) {   // porta aberta de verdade: o batente e a folha encostada para dentro da sala
        for (const k of [-1, 1]) B.caixa(batente, .28, 2.19, .1, d.x, 1.095, d.z + k * .68, { occ: false }); B.caixa(batente, .28, .1, 1.46, d.x, 2.24, d.z, { occ: false });
        const s = corr(d.a[0]) ? 1 : -1; B.caixa(folha[d.j % 3], 1.2, 2.14, .05, d.x + s * .76, 1.07, d.z - .74, { occ: false });
      } else if (ladoC && (d.j + (d.i + 1)) % 2 === 0) { const x = d.x + ladoC * (esp / 2 + .015); B.placa(portas[(d.j >> 1) % 3], 1.16, 2.24, x, 1.12, d.z, ladoC * Math.PI / 2); fechadas.push([x, d.z]); }
    });
    // o que ficou para trás: desenhos na parede, cabides, um casaco
    const crianca = [g => { g.fillStyle = '#e0b83a'; g.beginPath(); g.arc(24, 8, 5, 0, 7); g.fill(); g.strokeStyle = '#5a8a4a'; g.beginPath(); g.moveTo(0, 26); g.lineTo(32, 26); g.stroke(); g.strokeStyle = '#a04a3a'; g.strokeRect(6, 15, 11, 11); }, g => { g.strokeStyle = '#3a3a48'; for (const x of [8, 16, 24]) { g.beginPath(); g.arc(x, 11, 3, 0, 7); g.moveTo(x, 14); g.lineTo(x, 22); g.moveTo(x - 3, 17); g.lineTo(x + 3, 17); g.moveTo(x, 22); g.lineTo(x - 2, 27); g.moveTo(x, 22); g.lineTo(x + 2, 27); g.stroke(); } g.fillStyle = '#fffaf0'; g.fillRect(20, 6, 9, 9); }, g => { g.fillStyle = '#4e4358'; g.beginPath(); g.ellipse(16, 17, 6, 10, 0, 0, 7); g.fill(); g.fillStyle = '#fffaf0'; g.fillRect(13, 11, 2, 2); g.fillRect(18, 11, 2, 2); g.strokeStyle = '#d0883a'; g.beginPath(); g.moveTo(14, 26); g.lineTo(14, 30); g.moveTo(18, 26); g.lineTo(18, 30); g.stroke(); }].map(f => lam({ map: E.canvasTex(32, 32, g => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 32, 32); f(g); }) }));
    const metal = lam({ color: 0x8b908c }), casaco = lam({ color: 0xb06a5a });
    for (const [i, js] of [[2, [2, 9, 13, 18, 19, 22, 27, 31]], [0, [6, 13]], [4, [12, 22]]]) js.forEach((j, n) => { const s = n % 2 ? 1 : -1; if (vazio[i + s] && !vazio[i + s][j]) return; if (fechadas.some(([x, z]) => Math.abs(x - (cx(i) + s * CS / 2)) < .5 && Math.abs(z - cz(j)) < .2)) return; B.placa(crianca[(j + n) % 3], .42, .42, cx(i) + s * (CS / 2 - .115), 1.75, cz(j) + (n % 3 - 1) * .5, -s * Math.PI / 2); });
    for (const [j, c] of [[14, 0], [26, 1]]) { const x = cx(2) + CS / 2 - .14; B.caixa(metal, .04, .06, 1.7, x, 1.3, cz(j), { occ: false }); for (let k = -3; k <= 3; k++) B.caixa(metal, .1, .03, .03, x - .05, 1.27, cz(j) + k * .24, { occ: false }); if (c) B.caixa(casaco, .1, .55, .3, x - .09, .98, cz(j) + .48, { occ: false }); }
    // as salas: carteirinhas, quadro-negro. Todas viradas para o quadro, menos uma
    const mad = lam({ color: 0xc9a878 }), azul = lam({ color: 0x8fb0c4 }), lousa = lam({ map: E.canvasTex(64, 32, (g, w, h) => { g.fillStyle = '#8a6a44'; g.fillRect(0, 0, w, h); g.fillStyle = '#2f4a40'; g.fillRect(2, 2, 60, 28); E.speckle(g, w, h, 90, ['rgba(255,255,255,.12)']); g.fillStyle = 'rgba(240,240,230,.5)'; for (let y = 7; y < 26; y += 6) g.fillRect(8, y, 20 + (y * 5) % 26, 1); }) });
    SALAS1.forEach(([i, a, b], n) => { const zF = cz(a) - CS / 2; if (!(i === 1 && a === 7)) B.placa(lousa, 2.6, 1.2, cx(i), 1.6, zF + .13);
      if (i === 3 && a === 20) return;   // a sala por onde você chega está vazia
      for (const [dx, dz] of [[-1.35, -.2], [1.35, -.2], [-1.35, 1.5], [1.35, 1.5]]) { if (rnd() < .25) continue; const x = cx(i) + dx, z = (cz(a) + cz(b)) / 2 + dz; if (Math.abs(z - cz(a)) < 1 || Math.abs(z - cz(b)) < 1) { if (Math.abs(dx) < 1.3) continue; }
        const torta = n === 4 ? 1 : 0; B.caixa(mad, .62, .05, .44, x, .56, z, { occ: false }); for (const p of [-.26, .26]) for (const q of [-.17, .17]) B.caixa(azul, .035, .55, .035, x + p, .28, z + q, { occ: false }); const zc = z + (torta ? -.5 : .5); B.caixa(azul, .32, .04, .3, x, .34, zc, { occ: false }); B.caixa(azul, .32, .32, .04, x, .52, zc + (torta ? -.14 : .14), { occ: false }); for (const p of [-.13, .13]) B.caixa(azul, .03, .34, .03, x + p, .17, zc, { occ: false }); } });
    B.fecha();
    // nenhuma porta fechada abre
    const N = { n: 0 }; for (const [x, z] of fechadas) E.interact(E.hitbox(.24, 2.1, 1, x, 1.05, z), { label: () => '[E] Porta', act: () => { N.n++; E.noiseHit(.05, .16, 1700, null, 'highpass'); E.noiseHit(.1, .12, 420);
      if (N.n === 4) { E.later(1.3, () => { for (let k = 0; k < 3; k++) E.later(k * .4, () => E.noiseHit(.1, .22, 300)); }); E.later(3, () => E.say('(Bateram de volta.)', 3)); } else E.say(N.n % 3 === 1 ? '(Trancada.)' : N.n % 3 === 2 ? '(Trancada. Pelo vidro só dá pra ver escuro.)' : '(A maçaneta está gelada. Não gira.)', 2.4); } });
    return { ...lampadas(A, H, .36, (i, j) => j % 2 === 0, .5, 1.9, 0xf6fcff, 0x868c88), fechadas, tick() {} };
  },
};

/* ================================================================== 2 · A LOCADORA SEM FIM ================================================================== */
const LOCADORA = {
  id: 'locadora', nome: 'A locadora sem fim', dica: 'Todas as fitas estão sem etiqueta. Nenhuma foi devolvida.', seed: 1997,
  NX: 13, NZ: 13, CS: 3.5, H: 4.5, inicio: [0, 12], saida: [11, 0], fone: [6, 6], longe: 70, zumbe: .8, tv: 1,
  moedas: [[1, 9], [6, 3], [3, 4], [9, 9], [12, 5]], fundo: 0x17121f, nevoa: [.047, .047], luz: [.92, 1], corLuz: 0xd8c4ff,
  planta(P) {
    const { hW, vW, rnd } = P;
    // corredores de estante: duas quadras na vertical, duas na horizontal. De um setor para o outro a loja vira de lado
    const quadra = (x0, z0, x1, z1, vert) => { for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { if (vert && j < z1 && rnd() > .2) hW[i][j] = false; if (!vert && i < x1 && rnd() > .2) vW[i][j] = false; if (vert && i < x1 && (j === z0 || j === z1 ? rnd() < .55 : rnd() < .1)) vW[i][j] = false; if (!vert && j < z1 && (i === x0 || i === x1 ? rnd() < .55 : rnd() < .1)) hW[i][j] = false; } };
    quadra(0, 0, 5, 5, true); quadra(7, 0, 12, 5, false); quadra(0, 7, 5, 12, false); quadra(7, 7, 12, 12, true);
    for (let k = 0; k < 12; k++) { if (k !== 2 && k !== 9) hW[6][k] = false; if (k !== 3 && k !== 8) vW[k][6] = false; }   // as duas avenidas da loja, com tapumes no meio
    for (const [i, j] of [[2, 5], [9, 5], [4, 6], [8, 6], [11, 6]]) hW[i][j] = false; for (const [i, j] of [[5, 1], [5, 10], [6, 4], [6, 8], [6, 11]]) vW[i][j] = false;
    abre(P, 5, 6, 7, 6); abre(P, 9, 9, 10, 10);   // o balcão e o cantinho infantil
  },
  monta(A) {
    const { E, L, THREE, CS, H, HX, HZ, cx, cz, rnd } = A, { lam, basic } = E, B = lote(A), EST = 2.32, esp = .5;
    const lomb = ['#2a2632', '#3a2e44', '#5a2a34', '#28405a', '#4a4a3a', '#6a5a36', '#39303e', '#7a7468', '#30503f'];
    const fitas = v => lam({ map: E.canvasTex(140, 92, (g, w, h) => { g.fillStyle = '#4a3324'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 5; k++) { const y = 3 + k * 18; g.fillStyle = '#120d12'; g.fillRect(2, y, w - 4, 15); let x = 3; while (x < w - 6) { const l = 3 + (E.rnd() * 2 | 0); if (E.rnd() < (v ? .3 : .1)) { x += l + 3; continue; } const a = 12 + (E.rnd() * 3 | 0), deita = E.rnd() < .06; g.fillStyle = lomb[(E.rnd() * lomb.length) | 0]; if (deita) { g.fillRect(x, y + 11, 13, 4); x += 14; continue; } g.fillRect(x, y + 15 - a, l, a); g.fillStyle = 'rgba(230,224,205,.55)'; if (E.rnd() < .7) g.fillRect(x + 1, y + 18 - a, l - 2, 5); x += l + 1; } g.fillStyle = '#6a4a34'; g.fillRect(0, y + 15, w, 2); }
      g.fillStyle = '#5a3f2c'; g.fillRect(0, 0, 2, h); g.fillRect(w - 2, 0, 2, h); }) });
    const est = [fitas(0), fitas(1)], ponta = lam({ color: 0x4a3324 });
    const muro = lam({ map: E.canvasTex(64, 96, (g, w, h) => { g.fillStyle = '#2b3a4c'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 420, ['#263444', '#314256', '#22303f']); g.fillStyle = '#8c3f78'; g.fillRect(0, 34, w, 3); g.fillStyle = '#3b8a90'; g.fillRect(0, 40, w, 2); g.fillStyle = '#171d28'; g.fillRect(0, h - 6, w, 6); }) });
    const tap = lam({ map: E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#4a1f2c'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 700, ['#421a26', '#542433', '#3a1620']); for (let k = 0; k < 9; k++) { const x = E.rnd() * 60, y = E.rnd() * 60, c = ['#7a5a2a', '#2e5a62', '#6a3a62'][k % 3]; g.fillStyle = c; if (k % 3 === 0) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6, y + 2); g.lineTo(x + 1, y + 7); g.fill(); } else if (k % 3 === 1) { for (let q = 0; q < 4; q++) g.fillRect(x + q * 2, y + (q % 2) * 2, 2, 2); } else { g.fillRect(x, y, 5, 1); g.fillRect(x + 2, y - 2, 1, 5); } } }, [NXt(A) / 3, NXt(A) / 3]) });
    const forro = lam({ color: 0x1d1a26 });
    plano(A, tap, HX * 2, HZ * 2, 0, 0, 0); plano(A, forro, HX * 2, HZ * 2, 0, H, 0, true);
    const fig = [], vizinho = (v, i, j) => v ? A.vW[i] && A.vW[i][j] : A.hW[i] && A.hW[i][j];
    divisas(A, d => {
      if (!d.fechada) return;
      if (d.borda) return parede(B, muro, d, CS, H, .24, { tu: 2.4, tv: H });
      const comp = CS - .002, m = est[rnd() < .3 ? 1 : 0], o = { solid: true };   // a estante não chega ao teto: por cima dela dá pra ver as luzes, e às vezes mais alguém
      if (d.v) B.caixa(m, esp, EST, comp, d.x, EST / 2, d.z, o); else B.caixa(m, comp, EST, esp, d.x, EST / 2, d.z, o);
      B.caixa(ponta, d.v ? esp + .06 : comp + .04, .07, d.v ? comp + .04 : esp + .06, d.x, EST + .03, d.z, { occ: false });
      for (const k of [-1, 1]) { const livre = d.v ? !vizinho(true, d.i, d.j + k) : !vizinho(false, d.i + k, d.j); if (livre) B.caixa(ponta, d.v ? esp + .04 : .05, EST, d.v ? .05 : esp + .04, d.x + (d.v ? 0 : k * comp / 2), EST / 2, d.z + (d.v ? k * comp / 2 : 0), { occ: false }); }
      fig.push(d);
    });
    // cartazes nas paredes de fora: filmes que ninguém lembra
    const cartaz = (t, s, a, b, f) => lam({ map: E.canvasTex(48, 68, g => { g.fillStyle = a; g.fillRect(0, 0, 48, 68); f(g, b); g.fillStyle = b; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillText(t, 24, 52, 44); g.font = '5px monospace'; g.fillText(s, 24, 61, 44); }) });
    const CT = [cartaz('FIU FIU', 'VOLUME 2', '#3a1420', '#e8c070', (g, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(24, 24, 9, 14, 0, 0, 7); g.fill(); g.fillStyle = '#3a1420'; g.fillRect(19, 18, 3, 3); g.fillRect(26, 18, 3, 3); }), cartaz('NINGUÉM', 'BASEADO EM VOCÊ', '#1c2a3a', '#b8c8d0', (g, c) => { g.fillStyle = c; g.fillRect(14, 8, 20, 32); g.fillStyle = '#1c2a3a'; g.fillRect(16, 10, 16, 30); }), cartaz('O CORREDOR', 'ESTREIA: ONTEM', '#c8b060', '#3a3020', (g, c) => { g.strokeStyle = c; for (let k = 0; k < 5; k++) g.strokeRect(6 + k * 4, 6 + k * 3.4, 36 - k * 8, 34 - k * 6.8); }), cartaz('REBOBINE', 'POR FAVOR', '#242030', '#d88ac0', (g, c) => { g.strokeStyle = c; g.lineWidth = 2; for (const x of [15, 33]) { g.beginPath(); g.arc(x, 24, 7, 0, 7); g.stroke(); } g.strokeRect(5, 13, 38, 22); })];
    for (let k = 0; k < 13; k++) { const m = k * 5 % 4; if (k % 2) { B.placa(CT[m], 1, 1.42, cx(k), 1.7, -HZ + .14); B.placa(CT[(m + 1) % 4], 1, 1.42, cx(k), 1.7, HZ - .14, Math.PI); } else { B.placa(CT[m], 1, 1.42, -HX + .14, 1.7, cz(k), Math.PI / 2); B.placa(CT[(m + 2) % 4], 1, 1.42, HX - .14, 1.7, cz(k), -Math.PI / 2); } }
    // placas de setor penduradas. Repetidas e trocadas: a loja mente
    const setor = t => lam({ map: E.canvasTex(80, 20, g => { g.fillStyle = '#191426'; g.fillRect(0, 0, 80, 20); g.strokeStyle = '#8c3f78'; g.strokeRect(1, 1, 78, 18); g.fillStyle = '#d8d0b8'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(t, 40, 14, 72); }) }), ST = ['TERROR', 'INFANTIL', 'TERROR', 'SEM TÍTULO', 'LANÇAMENTOS', 'TERROR'].map(setor), fio = lam({ color: 0x0e0c14 });
    [[2, 2], [9, 1], [10, 4], [1, 8], [4, 10], [8, 8], [11, 10], [6, 2], [6, 10], [3, 5]].forEach(([i, j], k) => { const r = k % 2 ? Math.PI / 2 : 0, x = cx(i), z = cz(j); for (const s of [0, Math.PI]) B.placa(ST[k % 6], 1.7, .42, x + Math.sin(r + s) * .02, 3.05, z + Math.cos(r + s) * .02, r + s); for (const s of [-.7, .7]) B.caixa(fio, .02, 1.25, .02, x + (r ? 0 : s), 3.88, z + (r ? s : 0), { occ: false }); });
    // o balcão no cruzamento, sem ninguém
    { const m = lam({ color: 0x5a3a2a }), t = lam({ color: 0x8a8478 }), x = cx(6), z = cz(6) + CS / 2 - .45; B.caixa(m, 1.9, 1, .5, x + .55, .5, z, { occ: false, solid: true }); B.caixa(t, 2, .06, .6, x + .55, 1.03, z, { occ: false }); B.caixa(lam({ color: 0x2a2a30 }), .4, .3, .34, x + 1, 1.21, z, { occ: false }); }
    // o cantinho infantil: um tapete claro e bancos baixos, nas quinas
    { const m = lam({ color: 0x9a6a8a }), x = -HX + 10 * CS, z = -HZ + 10 * CS; const c = plano(A, lam({ color: 0x6a5a86 }), 4.4, 4.4, x, .015, z); void c; for (const [a, b] of [[-2.6, -2.6], [2.6, 2.6]]) { B.caixa(m, .5, .36, .5, x + a, .18, z + b, { occ: false }); E.circle(x + a, z + b, .32); } }
    B.fecha();
    // televisões de tubo em cima das estantes, todas fora do ar
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const cg = cv.getContext('2d'), im = cg.createImageData(32, 24), chiado = E.texFrom(cv), telaM = basic({ map: chiado }), casco = lam({ color: 0x23202a }), tvs = [];
    const rabisca = () => { const d = im.data; for (let k = 0; k < d.length; k += 4) { const v = 74 + Math.random() * 74 | 0; d[k] = v * .86; d[k + 1] = v * .95; d[k + 2] = v * 1.1; d[k + 3] = 255; } cg.putImageData(im, 0, 0); chiado.needsUpdate = true; };
    rabisca(); fig.filter((_, k) => k % 11 === 4).forEach((d, k) => { const g = E.add(new THREE.Group()), s = k % 2 ? 1 : -1; g.position.set(d.x, EST + .06, d.z); g.rotation.y = d.v ? s * Math.PI / 2 : s > 0 ? 0 : Math.PI; const c = new THREE.Mesh(new THREE.BoxGeometry(.72, .56, .46), casco); c.position.y = .28; g.add(c); const t = new THREE.Mesh(new THREE.PlaneGeometry(.54, .4), telaM); t.position.set(-.05, .3, .235); g.add(t); tvs.push(new THREE.Vector3(d.x, EST + .3, d.z)); });
    let tq = 0;
    return { ...lampadas(A, H - .5, .42, (i, j) => (i + j) % 2 === 0, .22, 1.9, 0xe9dcff, 0x35303f), tvs,
      tick(dt, { p }) { tq -= dt; if (tq <= 0) { tq = .1; rabisca(); } if (A.tvG) { let m = 99; for (const t of tvs) m = Math.min(m, Math.hypot(t.x - p.x, t.z - p.z)); A.tvG.gain.value += (.022 * Math.max(0, 1 - m / 6.5) - A.tvG.gain.value) * Math.min(1, dt * 4); } } };
  },
};
const NXt = A => A.HX * 2;

/* ================================================================== 3 · AS SALAS DE SEMPRE ================================================================== */
// o labirinto original. A planta sai da MESMA semente e na mesma ordem de sorteio da versão antiga: é sala por sala o mapa que existia antes da v1.11
const JC3 = 5, SALOES3 = [[1, 7, 3, 9], [5, 1, 8, 3]], noCorr3 = (i, j) => j === JC3 && i >= 1 && i <= 8;
const CLASSICA = {
  id: 'classica', nome: 'As salas de sempre', dica: 'Papel de parede amarelo. Carpete molhado. O zumbido das lâmpadas.', seed: 1367,
  NX: 10, NZ: 10, CS: 4.8, H: 3, inicio: [0, 9], saida: [9, 0], fone: [6, 2], longe: 60, zumbe: 1,
  moedas: [[1, 8], [3, JC3], [3, 3], [7, 1], [6, JC3]], fundo: 0xa89a5c, nevoa: [.046, .046], luz: [1.12, 1.2], corLuz: 0xfff0c0, estica: { j: JC3, de: 1, ate: 8, frase: '(Eu já passei por esta lâmpada.)' },
  planta({ vW, hW, rnd }) {
    const N = 10, seen = matriz(N, N, false), st = [[0, N - 1]]; seen[0][N - 1] = true;
    for (let i = 0; i < N; i++) if (noCorr3(i, JC3)) seen[i][JC3] = true;   // o corredor fica fora do sorteio (paredes fechadas dos dois lados)
    while (st.length) {
      const [i, j] = st[st.length - 1], nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen[a][b]);
      if (!nb.length) { st.pop(); continue; }
      const [a, b] = nb[(rnd() * nb.length) | 0]; if (a !== i) vW[Math.min(a, i)][j] = false; else hW[i][Math.min(b, j)] = false; seen[a][b] = true; st.push([a, b]);
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < N; j++) if (vW[i][j] && rnd() < .22) vW[i][j] = false;
    for (let i = 0; i < N; i++) for (let j = 0; j < N - 1; j++) if (hW[i][j] && rnd() < .22 && !noCorr3(i, j) && !noCorr3(i, j + 1)) hW[i][j] = false;
    for (let i = 0; i < N - 1; i++) vW[i][JC3] = false;   // aberto de ponta a ponta
    for (const [a, b, c, d] of SALOES3) for (let i = a; i <= c; i++) for (let j = b; j <= d; j++) { if (i < c) vW[i][j] = false; if (j < d) hW[i][j] = false; }
  },
  monta(A) {
    const { E, CS, H, HX, HZ } = A, { lam } = E, B = lote(A);
    const papel = lam({ map: E.canvasTex(32, 64, (g, w, h) => {
      g.fillStyle = '#d4c77e'; g.fillRect(0, 0, w, h); g.fillStyle = '#c1b46c';
      for (let y = -8; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillRect(x + 1, y + (x % 16 ? 2 : 6), 2, 2); g.fillRect(x + 3, y + 4, 2, 2); g.fillRect(x + 5, y + (x % 16 ? 6 : 2), 2, 2); }
      E.speckle(g, w, h, 90, ['#c9bc74', '#ddd18a']); g.fillStyle = '#9a8a4c'; g.fillRect(0, h - 3, w, 3); }, [1, 1]) });
    const carp = lam({ map: E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#a99559'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 400, ['#9c8850', '#b5a265', '#93804a']); }, [30, 30]) });
    const forro = lam({ map: E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#ddd5ae'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9b08a'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); E.speckle(g, w, h, 80, ['#cfc7a0', '#e6dfba']); }, [30, 30]) });
    plano(A, carp, HX * 2, HZ * 2, 0, 0, 0); plano(A, forro, HX * 2, HZ * 2, 0, H, 0, true);
    divisas(A, d => { if (d.fechada) parede(B, papel, d, CS, H, .24, { tu: 1.26, tv: H }); }); B.fecha();
    return { ...lampadas(A, H, .24, () => true), tick() {} };
  },
};

export const PRESETS = [PATIO, CORREDOR, LOCADORA, CLASSICA];
