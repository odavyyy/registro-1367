// Resoluções e dificuldades: o menu, a pausa, o inventário e o jogo têm que caber.   node telas.mjs [pc|toque|dif]
import { abre, servidor } from './apoio.mjs'; import { chromium } from 'playwright-core';
const LUTA = {}; let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; }; const q = process.argv[2] || 'pc';
const srv = await servidor(), nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio'] });
// o que é clicável, está visível e ficou fora da tela (sem poder rolar até ele)
const fora = () => { const W = innerWidth, H = innerHeight, r = []; for (const b of document.querySelectorAll('button,[role=button],a.btn')) { const s = getComputedStyle(b), k = b.getBoundingClientRect(); if (!k.width || s.visibility === 'hidden' || +s.opacity === 0 || s.pointerEvents === 'none') continue;
  let rola = false, some = false; for (let p = b.parentElement; p; p = p.parentElement) { const c = getComputedStyle(p); if (/(auto|scroll)/.test(c.overflowY + c.overflowX)) rola = true; if (c.display === 'none' || c.visibility === 'hidden' || +c.opacity === 0) some = true; }
  if (!rola && !some && (k.left < -2 || k.top < -2 || k.right > W + 2 || k.bottom > H + 2)) r.push((b.id || b.textContent.trim()).slice(0, 24) + ' ' + [k.left, k.top, k.right, k.bottom].map(Math.round)); } return r; };
if (q !== 'dif') {
  const T = q === 'pc' ? [[1024, 600], [1280, 720], [1366, 768], [1920, 1080], [2560, 1080], [3840, 2160]] : [[568, 320], [667, 375], [844, 390], [932, 430], [390, 844], [1024, 768]];
  await Promise.all([0, 1].map(async g => { for (const [width, height] of T.filter((_, i) => i % 2 === g)) {
    const n = width + 'x' + height, j = await abre({ srv, nav, toque: q === 'toque', tela: { width, height }, save: { fase: 'centro', noticed: 0, clues: {}, penas: 0, flags: { centro: { st: 3, mata: 2 } } }, meta: { zerou: 1, tut: { basico: 1 }, tutor: { basico: 1 }, moedas: 40 } });
    await j.page.waitForTimeout(700); const f1 = await j.jogo(fora); diz(!f1.length, n + ' menu ' + f1.slice(0, 3).join(' | ')); await j.foto('tela-menu-' + n);
    await j.continua(); await j.page.waitForTimeout(1500); await j.jogo(() => G.E.cenaPular && G.E.cenaPular()); await j.page.waitForTimeout(900); const f2 = await j.jogo(fora); diz(!f2.length, n + ' jogo ' + f2.slice(0, 3).join(' | ')); await j.foto('tela-jogo-' + n);
    await j.page.keyboard.press('KeyI'); await j.page.waitForTimeout(500); const f3 = await j.jogo(fora); diz(!f3.length, n + ' mochila ' + f3.slice(0, 3).join(' | ')); await j.foto('tela-inv-' + n); await j.page.keyboard.press('Escape'); await j.page.waitForTimeout(300);
    if (!await j.jogo(() => G.state.paused)) await j.jogo(() => G.E.pausar()); await j.page.waitForTimeout(500); const f4 = await j.jogo(fora); diz(!f4.length, n + ' pausa ' + f4.slice(0, 3).join(' | ')); await j.foto('tela-pausa-' + n);
    if (j.erros.length) diz(false, n + ' ' + j.erros[0]); await j.fecha(); } }));
} else await Promise.all(['facil', 'normal', 'dificil', 'pesadelo'].map(async dif => {
  const j = await abre({ srv, nav, q: 'cap=centro&debug', opcoes: { dif }, meta: { zerou: 1, tut: { basico: 1, luta: 1 }, tutor: { basico: 1 } }, tela: { width: 960, height: 540 } }); await j.comeca(); await j.page.waitForTimeout(800);
  const d = await j.jogo(() => ({ dif: G.E.OPT.dif, d: G.E.DIF ? JSON.stringify(G.E.DIF()).slice(0, 160) : '' })); diz(d.dif === dif, dif + ' aceita ' + d.d);
  for (const f of ['amarelas', 'arvore', 'upperflags', 'escola']) { await j.jogo(f => { G.E.dlgFechar(); G.E.goTo(f); }, f); const ok = await j.espera(f => G.L.id === f && G.L.t > 2, 12000, f).then(() => 1, () => 0); diz(ok && !j.erros.length, `${dif} em ${f} ${j.erros[0] || ''}`); }
  await j.fecha();
  const k = await abre({ srv, nav, save: { fase: 'centro', noticed: 0, clues: {}, penas: 0, flags: { centro: { st: 2 } } }, opcoes: { dif }, meta: { zerou: 1, tut: { basico: 1, luta: 1 }, tutor: { basico: 1 } } }); await k.continua(); await k.page.waitForTimeout(1500); await k.jogo(() => { G.E.dlgFechar(); G.L.debug.lutar(); }); await k.espera(() => G.E.bossDebug, 8000);
  const l = await k.jogo(() => { const b = G.E.bossDebug.get(); return [b.P.hp, b.B.max, G.E.dif().vel]; }), quer = { facil: [12, .6], normal: [6, 1], dificil: [4, 1.3], pesadelo: [3, 1.5] }[dif]; LUTA[dif] = l; diz(l[0] === quer[0], `${dif}: luta com ${l[0]} corações, chefe com ${l[1]} de vida, velocidade ${l[2]}`); await k.fecha(); }));
if (q === 'dif') diz(LUTA.facil[1] < LUTA.normal[1] && LUTA.normal[1] < LUTA.dificil[1] && LUTA.dificil[1] < LUTA.pesadelo[1], 'a vida do chefe cresce com a dificuldade');
await nav.close(); srv.fecha(); process.exit(ruim ? 1 : 0);
