// A batalha no mar de 1491 e a ilha a pé (v1.11.0).   node naval.mjs
import { abre } from './apoio.mjs'; import { passa, andaPor } from './rapido.mjs';
let falhas = 0; const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
const j = await abre({ q: 'cap=navio&debug', tela: { width: 960, height: 540 }, meta: { tut: { navio: 1, basico: 1 } } });
const N = f => j.jogo(f), leme = () => N(() => { const C = G.L.debug.C; C.talked.tonho = true; C.choiceDone = true; C.H = C.T; if (!C.helm) G.L.interactables.map(o => o.userData.it).find(i => /leme/.test(i.label() || '')).act(); });
// um jogador: mira no mais fácil, atira quando dá e (se desvia) vira o leme quando vem tiro
const joga = (seg, desvia, atira) => j.jogo(async ({ seg, desvia, atira }) => {
  const R = G.E.render.renderer, d0 = R.render; R.render = () => {}; const n = G.L.debug.NB, C = G.L.debug.C, tecla = (c, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c })); let t = 0, virando = false; const l0 = n.leva, c0 = n.casco; let min = n.casco;
  while (t < seg && n.ativa) { const e = n.vivos()[0]; if (e && atira) { G.player.yaw = -Math.atan2(Math.sin(e.B - C.H), Math.cos(e.B - C.H)); if (n.mira && n.recarga <= 0) n.fogo(); } const q = desvia && !!n.ameaca && n.ameaca.virou < n.ameaca.precisa; if (q !== virando) { tecla('KeyD', q); virando = q; } G.step(1, 1 / 30); t += 1 / 30; min = Math.min(min, n.casco); if ((t * 30 | 0) % 20 === 0) await new Promise(r => setTimeout(r, 0)); }
  tecla('KeyD', false); R.render = d0; return { t: Math.round(t), ativa: n.ativa, leva: n.leva, casco: n.casco, min, tiros: n.tiros, acertos: n.acertos };
}, { seg, desvia, atira });
try {
  await j.comeca(); await passa(j, 1.5); await leme(); await N(() => { G.L.debug.C.D = 395; }); await passa(j, .5); diz(!(await N(() => G.L.debug.NB.ativa)), 'primeiro você só conduz o leme');
  await passa(j, 3); diz(await N(() => G.L.debug.NB.ativa), 'a batalha começa durante a navegação'); diz(await N(() => G.E.MUS.name) === 'proc:naval', 'música da batalha');
  const D0 = await N(() => G.L.debug.C.D); await passa(j, 2); diz(await N(() => G.L.debug.C.D) === D0, 'a viagem espera a batalha'); await N(() => G.L.interactables.map(o => o.userData.it).find(i => /fogo/.test(i.act.toString())).act()); diz(await N(() => G.L.debug.C.helm && G.L.debug.NB.tiros === 1), '[E] no leme atira, não larga o leme');
  let r = await joga(60, false, false); diz(r.min <= 1 && r.casco >= 1 && r.ativa && r.leva === 0, 'parado, sem virar, o casco acaba e a leva recomeça ' + JSON.stringify(r));
  r = await joga(200, true, true); diz(!r.ativa, 'mirando e desviando, vence as três levas ' + JSON.stringify(r)); diz(r.casco >= 4, 'virar o leme desvia dos tiros (casco no fim ' + r.casco + ')'); diz(await N(() => G.state.flags.naval === 1), 'a vitória fica salva na campanha');
  diz(await N(() => !document.body.classList.contains('naval') && document.querySelector('#naval').classList.contains('hidden')), 'o painel da batalha sai da tela'); diz(await N(() => ['navio:naval0', 'navio:naval1', 'navio:naval2'].every(k => G.E.META.coins[k])), 'três moedas de prêmio');
  await leme(); await passa(j, 3); diz(await N(() => G.L.debug.C.D) < D0 - 5, 'a navegação fica livre de novo'); diz(await N(() => G.E.MUS.name) === 'proc:navio', 'a música do mar volta');
  await N(() => { G.L.debug.C.D = 42; }); for (let k = 0; k < 40 && !(await N(() => !!G.L.debug.praia())); k++) await passa(j, 1); diz(await N(() => !!G.L.debug.praia()), 'depois da chegada, você desce na ilha'); await j.page.waitForTimeout(300); await j.foto('naval-ilha');
  const pts = await N(() => { const l = G.L.group.children, P = G.player.pos; return [[P.x + 6, P.z - 5], [P.x + 13, P.z - 3], [P.x - 8, P.z - 6], [P.x, P.z]]; }); const a = await andaPor(j, pts, { correr: true, perto: 1.2, max: 60 }); diz(a.ok, 'anda pela praia ' + JSON.stringify(a));
  diz(await N(() => G.L.interactables.filter(o => /Passarex/.test(o.userData.it.label() || '')).length) === 9, 'dá para falar com o bando'); await N(() => { G.player.yaw = Math.PI; }); await j.page.waitForTimeout(300); await j.foto('naval-ilha-navio');
  await N(() => { G.L.interactables.map(o => o.userData.it).find(i => /Bote/.test(i.label() || '')).act(); }); await j.espera(() => G.state.choosing, 5000); await j.page.keyboard.press('Digit1'); await j.page.waitForTimeout(800); diz(!(await N(() => !!G.L.debug.praia())), 'o bote leva de volta ao navio');
  for (let k = 0; k < 60 && await N(() => G.L.id === 'navio'); k++) { if (await N(() => G.state.noteOpen)) await j.page.keyboard.press('KeyE'); await passa(j, 1); await j.page.waitForTimeout(30); } diz(await N(() => G.L.id) === 'salabranca', 'e a fita segue para a sala branca');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 3).join(' | '));
} catch (e) { diz(false, e.message.split('\n')[0]); }
await j.fecha(); process.exit(falhas ? 1 : 0);
