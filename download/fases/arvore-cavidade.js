// A CAVIDADE DA ÁRVORE · o parkour dos cogumelos (v1.5.0). O miolo da árvore é oco: você sobe em espiral até o ninho.
//   vermelho: firme · azul: impulsiona · roxo: anda sozinho · amarelo rachado: desaba depois que você pisa · raízes e galhos ligam as alturas
// Fica longe do mapa em grade (x = 260). Pulo e plataformas: vertical.js. Cair volta pro último ponto de controle, sem perder vida.
import { criaVertical } from '../vertical.js';
const CX = 260, CZ = 0, RAIO = 12.4, TOPO = 25;
const g2r = a => a * Math.PI / 180;

export function montaCavidade(E, L, { A, occ, ponto, casca, raizM, criaBicho, livre, aoSubir }) {
  const { THREE, lam, basic } = E, S = E.state, P = E.player.pos, U = Math.random;
  const cx = (a, r) => CX + Math.cos(g2r(a)) * r, cz = (a, r) => CZ + Math.sin(g2r(a)) * r;
  const C = { dentro: false, cp: 0, quedas: 0, fim() { V.sai(); }, CX, CZ };
  const CP = [];   // { p: plataforma, yaw }
  const V = criaVertical(E, L, { base: (x, z) => Math.hypot(x - CX, z - CZ) < RAIO - .9, aoCair: () => cai(), quedaMax: () => Math.max(-5, CP[C.cp].p.y0 - 5.5) });
  C.V = V; C.anda = V.walk;
  const add = o => { E.add(o); return o; };

  /* ---------------- o tronco por dentro ---------------- */
  const cascaG = casca.clone(); cascaG.wrapS = cascaG.wrapT = THREE.RepeatWrapping; cascaG.repeat.set(16, 7); cascaG.needsUpdate = true;
  const parede = add(new THREE.Mesh(new THREE.CylinderGeometry(RAIO - 1.5, RAIO + .8, TOPO + 12, 26, 6, true), lam({ map: cascaG, side: THREE.BackSide }))); parede.position.set(CX, TOPO / 2 - 4, CZ); occ.push(parede);
  { const a = parede.geometry.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), z = a.getZ(i), y = a.getY(i), k = 1 + Math.sin(Math.atan2(z, x) * 7 + y * .3) * .025; a.setX(i, x * k); a.setZ(i, z * k); } parede.geometry.computeVertexNormals(); }
  const teto = add(new THREE.Mesh(new THREE.CircleGeometry(RAIO + 1, 26), basic({ color: 0x0a0604 }))); teto.rotation.x = Math.PI / 2; teto.position.set(CX, TOPO, CZ);
  // o fundo: névoa verde que brilha, camada por camada
  for (let i = 0; i < 4; i++) { const m = add(new THREE.Mesh(new THREE.CircleGeometry(RAIO + 1, 26), new THREE.MeshBasicMaterial({ color: [0x04100c, 0x0c3a2a, 0x18604a, 0x2a8a6a][i], transparent: i > 0, opacity: i ? .22 : 1, depthWrite: !i, fog: false }))); m.rotation.x = -Math.PI / 2; m.position.set(CX, -6 + i * .9, CZ); }
  // raízes que descem em espiral pela parede e penduradas no vazio
  { const n = 64, inst = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .3, 5.4, 5), raizM, n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i * 137.5, y = -3 + (i / n) * (TOPO + 1); o.position.set(cx(a, RAIO - 1.2 + (i % 3) * .2), y, cz(a, RAIO - 1.2 + (i % 3) * .2)); o.rotation.set((i % 5 - 2) * .22, -g2r(a), (i % 7 - 3) * .16); o.scale.setScalar(.7 + (i % 4) * .22); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); } inst.computeBoundingSphere(); add(inst); }
  // cogumelinhos acesos na parede: a única luz de verdade daqui
  { const n = 150, inst = new THREE.InstancedMesh(new THREE.SphereGeometry(.1, 6, 4), basic({ color: 0x7affc8, fog: false }), n), o = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i * 97.3, r = RAIO - 1.25; o.position.set(cx(a, r), -2 + (i * .618 % 1) * (TOPO - 1), cz(a, r)); o.scale.setScalar(.6 + (i % 5) * .3); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); } inst.computeBoundingSphere(); add(inst); }
  const luzes = [[0x6affc0, 3, 26], [0xff9a60, 11, 24], [0xb08aff, 19, 24]].map(([c, y, f]) => { const l = add(new THREE.PointLight(c, 0, 24, 1.1)); l.position.set(CX, y, CZ); l.userData.f = f; return l; });

  /* ---------------- cogumelos, raízes e galhos ---------------- */
  const pinta = (cor, tipo) => E.canvasTex(48, 48, g => { g.fillStyle = cor; g.fillRect(0, 0, 48, 48); if (tipo === 'racha') { g.strokeStyle = '#4a3410'; g.lineWidth = 2; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(24, 24); let x = 24, y = 24; for (let k = 0; k < 4; k++) { x += Math.cos(i * 1.05 + k * .5) * 7; y += Math.sin(i * 1.05 + k * .5) * 7; g.lineTo(x, y); } g.stroke(); } } else if (tipo === 'anel') { g.strokeStyle = '#e8ffff'; g.lineWidth = 3; for (const r of [7, 14, 21]) { g.beginPath(); g.arc(24, 24, r, 0, 7); g.stroke(); } } else { g.fillStyle = 'rgba(255,240,215,.92)'; for (const [x, y, r] of [[24, 24, 5], [10, 14, 4], [36, 12, 3.5], [38, 34, 4.5], [13, 36, 4]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } } });
  const TIPO = { firme: [0xc8402a, pinta('#c8402a')], mola: [0x2ab8e0, pinta('#2ab8e0', 'anel')], movel: [0x8a4ae0, pinta('#8a4ae0')], cai: [0xe0b83a, pinta('#e0b83a', 'racha')] };
  function cogumelo(a, y, r, tipo, o = {}) {
    const rr = o.raio ?? 7.9, x = cx(a, rr), z = cz(a, rr), g = add(new THREE.Group()); g.position.set(x, y, z);
    const [cor, tex] = TIPO[tipo], topo = new THREE.Mesh(new THREE.CylinderGeometry(r * .94, r, .16, 18), [lam({ color: cor, emissive: new THREE.Color(cor).multiplyScalar(.3).getHex() }), lam({ map: tex, emissive: 0x3a3a3a, emissiveMap: tex }), lam({ color: 0xe8d8b8 })]); topo.position.y = -.08; g.add(topo);
    const saia = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .45, .36, 18, 1), lam({ color: 0xe8d8b8, emissive: 0x2a2418 })); saia.position.y = -.34; g.add(saia);
    if (tipo === 'mola' || tipo === 'movel') { const aro = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, .05, 5, 22), basic({ color: tipo === 'mola' ? 0x9af4ff : 0xd8b0ff, fog: false })); aro.rotation.x = Math.PI / 2; aro.position.y = -.1; g.add(aro); }
    if (!o.mov) { // o caule faz a curva e entra na parede
      const c = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, -.4, 0), new THREE.Vector3(0, -2.2, 0), new THREE.Vector3(cx(a, RAIO + .3) - x, -2.6, cz(a, RAIO + .3) - z)); g.add(new THREE.Mesh(new THREE.TubeGeometry(c, 8, r * .22, 6), lam({ color: 0xd8c8a0, emissive: 0x1c1810 })));
    } else { const c = new THREE.Mesh(new THREE.CylinderGeometry(r * .2, .03, 1.5, 7), lam({ color: 0xd8c8a0 })); c.position.y = -1.1; g.add(c); }
    return V.plat({ k: 'c', x, z, r, top: y, th: .4, mesh: g, a, ...o });
  }
  function galho(a, rr, y, comp, larg, ry, o = {}) {
    const x = cx(a, rr), z = cz(a, rr), g = add(new THREE.Group()); g.position.set(x, y, z); g.rotation.y = ry;
    const m = new THREE.Mesh(new THREE.CylinderGeometry(larg * .5, larg * .62, comp + 1, 8), lam({ color: 0x7a5030, map: casca, emissive: 0x140c06 })); m.rotation.z = Math.PI / 2; m.scale.z = 1; m.position.y = -larg * .5; g.add(m);
    const pis = new THREE.Mesh(new THREE.BoxGeometry(comp, .06, larg * .8), lam({ color: 0xb07a48, emissive: 0x4a2e18 })); pis.position.y = -.03; g.add(pis);
    for (let i = 0; i < 5; i++) { const b = new THREE.Mesh(new THREE.ConeGeometry(.08, .7, 5), raizM); b.position.set((i / 4 - .5) * comp * .9, -larg - .2, (i % 2 ? 1 : -1) * larg * .3); b.rotation.x = Math.PI; g.add(b); }
    return V.plat({ k: 'b', x, z, w: comp, d: larg, ry, top: y, th: .35, mesh: g, a, ...o });
  }
  function patamar(a, y, r, cpN) {   // orelha-de-pau: onde dá pra respirar
    const rr = 8.6, x = cx(a, rr), z = cz(a, rr), g = add(new THREE.Group()); g.position.set(x, y, z);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r * .75, .5, 14), lam({ color: 0xa07a4a, emissive: 0x1c140a, flatShading: true })); m.position.y = -.25; g.add(m);
    for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.SphereGeometry(.09, 6, 4), basic({ color: 0xffd86a, fog: false })), b = i / 7 * 6.28; c.position.set(Math.cos(b) * r * .86, .06, Math.sin(b) * r * .86); g.add(c); }
    const p = V.plat({ k: 'c', x, z, r, top: y, th: .5, mesh: g, a });
    if (cpN !== undefined) { const e = new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), basic({ color: 0x5a5a5a, fog: false })); e.position.set(cx(a, 1.2) - CX, 1.9, cz(a, 1.2) - CZ); g.add(e); p.cp = cpN; p.farol = e; CP[cpN] = { p }; p.aoPisar = () => marca(cpN); }
    return p;
  }
  // a tangente de quem sobe (o ângulo diminui)
  const tang = a => [Math.sin(g2r(a)), -Math.cos(g2r(a))], mv = (a, k, per, ph) => { const [x, z] = tang(a); return { x: x * k, z: z * k, per, ph }; };
  const rota = [
    patamar(90, 0, 2.4, 0),
    cogumelo(64, .5, 1.3, 'firme'), cogumelo(43, 1.2, 1.25, 'firme'), cogumelo(22, 1.9, 1.2, 'firme'),
    cogumelo(0, 2.2, 1.35, 'mola', { mola: 12.4 }),
    patamar(-23, 4.9, 1.6),
    galho(-46, 8.3, 5.1, 4.2, .8, -g2r(-46) + Math.PI / 2),
    patamar(-71, 5.6, 1.9, 1),
    cogumelo(-95, 6.1, 1.25, 'movel', { mov: mv(-95, .9, 5, 0) }),
    cogumelo(-118, 7, 1.25, 'movel', { mov: { y: .7, per: 4.6, ph: .2 } }),
    cogumelo(-140, 7.9, 1.2, 'firme'),
    cogumelo(-160, 8.5, 1.15, 'cai', { cai: 1 }), cogumelo(-180, 9.1, 1.15, 'cai', { cai: .95 }), cogumelo(-200, 9.7, 1.15, 'cai', { cai: .9 }),
    patamar(-224, 10.2, 1.9, 2),
    galho(0, 0, 10.45, 13.6, .95, -g2r(-224)),
    patamar(-44, 10.8, 1.5),
    cogumelo(-68, 11, 1.35, 'mola', { mola: 13 }),
    cogumelo(-91, 14.2, 1.35, 'firme'),
    cogumelo(-113, 14.5, 1.35, 'mola', { mola: 12.6 }),
    cogumelo(-136, 17.2, 1.35, 'movel', { mov: mv(-136, .7, 4.4, .3) }),
    cogumelo(-158, 17.8, 1.2, 'cai', { cai: 1 }),
    patamar(-183, 18.3, 2.2, 3),
  ];
  const nomes = ['saida', 'olhos', 'voo', 'topo'], vistas = {};
  // a boca do ninho: uma fenda clara no fim
  const fimP = rota[rota.length - 1], boca = { x: cx(-183, RAIO - 1.7), z: cz(-183, RAIO - 1.7) };
  { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.5), basic({ color: 0xffd890, fog: false }))); m.position.set(cx(-183, RAIO - 1.35), 19.5, cz(-183, RAIO - 1.35)); m.lookAt(CX, 19.5, CZ); const b = add(new THREE.Mesh(new THREE.PlaneGeometry(1.35, 2.2), basic({ color: 0x1a0e06, fog: false }))); b.position.set(cx(-183, RAIO - 1.4), 19.4, cz(-183, RAIO - 1.4)); b.lookAt(CX, 19.4, CZ); }
  // esporos subindo com o vento morno
  const esp = [...Array(46)].map((_, i) => { const m = add(new THREE.Mesh(new THREE.SphereGeometry(.035, 4, 3), basic({ color: i % 3 ? 0x9affd8 : 0xffe0a0, fog: false }))); m.userData = { a: i * 77, r: 1 + (i % 9), v: .5 + (i % 5) * .2, y: (i * 1.7) % TOPO }; return m; });
  // a sombra embaixo de você: ajuda a mirar a queda
  const somb = add(new THREE.Mesh(new THREE.CircleGeometry(.3, 12), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: .5, depthWrite: false }))); somb.rotation.x = -Math.PI / 2; somb.visible = false;

  /* ---------------- as aparições dele ---------------- */
  let px = null, cena = null;
  const bicho = alt => { if (px) px.removeFromParent(); px = criaBicho(alt); return px; };
  function aparece(qual) {
    if (vistas[qual]) return; vistas[qual] = 1;
    if (qual === 'olhos') {   // ele estava parado do outro lado do oco, olhando
      const b = bicho(3.2); b.position.set(cx(110, 9.6), 6.4, cz(110, 9.6)); cena = { q: qual, t: 0 }; E.whistle(.12, { pan: E.pan(b.position) });
      E.later(1.1, () => E.say('(Do outro lado do oco. Ele está me olhando subir.)', 3));
    } else if (qual === 'voo') {   // cruza o vazio por cima do galho
      const b = bicho(3.6); cena = { q: qual, t: 0 }; b.position.set(cx(46, 11), 12.8, cz(46, 11)); E.whistle(.17, { pan: E.pan(b.position) }); E.scream(.12); L.glitchT = .4;
    } else if (qual === 'topo') { const b = bicho(5); b.position.set(CX, -4, CZ); cena = { q: qual, t: 0 }; E.tone(46, 1.6, .16, 'sawtooth', null, 0, 0, 120); }
  }
  function tickCena(dt) {
    if (!cena) return; cena.t += dt; const t = cena.t;
    if (cena.q === 'olhos') { if (t > 3.2) { px.position.y -= dt * 14; if (t > 4) fecha(); } }
    else if (cena.q === 'voo') { const k = Math.min(1, t / 1.5), a = [cx(46, 11), cz(46, 11)], b = [cx(-134, 11), cz(-134, 11)]; px.position.set(a[0] + (b[0] - a[0]) * k, 12.8 - Math.sin(k * Math.PI) * 1.4, a[1] + (b[1] - a[1]) * k); L.shake = k > .3 && k < .8 ? .3 : 0; if (k > .45 && !cena.z) { cena.z = 1; E.noiseHit(.7, .4, 500); E.vibra && E.vibra(.7, 300); } if (k >= 1) { fecha(); E.say('(Ele passou por cima da minha cabeça. Eu senti o vento.)', 3); } }
    else { const k = Math.min(1, t / 1.15); px.position.y = -4 + 21 * k * k; if (k >= 1 && !cena.z) { cena.z = 1; E.flash(); E.scream(.3); E.glitchText('FIU FIU', .6); L.glitchT = .8; E.vibra && E.vibra(.9, 380); } if (t > 1.7) { px.position.y -= dt * 34; if (t > 2.6) { fecha(); E.say('(O buraco. Entra no buraco.)', 2.6); } } }
  }
  const fecha = () => { if (px) { px.removeFromParent(); px = null; } cena = null; L.shake = 0; };

  /* ---------------- pontos de controle, queda e saída ---------------- */
  function marca(n, quieto) {
    CP.forEach((c, i) => c && c.p.farol.material.color.set(i <= Math.max(n, C.cp) ? 0x7affd8 : 0x5a5a5a));
    if (n > C.cp) { C.cp = n; A.cav = n; E.save(); if (!quieto) { E.sfx.chime(); E.toast('Ponto de controle<small>se cair, você volta pra cá</small>'); } }
    if (!quieto && n === 1) E.later(.8, () => aparece('olhos')); if (!quieto && n === 3) aparece('topo');
  }
  const yawDe = p => { const i = rota.indexOf(p), q = rota[i + 1] || { x: boca.x, z: boca.z }; return Math.atan2(-(q.x - p.x), -(q.z - p.z)); };
  let caindo = 0;
  function cai() {
    if (caindo > 0 || saindo) return; caindo = .55; C.quedas++; E.noiseHit(.5, .2, 300);
    if (C.quedas === 1) E.later(.9, () => E.say('(O vento morno me devolveu. Dá pra tentar de novo quantas vezes precisar.)', 3.6));
  }
  function repoe() { const p = CP[C.cp].p; V.zera(); V.poe(p.x, p.top, p.z, yawDe(p)); }
  let saindo = 0;
  C.entra = (n = 0, quieto) => {
    C.dentro = true; C.doComeco = !n; C.cp = n; V.liga(true); luzes.forEach(l => { l.intensity = l.userData.f; }); repoe(); marca(n, true); L.spawn = { x: P.x, z: P.z, yaw: E.player.yaw };
    E.post.fade.value = 1; C.clareia = 1;
    if (!quieto) E.noiseHit(1.2, .2, 260);
    E.later(quieto ? 1.4 : .8, () => E.toast('O oco da árvore<small>' + (E.isTouch ? 'botão PULAR · suba pelos cogumelos · o azul impulsiona' : '[Espaço] pula · [Shift] corre · o cogumelo azul impulsiona') + '</small>'));
  };
  C.sai = () => { C.dentro = false; V.liga(false); fecha(); luzes.forEach(l => { l.intensity = 0; }); somb.visible = false; };
  C.tick = dt => {
    if (!C.dentro) return;
    if (C.clareia > 0) { C.clareia = Math.max(0, C.clareia - dt * 1.6); E.post.fade.value = C.clareia; }
    if (E.scene.fog) { E.scene.fog.density += (.03 - E.scene.fog.density) * Math.min(1, dt * 4); E.scene.fog.color.setHex(0x0a1c18); E.scene.background && E.scene.background.setHex && E.scene.background.setHex(0x0a1c18); }
    for (const m of esp) { const u = m.userData; u.y += u.v * dt; if (u.y > TOPO) u.y = -3; m.position.set(cx(u.a + u.y * 14, u.r), u.y, cz(u.a + u.y * 14, u.r)); }
    luzes.forEach((l, i) => { l.intensity = l.userData.f * (.85 + .15 * Math.sin(L.t * (1.3 + i * .4)) * E.calma()); });
    for (const c of CP) if (c) c.p.farol.rotation.y += dt * 2;
    tickCena(dt);
    if (L.shake > 0 && !cena) L.shake -= dt; L.roll = L.shake > 0 ? Math.sin(L.t * 50) * .02 : 0;
    if (saindo > 0) { saindo -= dt; E.post.fade.value = Math.min(1, 1 - saindo / .5); if (saindo <= 0) { E.post.fade.value = 0; if (!C.quedas && C.doComeco) E.conquista('oco'); aoSubir(); } return; }
    if (caindo > 0) { const a = caindo; caindo -= dt; E.post.fade.value = caindo > .3 ? (.55 - caindo) / .25 : Math.max(0, caindo / .3); if (a > .3 && caindo <= .3) repoe(); if (caindo <= 0) E.post.fade.value = 0; if (caindo > .3) return; }
    if (!livre()) return;
    V.tick(dt);
    const s = V.suporte(P.x, P.z, V.v.y); somb.visible = !V.v.g && s.top > -1e8; if (somb.visible) somb.position.set(P.x, s.top + .03, P.z);
    if (V.v.on === rota[15] && Math.hypot(P.x - CX, P.z - CZ) < 3.6) aparece('voo');
    if (C.cp === 3 && V.v.y > 17.8 && Math.hypot(P.x - boca.x, P.z - boca.z) < 1.25 && !saindo) { saindo = .5; E.noiseHit(.6, .2, 500); }
  };
  C.dica = () => { const y = V.v.y; let i = rota.indexOf(V.v.on || V.v.ult); if (i < 0) i = rota.reduce((m, p, k) => Math.hypot(p.x - P.x, p.z - P.z, (p.top - y) * 2) < Math.hypot(rota[m].x - P.x, rota[m].z - P.z, (rota[m].top - y) * 2) ? k : m, 0);
    const pts = rota.slice(i + 1, i + 5).map(p => new THREE.Vector3(p.x, p.top + .9, p.z)); if (i >= rota.length - 3) pts.push(new THREE.Vector3(boca.x, 19.4, boca.z));
    return { text: 'Suba pelos cogumelos. O azul impulsiona, o roxo anda e o amarelo desaba. As raízes também aguentam você.', path: pts }; };
  C.rota = rota; C.boca = boca; C.CP = CP; C.aparece = aparece;
  return C;
}
