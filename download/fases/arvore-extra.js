// A ÁRVORE DO PASSAREX · reforma da v2.18 (fica em módulo próprio pra arvore.js continuar legível).
//   visual: raízes nas paredes, raízes penduradas, galhos atravessando, ocos com seiva, anéis do tronco no chão,
//           e cinco ambientes com luz e névoa próprias (raízes · fenda · cerne · ninho · copa);
//   esconderijos DELE: ocos nas paredes de onde o Passarex sai de surpresa (com aviso: olhos acesos e um fiu fiu);
//   boné: o ARCO muda de lugar entre as dimensões; o ALVO sobre a fenda só existe do outro lado (acertar baixa a ponte);
//         quatro MARCAS escondidas que só o boné mostra abrem a porta de casca com o diário dele.
// Saves antigos: quem já passou do portão 2 (A.p2) não precisa do alvo; quem já tinha usado a ponte segue normal.
import { T } from './bone.js';

const ZONAS = [   // [até a linha, nome, névoa, luz de cima, luz de baixo]
  [3, 'COPA', 0x0c1424, 0x8ab0ff, 0x24301c],
  [8, 'NINHO', 0x120c06, 0xb09060, 0x2a1a08],
  [18, 'CERNE', 0x140a04, 0xc08048, 0x2a1408],
  [28, 'FENDA', 0x08060e, 0x7a6aa8, 0x140c1c],
  [99, 'RAÍZES', 0x070403, 0x7a6a88, 0x24160c],
];
const OCOS = [[4, 14, 0, -1], [15, 14, 0, 1], [12, 20, 0, 1], [5, 24, 0, 1], [15, 24, 0, 1], [6, 36, 0, -1], [14, 36, 0, -1], [10, 32, 0, 1]];   // [col, linha do chão, dc, dr da parede]
const MARCAS = [[1, 36, -1, 0, '◐'], [19, 24, 1, 0, '△'], [1, 18, -1, 0, '✕'], [19, 14, 1, 0, '◎']];
const ARCO_N = [8, 28], ARCO_D = [17, 28], PONTE = [14, 23], PORTA = [1, 30, -1, 0];

export function montaArvoreExtra(E, L, ctx) {
  const { THREE, lam, basic } = E, S = E.state;
  const { M, D, bone, A, Q, FUGINDO, casca, raizM } = ctx;
  const add = o => { E.add(o); return o; };
  const R = () => E.rnd();
  const o3 = new THREE.Object3D();
  const instancia = (geo, mat, lista, f) => { if (!lista.length) return null; const im = new THREE.InstancedMesh(geo, mat, lista.length); lista.forEach((d, i) => { f(o3, d, i); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); }); im.instanceMatrix.needsUpdate = true; im.computeBoundingSphere(); add(im); return im; };
  const H = 3.5;
  const zona = r => ZONAS.find(z => r <= z[0]);

  /* ================= o visual: a árvore por dentro ================= */
  // faces de parede que dão pra corredor (é onde as raízes encostam)
  const faces = [];
  for (let r = 0; r < M.H; r++) for (let c = 0; c < M.W; c++) {
    if (M.at(c, r) !== '#') continue;
    for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = M.at(c + dc, r + dr); if (n !== '#' && n !== 'x') faces.push([c, r, dc, dr]); }
  }
  // costelas de raiz subindo pelas paredes (as paredes deixam de ser caixa lisa)
  const raizGeo = new THREE.CylinderGeometry(.06, .16, H * 1.05, 5); raizGeo.translate(0, H * .52, 0);
  const costelas = [];
  faces.forEach(([c, r, dc, dr]) => { const p = M.pos(c, r), n = 1 + ((R() * 2.2) | 0); for (let k = 0; k < n; k++) { const l = (R() - .5) * 1.7; costelas.push([p.x + dc * 1.02 + (dr ? l : 0), p.z + dr * 1.02 + (dc ? l : 0), dc, dr, R()]); } });
  instancia(raizGeo, raizM, costelas, (o, [x, z, dc, dr, k]) => { o.position.set(x, 0, z); o.rotation.set(dr * (.1 + k * .12), k * 6, -dc * (.1 + k * .12)); o.scale.set(.7 + k * .9, 1, .7 + k * .9); });
  // raízes penduradas no teto e galhos atravessando os corredores
  const pend = [], galhos = [];
  for (let r = 1; r < M.H - 1; r++) for (let c = 1; c < M.W - 1; c++) {
    const ch = M.at(c, r); if (ch === '#' || ch === 'x' || ch === '=') continue;
    const p = M.pos(c, r);
    if (R() < .35) pend.push([p.x + (R() - .5) * 1.4, p.z + (R() - .5) * 1.4, .5 + R() * .9]);
    const horiz = M.at(c - 1, r) !== '#' && M.at(c + 1, r) !== '#' && M.at(c, r - 1) === '#' && M.at(c, r + 1) === '#';
    const vert = M.at(c, r - 1) !== '#' && M.at(c, r + 1) !== '#' && M.at(c - 1, r) === '#' && M.at(c + 1, r) === '#';
    if ((horiz || vert) && R() < .3) galhos.push([p.x, p.z, horiz ? 0 : 1]);
  }
  const pendGeo = new THREE.ConeGeometry(.07, 1, 5); pendGeo.rotateX(Math.PI); pendGeo.translate(0, -.5, 0);
  instancia(pendGeo, raizM, pend, (o, [x, z, l]) => { o.position.set(x, H, z); o.rotation.set((R() - .5) * .3, 0, (R() - .5) * .3); o.scale.set(1, l, 1); });
  const galhoGeo = new THREE.CylinderGeometry(.13, .2, T * 1.06, 6); galhoGeo.rotateZ(Math.PI / 2);
  instancia(galhoGeo, lam({ color: 0x3a2414, map: casca }), galhos, (o, [x, z, v]) => { o.position.set(x, 2.75 + R() * .4, z); o.rotation.set(0, v ? Math.PI / 2 : 0, (R() - .5) * .25); });
  // orelhas-de-pau (cogumelos de prateleira) e gotas de seiva âmbar que brilham
  const shelf = [], seiva = [];
  faces.forEach(([c, r, dc, dr]) => { const p = M.pos(c, r); if (R() < .16) shelf.push([p.x + dc * 1.0, .6 + R() * 2, p.z + dr * 1.0, Math.atan2(dc, dr)]); if (R() < .1) seiva.push([p.x + dc * 1.0 + (dr ? (R() - .5) * 1.4 : 0), .8 + R() * 2.2, p.z + dr * 1.0 + (dc ? (R() - .5) * 1.4 : 0)]); });
  const shelfGeo = new THREE.CylinderGeometry(.32, .36, .07, 10, 1, false, 0, Math.PI);
  instancia(shelfGeo, lam({ color: 0xb8925a, emissive: 0x1a1006 }), shelf, (o, [x, y, z, a]) => { o.position.set(x, y, z); o.rotation.set(0, a - Math.PI / 2, 0); o.scale.setScalar(.6 + R() * .7); });
  const seivaGeo = new THREE.SphereGeometry(.06, 5, 4); seivaGeo.scale(1, 1.8, 1);
  instancia(seivaGeo, basic({ color: 0xffa83a }), seiva, (o, [x, y, z]) => { o.position.set(x, y, z); o.scale.setScalar(.7 + R() * .8); });
  if (!FUGINDO) {
    // anéis do tronco no chão do cerne (dá a sensação de estar DENTRO de uma árvore cortada)
    const aneis = E.canvasTex(64, 64, g => { g.fillStyle = '#6a4424'; g.fillRect(0, 0, 64, 64); for (let r = 30; r > 0; r -= 2.3 + Math.sin(r) * .6) { g.strokeStyle = r % 4 < 2 ? '#4a2e16' : '#8a5a30'; g.lineWidth = 1; g.beginPath(); g.ellipse(32 + Math.sin(r) * .8, 32, r, r * .96, 0, 0, 7); g.stroke(); } });
    const aneisM = lam({ map: aneis, transparent: true, alphaTest: .1 });
    for (const [c, r] of [[3, 14], [10, 14], [17, 14], [10, 18], [5, 10], [15, 10], [10, 7]]) { if (M.at(c, r) === '#') continue; const p = M.pos(c, r), m = add(new THREE.Mesh(new THREE.CircleGeometry(1.15, 20), aneisM)); m.rotation.x = -Math.PI / 2; m.position.set(p.x, .025, p.z); }
    // a copa: raios de luar entrando por buracos no teto, folhas
    const raioM = new THREE.MeshBasicMaterial({ color: 0x9ab8ff, transparent: true, opacity: .1, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide });
    for (const [c, r] of [[8, 1], [12, 2], [9, 3], [7, 6], [14, 5]]) { const p = M.pos(c, r), m = add(new THREE.Mesh(new THREE.CylinderGeometry(.35, .9, H, 10, 1, true), raioM)); m.position.set(p.x, H / 2, p.z); }
    const folhaM = lam({ color: 0x2a5a2a, side: THREE.DoubleSide });
    for (let k = 0; k < 40; k++) { const c = 7 + ((k * 7) % 7), r = 1 + (k % 3); const p = M.pos(c, r), m = add(new THREE.Mesh(new THREE.PlaneGeometry(.18, .12), folhaM)); m.position.set(p.x + (R() - .5) * 1.8, .03, p.z + (R() - .5) * 1.8); m.rotation.set(-Math.PI / 2, 0, R() * 6); }
    // o ninho: gravetos e palha
    const palha = lam({ color: 0x8a7038 });
    for (let k = 0; k < 60; k++) { const c = 4 + ((k * 13) % 13), r = 5 + (k % 4); const p = M.pos(c, r), m = add(new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .7 + R() * .6, 3), palha)); m.position.set(p.x + (R() - .5) * 1.8, .04, p.z + (R() - .5) * 1.8); m.rotation.set(Math.PI / 2, R() * 6, 0); }
    // a fenda: um brilho roxo lá do fundo
    const fundo = add(new THREE.Mesh(new THREE.PlaneGeometry(M.W * T, T * 1.1), new THREE.MeshBasicMaterial({ color: 0x3a1a6a, transparent: true, opacity: .35, fog: false, depthWrite: false }))); fundo.rotation.x = -Math.PI / 2; const pf = M.pos(10, 23); fundo.position.set(0, .01, pf.z);
  }
  // luz e névoa mudam conforme a parte da árvore (raízes, fenda, cerne, ninho, copa)
  const hemi = L.group.children.find(o => o.isHemisphereLight);
  const corN = new THREE.Color(), corC = new THREE.Color(), corB = new THREE.Color();
  let zonaAtual = null;
  function tickZona(dt) {
    const [, r] = M.cel(E.player.pos.x, E.player.pos.z), z = zona(r);
    if (z !== zonaAtual) { zonaAtual = z; if (!FUGINDO && L.t > 2 && !bone.dim) E.say(`(${{ COPA: 'O alto da árvore. Entra luar pelos buracos da casca.', NINHO: 'Palha, gravetos e cheiro de queijo. Alguém mora aqui.', CERNE: 'O miolo da árvore. As paredes têm anéis, como um tronco cortado.', FENDA: 'A árvore está rachada ao meio. Lá embaixo não tem fundo.', 'RAÍZES': 'As raízes. A árvore começa aqui.' }[z[1]]})`, 3.2); }
    const k = Math.min(1, dt * 1.5);
    if (E.scene.fog && !bone.dim) { corN.setHex(z[2]); E.scene.fog.color.lerp(corN, k); E.scene.background && E.scene.background.lerp(corN, k); }
    if (hemi) { corC.setHex(z[3]); corB.setHex(z[4]); hemi.color.lerp(corC, k); hemi.groundColor.lerp(corB, k); }
  }

  const ext = { tick: dt => { tickZona(dt); }, hint: () => null };
  if (FUGINDO) return ext;

  /* ================= os esconderijos DELE: ocos de onde ele sai ================= */
  const ocoT = E.canvasTex(32, 40, g => { const r = g.createRadialGradient(16, 22, 2, 16, 22, 16); r.addColorStop(0, '#000'); r.addColorStop(.7, '#0a0604'); r.addColorStop(1, 'rgba(40,24,12,0)'); g.fillStyle = r; g.beginPath(); g.ellipse(16, 22, 14, 17, 0, 0, 7); g.fill(); g.strokeStyle = '#2a180c'; g.lineWidth = 3; g.beginPath(); g.ellipse(16, 22, 13, 16, 0, 0, 7); g.stroke(); });
  const olhoT = E.canvasTex(16, 16, g => { const r = g.createRadialGradient(8, 8, 0, 8, 8, 8); r.addColorStop(0, '#fff'); r.addColorStop(.35, '#ffe6a0'); r.addColorStop(1, 'rgba(255,180,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 16, 16); });
  const ocos = OCOS.filter(([c, r, dc, dr]) => M.at(c, r) !== '#' && M.at(c + dc, r + dr) === '#').map(([c, r, dc, dr]) => {
    const p = M.pos(c, r), x = p.x + dc * .99, z = p.z + dr * .99, a = Math.atan2(-dc, -dr);
    const g = add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = a;
    const buraco = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.6), basic({ map: ocoT, transparent: true, alphaTest: .05 })); buraco.position.y = 1.05; g.add(buraco);
    const olhos = [-.16, .16].map(dx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), new THREE.MeshBasicMaterial({ map: olhoT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.position.set(dx, 1.35, .03); g.add(m); return m; });
    return { c, r, x: p.x, z: p.z, ox: x, oz: z, olhos, cd: 0 };
  });
  let emboscada = null, cdGlobal = 25;
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  function tickOcos(dt) {
    const px = ctx.px(); if (!px) return;
    cdGlobal -= dt; for (const o of ocos) o.cd -= dt;
    const p = E.player.pos, [, pr] = M.cel(p.x, p.z);
    if (emboscada) {
      const e = emboscada; e.t += dt;
      const k = Math.min(1, e.t / .5); for (const m of e.o.olhos) m.material.opacity = k * (.7 + .3 * Math.sin(e.t * 20));
      if (e.t > 1.3) {   // ele sai do oco: aparece colado na parede, olhando pra você, desconfiado (não é pego na hora: dá pra fugir/esconder)
        for (const m of e.o.olhos) m.material.opacity = 0;
        emboscada = null;
        if (ctx.esconderijo() || px.est === 'caca' || Q.mata >= 3) return;
        px.pos.set(e.o.x, 0, e.o.z); px.cam = []; px.est = 'alerta'; px.suspeita = Math.max(px.suspeita, bone.dim ? .1 : .5); px.olhar = Math.atan2(p.x - e.o.x, p.z - e.o.z);
        E.noiseHit(.5, .3, 400); E.scream && E.scream(.12); L.glitchT = .45; E.glitchText('O OCO', .5);
      }
      return;
    }
    if (cdGlobal > 0 || !ctx.livre() || ctx.esconderijo() || bone.dim || pr < 10 || Q.mata >= 3) return;
    if (!['ronda', 'ouvir'].includes(px.est) || px.graca > 0 || dist(px.pos, p) < 9) return;
    for (const o of ocos) {
      if (o.cd > 0) continue;
      const d = Math.hypot(o.x - p.x, o.z - p.z);
      if (d < 4.2 || d > 7.5 || !M.ve(p.x, p.z, o.x, o.z)) continue;
      if (Math.random() > dt * .9) continue;   // nem sempre: em média, uma passada em cada poucas
      emboscada = { o, t: 0 }; o.cd = 70; cdGlobal = 40;
      E.whistle(.09, { pan: E.pan(new THREE.Vector3(o.ox, 1, o.oz)) });
      E.say('(Dois pontinhos acesos naquele oco da parede...)', 2.4);
      break;
    }
  }

  /* ================= o arco: muda de lugar entre as dimensões ================= */
  const arcoMesh = () => { const g = new THREE.Group(); const m = lam({ color: 0x8a5a2a });
    const curva = new THREE.Mesh(new THREE.TorusGeometry(.42, .03, 5, 14, Math.PI), m); curva.rotation.z = Math.PI / 2; g.add(curva);
    const corda = new THREE.Mesh(new THREE.CylinderGeometry(.006, .006, .84, 3), basic({ color: 0xe8e0c8 })); g.add(corda); return g; };
  { // deste lado: preso nas raízes, não sai
    const p = M.pos(...ARCO_N), g = arcoMesh(); g.position.set(p.x, .7, p.z - .2); g.rotation.set(.3, .4, .2); D.soN.add(g);
    for (let k = 0; k < 7; k++) { const m = new THREE.Mesh(new THREE.TorusGeometry(.25 + k * .04, .04, 4, 8, Math.PI * 1.2), raizM); m.position.set(p.x + (k % 3 - 1) * .12, .55 + k * .06, p.z - .2); m.rotation.set(R() * 3, R() * 3, R() * 3); D.soN.add(m); }
    ctx.ponto(E.hitbox(1, 1.2, 1, p.x, .7, p.z - .2), 'N', () => A.arco ? '' : '[E] Um arco preso nas raízes', () => {
      if (A.arco) return;
      E.conversa([['VOCÊ', '(Um arco antigo, todo enroscado nas raízes. Eu puxo... não sai de jeito nenhum.)'], ['VOCÊ', '(Do outro lado do boné as coisas não ficam no mesmo lugar. Talvez lá ele esteja solto.)']]);
    });
  }
  const arcoD = arcoMesh();
  { const p = M.pos(...ARCO_D); arcoD.position.set(p.x, .25, p.z); arcoD.rotation.set(Math.PI / 2, 0, .4); D.soD.add(arcoD); arcoD.visible = !A.arco;
    const brilho = new THREE.Mesh(new THREE.CircleGeometry(.6, 14), new THREE.MeshBasicMaterial({ color: 0xc090ff, transparent: true, opacity: .25, depthWrite: false, fog: false })); brilho.rotation.x = -Math.PI / 2; brilho.position.set(p.x, .03, p.z); D.soD.add(brilho); arcoD.userData.brilho = brilho; brilho.visible = !A.arco;
    ctx.ponto(E.hitbox(1, .8, 1, p.x, .3, p.z), 'D', () => A.arco ? '' : '[E] Pegar o arco', () => {
      if (A.arco) return;
      A.arco = 1; Q.arco = 1; E.save(); arcoD.visible = false; brilho.visible = false; E.sfx.pick(); E.tone(440, .3, .05, 'triangle');
      E.toast('🏹 Arco antigo<small>do outro lado do boné, mire no que só existe lá e aperte E</small>');
      E.later(2.2, () => E.say('(Do lado de cá ele estava preso. Do outro lado, solto, três salas pra lá. Essa árvore é estranha.)', 4.5));
    });
  }

  /* ================= o alvo sobre a fenda: só existe do outro lado ================= */
  const precisaAlvo = () => !A.p2 && !A.alvo;
  if (precisaAlvo()) { D.troca(PONTE[0], PONTE[1], 'x'); bone.aplica(); }   // a ponte fica recolhida até acertar o alvo
  const alvo = new THREE.Group();
  { const p = M.pos(PONTE[0], PONTE[1]); alvo.position.set(p.x, 2.3, p.z - .6);
    const cores = [0xffffff, 0xe84a8a, 0xffffff, 0xe84a8a, 0xffd23a];
    cores.forEach((c, i) => { const m = new THREE.Mesh(new THREE.CircleGeometry(.5 - i * .1, 18), new THREE.MeshBasicMaterial({ color: c, fog: false, side: THREE.DoubleSide, transparent: true, opacity: .92 })); m.position.z = i * .004; alvo.add(m); });
    const aro = new THREE.Mesh(new THREE.RingGeometry(.55, .62, 20), new THREE.MeshBasicMaterial({ color: 0xc090ff, fog: false, side: THREE.DoubleSide })); alvo.add(aro);
    D.soD.add(alvo); alvo.visible = precisaAlvo(); }
  // a mira: com o arco e do outro lado, olhando pro alvo, aparece "[E] atirar"
  const mira = document.createElement('div'); mira.style.cssText = "position:absolute;left:50%;top:62%;transform:translateX(-50%);z-index:4;font-family:'VT323',monospace;font-size:3.4vmin;color:#e8c8ff;text-shadow:0 0 6px #000,0 0 2px #000;pointer-events:none;display:none";
  E.$('wrap').appendChild(mira);
  let mirando = false, flecha = null;
  function tickMira(dt) {
    const pode = A.arco && bone.dim && alvo.visible && !flecha && ctx.livre() && !ctx.esconderijo();
    mirando = pode && Math.hypot(E.player.pos.x - alvo.position.x, E.player.pos.z - alvo.position.z) < 12 && E.looking(alvo.position, .985);
    mira.style.display = mirando ? 'block' : 'none';
    if (mirando) mira.textContent = (E.isTouch ? '🏹 toque ✋ pra atirar' : '🏹 [E] ou clique: atirar a flecha');
    if (alvo.visible) { alvo.rotation.y = Math.sin(L.t * 1.3) * .35; alvo.position.y = 2.3 + Math.sin(L.t * 2) * .12; }
    if (flecha) {
      flecha.t += dt; const k = Math.min(1, flecha.t / .32);
      flecha.m.position.lerpVectors(flecha.de, flecha.ate, k); flecha.m.lookAt(flecha.ate);
      if (k >= 1) { flecha.m.removeFromParent(); flecha = null; acertou(); }
    }
  }
  function atira() {
    if (!mirando || flecha) return false;
    const m = new THREE.Group(); const haste = new THREE.Mesh(new THREE.CylinderGeometry(.015, .015, .7, 4), lam({ color: 0xd8b080 })); haste.rotation.x = Math.PI / 2; m.add(haste);
    const ponta = new THREE.Mesh(new THREE.ConeGeometry(.04, .12, 4), basic({ color: 0xc0c0c8 })); ponta.rotation.x = Math.PI / 2; ponta.position.z = .4; m.add(ponta);
    add(m); const de = E.camera.position.clone().add(new THREE.Vector3(0, -.15, 0));
    flecha = { m, t: 0, de, ate: alvo.position.clone() }; m.position.copy(de);
    E.tone(220, .12, .06, 'triangle', null, 0, 0, 660); E.noiseHit(.15, .12, 2400, null, 'highpass');
    return true;
  }
  function acertou() {
    A.alvo = 1; E.save(); alvo.visible = false;
    E.noiseHit(.3, .25, 3000, null, 'highpass'); [880, 1175, 1568].forEach((f, i) => E.tone(f, .25, .05, 'square', null, i * .08)); L.glitchT = .3;
    E.conquista('flecha');
    E.later(.6, () => { D.troca(PONTE[0], PONTE[1], '='); bone.aplica(); E.noiseHit(1, .2, 300); E.tone(90, .8, .06, 'sawtooth', null, 0, 0, 60); E.toast('Na mosca!<small>do outro lado, uma ponte desceu sobre a fenda</small>'); });
    ctx.px() && ctx.px().sentiu(E.player.pos);   // o boné virado e o barulho: ele sente
  }
  const onEmptyAntes = L.onEmpty;
  L.onEmpty = () => { if (atira()) return; onEmptyAntes && onEmptyAntes(); };
  const clique = e => { if (e.button === 0 && mirando && S.started && !S.paused && !S.dlg) atira(); };
  addEventListener('mousedown', clique);

  /* ================= as quatro marcas (só do outro lado) e a porta de casca ================= */
  A.marcas = A.marcas || {};
  const marcaTex = s => E.canvasTex(32, 32, g => { g.clearRect(0, 0, 32, 32); g.fillStyle = 'rgba(200,140,255,.25)'; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill(); g.fillStyle = '#f0d8ff'; g.font = 'bold 22px monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 16, 17); });
  const nMarcas = () => MARCAS.filter((_, i) => A.marcas[i]).length;
  MARCAS.forEach(([c, r, dc, dr, s], i) => {
    if (M.at(c, r) === '#') return;
    const p = M.pos(c, r), x = p.x + dc * .98, z = p.z + dr * .98;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: marcaTex(s), transparent: true, fog: false, depthWrite: false })); m.position.set(x, 1.5, z); m.rotation.y = Math.atan2(-dc, -dr); D.soD.add(m);
    ctx.ponto(E.hitbox(.8, .8, .8, x - dc * .3, 1.5, z - dr * .3), 'D', () => A.marcas[i] ? 'Marca ' + s + ' (anotada)' : '[E] Uma marca na casca', () => {
      if (A.marcas[i]) return;
      A.marcas[i] = 1; E.save(); E.sfx.chime(); E.tone(660 + i * 110, .4, .04, 'triangle');
      E.toast(`Marca do outro lado: ${s}<small>${nMarcas()}/4 · ${nMarcas() >= 4 ? 'a porta de casca, no canto oeste da entrada, abriu' : 'só o boné mostra'}</small>`);
    });
  });
  { const [c, r, dc, dr] = PORTA, p = M.pos(c, r), x = p.x + dc * .98, z = p.z + dr * .98;
    const pt = E.canvasTex(24, 40, g => { g.fillStyle = '#3a2414'; g.fillRect(0, 0, 24, 40); g.strokeStyle = '#c090ff'; g.lineWidth = 2; g.strokeRect(2, 2, 20, 36); g.fillStyle = '#e8c8ff'; g.font = '8px monospace'; g.textAlign = 'center'; ['◐', '△', '✕', '◎'].forEach((s2, k) => g.fillText(s2, 12, 11 + k * 8)); });
    const porta = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 2), new THREE.MeshBasicMaterial({ map: pt, fog: false })); porta.position.set(x, 1, z); porta.rotation.y = Math.atan2(-dc, -dr); D.soD.add(porta);
    ctx.ponto(E.hitbox(.6, 2, 1.2, x - dc * .25, 1, z - dr * .25), 'D', () => A.diario ? 'Porta de casca (aberta)' : '[E] Porta de casca', async () => {
      if (nMarcas() < 4) return E.say(`(Uma porta desenhada na casca, com quatro marcas. ${nMarcas()} de 4 acesas. As outras estão espalhadas pela árvore, só do outro lado.)`, 5);
      if (A.diario) return E.say('(O diário continua lá dentro. Ninguém pediu pra levar.)', 3);
      A.diario = 1; E.save(); E.conquista('runas'); E.noiseHit(.8, .2, 400);
      E.note(`<small>ACHADO NA ÁRVORE · ATRÁS DA PORTA DE CASCA</small><h2>Um caderno de desenhos</h2>
        <p>Páginas e mais páginas de desenhos tortos: a praça de Naviraí vista de cima, a catedral, o Serjão na brasa, crianças correndo.</p>
        <p>Em todas, um passarinho de rosto de gente olhando de longe. Em nenhuma ele está perto de alguém.</p>
        <p class="hand">ninguém nunca pediu nada pra mim.</p>`);
    }); }

  ext.tick = dt => { tickZona(dt); tickOcos(dt); tickMira(dt); };
  ext.sai = () => { mira.remove(); removeEventListener('mousedown', clique); };
  ext.precisaAlvo = precisaAlvo;
  // dica: o passo novo (arco e alvo) entra antes do guincho
  ext.hint = rumo => {
    if (!A.p1 || A.p2 || !precisaAlvo()) return null;
    if (!A.arco) return rumo(bone.dim ? 'O arco está solto aqui do outro lado, no leste da parte de baixo da fenda.' : 'A ponte sobre a fenda sumiu. Tem um arco preso nas raízes no lado oeste... do outro lado do boné ele não fica no mesmo lugar.', bone.dim ? ARCO_D : ARCO_N);
    return rumo(bone.dim ? 'O alvo flutua sobre a fenda. Mire nele e atire.' : 'Vire o boné perto da fenda: do outro lado tem um alvo flutuando.', [PONTE[0], PONTE[1] + 1]);
  };
  ext.debug = { ocos, alvo, atira, acertou, marcas: MARCAS, emboscada: () => emboscada };
  return ext;
}
