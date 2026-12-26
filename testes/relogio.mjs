// Relógio virtual: o laço do jogo só anda quando o teste manda, e nada é desenhado (10 s de jogo levam menos de 0,1 s).
// Serve pra jogar fases inteiras em qualquer máquina, até sem placa de vídeo.   const j = await jogo({ q: 'cap=sonho&debug' }); await j.comeca(); await j.passo(3);
import { abre } from './apoio.mjs';
export async function jogo(o = {}) {
  const j = await abre({ tela: { width: 640, height: 360 }, opcoes: { idleCam: false, qualidade: 'leve', cam: 0, ...(o.opc || {}) }, meta: { zerou: true, tut: { basico: 1, toque: 1, bone: 1, sonho: 1, centro: 1, matagale: 1 } }, ...o,
    antes: () => { let q = [], id = 0, now = 1000; const real = requestAnimationFrame.bind(window); window.__auto = true; performance.now = () => now;
      window.requestAnimationFrame = f => { q.push([++id, f]); return id; }; window.cancelAnimationFrame = i => { q = q.filter(x => x[0] !== i); };
      const roda = dt => { now += dt * 1000; const a = q; q = []; for (const [, f] of a) f(now); }; window.passo = (n = 1, dt = 1 / 30) => { for (let i = 0; i < n; i++) roda(dt); };
      window.tecla = (c, on) => dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { code: c, bubbles: true })); window.toca = c => { tecla(c, true); tecla(c, false); };
      window.__pad = { b: {}, a: [0, 0, 0, 0] }; navigator.getGamepads = () => window.__temPad ? [{ index: 0, id: 'Xbox 360 Controller', connected: true, mapping: 'standard', axes: window.__pad.a, buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: !!window.__pad.b[i], value: window.__pad.b[i] ? 1 : 0 })) }] : [];
      window.botao = i => { window.__temPad = true; window.__pad.b[i] = 1; passo(2); window.__pad.b[i] = 0; passo(2); };
      const t = () => { if (window.__auto) roda(1 / 30); real(t); }; real(t); } });
  j.passo = (s, dt = 1 / 30) => j.jogo(([n, dt]) => window.passo(n, dt), [Math.ceil(s / dt), dt]);
  j.comeca = async (continua) => {
    await j.jogo(() => { const r = G.E.render.renderer; window.__desenha = r.render; r.render = () => {}; r.compileAsync = async () => {}; });
    if (continua) await j.jogo(() => { document.querySelector('#start [data-k="cont"]').click(); const b = document.querySelector('#start .sm-slot.ativo [data-k^="sl:c:"]') || document.querySelector('#start [data-k^="sl:c:"]'); if (b) b.click(); });
    else await j.jogo(() => document.getElementById('start').click());
    for (let i = 0; i < 120 && !await j.jogo(() => G.state.started); i++) await j.page.waitForTimeout(150);
    await j.jogo(() => { window.__auto = false; });
    await j.jogo(() => { // alcance real (paredes, círculos e caixas) a partir de um ponto
      window.alcanca = (x0, z0, alvos, st = .2, max = 60) => { const k = (i, j) => i + ',' + j, v = new Set([k(0, 0)]), q = [[0, 0]]; while (q.length) { const [i, j] = q.pop(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const m = i + a, n = j + b; if (Math.abs(m * st) > max || Math.abs(n * st) > max || v.has(k(m, n)) || G.E.blocked(x0 + m * st, z0 + n * st)) continue; v.add(k(m, n)); q.push([m, n]); } } return alvos.map(([x, z, r = 1]) => { for (const s of v) { const [i, j] = s.split(',').map(Number); if (Math.hypot(x0 + i * st - x, z0 + j * st - z) < r) return true; } return false; }); };
    });
  };
  return j;
}
