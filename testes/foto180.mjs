// fotos da v1.8.0: a Vila do Precipício e o outro lado do boné.   node foto180.mjs [nomes...]
import { comFoto } from './foto170.mjs';
const Q = { st: 1, found: { praca: 1, pobreza: 1, if: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, sjLevado: 1, mata: 2 }, pede = process.argv.slice(2);
const VISTAS = { chegada: [-18.6, 0, 0, 1.6], tras: [-12, 0, -22, 4], praca: [-7, 1.5, 3, 1.6], mercado: [0, -5.2, 0, 1.4, -10], casa: [-8, 4.6, -8.5, 2.2, 13], sigma: [-3.8, 6.6, -3.6, 2, 12.4], batata: [-13, 7.5, -13, .7, 9.4], ourico: [-7, 6.6, -7, .7, 8.4], prisao: [13, 5.2, 14, 1.4, 11], jerualdo: [12.8, 7.7, 12.8, .9, 10.4], taberna: [10, -1, 18, 1.8, -3], osso: [4, 4.4, 4, .9, 1.4], fiscal: [-12.4, -.4, -12.4, .9, -3.3] };
async function vai(modo) {
  const toque = modo === 'toque', j = await comFoto({ q: 'debug' + (toque ? '&touch' : ''), toque, tela: toque ? { width: 844, height: 390 } : { width: 960, height: 540 }, meta: { zerou: true, tut: { basico: 1, toque: 1, bone: 1, pesadelo: 1 } }, save: { fase: modo === 'floresta' ? 'floresta' : 'vilarejo', noticed: 0, clues: {}, penas: 0, flags: { centro: { ...Q }, cenas: { vilarejo: 1 }, t: 1, modo: modo === 'pes' ? 'pesadelo' : 'normal' } } });
  await j.comeca(true); await j.passo(3);
  const olha = (x, z, ax, ay, az) => j.jogo(([x, z, ax, ay, az]) => { const P = G.player; P.pos.set(x, 0, z); P.yaw = Math.atan2(-(ax - x), -(az - z)); P.pitch = Math.atan2(ay - 1.6, Math.hypot(ax - x, az - z)); passo(24); }, [x, z, ax, ay, az]);
  const tira = async n => { if (!pede.length || pede.some(p => n.includes(p))) await j.shot('v180-' + (modo ? modo + '-' : '') + n); };
  if (modo === 'floresta') { await olha(22.4, -1.9, 30, -.5, 4); await tira('escada'); await olha(24, -1.5, 38, -6, 0); await tira('vista'); for (const d of [0, 1]) { if (d) { await j.jogo(() => { G.L.onCap(); passo(50); }); } await olha(-1.4, -1.6, -1.6, 1.1, -5); await tira('mago' + d); await olha(3.4, -3.4, 3.4, .8, -6); await tira('esferas' + d); } }
  else { for (const [n, v] of Object.entries(VISTAS)) { if (modo && !['praca', 'casa', 'prisao', 'chegada'].includes(n)) continue; const [x, z, ax, ay, az = 0] = v; await olha(x, z, ax, ay, az); await tira(n); }
    if (!modo) { await j.jogo(() => { G.L.onCap(); passo(50); }); for (const n of ['casa', 'sigma', 'batata', 'ourico']) { const [x, z, ax, ay, az = 0] = VISTAS[n]; await olha(x, z, ax, ay, az); await tira('outro-' + n); } await j.jogo(() => { G.L.onCap(); passo(50); });
      const s = await j.jogo(() => { const s = G.L.debug.sala; G.L.debug.I.vai(s, 0, 2.4, 0); passo(30); return [s.cx, s.cz]; }); await olha(s[0], s[1] + 2.4, s[0] - 1, 1.2, s[1] - 3); await tira('dentro');
      await olha(-13, 7.5, -13, .9, 9.4); await j.jogo(() => { G.L.debug.falas.batata(); passo(90); }); await tira('conversa'); } }
  console.log(modo || 'vila', [...new Set(j.erros)].slice(0, 5)); await j.fecha();
}
for (const m of (process.env.MODO ? process.env.MODO.split(',').map(x => x === 'vila' ? '' : x) : ['', 'floresta', 'toque', 'pes'])) await vai(m);
process.exit(0);
