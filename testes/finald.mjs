// Final D "Ele Nunca Foi Mau", jogado: ilha de 1491, luta, a outra Naviraí, portões e encerramento.   node finald.mjs [ilha|volta|portoes]
import { abre } from './apoio.mjs'; import { andaAte, conversa, usa } from './piloto.mjs';
const q = process.argv[2] || 'ilha'; let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + q + ': ' + t); if (!c) ruim++; };
const Q = { st: 4, alt: 1, mata: 6, plano: 1, doces: 1, azedas: 1, armas: 1, found: {} }, META = { tutor: { basico: 1 }, tut: { basico: 1 } };
const fecha = async j => { diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha(); };
const segue = (j, id) => j.espera(i => G.L.id === i && !G.state.loading, 25000, id).then(() => true, () => false);
if (q === 'ilha') {
  const j = await abre({ save: { fase: 'ilha', flags: { centro: { ...Q, alt: 0 }, t: 900 } }, meta: META }); await j.continua(); await j.page.waitForTimeout(2500); await j.foto('d-ilha');
  diz(await andaAte(j, () => { const C = G.L.debug.C; return C.falou ? null : { x: 0, z: -10 }; }, { perto: .4 }), 'andou até o Colombo e o confronto começou');
  const c = await conversa(j, () => !!(G.E.bossDebug && G.E.bossDebug.chefe === 'colombo'), { max: 40000 }); diz(c.ok, 'a conversa leva à luta (' + c.falas.length + ' falas)');
  for (let i = 0; i < 12 && (await j.jogo(() => G.E.bossDebug.get().state)) === 'intro'; i++) { await j.page.keyboard.press('Space'); await j.page.waitForTimeout(400); } await j.page.waitForTimeout(1500); await j.foto('d-luta'); await j.jogo(() => G.E.bossDebug.win());
  for (let i = 0; i < 25 && !(await j.jogo(() => G.L.debug.C.venceu)); i++) { await j.page.keyboard.press('Space'); await j.page.waitForTimeout(500); }
  const d = await conversa(j, () => G.L.debug.C.fimFeito && G.state.noteOpen, { max: 40000 }); diz(d.ok, 'venceu: retirada, bando e nota do final'); await j.foto('d-nota'); diz(await j.jogo(() => JSON.parse(localStorage.getItem('registro1367-finais') || '[]').includes('D') && G.state.flags.final === 'D'), 'final D registrado');
  await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(400); if (await j.jogo(() => G.state.noteOpen)) await j.page.keyboard.press('Escape'); diz(await segue(j, 'centro'), 'a máquina devolve para Naviraí'); diz(await j.jogo(() => !!G.L.debug && G.L.missaoNome() === 'DE VOLTA PRA CASA'), 'é a outra Naviraí'); await fecha(j);
}
if (q === 'volta') {
  const j = await abre({ save: { fase: 'centro', flags: { centro: Q, final: 'D', t: 900 } }, meta: META }); await j.continua(); await j.page.waitForTimeout(2500); await j.foto('d-volta'); diz(/centro da praça/.test(await j.jogo(() => G.L.objetivo())), 'objetivo claro');
  await andaAte(j, { x: -8.2, z: 8 }, { perto: .8, max: 25000 }); await usa(j, [-8.2, 1.1, 6.4]); const r = await conversa(j, () => !G.state.dlg, { max: 25000 }); diz(/passarinho/.test(r.falas.join(' ')), 'o Rosengo lembra dele com carinho'); 
  await andaAte(j, () => G.state.dlg || G.state.cine ? null : { x: 0, z: 2.2 }, { perto: .5, max: 25000 }); const h = await conversa(j, () => /Entre na passagem/.test(G.L.objetivo()) && !G.state.dlg && !G.state.cine, { max: 60000 }); diz(h.ok, 'o Homem-Distinto abre a passagem (' + h.falas.length + ' falas)'); await j.page.waitForTimeout(600); await j.foto('d-passagem');
  await andaAte(j, { x: 0, z: 2.2 }, { perto: .7, max: 12000 }); await usa(j, [0, 1.5, 0]); diz(await segue(j, 'portoes'), 'a passagem leva aos Portões'); await fecha(j);
}
if (q === 'portoes') {
  const j = await abre({ save: { fase: 'portoes', flags: { centro: Q, final: 'D', t: 900 } }, meta: META }); await j.continua(); await j.page.waitForTimeout(1500);
  await andaAte(j, { x: .4, z: 4 }, { perto: .6, max: 45000, correr: true }); await usa(j, [1, 1, 2.2]); const h = await conversa(j, () => G.L.debug.C.aberto && !G.state.dlg, { max: 60000 }); diz(h.ok, 'o Homem-Distinto abre os portões (' + h.falas.length + ' falas)'); await j.page.waitForTimeout(2500);
  diz(await andaAte(j, { x: 0, z: -12 }, { perto: 1, max: 25000 }), 'entrou no salão'); await j.foto('d-salao'); await j.jogo(() => G.L.debug.terminar()); for (let i = 0; i < 70 && !(await j.jogo(() => !!document.querySelector('.fimBox'))); i++) { await j.page.keyboard.press(i % 2 ? 'KeyX' : 'KeyE'); await j.page.waitForTimeout(500); }
  const t = await j.jogo(() => (document.querySelector('.fimBox') || {}).innerText || ''); diz(/FINAL D|NUNCA FOI MAU/i.test(t), 'tela final: ' + t.slice(0, 160).replace(/\s+/g, ' ')); await j.foto('d-fim'); diz(await j.jogo(() => !localStorage.getItem('registro1367-save-1')), 'campanha encerrada'); await fecha(j);
}
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
