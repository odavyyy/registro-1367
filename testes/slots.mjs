// Três slots de campanha (v1.2): migração do save antigo, campanhas independentes, sobrescrever com confirmação,
// meta global intacta e Alma de Ferro só apagando o slot ativo.   node slots.mjs   (TOQUE=1 como celular · EN=1 em inglês)
import { abre, servidor, ANGLE } from './apoio.mjs'; import { chromium } from 'playwright-core';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const srv = await servidor(), nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', ANGLE, '--ignore-gpu-blocklist', '--mute-audio'] });
const TOQUE = !!process.env.TOQUE, EN = !!process.env.EN;
const meta = { tut: { basico: 1 }, tutor: { basico: 1 }, coins: { a: 1, b: 1 }, conq: { fita: 1, penas: 1 }, owned: { voce: 1, bone: 1, skinx: 1 }, inv: { espeto: 2 }, diario: { on: true, vistos: { vitor: 1 }, lidos: {} }, zerou: true };
const abrir = (o = {}) => abre({ srv, nav, meta, ...(TOQUE ? { toque: true, tela: { width: 844, height: 390 } } : {}), ...(EN ? { locale: 'en-US' } : {}), ...o });
const SV = (fase, extra = {}) => ({ fase, noticed: 0, clues: {}, penas: 0, flags: {}, pos: null, t: 1700000000000, ...extra });
const S1 = SV('casa', { t: 1700000001000 }), S2 = SV('colinas', { penas: 2, flags: { t: 75 }, t: 1700000002000 }), S3 = SV('amarelas', { penas: 1, flags: { t: 30 }, t: 1700000003000 });
const cru = j => j.jogo(() => [1, 2, 3].map(n => localStorage.getItem('registro1367-save-' + n)));
const metaCrua = j => j.jogo(() => { const m = JSON.parse(localStorage.getItem('registro1367-meta')); return JSON.stringify(['coins', 'conq', 'owned', 'inv', 'skin', 'zerou'].map(k => m[k]).concat([m.diario.vistos.vitor, m.diario.on])); });   // o diário ganha uma página ao entrar num capítulo: isso é do jogo, não do slot
const semear = (j, saves, slot) => j.jogo(([sv, sl]) => { for (const k of ['registro1367-save', 'registro1367-slot']) localStorage.removeItem(k); [1, 2, 3].forEach(n => localStorage.removeItem('registro1367-save-' + n)); sv.forEach((s, i) => s && localStorage.setItem('registro1367-save-' + (i + 1), JSON.stringify(s))); if (sl) localStorage.setItem('registro1367-slot', String(sl)); }, [saves, slot]);
const recarrega = async j => { await j.page.reload({ waitUntil: 'load' }); await j.espera(() => window.G && G.L && document.querySelector('#start [data-k]')); };
// clica como uma pessoa: toque no celular, clique no resto (sem tocar no mouse/teclado de verdade)
const clica = async (j, k) => { const sel = `#start [data-k="${k}"]`; await j.espera(s => document.querySelector(s), 8000, sel); if (TOQUE) await j.page.locator(sel).tap(); else await j.jogo(s => document.querySelector(s).click(), sel); };
const cartoes = j => j.jogo(() => [...document.querySelectorAll('#start .sm-slot')].map(li => ({ n: +li.dataset.slot, txt: li.innerText, ks: [...li.querySelectorAll('button')].map(b => b.dataset.k) })));
const erros = (j, t) => { if (j.erros.length) diz(false, t + ': ' + j.erros[0]); };

// 1) migração do save antigo
{ const j = await abrir({ save: S2 });   // o apoio grava a chave ANTIGA antes do jogo carregar
  const r = await j.jogo(() => ({ velho: localStorage.getItem('registro1367-save'), s1: localStorage.getItem('registro1367-save-1'), slot: localStorage.getItem('registro1367-slot') }));
  diz(r.velho === null && JSON.stringify(JSON.parse(r.s1)) === JSON.stringify(S2) && r.slot === '1', 'migração: save antigo foi pro slot 1 idêntico e a chave antiga saiu');
  diz((await cru(j))[1] === null && (await cru(j))[2] === null, 'migração: slots 2 e 3 continuam vazios');
  // uma chave antiga que reaparece (build velho em cache) não ressuscita nem sobrescreve nada
  await j.jogo(s => { localStorage.setItem('registro1367-save', s); localStorage.removeItem('registro1367-save-1'); }, JSON.stringify(S3)); await recarrega(j);
  diz((await cru(j))[0] === null, 'migração: não roda de novo depois de feita (save apagado não ressuscita)');
  await j.jogo(() => localStorage.removeItem('registro1367-save')); erros(j, 'migração'); await j.fecha(); }
{ // se a cópia não puder ser gravada, a chave antiga fica intacta
  const j = await abrir({ save: S2, antes: () => { const o = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (k === 'registro1367-save-1') return; return o.call(this, k, v); }; } });
  const r = await j.jogo(() => ({ velho: localStorage.getItem('registro1367-save'), s1: localStorage.getItem('registro1367-save-1') }));
  diz(r.s1 === null && r.velho && JSON.stringify(JSON.parse(r.velho)) === JSON.stringify(S2), 'migração: se a conferência falha, a chave antiga é mantida'); erros(j, 'migração falha'); await j.fecha(); }
{ // slot 1 já existe + chave antiga: não sobrescreve o slot
  const j = await abrir({}); await semear(j, [S1, null, null], 1); await j.jogo(s => { localStorage.setItem('registro1367-save', s); localStorage.removeItem('registro1367-slotmig'); }, JSON.stringify(S3)); await recarrega(j);
  diz(JSON.parse((await cru(j))[0]).fase === 'casa', 'migração: slot 1 existente nunca é sobrescrito pela chave antiga'); await j.fecha(); }

// 2) três campanhas independentes
{ const j = await abrir({}); await semear(j, [S1, S2, S3], 1); const m0 = await metaCrua(j); await recarrega(j);
  const c = await cartoes(j); diz(c.length === 0, 'menu: os cartões só aparecem depois de NOVO JOGO / CONTINUAR');
  await clica(j, 'cont'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000);
  const cs = await cartoes(j);
  diz(cs.length === 3 && cs.every(x => x.ks.length === 4), 'CONTINUAR com 3 saves abre 3 cartões, cada um com Continuar, Sobrescrever, Exportar e Importar');
  diz(/Cap\. 2\/14|Ch\. 2\/14/.test(cs[1].txt) && /2\/3/.test(cs[1].txt) && /1:15/.test(cs[1].txt) && /2023/.test(cs[1].txt), 'cartão do slot 2 mostra capítulo, penas, tempo e data: ' + JSON.stringify(cs[1].txt.replace(/\n+/g, ' | ')));
  if (EN) diz(/CAMPAIGN 2/i.test(cs[1].txt) && /Continue/i.test(cs[1].txt) && /Overwrite/i.test(cs[1].txt) && /Progress 14%/.test(cs[1].txt), 'inglês: cartão traduzido (' + cs[1].txt.replace(/\n+/g, ' | ') + ')');
  await j.foto('slots' + (TOQUE ? '-cel' : EN ? '-en' : ''));
  const antes = await cru(j);
  await clica(j, 'sl:c:2'); await j.espera(() => G.state.started, 30000);
  diz(await j.jogo(() => G.L.id === 'colinas' && G.state.penas === 2 && localStorage.getItem('registro1367-slot') === '2'), 'slot 2 carrega a própria campanha (colinas, 2 penas) e vira o slot ativo');
  await j.jogo(() => { G.state.penas = 3; G.E.save(); });
  let d = await cru(j); diz(JSON.parse(d[1]).penas === 3 && d[0] === antes[0] && d[2] === antes[2], 'gravar no slot 2 não mexe nos slots 1 e 3');
  await j.jogo(() => G.E.voltarMenu()); await j.espera(() => !G.state.started);
  await clica(j, 'cont'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000);
  await clica(j, 'sl:c:3'); await j.espera(() => G.state.started, 30000);
  diz(await j.jogo(() => G.L.id === 'amarelas' && G.state.penas === 1 && localStorage.getItem('registro1367-slot') === '3'), 'slot 3 carrega a campanha dele (amarelas, 1 pena)');
  await j.jogo(() => { G.state.penas = 2; G.E.save(); }); d = await cru(j);
  diz(JSON.parse(d[2]).penas === 2 && JSON.parse(d[1]).penas === 3 && d[0] === antes[0], 'cada slot guardou o seu: 1 intacto, 2 com 3 penas, 3 com 2 penas');
  diz(await metaCrua(j) === m0, 'meta global (moedas, conquistas, skins, inventário, diário) intacta ao alternar campanhas'); erros(j, 'três campanhas'); await j.fecha(); }

// 3) sobrescrever pede confirmação; cancelar não apaga; Nova campanha só em slot vazio
{ const j = await abrir({}); await semear(j, [S1, S2, null], 2); const m0 = await metaCrua(j); await recarrega(j);
  await clica(j, 'novo'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000);
  const cs = await cartoes(j); diz(cs[2].ks[0] === 'sl:n:3' && cs[2].ks.join() === 'sl:n:3,sl:i:3' && /vazio|empty/.test(cs[2].txt), 'slot vazio mostra só "Nova campanha" e "Importar"');
  const antes = await cru(j);
  await clica(j, 'sl:o:2'); await j.espera(() => document.querySelector('#start [data-k="sl:y:2"]'), 5000);
  diz(!(await j.jogo(() => G.state.started)) && JSON.stringify(await cru(j)) === JSON.stringify(antes), 'Sobrescrever só pergunta: nada foi apagado nem iniciado');
  diz(await j.jogo(() => document.querySelector('#start button.on').dataset.k === 'sl:x:2'), 'o foco da confirmação cai em Cancelar');
  await clica(j, 'sl:x:2'); await j.espera(() => document.querySelector('#start [data-k="sl:o:2"]'), 5000);
  diz(!(await j.jogo(() => G.state.started)) && JSON.stringify(await cru(j)) === JSON.stringify(antes), 'Cancelar volta ao cartão sem alterar nada');
  if (!TOQUE) { // teclado: Enter em Sobrescrever e Enter de novo = Cancelar (nunca apaga com dois Enter)
    await j.jogo(() => { const b = document.querySelector('#start [data-k="sl:o:2"]'); b.dispatchEvent(new MouseEvent('mouseenter')); });
    await j.page.keyboard.press('Enter'); await j.espera(() => document.querySelector('#start [data-k="sl:y:2"]'), 5000); await j.page.keyboard.press('Enter');
    await j.espera(() => document.querySelector('#start [data-k="sl:o:2"]'), 5000); diz(JSON.stringify(await cru(j)) === JSON.stringify(antes) && !(await j.jogo(() => G.state.started)), 'teclado: Enter, Enter não sobrescreve (cai em Cancelar)');
    await j.page.keyboard.press('ArrowDown');   // sai de Sobrescrever pra VOLTAR/outro e prova que o Esc volta ao menu
    await j.page.keyboard.press('Escape'); await j.espera(() => document.querySelector('#start [data-k="cont"]'), 5000); diz(true, 'teclado: Esc volta ao menu principal');
    await clica(j, 'novo'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000); }
  await clica(j, 'sl:o:2'); await j.espera(() => document.querySelector('#start [data-k="sl:y:2"]'), 5000); await clica(j, 'sl:y:2'); await j.espera(() => document.querySelector('#start [data-k="df:normal"]'), 5000); diz(JSON.stringify(await cru(j)) === JSON.stringify(antes), 'a dificuldade é perguntada antes de apagar qualquer coisa'); await clica(j, 'df:normal'); await j.espera(() => G.state.started, 30000);
  const d = await cru(j);
  diz(await j.jogo(() => G.L.id === 'casa' && G.state.penas === 0 && localStorage.getItem('registro1367-slot') === '2'), 'confirmar: slot 2 recomeça do zero (casa, 0 penas)');
  diz(JSON.parse(d[1]).fase === 'casa' && d[0] === antes[0] && d[2] === null, 'só o slot 2 foi substituído; o slot 1 ficou idêntico e o 3 vazio');
  diz(await metaCrua(j) === m0, 'meta intacta depois de sobrescrever');
  await j.jogo(() => G.E.voltarMenu()); await j.espera(() => !G.state.started);
  await clica(j, 'novo'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000); await clica(j, 'sl:n:3'); await j.espera(() => document.querySelector('#start [data-k="df:normal"]'), 5000); await clica(j, 'df:normal'); await j.espera(() => G.state.started, 30000);
  const e = await cru(j); diz(e[2] && JSON.parse(e[2]).fase === 'casa' && e[0] === antes[0], 'Nova campanha no slot 3 grava só no slot 3'); erros(j, 'sobrescrever'); await j.fecha(); }

// 4) CONTINUAR sempre abre a tela de slots (v1.1); repetição de capítulo não grava
{ const j = await abrir({}); await semear(j, [null, S2, null], 2); await recarrega(j);
  await clica(j, 'cont'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000); await clica(j, 'sl:c:2'); await j.espera(() => G.state.started, 30000); diz(await j.jogo(() => G.L.id === 'colinas'), 'CONTINUAR abre os slots e o slot 2 entra nele'); await j.fecha(); }
{ const j = await abrir({ save: S3, meta: { ...meta, caps: { colinas: 1 } } }); const antes = await cru(j);
  await clica(j, 'cap'); await j.espera(() => document.querySelector('#faseList [data-c="colinas"]'), 10000); await j.jogo(() => document.querySelector('#faseList [data-c="colinas"]').click());
  await j.espera(() => G.state.started && G.L.id === 'colinas', 30000); await j.jogo(() => { G.E.save(); G.state.penas = 3; G.E.save(); }); await j.page.waitForTimeout(300);
  diz(JSON.stringify(await cru(j)) === JSON.stringify(antes) && await j.jogo(() => localStorage.getItem('registro1367-save')) === null, 'repetir capítulo (pelo menu Capítulos) não grava em nenhum slot'); erros(j, 'repetição'); await j.fecha(); }

// 5) Alma de Ferro apaga só o slot ativo; o fim da campanha também (E.clearSave)
{ const j = await abrir({}); const F2 = SV('colinas', { flags: { ferro: 1, t: 10 }, t: 1700000009000 }); await semear(j, [S1, F2, S3], 2); await recarrega(j);
  const m0 = await metaCrua(j), antes = await cru(j);
  await clica(j, 'cont'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000); await clica(j, 'sl:c:2'); await j.espera(() => G.state.started, 30000);
  diz(await j.jogo(() => G.E.ferro()), 'campanha do slot 2 está em Alma de Ferro');
  await j.jogo(() => G.E.derrota('pego', 600000)); await j.page.waitForTimeout(200);
  const d = await cru(j); diz(d[1] === null && d[0] === antes[0] && d[2] === antes[2], 'Alma de Ferro: derrota apaga só o slot 2 (1 e 3 intactos)');
  diz(await j.jogo(() => localStorage.getItem('registro1367-slot') === '2') && await metaCrua(j) === m0, 'meta (conquistas, skins, moedas, inventário) intacta após a derrota');
  await j.fecha(); }
{ const j = await abrir({}); await semear(j, [S1, S2, S3], 3); await recarrega(j); await clica(j, 'cont'); await j.espera(() => document.querySelectorAll('#start .sm-slot').length === 3, 5000); await clica(j, 'sl:c:3'); await j.espera(() => G.state.started, 30000);
  await j.jogo(() => G.E.clearSave()); const d = await cru(j); diz(d[2] === null && !!d[0] && !!d[1], 'fim da campanha (E.clearSave) apaga só o slot ativo'); erros(j, 'ferro/fim'); await j.fecha(); }

await nav.close(); srv.fecha(); console.log(ruim ? ruim + ' falha(s)' : 'tudo ok'); process.exit(ruim ? 1 : 0);
