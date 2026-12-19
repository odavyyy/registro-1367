// Piloto automático: anda de verdade (tecla W + câmera virada pro alvo, com colisão), seguindo a dica da fase ou uma lista de pontos.
export async function andaAte(j, alvo, { perto = 1, max = 40000, correr = false } = {}) {   // alvo: {x,z} ou função (no jogo) que devolve {x,z}|null (null = chegou)
  const t0 = Date.now(), fn = typeof alvo === 'function' ? `(${alvo})()` : '(' + JSON.stringify(alvo) + ')';
  await j.page.keyboard.down('KeyW'); if (correr) await j.page.keyboard.down('ShiftLeft');
  let ult = null, parado = 0, ok = false;
  while (Date.now() - t0 < max) {
    const r = await j.page.evaluate(({ fn, perto }) => { const a = (0, eval)(fn); const p = G.player.pos; if (!a) return { fim: true }; const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d < perto) return { fim: true }; G.player.yaw = Math.atan2(-dx, -dz); return { d, x: p.x, z: p.z, id: G.L.id, nota: G.state.noteOpen }; }, { fn, perto });
    if (r.fim) { ok = true; break; }
    if (r.nota) { await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(120); continue; }   // guarda a nota, como uma pessoa faria
    if (ult && Math.hypot(r.x - ult.x, r.z - ult.z) < .01) { if (++parado > 25) { await j.page.keyboard.down('KeyD'); await j.page.waitForTimeout(350); await j.page.keyboard.up('KeyD'); parado = 0; } } else parado = 0;
    ult = r; await j.page.waitForTimeout(60);
  }
  await j.page.keyboard.up('KeyW'); if (correr) await j.page.keyboard.up('ShiftLeft');
  return ok;
}
