// Um livro de capa dura em 3D (v1.19.0): fechado, abrindo e aberto. abre(k): 0 fechado, 1 aberto. A lombada fica no meio quando aberto.
export function modeloLivro(E, [couro, fita]) {
  const { THREE, lam } = E, g = new THREE.Group(), mc = lam({ color: couro }), mo = lam({ color: fita, emissive: fita, emissiveIntensity: .22 }), mp = lam({ map: E.canvasTex(32, 40, c => { c.fillStyle = '#ead8a6'; c.fillRect(0, 0, 32, 40); c.fillStyle = '#8a6a3a'; for (let y = 5; y < 36; y += 3) c.fillRect(4, y, 14 + (y * 7) % 11, 1); }) }), corte = lam({ color: 0xd8c08a }), W = .34, H = .46;
  const bx = (w, h, d, m, x, y, z, p) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); p.add(o); return o; };
  const lado = s => { const p = new THREE.Group(); g.add(p); bx(W, .018, H, mc, s * W / 2, 0, 0, p); bx(W - .03, .034, H - .04, [corte, corte, mp, corte, corte, corte], s * (W / 2 - .008), .026, 0, p); for (const z of [-1, 1]) bx(.06, .021, .06, mo, s * (W - .035), -.001, z * (H / 2 - .035), p); bx(.13, .021, .13, mo, s * W / 2, -.001, 0, p); return p; };
  const dir = lado(1), esq = lado(-1), lomb = bx(.03, .02, H, mc, 0, 0, 0, g);
  const abre = k => { const e = k * k * (3 - 2 * k); esq.rotation.z = -Math.PI * (1 - e); esq.position.y = .1 * (1 - e); g.children.forEach(o => { if (o !== lomb) o.position.x = -W / 2 * (1 - e); }); lomb.position.set(-W / 2 * (1 - e), .05 * (1 - e), 0); lomb.rotation.z = Math.PI / 2 * (1 - e); lomb.scale.x = 1 + 3 * (1 - e); }; abre(0);
  return { g, abre };
}
