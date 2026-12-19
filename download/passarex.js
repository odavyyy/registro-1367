// O Passarex "de verdade" em pé no mundo: o mesmo modelo na Árvore, nos Backrooms e nos finais (v1.0).
// Um lugar só: mudou aqui, mudou em todas as fases.
export function modeloPassarex(E, alt, o = {}) {
  const { THREE } = E, g = E.sticker(alt, { eyes: true, s: .14 }); E.add(g);
  if (o.luz !== false) { const lz = new THREE.PointLight(0xffe0a0, 2.2, 4, 1.6); lz.position.set(0, alt * .8, .3); g.add(lz); }
  // os olhos acesos atravessam o escuro: dá pra ver de longe que ele está ali
  const pc = E.passarexCanvas(.14, {}), PE = window.PX_EYE, larg = alt * pc.pw / pc.ph, base = alt / 2 - alt * (pc.ph - pc.oy) / pc.ph;
  const halo = E.canvasTex(16, 16, c => { const rg = c.createRadialGradient(8, 8, 0, 8, 8, 8); rg.addColorStop(0, '#fff'); rg.addColorStop(.3, '#ffe6a0'); rg.addColorStop(1, 'rgba(255,180,60,0)'); c.fillStyle = rg; c.fillRect(0, 0, 16, 16); });
  const hm = new THREE.MeshBasicMaterial({ map: halo, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending });
  for (const sx of [PE.lx, PE.rx]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(.22, .22), hm); e.position.set((pc.ox + sx * pc.s - pc.pw / 2) / pc.pw * larg, base + (pc.ph / 2 - (pc.oy + PE.y * pc.s)) / pc.ph * alt, .03); g.add(e); }
  g.children.forEach(c => { c.userData.x0 = c.position.x; });
  g.userData.treme = k => { const d = (Math.random() - .5) * k; g.children.forEach(c => { c.position.x = c.userData.x0 + d; }); };   // treme inteiro, sem os olhos saírem do rosto
  return g;
}
