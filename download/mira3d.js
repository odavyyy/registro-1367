// MIRA 3D (v1.19.0) · um lugar só para "onde o retículo está apontando". Vale para todas as batalhas em 3D e para os tiros do Clubex.
// Antes cada batalha atirava do peito do boneco, paralelo à câmera. A câmera em 3ª pessoa fica 80 cm ao lado: o tiro passava 80 cm ao lado do retículo.
// Agora: um raio sai da câmera pelo centro da tela e acha o ponto exato; o projétil sai do cano e vai até esse ponto.
//   const M = criaMira(E, { cob });                      cob: coberturas [{ x, z, r, h }]
//   M.aponta(alvos, folga?)  → { ponto, alvo, d }        alvos: [{ id, p: Vector3, r }] (esfera) ou [{ id, p, r, h }] (cilindro em pé, p = base)
//   M.solta(o, boca, alvos)  → prepara um projétil do pool { m, v, t }      M.voa(o, dt, alvos) → null | { alvo, ponto } quando ele chega
//   M.ima(dt, ponto, cone)   → toque e controle: puxa a CÂMERA devagar até o alvo. O tiro continua indo exatamente onde o retículo está
export function criaMira(E, o = {}) {
  const { THREE } = E, V3 = () => new THREE.Vector3(), cob = o.cob || [], LONGE = o.longe || 70, og = V3(), dir = V3(), q = V3(), a = V3(), b = V3();
  // onde o raio og + t·dir entra na esfera ou no cilindro (0 = não entra; quem já está dentro conta a partir de tMin)
  function esfera(c, r, t0) { q.copy(c).sub(og); const t = q.dot(dir), d2 = q.lengthSq() - t * t; if (d2 > r * r) return 0; const k = Math.sqrt(r * r - d2), e = t - k; return e >= t0 ? e : t + k > t0 ? t0 : 0; }
  function cilindro(x, z, r, y0, y1, t0) {
    const dx = og.x - x, dz = og.z - z, A = dir.x * dir.x + dir.z * dir.z, B = dx * dir.x + dz * dir.z, C = dx * dx + dz * dz - r * r; let e, s;
    if (A < 1e-9) { if (C > 0) return 0; e = -1e9; s = 1e9; } else { const D = B * B - A * C; if (D < 0) return 0; const k = Math.sqrt(D); e = (-B - k) / A; s = (-B + k) / A; }
    if (Math.abs(dir.y) > 1e-9) { const h0 = (y0 - og.y) / dir.y, h1 = (y1 - og.y) / dir.y; e = Math.max(e, Math.min(h0, h1)); s = Math.min(s, Math.max(h0, h1)); } else if (og.y < y0 || og.y > y1) return 0;
    return s < Math.max(e, t0) ? 0 : Math.max(e, t0);
  }
  const bate = (al, t0, folga = 0) => al.h ? cilindro(al.p.x, al.p.z, al.r + folga, al.p.y, al.p.y + al.h, t0) : esfera(al.p, al.r + folga, t0);
  function raio() {   // devolve de onde o raio começa a valer: em 3ª pessoa, o que está entre a câmera e você não conta
    const P = E.player, c = E.camera, m = E.third && E.third() ? E.camModo() : 0;
    if (m === 2 && !(E.L.miraPose && E.L.miraPose() !== null)) { E.dirOlhar(dir); og.set(P.pos.x, P.camY, P.pos.z); return .3; }   // câmera de frente: vale para onde o boneco olha
    c.getWorldDirection(dir); og.copy(c.position); if (!m) return .3;
    q.set(P.pos.x, og.y, P.pos.z).sub(og); return Math.max(.3, q.x * dir.x + q.z * dir.z + .35);
  }
  function aponta(alvos, folga = 0) {
    const t0 = raio(); let d = LONGE, alvo = null; if (dir.y < -1e-6) d = Math.min(d, Math.max(t0, (.05 - og.y) / dir.y));
    for (const c of cob) { const t = cilindro(c.x, c.z, c.r, 0, c.h, t0); if (t && t < d) d = t; }
    for (const al of alvos) { const t = bate(al, t0, folga); if (t && t - (al.antes || 0) < d) { d = t; alvo = al; } }
    return { ponto: og.clone().addScaledVector(dir, d), alvo, d, dir: dir.clone(), og: og.clone() };
  }
  function solta(p, boca, alvos, vel = 62) {
    const R = aponta(alvos); p.on = true; p.m.visible = true; p.m.position.copy(boca); p.fim = R.ponto; p.id = R.alvo ? R.alvo.id : null; p.off = R.alvo ? R.ponto.clone().sub(R.alvo.p) : null; p.solto = false; p.vel = vel; p.t = 2;
    p.v.copy(p.fim).sub(boca).normalize().multiplyScalar(vel); return R;
  }
  // anda um quadro. Chega sempre no ponto mirado (mesmo que o alvo tenha andado um pouco); se ele desviar (p.solto), segue reto e pode errar
  function voa(p, dt, alvos) {
    const pos = p.m.position, meu = p.id !== null && !p.solto ? alvos.find(x => x.id === p.id) : null; p.t -= dt;
    if (p.id !== null && !meu && !p.solto) p.solto = true;
    if (meu) { p.fim.copy(meu.p).add(p.off); a.copy(p.fim).sub(pos); const l = a.length(), s = p.vel * dt; if (l <= s + .02) { pos.copy(p.fim); return { alvo: meu, ponto: pos }; } p.v.copy(a).multiplyScalar(p.vel / l); pos.addScaledVector(p.v, dt); return p.t <= 0 ? { alvo: null, ponto: pos } : null; }
    b.copy(pos); const s = p.vel * dt; og.copy(b); dir.copy(p.v).normalize(); let d = s, alvo = null;
    for (const al of alvos) { const t = bate(al, 1e-4); if (t && t < d) { d = t; alvo = al; } }
    if (!alvo) { if (p.solto && dir.y < 0) { const t = (.05 - og.y) / dir.y; if (t < d) { pos.addScaledVector(dir, t); return { alvo: null, ponto: pos }; } } if (!p.solto && a.copy(p.fim).sub(pos).length() <= s + .02) { pos.copy(p.fim); return { alvo: null, ponto: pos }; } }
    pos.addScaledVector(dir, d); return alvo || p.t <= 0 ? { alvo, ponto: pos } : null;
  }
  function ima(dt, p, cone = .975) {
    if (!(E.isTouch || E.entrada === 'pad')) return; const c = E.camera, P = E.player; c.getWorldDirection(dir); a.copy(p).sub(c.position).normalize(); const k = a.dot(dir); if (k < cone || k > .99995) return;
    const y = Math.atan2(-a.x, -a.z) - P.yaw, f = Math.min(1, dt * 5); P.yaw += Math.atan2(Math.sin(y), Math.cos(y)) * f; P.pitch += (Math.asin(Math.max(-1, Math.min(1, a.y))) - P.pitch) * f;
  }
  // de onde o projétil sai: a boca do modelo que está na tela (a arma do boneco em 3ª pessoa, a máquina na mão em 1ª)
  function boca(arma, v) { if (E.third && E.third()) { if (E.bocaAvatar && E.bocaAvatar(v)) return v; const P = E.player, s = Math.sin(P.yaw), k = Math.cos(P.yaw); return v.set(P.pos.x + k * .3 - s * .5, 1.1 + P.pitch * .4, P.pos.z - s * .3 - k * .5); } arma.tick(0, true); return arma.boca(v); }
  return { aponta, solta, voa, ima, boca };
}

/* ---------- o som do disparo (máquina de goiabas): estalo seco, corpo grave e a polpa saindo ---------- */
let vez = 0;
export function somTiro(E, k = 1) {
  const f = .94 + Math.random() * .12; vez++;
  E.noiseHit(.035, .17 * k, 5200, null, 'highpass'); E.noiseHit(.11, .24 * k, 950 * f); E.tone(210 * f, .13, .2 * k, 'sine', null, 0, 0, 48); E.tone(620 * f, .07, .05 * k, 'square', null, 0, 0, 130); E.noiseHit(.09, .07 * k, 2300, null, 'bandpass');
  if (vez % 2) E.tone(1750 * f, .03, .018 * k, 'square', null, .055, 0, 900);   // o mecanismo recarregando
}
// o Blaster: carga curta, estrondo e o jato (o SUPER dura mais e desce mais)
export function somBlaster(E, sup, corrupto) {
  const d = sup ? 1.55 : .5; E.noiseHit(.05, .5, 4200, null, 'highpass'); E.noiseHit(d * .7, sup ? .6 : .48, 210); E.tone(130, d * .8, sup ? .34 : .28, 'sine', null, 0, 0, 30); E.tone(92, d, .13, 'sawtooth', null, .02, 7, sup ? 41 : 55);
  E.noiseHit(d, sup ? .3 : .24, corrupto ? 2900 : 1250, null, 'bandpass'); E.tone(corrupto ? 1300 : 880, d * .55, .07, 'square', null, 0, 0, corrupto ? 240 : 170); if (sup) { E.tone(62, 1.5, .2, 'square', null, .04, 0, 38); for (let i = 0; i < 4; i++) E.later(.18 + i * .3, () => E.noiseHit(.22, .26, 330)); }
}
