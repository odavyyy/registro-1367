// IFMS, pizzaria e as três versões dos finais A, B e C, jogadas até os créditos.   uso: node novas.mjs [escola] [pizzaria] [A] [B] [C]
import { abre } from './apoio.mjs'; import { andaAte, usa, conversa } from './piloto.mjs';
const quais = process.argv.slice(2).length ? process.argv.slice(2) : ['escola', 'pizzaria', 'A', 'B', 'C']; let falhas = 0;
const Q = { st: 3, found: { macaco: 1, mago: 1, rosengo: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6 };
const tela = { width: 960, height: 540 }, meta = { tut: { basico: 1 } };
const fase = (j, id, ms = 40000) => j.espera(id => G.L.id === id && G.L.t > .5, ms, id);
const ate = (j, f, ms) => j.espera(f, ms).then(() => true, () => false);
const T = {
  async escola(j, diz) {
    await j.foto('n-corredor'); diz(await andaAte(j, { x: 6, z: 0 }), 'andou até a porta da sala 5'); await andaAte(j, { x: 6, z: -4 }); await andaAte(j, { x: 4.4, z: -6.6 }, { perto: .5 }); await j.foto('n-edy');
    await usa(j, [4.4, 1.2, -8.1]); let r = await conversa(j, () => G.state.flags.aulas.edy && !G.state.dlg, { escolhas: [2] }); diz(r.ok && r.falas.length >= 10, `aula do Edy inteira (${r.falas.length} falas)`);
    await andaAte(j, { x: 6, z: -4 }); await andaAte(j, { x: 6, z: 0 }, { perto: .6 }); await andaAte(j, { x: -6, z: 0 }, { perto: .4 }); await andaAte(j, { x: -6, z: -4 }); await andaAte(j, { x: -7.6, z: -6.6 }, { perto: .5 }); await j.foto('n-vitor');
    await usa(j, [-7.6, 1.2, -8.1]); r = await conversa(j, () => G.state.flags.aulas.vitor && !G.state.dlg, { escolhas: [0] }); diz(r.ok && r.falas.length >= 11, `aula do Victor Hugo inteira (${r.falas.length} falas)`); diz(!(await j.jogo(() => G.L.debug.V.vh.visible)), 'o professor saiu pra buscar a pizza'); await j.foto('n-lousa');
    await j.jogo(() => { G.player.pos.set(10.6, 0, 0); }); await usa(j, [11.9, 1.2, 0]); diz(await fase(j, 'centro').then(() => 1, () => 0), 'a porta devolve pro centro'); diz(await j.jogo(() => G.player.pos.z > 55), 'e deixa na frente do IF'); await j.foto('n-if');
    await ate(j, () => !G.state.cine, 15000); await usa(j, [1, 1.3, 61.7]); diz(await fase(j, 'escola').then(() => 1, () => 0), 'dá pra entrar no IF pela porta de vidro');
  },
  async pizzaria(j, diz) {
    await j.foto('n-pizzaria'); await andaAte(j, { x: .3, z: -.6 }, { perto: .6 }); await usa(j, [.2, 1.3, -2.9]); const r = await conversa(j, () => G.state.flags.pizzaria.everton && !G.state.dlg, { escolhas: [1] });
    diz(r.ok && r.falas.filter(f => /É V/i.test(f)).length >= 3, `o Everton vira briga (${r.falas.length} falas)`); diz(await j.jogo(() => G.E.relacao('vitor')) < 0, 'chamar de Everton pesa na relação'); await j.foto('n-vitor-bravo');
    const antes = await j.jogo(() => G.E.relacao('manuel')); for (let k = 0; k < 2; k++) { await usa(j, [.2, 1.3, -2.9]); await j.espera(() => G.state.choosing, 5000).catch(() => {}); await conversa(j, () => !G.state.dlg && !G.state.choosing, { escolhas: [2] }); await j.page.waitForTimeout(400); }
    diz(await j.jogo(() => G.E.relacao('manuel')) - antes === 1, 'pedir pão duas vezes só conta uma'); await j.jogo(() => G.player.pos.set(0, 0, 3.9)); await usa(j, [0, 1.2, 4.9]); diz(await fase(j, 'centro').then(() => 1, () => 0), 'volta pro centro'); await j.page.waitForTimeout(600); await j.jogo(() => { G.player.yaw += Math.PI; }); await j.page.waitForTimeout(300); await j.foto('n-fachada');
  },
  async A(j, diz) {
    await j.page.waitForTimeout(5500); await j.foto('a-casa1'); diz(await andaAte(j, { x: 0, z: .1 }, { perto: .5, max: 20000 }), 'venceu o puxão da TV e chegou ao sofá');
    await usa(j, [0, .6, 1.05]); diz(await ate(j, () => G.L.debug.R.ejetou, 4000), 'ejetou a fita'); await j.page.waitForTimeout(1500); await j.foto('a-casa2');
    diz((await conversa(j, () => G.L.debug.R.aberta)).ok, 'a porta abriu'); await j.page.waitForTimeout(1500); await andaAte(j, { x: 1.6, z: 2 }, { perto: .5 }); await usa(j, [1.8, 1.1, 2.9]); diz(await fase(j, 'centro').then(() => 1, () => 0), 'saiu pra Naviraí'); diz(await j.jogo(() => G.state.flags.centro.fim === 'A'), 'centro em modo liberado');
    await ate(j, () => !G.state.cine, 20000); await j.page.waitForTimeout(500); await j.foto('a-centro'); diz(await j.jogo(() => G.E.MUS.name) === 'proc:aurora', 'música própria do final A'); await hd(j, diz); await j.foto('a-portal'); await usa(j, [0, 1.5, 5.2]); diz(await fase(j, 'portoes').then(() => 1, () => 0), 'a passagem leva aos Portões do Clubex');
  },
  async B(j, diz) {
    await j.page.waitForTimeout(6500); await conversa(j, () => !G.state.dlg); await j.foto('b-casa1'); await andaAte(j, { x: 0, z: .1 }, { perto: .5, max: 20000 });
    for (let k = 0; k < 3; k++) { await j.page.waitForTimeout(2500); await conversa(j, () => !G.state.dlg && !G.L.debug.R.ocup || G.L.debug.R.ejetou, { max: 9000 }); await andaAte(j, { x: 0, z: .1 }, { perto: .5, max: 15000 }); await usa(j, [0, .6, 1.05]); await j.page.waitForTimeout(300); }
    diz(await j.jogo(() => G.L.debug.R.tent) === 3, 'ejetar falha três vezes'); await j.page.waitForTimeout(4600); await j.foto('b-ele'); diz(await ate(j, () => G.L.debug.R.aberta, 25000), 'a porta abriu depois do susto');
    await j.page.waitForTimeout(1500); await andaAte(j, { x: 1.6, z: 2 }, { perto: .5 }); await usa(j, [1.8, 1.1, 2.9]); diz(await fase(j, 'centro').then(() => 1, () => 0), 'saiu pra Naviraí corrompida'); await j.page.waitForTimeout(1500); await j.foto('b-centro1'); diz(await j.jogo(() => G.E.MUS.name) === 'proc:ruina', 'música própria do final B');
    await j.jogo(() => { G.player.yaw = Math.PI * .7; }); await j.page.waitForTimeout(300); await j.foto('b-centro2'); await hd(j, diz); await usa(j, [0, 1.5, 5.2]); diz(await fase(j, 'fita').then(() => 1, () => 0), 'a passagem leva ao fim da fita, não ao Clubex');
    await j.page.waitForTimeout(1500); await j.foto('b-fita1'); const fim = andaAte(j, () => { const R = G.L.debug; if (R.R.fim) return null; const z = G.player.pos.z - 2; return { x: R.cx(z), z }; }, { perto: .1, max: 90000 }); await j.page.waitForTimeout(16000); await j.foto('b-fita2'); diz(await fim, 'andou a fita até o carretel');
    // v1.7.0: ele interrompe, vira o Piado corrompido, e só depois da luta a fita termina (a luta de verdade é jogada em v170.mjs)
    diz((await conversa(j, () => G.L.id === 'conexao', { max: 60000 })).ok, 'ele não deixa a fita acabar'); diz((await conversa(j, () => G.L.debug.luta, { max: 90000 })).ok, 'a batalha começa'); await j.foto('b-conexao'); await j.jogo(() => { G.L.debug.b.fase = 2; G.L.debug.b.hp = .1; G.L.debug.fere(1, true); });
    diz((await conversa(j, () => G.L.id === 'fita' && !G.state.trans, { max: 90000 })).ok, 'vencer devolve para a fita'); await andaAte(j, () => { const R = G.L.debug; if (R.R.fim) return null; const z = G.player.pos.z - 2; return { x: R.cx(z), z }; }, { perto: .1, max: 60000 }); await j.page.waitForTimeout(9000); await j.foto('b-apagado'); await creditos(j, diz, 'B');
  },
  async C(j, diz) {
    await j.page.waitForTimeout(3000); await j.foto('c-janela'); diz(await fase(j, 'arquivo', 40000).then(() => 1, () => 0), 'a janela leva ao arquivo'); await j.page.waitForTimeout(800); diz(await andaAte(j, { x: 0, z: -16 }, { max: 60000 }), 'andou pelo corredor'); await j.foto('c-corredor'); await andaAte(j, { x: 0, z: -35 }, { perto: .6, max: 60000 }); await j.foto('c-sala');
    await andaAte(j, { x: -1.5, z: -36 }, { perto: .4 }); await usa(j, [-2.6, .9, -36]); diz(await j.jogo(() => G.L.debug.R.fita), 'pegou a fita em branco'); await andaAte(j, { x: -.9, z: -36.4 }, { perto: .4 }); await usa(j, [0, 1.2, -37.6]); diz(await j.jogo(() => G.L.debug.R.posta), 'pôs na câmera');
    await andaAte(j, { x: -1.1, z: -38.8 }, { perto: .4 }); await usa(j, [0, .6, -40.2]); diz(await j.jogo(() => G.L.debug.R.gravando), 'sentou'); await j.page.waitForTimeout(3200); await j.foto('c-ele'); await conversa(j, () => G.L.debug.R.voz !== null, { escolhas: [2], max: 20000 }); await creditos(j, diz, 'C');
  },
};
async function hd(j, diz) {
  await j.jogo(() => { const h = G.L.debug.hd.position; G.player.pos.set(h.x + .6, 0, h.z + 1.5); }); const p = await j.jogo(() => { const h = G.L.debug.hd.position; return [h.x, 1.2, h.z]; }); await j.page.waitForTimeout(300); await j.foto('hd'); await usa(j, p);
  const r = await conversa(j, () => G.L.debug.R.portal && !G.state.cine && !G.state.dlg, { max: 60000 }); diz(r.ok && r.falas.length >= 3, `Homem-Distinto falou (${r.falas.length}) e a passagem abriu`); await j.jogo(() => G.player.pos.set(0, 0, 7.4)); await j.page.waitForTimeout(300);
}
async function creditos(j, diz, F) { diz(await ate(j, () => G.state.ended, 45000), 'a campanha terminou'); await j.page.waitForTimeout(1500); await j.foto(F.toLowerCase() + '-fim'); diz(await j.jogo(F => JSON.parse(localStorage.getItem('registro1367-finais') || '[]').includes(F), F), `final ${F} registrado`); diz(!(await j.jogo(() => localStorage.getItem('registro1367-save-1'))), 'save da campanha encerrado'); }
for (const n of quais) {
  const F = n.length === 1, save = F ? { fase: 'casa', noticed: 0, clues: {}, penas: 0, flags: { final: n, centro: Q, t: 1 } } : { fase: n, flags: { centro: { st: 0, found: {} }, aulas: n === 'pizzaria' ? { vitor: 1 } : undefined, t: 1 } };
  const j = await abre({ q: 'debug', tela, save, meta }); const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + n + ': ' + t); };
  try { await j.continua(); await fase(j, save.fase); await T[n](j, diz); } catch (e) { diz(false, e.message.split('\n')[0]); await j.foto('erro-' + n).catch(() => {}); }
  diz(!j.erros.length, 'sem erros no console ' + [...new Set(j.erros)].slice(0, 4).join(' | ')); await j.fecha();
}
console.log(falhas ? falhas + ' falha(s)' : 'tudo ok'); process.exit(falhas ? 1 : 0);
