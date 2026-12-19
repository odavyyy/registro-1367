// Navio de 1491: música do leme, Passarex no cesto do mastro e a aparição depois da chegada.
import { abre } from './apoio.mjs';
let falhas = 0; const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
const j = await abre({ q: 'cap=navio&debug', tela: { width: 960, height: 540 }, meta: { tut: { navio: 1, basico: 1 } } });
await j.comeca(); await j.page.waitForTimeout(2500);
await j.jogo(() => { G.player.pos.set(0, 0, 4); G.player.yaw = 0; G.player.pitch = .98; }); await j.page.waitForTimeout(300); await j.foto('navio-mastro');
diz(await j.jogo(() => G.E.MUS.name) !== 'proc:navio', 'fora do leme toca a trilha comum');
// pega o leme como jogador: vai até ele, mira e aperta E
await j.jogo(() => { G.player.pos.set(0, 0, 7.6); G.player.yaw = 0; G.player.pitch = -.35; }); await j.page.waitForTimeout(400); for (let k = 0; k < 5 && !(await j.jogo(() => G.L.debug.C.helm)); k++) { if (k) console.log(JSON.stringify(await j.jogo(() => ({ nota: G.state.noteOpen, dlg: !!G.state.dlg, cho: !!G.state.choosing, p: G.player.pos, txt: document.body.innerText.slice(0, 300) })))); await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(700); }
diz(await j.jogo(() => G.L.debug.C.helm), 'pegou o leme com [E]'); diz(await j.jogo(() => G.E.MUS.name) === 'proc:navio', 'no leme entra a música do mar');
await j.page.keyboard.down('KeyD'); await j.espera(() => Math.abs(G.L.debug.C.H - G.L.debug.C.T) < .12, 9000); await j.page.keyboard.up('KeyD'); await j.page.waitForTimeout(700);
const d0 = await j.jogo(() => G.L.debug.C.D); await j.page.waitForTimeout(1500); diz(await j.jogo(() => G.L.debug.C.D) < d0, 'no rumo certo o navio anda');
await j.jogo(() => { const C = G.L.debug.C; C.choiceDone = true; C.D = 42; });
await j.espera(() => G.L.debug.C.arrived, 8000); diz(await j.jogo(() => G.E.MUS.name) !== 'proc:navio', 'na chegada a música do leme sai');
for (let k = 0; k < 60 && !(await j.jogo(() => !!G.L.debug.C.sil)); k++) { await j.page.keyboard.press(await j.jogo(() => G.state.cine) ? 'KeyX' : 'KeyE'); await j.page.waitForTimeout(400); }
const s = await j.jogo(() => { const C = G.L.debug.C; return C.sil && { vis: C.sil.visible, nota: G.state.noteOpen, cena: !!C.sil.parent }; });
diz(s && s.vis && s.cena && !s.nota, 'a aparição existe, está visível e sem nota por cima ' + JSON.stringify(s));
await j.jogo(() => { G.player.pos.set(0, 0, 4); G.player.yaw = 0; G.player.pitch = .98; }); await j.page.waitForTimeout(300); await j.foto('navio-aparicao');
await j.espera(() => G.L.id === 'salabranca', 25000).then(() => diz(true, 'passou para a Sala Branca'), () => diz(false, 'não saiu do navio'));
diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha(); process.exit(falhas ? 1 : 0);
