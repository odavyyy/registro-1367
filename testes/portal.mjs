// v1.19.0 · as entradas: a TV sugando o corpo e o portal de cada fase. Fotografa os planos, confere que ninguém fica preso e que não repete.
//   node portal.mjs [tv|fases|uma id]
import { abreJ, conta } from './juizo-apoio.mjs';
const { diz, fim, sai } = conta(), q = process.argv[2] || 'tudo', so = process.argv[3];
if (q === 'tv' || q === 'tudo') {
  const j = await abreJ({ q: 'cap=casa&debug', portal: true, tela: { width: 960, height: 540 }, opc: { cam: 0 } }); await j.comeca();
  await j.jogo(() => { G.L.debug.skipTape(); G.player.pos.set(.3, 0, -.4); }); await j.passo(24.5); const t = await j.jogo(() => G.L.debug.C.nextLine); diz(t === 4, 'a pergunta já foi feita aos 24,5 s'); await j.passo(3); diz(await j.jogo(() => G.L.debug.C.nextLine) === 5, 'e "Cheguem mais perto" vem logo depois');
  await j.jogo(() => { G.player.pos.set(.2, 0, -1.25); G.player.yaw = 0; G.player.pitch = -.35; }); for (let i = 0; i < 60 && !await j.jogo(() => G.state.cine); i++) await j.passo(.1); diz(await j.jogo(() => G.state.cine && !!G.E.corpoCena), 'a cena da sucção começou');
  for (const [i, s] of [.6, .9, .7, .6, .5, .5, .5].entries()) { await j.passo(s); await j.foto('tv' + i); } for (let i = 0; i < 80 && await j.jogo(() => G.L.id === 'casa'); i++) { await j.passo(.2); await j.page.waitForTimeout(20); }
  diz(await j.jogo(() => G.L.id) === 'colinas', 'caiu nas colinas'); for (let i = 0; i < 90; i++) await j.passo(.15); diz(await j.jogo(() => !G.state.cine && !G.E.corpoCena && G.E.post.suga.value.z === 0), 'tudo limpo depois'); await fim(j, 'tv');
}
const F = ['colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida', 'centro', 'floresta', 'matagale', 'arvore', 'portoes', 'ilha'];
if (q !== 'tv') for (const id of so ? [so] : F) {
  const j = await abreJ({ q: `cap=${id}&debug`, portal: true, tela: { width: 960, height: 540 }, opc: { cam: 0 } }); await j.comeca(); await j.jogo(() => { window.__foi = 0; const e = G.L.enter; G.L.enter = (...a) => { window.__foi++; return e && e(...a); }; });
  diz(await j.jogo(() => G.state.cine && !!G.E.corpoCena), id + ': a queda começou'); const p0 = await j.jogo(() => [G.player.pos.x, G.player.pos.z]);
  for (const [i, s] of [.9, .75, .5, 1, .8].entries()) { await j.passo(s); await j.foto(`p-${id}${i}`); }
  for (let i = 0; i < 40 && await j.jogo(() => !!G.E.corpoCena); i++) await j.passo(.2); await j.page.waitForTimeout(60); await j.passo(.1);
  const r = await j.jogo(() => ({ corpo: !!G.E.corpoCena, foi: __foi, suga: G.E.post.suga.value.z, p: [G.player.pos.x, G.player.pos.z], v: G.state.flags.entradas })); diz(!r.corpo && r.foi === 1 && !r.suga && r.p[0] === p0[0] && r.p[1] === p0[1] && r.v[id] === 1, id + ': pousou no lugar e a fase começou ' + JSON.stringify(r)); await fim(j, id);
}
sai();
