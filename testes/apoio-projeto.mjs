// Apoio ao projeto: os três cartazes se leem, o aviso aparece uma vez e some, e os créditos têm o link.   node apoio-projeto.mjs
import { abre, servidor } from './apoio.mjs'; import { chromium } from 'playwright-core';
let ruim = 0; const ok = (n, v, x = '') => { if (!v) ruim++; console.log(v ? 'ok   ' : 'FALHA', n, x); };
const save = fase => ({ fase, noticed: 0, clues: {}, penas: 0, flags: { centro: { st: 1, found: { praca: 1, pobreza: 1, if: 1 }, plano: 1 } } }), meta = { zerou: 1, tut: { basico: 1, centro: 1, toque: 1 }, tutor: { basico: 1 } };
await Promise.all([['centro', -2.2, 43, Math.PI / 2], ['escola', 8.9, -.3, 0], ['pizzaria', -3.2, .4, Math.PI / 2]].map(async ([f, x, z, yaw], i) => { const toque = i === 2, j = await abre({ save: save(f), meta, toque, tela: toque ? { width: 800, height: 380 } : undefined, opcoes: { vol: 0 } }); await j.continua(); await j.page.waitForTimeout(6500);
  await j.jogo(([x, z, yaw]) => { const P = G.player; P.pos.x = x; P.pos.z = z; P.yaw = yaw; P.pitch = -.08; }, [x, z, yaw]); await j.page.waitForTimeout(700);
  ok(f + ': dá pra parar na frente', await j.jogo(([x, z]) => G.L.walkable ? G.L.walkable(x, z) : true, [x, z])); await j.foto('apoio-' + f);
  const p = await j.jogo(() => document.getElementById('prompt').textContent); ok(f + ': mira no cartaz', p.includes('Ler o cartaz') || toque, p); await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(500);
  ok(f + ': papel com link e QR', await j.jogo(() => { const a = document.querySelector('#noteBody a.apoioLink'), q = document.querySelector('#noteBody img'); return !!a && a.href === 'https://tipa.ai/oDavyy' && q.naturalWidth > 0; })); await j.foto('apoio-papel-' + f);
  if (toque) { const a = await j.jogo(() => { const a = document.querySelector('#noteBody a'); document.addEventListener('click', e => { if (e.target === a) { e.preventDefault(); window.__clicou = 1; } }, true); const r = a.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }); await j.page.touchscreen.tap(...a); await j.page.waitForTimeout(300); ok('celular: tocar no link abre e não fecha o papel', await j.jogo(() => window.__clicou === 1 && G.state.noteOpen)); }
  await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(300); ok(f + ': fecha', await j.jogo(() => !G.state.noteOpen));
  if (toque) await j.page.evaluate(() => { document.getElementById('toast').classList.remove('on'); });
  const ligado = () => j.jogo(() => document.getElementById('apoioAviso').classList.contains('on'));
  ok(f + ': aviso não aparece no começo', !await ligado()); await j.jogo(() => G.E.apoio.quase()); let viu = false; for (let k = 0; k < 80 && !viu; k++) { await j.page.waitForTimeout(150); viu = await ligado(); } ok(f + ': aviso aparece', viu); await j.page.waitForTimeout(900); await j.foto('apoio-aviso-' + f);
  await j.page.waitForTimeout(6800); ok(f + ': aviso some', !await ligado()); ok(f + ': sem erros', !j.erros.length, j.erros.join(' | ')); await j.fecha(); }));
const nomes = [{ nome: 'Fulano <img src=x>', msg: 'fiu fiu' }];
const m = await abre({ meta });
for (const com of [false, true]) { if (com) { await m.page.route('**/colaboradores.json', r => r.fulfill({ json: { nomes } })); await m.page.reload(); await m.espera(() => window.G && G.L); }
  await m.page.waitForTimeout(800); await m.jogo(() => { document.getElementById('start').classList.add('hidden'); document.getElementById('menu').classList.remove('hidden'); }); await m.page.waitForTimeout(200); await m.jogo(() => G.E.menuAba('creditos')); await m.page.waitForTimeout(300);
  const t = await m.jogo(() => document.getElementById('colabs').textContent); ok('créditos do menu ' + (com ? 'com nomes (texto puro)' : 'sem nomes'), com ? t.includes('Fulano <img src=x>') && t.includes('fiu fiu') : t.includes('primeiro nome'), t);
  await m.jogo(() => document.querySelector('.apoioCred').scrollIntoView({ block: 'center' })); await m.page.waitForTimeout(500); await m.foto('apoio-creditos' + (com ? '-nomes' : '')); }
const c = await m.jogo(async () => { const x = await import('./creditos.js'); const r = x.abrirCreditos(G.E, {}); const tem = document.querySelector('#rolagem .fita').textContent.includes('Fulano'); r.acaba(); return [tem, !!document.querySelector('#rolagem .final a.apoioLink')]; }); ok('créditos do fim', c[0] && c[1], c.join()); await m.page.waitForTimeout(1300); await m.foto('apoio-fim');
ok('menu sem erros', !m.erros.length, m.erros.join()); await m.fecha();
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
