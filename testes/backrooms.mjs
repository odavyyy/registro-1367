// Backrooms: os três presets. Anda da entrada até a saída, confere o Passarex, o silêncio e a ausência de pegadas.
import { abre, servidor } from './apoio.mjs'; import { andaAte } from './piloto.mjs'; import { chromium } from 'playwright-core';
const srv = await servidor(); let falhas = 0;
const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
await Promise.all([0, 1, 2].map(async bk => {
  const j = await abre({ q: `cap=amarelas&debug&bk=${bk}`, srv, tela: { width: 960, height: 540 } });
  try {
    await j.comeca(); await j.page.waitForTimeout(1500);
    const a = await j.jogo(() => ({ sol: G.L.debug.solucao.length, mus: (G.E.MUS.name && G.E.MUS.name.name) || null, altura: G.L.debug.chaser.children.length }));
    diz(a.sol > 5, `preset ${bk}: caminho até a saída com ${a.sol} salas`); diz(!a.mus, `preset ${bk}: sem trilha (${a.mus})`);
    await j.foto(`bk${bk}-inicio`);
    for (const t of ['longe', 'segue', 'espia', 'atravessa']) {
      const ok = await j.jogo(async t => { const D = G.L.debug, p = G.player.pos, v0 = [p.x, p.z]; for (let k = 0; k < 60; k++) { const i = k % D.N, z = (k * 7) % D.N; p.x = D.cx(i); p.z = D.cz(z); G.player.yaw = (k % 4) * Math.PI / 2; D.V.some(false); if (D.V.surge(t)) return true; } p.x = v0[0]; p.z = v0[1]; return false; }, t);
      diz(ok, `preset ${bk}: ele consegue aparecer no modo "${t}"`);
      if (t === 'longe') { await j.jogo(() => { const p = G.player.pos, V = G.L.debug.V; G.player.yaw = Math.atan2(-(V.alvo[0] - p.x), -(V.alvo[1] - p.z)); }); await j.page.waitForTimeout(350); await j.foto(`bk${bk}-longe`); }
    }
    await j.page.reload(); await j.page.waitForFunction(() => window.G && G.L); await j.comeca(); await j.page.waitForTimeout(800); await j.jogo(() => { G.L.debug.V.espera = 999; });   // partida limpa pra andar
    // caminho inteiro andando: sala por sala
    const n = await j.jogo(() => G.L.debug.solucao.length); let chegou = true;
    for (let k = 1; k < n && chegou; k++) { if (await j.jogo(() => G.state.noteOpen)) await j.page.keyboard.press('KeyE'); chegou = await andaAte(j, await j.jogo(k => { const D = G.L.debug, [a, b] = D.solucao[k]; return { x: D.cx(a), z: D.cz(b) }; }, k), { correr: true, max: 20000 }); }
    { const w = await j.jogo(() => ({ p: [G.player.pos.x, G.player.pos.z].map(v => +v.toFixed(1)), dead: G.state.dead, nota: G.state.noteOpen, dlg: !!G.state.dlg, mortes: G.L.debug.CH.deaths, id: G.L.id })); diz(chegou, `preset ${bk}: andou até a última sala ${JSON.stringify(w)}`); }
    const f = await j.jogo(() => G.L.debug.CH.phase); diz(f !== 'idle', `preset ${bk}: a perseguição começou (${f})`);
    await j.page.waitForTimeout(400); await j.foto(`bk${bk}-fim`);
    diz(!j.erros.length, `preset ${bk}: sem erros ${[...new Set(j.erros)].slice(0, 3).join(' | ')}`);
  } catch (e) { diz(false, `preset ${bk}: ${e.message.split('\n')[0]}`); }
  await j.fecha();
}));
srv.fecha(); process.exit(falhas ? 1 : 0);
