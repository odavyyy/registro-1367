// OS DESAFIOS CURTOS DA ÁRVORE (v1.5.0)
//   raízes vivas: três feixes que sobem e baixam no corredor. Passe quando baixarem; se te pegarem, só empurram.
//   salão do assobio: enquanto ele assobia, os olhos estão fechados e dá pra andar. O assobio para, os olhos abrem: não se mexa.
// Tudo tem aviso na tela e na imagem, não só no som.
import { T } from './bone.js';

export function montaDesafios(E, L, { M, D, bone, A, raizM, casca, livre, hud, aoPassar }) {
  const { THREE, lam, basic } = E, S = E.state, pes = E.difId() === 'pesadelo', P = E.player.pos;
  const X = { hud: false, st: 'nada', t: 0, avisos: 0, faltas: 0 };

  /* ---------------- raízes vivas ---------------- */
  const SOBE = 1.35, DESCE = pes ? 1.35 : 1.75, CICLO = SOBE + DESCE, raizes = [];
  (M.marcas.u || []).forEach(([c, r], i) => {
    const p = M.pos(c, r), g = E.add(new THREE.Group()); g.position.set(p.x, 0, p.z);
    for (let k = 0; k < 9; k++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.05, .17, 3, 5), raizM); m.position.set((k % 3 - 1) * .32 + Math.sin(k * 5) * .1, 1.4, -.85 + k * .21); m.rotation.set(Math.sin(k * 3) * .16, 0, Math.sin(k * 7) * .2); g.add(m); }
    const luz = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.25, 1.9), new THREE.MeshBasicMaterial({ color: 0xff5a2a, transparent: true, opacity: 0, depthWrite: false }))); luz.rotation.x = -Math.PI / 2; luz.position.set(p.x, .05, p.z);
    raizes.push({ p, g, luz, ph: i * CICLO * .36, col: null, y: -3.1 });
  });
  let tonto = 0;
  function tickRaizes(dt) {
    const perto = raizes.length && Math.abs(P.z - raizes[0].p.z) < 6 && P.x < raizes[0].p.x + 22;
    for (const q of raizes) {
      const k = (L.t + q.ph) % CICLO, alto = k > DESCE, aviso = !alto && k > DESCE - .55;
      q.y += ((alto ? 0 : -3.1) - q.y) * Math.min(1, dt * (alto ? 16 : 7)); q.g.position.y = q.y; q.g.visible = q.y > -3;
      q.luz.material.opacity = aviso ? .25 + .3 * Math.abs(Math.sin(L.t * 16)) : 0;
      if (alto && !q.era && perto) E.noiseHit(.22, .16, 420);
      const dentro = Math.abs(P.x - q.p.x) < .85 && Math.abs(P.z - q.p.z) < 1.1;
      if (alto && !q.col) {
        if (dentro) {   // te pegou no meio: joga de volta pro lado mais perto
          const lado = P.x < q.p.x ? -1 : 1; P.x = q.p.x + lado * 1.05; tonto = .5; L.shake = .25; E.noiseHit(.3, .3, 600); E.vibra && E.vibra(.4, 160);
          if (!X.avisos++) E.say('(A raiz me jogou pra trás. Elas avisam antes de subir: o chão acende.)', 3.6);
        }
        q.col = { x0: q.p.x - .5, x1: q.p.x + .5, z0: q.p.z - 1, z1: q.p.z + 1 }; L.colliders.push(q.col);
      } else if (!alto && q.col && k > .25) { L.colliders.splice(L.colliders.indexOf(q.col), 1); q.col = null; }
      q.era = alto;
    }
    if (tonto > 0) { tonto -= dt; L.speed = .8; }
    if (L.shake > 0) L.shake -= dt; L.roll = L.shake > 0 ? Math.sin(L.t * 50) * .02 : 0;
  }

  /* ---------------- salão do assobio ---------------- */
  const h = M.marca('H'), porta = M.pos(8, 12);
  // o rosto: ocupa a parede inteira do fundo, entalhado na casca
  const pinta = aberto => E.canvasTex(128, 84, g => {
    g.fillStyle = '#24150b'; g.fillRect(0, 0, 128, 84); E.speckle(g, 128, 84, 900, ['#1a0e06', '#3a2414', '#2e1c0e', '#120904']);
    g.strokeStyle = '#120904'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { g.beginPath(); g.moveTo(i * 16, 0); g.quadraticCurveTo(i * 16 + Math.sin(i * 3) * 9, 42, i * 16 + 4, 84); g.stroke(); }
    for (const s of [-1, 1]) {
      const x = 64 + s * 30; g.fillStyle = '#0c0603'; g.beginPath(); g.ellipse(x, 32, 19, 15, 0, 0, 7); g.fill();
      if (aberto) { g.fillStyle = '#ffe6a0'; g.beginPath(); g.ellipse(x, 32, 15, 12, 0, 0, 7); g.fill(); g.fillStyle = '#1a0402'; g.beginPath(); g.arc(x, 33, 5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 4, 27, 3, 3); }
      else { g.strokeStyle = '#6a4424'; g.lineWidth = 4; g.beginPath(); g.arc(x, 24, 15, Math.PI * .2, Math.PI * .8); g.stroke(); }
    }
    g.fillStyle = aberto ? '#0a0402' : '#160a05'; g.beginPath(); g.ellipse(64, 64, aberto ? 12 : 6, aberto ? 4 : 7, 0, 0, 7); g.fill(); g.strokeStyle = '#6a4424'; g.lineWidth = 2; g.stroke();
  });
  const tF = pinta(false), tA = pinta(true), rosto = E.add(new THREE.Mesh(new THREE.PlaneGeometry(5.3, 3.5), basic({ map: tF, fog: false }))); rosto.position.set(porta.x, 1.75, porta.z + 1.06); rosto.visible = !A.p3;
  const olhos = aberto => { const t = aberto ? tA : tF; if (rosto.material.map !== t) { rosto.material.map = t; rosto.material.needsUpdate = true; } };
  const ant = { x: P.x, z: P.z }; let andou = 0, fiu = 0;
  const vai = (st, t) => { X.st = st; X.t = t; andou = 0; };
  const canta = () => { vai('canta', 1.9 + Math.random() * 1.5); fiu = 0; olhos(false); };
  function volta() { P.x = h.x; P.z = h.z; E.player.yaw = 0; if (bone.dim) bone.poe(false); X.faltas = 0; canta(); }
  function pegou() {
    X.faltas++; L.glitchT = .5; E.vibra && E.vibra(.6, 240);
    if (X.faltas >= (pes ? 1 : 2)) { vai('susto', .9); E.scare(.7, .45); E.later(.55, volta); return; }
    E.flash(); E.glitchText('ELE VIU', .5); E.say('(Ele viu eu me mexer. Na próxima ele vem.)', 3); vai('olha', 1.6);
  }
  function tickSalao(dt, pc, pr) {
    const mov = Math.hypot(P.x - ant.x, P.z - ant.z); ant.x = P.x; ant.z = P.z;
    const aqui = !A.p3 && pr >= 13 && pr <= 18 && pc >= 5 && pc <= 11; X.hud = aqui;
    if (!aqui) { if (X.st !== 'nada') { X.st = 'nada'; olhos(false); hud('', 0, '#000'); } return; }
    if (!livre()) return;
    if (X.st === 'nada') { canta(); if (!X.explicou) { X.explicou = 1; E.say('(Ele assobia de olho fechado. Quando parar... melhor eu parar também.)', 4.2); } }
    if (X.st === 'susto') { hud('', 0, '#000'); return; }
    X.t -= dt;
    if (X.st === 'canta') {
      hud('ELE ESTÁ ASSOBIANDO · ANDE', 0, '#7affd8');
      fiu -= dt; if (fiu <= 0 && X.t > .5) { fiu = .95; E.whistle(.09, { pan: E.pan(rosto.position), pitch: .72 }); }
      if (pr === 13 && P.z < M.pos(8, 13).z + .5) { X.hud = false; X.st = 'nada'; hud('', 0, '#000'); rosto.visible = false; E.noiseHit(1.2, .4, 180); E.tone(70, 1.2, .1, 'sawtooth', null, 0, 0, 34); L.shake = .5; aoPassar(); return; }
      if (X.t <= 0) { vai('abre', pes ? .3 : .5); olhos(true); E.tone(60, .5, .1, 'sine'); }
    } else if (X.st === 'abre') { hud('SILÊNCIO', 1, '#ff3a2a'); if (X.t <= 0) vai('olha', 1.2 + Math.random() * 1); }
    else if (X.st === 'olha') {
      hud('ELE ESTÁ OLHANDO · NÃO SE MEXA', 1, '#ff3a2a'); if (mov < .5) andou += mov;
      if (andou > .1) return pegou();
      if (X.t <= 0) canta();
    }
  }
  X.tick = (dt, pc, pr) => { tickRaizes(dt); tickSalao(dt, pc, pr); };
  X.raizes = raizes; X.rosto = rosto;
  return X;
}
