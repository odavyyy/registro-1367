// fotos da v1.7.1 (Blaster e avisos das duas batalhas)
import { comFoto } from './foto170.mjs';
const META = { zerou: true, tut: { basico: 1, centro: 1, toque: 1, bone: 1, matagale: 1, sonho: 1, pesadelo: 1 } }, C = { st: 3, found: { praca: 1, pobreza: 1, if: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, sjLevado: 1, mata: 6 };
const LUTAS = { ruinas: { final: 'C', piado: { st: 1, viu: 1 } }, conexao: { final: 'B', conexao: { st: 1, viu: 1 } } };
for (const q of (process.argv.slice(2).length ? process.argv.slice(2) : ['ruinas', 'conexao', 'ruinas:toque', 'conexao:toque'])) {
  const [f, m] = q.split(':'), toque = m === 'toque', j = await comFoto({ q: 'debug' + (toque ? '&touch' : ''), toque, tela: toque ? { width: 844, height: 390 } : { width: 960, height: 540 }, meta: META, opc: m === 'terceira' ? { cam: 1 } : {}, save: { fase: f, noticed: 0, clues: {}, penas: 0, flags: { centro: { ...C, fim: LUTAS[f].final }, cenas: { centro: 1 }, t: 1, modo: m === 'pes' ? 'pesadelo' : 'normal', ...LUTAS[f] } } });
  await j.comeca(true); for (let i = 0; i < 60 && !await j.jogo(() => G.L.debug && G.L.debug.luta); i++) await j.passo(.5); await j.passo(5); const n = f + (m || '');
  await j.jogo(() => { window.prepara = (d = 9) => { const R = G.L.debug, b = R.b, E = G.E; b.st = 'pousa'; b.t = 1; b.k = 9; b.px = b.x = 0; b.pz = b.z = -2; b.y = 0; G.player.pos.set(0, 0, d); passo(1); b.t = 1; const c = E.camera.position, a = R.vC; G.player.yaw = Math.atan2(c.x - a.x, c.z - a.z); G.player.pitch = Math.atan2(a.y - c.y, Math.hypot(a.x - c.x, a.z - c.z)); passo(1); b.t = 1; }; });
  await j.jogo(() => { const R = G.L.debug; prepara(); R.bl.poe(2.6); passo(3); R.bl.usa(); passo(5); }); await j.shot(n + '-ex');
  await j.jogo(() => { const R = G.L.debug; passo(40); prepara(); R.bl.poe(5); passo(3); }); await j.shot(n + '-cartas'); await j.jogo(() => { const R = G.L.debug; R.bl.usa(); passo(18); }); await j.shot(n + '-super');
  if (!m) await j.jogo(() => { const R = G.L.debug; passo(60); R.bl.poe(1); for (let i = 0; i < 900 && !R.bl.carta.visible; i++) { R.inv = 9; R.hp = R.max; R.b.hp = R.b.max; passo(1); } const c = R.bl.carta.position, E = G.E; G.player.pos.set(c.x * .5, 0, c.z * .5); passo(1); G.player.yaw = Math.atan2(G.player.pos.x - c.x, G.player.pos.z - c.z); G.player.pitch = -.1; passo(2); }), await j.shot(n + '-chao');
  if (f === 'conexao' && !toque) { for (const [k, t] of [['render', 1.1], ['loop', 2.6], ['codigo', 2.2], ['janelas', 1.3], ['coord', .9], ['dupla', 4.6]]) { await j.jogo(([k, t]) => { const R = G.L.debug, b = R.b; R.comeca(); if (k === 'dupla') b.fase = 1; G.player.pos.set(0, 0, 12); R.inicia(k); b.junto = null; for (let i = 0; i < (t + .9) * 30; i++) { R.inv = 9; b.hp = b.max; passo(1); } G.player.yaw = 0; G.player.pitch = -.12; R.inv = 0; R.fogo = false; passo(1); }, [k, t]); await j.shot(n + '-' + k); }
    await j.jogo(async () => { const R = G.L.debug, b = R.b; R.comeca(); passo(5); b.hp = b.max / 2 + 1; R.fere(9, true); for (let i = 0; i < 45; i++) { passo(1); await new Promise(r => setTimeout(r, 3)); } }); await j.shot(n + '-virada'); }
  console.log(n, [...new Set(j.erros)].slice(0, 3)); await j.fecha();
}
process.exit(0);
