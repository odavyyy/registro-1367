// Piloto rápido (v1.11.0): em vez de esperar o relógio, avança o jogo com G.step dentro da página.
//   andaPor(j, [[x, z]...], { correr }) → { ok, k, p, t }: anda com colisão de verdade por uma lista de pontos
export const andaPor = (j, pts, o = {}) => j.jogo(async ({ pts, o }) => {
  const R = G.E.render.renderer, desenha = R.render; R.render = () => {};
  const P = G.player, tecla = (c, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c }));
  let k = 0, t = 0, ult = [0, 0], parado = 0; const id = G.L.id; tecla('KeyW', 1); if (o.correr) tecla('ShiftLeft', 1);
  while (k < pts.length && t < (o.max || 400) && G.L.id === id) {
    const [x, z] = pts[k], dx = x - P.pos.x, dz = z - P.pos.z, d = Math.hypot(dx, dz); if (d < (o.perto || .7)) { k++; continue; }
    if (G.state.noteOpen || G.state.dlg) { tecla('KeyE', 1); tecla('KeyE', 0); await new Promise(r => setTimeout(r, 5)); }
    P.yaw = Math.atan2(-dx, -dz); G.step(1, 1 / 30); t += 1 / 30; if ((t * 30 | 0) % 60 === 0) await new Promise(r => setTimeout(r, 0));
    if (Math.hypot(P.pos.x - ult[0], P.pos.z - ult[1]) < .003) { if (++parado > 90) break; } else parado = 0; ult = [P.pos.x, P.pos.z];
  }
  tecla('KeyW', 0); tecla('ShiftLeft', 0); R.render = desenha; return { ok: k >= pts.length, k, de: pts.length, p: [+P.pos.x.toFixed(1), +P.pos.z.toFixed(1)], t: Math.round(t), id: G.L.id };
}, { pts, o });
export const passa = (j, seg, dt = 1 / 30) => j.jogo(async ({ seg, dt }) => { const R = G.E.render.renderer, desenha = R.render; R.render = () => {}; for (let t = 0; t < seg; t += dt) { G.step(1, dt); if ((t / dt | 0) % 30 === 0) await new Promise(r => setTimeout(r, 0)); } R.render = desenha; }, { seg, dt });
