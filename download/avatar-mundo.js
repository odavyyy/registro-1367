// O SEU PERSONAGEM NO MUNDO (v1.6.0): o boneco 3D da tela QUEM É VOCÊ? no lugar da antiga figurinha.
//   instalarAvatarMundo(E, { META, S, AV, roupa }) devolve o corpo (E.avatarMesh()) e cuida de: andar, correr, pular, cair, pousar, gestos,
//   montar, desmontar e cavalgar. extras.js cuida só da câmera e chama tick(dt) uma vez por quadro.
//   E.gesto(nome, seg)  → 'pega' (interagir), 'chama' (assobiar), 'come', 'carinho', 'susto'
//   E.montando          → segundos que faltam da animação de montar ou desmontar (main.js não deixa andar enquanto isso)
// O grupo tem o centro a 0,8 m do chão, como a figurinha antiga: emotes, cenas e exercícios mexem nele do mesmo jeito.
import { criaCao, CAES3D } from './montarias.js';
import { ESCALA } from './boneco3d.js';
const CAO = .74;   // v1.7.0: os cachorros de montaria acompanham o tamanho novo do boneco
const PI = Math.PI, vira = a => Math.atan2(Math.sin(a), Math.cos(a)), MONTA = .62, DESCE = .5;

export function instalarAvatarMundo(E, { META, S, AV, roupa }) {
  const { THREE } = E, av = new THREE.Group(), dentro = new THREE.Group(); dentro.position.y = -.8; av.add(dentro); av.visible = false; E.scene.add(av);
  const sombra = new THREE.Mesh(new THREE.CircleGeometry(.36, 18), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .34, depthWrite: false })); sombra.rotation.x = -PI / 2; sombra.visible = false; sombra.renderOrder = 1; E.scene.add(sombra);
  let rig = null, chave = '', t = 0; const caes = {};
  function garante() {
    const l = roupa(), k = META.skin === 'voce' ? JSON.stringify([META.corpo, l]) : META.skin; if (k === chave && rig) return;
    const n = AV.rigDe({ s: META.skin, l, c: META.corpo }); if (!n) return;   // desenho da skin ainda carregando
    if (rig) rig.fim(); rig = n; chave = k; dentro.add(rig.g); dentro.scale.setScalar(rig.plano ? 1 : ESCALA); if (arma) { arma.removeFromParent(); arma = null; } E.pixel && E.pixel.marca(av, !rig.plano);
  }
  const cao = k => caes[k] || (caes[k] = (() => { const c = criaCao(E, k, AV.matMundo()); c.g.visible = false; c.g.scale.setScalar(CAO); E.scene.add(c.g); E.pixel && E.pixel.marca(c.g, true); return c; })());
  // a aura do TED e a poeira das patas
  const aura = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 2, 16, 16, 16); r.addColorStop(0, 'rgba(255,225,120,.6)'); r.addColorStop(1, 'rgba(255,225,120,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); aura.visible = false; E.scene.add(aura);
  const po = Array.from({ length: 10 }, () => { const m = new THREE.Mesh(new THREE.BoxGeometry(.09, .09, .09), new THREE.MeshBasicMaterial({ color: 0x9a8a78, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; m.userData.t = 0; E.scene.add(m); return m; }); let poT = 0;
  const levanta = (x, y, z) => { const p = po.find(o => o.userData.t <= 0); if (!p) return; p.userData.t = .5; p.visible = true; p.position.set(x + (Math.random() - .5) * .3, y + .06, z + (Math.random() - .5) * .3); };
  let arma = null; const ombro = new THREE.Group(); av.add(ombro);
  E.bocaAvatar = v => { if (!arma || !arma.visible || !av.visible || !arma.userData.boca) return null; arma.updateWorldMatrix(true, false); return v.copy(arma.userData.boca).applyMatrix4(arma.matrixWorld); };   // a ponta do cano (mira3d.js)
  function poeArma(on) {   // a máquina de goiabas na mão, quando a fase manda mirar (L.miraPose)
    if (!rig) return; const pai = rig.nos.bracos.length ? rig.nos.bracos[0].ante : ombro; if (pai === ombro) { ombro.position.set(-.34, .02, .5); ombro.rotation.x = -PI / 2 - (E.player.pitch || 0); }   // v1.19.0: figurinha (2D) não tem braço: a arma aparece ao lado do corpo
    if (on && !arma && E.L.armaAvatar) { arma = E.L.armaAvatar(); arma.userData.de = E.L; pai.add(arma); }
    if (arma && arma.userData.de && arma.userData.de !== E.L) { arma.removeFromParent(); arma = null; }
    if (on && !arma) { const m = (c, w, h, d, z, y = 0) => { const k = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), E.lam({ color: c, emissive: c, emissiveIntensity: .35 })); k.position.set(.12, -.38 - z, y + .04); arma.add(k); }; arma = new THREE.Group(); m(0x74502e, .12, .3, .13, 0); m(0x515866, .09, .26, .09, .26); m(0xe0b850, .12, .06, .12, .4); m(0xe8708a, .16, .16, .16, 0, .14); arma.userData.boca = new THREE.Vector3(.12, -.83, .04); pai.add(arma); }
    if (arma) arma.visible = on;
  }

  const A = { x: null, z: 0, fase: 0, v: 0, corre: 0, giro: 0, pousou: 0, ar: null, vy: 0 }, M = { kind: null, modo: null, t: 0, sai: null, L: null, de: new THREE.Vector3(), alt: 0 }; let G = null;
  E.montando = 0;
  E.gesto = (nome, seg = .6) => { if (G && G.nome === nome && G.k < .4) return; G = { nome, k: 0, seg }; };
  { const o = E.scare; if (typeof o === 'function') E.scare = function (...a) { E.gesto('susto', .8); return o.apply(this, a); }; }
  const kindDe = L => (L.montado ? L.montado() : L.montaria ? L.montaria.kind : null) || null;
  const some = k => { if (k && caes[k]) caes[k].g.visible = false; aura.visible = false; };
  function fimSaida() { if (!M.sai) return; const s = M.sai; M.sai = null; some(s.kind); if (s.obj && !s.solto) s.obj.visible = true; }

  // confere se você subiu ou desceu desde o último quadro (vale nas duas câmeras)
  function confereMontaria(L) {
    if (M.L !== L) { fimSaidaSeca(); some(M.kind); M.L = L; M.kind = kindDe(L); M.modo = null; M.t = 9; A.x = null; E.montando = 0; G = null; return; }
    const k = kindDe(L); if (k === M.kind) return;
    const velho = M.kind; M.kind = k; fimSaida();
    if (k) { M.modo = 'sobe'; M.t = 0; const o = L.montada; if (o) M.de.copy(o.position); else M.de.set(E.player.pos.x + 1, 0, E.player.pos.z); if (Math.hypot(M.de.x - E.player.pos.x, M.de.z - E.player.pos.z) > 4) M.de.copy(E.player.pos); if (velho) { some(velho); M.t = MONTA * .55; } E.montando = Math.max(0, MONTA - M.t); }
    else if (velho) { M.modo = 'desce'; M.t = 0; E.montando = DESCE * .8; M.alt = altura(velho); const o = L.desceuDe; if (CAES3D.includes(velho) && o) { M.sai = { kind: velho, obj: o, de: E.player.pos.clone() }; } }
  }
  const fimSaidaSeca = () => { if (M.sai) some(M.sai.kind); M.sai = null; };
  E.avatarPlano = () => !!(rig && rig.plano);
  const altura = k => k === 'patinete' ? .15 : rig && rig.plano ? (k === 'ted' ? .42 : .45) : cao(k).sela.y * CAO - .74 * ESCALA + .03;

  function tick(dt, ver) {
    const L = E.L, p = E.player.pos, yaw = E.player.yaw; t += dt; garante(); confereMontaria(L);
    if (E.montando > 0) E.montando = Math.max(0, E.montando - dt); M.t += dt;
    if (G && (G.k += dt / G.seg) >= 1) G = null;
    const by = L.vert ? L.vert.y : E.ground(p.x, p.z), dx = A.x === null ? 0 : p.x - A.x, dz = A.x === null ? 0 : p.z - A.z, d = Math.hypot(dx, dz); A.x = p.x; A.z = p.z;
    let v = dt > 0 && d < 2 ? d / dt : 0, alvoG = 0; const frente = yaw + PI;
    if (v > .15) { let q = vira(Math.atan2(dx, dz) - frente); if (Math.abs(q) > 1.95) { q = vira(q + PI); v = -v; } alvoG = q; }
    A.giro += (alvoG - A.giro) * (1 - Math.exp(-dt * 10)); A.v += (v - A.v) * (1 - Math.exp(-dt * 16));
    const corre = E.player.run ? 1 : Math.max(0, Math.min(.55, (Math.abs(A.v) - 2.2) * .35)); A.corre += (corre - A.corre) * (1 - Math.exp(-dt * 8)); A.fase += Math.abs(A.v) * dt * (2.55 - A.corre * .75);
    if (L.vert) { if (!L.vert.g) A.ar = L.vert.vy > .4 ? 'sobe' : 'desce'; else { if (A.ar) A.pousou = 1; A.ar = null; } } else A.ar = null; if (A.pousou > 0) A.pousou = Math.max(0, A.pousou - dt * 4.5);
    for (const o of po) if (o.userData.t > 0) { o.userData.t -= dt; o.position.y += dt * .7; o.material.opacity = Math.max(0, o.userData.t) * .9; o.scale.setScalar(1.8 - o.userData.t * 1.6); if (o.userData.t <= 0) o.visible = false; }

    av.visible = !!ver && !!rig; sombra.visible = av.visible; if (!av.visible) { some(M.kind); if (M.sai) fimSaida(); return; }
    const facing = frente + A.giro; av.scale.set(1, 1, 1); av.rotation.set(0, facing, 0);
    const come = E.comendo && E.comendo() > 0, est = { t, v: A.v, corre: A.corre, fase: A.fase, ar: A.ar, pousou: A.pousou, fala: !!S.dlg, gesto: come ? { nome: 'come', k: .5 } : G };
    const mira = L.miraPose ? L.miraPose() : undefined; if (mira !== undefined && mira !== null) est.mira = mira; poeArma(est.mira !== undefined);
    let y = by, gy = 0, mont = M.kind; aura.visible = false;
    if (mont) {
      const m3 = CAES3D.includes(mont) && !rig.plano, sobe = M.modo === 'sobe' && M.t < MONTA, k = Math.min(1, M.t / MONTA), alt = altura(mont), marcha = L.marchaMont ? L.marchaMont() : 0; let c = null;
      if (m3) {
        c = cao(mont); c.g.visible = true; const kc = Math.min(1, k / .55), s = kc * kc * (3 - 2 * kc);   // ele corre e entra embaixo de você enquanto você está no ar
        if (sobe) { c.g.position.set(M.de.x + (p.x - M.de.x) * s, by, M.de.z + (p.z - M.de.z) * s); const a0 = Math.atan2(p.x - M.de.x, p.z - M.de.z); c.g.rotation.y = a0 + vira(facing - a0) * Math.max(0, (kc - .5) * 2); c.pose(dt, { v: kc < 1 ? 5 : 0, marcha: 1, agacha: k > .6 ? 1 : 0 }); }
        else { c.g.position.set(p.x, by, p.z); c.g.rotation.y = facing; c.pose(dt, { v: Math.abs(A.v), marcha, agacha: 0 }); if (marcha > 0 && Math.abs(A.v) > 3 && (poT -= dt) <= 0) { poT = marcha === 2 ? .05 : .13; levanta(p.x - Math.sin(facing) * .5, by, p.z - Math.cos(facing) * .5); } }
        if (mont === 'ted') { aura.visible = true; aura.position.set(p.x, by + .8, p.z); aura.scale.setScalar(2.5 + Math.sin(t * 5) * .25); aura.material.opacity = .3 + .12 * Math.sin(t * 7); }
      }
      if (sobe) {   // agacha, salta abrindo as pernas (no TED, com pirueta) e senta
        const u = Math.max(0, (k - .16) / .62), arco = u < 1 ? Math.sin(Math.min(1, u) * PI) * .75 : 0; y = by + alt * Math.min(1, u * 1.2) + arco; if (k > .16) Object.assign(est, k < .45 ? { ar: 'sobe' } : { mont: { kind: mont, marcha: 0, v: 0, fase: 0 } }); else Object.assign(est, { v: 0, pousou: k / .16 });
        if (mont === 'ted' && u > 0 && u < 1) gy = u * PI * 2; if (k > .78 && !M.som) { M.som = 1; E.noiseHit(.1, .08, 420, null, 'lowpass'); }
      } else {
        M.som = 0; if (M.modo === 'sobe') { M.modo = null; }
        const pulo = c ? (c.partes.corpo.position.y - c.alt0) * CAO : 0; y = by + alt + pulo * .8; est.mont = { kind: mont, marcha, v: Math.abs(A.v), fase: c ? c.fase : A.fase * .2 };
      }
    } else if (M.modo === 'desce') {   // passa a perna e salta para o chão; o cachorro sai trotando para o lado
      const k = Math.min(1, M.t / DESCE); y = by + M.alt * (1 - k * k) + Math.sin(k * PI) * .38; gy = 0; est.ar = k < .45 ? 'sobe' : k < 1 ? 'desce' : null; if (k >= 1) { M.modo = null; A.pousou = 1; est.pousou = 1; E.noiseHit(.08, .06, 300, null, 'lowpass'); }
    }
    if (M.sai && rig.plano) fimSaida(); if (M.sai) { const s = M.sai, c = cao(s.kind), k = Math.min(1, M.t / DESCE); s.obj.visible = false; c.g.visible = true; const q = s.obj.position; c.g.position.set(s.de.x + (q.x - s.de.x) * k, by, s.de.z + (q.z - s.de.z) * k); c.g.rotation.y = facing + vira(Math.atan2(q.x - s.de.x, q.z - s.de.z) - facing) * k; c.pose(dt, { v: k < 1 ? 2.4 : 0, marcha: 0, agacha: k < .25 ? 1 : 0 }); if (k >= 1) fimSaida(); }
    av.position.set(p.x, y + .8, p.z); av.rotation.y = facing + gy;
    rig.pose(dt, est); if (rig.nos.cab && !est.mira) rig.nos.cab.rotation.x -= Math.max(-.6, Math.min(.6, E.player.pitch)) * .55;
    sombra.position.set(p.x, by + .025, p.z); sombra.scale.setScalar(mont && mont !== 'patinete' ? 1.35 : Math.max(.4, .8 - (y - by) * .25));
    if (rig.plano && CAES3D.includes(mont) && L.montada) { const o = L.montada, g = Math.abs(Math.sin(A.fase * .52)) * .08 * Math.min(1, Math.abs(A.v)), cx = E.camera.position.x - p.x, cz = E.camera.position.z - p.z, d = Math.hypot(cx, cz) || 1; o.visible = true; o.position.set(p.x + cx / d * .06, by + g, p.z + cz / d * .06); o.scale.setScalar(mont === 'ted' ? 1.7 : 1.6); }   // com figurinha, o cachorro também é a figurinha
  }
  // numa cena a câmera está fora de você: o corpo aparece a pé, parado, e gesticula quando a fala é sua
  function cena(dt) {
    garante(); if (!rig) return; const p = E.player.pos, by = E.ground(p.x, p.z); t += dt; some(M.kind); fimSaida();
    const quem = document.getElementById('dlg'), fala = !!S.dlg && !!quem && /VOCÊ|\bYOU\b/.test((quem.textContent || '').slice(0, 24));
    const K = E.corpoCena;   // v1.19.0: a cena manda no corpo: { pos (a cintura), rx, ry, rz, esc: Vector3, est: o que a pose recebe, some }
    if (K) { av.visible = !K.some; av.scale.copy(K.esc); av.rotation.order = 'YXZ'; av.position.copy(K.pos); av.rotation.set(K.rx || 0, K.ry || 0, K.rz || 0); const h = K.pos.y - .8 - by; sombra.visible = !K.some && h < 9; sombra.position.set(K.pos.x, by + .025, K.pos.z); sombra.scale.setScalar(Math.max(.25, .8 - h * .07)); rig.pose(dt, { t, v: 0, ...K.est }); A.x = null; return; }
    av.visible = sombra.visible = true; av.scale.set(1, 1, 1); av.position.set(p.x, by + .8, p.z); av.rotation.set(0, E.player.yaw + PI, 0); sombra.position.set(p.x, by + .025, p.z); sombra.scale.setScalar(.8); rig.pose(dt, { t, v: 0, fala }); A.x = null;
  }
  // academia: c = 0 em cima, 1 embaixo
  function exercicio(dt, tipo, c) {
    garante(); if (!rig) return; some(M.kind); av.visible = true; sombra.visible = false; av.scale.set(1, 1, 1); A.x = null;
    rig.forca(tipo === 'agachamento' ? { y: -.36 * c, p0: -1.5 * c, p1: -1.5 * c, k0: 2.15 * c, k1: 2.15 * c, a0: .2, a1: .2, tx: .35 * c, cx: -.3 * c, b0: -.55, b1: -.55, z0: .75, z1: .75, e0: -2.2, e1: -2.2 } : { p0: -.3, p1: -.3, k0: 1.35, k1: 1.35, a0: .25, a1: .25, b0: -1.5 + c * .75, b1: -1.5 + c * .75, z0: .15 + c * .75, z1: .15 + c * .75, e0: -.1 - c * 1.35, e1: -.1 - c * 1.35 });
  }

  /* ---------- os outros jogadores (net.js) ---------- */
  function remoto(a) {   // { g, pose(dt, est), fim() }: o mesmo boneco, com a roupa de quem está do outro lado
    const g = new THREE.Group(), d = new THREE.Group(); d.position.y = -.8; g.add(d); let r = null, c = null, tt = Math.random() * 9, fase = 0, vv = 0;
    return { g, get rig() { return r; }, pose(dt, o) {
      if (!r) { r = AV.rigDe(a); if (r) { d.add(r.g); d.scale.setScalar(r.plano ? 1 : ESCALA); if (!r.plano && E.pixel) E.pixel.marca(g, true, d); } else return 0; } tt += dt; vv += ((o.v || 0) - vv) * Math.min(1, dt * 10); fase += Math.abs(vv) * dt * 2.1;
      if (!CAES3D.includes(o.mont)) { if (c) c.g.visible = false; r.pose(dt, { t: tt, v: vv, corre: o.corre ? 1 : 0, fase, ar: o.ar, gesto: o.gesto || null }); return 0; }
      if (!c || c.kind !== o.mont) { if (c) c.fim(); c = criaCao(E, o.mont, AV.matMundo()); c.g.scale.setScalar(CAO); E.scene.add(c.g); E.pixel && E.pixel.marca(c.g, true); } const m = vv > 7.4 ? 2 : vv > 4.4 ? 1 : 0;
      c.g.visible = true; c.g.position.set(o.x, o.y, o.z); c.g.rotation.y = o.r; c.pose(dt, { v: vv, marcha: m }); r.pose(dt, { t: tt, mont: { kind: o.mont, marcha: m, v: vv, fase: c.fase } }); return c.sela.y * CAO - (r.plano ? .3 : .74 * ESCALA - .03);
    }, ver(on) { g.visible = on; if (!on && c) c.g.visible = false; }, fim() { if (r) r.fim(); if (c) { E.pixel && E.pixel.marca(c.g, false); c.fim(); } E.pixel && E.pixel.marca(g, false); g.removeFromParent(); } };
  }
  E.avatarRemoto = remoto; E.avatarCena = cena;
  return { av, tick, exercicio, some: () => { sombra.visible = false; }, dbg: { A, M, caes, get rig() { return rig; }, get gesto() { return G; } } };
}
