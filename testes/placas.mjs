// Texto desenhado em placas, cartazes e painéis (canvas) que passa da borda. Compara português e inglês e acusa só o que o inglês piorou.   node placas.mjs [capítulos...]
import { abre, servidor, ANGLE } from './apoio.mjs'; import { chromium } from 'playwright-core';
const caps = process.argv.slice(2).length ? process.argv.slice(2) : ['casa', 'colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida', 'centro', 'floresta', 'matagale', 'arvore', 'luta', 'apoc', 'portoes', 'volta', 'ilha', 'piado', 'conexao'];
// lugares que não são capítulo: entram pelo goTo
const outros = ['clubex', 'vilarejo', 'pizzaria', 'escola', 'masmorra', 'arquivo'];
const srv = await servidor(), nav = await chromium.launch({ channel: 'chrome', headless: true, args: [ANGLE, '--ignore-gpu-blocklist', '--mute-audio'] });
const espia = () => { window.__fora = []; const P = CanvasRenderingContext2D.prototype, mede = P.measureText, orig = P.fillText;
  P.fillText = function (t, x, y, max) { if (typeof t === 'string' && t.trim() && max === undefined && this.canvas.width < 1100) { const w = mede.call(this, t).width, a = this.textAlign, m = this.getTransform(), e = a === 'center' ? x - w / 2 : a === 'right' || a === 'end' ? x - w : x, X = p => m.a * p + m.c * y + m.e; const l = Math.min(X(e), X(e + w)), r = Math.max(X(e), X(e + w)), W = this.canvas.width, s = Math.round(Math.max(-l, r - W)); if (s > 1) window.__fora.push([t, s, W + 'x' + this.canvas.height, this.font]); } return orig.apply(this, arguments); }; };
const res = {}; const fila = [...caps, ...outros].flatMap(c => ['pt-BR', 'en-US'].map(l => [c, l]));
await Promise.all([0, 1, 2, 3].map(async () => { while (fila.length) { const [c, l] = fila.shift(), sai = outros.includes(c); let j; try {
  j = await abre({ srv, nav, locale: l, antes: espia, q: `cap=${sai ? 'casa' : c}&debug`, meta: { zerou: true, tut: { basico: 1, navio: 1 }, tutor: { basico: 1 } } }); await j.comeca();
  if (sai) { await j.jogo(c => { G.E.goTo(c); }, c); await j.espera(c => G.L.id === c && G.L.t > 1, 25000, c); } await j.page.waitForTimeout(5000); (res[c] ??= {})[l] = await j.jogo(() => window.__fora);
} catch (e) { console.log('não abriu', c, l, e.message.split('\n')[0]); } if (j) await j.fecha(); } }));
await nav.close(); srv.fecha(); let n = 0;
for (const c in res) { const pt = res[c]['pt-BR'], en = res[c]['en-US']; if (!pt || !en) continue; const pior = {}; for (const [, s, w] of pt) pior[w] = Math.max(pior[w] || 0, s); const vis = new Set(); for (const [t, s, w, f] of en) if (s > (pior[w] || 0) + 2 && !vis.has(t + w)) { vis.add(t + w); n++; console.log('CORTA', c, JSON.stringify(t), s + 'px', w, f); } }
console.log(n ? n + ' textos cortados' : 'nenhuma placa cortada', '·', Object.keys(res).length, 'lugares'); process.exit(n ? 1 : 0);
