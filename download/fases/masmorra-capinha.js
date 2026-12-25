// O CAVALO CAPINHA · segredo da masmorra (v1.12). Só aparece para quem já leu TRÊS cartazes DIFERENTES dele (E.META.capinha guarda um por id, então reler o mesmo não conta).
// Vem numa sala já limpa, longe da porta, e nunca durante a luta: não ataca, não bloqueia, não muda pontos nem ondas. Nada no jogo diz como ele aparece, e é para continuar assim.
export const PRECISA = 3;
const O = '#241726', W = 200, H = 170;
// ele de lado, olhando para a direita. f = fase do passo e da capa · anda = 0 parado, 1 galope · pasta = cabeça baixa
function pinta(g, f, anda, pasta) {
  const tr = (p, cor, w = 6) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = cor; g.fill(); if (w) { g.strokeStyle = O; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } }, li = (p, w, c) => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); }, s = Math.sin(f), c = Math.cos(f);
  g.clearRect(0, 0, W, H);
  const perna = (x, k, cor) => { const d = anda * 22 * Math.sin(f + k), j = anda * 10 * Math.max(0, Math.cos(f + k)), p = [[x, 104], [x + d * .5 + 3, 130 - j], [x + d, 156 - j]]; li(p, 17, O); li(p, 8, cor); li([[x + d - 1, 158 - j], [x + d + 6, 158 - j]], 12, O); };
  perna(66, 2.4, '#6e4522'); perna(124, .4, '#6e4522');
  li([[48, 80], [30, 92 + s * 4], [22, 122 + c * 5]], 17, O); li([[48, 80], [30, 92 + s * 4], [22, 122 + c * 5]], 9, '#3a2414');   // rabo
  g.beginPath(); g.ellipse(94, 88, 48, 25, 0, 0, 7); g.fillStyle = '#95622f'; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
  perna(74, 0, '#95622f'); perna(114, 3, '#95622f');
  g.save(); if (pasta) { g.translate(128, 78); g.rotate(.95 + s * .05); g.translate(-128, -78); }
  tr([[112, 84], [130, 36], [154, 44], [140, 98]], '#95622f'); g.fillStyle = '#95622f'; g.fillRect(110, 78, 28, 20);
  tr([[128, 40], [142, 22], [164, 26], [184, 46], [180, 62], [158, 62], [140, 58]], '#95622f'); tr([[166, 48], [184, 46], [181, 62], [164, 61]], '#c08a56', 4);
  tr([[138, 26], [142, 6], [152, 22]], '#95622f', 5); tr([[114, 82], [116, 50], [130, 24], [142, 20], [140, 34], [128, 48], [126, 82]], '#3a2414', 5);
  g.fillStyle = '#fff'; g.beginPath(); g.ellipse(156, 38, 6, 7, 0, 0, 7); g.fill(); g.fillStyle = O; g.beginPath(); g.arc(158, 39, 3.4, 0, 7); g.fill(); g.fillRect(176, 51, 3, 3); li([[168, 57], [177, 57]], 2, O); g.restore();
  // a capinha
  const v = anda ? 12 : 3; tr([[124, 58], [84, 60], [52, 62 - v * .4 + s * v * .5], [22 - anda * 14, 74 - v + c * v], [28 - anda * 12, 92 - v + s * v], [44, 104 - v * .6 + c * 4], [78, 108], [116, 100]], '#d82a3a', 6); li([[116, 66], [80, 70], [48, 76 + s * v * .4]], 4, '#f0606a'); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(124, 64, 7, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = O; g.stroke();
}
export function instalaCapinha(E, L, R, { bate, estoura, pos, cura }) {
  const { THREE } = E, U = Math.random, Q = R.capinha = { on: false, onda: 0, est: '', lidos: () => Object.keys(E.META.capinha || {}).length };
  let g = null, m = null, cv = null, tx = null, som = null;
  function cria() { cv = document.createElement('canvas'); cv.width = W; cv.height = H; tx = E.texFrom(cv); m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1 * H / W), new THREE.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .4, side: THREE.DoubleSide })); m.position.y = 2.1 * H / W / 2 - .06; som = new THREE.Mesh(new THREE.CircleGeometry(.75, 14), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .4, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); som.rotation.x = -Math.PI / 2; som.position.y = .03; som.scale.y = .5; g = new THREE.Group(); g.add(m); }
  const relincha = v => { const p = E.pan(g.position); [0, .13, .24, .34, .43].forEach((t, i) => E.tone(1050 - i * 95, .13, .035 * v, 'sawtooth', null, t, p, 720 - i * 60)); E.noiseHit(.3, .05 * v, 2400, null, 'bandpass'); }, casco = () => { E.tone(340 + U() * 60, .05, .06, 'square', null, 0, E.pan(g.position), 170); E.noiseHit(.03, .07, 1500); };
  Q.some = () => { if (!Q.on) return; Q.on = false; g.removeFromParent(); som.removeFromParent(); const i = L.billboards.indexOf(g); if (i >= 0) L.billboards.splice(i, 1); };
  function surge() {
    const s = R.sala, w = s.w / 2, d = s.d / 2; let p = null;
    for (const z of [-d * .35, 0, d * .3, -d * .6]) for (const k of U() < .5 ? [1, -1] : [-1, 1]) if (!p) { const x = k * (w - 1.7); if (!bate(x, z, .85) && Math.hypot(x - pos.x, z - pos.z) > 3.2) p = [x, z]; }
    if (!p) return; if (!g) cria(); Object.assign(Q, { on: true, rumo: null, est: 'pasta', t: 0, f: 0, q: 0, lado: p[0] > 0 ? -1 : 1 }); g.position.set(p[0], 0, p[1]); som.position.set(p[0], .03, p[1]); E.add(g); E.add(som); L.billboards.push(g); relincha(.7);
  }
  Q.surge = surge;
  Q.tick = dt => {
    if (R.fase !== 'limpa') { Q.some(); return; }
    if (R.sala.aberta && Q.onda !== R.n + '.' + R.vez) { Q.onda = R.n + '.' + R.vez; if (Q.lidos() >= PRECISA && (R.n === 67 || (E.META.capinhaVisto ? U() < .12 : R.n >= 2))) surge(); }   // o primeiro encontro vem logo; depois, só de vez em quando
    if (!Q.on) return; Q.t += dt; const dx = pos.x - g.position.x, dz = pos.z - g.position.z, d = Math.hypot(dx, dz), anda = Q.est === 'vai' ? 1 : 0;
    if (Q.est === 'pasta' && d < 4.2) { Q.est = 'olha'; Q.t = 0; }
    else if (Q.est === 'olha' && d < 2) { Q.est = 'oi'; Q.t = 0; const novo = !E.META.capinhaVisto; E.META.capinhaVisto = 1; E.salvarMeta(); relincha(1); for (let i = 0; i < 3; i++) E.later(i * .35, () => Q.on && estoura(g.position.x, 1.7, g.position.z, 4, '#ff6a8a', 1.6));
      E.say(novo ? '(É ele. O Cavalo Capinha. Ele estava aqui embaixo o tempo todo.)' : '(O Cavalo Capinha de novo. Ele lembrou de mim.)', 3.6); E.later(3.7, () => { if (Q.on && Q.est === 'oi') { E.say('(Ele encostou a testa na minha. Está quentinho.)', 3); cura(15); } }); }
    else if (Q.est === 'oi' && Q.t > 7) { Q.est = 'vai'; Q.t = 0; Q.q = 0; relincha(1); if (!E.META.capinhaTchau) { E.META.capinhaTchau = 1; E.salvarMeta(); E.later(1.4, () => E.say('(Ninguém precisa saber que eu achei ele.)', 3.4)); } }
    if (Q.est === 'vai') {   // galopa até a porta do fundo e segue corredor adentro
      const s = R.sala, a = [[0, -s.d / 2 + 1.6], [0, -s.d / 2 - 5]][Q.q], x = a[0] - g.position.x, z = a[1] - g.position.z, l = Math.hypot(x, z), v = Math.min(l, 7.2 * dt); let q = null; if (!Q.q && l > 1) { q = (Q.rumo = Q.rumo || R.campo(0, -s.d / 2 + 1.6))(g.position.x, g.position.z); }   // contorna pilar e estante, como todo mundo
      if (l < .4) { if (++Q.q > 1) return Q.some(); } else if (q) { g.position.x += q[0] * v; g.position.z += q[1] * v; } else { g.position.x += x / l * v; g.position.z += z / l * v; }
      if ((Q.pc = (Q.pc || 0) - dt) <= 0) { Q.pc = .15; casco(); estoura(g.position.x, .1, g.position.z, 1, '#8a8090', 1); } if (Q.t > 6) return Q.some();
    }
    const cam = E.camera.position, tx0 = anda ? [0, -R.sala.d / 2 - 5] : [pos.x, pos.z], l = (cam.z - g.position.z) * (tx0[0] - g.position.x) - (cam.x - g.position.x) * (tx0[1] - g.position.z); if (Math.abs(l) > .3) Q.lado = l > 0 ? 1 : -1;
    Q.f += dt * (anda ? 15 : 2.2); m.scale.x = Q.lado; m.position.y = 2.1 * H / W / 2 - .06 + (anda ? Math.abs(Math.sin(Q.f)) * .16 : 0); m.rotation.z = anda ? Math.sin(Q.f) * .06 : 0; som.position.set(g.position.x, .03, g.position.z);
    if ((Q.pt = (Q.pt || 0) - dt) <= 0) { Q.pt = anda ? .05 : .11; pinta(cv.getContext('2d'), Q.f, anda, Q.est === 'pasta'); tx.needsUpdate = true; }
  };
  Q.solta = () => { Q.some(); if (g) { m.geometry.dispose(); m.material.dispose(); tx.dispose(); som.geometry.dispose(); som.material.dispose(); } };
  return Q;
}
