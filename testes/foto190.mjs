// fotos da v1.9.0: balões nas duas vilas.   node foto190.mjs [toque]
import { abre } from './apoio.mjs';
const toque = process.argv.includes('toque'), Q = m => ({ st: m >= 6 ? 2 : 1, found: { praca: 1, pobreza: 1, if: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, sjLevado: 1, mata: m });
for (const [fase, x, z, ax, az, a, b, t1, t2] of [['vilarejo', 1.4, 6.6, 4, 1.9, 'osso', 'imposto', 1, 0], ['matagale', 38, 2.4, 38, -5, 'sono', 'detetive', 1, 0]]) {
  const j = await abre({ q: 'debug' + (toque ? '&touch' : ''), toque, tela: toque ? { width: 844, height: 390 } : { width: 1280, height: 720 }, meta: { zerou: true, tut: { basico: 1, toque: 1, bone: 1, matagale: 1 } }, opcoes: { idleCam: false, qualidade: 'leve', cam: 0 }, save: { fase, noticed: 0, clues: {}, penas: 0, flags: { centro: Q(fase === 'vilarejo' ? 2 : 6), cenas: { vilarejo: 1, matagale: 1 }, t: 1, modo: 'normal' } } });
  await j.continua(); await j.page.waitForTimeout(3500);
  await j.jogo(([x, z, ax, az, a, b]) => { const V = G.L.vila ? G.L.vila.vida : G.L.debug.vida, P = G.player, A = V.N[a], B = V.N[b]; window.requestAnimationFrame = () => 0; P.pos.set(x, 0, z); P.yaw = Math.atan2(-(ax - x), -(az - z)); P.pitch = -.05; G.step(3); const q = A.g.position; if (B.tipo === 'anda') { B.g.position.x = q.x - 1.5; B.g.position.z = q.z + .9; B.est = 'para'; B.rota = null; } const k = V.papos.findIndex(c => c.ids.includes(a) && c.ids.includes(b)); V.comeca(k); G.step(20); V.balao(a, V.papos[k].falas.find(f => V.papos[k].ids[f[0]] === a)[1]); V.balao(b, V.papos[k].falas.find(f => V.papos[k].ids[f[0]] === b)[1]); G.step(4); }, [x, z, ax, az, a, b]);
  await j.page.waitForTimeout(700); console.log(await j.foto(`v190-${toque ? 'cel-' : ''}${fase}`), j.erros.slice(0, 3)); await j.fecha();
}
process.exit(0);
