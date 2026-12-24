// Memória e desempenho: passa por todas as fases duas vezes e compara.   node memoria.mjs [1|2]   (1 e 2 = metades, dá para rodar juntas)
import { abre } from './apoio.mjs';
const A = ['casa', 'colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida'], B = ['escola', 'pizzaria', 'centro', 'floresta', 'vilarejo', 'matagale', 'arvore', 'portoes', 'ilha', 'fita', 'arquivo'];
const fases = process.argv[2] === '2' ? B : A; let ruim = 0;
const j = await abre({ q: 'cap=' + (fases === A ? 'casa' : 'centro') + '&debug', meta: { zerou: 1, tut: { basico: 1, navio: 1 }, tutor: { basico: 1 } }, tela: { width: 960, height: 540 } }); await j.comeca();
const cdp = await j.ctx.newCDPSession(j.page);
const mede = async () => { await cdp.send('HeapProfiler.collectGarbage'); return j.jogo(() => { const r = G.renderer.info; return { mb: Math.round(performance.memory.usedJSHeapSize / 1048576), geo: r.memory.geometries, tex: r.memory.textures }; }); };
const voltas = [];
for (let v = 0; v < 2; v++) { const linha = {}; for (const f of fases) { await j.jogo(f => { G.E.dlgFechar(); G.E.goTo(f); }, f); await j.espera(f => G.L.id === f && G.L.t > 1.2, 12000, f).catch(async () => console.log('NÃO ABRIU', f, JSON.stringify(await j.jogo(() => [G.L.id, G.L.t, G.state.cine, G.state.ended, G.state.paused, G.state.noteOpen])), j.erros.slice(0, 3))); if (v) linha[f + '_fps'] = await j.jogo(() => new Promise(r => { let n = 0; const t = performance.now(), k = () => { n++; performance.now() - t > 900 ? r(Math.round(n / .9)) : requestAnimationFrame(k); }; k(); })); linha[f] = await mede(); } voltas.push(linha); }
for (const f of fases) { const a = voltas[0][f], b = voltas[1][f], mal = b.geo > a.geo * 1.25 + 30 || b.tex > a.tex * 1.25 + 20 || b.mb > a.mb + 60 || voltas[1][f + '_fps'] < 30; if (mal) ruim++; console.log(mal ? 'FALHA' : 'ok   ', f.padEnd(11), `1ª ${a.mb} MB ${a.geo} geo ${a.tex} tex · 2ª ${b.mb} MB ${b.geo} geo ${b.tex} tex · ${voltas[1][f + '_fps']} fps`); }
if (j.erros.length) { ruim++; console.log('FALHA erros', [...new Set(j.erros)].slice(0, 4).join(' | ')); } await j.fecha(); process.exit(ruim ? 1 : 0);
