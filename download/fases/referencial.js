// REFERENCIAL · monta um pedaço de mundo escrito em coordenadas próprias dentro de outra fase, girado 90° e deslocado (v1.13).
// A avenida de Naviraí foi escrita andando rumo a -z; no mapa do centro ela chega na praça pelo leste, andando rumo a -x.
// Local (x, z) vira mundo (z + DX, -x). O que é desenho vai num grupo girado; o que é regra (colisão, gatilho, moeda, dica) é convertido aqui.
export function referencial(E, L, DX) {
  const { THREE } = E, g = new THREE.Group(); g.position.x = DX; g.rotation.y = Math.PI / 2; L.group.add(g);
  const mundo = (x, z) => [z + DX, -x], mundoV = v => new THREE.Vector3(v.z + DX, v.y, -v.x), local = (p, o = new THREE.Vector3()) => o.set(-p.z, p.y, p.x - DX);
  const E2 = Object.create(E), L2 = Object.create(L), luzes = [], pos = new THREE.Vector3(), v = new THREE.Vector3(), gv = v2 => v.set(v2.z + DX, v2.y, -v2.x);
  const gira = b => { if (!b.userData.ref) b.userData.ref = c => [-c.z, c.x - DX]; return b; };   // figurinha virada para a câmera: ela olha pela conta do grupo girado
  E2.player = { get pos() { return local(E.player.pos, pos); }, get yaw() { return E.player.yaw - Math.PI / 2; } };
  E2.add = o => { if (o.isPointLight) { luzes.push(o); return o; } g.add(o); return o; };   // luz de ponto vira ficha: quem acende é o revezamento (criaLuzes)
  E2.solid = (x0, x1, z0, z1) => E.solid(z0 + DX, z1 + DX, -x1, -x0);
  E2.circle = (x, z, r) => E.circle(...mundo(x, z), r);
  E2.box = (w, h, d, mat, x, y, z, o = {}) => { const m = E.box(w, h, d, mat, x, y, z, { ...o, solid: false, parent: o.parent || g }); if (o.solid) E2.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2); return m; };
  E2.hitbox = (w, h, d, x, y, z, pai) => E.hitbox(w, h, d, x, y, z, pai || g);
  E2.trigger = (test, fn, once) => E.trigger(p => test(local(p, pos)), fn, once);
  E2.looking = (p, d) => E.looking(gv(p), d);
  E2.pan = p => E.pan(gv(p));
  E2.sticker = (...a) => gira(E.sticker(...a));
  E2.club = (...a) => gira(E.club(...a));
  E2.cartazCapinha = (id, x, z, r = 0) => E.cartazCapinha(id, ...mundo(x, z), r + Math.PI / 2);
  E2.moedas = (l, id) => E.moedas(l.map(([x, y, z]) => { const [a, b] = mundo(x, z); return [a, y, b]; }), id);
  return { E2, L2, g, luzes, mundo, mundoV, local };
}

// Revezamento de luzes: um número FIXO de luzes de verdade anda atrás de quem joga e acende os postes mais próximos.
// Número fixo = o three.js nunca recompila os materiais no meio da rua. fichas: [{ l: PointLight fora da cena, p: posição no mundo }]
export function criaLuzes(E, L, n) {
  const { THREE } = E, fichas = [], reais = []; let espera = 0;
  for (let i = 0; i < n; i++) { const r = E.add(new THREE.PointLight(0xffffff, 0, 12, 1.6)); r.position.y = -50; reais.push({ r, f: null }); }
  const R = {
    poe: (l, p) => fichas.push({ l, p, on: false, d: 0 }),
    tick(dt, p) {
      if ((espera -= dt) <= 0) {
        espera = .25; for (const f of fichas) { const q = f.p(); f.d = f.l.intensity > 0 ? Math.hypot(q.x - p.x, q.z - p.z) - (f.l.distance || 12) * .3 : 1e9; }
        const quer = fichas.filter(f => f.d < 1e8).sort((a, b) => a.d - b.d).slice(0, n), S = new Set(quer);
        for (const o of reais) if (o.f && !S.has(o.f)) { o.f.on = false; o.f = null; }
        for (const f of quer) if (!f.on) { const o = reais.find(o => !o.f); if (o) { o.f = f; f.on = true; } }
      }
      for (const { r, f } of reais) if (f) { r.position.copy(f.p()); r.color.copy(f.l.color); r.intensity = f.l.intensity; r.distance = f.l.distance; r.decay = f.l.decay; } else r.intensity = 0;
    },
  };
  return R;
}
