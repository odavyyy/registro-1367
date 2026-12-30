// Abre cada capítulo, joga alguns segundos e falha se houver erro de console, arquivo ausente ou laço parado.
// uso: node fases.mjs [capítulos...]   (5 por vez, ou ABAS=2 em máquina fraca, cada um na sua aba, num navegador só)
import { chromium } from 'playwright-core';
// TOQUE=1 abre como celular deitado · EN=1 abre em inglês e lista o que apareceu sem tradução
import { abre, servidor, ANGLE } from './apoio.mjs';
const caps = process.argv.slice(2).length ? process.argv.slice(2) : ['casa', 'colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida', 'centro', 'floresta', 'matagale', 'arvore', 'luta', 'apoc', 'portoes', 'volta', 'ilha', 'piado', 'conexao'];
const srv = await servidor(); let ruim = 0; const fila = caps.slice();
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', ANGLE, '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
async function um(c) {
  let j; try {
    j = await abre({ srv, nav, q: `cap=${c}&debug${process.env.TOQUE ? '&touch' : ''}`, meta: { zerou: true, tut: { basico: 1, navio: 1 }, tutor: { basico: 1 } }, ...(process.env.TOQUE ? { toque: true, tela: { width: 844, height: 390 } } : {}), ...(process.env.EN ? { locale: 'en-US' } : {}) });
    if (!await j.jogo(c => G.E.CAPS.some(x => x.id === c), c)) throw Error('capítulo não existe');
    await j.comeca(); const t0 = await j.jogo(() => G.L.t); await j.page.waitForTimeout(5000);
    const r = await j.jogo(() => ({ t: G.L.t, id: G.L.id, erro: !!G.L.erroLogado }));
    const p = []; if (r.erro) p.push('erro no update'); if (r.t - t0 < 1.5) p.push('laço parado ' + (r.t - t0).toFixed(1)); p.push(...j.erros);
    await j.foto((process.env.TOQUE ? 'cel-' : process.env.EN ? 'en-' : 'fase-') + c); if (process.env.EN) console.log('      sem inglês:', c, JSON.stringify(await j.jogo(() => [...window.__i18nFaltas].filter((V => t => !V.has(t.replace(/\d+/g, '#')))(new Set(Object.values(window.I18N_EN).map(v => v.replace(/\d+/g, '#').trim())))).filter(t => /[à-ú]|\b(de|do|da|que|um|uma|com|na|no|pra|o|a)\b|[A-Z]{4}/i.test(t) && !/Passarex Archive|RECORD|jumpscares|NEW GAME|github/.test(t))))); if (p.length) ruim++; console.log(p.length ? 'FALHA' : 'ok   ', c, r.id, 't=' + r.t.toFixed(1), [...new Set(p)].slice(0, 4).join(' | '));
  } catch (e) { ruim++; console.log('FALHA', c, e.message.split('\n')[0], j ? j.erros.slice(0, 3).join(' | ') : ''); }
  if (j) await j.fecha();
}
await Promise.all(Array.from({ length: +process.env.ABAS || 5 }, async () => { while (fila.length) await um(fila.shift()); }));
await nav.close(); srv.fecha(); console.log(ruim ? ruim + ' com falha' : 'todas ok'); process.exit(ruim ? 1 : 0);
