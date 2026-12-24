// A Vila do Precipício (v1.8.0): descer, falar com todo mundo, as cinco missões até o fim, o outro lado do boné, colisões e a volta.   node vilarejo.mjs [toque] [en]
import { jogo } from './relogio.mjs';
const toque = process.argv.includes('toque'), en = process.argv.includes('en'); let ruim = 0; const ok = (c, m) => { if (!c) ruim++; console.log(c ? 'ok   ' : 'FALHA', m); };
const Q = { st: 1, found: { praca: 1, pobreza: 1, if: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, sjLevado: 1, mata: 2 };
const j = await jogo({ q: 'debug' + (toque ? '&touch' : ''), toque, locale: en ? 'en-US' : 'pt-BR', ...(toque ? { tela: { width: 844, height: 390 } } : {}), save: { fase: 'floresta', noticed: 0, clues: {}, penas: 0, flags: { centro: Q, t: 1, modo: 'normal' } } });
await j.comeca(true); await j.passo(2);
await j.jogo(() => {
  // mira num objeto de verdade: põe o jogador num ponto livre perto dele, olha e vê se o jogo oferece o texto
  window.vaiPara = (re, dist = 1.9) => { const E = G.E, P = G.player, V = G.E.scene.position.constructor; for (const o of G.L.interactables) { let t = ''; try { t = o.userData.it.label(); } catch (e) {} if (!re.test(t)) continue; o.updateMatrixWorld(true); const p = o.getWorldPosition(new V());
    for (const d of [dist, dist - .5, dist + .5, dist - .9]) for (let a = 0; a < 24; a++) { const an = a / 24 * 6.283, x = p.x + Math.sin(an) * d, z = p.z + Math.cos(an) * d; if (E.blocked(x, z)) continue; P.pos.set(x, 0, z); passo(8); P.yaw = Math.atan2(-(p.x - x), -(p.z - z)); P.pitch = Math.atan2(p.y - E.camera.position.y, d); passo(3); const h = document.getElementById('prompt').textContent; if (E.temAlvo() && re.test(o.userData.it.label()) && G.E.L === G.L) { window.__alvo = h; return true; } } } return false; };
  window.aperta = () => { const b = document.getElementById('bAct'); if (document.body.classList.contains('touch') && b) b.dispatchEvent(new Event('touchstart', { cancelable: true, bubbles: true })); else toca('KeyE'); passo(2); };
});
// conversa até acabar; escolhe a opção pedida quando houver pergunta
const fala = async (esc = 0) => { const l = []; for (let i = 0; i < 400; i++) { const e = await j.jogo(async esc => { const S = G.state; if (S.choosing) { toca('Digit' + (esc + 1)); passo(3); await 0; await 0; return 'esc'; } if (S.dlg) { const t = document.querySelector('#dlg .q').textContent; G.E.dlgNext(); passo(2); await 0; return t; } passo(6); for (let k = 0; k < 6; k++) await 0; return S.cine || S.dlg || S.choosing ? 'cena' : ''; }, esc); if (e) l.push(e); else if (l.length && !await j.jogo(async () => { for (let k = 0; k < 4; k++) { passo(4); await new Promise(r => setTimeout(r, 0)); } return !!(G.state.dlg || G.state.choosing || G.state.cine); })) break; else if (i > 12 && !l.length) break; } return l; };
const usa = async (re, esc) => { const a = await j.jogo(s => vaiPara(new RegExp(s)), re.source); if (!a) return null; await j.jogo(() => aperta()); return fala(esc); };
const q = id => j.jogo(id => G.L.debug.V.q[id] || 0, id), espera = async (f, s = 12) => { for (let i = 0; i < s * 4; i++) { if (await j.jogo(f)) return true; await j.passo(.25); await j.page.waitForTimeout(5); } return false; };
const D = en ? { desce: /rope ladder down/i, sobe: /up the rope/i, com: /Talk to.*/ } : { desce: /Descer a escada/, sobe: /Subir a escada/ };

ok(await j.jogo(() => vaiPara(/Descer a escada/)), 'a escada do mirante responde'); await j.jogo(() => aperta());
ok(await espera(() => G.L.id === 'vilarejo' && !G.state.trans), 'desceu até a vila'); for (let i = 0; i < 40 && await j.jogo(() => !!G.state.cine); i++) await j.passo(1); ok(await j.jogo(() => !G.state.cine), 'a cena de chegada acaba'); await j.passo(3);
const p0 = await j.jogo(() => [G.player.pos.x, G.player.pos.z]);
// alcance: dá pra andar até perto de todo mundo e de tudo
const alv = await j.jogo(([x, z]) => { const d = G.L.debug, t = [['escada', -20.7, 0, 1.6], ['sigma', d.SIG.x, d.SIG.z, 2.4], ['porta da casa', -10.5, 11, 1], ['colher', 16.6, -.2, 1.8], ...Object.entries(d.G).map(([k, g]) => [k, g.position.x, g.position.z, 2.3]), ...d.PEDS.map((o, i) => ['pedrinha ' + i, o.g.position.x, o.g.position.z, 1.4]), ...d.PER.map((o, i) => ['peruca ' + i, o[0], o[1], 1.2]), ...G.L.group.children.filter(o => o.userData.moeda).map((o, i) => ['moeda ' + i, o.position.x, o.position.z, .8])]; const r = alcanca(x, z, t.map(v => v.slice(1)), .2, 45); return t.filter((v, i) => !r[i]).map(v => v[0]); }, p0); ok(!alv.length, 'tudo ao alcance ' + alv.join(', '));
ok(await j.jogo(() => { const B = G.E.blocked; return B(-22.5, 0) && B(25, 0) && B(0, 25) && B(0, -25) && B(14.5, 11.6) && B(-10.5, 13.6) && B(-3.6, 12.4) && B(0, 0) && B(0, -10.4); }), 'paredão, bordas, prisão, casa, Sigma, monumento e balcão são sólidos');
ok(await j.jogo(([x, z]) => { const m = [[-17, 3.6], [9.6, -7], [-2, -12.6], [16.4, 4.6], [1.4, 15.4]]; return alcanca(x, z, m.map(q => [...q, .8]), .2, 45).every(Boolean); }, p0), 'as cinco moedas ao alcance');
const N = { batata: /Falar com o Batata/, sigma: /Falar com o Sigma/, ourico: /Falar com o Ouriço/, funga: /Falar com a Funga/, grizelda: /Falar com a Grizelda/, nabuco: /Falar com o Nabuco/, osso: /Falar com o Esquel/, guarda: /Guarda Gorgulho/, fiscal: /Goblin dos Impostos/, jerualdo: /Jerualdo/, pingo: /Falar com o Pingo/ };
for (const [k, re] of Object.entries(N)) { const l = await usa(re, 1); ok(l && l.length, 'conversa: ' + k + ' ' + JSON.stringify(l && [...new Set(l)])); }
for (const re of [/Monumento/, /correio/]) ok((await usa(re) || []).length, 'lê: ' + re.source);
// recusar não quebra nada
await usa(N.batata, 1); ok(await q('pat') === 0, 'recusar deixa a missão para depois');
const ate = async (re, id, n) => { for (let i = 0; i < 4 && await q(id) !== n; i++) await usa(re, 0); return await q(id) === n; };
// 1 paternidade
ok(await ate(N.batata, 'pat', 1), 'exame: pedido aceito'); ok(await j.jogo(() => /escova/.test(G.L.objetivo()) && !!G.L.hint().target), 'objetivo e dica aparecem');
ok(await j.jogo(() => vaiPara(/Entrar na casa do Mago/)), 'porta da casa'); await j.jogo(() => aperta()); await j.passo(1.2); ok(await j.jogo(() => !!G.L.debug.I.dentro() && !G.E.blocked(G.player.pos.x, G.player.pos.z)), 'entrou na casa');
await usa(/escova de cabelo/); ok(await q('pat') === 2, 'pegou a escova'); for (const re of [/Cartaz/, /Receita/, /Baú/, /cama do Mago/]) ok((await usa(re) || []).length, 'dentro: ' + re.source);
ok(await j.jogo(() => { const a = G.E.boneNaCabeca(); G.L.onCap(); passo(5); return a === G.E.boneNaCabeca(); }), 'dentro de casa o boné não vira'); ok(await j.jogo(() => vaiPara(/^\[E\] Sair/)), 'porta de saída'); await j.jogo(() => aperta()); await j.passo(1.2); ok(await j.jogo(() => !G.L.debug.I.dentro() && !G.E.blocked(G.player.pos.x, G.player.pos.z)), 'saiu da casa');
ok(await ate(N.nabuco, 'pat', 3), 'Nabuco faz o exame'); ok(await ate(N.batata, 'pat', 9), 'exame entregue'); ok(await j.jogo(() => !!G.E.META.inv.certidao), 'ganhou a certidão');
// 2 pedrinhas
ok(await ate(N.sigma, 'ped', 1), 'pedrinhas: aceito'); for (let i = 0; i < 3; i++) { ok(await j.jogo(() => vaiPara(/Pedrinha/)), 'achou pedrinha ' + (i + 1)); await j.jogo(() => aperta()); await j.passo(1); } ok(await ate(N.sigma, 'ped', 9), 'Sigma levitou e a missão fechou'); ok(await j.jogo(() => Math.abs(G.L.group.getObjectById ? 0 : 0) === 0 && !G.state.cine), 'a cena do Sigma devolveu o controle');
// 3 fofoca
ok(await ate(N.ourico, 'fof', 1), 'fofoca: aceita'); ok(await ate(N.funga, 'fof', 2), 'Funga entendeu errado'); ok(await ate(N.osso, 'fof', 3), 'Esquelêncio entendeu pior'); ok(await ate(N.guarda, 'fof', 4), 'o guarda deu o alarme'); ok(await ate(N.ourico, 'fof', 9), 'fofoca concluída');
// 4 colher
ok(await ate(N.jerualdo, 'col', 1), 'plano: aceito'); await usa(/Colher de pau/); ok(await q('col') === 2, 'pegou a colher'); ok(await ate(N.jerualdo, 'col', 9), 'a grande fuga'); ok(await j.jogo(() => G.L.debug.G.jerualdo.position.x > 15 && G.L.debug.G.jerualdo.visible && G.L.debug.G.jerualdo.position.y === 0), 'Jerualdo na cela do lado'); ok((await usa(N.jerualdo) || []).length, 'e ainda dá pra falar com ele');
// 5 peruca
ok(await ate(N.grizelda, 'per', 1), 'peruca: aceita'); for (let i = 0; i < 2; i++) { await j.jogo(() => { const d = G.L.debug.per.position; G.player.pos.set(d.x + 1.5, 0, d.z + .5); passo(4); }); ok(await j.jogo(i => G.L.debug.pel.i === i + 1, i), 'a peruca fugiu ' + (i + 1)); await j.passo(3); } await usa(/Pegar a peruca/); ok(await q('per') === 2, 'pegou a peruca'); ok(await ate(N.osso, 'per', 9), 'Esquelêncio de cabelo');
ok(await j.jogo(() => !!G.E.META.conq.vilarejo && ['pedraSigma', 'cracha', 'pente'].every(k => G.E.META.inv[k])), 'conquista e lembranças'); await usa(N.fiscal); ok(await j.jogo(() => G.L.debug.V.honra === 1), 'o fiscal isenta você');
// o outro lado do boné
const vis = () => j.jogo(() => { const d = G.L.debug.OL; return { dim: d.dim(), na: !!G.E.boneNaCabeca() }; });
await j.jogo(() => { G.player.pos.set(-8, 0, 6); passo(40); toca('KeyQ'); passo(50); }); let v = await vis(); ok(v.dim && v.na, 'Q vira o boné na vila'); ok(await j.jogo(() => ['batata', 'ourico'].every(k => { const c = G.L.debug.G[k].children.filter(o => o.visible); return c.length === 1 && c[0] !== G.L.debug.G[k].userData.m; })), 'Batata e Ouriço com o outro corpo');
for (const k of ['sigma', 'batata', 'ourico']) ok((await usa(N[k]) || []).length, 'fala do outro lado: ' + k);
await j.jogo(() => { G.player.pos.set(-8, 0, 6); passo(40); toca('KeyQ'); passo(50); }); v = await vis(); ok(!v.dim && !v.na && await j.jogo(() => ['batata', 'ourico'].every(k => { const c = G.L.debug.G[k].children.filter(o => o.visible); return c.length === 1 && c[0] === G.L.debug.G[k].userData.m; })), 'todos voltam ao normal'); for (const k of ['sigma', 'batata', 'ourico']) ok((await usa(N[k]) || []).length >= 2, 'estranha a sua cara: ' + k);
// de boné na cabeça, sobe pra floresta
await j.jogo(() => { toca('KeyQ'); passo(50); }); ok(await j.jogo(() => vaiPara(/Subir a escada/)), 'a escada de volta'); await j.jogo(() => aperta()); ok(await espera(() => G.L.id === 'floresta' && !G.state.trans), 'voltou à floresta'); await j.passo(2);
ok(await j.jogo(() => Math.hypot(G.player.pos.x - 23.8, G.player.pos.z + .9) < 1 && !G.E.blocked(G.player.pos.x, G.player.pos.z)), 'no mirante, num lugar livre'); ok(await j.jogo(() => G.L.bone.dim && G.E.boneNaCabeca()), 'o boné continua na cabeça na outra fase');
for (const re of [/Falar com o Mago/, /Falar com o Macaco/, /Pássaro das Esferas/]) ok((await usa(re) || []).length, 'outro corpo: ' + re.source); ok(await j.jogo(() => !!G.E.META.conq.outroeu), 'conquista: Que cara é essa?');
await j.jogo(() => { toca('KeyQ'); passo(50); }); ok(await j.jogo(() => !G.L.bone.dim), 'desvirou na floresta'); const lm = await usa(/Falar com o Mago/); ok(lm && lm.length >= 2, 'o Mago estranha e volta à campanha'); ok(await j.jogo(() => alcanca(23.8, -.9, [[0, 0, 1], [0, -19, 1], [0, 18, 1]], .2, 60).every(Boolean)), 'do mirante se chega ao resto da floresta');
ok(await j.jogo(() => G.state.flags.centro.mata === 2 && /Matagalé/.test(G.L.objetivo())), 'a campanha não mudou');
console.log([...new Set(j.erros)].slice(0, 5)); if (j.erros.length) ruim++; console.log(ruim ? ruim + ' com falha' : 'todas ok'); await j.fecha(); process.exit(ruim ? 1 : 0);
