// Apoio dos testes: servidor local da pasta download/ e o jogo aberto no Chrome headless.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
export const ANGLE = process.platform === 'win32' ? '--use-angle=d3d11' : '--use-angle=swiftshader';   // fora do Windows: por software
export const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const JOGO = path.join(RAIZ, 'download'), SAIDA = path.join(RAIZ, 'testes', 'saida');
const TIPO = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.css': 'text/css', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' };
export function servidor() {
  return new Promise(r => { const s = http.createServer((q, a) => {
    const f = path.join(JOGO, decodeURIComponent(new URL(q.url, 'http://x').pathname)), alvo = f.endsWith(path.sep) ? f + 'index.html' : f;
    if (!alvo.startsWith(JOGO) || !fs.existsSync(alvo) || fs.statSync(alvo).isDirectory()) { a.writeHead(404); return a.end(); }
    a.writeHead(200, { 'content-type': TIPO[path.extname(alvo)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(alvo).pipe(a);
  }).listen(0, '127.0.0.1', () => r({ url: `http://127.0.0.1:${s.address().port}/`, fecha: () => s.close() })); });
}
// abre({ q: 'cap=sonho&debug', toque, tela, save, meta, opcoes }) → { page, erros, fecha, jogo(fn, arg), espera(fn, ms), foto(nome) }
export async function abre(o = {}) {
  const srv = o.srv || await servidor();
  const nav = o.nav || await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', ANGLE, '--ignore-gpu-blocklist', '--mute-audio'] });
  const ctx = await nav.newContext({ viewport: o.tela || { width: 1280, height: 720 }, hasTouch: !!o.toque, isMobile: !!o.toque, locale: o.locale || 'pt-BR', serviceWorkers: 'block' });
  const page = await ctx.newPage(), erros = [];
  page.on('pageerror', e => erros.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource/.test(m.text())) erros.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400) erros.push(r.status() + ' ' + r.url().replace(srv.url, '')); });
  // NUNCA prender o mouse: no Windows, o Chrome dos testes pode mexer no cursor de verdade de quem está usando o PC
  await ctx.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.resolve(); });
  if (!o.portal) await ctx.addInitScript(() => { window.__semEntrada = true; });   // v1.19.0: a queda do portal no começo de cada fase só toca em quem pede (portal: true)
  if (o.antes) await ctx.addInitScript(o.antes);   // ex.: relógio virtual do gravador
  await ctx.addInitScript(d => { if (sessionStorage.__ok) return; sessionStorage.__ok = 1;
    localStorage.setItem('registro1367-meta', JSON.stringify(Object.assign({ corpo: 1, tutor: {} }, d.meta)));
    if (d.save) localStorage.setItem('registro1367-save', JSON.stringify(d.save)); if (d.opcoes) localStorage.setItem('registro1367-opcoes', JSON.stringify(d.opcoes)); }, { save: o.save, meta: o.meta || {}, opcoes: o.opcoes });
  if (o.locale) await ctx.addInitScript(() => { window.__i18nFaltas = new Set(); });
  await page.goto(srv.url + '?' + (o.q || ''), { waitUntil: 'load' });
  await page.waitForFunction(() => window.G && G.L, null, { timeout: 30000 });
  // SEM_DESENHO=1: não desenha nada (as fotos saem pretas). Pra rodar a lógica em tempo real numa máquina sem placa de vídeo
  if (process.env.SEM_DESENHO) await page.evaluate(() => { const r = G.E.render.renderer; r.render = () => {}; r.compileAsync = async () => {}; });
  return { page, ctx, nav, srv, erros, jogo: (f, a) => page.evaluate(f, a), espera: (f, ms = 15000, a) => page.waitForFunction(f, a, { timeout: ms }),
    foto: async n => { fs.mkdirSync(SAIDA, { recursive: true }); const p = path.join(SAIDA, n + '.png'); await page.screenshot({ path: p }); return p; },
    // entra no jogo como uma pessoa: clica na tela inicial (com ?cap= o clique já começa a fase)
    comeca: async () => { await page.evaluate(() => document.getElementById('start').click()); await page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); },
    // CONTINUAR do menu, com o save passado em abre({ save })
    continua: async () => { await page.evaluate(() => { document.querySelector('#start [data-k="cont"]').click(); const b = document.querySelector('#start .sm-slot.ativo [data-k^="sl:c:"]') || document.querySelector('#start [data-k^="sl:c:"]'); if (b) b.click(); }); await page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); },
    fecha: async () => { await ctx.close(); if (!o.nav) await nav.close(); if (!o.srv) srv.fecha(); } };
}
