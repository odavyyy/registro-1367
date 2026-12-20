// Saves parados no pior segundo: entre o último item e a etapa seguinte, e durante os desfechos.   node retoma.mjs
import { abre, servidor } from './apoio.mjs'; import { chromium } from 'playwright-core'; import { conversa } from './piloto.mjs';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const srv = await servidor(), nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding'] });
const T = { obj: { cad: 1, esc: 1, cai: 1 } }, meta = { tut: { basico: 1 }, tutor: { basico: 1 } };
const casos = [['3 objetos achados, etapa não gravada', 'upperflags', { upper: { st: 1, ...T, intro: 1 } }, () => G.state.flags.upper.st === 2], ['6 marcas limpas, etapa não gravada', 'upperflags', { upper: { st: 2, ...T, mk: 6, intro: 1 } }, () => G.state.flags.upper.st === 3],
  ['Calçada terminada, fechou antes de sair', 'upperflags', { upper: { st: 5, ...T, mk: 6, fim: 'dev' }, portas: { upperflags: 1 } }, () => G.L.id === 'brinquedo'], ['desfecho do Bicho interrompido', 'bicho', { bichoF: { pistas: {}, rota: 'sozinho', intro: true, fim: 'teoria' } }, () => G.L.id === 'brinquedo' && G.state.flags.portas.bicho === 1]];
await Promise.all(casos.map(async ([nome, fase, flags, ate]) => { const j = await abre({ srv, nav, save: { fase, noticed: 0, clues: {}, penas: 0, flags }, meta }); await j.continua(); const r = await conversa(j, ate, { max: 30000 }); diz(r.ok, nome); if (j.erros.length) diz(false, nome + ': ' + j.erros[0]); await j.fecha(); }));
await nav.close(); srv.fecha(); process.exit(ruim ? 1 : 0);
