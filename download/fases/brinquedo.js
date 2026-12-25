// FASE 3 · A sala de brincar. Paredes de nuvem, colunas, bolinhas, arco-íris e oito portas. Escolha uma.
import { urbano } from './urbano.js';
import { FALAS_DEPOIS } from './bicho.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd;
  E.seed(88);
  E.scene.background = new THREE.Color(0xc4dbe6);
  E.scene.fog = new THREE.FogExp2(0xcfe2ea, .022);
  E.camera.far = 80;
  L.floor = 'carpet'; L.speed = 1.9; L.eye = 1.6;
  E.osd('▶ PLAY', 'REGISTRO 1367 · ??/??/??');
  L.music = 'trilha'; L.musicVol = 0.2;
  L.clock = () => '00:00';
  const { lam, basic, box } = E;
  const X = 12, Z = 10, HT = 7, MZ = 3.4;    // salão 24 x 20 com mezanino ao fundo
  L.rect = { x0: -X, x1: X, z0: -Z, z1: Z };
  L.spawn = S.prevId === 'bicho' ? { x: 10, z: -1.5, yaw: Math.PI / 2 } : S.prevId === 'upperflags' ? { x: -6, z: 8, yaw: 0 } : { x: 0, z: 7.5, yaw: 0 };

  const clouds = E.canvasTex(64, 64, (g, w, h) => {
    g.fillStyle = '#a9c7da'; g.fillRect(0, 0, w, h);
    E.speckle(g, w, h, 200, ['#a1bfd3', '#b2cfe0']);
    g.fillStyle = '#eef6fa';
    for (const [x, y] of [[12, 14], [44, 40], [30, 56]]) { g.beginPath(); g.ellipse(x, y, 9, 4, 0, 0, 7); g.ellipse(x + 7, y - 2, 6, 4, 0, 0, 7); g.ellipse(x - 6, y + 1, 5, 3, 0, 0, 7); g.fill(); }
  }, [5, 2]);
  const wallM = lam({ map: clouds }), whiteM = lam({ color: 0xeef3f4 });
  const floorT = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#8cc7a0'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 160, ['#84bf98', '#96d1aa']); }, [16, 14]);
  const fl = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 2 * Z), lam({ map: floorT }))); fl.rotation.x = -Math.PI / 2;
  const ce = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * X, 2 * Z), basic({ color: 0xc9dbe4 }))); ce.rotation.x = Math.PI / 2; ce.position.y = HT;
  box(2 * X + .4, HT, .4, wallM, 0, HT / 2, -Z - .2); box(2 * X + .4, HT, .4, wallM, 0, HT / 2, Z + .2);
  box(.4, HT, 2 * Z + .4, wallM, -X - .2, HT / 2, 0); box(.4, HT, 2 * Z + .4, wallM, X + .2, HT / 2, 0);
  // mezanino (inalcançável, como no sonho)
  box(2 * X, .4, 5, whiteM, 0, MZ, -Z + 2.5);
  box(2 * X, 1.0, .3, whiteM, 0, MZ + .7, -Z + 5);
  const archUp = E.canvasTex(32, 48, g => {
    g.fillStyle = '#2a3440'; g.beginPath(); g.moveTo(6, 48); g.lineTo(6, 18); g.arc(16, 18, 10, Math.PI, 0); g.lineTo(26, 48); g.fill();
    ['#ff8f9f', '#ffd07a', '#9fe39a', '#8fc8ff'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 2; g.beginPath(); g.arc(16, 18, 12 + k * 2, Math.PI, 0); g.stroke(); });
  });
  for (const ax of [-8, 0, 8]) { const a = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.6, 2.4), basic({ map: archUp, transparent: true, alphaTest: .5 }))); a.position.set(ax, MZ + 1.4, -Z + .02); }
  // colunas
  for (const [x, z, r] of [[-5, -5, .5], [5, -5, .5], [2, 1.5, .75]]) {
    const c = E.add(new THREE.Mesh(new THREE.CylinderGeometry(r, r, HT, 12), whiteM)); c.position.set(x, HT / 2, z); L.occluders.push(c); E.circle(x, z, r);
  }
  // paredes soltas que escondem o caminho
  box(.45, HT, 5, whiteM, -7.5, HT / 2, 4, { solid: true });
  box(5, HT, .45, whiteM, 7.5, HT / 2, 2.5, { solid: true });
  E.add(new THREE.HemisphereLight(0xf2f8ff, 0xc8dcd2, 2.2));
  const dl = E.add(new THREE.DirectionalLight(0xffffff, .8)); dl.position.set(-5, 10, 6);

  /* arco-íris de brinquedo */
  const RB = [0xe8505a, 0xf39a3a, 0xf3d84a, 0x6cc46a, 0x5a9be0, 0x9a6ad0];
  function rainbow(x, z, s, ry) {
    const g = E.add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = ry;
    RB.forEach((c, k) => { const m = new THREE.Mesh(new THREE.TorusGeometry((1 - k * .14) * s, .07 * s, 6, 16, Math.PI), lam({ color: c })); g.add(m); });
    E.circle(x + Math.cos(ry) * s * .8, z - Math.sin(ry) * s * .8, .25 * s); E.circle(x - Math.cos(ry) * s * .8, z + Math.sin(ry) * s * .8, .25 * s);
  }
  rainbow(9, -7.5, 1.4, -.4); rainbow(-3, 6.5, .8, .3); rainbow(-9, -2, 1.1, 1.3);

  // v1.12: a sala ganhou brinquedos de verdade. Tudo nos cantos, no teto ou rente ao chão: o caminho entre as portas continua livre
  { const B = urbano(E, L, { noite: false }).lote(), C6 = ['#e8505a', '#f39a3a', '#f3d84a', '#6cc46a', '#5a9be0', '#9a6ad0'], M4 = (x, y, z, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z);
    // cubos de letras, empilhados tortos
    const letra = {}, cubo = (l, c, x, y, z, a, t = .62) => { const m = letra[l + c] || (letra[l + c] = lam({ map: E.canvasTex(32, 32, g => { g.fillStyle = '#f4e4c0'; g.fillRect(0, 0, 32, 32); g.fillStyle = C6[c]; g.fillRect(0, 0, 32, 3); g.fillRect(0, 29, 32, 3); g.fillRect(0, 0, 3, 32); g.fillRect(29, 0, 3, 32); g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(l, 16, 24); }) })), q = E.add(new THREE.Mesh(new THREE.BoxGeometry(t, t, t), m)); q.position.set(x, y + t / 2, z); q.rotation.y = a; };
    [['F', 0, -11, 0, -9.1, .2], ['I', 4, -10.2, 0, -9.2, -.15], ['U', 3, -11.1, 0, -8.3, .5], ['F', 2, -10.7, .62, -9.1, -.1], ['I', 5, -10.9, 1.24, -9, .35], ['U', 1, -10.8, 1.86, -9.05, -.2]].forEach(a => cubo(...a)); E.circle(-10.7, -8.9, .95);
    // o brinquedo de argolas, gigante
    for (let i = 0; i < 6; i++) B.geo(new THREE.TorusGeometry(.72 - i * .085, .15, 8, 20), C6[i], M4(-10.7, .16 + i * .27, 8.7, Math.PI / 2)); B.geo(new THREE.CylinderGeometry(.07, .1, 1.9, 8), '#f4e4c0', M4(-10.7, .95, 8.7)).geo(new THREE.SphereGeometry(.17, 10, 8), '#e8505a', M4(-10.7, 1.95, 8.7)); E.circle(-10.7, 8.7, .9);
    // gizes de cera encostados no canto
    [[11.2, 9.1, .1, -.16, 0], [10.6, 9.3, .02, -.2, 4], [11.35, 8.4, .2, .02, 3], [10.95, 8.9, .12, -.1, 2]].forEach(([x, z, rz, rx, c], i) => { const h = 1.9 + i * .22, m = M4(x, h / 2, z, -rx, 0, -rz), n = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h / 2 + .16, 0)), f = m.clone().multiply(new THREE.Matrix4().makeTranslation(0, h * .22, 0)); B.geo(new THREE.CylinderGeometry(.14, .14, h, 9), C6[c], m).geo(new THREE.ConeGeometry(.12, .32, 9), C6[c], n).geo(new THREE.CylinderGeometry(.146, .146, .16, 9), '#2a2430', f); }); E.circle(11, 9, .75);
    // bloquinhos esquecidos ao pé das paredes
    for (let i = 0; i < 26; i++) { const l = i % 4, u = (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, v = (Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1, a = u * 2 - 1, x = l < 2 ? (l ? 1 : -1) * (X - .3 - v * .5) : a * (X - 2), z = l < 2 ? a * (Z - 2) : (l === 2 ? 1 : -1) * (Z - .3 - v * .5), q = .16 + v * .14; B.geo(i % 3 === 0 ? new THREE.CylinderGeometry(q * .6, q * .6, q, 10) : i % 3 === 1 ? new THREE.ConeGeometry(q * .8, q * 1.2, 4) : new THREE.BoxGeometry(q, q, q * 1.5), C6[i % 6], M4(x, q * (i % 3 === 1 ? .6 : .5), z, 0, u * 6)); }
    E.add(B.fim());
    // tapete de amarelinha, na chegada
    const tp = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 4.4), lam({ map: E.canvasTex(68, 176, g => { g.fillStyle = '#f0e4d0'; g.fillRect(0, 0, 68, 176); g.font = 'bold 18px sans-serif'; g.textAlign = 'center'; [['1', 22, 150], ['2', 6, 124, 1], ['3', 22, 98], ['4', 6, 72, 1], ['5', 22, 46]].forEach(([n, x, y, dois], i) => { for (let k = 0; k < (dois ? 2 : 1); k++) { const xx = dois ? 9 + k * 26 : 22; g.fillStyle = C6[(i + k * 3) % 6]; g.fillRect(xx, y, 24, 24); g.fillStyle = '#fff'; g.fillText(dois ? String(i + 1 + (i > 1 ? 1 : 0) + k) : ['1', '', '4', '', '7'][i], xx + 12, y + 18); } }); g.fillStyle = C6[4]; g.beginPath(); g.arc(34, 42, 24, Math.PI, 0); g.fill(); g.fillStyle = '#fff'; g.font = 'bold 9px sans-serif'; g.fillText('CÉU', 34, 34); }) }))); tp.rotation.x = -Math.PI / 2; tp.position.set(-3.4, .02, 1.2); tp.rotation.z = .12;
    // o trenzinho dá voltas na coluna. Ninguém deu corda
    const TR = 1.75, tri = lam({ color: 0xb08a5a }); for (const r of [TR - .11, TR + .11]) { const t = E.add(new THREE.Mesh(new THREE.TorusGeometry(r, .015, 4, 48), lam({ color: 0x8a94a0 }))); t.rotation.x = Math.PI / 2; t.position.set(2, .05, 1.5); }
    { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.36, .03, .07), tri, 34), o = new THREE.Object3D(); for (let i = 0; i < 34; i++) { const a = i / 34 * 6.283; o.position.set(2 + Math.cos(a) * TR, .02, 1.5 + Math.sin(a) * TR); o.rotation.y = -a; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.computeBoundingSphere(); E.add(im); }
    const vag = [0, 1, 2, 3].map(i => { const V = urbano(E, L, { noite: false }).lote(); if (!i) V.cx(.2, .14, .36, 0, .17, 0, C6[0]).cx(.2, .22, .14, 0, .26, .13, C6[4]).geo(new THREE.CylinderGeometry(.03, .045, .14, 7), '#2a2430', M4(0, .3, -.1)); else V.cx(.2, .12, .3, 0, .16, 0, C6[[2, 3, 5][i - 1]]).geo(new THREE.IcosahedronGeometry(.08, 0), C6[[5, 0, 1][i - 1]], M4(0, .25, 0)); for (const a of [-.11, .11]) for (const b of [-.1, .1]) V.geo(new THREE.CylinderGeometry(.05, .05, .03, 8), '#2a2430', M4(a, .08, b, 0, 0, Math.PI / 2)); return E.add(V.fim()); });
    // móbile e balões presos no teto
    const mb = E.add(new THREE.Group()); mb.position.set(-3.2, HT - .2, 1.6); { const V = urbano(E, L, { noite: false }).lote(); V.cx(.02, .9, .02, 0, -.45, 0, '#ffffff').cx(2.6, .04, .04, 0, -.9, 0, '#f4e4c0').cx(.04, .04, 2.6, 0, -.9, 0, '#f4e4c0'); [[1.3, 0, 1.3], [-1.3, 0, .9], [0, 1.3, 1.1], [0, -1.3, 1.5]].forEach(([x, z, h], i) => V.cx(.012, h, .012, x, -.9 - h / 2, z, '#ffffff')); mb.add(V.fim()); }
    const fig = [g => { g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(16, 16, 13, 0, 7); g.fill(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.arc(22, 12, 11, 0, 7); g.fill(); }, g => { g.fillStyle = '#ffb0c8'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.283 - 1.57, r = i % 2 ? 6 : 14; g.lineTo(16 + Math.cos(a) * r, 16 + Math.sin(a) * r); } g.fill(); }, g => { g.fillStyle = '#fff'; for (const [x, y, r] of [[10, 18, 7], [17, 14, 9], [24, 18, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } }, g => { g.fillStyle = '#4e4358'; g.beginPath(); g.ellipse(16, 18, 7, 10, 0, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(12, 12, 3, 3); g.fillRect(18, 12, 3, 3); }].map((f, i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.75, .75), basic({ map: E.canvasTex(32, 32, f), transparent: true, alphaTest: .5, side: THREE.DoubleSide })), [x, z, h] = [[1.3, 0, 1.3], [-1.3, 0, .9], [0, 1.3, 1.1], [0, -1.3, 1.5]][i]; m.position.set(x, -.9 - h - .3, z); mb.add(m); return m; });
    const NB = 11, bl = new THREE.InstancedMesh(new THREE.SphereGeometry(.34, 10, 8), lam({ color: 0xffffff }), NB), bo = new THREE.Object3D(), bc = new THREE.Color(), bp = Array.from({ length: NB }, (_, i) => [((i * 7.3) % 21) - 10.5, ((i * 4.7) % 12) - 3.5, i * 1.9]), fp = new Float32Array(NB * 6), fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); for (let i = 0; i < NB; i++) bl.setColorAt(i, bc.set(C6[i % 6])); bl.frustumCulled = false; E.add(bl); const fio = E.add(new THREE.LineSegments(fg, new THREE.LineBasicMaterial({ color: 0xffffff }))); fio.frustumCulled = false;
    (L._anims || (L._anims = [])).push(() => { const t = L.t; vag.forEach((v, i) => { const a = -t * .55 + i * .235; v.position.set(2 + Math.cos(a) * TR, .03, 1.5 + Math.sin(a) * TR); v.rotation.y = -a; }); mb.rotation.y = t * .16; fig.forEach((m, i) => { m.rotation.y = t * (.4 + i * .1) + i; });
      for (let i = 0; i < NB; i++) { const [x, z, f] = bp[i], X1 = x + Math.sin(t * .4 + f) * .12, y = HT - .42 + Math.sin(t * .7 + f) * .04; bo.position.set(X1, y, z); bo.scale.set(1, 1.18, 1); bo.updateMatrix(); bl.setMatrixAt(i, bo.matrix); fp.set([X1, y - .4, z, x + Math.sin(t * .5 + f) * .05, y - 2.3, z], i * 6); } bl.instanceMatrix.needsUpdate = true; fg.attributes.position.needsUpdate = true; }); }

  /* bolinhas (dá pra chutar) */
  const BC = [0xe8505a, 0xf3d84a, 0x8fc8ff, 0x9fe3aa, 0xc79bff, 0xffffff, 0xf39a3a];
  const balls = []; L.bolas = balls;
  for (let i = 0; i < 18; i++) {
    const r = .18 + rnd() * .16;
    const m = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), lam({ color: BC[i % BC.length] })));
    m.position.set((rnd() - .5) * 20, r, (rnd() - .5) * 16);
    balls.push({ m, r, vx: 0, vz: 0, cd: 0 });
  }

  /* as portas */
  const SCENES = {
    praia: g => { const s = g.createLinearGradient(0, 0, 0, 60); s.addColorStop(0, '#f6a07a'); s.addColorStop(1, '#ffd9a8'); g.fillStyle = s; g.fillRect(0, 0, 64, 60); g.fillStyle = '#ffe27a'; g.beginPath(); g.arc(32, 58, 12, Math.PI, 0); g.fill(); g.fillStyle = '#5a8ab0'; g.fillRect(0, 58, 64, 12); g.fillStyle = '#ecd6a8'; g.fillRect(0, 70, 64, 26); },
    navio: g => { g.fillStyle = '#2f4a5e'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#d8c8a0'; g.fillRect(0, 66, 64, 30); g.fillStyle = '#3a2a22'; g.save(); g.translate(32, 66); g.rotate(-.18); g.fillRect(-24, -10, 48, 12); g.fillRect(-2, -42, 3, 34); g.fillStyle = '#e8e0d0'; g.fillRect(2, -40, 14, 16); g.restore(); },
    escada: g => { g.fillStyle = '#f5e6a8'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#e0cc84'; for (let k = 0; k < 8; k++) g.fillRect(8 + k * 5, 90 - k * 9, 56 - k * 5, 9); g.fillStyle = '#6fa8dc'; g.fillRect(46, 10, 12, 20); g.fillStyle = '#7a5a3a'; g.fillRect(0, 4, 7, 88); g.fillRect(58, 34, 6, 60); for (let y = 8; y < 88; y += 8) { g.fillStyle = y % 16 ? '#c8202c' : '#3a6a4a'; g.fillRect(1, y, 5, 5); } },
    rua: g => { const s = g.createLinearGradient(0, 0, 0, 50); s.addColorStop(0, '#5a3a6a'); s.addColorStop(1, '#e0907a'); g.fillStyle = s; g.fillRect(0, 0, 64, 50); g.fillStyle = '#3a3a40'; g.beginPath(); g.moveTo(0, 96); g.lineTo(30, 50); g.lineTo(34, 50); g.lineTo(64, 96); g.fill(); g.fillStyle = '#2a7a3a'; g.fillRect(6, 36, 12, 6); g.fillStyle = '#fff'; g.font = '4px monospace'; g.fillText('NAVIRAÍ', 6, 41); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(46, 16, 6, 3, 0, 0, 7); g.fill(); g.fillStyle = '#333'; g.fillRect(45, 15, 2, 2); },
    campo: g => { g.fillStyle = '#f7c3d6'; g.fillRect(0, 0, 64, 60); g.fillStyle = '#8fd17e'; g.beginPath(); g.ellipse(32, 80, 50, 30, 0, 0, 7); g.fill(); g.fillStyle = '#f4efe2'; g.beginPath(); g.moveTo(10, 96); g.lineTo(29, 54); g.lineTo(35, 54); g.lineTo(54, 96); g.fill(); g.fillStyle = '#ffd23a'; g.fillRect(25, 44, 6, 5); g.fillRect(33, 44, 6, 5); g.fillStyle = '#4a90d8'; g.fillRect(25, 48, 6, 2); g.fillRect(33, 48, 6, 2); },
    quarto: g => { g.fillStyle = '#c9b8e0'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#a58fc8'; g.fillRect(0, 70, 64, 26); g.fillStyle = '#fff'; g.fillRect(20, 20, 22, 28); g.strokeStyle = '#4e4358'; g.beginPath(); g.arc(31, 32, 5, 0, 7); g.stroke(); g.fillStyle = '#e8a0b0'; g.fillRect(4, 62, 26, 12); },
    vermelho: g => { g.fillStyle = '#8a0c12'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#3a0408'; g.fillRect(14, 50, 36, 3); g.fillStyle = '#f4e2a8'; g.fillRect(22, 34, 3, 3); g.fillRect(39, 34, 3, 3); },
    parede: g => { g.fillStyle = '#b8846a'; g.fillRect(0, 0, 64, 96); g.fillStyle = '#9a6a52'; for (let y = 0; y < 96; y += 6) { g.fillRect(0, y, 64, 1); for (let x = (y / 6) % 2 ? 0 : 8; x < 64; x += 16) g.fillRect(x, y, 1, 6); } },
  };
  const DOORS = [
    { id: 'praia', side: 'W', p: -1.5, rota: 'entardecer', color: 0xf6c1cf, line: '(Uma praia vazia, de tardinha.)' },
    { id: 'navio', side: 'W', p: 5.5, rota: 'noite', color: 0xbfe0f0, line: '(Um navio encalhado na areia, de noite.)' },
    { id: 'escada', side: 'E', p: -1.5, dest: 'bicho', color: 0xfbe3a1, line: '(Uma escada entre estantes sem fim. Lá em cima, alguém anda de um lado pro outro, resmungando.)' },
    { id: 'rua', side: 'E', p: 6, rota: 'noite', color: 0xcbb8ec, line: '(Uma avenida. A placa diz NAVIRAÍ.)' },
    { id: 'campo', side: 'S', p: -6, dest: 'upperflags', color: 0xbfeac0, line: '(Uma calçada branca no meio do campo. No fim dela, um par de tênis brilhando.)' },
    { id: 'quarto', side: 'S', p: 6, rota: 'noite', color: 0xf8cfa8, line: '(Um quarto de criança. Uma página de colorir na parede.)' },
    { id: 'vermelho', side: 'N', p: -4, color: 0xf2a6a6, bad: true },
    { id: 'parede', side: 'N', p: 4.5, color: 0xd6d6d6, wall: true },
  ];
  { const bq = E.add(E.club('bicho', 1.7)); bq.position.set(9.4, 0, 1.4); E.circle(9.4, 1.4, .45); let n = 0;
    E.interact(E.hitbox(1.1, 1.9, 1.1, 9.4, .95, 1.4), { label: () => S.dlg || S.cine ? '' : '[E] O Bicho que Sabe', act: () => {
      if (S.dlg || S.cine) return; const F = S.flags.bichoF || {}, k = !(S.flags.portas || {}).bicho ? 'semFase' : F.contou === 'escondeu' ? 'escondeu' : F.rota === 'sozinho' ? 'sozinho' : 'confiou';
      E.conversa([FALAS_DEPOIS[k][n++ % FALAS_DEPOIS[k].length]]); } }); }
  const archTex = E.canvasTex(48, 24, g => { ['#ff8f9f', '#ffc07a', '#fff07a', '#9fe39a', '#8fc8ff', '#c79bff'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(24, 24, 22 - k * 3, Math.PI, 0); g.stroke(); }); });
  const frameM = lam({ color: 0xffffff });
  DOORS.forEach(d => {
    const g = E.add(new THREE.Group());
    if (d.side === 'W') { g.position.set(-X, 0, d.p); g.rotation.y = Math.PI / 2; }
    if (d.side === 'E') { g.position.set(X, 0, d.p); g.rotation.y = -Math.PI / 2; }
    if (d.side === 'S') { g.position.set(d.p, 0, Z); g.rotation.y = Math.PI; }
    if (d.side === 'N') { g.position.set(d.p, 0, -Z); }
    d.g = g; g.updateMatrixWorld(true);
    const view = E.canvasTex(64, 96, SCENES[d.id]);
    const peek = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2.15), basic({ map: view, fog: false })); peek.position.set(0, 1.08, .02); g.add(peek);
    for (const [w, h, x, y] of [[.12, 2.3, -.61, 1.15], [.12, 2.3, .61, 1.15], [1.34, .12, 0, 2.24]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .12), frameM); f.position.set(x, y, .06); g.add(f); }
    const a = new THREE.Mesh(new THREE.PlaneGeometry(1.7, .85), basic({ map: archTex, transparent: true, alphaTest: .5 })); a.position.set(0, 2.7, .03); g.add(a);
    const hinge = new THREE.Group(); hinge.position.set(-.55, 0, .07); g.add(hinge);
    const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.15, .06), lam({ color: d.color })); leaf.position.set(.55, 1.08, 0); hinge.add(leaf);
    const knob = new THREE.Mesh(new THREE.BoxGeometry(.07, .07, .07), lam({ color: 0xf0d070 })); knob.position.set(.95, 1.0, .05); hinge.add(knob);
    L.occluders.push(leaf);
    d.hinge = hinge; d.open = 0; d.target = 0; d.locked = false; d.feita = false;   // v1.1: as três rotas se excluem e nenhuma volta para cá
    E.interact(leaf, {
      label: () => d.feita ? 'Você já voltou desta porta' : d.locked ? 'Trancada' : d.target ? (d.wall ? 'Só parede' : '[E] Entrar') : '[E] Abrir a porta',
      act: () => openDoor(d)
    });
    E.interact(peek, { label: () => d.target && !d.wall && !d.locked ? '[E] Entrar' : '', act: () => { if (d.target) openDoor(d); } });
    d.world = new THREE.Vector3(); g.localToWorld(d.world.set(0, 1.2, .8));
  });
  // v1.1: rota única imposta; com rotaSala salva (e fora de repetição de capítulo) só a porta da rota escolhida abre
  { const RS = !(E.repetindo && E.repetindo()) && S.flags.rotaSala;
    if (RS) DOORS.forEach(d => { if (!d.bad && !d.wall && (d.dest || 'navio') !== RS) { d.locked = true; d.escolhida = true; } }); }
  function openDoor(d) {
    if (d.feita) { E.sfx.knob(); E.say('(Já voltei dessa. A lembrança terminou.)', 2.8); return; }
    if (d.locked) { E.sfx.knob(); if (d.escolhida) E.say('(Trancada. O caminho já foi escolhido.)', 2.8); return; }
    if (!d.target) {
      d.target = 1; E.sfx.creak();
      if (d.bad) {
        L.redT = 1.2; E.later(.35, () => E.scare(.85, .5));
        E.later(1.3, () => { d.target = 0; d.locked = true; E.noiseHit(.2, .5, 400); S.noticed++; E.voice('p_essa_nao', 'Essa não.', 'tv'); });
        return;
      }
      if (d.wall) { E.say('(Só parede.)', 2.5); return; }
      E.say(d.line, 3.5);
      if (d.id === 'navio' && !S.clues.diario) E.later(.8, () => { paper.visible = true; E.noiseHit(.3, .1, 1200); E.say('(Um papel molhado escorregou pra fora.)', 3); });
      return;
    }
    if (d.wall) return;
    E.choice('Entrar por essa porta?', ['Entrar', 'Ainda não'], 1, 10).then(i => { if (i === 0) finish(d); });
  }
  // o papel do navio (pista 2)
  const navio = DOORS.find(d => d.id === 'navio');
  const paperTex = E.canvasTex(24, 32, g => { g.fillStyle = '#cfc6a8'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#5a6a7a'; for (let y = 4; y < 30; y += 3) g.fillRect(3, y, 8 + (y * 7) % 12, 1); g.fillStyle = 'rgba(80,110,140,.3)'; g.fillRect(10, 14, 14, 18); });
  const paper = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.3, .4), basic({ map: paperTex })));
  { const v = new THREE.Vector3(.5, .012, 1.7); navio.g.localToWorld(v); paper.position.copy(v); }
  paper.rotation.x = -Math.PI / 2; paper.rotation.z = .4; paper.visible = false;
  E.interact(paper, {
    label: () => paper.visible ? '[E] Ler o papel molhado' : '', act: () => {
      if (!paper.visible) return;
      S.clues.diario = true; E.save();
      E.note(`<small>DIÁRIO DE BORDO · PÁGINA SOLTA · SEM DATA</small>
        <h2>Encalhados há três noites</h2>
        <p>O assobio vem da praia sempre que escurece. Dois toques: um que sobe e um que desce. O cozinheiro jura que viu uma ave do tamanho de um homem, parada na areia, olhando o navio.</p>
        <p>Ninguém mais viu. Ninguém confirma.</p>
        <p class="hand">a gente aprendeu a não responder</p>`);
    }
  });

  /* ele, no mezanino, olhando lá de cima */
  const PXS = [[-6, -7.2], [0.5, -7.8], [7, -6.8], [-9.5, -8]];
  const px = E.add(E.sticker(1.75, { outline: true, s: .14 }));
  let pxI = 0, pxLook = 0, pxWas = false;
  const placePx = i => { const [x, z] = PXS[i]; px.position.set(x, MZ + .2, z); };
  placePx(0);

  // atravessar a porta: a fita segue para a avenida de Naviraí (de tardinha ou de noite)
  function finish(d) {
    if (L.leaving) return; L.leaving = true;
    if (d.dest) { S.rota = 'noite'; S.flags.rota = 'noite'; S.flags.porta = d.id; S.flags.rotaSala = d.dest; E.save(); E.whistle(.04); E.glitchText(d.dest === 'bicho' ? 'ARQUIVO' : 'CALÇADA', .6); E.later(.4, () => E.goTo(d.dest)); return; }   // v1.0: lembranças opcionais; no fim delas você volta pra cá
    S.rota = d.rota || 'noite'; S.flags.rota = S.rota; S.flags.porta = d.id;
    S.flags.rotaSala = 'navio';   // v1.1: uma rota só por campanha (navio, upperflags ou bicho); todas seguem para a sala branca
    E.save();
    E.whistle(.06);
    E.glitchText('REGISTRO 1491', .6);
    E.later(.4, () => E.goTo('navio'));   // antes de Naviraí, a fita pula para 1491
  }

  /* som: caixinha de música com eco, ar da sala */
  let mbus = null;
  L.ambience = bus => {
    const ac = E.ac();
    E.loopNoise('highpass', 2500, 0, .006, bus);
    mbus = E.gain(.7, bus);
    const dly = ac.createDelay(1); dly.delayTime.value = .38; const fb = ac.createGain(); fb.gain.value = .38;
    mbus.connect(dly); dly.connect(fb).connect(dly); dly.connect(bus);
  };
  const MEL = [784, 659, 523, 659, 784, 880, 784, 0, 698, 587, 494, 587, 698, 784, 698, 0];
  let noteT = 1, noteI = 0, voiceT = 22;
  const VOZ = [['p_essa', 'Essa? Essa?'], ['p_qualquer', 'Qualquer uma. Todas dão no mesmo lugar.'], ['p_quase', '...quase todas.'], ['p_ainda_aqui', 'Vocês ainda estão aqui?']];
  let voiceI = 0;

  L.enter = () => {
    E.later(1, () => E.voice('n_brinquedo', 'Última sala registrada antes da falha.', 'nar'));
    E.later(5, () => E.voice('p_escolha', 'Escolha uma porta.', 'tv', { pan: E.pan(px.position) }));
    E.later(7, () => E.toast('A sala de brincar<small>escolha uma porta · [H] dica</small>'));
  };
  const tmp = new THREE.Vector3();
  L.update = dt => {
    const p = E.player.pos;
    if (mbus) { noteT -= dt; if (noteT <= 0) { noteT = .55; const f = MEL[noteI++ % MEL.length]; if (f) E.tone(f, 1, .05, 'triangle', mbus, 0, Math.sin(L.t * .5) * 30); } }
    voiceT -= dt; if (voiceT <= 0 && !S.ended) { voiceT = 24 + Math.random() * 10; const [vid, vt] = VOZ[voiceI++ % VOZ.length]; E.voice(vid, vt, 'tv', { pan: E.pan(px.position) }); }
    // portas abrindo
    DOORS.forEach(d => { d.open += (d.target - d.open) * Math.min(1, dt * 5); d.hinge.rotation.y = -d.open * 1.75; });
    // vermelho
    if (L.redT > 0) { L.redT -= dt; L.red = Math.min(.8, L.redT * 1.4); L.glitch = .5; }   // vermelho que apaga suave (sem piscar)
    else { L.red = 0; L.glitch = 0; }
    // bolinhas
    balls.forEach(b => {
      const m = b.m, dx = m.position.x - p.x, dz = m.position.z - p.z, d = Math.hypot(dx, dz);
      b.cd -= dt;
      if (d < b.r + .35 && d > 0) { b.vx = dx / d * 2.4; b.vz = dz / d * 2.4; if (b.cd <= 0) { b.cd = .4; E.sfx.boing(); } }
      m.position.x += b.vx * dt; m.position.z += b.vz * dt;
      const k = Math.max(0, 1 - 1.6 * dt); b.vx *= k; b.vz *= k;
      if (m.position.x < -X + b.r || m.position.x > X - b.r) { b.vx *= -.7; m.position.x = Math.max(-X + b.r, Math.min(X - b.r, m.position.x)); }
      if (m.position.z < -Z + b.r || m.position.z > Z - b.r) { b.vz *= -.7; m.position.z = Math.max(-Z + b.r, Math.min(Z - b.r, m.position.z)); }
      for (const c of L.circles) { const ex = m.position.x - c.x, ez = m.position.z - c.z, ed = Math.hypot(ex, ez); if (ed < c.r + b.r && ed > 0) { m.position.x = c.x + ex / ed * (c.r + b.r); m.position.z = c.z + ez / ed * (c.r + b.r); const dot = b.vx * ex / ed + b.vz * ez / ed; b.vx -= 1.7 * dot * ex / ed; b.vz -= 1.7 * dot * ez / ed; } }
      for (const c of L.colliders) if (m.position.x > c.x0 - b.r && m.position.x < c.x1 + b.r && m.position.z > c.z0 - b.r && m.position.z < c.z1 + b.r) { b.vx *= -.7; b.vz *= -.7; m.position.x += b.vx * dt * 2; m.position.z += b.vz * dt * 2; }
      m.rotation.x += b.vz * dt / b.r; m.rotation.z -= b.vx * dt / b.r;
    });
    // ele no mezanino muda de lugar quando você desvia o olhar
    const look = E.looking(tmp.set(px.position.x, px.position.y + 1.3, px.position.z), .96);
    if (look) pxLook += dt;
    if (!look && pxWas && pxLook > 1.2) { pxI = (pxI + 1 + ((Math.random() * 2) | 0)) % PXS.length; placePx(pxI); pxLook = 0; E.whistle(.03, { pan: E.pan(px.position), delay: .3 }); }
    pxWas = look;
  };
  L.debug = { open: id => openDoor(DOORS.find(d => d.id === id)), locked: () => Object.fromEntries(DOORS.map(d => [d.id, !!d.locked])) };
  /* segredos do Clubex na sala de brincar */
  { const q = E.add(E.quadro('passaroEsferas', 1.1, .85, '#d8ecf4', 'SÓ SE VOCÊ PEDIR')); q.position.set(0, 1.9, Z - .02); q.rotation.y = Math.PI;
    E.ovo('esferas', q, 'Quadro', () => E.say('(O Pássaro das Esferas. Ele concede pedidos, mas só se você pedir.)', 4));
    const or = E.add(E.club('orelha', .75)); or.position.set(3.15, 0, 2.2);
    E.ovo('orelha', E.hitbox(.9, .8, .7, 3.15, .4, 2.2), 'Cachorro?', () => { E.say('ORELHA: Au.', 2.5, 'npc'); E.tone(520, .12, .05, 'square'); E.tone(420, .14, .05, 'square', null, .14); }); }
  E.moedas([[-8, null, 6], [-6, null, -6], [6, null, -5], [3, null, 8]]);
  // o passarinho só anima a escolher: nenhuma porta é melhor que a outra e ele não voa até nenhuma
  const ANIMA = ['Escolha uma porta e entre. A que der vontade.', 'Não tem porta certa. Abra uma e espie.', 'Pode olhar com calma. Quando uma te chamar, entre.', 'Todas esperam por alguém. Escolha a sua.'];
  let nDica = 0; L.aoDica = () => { nDica++; };
  L.hint = () => ({ text: ANIMA[nDica % ANIMA.length], target: null });
}
