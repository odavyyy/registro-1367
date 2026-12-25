// Backrooms: os três presets. Anda da entrada até a saída, confere o Passarex, o silêncio e a ausência de pegadas.
import { abre, servidor } from './apoio.mjs'; import { andaPor } from './rapido.mjs'; import { chromium } from 'playwright-core';
const srv = await servidor(); let falhas = 0;
const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
const LISTA = process.argv[2] ? [+process.argv[2]] : [0, 1, 2, 3];   // node backrooms.mjs 1: só um
for (const bk of LISTA) {
  const j = await abre({ q: `cap=amarelas&debug&bk=${bk}`, srv, tela: { width: 960, height: 540 } });
  try {
    await j.comeca(); await j.page.waitForTimeout(1500);
    const a = await j.jogo(() => ({ sol: G.L.debug.solucao.length, mus: (G.E.MUS.name && G.E.MUS.name.name) || null, altura: G.L.debug.chaser.children.length }));
    diz(a.sol > 5, `preset ${bk}: caminho até a saída com ${a.sol} salas`); diz(!a.mus, `preset ${bk}: sem trilha (${a.mus})`);
    {   // v1.11.0: plantas diferentes, tudo alcançável, nenhuma marca e nenhuma dica com caminho
      const m = await j.jogo(() => { const D = G.L.debug, { dist } = D.bfs(D.PRE.inicio), h = G.L.hint(); return { id: D.PRE.id, salas: D.todas.length, presas: D.todas.filter(([a, b]) => dist[a][b] < 0).length, penas: D.picks.length, medidas: [D.NX, D.NZ, D.CS].join('x'), h, mudo: !!D.PRE.mudo }; });
      diz(m.presas === 0, `preset ${bk} (${m.id}, ${m.medidas}): as ${m.salas} salas são alcançáveis`); diz(m.penas === 3, `preset ${bk}: três penas`); diz(m.h.path && m.h.path.length > 1, `preset ${bk}: o passarinho da dica tem caminho (${m.h.path && m.h.path.length} pontos)`);
      { const b = await j.jogo(async () => { const D = G.L.debug; G.E.dica(); const g = G.E.guiaAtual && G.E.guiaAtual(); return g ? { pts: g.pts.length, vis: g.sp.visible } : null; }); diz(b && b.pts > 1, `preset ${bk}: apertar dica solta o passarinho ${JSON.stringify(b)}`); }
      const b = await j.jogo(() => { const D = G.L.debug, r = []; for (const [a, b] of D.todas) if (G.E.blocked(D.cx(a), D.cz(b))) r.push([a, b]); return r; }); diz(!b.length, `preset ${bk}: nada no meio das salas ${JSON.stringify(b)}`);
    }
    await j.foto(`bk${bk}-inicio`);
    for (const t of ['longe', 'segue', 'espia', 'atravessa']) {
      const ok = await j.jogo(async t => { const D = G.L.debug, p = G.player.pos, v0 = [p.x, p.z]; for (let k = 0; k < 160; k++) { const [i, z] = D.todas[(k * 7) % D.todas.length]; p.x = D.cx(i); p.z = D.cz(z); G.player.yaw = (k % 4) * Math.PI / 2; D.V.some(false); if (D.V.surge(t)) return true; } p.x = v0[0]; p.z = v0[1]; return false; }, t);
      diz(ok, `preset ${bk}: ele consegue aparecer no modo "${t}"`);
      if (t === 'longe') { await j.jogo(() => { const p = G.player.pos, V = G.L.debug.V; G.player.yaw = Math.atan2(-(V.alvo[0] - p.x), -(V.alvo[1] - p.z)); }); await j.page.waitForTimeout(350); await j.foto(`bk${bk}-longe`); }
    }
    await j.page.reload(); await j.page.waitForFunction(() => window.G && G.L); await j.comeca(); await j.page.waitForTimeout(800); await j.jogo(() => { G.L.debug.V.espera = 999; });   // partida limpa pra andar
    // caminho inteiro andando: sala por sala
    const anda = await andaPor(j, await j.jogo(() => G.L.debug.solucao.slice(1).map(([a, b]) => [G.L.debug.cx(a), G.L.debug.cz(b)])), { correr: true }), chegou = anda.ok;
    { const w = await j.jogo(() => ({ p: [G.player.pos.x, G.player.pos.z].map(v => +v.toFixed(1)), dead: G.state.dead, nota: G.state.noteOpen, dlg: !!G.state.dlg, mortes: G.L.debug.CH.deaths, id: G.L.id })); diz(chegou, `preset ${bk}: andou até a última sala ${JSON.stringify(w)}`); }
    const f = await j.jogo(() => G.L.debug.CH.phase); diz(f !== 'idle', `preset ${bk}: a perseguição começou (${f})`);
    await j.page.waitForTimeout(400); await j.foto(`bk${bk}-fim`);
    diz(!j.erros.length, `preset ${bk}: sem erros ${[...new Set(j.erros)].slice(0, 3).join(' | ')}`);
  } catch (e) { diz(false, `preset ${bk}: ${e.message.split('\n')[0]}`); }
  await j.fecha();
}
srv.fecha(); process.exit(falhas ? 1 : 0);
