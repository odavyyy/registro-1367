// A fase "O Bicho que Não Sabe": percorre pelas interações de verdade (it.act, teclas 1-3 nas escolhas, E nas notas, dlgNext nas falas).
// uso: node bicho.mjs [confiou|sozinho|retoma]...   (sem argumento roda os três, um depois do outro; rode em paralelo com 3 comandos)
import { abre } from './apoio.mjs';
let falhas = 0; const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
const cenas = process.argv.slice(2).length ? process.argv.slice(2) : ['confiou', 'sozinho', 'retoma'];
const TELA = { width: 960, height: 540 };

// fala/avança tudo (conversas, notas) e responde as escolhas na ordem da fila; para quando nada está aberto por ~0,6 s ou quando cond() fica verdadeira
async function drena(j, escolhas, cond) {
  let ocioso = 0;
  for (let k = 0; k < 600 && ocioso < 5; k++) {
    if (cond && await j.jogo(c => c ? eval(c) : false, cond)) return true;
    const st = await j.jogo(() => ({ busy: !!G.L.debug.C.busy, ch: !!G.state.choosing, dlg: !!G.state.dlg, nota: !!G.state.noteOpen, cena: !!G.state.cine }));
    if (st.ch) { await j.page.waitForTimeout(150); await j.page.keyboard.press('Digit' + ((escolhas.shift() ?? 0) + 1)); ocioso = 0; }
    else if (st.dlg) { await j.jogo(() => G.E.dlgNext()); await j.page.waitForTimeout(90); ocioso = 0; }
    else if (st.nota) { await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(150); ocioso = 0; }
    else { if (!st.busy) ocioso++; await j.page.waitForTimeout(120); }
  }
  return false;
}
// aperta E em cima de um objeto: acha o interagível pelo rótulo e (opcional) perto de um ponto
const age = (j, rotulo, pt) => j.jogo(([r, p]) => {
  const o = G.L.interactables.find(o => { const l = o.userData.it.label(); return l && l.includes(r) && (!p || o.position.distanceTo(new G.E.THREE.Vector3(p.x, p.y, p.z)) < .9); });
  if (!o) return false; o.userData.it.act(); return true;
}, [rotulo, pt]);
const pistaPos = (j, i) => j.jogo(i => { const p = G.L.debug.CLUES[i].pos; return { x: p.x, y: p.y, z: p.z }; }, i);
async function acha(j, i) {
  const p = await pistaPos(j, i);
  await j.jogo(p => { G.player.pos.set(p.x + (p.x > 0 ? -1.3 : 1.3), 0, p.z); G.player.yaw = p.x > 0 ? Math.PI / 2 : -Math.PI / 2; }, p);
  diz(await age(j, '[E] Examinar', p), 'pista ' + i + ' interagível');
}
const bicho = j => j.jogo(() => { const o = G.L.interactables.find(o => (o.userData.it.label() || '').includes('Bicho que Sabe')); return !!o && (o.userData.it.act(), true); });

async function confiou() {
  const j = await abre({ q: 'cap=bicho&debug', tela: TELA, meta: { zerou: true, tut: { basico: 1 } } });
  await j.comeca(); await j.page.waitForTimeout(1500); await j.foto('bicho-entrada');
  // ele vem pra cima de você: perto dele a conversa abre sozinha
  await j.jogo(() => { G.player.pos.set(0, 0, 2.4); G.player.yaw = 0; });
  await j.espera(() => G.state.dlg || G.state.choosing, 8000); diz(true, 'a conversa de abertura abriu sozinha');
  await j.foto('bicho-conversa');
  await drena(j, [0]);   // confiar nas teorias
  diz(await j.jogo(() => G.L.debug.F.rota) === 'confiou' && await j.jogo(() => G.E.decidiu('bicho_confiou')) === 2, 'rota confiou (+2)');
  await j.page.waitForTimeout(800); await j.foto('bicho-sala');
  for (const i of [0, 1, 2]) { await acha(j, i); await drena(j, []); if (i === 0) await j.foto('bicho-pista-assobio'); }
  diz(await j.jogo(() => Object.keys(G.L.debug.F.pistas).length) === 3, 'três pistas anotadas');
  // o Passarex no alto da escada: some quando olhado e o assobio tem nove notas
  { const ok = await j.jogo(async () => {
      const px = G.L.group.children.find(c => c.type === 'Group' && c.position.y > 4.5 && c.position.x < -6 && c.position.z < -13); if (!px) return 'sem passarex';
      if (!px.visible) return 'invisível'; const alvo = px.position.clone().setY(px.position.y + 1.2), P = G.player;
      P.pos.set(0, 0, -3); const dx = alvo.x - P.pos.x, dz = alvo.z - P.pos.z, dy = alvo.y - 1.6; P.pitch = Math.atan2(dy, Math.hypot(dx, dz));
      for (const yaw of [Math.atan2(-dx, -dz), Math.atan2(dx, -dz), Math.atan2(dx, dz), Math.atan2(-dx, dz)]) { P.yaw = yaw; for (let f = 0; f < 3; f++) await new Promise(r => requestAnimationFrame(r)); if (G.E.looking(alvo, .97)) return 'olhando'; }
      return 'não achou o ângulo'; });
    diz(ok === 'olhando', 'Passarex aparece e dá pra olhar para ele: ' + ok); await j.foto('bicho-passarex'); }
  await j.espera(() => G.L.debug.F.passarex === 1, 6000).then(() => diz(true, 'olhou: ele sumiu (flag passarex)'), () => diz(false, 'o Passarex não sumiu'));
  // ele para de andar e duvida: acolher
  await j.page.waitForTimeout(600); await bicho(j); await drena(j, [0]);
  diz(await j.jogo(() => G.E.decidiu('bicho_acolheu')) === 1, 'acolher a dúvida (+1)');
  await acha(j, 3); await drena(j, []); await acha(j, 4); await drena(j, []);
  await j.foto('bicho-inquieto');
  // mesa de montagem: primeira ficha = a primeira da lista, junto com a primeira que sobra
  await j.jogo(() => G.player.pos.set(0, 0, -11.2)); await j.jogo(() => { G.player.yaw = 0; G.player.pitch = -.3; });
  await j.page.waitForTimeout(300); await j.foto('bicho-mesa');
  diz(await age(j, '[E] Mesa de montagem'), 'mesa interagível'); await drena(j, [0, 0]);
  diz(!!await j.jogo(() => G.L.debug.F.teoria), 'teoria montada: ' + await j.jogo(() => G.L.debug.F.teoria));
  // uma segunda teoria, outro par
  await age(j, '[E] Mesa de montagem'); await drena(j, [1, 1]);
  diz(await j.jogo(() => G.L.debug.F.teorias.length) >= 2, 'duas teorias diferentes montadas');
  // o fechamento: conversar de verdade → teoria sua (escolhe qual)
  await j.jogo(() => G.player.pos.set(0, 0, -2));
  await bicho(j);
  await drena(j, [0, 0, 1], 'G.L.debug.C.climax'); await j.page.waitForTimeout(3500); await j.foto('bicho-climax');
  diz(await j.jogo(() => G.L.debug.C.u) > .6, 'o clímax entorta a sala (u=' + (await j.jogo(() => G.L.debug.C.u)).toFixed(2) + ')');
  await drena(j, [0, 0, 1], 'G.L.debug.F.fim === "teoria" && G.L.debug.C.final'); await j.page.waitForTimeout(5500); await j.foto('bicho-fim');
  diz(await j.jogo(() => G.L.debug.F.fim) === 'teoria' && await j.jogo(() => G.E.decidiu('bicho_fecho')) === 1, 'fim: teoria (+1)');
  await drena(j, []); await j.page.waitForTimeout(8000);
  diz(await j.jogo(() => (G.state.flags.portas || {}).bicho) === 1, 'portas.bicho marcado');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

async function sozinho() {
  const j = await abre({ q: 'cap=bicho&debug', tela: TELA, meta: { zerou: true, tut: { basico: 1 } } });
  await j.comeca(); await j.page.waitForTimeout(1200);
  // tentar ler uma pista antes de falar com ele não vale
  await acha(j, 0); await j.page.waitForTimeout(400);
  diz(await j.jogo(() => Object.keys(G.L.debug.F.pistas).length) === 0, 'sem falar com o Bicho a pista não conta');
  await j.jogo(() => { G.player.pos.set(0, 0, 2.4); G.player.yaw = 0; });
  await j.espera(() => G.state.dlg || G.state.choosing, 8000); await drena(j, [1]);   // investigar sozinho
  diz(await j.jogo(() => G.L.debug.F.rota) === 'sozinho' && await j.jogo(() => G.E.decidiu('bicho_confiou')) === undefined, 'rota sozinho (sem decisão ainda)');
  await acha(j, 2); await drena(j, []); await acha(j, 3); await drena(j, []);
  diz(await j.jogo(() => G.L.debug.C.busy) === false, 'sem comentário do Bicho na rota sozinho (nada preso)');
  await j.page.waitForTimeout(800); await j.jogo(() => G.player.pos.set(0, 0, -1)); await bicho(j); await drena(j, [1]);   // esconder
  diz(await j.jogo(() => G.E.decidiu('bicho_escondeu')) === -2 && await j.jogo(() => G.L.debug.F.contou) === 'escondeu', 'esconder o que achou (-2)');
  await acha(j, 1); await drena(j, []); await bicho(j); await drena(j, [1]);   // provocar
  diz(await j.jogo(() => G.E.decidiu('bicho_provocou')) === -1, 'provocar a dúvida (-1)');
  await j.jogo(() => G.player.pos.set(0, 0, -11.2)); await age(j, '[E] Mesa de montagem'); await drena(j, [0, 0]);
  diz(!!await j.jogo(() => G.L.debug.F.teoria), 'teoria montada sem o Bicho');
  await j.jogo(() => G.player.pos.set(0, 0, -2)); await bicho(j);
  await drena(j, [0, 2], 'G.L.debug.F.fim === "mentira" && G.L.debug.C.final'); await j.page.waitForTimeout(4000); await j.foto('bicho-mentira');
  diz(await j.jogo(() => G.L.debug.F.fim) === 'mentira' && await j.jogo(() => G.E.decidiu('bicho_fecho')) === -1, 'fim: mentira (-1)');
  await drena(j, []); await j.page.waitForTimeout(8000);
  diz(await j.jogo(() => (G.state.flags.portas || {}).bicho) === 1, 'portas.bicho marcado');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

async function retoma() {
  const save = { fase: 'bicho', noticed: 0, clues: {}, penas: 0, t: Date.now(), pos: { x: 2, z: -6, yaw: 0 },
    flags: { bichoF: { pistas: { ass: 1, inf: 1, fita: 1 }, teoria: null, rota: 'confiou', fim: null, teorias: [], intro: true, passarex: 1 } } };
  const j = await abre({ q: '', tela: TELA, save, meta: { zerou: true, tut: { basico: 1 } } });
  await j.page.getByText(/continuar/i).first().click({ timeout: 8000 }).catch(() => j.jogo(() => document.getElementById('start') && document.getElementById('start').click()));
  await j.espera(() => G.state.started && G.L.id === 'bicho', 20000); await j.page.waitForTimeout(1500);
  const r = await j.jogo(() => ({ x: G.player.pos.x, z: G.player.pos.z, np: Object.keys(G.L.debug.F.pistas).length, u: G.L.debug.C.u, intro: G.L.debug.F.intro, busy: G.L.debug.C.busy, dlg: G.state.dlg }));
  diz(Math.abs(r.x - 2) < .3 && Math.abs(r.z + 6) < .3, 'voltou à posição salva ' + JSON.stringify([r.x, r.z]));
  diz(r.np === 3 && r.intro && r.u > .2, 'estado e sala deformada recuperados (u=' + r.u.toFixed(2) + ')');
  diz(!r.busy && !r.dlg, 'sem conversa de abertura repetida');
  await j.foto('bicho-retoma');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

const M = { confiou, sozinho, retoma };
for (const c of cenas) { console.log('--- ' + c); try { await M[c](); } catch (e) { falhas++; console.log('FALHA  ' + c + ': ' + e.message.split('\n')[0]); } }
process.exit(falhas ? 1 : 0);
