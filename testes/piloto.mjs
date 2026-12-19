// Piloto automático: anda de verdade (tecla W + câmera virada pro alvo, com colisão), seguindo a dica da fase ou uma lista de pontos.
export async function andaAte(j, alvo, { perto = 1, max = 40000, correr = false } = {}) {   // alvo: {x,z} ou função (no jogo) que devolve {x,z}|null (null = chegou)
  const t0 = Date.now(), fn = typeof alvo === 'function' ? `(${alvo})()` : '(' + JSON.stringify(alvo) + ')';
  await j.page.keyboard.down('KeyW'); if (correr) await j.page.keyboard.down('ShiftLeft');
  let ult = null, parado = 0, ok = false;
  while (Date.now() - t0 < max) {
    const r = await j.page.evaluate(({ fn, perto }) => { const a = (0, eval)(fn); const p = G.player.pos; if (!a) return { fim: true }; const dx = a.x - p.x, dz = a.z - p.z, d = Math.hypot(dx, dz); if (d < perto) return { fim: true }; G.player.yaw = Math.atan2(-dx, -dz); return { d, x: p.x, z: p.z, id: G.L.id, nota: G.state.noteOpen || G.state.dlg }; }, { fn, perto });
    if (r.fim) { ok = true; break; }
    if (r.nota) { await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(120); continue; }   // guarda a nota, como uma pessoa faria
    if (ult && Math.hypot(r.x - ult.x, r.z - ult.z) < .01) { if (++parado > 25) { await j.page.keyboard.down('KeyD'); await j.page.waitForTimeout(350); await j.page.keyboard.up('KeyD'); parado = 0; } } else parado = 0;
    ult = r; await j.page.waitForTimeout(60);
  }
  await j.page.keyboard.up('KeyW'); if (correr) await j.page.keyboard.up('ShiftLeft');
  return ok;
}
// mira num ponto do mundo e aperta E (a fase decide se há algo ali). Devolve a etiqueta que apareceu
export async function usa(j, [x, y, z], tecla = 'KeyE') {
  await j.jogo(([x, y, z]) => { const p = G.player.pos, ey = G.L.eye || 1.6, dx = x - p.x, dz = z - p.z; G.player.yaw = Math.atan2(-dx, -dz); G.player.pitch = Math.atan2(y - ey - (p.y || 0), Math.hypot(dx, dz)); }, [x, y, z]);
  await j.page.waitForTimeout(350); const t = await j.jogo(() => (document.getElementById('prompt') || document.getElementById('hint') || {}).textContent || ''); await j.page.keyboard.press(tecla); await j.page.waitForTimeout(200); return t;
}
// passa as falas com E e responde às escolhas com a lista dada, até a condição valer
export async function conversa(j, ate, { escolhas = [], max = 120000 } = {}) {
  const t0 = Date.now(), fn = `(${ate})()`, falas = []; let ult = '';
  while (Date.now() - t0 < max) {
    const r = await j.page.evaluate(fn => ({ fim: !!(0, eval)(fn), esc: !!G.state.choosing, dlg: !!G.state.dlg, nota: !!G.state.noteOpen, txt: (document.querySelector('#dlg') || {}).innerText || '' }), fn);
    if (r.txt !== ult && r.dlg) { ult = r.txt; falas.push(r.txt); }
    if (r.fim) return { ok: true, falas };
    if (r.esc) { await j.page.waitForTimeout(500); await j.page.keyboard.press('Digit' + ((escolhas.length ? escolhas.shift() : 0) + 1)); } else if (r.dlg || r.nota) await j.page.keyboard.press('KeyE');
    await j.page.waitForTimeout(130);
  }
  return { ok: false, falas };
}
