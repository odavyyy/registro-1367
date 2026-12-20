// FASE · A Calçada Sagrada (v1.0, porta do campo da sala de brincar). Uma calçada branca e infinita cortando um campo rosado que vira noite.
// Marcão da Calçaria, três objetos de cuidado, marcas de garra do Passarex, o Acerolito Descalço e, no fim, a vigília diante dos tênis (as uper fléguis).
// Progresso em S.flags.upper.st: 0 chegou · 1 falou com o Marcão · 2 achou os três objetos (marcas) · 3 calçada limpa (santuário) · 4 vigília vencida (escolha final) · 5 acabou.
export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd, { lam, basic, box } = E;
  E.seed(1367);
  const fresh = () => ({ st: 0, obj: {}, mk: 0, prom: 0, acero: '', fungu: 0, intro: 0, egg: 0, vigs: 0, fim: '' });
  let U = S.flags.upper = Object.assign(fresh(), S.flags.upper || {});
  // terminada: entrando de novo pela porta, recomeça; vindo do CONTINUAR (fechou o jogo nos segundos finais), ela já valeu e segue para a sala das portas
  if (U.st >= 5) { if (S.started) U = S.flags.upper = fresh(); else E.later(.8, () => E.goTo('brinquedo')); }
  U.obj = U.obj || {};
  const PC = { x: 0, z: -80 }, SHOE = new THREE.Vector3(0, 1.2, -88.4), Z_MURO = -67.5;
  const pp = () => E.player.pos, curPos = () => ({ x: pp().x, z: pp().z, yaw: E.player.yaw });
  const ver = (id, q) => { try { E.diario && E.diario.ver(id, q); } catch (e) {} };
  L.semAssombro = true; L.floor = 'grass'; L.speed = 2.3; L.eye = 1.6; L.reach = 2.4;
  E.camera.far = 300;
  L.rect = { x0: -18, x1: 18, z0: -95, z1: 14 };
  L.walkable = (x, z) => x > -17.6 && x < 17.6 && z > (U.st < 3 ? Z_MURO : -94.5) && z < 13.6;
  L.spawn = { x: 0, z: 9, yaw: 0, pitch: -.04 };
  L.missaoNome = 'A CALÇADA SAGRADA';
  E.osd('▶ PLAY', 'CALÇADA SEM FIM');
  L.clock = () => ((17 + Math.floor(night * 7)) % 24) + ':00';

  /* ---------- céu, luz e névoa (entardecer que vira noite) ---------- */
  let night = 0;
  const C_DUSK = new THREE.Color(0xe9a6ba), C_NIGHT = new THREE.Color(0x15102b), tmpC = new THREE.Color();
  E.scene.background = new THREE.Color(C_DUSK); E.scene.fog = new THREE.FogExp2(C_DUSK.getHex(), .0165);
  const skyT = E.canvasTex(4, 64, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#4a3270'); gr.addColorStop(.38, '#b6709c'); gr.addColorStop(.52, '#f4a8a8'); gr.addColorStop(.56, '#ffd2b4'); gr.addColorStop(1, '#e9a6ba'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); });
  skyT.magFilter = skyT.minFilter = THREE.LinearFilter;
  const dome = E.add(new THREE.Mesh(new THREE.SphereGeometry(250, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })));
  const hemi = E.add(new THREE.HemisphereLight(0xffd6dc, 0x8a5a78, 2.3));
  const sunL = E.add(new THREE.DirectionalLight(0xffb27a, 1.1)); sunL.position.set(-10, 8, -60);
  const haloT = E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  haloT.magFilter = haloT.minFilter = THREE.LinearFilter;
  const halo = (x, y, z, s, color, op = .8, fog = true) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, fog })); sp.scale.set(s, s, 1); sp.position.set(x, y, z); sp.userData.s = s; sp.userData.op = op; E.add(sp); return sp; };
  const sun = halo(0, 20, -200, 110, 0xff9a5a, .85, false);
  const moon = halo(-70, 80, -170, 22, 0xcfd8ff, 0, false);
  const starP = new Float32Array(360 * 3); for (let i = 0; i < 360; i++) { const a = rnd() * 6.283, e = .12 + rnd() * 1.2, r = 240; starP[i * 3] = Math.cos(a) * Math.cos(e) * r; starP[i * 3 + 1] = Math.sin(e) * r; starP[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(starP, 3));
  const stars = E.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })));

  /* ---------- chão rosado, calçada branca e praça do santuário ---------- */
  const gT = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#cf8fa6'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 180, ['#c5849d', '#d99bb0', '#bf7c96']); }, [70, 70]);
  const fl = E.add(new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam({ map: gT }))); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -40);
  const tileT = rep => E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#f6f3ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#dcd6d2'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); E.speckle(g, w, h, 20, ['#efebe6', '#ffffff']); }, rep);
  const pavM = lam({ map: tileT([2, 75]), emissive: 0x1a1a24 }), pavM2 = lam({ map: tileT([6, 6]), emissive: 0x1a1a24 });
  const pav = E.add(new THREE.Mesh(new THREE.PlaneGeometry(3, 112), pavM)); pav.rotation.x = -Math.PI / 2; pav.position.set(0, .012, -42);
  const plaza = E.add(new THREE.Mesh(new THREE.CircleGeometry(8.6, 28), pavM2)); plaza.rotation.x = -Math.PI / 2; plaza.position.set(PC.x, .013, PC.z);
  for (const sx of [-1.56, 1.56]) box(.1, .05, 112, lam({ color: 0xe9e5e1 }), sx, .025, -42, { occ: false });
  const ring = E.add(new THREE.Mesh(new THREE.RingGeometry(3.1, 3.3, 32), basic({ color: 0xb89c5a }))); ring.rotation.x = -Math.PI / 2; ring.position.set(PC.x, .02, PC.z);

  /* ---------- postes ao longo da calçada (o Passarex apaga alguns) ---------- */
  const poleM = lam({ color: 0x3c3a4c }), LAMPS = [];
  for (let i = 0, z = 8; z >= -72; z -= 10, i++) {
    const x = i % 2 ? 2.2 : -2.2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 3.1, 6), poleM); pole.position.set(x, 1.55, z); E.add(pole);
    const arm = box(.5, .05, .05, poleM, x + (x > 0 ? -.22 : .22), 3.08, z, { occ: false });
    const bx = x + (x > 0 ? -.45 : .45), bulb = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), basic({ color: 0xffe9b0 })); bulb.position.set(bx, 2.98, z); E.add(bulb);
    const h = halo(bx, 2.98, z, 3.2, 0xffd890, .7);
    const l = { x, z, bx, bulb, h, on: true }; LAMPS.push(l); E.circle(x, z, .14);
    E.interact(E.hitbox(.8, 3.2, .8, x, 1.6, z), { label: () => !l.on && !S.dlg ? '[E] Acender o poste' : '', act: () => { if (!l.on) { l.on = true; E.tone(520, .3, .05, 'triangle'); E.tone(780, .25, .04, 'sine', null, .08); } } });
  }
  const lampOnLook = (l, on) => { l.bulb.material.color.setHex(on ? 0xffe9b0 : 0x3a3340); l.h.visible = on; };

  /* ---------- caixas de sapato empilhadas como altares (um InstancedMesh só) ---------- */
  const BX = [], VELAS = [], CAIXA_C = ['#c8b090', '#e8e0d0', '#b89a78', '#d8c0c8', '#a88a6a', '#efe6d2'];
  function altar(x, z, n = 4, s = 1) {
    for (let r = 0; r < n; r++) for (let k = 0; k < n - r; k++) {
      const w = .56 * s, ox = (k - (n - r - 1) / 2) * (w + .05);
      BX.push({ x: x + ox, y: .17 * s + r * .33 * s, z: z + (rnd() - .5) * .08, ry: (rnd() - .5) * .3, w, h: .32 * s, d: .38 * s, c: CAIXA_C[(rnd() * CAIXA_C.length) | 0] });
    }
    const ty = n * .33 * s + .08; E.circle(x, z, .5 * n * .5 + .35);
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .22, 6), lam({ color: 0xf4ecd8 })); cd.position.set(x, ty + .1, z); E.add(cd);
    const fl2 = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), basic({ color: 0xffd070 })); fl2.position.set(x, ty + .27, z); E.add(fl2);
    const hh = halo(x, ty + .3, z, 1.5, 0xffc060, .65); VELAS.push({ fl: fl2, h: hh, ph: rnd() * 6 });
  }
  altar(5.6, -8, 4); altar(7.8, -33, 4); altar(-6.5, -46, 4); altar(6.3, -58, 4); altar(-6, -64, 3);
  altar(-6.6, -86, 4); altar(6.6, -86, 4); altar(-4.6, -92, 3); altar(4.6, -92, 3);
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam({}), BX.length), o3 = new THREE.Object3D(), cc = new THREE.Color();
    BX.forEach((b, i) => { o3.position.set(b.x, b.y, b.z); o3.rotation.set(0, b.ry, 0); o3.scale.set(b.w, b.h, b.d); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, cc.set(b.c)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; E.add(im); }

  /* ---------- vitrines de sapataria abandonadas, no meio do nada ---------- */
  function vitrine(x, z, ry, nome, fala) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; E.add(g);
    const wood = lam({ color: 0x4a3a3e });
    const add = (w, h, d, m, px, py, pz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); g.add(b); return b; };
    add(2.4, 2.2, .1, wood, 0, 1.1, -.3); add(.1, 2.2, .7, wood, -1.2, 1.1, 0); add(.1, 2.2, .7, wood, 1.2, 1.1, 0); add(2.5, .1, .8, wood, 0, 2.2, 0); add(2.5, .14, .8, wood, 0, .07, 0);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.0), basic({ color: 0xffd9a0 })); glow.position.set(0, 1.1, -.24); g.add(glow);
    for (const sy of [.75, 1.4]) add(2.3, .04, .5, lam({ color: 0xdcd0c0 }), 0, sy, -.04);
    const SHC = [0xe8e0d0, 0xc84a52, 0x4a6ab0, 0x2a2a30, 0xe8c24a, 0x8fc8a0];
    for (const [sy, off] of [[.8, 0], [1.45, 0]]) for (let k = 0; k < 4; k++) { const sh = add(.16, .1, .34, lam({ color: SHC[(k + (sy > 1 ? 2 : 0)) % SHC.length] }), -.85 + k * .56 + off, sy + .07, -.04); sh.rotation.y = (rnd() - .5) * .5; }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.0), basic({ color: 0xaad4e8, transparent: true, opacity: .16, depthWrite: false })); glass.position.set(0, 1.1, .34); g.add(glass);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .5), basic({ map: E.canvasTex(96, 20, (c, w, h) => { c.fillStyle = '#2f2a34'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8c8a0'; c.font = 'bold 11px monospace'; c.textAlign = 'center'; c.fillText(nome, 48, 14); }) })); sign.position.set(0, 2.5, .05); g.add(sign);
    const volto = new THREE.Mesh(new THREE.PlaneGeometry(.36, .2), basic({ map: E.canvasTex(32, 18, (c, w, h) => { c.fillStyle = '#efe6c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a3a3a'; c.font = 'bold 8px monospace'; c.textAlign = 'center'; c.fillText('VOLTO JÁ', 16, 12); }) })); volto.position.set(.7, 1.1, .36); g.add(volto);
    const c = Math.cos(ry), s = Math.sin(ry), hx = Math.abs(c) > .5 ? 1.25 : .45, hz = Math.abs(c) > .5 ? .45 : 1.25; E.solid(x - hx, x + hx, z - hz, z + hz);
    E.interact(E.hitbox(1.6, 1.8, 1.0, x + s * .5, 1.1, z + c * .5), { label: () => S.dlg ? '' : '[E] Olhar a vitrine', act: () => E.say(fala, 4.2) });
    return g;
  }
  vitrine(-7, -20, Math.PI / 2, 'SAPATARIA', '(Todos os pares da vitrine são de um pé só. O esquerdo.)');
  vitrine(8.6, -42, -Math.PI / 2, 'CALÇADOS · FIM DE LINHA', '(Uma etiqueta: “Liquidação eterna”. Os preços são datas.)');
  vitrine(-9, -60, Math.PI / 2, 'PÉ DE ANJO', '(Um cartão: “Volto já”. Não tem poeira aqui, mas o cartão parece velhíssimo.)');

  /* ---------- pegadas que não são suas: chegam até o meio-fio e param ---------- */
  { const fT = E.canvasTex(16, 32, g => { g.fillStyle = 'rgba(70,28,60,.6)'; g.beginPath(); g.ellipse(8, 10, 5.5, 8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(8, 25, 4.2, 5.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; for (let y = 5; y < 16; y += 3) g.fillRect(4, y, 8, 1); });
    const fp = []; const trilhas = [[-15, 6, -1.9, 1.5], [14, -2, 1.9, -7], [-14, -30, -1.9, -29], [15, -52, 1.9, -53], [-15, -78, -8, -80], [-14, -49, -11.5, -61]];
    for (const [x0, z0, x1, z1] of trilhas) { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / .62), dx = (x1 - x0) / len, dz = (z1 - z0) / len; for (let i = 0; i <= n; i++) { const sd = i % 2 ? 1 : -1, cx = x0 + dx * i * .62 - dz * .14 * sd, cz = z0 + dz * i * .62 + dx * .14 * sd; fp.push([cx, cz, Math.atan2(-dx, -dz)]); } }
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .42), basic({ map: fT, transparent: true, depthWrite: false }), fp.length), o3 = new THREE.Object3D(); o3.rotation.order = 'YXZ';
    fp.forEach(([x, z, yw], i) => { o3.position.set(x, 0, z); o3.rotation.set(-Math.PI / 2, yw, 0); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
    im.instanceMatrix.needsUpdate = true; im.position.y = .03; E.add(im); }

  /* ---------- o santuário: pedestal, arco, os tênis sagrados ---------- */
  const white = lam({ color: 0xf0ece6 });
  for (const [r, h] of [[1.7, .18], [1.3, .36], [.95, .55]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), white); c.position.set(0, h / 2, -88.5); E.add(c); }
  E.circle(0, -88.5, 1.1);
  for (const sx of [-3.2, 3.2]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .26, 4.3, 10), white); c.position.set(sx, 2.15, -88.5); E.add(c); E.circle(sx, -88.5, .3); }
  box(7.2, .35, .5, white, 0, 4.45, -88.5, { occ: false });
  const shoes = new THREE.Group(); shoes.position.set(0, .55, -88.4); E.add(shoes);
  for (const sx of [-.15, .15]) {
    const sh = new THREE.Group(); sh.position.x = sx; shoes.add(sh);
    const part = (w, h, d, col, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic({ color: col })); m.position.set(px, py, pz); sh.add(m); };
    part(.16, .06, .48, 0xfff7e0, 0, .05, 0); part(.15, .15, .24, 0xffffff, 0, .15, -.11); part(.15, .09, .2, 0xfff2cc, 0, .1, .14); part(.152, .03, .26, 0x9fd8ff, 0, .19, -.1);
  }
  const shoeHalo = halo(0, 1.0, -88.4, 3.4, 0xfff0c0, .85), shoeLight = E.add(new THREE.PointLight(0xffe2a0, 2.4, 18, 1.6)); shoeLight.position.set(0, 2.2, -87.4);
  for (const rx of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 70), basic({ color: 0xffe9b0, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); b.position.set(0, 35, -88.5); b.rotation.y = rx; E.add(b); }
  E.interact(E.hitbox(1.6, 1.4, 1.6, 0, .9, -88.4), { label: () => S.dlg || U.st !== 4 ? '' : '[E] Os tênis sagrados', act: () => lock(tenis) });
  /* as três lâmpadas do santuário (alvos da vigília) */
  const SL = [];
  for (const [nm, x, z] of [['W', -7.2, -80], ['E', 7.2, -80], ['S', -2.5, -73.6]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 3.2, 6), poleM); pole.position.set(x, 1.6, z); E.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), basic({ color: 0xffe9b0 })); bulb.position.set(x, 3.3, z); E.add(bulb);
    SL.push({ nm, pos: new THREE.Vector3(x, 3.3, z), bulb, h: halo(x, 3.3, z, 3.6, 0xffd890, .75) }); E.circle(x, z, .2);
  }
  const ALVOS = [{ n: 'OS TÊNIS', pos: SHOE.clone(), h: shoeHalo, bulb: null }, { n: 'A LÂMPADA DO OESTE', pos: SL[0].pos, h: SL[0].h, bulb: SL[0].bulb }, { n: 'A LÂMPADA DO LESTE', pos: SL[1].pos, h: SL[1].h, bulb: SL[1].bulb }, { n: 'A LÂMPADA DA ENTRADA', pos: SL[2].pos, h: SL[2].h, bulb: SL[2].bulb }];

  /* ---------- objetos de cuidado ---------- */
  const OBJS = {};
  function objeto(k, x, y, z, mk, nome, fala) {
    const g = new THREE.Group(); g.position.set(x, y, z); E.add(g); mk(g);
    const h = halo(x, y + .12, z, 1.7, 0xcfe8ff, .7), hit = E.hitbox(.9, .7, .9, x, y + .15, z);
    const o = { g, h, hit, x, z, y, nome, fala };
    E.interact(hit, { label: () => S.dlg || U.st < 1 || U.obj[k] ? '' : '[E] Pegar: ' + nome, act: () => acha(k) });
    OBJS[k] = o; return o;
  }
  objeto('cad', -5.5, .1, -19, g => { const t = new THREE.Mesh(new THREE.TorusGeometry(.13, .013, 6, 18), basic({ color: 0xffffff })); t.rotation.x = Math.PI / 2; g.add(t); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .1, 5), basic({ color: 0xcfe8ff })); e.position.set(s * .08, 0, .17); e.rotation.x = Math.PI / 2; g.add(e); } }, 'cadarço abençoado', '(Um cadarço branco, sem um grão de poeira. Quente, como se alguém tivesse acabado de desamarrar.)');
  objeto('esc', 8.23, 1.06, -33, g => { const w = new THREE.Mesh(new THREE.BoxGeometry(.3, .05, .1), lam({ color: 0x8a5a3a })); g.add(w); const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .06, .08), lam({ color: 0xf0e0b0 })); b.position.set(.04, -.05, 0); g.add(b); }, 'escova de cerdas', '(Uma escova de cerdas macias. Cheira a sabão e a domingo.)');
  objeto('cai', -11.4, .13, -61.5, g => { const b = new THREE.Mesh(new THREE.BoxGeometry(.52, .22, .32), lam({ color: 0xe6d9c0 })); g.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(.55, .06, .35), lam({ color: 0xd8c8a8 })); l.position.y = .13; g.add(l); const r = new THREE.Mesh(new THREE.BoxGeometry(.53, .05, .08), basic({ color: 0xc8202c })); r.position.set(0, .06, .13); g.add(r); }, 'caixa original', '(A caixa original. Ainda tem papel de seda dentro e um recibo de 1997.)');

  /* ---------- marcas de garra do Passarex ---------- */
  const markT = E.canvasTex(32, 32, g => { for (const [c, o] of [['rgba(190,70,120,.55)', 1], ['rgba(36,10,30,.92)', 0]]) { g.strokeStyle = c; g.lineWidth = 2.2; for (const [a, b] of [[6, 4, 14, 28], [13, 3, 21, 29], [20, 4, 27, 27]].map(v => [[v[0] + o, v[1]], [v[2] + o, v[3]]])) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } } });
  const CFG = { mkGap: 14 }, MK = []; let mkIdx = U.mk, mkT = 0, mkMoveT = 14, lampT = 22, whiT = 12, lampDica = false;
  for (let i = 0; i < 6; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), basic({ map: markT, transparent: true, depthWrite: false, opacity: 1 })); m.rotation.x = -Math.PI / 2; m.visible = false; E.add(m);
    const hit = E.hitbox(1.3, .6, 1.3, 0, .3, 0), o = { m, hit, on: false, clean: i < U.mk, fade: 0, x: 0, z: 0 };
    E.interact(hit, { label: () => o.on && !o.clean && !o.fade && !S.dlg ? (U.obj.esc ? '[E] Esfregar a marca' : '[E] Marca de garra') : '', act: () => esfrega(o) });
    MK.push(o);
  }
  const putMark = (o, x, z) => { o.x = x; o.z = z; o.m.position.set(x, .04, z); o.m.rotation.z = (rnd() - .5) * 1.2; o.hit.position.set(x, .3, z); };
  const abertas = () => MK.filter(o => o.on && !o.clean);
  function spawnMark() {
    const o = MK.find(q => !q.on && !q.clean); if (!o) return;
    o.on = true; o.m.visible = true; o.m.material.opacity = 1; o.fade = 0; putMark(o, (rnd() - .5) * 1.9, -22 - mkIdx * 8 - rnd() * 2); mkIdx++;
    E.noiseHit(.12, .05, 700, null, 'bandpass');
  }
  function esfrega(o) {
    if (!U.obj.esc) { E.say('(Preciso de algo para limpar isso. Uma escova, talvez.)', 3); return; }
    if (!o.on || o.clean || o.fade) return;
    o.fade = .01; E.noiseHit(.7, .1, 2200, null, 'bandpass'); E.tone(300, .2, .03, 'triangle');
  }
  /* o Passarex: figura distante que some quando você chega perto */
  const px = E.add(E.sticker(1.75, { sil: true, eyes: true, s: .14 })); px.visible = false;
  const PX = { vis: false, cd: 2, side: 1, falou: false, whi: 14 };
  const frontZ = () => { const a = abertas(); return a.length ? Math.min(...a.map(o => o.z)) - 9 : -30 - mkIdx * 4; };

  /* ---------- personagens ---------- */
  // Marcão da Calçaria: ancestral dos descendentes, desenhado aqui (barba branca, boné, vassoura de calçada)
  const mcv = document.createElement('canvas'); mcv.width = 48; mcv.height = 96;
  { const g = mcv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#3d4a66'; g.beginPath(); g.moveTo(10, 94); g.lineTo(14, 36); g.lineTo(34, 36); g.lineTo(38, 94); g.fill(); g.fillStyle = '#5b6e94'; g.fillRect(22, 40, 4, 52);
    g.fillStyle = '#f4f4f0'; g.fillRect(12, 91, 10, 5); g.fillRect(26, 91, 10, 5);
    g.fillStyle = '#e8b896'; g.beginPath(); g.arc(24, 22, 10, 0, 7); g.fill();
    g.fillStyle = '#f2f2ee'; g.beginPath(); g.moveTo(14, 24); g.lineTo(34, 24); g.lineTo(30, 52); g.lineTo(24, 58); g.lineTo(18, 52); g.fill();
    g.fillStyle = '#2d3a52'; g.fillRect(13, 10, 22, 6); g.fillRect(10, 15, 17, 3);
    g.fillStyle = '#e8b896'; g.fillRect(21, 24, 6, 5); g.fillStyle = '#f2f2ee'; g.fillRect(16, 19, 6, 2); g.fillRect(26, 19, 6, 2); g.fillStyle = '#1a1a22'; g.fillRect(18, 21, 3, 2); g.fillRect(28, 21, 3, 2);
    g.fillStyle = '#8a6a3a'; g.fillRect(41, 22, 2, 70); g.fillStyle = '#e0c878'; g.beginPath(); g.moveTo(37, 94); g.lineTo(47, 94); g.lineTo(45, 82); g.lineTo(39, 82); g.fill();
    g.fillStyle = '#e8b896'; g.fillRect(36, 56, 6, 5); }
  try { E.retrato.registra('MARCÃO DA CALÇARIA', mcv, { cor: '#ffe9a8' }); E.retrato.apelido('FUNGURURURURURUSUSUSUUP', 'uperFleguis', '#9fd8ff'); } catch (e) {}
  const marcao = new THREE.Group(); { const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), basic({ map: E.texFrom(mcv), transparent: true, alphaTest: .5, side: THREE.DoubleSide })); mm.position.y = 1.05; marcao.add(mm); }
  marcao.position.set(2.9, 0, 2.5); E.add(marcao); L.billboards.push(marcao); const marcC = E.circle(2.9, 2.5, .4);
  E.interact(E.hitbox(1.5, 2.2, 1.5, 0, 1.1, 0, marcao.parent && marcao), { label: () => S.dlg ? '' : '[E] Falar com o Marcão', act: () => lock(falaMarcao) });
  const fungu = E.add(E.club('uperFleguis', 1.8)); fungu.position.set(-2.3, 0, -86.2); E.circle(-2.3, -86.2, .5);
  const zz = new THREE.Group(); { const zm = new THREE.Mesh(new THREE.PlaneGeometry(.7, .4), basic({ map: E.canvasTex(32, 18, g => { g.fillStyle = '#cfe8ff'; g.font = 'bold 12px monospace'; g.fillText('z z Z', 2, 14); }), transparent: true, alphaTest: .5 })); zz.add(zm); }
  zz.position.set(-2.3, 2.15, -86.2); zz.visible = false; E.add(zz); L.billboards.push(zz);
  E.interact(E.hitbox(1.4, 2.2, 1.4, -2.3, 1.1, -86.2), { label: () => S.dlg || V.on || U.st < 1 ? '' : U.st >= 4 ? '[E] Ela dorme. Deixe dormir.' : '[E] Falar com a Upper Flégui', act: () => lock(falaFungu) });
  const acero = E.add(E.club('acerolito', .85)); const acC = E.circle(4.9, -33.5, .3);
  const acHit = E.hitbox(1, 1.4, 1, 0, .7, 0); E.interact(acHit, { label: () => S.dlg || U.acero === 'mandou' || !acero.visible ? '' : '[E] Falar com o Acerolito Descalço', act: () => lock(falaAcero) });
  function atores() {
    const a = U.acero, st = U.st;
    let pos = [4.9, -33.5], vis = true;
    if (a === 'mandou') vis = false;
    else if (a === 'ajudou' && st >= 3) pos = [6.3, -77];
    else if (a === 'deixou') { if (st < 3) vis = false; else pos = st >= 4 ? [.9, -88.9] : [3.5, -91.2]; }
    acero.visible = vis; acero.position.set(pos[0], 0, pos[1]); acHit.position.set(pos[0], .7, pos[1]); acC.x = pos[0]; acC.z = pos[1]; acC.r = vis ? .3 : 0;
    marcao.position.set(...(st >= 4 ? [4.3, 0, -77.4] : [2.9, 0, 2.5])); marcC.x = marcao.position.x; marcC.z = marcao.position.z;
    zz.visible = st >= 4;
    for (const k in OBJS) { const o = OBJS[k], v = st >= 1 && !U.obj[k]; o.g.visible = v; o.h.visible = v; }
  }
  for (const g of [marcao, fungu, acero, zz, px]) g.userData.semGorro = true;   // dreamcore: ninguém de gorro de Natal
  atores();

  /* ---------- progresso ---------- */
  const nObj = () => (U.obj.cad ? 1 : 0) + (U.obj.esc ? 1 : 0) + (U.obj.cai ? 1 : 0);
  function setSt(n) { U.st = n; atores(); E.save({ pos: curPos() }); }
  let busy = false, retomou = !((U.st === 1 && U.obj.cad && U.obj.esc && U.obj.cai) || (U.st === 2 && U.mk >= 6));   // false: o save parou entre duas etapas
  const lock = async fn => { if (busy || S.dlg) return; busy = true; try { await fn(); } catch (e) { console.error('upperflags', e); } finally { busy = false; } };
  async function acha(k) {
    if (U.st < 1 || U.obj[k]) return;
    const o = OBJS[k]; U.obj[k] = 1; o.g.visible = false; o.h.visible = false; E.unInteract(o.hit);
    E.sfx && E.sfx.chime && E.sfx.chime(); E.toast('Objeto de cuidado<small>' + o.nome + ' · ' + nObj() + '/3</small>'); E.say(o.fala, 4.5);
    if (nObj() >= 3) {
      await new Promise(r => E.later(3.2, r));
      await E.conversa([['VOCÊ', '(Cadarço, escova e caixa. Os três.)'], ['VOCÊ', '(Agora as marcas. Se é que elas existem.)']]);
      E.whistle(.05, { pan: -.3 }); E.later(1.2, () => E.say('(Alguém assobiou, de longe. Duas notas: uma sobe, a outra desce.)', 4));
      setSt(2); mkT = 3;
    } else E.save({ pos: curPos() });
  }
  function fimMarcas() {
    PX.vis = false; px.visible = false; MK.forEach(o => o.hit.visible = false);
    E.later(1, async () => {
      await E.conversa([['VOCÊ', '(Limpa. Impecável. É estranho como isso me dá medo.)'], ['VOCÊ', '(O santuário deve estar logo ali, no fim da calçada.)']]);
      setSt(3); E.toast('A calçada está limpa<small>siga até o santuário</small>');
    });
  }

  /* ---------- conversas ---------- */
  async function promessa() {
    const i = await E.choice('Prometer ao Marcão que vai guardar os tênis sem tocar?', ['Prometo. Sem tocar.', 'Não prometo nada.'], 1, 25);
    if (i === 0) {
      U.prom = 1; E.decide('upper_promessa', 2, 'upper');
      await E.conversa([['MARCÃO DA CALÇARIA', 'Palavra de descendente pesa mais que concreto. Prossegui, meus descendentes.', '#ffe9a8']]);
    } else {
      U.prom = 0; E.decide('upper_promessa', -1, 'upper');
      await E.conversa([['MARCÃO DA CALÇARIA', 'Honesto. Isso eu respeito. Mas vou observar.', '#ffe9a8'], ['VOCÊ', '(Ele não piscou. Acho que ele nunca pisca.)']]);
    }
  }
  async function falaMarcao() {
    const st = U.st;
    if (st === 0) {
      await E.conversa([
        ['MARCÃO DA CALÇARIA', 'Pare, caminhante. Os pés primeiro: estão limpos? Ótimo. A calçada agradece.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'Eu sou o Marcão da Calçaria. Ancestral dos descendentes, guardião desta calçada e porteiro de ninguém.', '#ffe9a8'],
        ['VOCÊ', '(Ele fala como se cada frase fosse esculpida em concreto.)'],
        ['MARCÃO DA CALÇARIA', 'No fim dela repousam as uper fléguis. Tênis sagrados. Ninguém ousa tocar.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'Foram feitos para quem atravessou sem olhar para trás, na noite do primeiro assobio.', '#ffe9a8'],
        ['VOCÊ', 'Que assobio?'],
        ['MARCÃO DA CALÇARIA', 'Dessas perguntas a calçada responde sozinha. Mais tarde.', '#ffe9a8', { anim: 'treme' }],
        ['MARCÃO DA CALÇARIA', 'Há três objetos de cuidado espalhados pelo campo: um cadarço abençoado, uma escova de cerdas e a caixa original. Traga-os.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'E há marcas. Garras. Alguém passa por aqui sem fazer barulho, mas fazendo marca.', '#ffe9a8'],
        ['VOCÊ', '(Alguém. Claro.)'],
      ]);
      await promessa(); ver('marcao'); setSt(1);
    } else if (st === 1) {
      await E.conversa([['MARCÃO DA CALÇARIA', 'Cadarço, escova, caixa. A calçada não se limpa sozinha, e eu não saio daqui.', '#ffe9a8'], ['VOCÊ', '(Ele não sai daqui. Anotado.)']]);
    } else if (st === 2) {
      await E.conversa([['MARCÃO DA CALÇARIA', 'As marcas, caminhante. Só a escova resolve. Esfregue com respeito.', '#ffe9a8'], ['MARCÃO DA CALÇARIA', 'E não corra atrás de quem assobia. Ele é feito para você correr.', '#ffe9a8']]);
    } else if (st === 3) {
      await E.conversa([['MARCÃO DA CALÇARIA', 'A calçada está limpa. Vá ao santuário. A vigília é curta, mas o olhar é longo.', '#ffe9a8']]);
    } else {
      await E.conversa([['MARCÃO DA CALÇARIA', 'Eu nunca olho para os tênis. É o que mantém a calçada limpa. Decida, descendente.', '#ffe9a8']]);
    }
  }
  async function falaAcero() {
    const a = U.acero;
    if (!a) {
      await E.conversa([
        ['ACEROLITO DESCALÇO', 'Que isso? Uma calçada tão limpa que eu nem ousei pisar. Fiquei aqui na grama, descalço.', '#ffd23a'],
        ['VOCÊ', 'Por que descalço?'],
        ['ACEROLITO DESCALÇO', 'Meu par foi embora sozinho. Andou, andou e sumiu pelo campo. Tênis tem dessas.', '#ffd23a'],
        ['ACEROLITO DESCALÇO', 'Lá no fim tem um par brilhando. Eu só queria encostar. Um dedinho. Só pra saber se é macio.', '#ffd23a'],
        ['VOCÊ', '(Todo mundo aqui quer encostar nesses tênis. Menos eu. Em tese.)'],
        ['ACEROLITO DESCALÇO', 'O senhor de barba disse que ninguém ousa. Eu sou ninguém. Então eu posso, né?', '#ffd23a', { anim: 'pulo' }],
      ]);
      const i = await E.choice('O Acerolito Descalço quer encostar nos tênis sagrados.', ['Dar a ele outro par, da vitrine', 'Mandar embora', 'Deixar encostar nos tênis'], 0, 25);
      if (i === 0) {
        U.acero = 'ajudou'; E.decide('upper_acerolito', 1, 'upper');
        await E.conversa([
          ['VOCÊ', '(Numa vitrine perto daqui tem um par velho, do tamanho dele. Pego emprestado do abandono.)'],
          ['ACEROLITO DESCALÇO', 'Que isso? É um par! Pra mim? Ele é meio murcho. Eu amei.', '#ffd23a', { anim: 'pulo', ico: '!' }],
          ['ACEROLITO DESCALÇO', 'Vou andar atrás de você, bem longe, bem na grama. Obrigado!', '#ffd23a'],
        ]);
      } else if (i === 1) {
        U.acero = 'mandou'; E.decide('upper_acerolito', -1, 'upper');
        await E.conversa([
          ['VOCÊ', 'Não dá. Vai pra casa.'],
          ['ACEROLITO DESCALÇO', 'Que isso? Tá bom. Eu vou. Mas descalço eu volto.', '#ffd23a', { anim: 'treme' }],
        ]);
      } else {
        U.acero = 'deixou'; E.decide('upper_acerolito', -2, 'upper');
        await E.conversa([
          ['VOCÊ', 'Só um dedinho. Mas depressa.'],
          ['ACEROLITO DESCALÇO', 'Que isso?! Maravilha! Corro na frente. Eu aviso se for macio.', '#ffd23a', { anim: 'pulo', ico: '!' }],
        ]);
      }
      atores(); E.save({ pos: curPos() });
    } else if (a === 'ajudou') {
      await E.conversa([['ACEROLITO DESCALÇO', 'Que isso? Meus pés estão vestidos! De longe os tênis brilham mais bonito. Os meus são murchos, mas são meus.', '#ffd23a']]);
    } else if (a === 'deixou') {
      await E.conversa([['ACEROLITO DESCALÇO', 'Estou na frente. Não conta pra Ela.', '#ffd23a']]);
    }
  }
  async function falaFungu() {
    if (U.st < 3) {
      await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Ainda tem calçada suja lá atrás. Volte quando estiver limpa. Eu sou orgulhosa, não louca.', '#9fd8ff']]);
      return;
    }
    if (!U.intro) {
      await E.conversa([
        ['FUNGURURURURURUSUSUSUUP', 'PARE. Não chegue mais perto sem se apresentar. Eu sou Fungurururururusususuup, a Upper Flégui. Guardiã. Dona. Conhecida.', '#9fd8ff', { anim: 'susto', ico: '!' }],
        ['VOCÊ', 'Fungurururu... o quê?'],
        ['FUNGURURURURURUSUSUSUUP', 'Fungurururururusususuup. Três vezes seguidas e eu viro lenda. Mas ninguém tem coragem.', '#9fd8ff'],
        ['FUNGURURURURURUSUSUSUUP', 'Estes tênis são meus. Quer dizer: são de quem atravessou sem olhar para trás. Quer dizer: são meus.', '#9fd8ff'],
        ['FUNGURURURURURUSUSUSUUP', 'O Assobiador vem de noite. Ele se alimenta de susto e de atenção. Dê a atenção certa e ele passa fome.', '#9fd8ff'],
        ['FUNGURURURURURUSUSUSUUP', 'A regra é simples. Quatro luzes: os tênis, uma lâmpada de cada lado e uma na entrada, atrás de você. Uma delas brilha mais forte, de cada vez. Olhe para ela.', '#9fd8ff'],
        ['FUNGURURURURURUSUSUSUUP', 'Se você olhar para outro lado, ele chega mais perto. Se olhar para a luz certa, ele recua. Se ele chegar até você... bem. Eu não olhei.', '#9fd8ff', { anim: 'treme' }],
      ]);
      U.intro = 1; ver('fungu'); E.save({ pos: curPos() });
    }
    for (;;) {
      const i = await E.choice('A Upper Flégui espera.', ['Começar a vigília (cerca de 75 s)', 'Perguntar sobre os tênis', 'Chamar pelo nome: Fungurururururusususuup', 'Agora não'], 3, 30);
      if (i === 0) {
        await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Valendo. Olhe para a luz que brilha mais forte. Eu vou fingir que não tenho medo.', '#9fd8ff']]);
        comecaVigilia(false); return;
      } else if (i === 1) {
        await E.conversa([
          ['FUNGURURURURURUSUSUSUUP', 'Foram costurados na noite do primeiro assobio. Uma noite inteira de caminhada sem olhar para trás. Eu só segurei.', '#9fd8ff'],
          ['VOCÊ', 'Por que o Assobiador quer os tênis?'],
          ['FUNGURURURURURUSUSUSUUP', 'Ele não consegue andar sem deixar marca. Inveja quem passa e não deixa rastro. Cada marca dele é um recado: eu estive aqui.', '#9fd8ff'],
          ['FUNGURURURURURUSUSUSUUP', 'Ninguém responde. Por isso ele volta.', '#9fd8ff'],
        ]);
      } else if (i === 2) {
        const n = ++U.fungu; E.save({ pos: curPos() });
        if (U.egg) await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Já ouvi o suficiente por hoje. Eu me emocionei. Meu nariz está em recuperação.', '#9fd8ff']]);
        else if (n === 1) await E.conversa([['VOCÊ', 'Fungurururururusususuup.'], ['FUNGURURURURURUSUSUSUUP', 'Uma. Eu gostei. Continue.', '#9fd8ff', { anim: 'pulo' }]]);
        else if (n === 2) await E.conversa([['VOCÊ', 'Fungurururururusususuup!'], ['FUNGURURURURURUSUSUSUUP', 'Duas. Meu nariz coçou. Isso nunca falha. Mais uma, se for capaz.', '#9fd8ff', { anim: 'treme' }]]);
        else { await E.conversa([['VOCÊ', 'FUNGURURURURURUSUSUSUUP!'], ['FUNGURURURURURUSUSUSUUP', 'TRÊS! ELE DISSE TRÊS! Eu viro lenda! Chovam caixas!', '#9fd8ff', { anim: 'susto', ico: '!' }]]); U.egg = 1; ovo(); E.save({ pos: curPos() }); await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Foi sem querer querendo. Não conta pra ninguém. Conta pra todo mundo.', '#9fd8ff']]); }
      } else return;
    }
  }

  /* easter egg: chuva de caixas de sapato e postes rosa */
  const chuva = []; let eggT = 0;
  function ovo() {
    eggT = 12; E.glitchText('SUUUUP!', .8); E.sfx && E.sfx.chime && E.sfx.chime();
    [523, 659, 784, 1047, 1319].forEach((f, i) => E.tone(f, .5, .06, 'triangle', null, i * .12));
    const g = new THREE.BoxGeometry(.56, .3, .38);
    for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(g, lam({ color: new THREE.Color(CAIXA_C[i % CAIXA_C.length]) })); m.position.set(PC.x + (rnd() - .5) * 11, 9 + rnd() * 14, PC.z + (rnd() - .5) * 9); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); E.add(m); chuva.push({ m, v: 0, t: 0, pouso: false }); }
  }

  /* ---------- a vigília ---------- */
  const V = { on: false, t: 0, d: 24, dMax: 24, act: 0, actT: 0, grace: 0, whi: 3, secs: 75, per: 9, last: -1 };
  const hud = document.createElement('div');
  hud.style.cssText = 'position:fixed;left:50%;top:11%;transform:translateX(-50%);z-index:30;pointer-events:none;font:700 15px/1.35 monospace;color:#fff;text-align:center;text-shadow:0 0 6px #000,0 0 3px #000;display:none;min-width:320px;letter-spacing:.5px';
  hud.innerHTML = '<div style="color:#ffe9a8">VIGÍLIA</div><div>Olhe para a luz que brilha mais forte</div><div style="font-size:19px;color:#fff6c8"><span class="seta"></span> <span class="alvo"></span></div><div style="width:240px;height:8px;margin:6px auto 0;background:rgba(0,0,0,.55);border:1px solid #fff8"><i class="bar" style="display:block;height:100%;width:0;background:#e8505a"></i></div><div style="font-size:12px;opacity:.85;margin-top:3px"><span>O Assobiador chega perto quando você desvia</span> <span class="tm"></span></div>';
  document.body.appendChild(hud);
  const hSeta = hud.querySelector('.seta'), hAlvo = hud.querySelector('.alvo'), hBar = hud.querySelector('.bar'), hTm = hud.querySelector('.tm');
  const tmpV = new THREE.Vector3();
  function comecaVigilia(re) {
    V.on = true; V.t = 0; V.d = V.dMax; V.act = 3; V.actT = 0; V.grace = re ? 4.5 : 3; V.whi = 3; V.last = -1; V.vermelho = 0;
    U.vigs++; if (!re) E.save({ pos: { x: PC.x, z: PC.z + 2, yaw: 0 } });
    px.visible = true; px.position.set(0, 0, PC.z + V.d); hud.style.display = 'block'; sinal(3);
  }
  function sinal(i) { V.act = i; V.actT = 0; V.grace = Math.max(V.grace, 2.2); E.tone(660, .35, .05, 'triangle'); E.tone(990, .3, .035, 'sine', null, .1); hAlvo.textContent = ALVOS[i].n; }
  function vigilia(dt) {
    if (!V.on) return;
    if (S.dlg || S.dead || S.noteOpen || S.choosing || S.paused || L.leaving) return;
    V.t += dt; V.actT += dt;
    if (V.actT >= V.per) { let n; do n = (Math.random() * 4) | 0; while (n === V.act); sinal(n); }
    if (V.grace > 0) V.grace -= dt;
    const a = ALVOS[V.act], vendo = E.looking(a.pos, .92);
    if (V.grace <= 0) V.d = vendo ? Math.min(V.dMax, V.d + .55 * dt) : V.d - .95 * dt;
    px.position.set(0, 0, PC.z + V.d);
    V.whi -= dt; if (V.whi <= 0) { V.whi = 3 + Math.max(0, V.d) * .3; E.whistle(.015 + (1 - V.d / V.dMax) * .06, { pan: E.pan(px.position) }); }
    L.red = Math.max(0, (9 - V.d) / 9) * .42;
    const dx = a.pos.x - pp().x, dz = a.pos.z - pp().z, ln = Math.hypot(dx, dz) || 1, fl = Math.hypot(E.fwd.x, E.fwd.z) || 1, fx = E.fwd.x / fl, fz = E.fwd.z / fl;
    const lado = (-fz * dx + fx * dz) / ln, frente = (fx * dx + fz * dz) / ln;
    hSeta.textContent = vendo ? '●' : frente < -.4 && Math.abs(lado) < .6 ? '↻ ATRÁS' : lado < 0 ? '◀◀' : '▶▶';
    hBar.style.width = Math.round((1 - Math.max(0, V.d) / V.dMax) * 100) + '%';
    const s = Math.max(0, Math.ceil(V.secs - V.t)); if (s !== V.last) { V.last = s; hTm.textContent = '· ' + s + ' s'; }
    if (V.d <= 2.2) { perde(); return; }
    if (V.t >= V.secs) ganha();
  }
  function perde() {
    V.on = false; hud.style.display = 'none'; E.whistle(.1, { pan: E.pan(px.position) });
    E.die(() => { pp().set(PC.x, 0, PC.z + 1); E.player.yaw = 0; px.position.set(0, 0, PC.z + V.dMax); L.red = 0; comecaVigilia(true); E.say('(Recomeçando a vigília. Olhe para a luz que brilha mais forte.)', 4); });
  }
  async function ganha() {
    V.on = false; hud.style.display = 'none'; L.red = 0;
    E.whistle(.04, { pan: E.pan(px.position) }); E.later(.8, () => E.whistle(.025, { pan: E.pan(px.position), pitch: .85 }));
    E.say('(Ele parou. Virou. Foi embora devagar, e a calçada não fez um ruído.)', 4.5);
    await new Promise(r => E.later(3, r));
    px.visible = false; setSt(4);
    const l1 = [
      ['FUNGURURURURURUSUSUSUUP', 'Ele... foi? Foi! Eu sabia. Eu nunca duvidei. Duvidei dois por cento.', '#9fd8ff', { anim: 'pulo', ico: '!' }],
      ['FUNGURURURURURUSUSUSUUP', 'Agora me deixe descansar os olhos um minutinho. UM. Se alguém encostar nos tênis, eu sinto. Eu sinto tudo. (bocejo)', '#9fd8ff'],
    ];
    await E.conversa(l1);
    if (U.acero === 'deixou') await E.conversa([['ACEROLITO DESCALÇO', 'Que isso?! É macio! É macio demais!', '#ffd23a', { anim: 'pulo', ico: '!' }], ['VOCÊ', '(A Upper Flégui não acordou. Ronca pelo nariz.)']]);
    else await E.conversa([['VOCÊ', '(Ela ronca pelo nariz. A calçada inteira está em silêncio, e os tênis brilham sozinhos.)']]);
    E.say('(Ninguém está olhando. Os tênis estão ao alcance.)', 4); E.toast('Os tênis estão ao alcance<small>ninguém está olhando</small>');
  }

  /* ---------- o fim: calçar, tocar ou devolver ---------- */
  async function tenis() {
    if (U.st !== 4) return;
    const i = await E.choice('Os tênis estão ao alcance. Ninguém está olhando.', ['Calçar as uper fléguis', 'Encostar só um dedo', 'Devolver à caixa original'], 2, 30);
    if (i === 2) {
      U.fim = 'dev'; E.decide('upper_devolveu', 2, 'upper');
      await E.conversa([['VOCÊ', '(Eu abro a caixa original, ajeito o papel de seda e deito os tênis dentro. Amarro o cadarço abençoado em volta, num laço.)']]);
      shoes.visible = false; shoeHalo.visible = false; shoeLight.intensity = .6; E.sfx && E.sfx.chime && E.sfx.chime();
      await E.conversa([
        ['FUNGURURURURURUSUSUSUUP', 'Hm? Eu estava só descansando os olhos. Os tênis... estão na caixa?', '#9fd8ff', { anim: 'susto' }],
        ['FUNGURURURURURUSUSUSUUP', 'Você devolveu. Nunca ninguém devolveu. Meu nariz está arrepiado de orgulho. E de ciúme, um pouquinho.', '#9fd8ff', { anim: 'pulo', ico: '!' }],
      ]);
      if (U.acero === 'ajudou') await E.conversa([['ACEROLITO DESCALÇO', 'Que isso? De longe eles brilham mais bonito. Os meus são murchos, mas são meus.', '#ffd23a']]);
      if (U.prom) await E.conversa([['MARCÃO DA CALÇARIA', 'Palavra cumprida. Isso pesa mais que concreto. Prossegui, meus descendentes.', '#ffe9a8']]);
      else await E.conversa([['MARCÃO DA CALÇARIA', 'Não jurou e cumpriu. A calçada anota quem jura e quem faz. Gosta mais de quem faz.', '#ffe9a8']]);
      E.voice('n_upperflags_fim_a', 'A calçada ficou limpa. Os tênis voltaram a dormir.', 'nar');
    } else {
      U.fim = 'toc';
      if (U.prom) E.quebra('upper_promessa', -2); else E.decide('upper_tocou', -2, 'upper');
      if (i === 0) await E.conversa([['VOCÊ', '(Só um instante. Só pra saber o tamanho. Eu calço um pé... e eles cabem. Cabem como se eu já tivesse atravessado a calçada.)']]);
      else await E.conversa([['VOCÊ', '(Só um dedo. Só pra saber se é macio. É macio. É macio demais.)']]);
      shoeHalo.material.color.setHex(0xff9ab0); shoeLight.color.setHex(0xff8aa0); E.noiseHit(.8, .2, 300); E.scare && E.scare(.5, .3);
      E.whistle(.05, { pan: .4 }); E.later(1, () => E.whistle(.03, { pan: -.4, pitch: 1.1 }));
      await E.conversa([
        ['FUNGURURURURURUSUSUSUUP', 'O QUÊ?! Eu fechei o olho UM instante! Eu sou orgulhosa, ciumenta e agora estou furiosa!', '#9fd8ff', { anim: 'susto', ico: '!' }],
        ['FUNGURURURURURUSUSUSUUP', 'Você tocou! Os meus tênis têm a sua marca agora. A calçada inteira vai saber.', '#9fd8ff', { anim: 'treme' }],
      ]);
      if (U.prom) await E.conversa([['MARCÃO DA CALÇARIA', 'Você prometeu. A palavra de um descendente é concreto fresco: depois que seca, fica. Eu não vou esquecer.', '#ffe9a8']]);
      else await E.conversa([['MARCÃO DA CALÇARIA', 'Não prometeu, é verdade. Mas a calçada é mais velha que as promessas.', '#ffe9a8']]);
      E.voice('n_upperflags_fim_b', 'A calçada continua branca. Mas agora tem uma marca que ninguém pediu.', 'nar');
    }
    U.st = 5; (S.flags.portas = S.flags.portas || {}).upperflags = 1; E.save();
    await new Promise(r => E.later(4, r));
    E.goTo('brinquedo');
  }

  /* ---------- som: vento, zumbido grave e passos que não são seus ---------- */
  L.ambience = bus => {
    E.loopNoise('lowpass', 420, 0, .014, bus); E.loopNoise('highpass', 5000, 0, .0025, bus);
    const ac = E.ac(), o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 55; const gg = E.gain(.012, bus); o.connect(gg); o.start();
    const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = 82.5; const g2 = E.gain(.006, bus); o2.connect(g2); o2.start();
    const lf = ac.createOscillator(); lf.frequency.value = .07; const lg = ac.createGain(); lg.gain.value = .006; lf.connect(lg); lg.connect(gg.gain); lf.start();
  };
  let stepT = 25, pingT = 18;

  L.enter = () => {
    ver('upperflags', true);
    E.later(1, () => E.voice('n_upperflags_inicio', 'Uma calçada branca no meio do campo. Ninguém caminha nela, e ela continua limpa.', 'nar'));
    E.later(6, () => E.toast('A Calçada Sagrada<small>' + (U.st ? 'continuando de onde parou' : 'fale com o Marcão') + ' · [H] dica</small>'));
    if (U.st >= 4) E.later(2, () => E.say('(Os tênis estão ao alcance. Ninguém está olhando.)', 4));
  };
  L.exit = () => { V.on = false; hud.remove(); L.red = 0; };

  /* ---------- laço ---------- */
  L.update = dt => {
    const t = L.t, p = pp();
    // entardecer -> noite
    const alvoN = U.st >= 4 || V.on ? 1 : Math.min(1, [.08, .26, .46, .7, 1, 1][U.st] + .2 * Math.max(0, Math.min(1, (12 - p.z) / 90)));
    night += (alvoN - night) * Math.min(1, dt * .35);
    tmpC.lerpColors(C_DUSK, C_NIGHT, night); E.scene.background.copy(tmpC); E.scene.fog.color.copy(tmpC);
    dome.material.color.setRGB(1 - .84 * night, 1 - .86 * night, 1 - .66 * night);
    hemi.intensity = 2.3 - 1.25 * night; hemi.color.setRGB(1 - .45 * night, .84 - .3 * night, .86 - .05 * night); sunL.intensity = 1.1 * (1 - night);
    sun.material.opacity = Math.max(0, .85 - night * 1.15); moon.material.opacity = Math.max(0, (night - .5) * 1.5); stars.material.opacity = Math.max(0, (night - .4) * 1.4);
    const em = .1 + .2 * night; pavM.emissive.setRGB(em, em, em * 1.2); pavM2.emissive.copy(pavM.emissive);
    // brilhos
    const eggK = eggT > 0 ? 1 : 0; if (eggT > 0) eggT -= dt;
    shoeHalo.scale.setScalar(shoeHalo.userData.s * (1 + .08 * Math.sin(t * 1.6))); shoes.position.y = .55 + .03 * Math.sin(t * 1.4); shoes.rotation.y = t * .5;
    VELAS.forEach(v => { const k = 1 + .15 * Math.sin(t * 5 + v.ph) + .1 * Math.sin(t * 9 + v.ph * 2); v.fl.scale.setScalar(k); v.h.material.opacity = .55 + .1 * k * .5; });
    for (const k in OBJS) { const o = OBJS[k]; if (o.g.visible) { o.g.position.y = o.y + .03 * Math.sin(t * 2 + o.x); o.g.rotation.y = t * .6; o.h.scale.setScalar(o.h.userData.s * (1 + .1 * Math.sin(t * 2.4))); } }
    LAMPS.forEach(l => { l.h.material.color.setHex(eggK ? 0xff9ad0 : 0xffd890); if (eggK && l.on) l.bulb.material.color.setHex(0xff9ad0); else if (!eggK && l.on) l.bulb.material.color.setHex(0xffe9b0); });
    ALVOS.forEach((a, i) => { if (!a.h) return; if (V.on) { const ativo = i === V.act; a.h.material.opacity = ativo ? .95 : .18; a.h.scale.setScalar(a.h.userData.s * (ativo ? 1.55 + .15 * Math.sin(t * 3) : .75)); if (a.bulb) a.bulb.material.color.setHex(ativo ? 0xffffff : 0x5a5060); } else { a.h.material.opacity = a.h.userData.op; if (i) a.h.scale.setScalar(a.h.userData.s); if (a.bulb) a.bulb.material.color.setHex(0xffe9b0); } });
    // chuva de caixas
    for (let i = chuva.length - 1; i >= 0; i--) { const c = chuva[i]; if (!c.pouso) { c.v += 9.8 * dt; c.m.position.y -= c.v * dt; if (c.m.position.y <= .15) { c.m.position.y = .15; c.pouso = true; E.noiseHit(.08, .05, 300); } } else { c.t += dt; if (c.t > 25) { c.m.scale.multiplyScalar(1 - dt * 1.5); if (c.m.scale.x < .05) { c.m.parent.remove(c.m); chuva.splice(i, 1); } } } }
    // Passarex e as marcas
    if (U.st === 2) {
      mkT -= dt; if (mkT <= 0 && abertas().length < 3 && mkIdx < 6) { const fz = -22 - mkIdx * 8; if (Math.abs(p.z - fz) > 7) { spawnMark(); mkT = CFG.mkGap; } else mkT = 2; }
      if (!PX.vis) { PX.cd -= dt; const fz = Math.max(-70, frontZ()); if (PX.cd <= 0 && Math.abs(p.z - fz) > 17) { PX.vis = true; px.visible = true; px.position.set(PX.side * 5.5, 0, fz); if (!PX.falou) { PX.falou = true; E.say('(Lá longe, uma silhueta de pé no campo. Ela some quando eu chego perto.)', 4.5); } } }
      else if (Math.hypot(px.position.x - p.x, px.position.z - p.z) < 13) { PX.vis = false; px.visible = false; PX.cd = 5 + rnd() * 4; PX.side = -PX.side; E.whistle(.03, { pan: E.pan(px.position) }); }
      if (PX.vis) { PX.whi -= dt; if (PX.whi <= 0) { PX.whi = 18 + rnd() * 8; E.whistle(.03, { pan: E.pan(px.position) }); } }
      mkMoveT -= dt; if (mkMoveT <= 0) { mkMoveT = 13 + rnd() * 5; const a = abertas().filter(o => !o.fade && Math.abs(o.z - p.z) > 6 && !E.looking(tmpV.set(o.x, .1, o.z), .86)); if (a.length) { const o = a[(rnd() * a.length) | 0]; putMark(o, (rnd() - .5) * 1.9, Math.max(-66, Math.min(-20, o.z + (rnd() < .5 ? -1 : 1) * (4 + rnd() * 5)))); E.whistle(.02, { pan: E.pan(o.m.position) }); } }
      lampT -= dt; if (lampT <= 0) { lampT = 22 + rnd() * 6; const fz = px.visible ? px.position.z : frontZ(); const c = LAMPS.filter(l => l.on && l.z < -14 && l.z > -72).sort((a, b) => Math.abs(a.z - fz) - Math.abs(b.z - fz))[0]; if (c) { c.on = false; lampOnLook(c, false); E.noiseHit(.15, .06, 900); if (!lampDica) { lampDica = true; E.later(1, () => E.say('(Um poste apagou sozinho. Dá para acender de novo.)', 4)); } } }
    } else if (PX.vis && U.st !== 2) { PX.vis = false; if (!V.on) px.visible = false; }
    LAMPS.forEach(l => { if (!l.on && l.bulb.material.color.getHex() !== 0x3a3340) lampOnLook(l, false); else if (l.on && !l.h.visible) lampOnLook(l, true); });
    for (const o of MK) if (o.fade) { o.fade += dt * 1.3; o.m.material.opacity = Math.max(0, 1 - o.fade); if (o.fade >= 1) { o.fade = 0; o.clean = true; o.m.visible = false; o.on = false; E.unInteract(o.hit); U.mk++; E.toast('Marca limpa<small>' + U.mk + '/6</small>'); E.save({ pos: curPos() }); if (U.mk === 1) E.say('(A marca sai fácil. É isso que me incomoda.)', 4); if (U.mk >= 6) { LAMPS.forEach(l => { l.on = true; }); fimMarcas(); } } }
    // retomada: o save pode ter parado entre o último item e a conversa que abre a etapa seguinte
    if (!busy && !S.dlg && !retomou && L.t > 3 && ((U.st === 1 && nObj() >= 3) || (U.st === 2 && U.mk >= 6))) { retomou = true; if (U.st === 1) { setSt(2); mkT = 3; } else fimMarcas(); }
    // gatilhos do caminho
    if (U.st < 3 && p.z < Z_MURO + 1.2 && L.t > (L.muroT || 0)) { L.muroT = L.t + 9; E.say('(Não está certo chegar ao santuário com a calçada ainda suja.)', 3.5); }
    if (U.st === 3 && !U.intro && p.z < -72 && !busy && !S.dlg) lock(falaFungu);
    // sons
    stepT -= dt; if (stepT <= 0) { stepT = 35 + rnd() * 25; for (let i = 0; i < 4; i++) L.events.push({ at: L.t + i * .46, fn: () => E.noiseHit(.07, .05, 520 + (i % 2) * 90, null, 'bandpass') }); }
    pingT -= dt; if (pingT <= 0) { pingT = 28 + rnd() * 20; E.tone(1900, 1.4, .012, 'sine'); }
    vigilia(dt);
  };

  /* ---------- guia, missão e moedas ---------- */
  E.moedas([[-10, null, -4], [10.5, null, -22], [-12.5, null, -47], [11, null, -68]]);
  L.objetivoProg = () => U.st === 1 ? [nObj(), 3] : U.st === 2 ? [U.mk, 6] : null;
  L.objetivo = () => {
    const st = U.st;
    if (st === 0) return 'Fale com o Marcão da Calçaria, perto do começo da calçada.';
    if (st === 1) return 'Ache os três objetos de cuidado espalhados pelo campo: cadarço, escova e caixa (' + nObj() + '/3).';
    if (st === 2) return 'Limpe as marcas de garra do Passarex na calçada (' + U.mk + '/6).';
    if (st === 3) return V.on ? 'Mantenha os olhos na luz que brilha mais forte.' : 'Siga a calçada até o santuário e fale com a Upper Flégui.';
    return 'Os tênis estão ao alcance, e ninguém está olhando. Decida.';
  };
  L.hint = () => {
    const st = U.st, p = pp();
    if (st === 0) return { text: 'Um homem de barba branca guarda o começo da calçada. Fale com ele.', target: new THREE.Vector3(2.9, 1.2, 2.5) };
    if (st === 1) { const f = Object.keys(OBJS).filter(k => !U.obj[k]).map(k => OBJS[k]).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return { text: 'Cadarço, escova e caixa estão fora da calçada, perto de vitrines e altares de caixas de sapato.', target: f ? new THREE.Vector3(f.x, 1, f.z) : null }; }
    if (st === 2) { const a = abertas().sort((x, y) => Math.hypot(x.x - p.x, x.z - p.z) - Math.hypot(y.x - p.x, y.z - p.z))[0]; return { text: 'Use a escova nas marcas de garra. Elas mudam de lugar quando você não está olhando.', target: a ? new THREE.Vector3(a.x, .3, a.z) : null }; }
    if (st === 3) return V.on ? { text: 'Olhe para a luz que brilha mais forte. Ele só chega perto quando você desvia.', target: ALVOS[V.act].pos.clone() } : { text: 'Siga a calçada até o fim. A Upper Flégui espera.', target: new THREE.Vector3(-2.3, 1.2, -86.2) };
    return { text: 'Decida o que fazer com os tênis.', target: SHOE.clone() };
  };
  L.debug = { CFG, U, V, MK, OBJS, LAMPS, falaMarcao, falaFungu, falaAcero, comecaVigilia, ganha, tenis, setSt, esfrega, acha, atores, ovo };
}
