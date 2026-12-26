// A história dos Acerolitos (v1.9.0): toca só no primeiro encontro, texto exato, pular no PC e no celular, e volta ao jogo.   node lenda.mjs [toque] [fotos]
import fs from 'node:fs'; import { jogo } from './relogio.mjs'; import { SAIDA } from './apoio.mjs';
const toque = process.argv.includes('toque'), fotos = process.argv.includes('fotos'); let ruim = 0; const ok = (c, m) => { if (!c) ruim++; console.log(c ? 'ok   ' : 'FALHA', m); };
const TEXTO = `Os acerolitos dizem: que isso?
Os acerolitos dizem: que isso?
Os acerolitos dizem: que nada!
Estavam andandando vários acerolitox quando a Ratabrumga os parou e os esferolopol.
Que nada!
Mas destemidos, eles a olhorrufaram e disseram:
Xis, olha o caminhanão!
Brum brum brum fez o som, uau!
Todas as esforrolilhosas da rua os emprogolavam
Pra lá e pra cá, os acerolitos continuaram.
Que isso!
Não pararam até a rata brunga desforrilhar.
Uau!
Todos ficaram impressionados
Até onde iriam os acerolitosos todos imprognosos
Aiaua uaui, que nada!
Eles caminharam estrozoides até o lestese.
Sem dúvidas, sem medos, sem segredos
Andaradando e perrilhando
Até que encontraram a zalabosta cheia de bosta
E disseram: que nada!
Não se ouvia nenhum pio
Corriam desfolados até a narradronga
Pugenose que isso mi-i-i-i-i-i-i-i-i-i-i-i-i-i-
EY-E! E-E! EY EY Ê!`;
const abre = async () => { const j = await jogo({ q: 'debug' + (toque ? '&touch' : ''), toque, tela: toque ? { width: 844, height: 390 } : { width: 1280, height: 720 }, save: { fase: 'colinas', noticed: 0, clues: {}, penas: 0, flags: { t: 1, modo: 'normal' } } }); await j.comeca(true); await j.passo(2); return j; };
const chega = j => j.jogo(async () => { const P = G.player; P.pos.set(-11.2, 0, 4); P.yaw = Math.PI / 2; P.pitch = -.15; passo(6); const t = document.getElementById('prompt').textContent; toca('KeyE'); passo(2); await 0; return t; });
const anda = (j, s = .1) => j.jogo(async s => { passo(Math.ceil(s * 30)); for (let k = 0; k < 6; k++) await 0; return { cine: !!G.state.cine, dlg: !!G.state.dlg, t: (document.querySelector('#lenda p') || {}).textContent, tela: !!document.getElementById('lenda') }; }, s);
{ const j = await abre(); ok(/Quem é você/.test(await chega(j)), 'o Rosengo responde'); ok(await j.jogo(() => G.state.dlg && /El Rosengo!/.test(document.querySelector('#dlg .q').parentNode.parentNode.textContent) || G.state.dlg), 'começa em conversa');
  const falas = []; for (let i = 0; i < 40; i++) { const e = await j.jogo(async () => { if (!G.state.dlg) return ''; passo(120); const t = document.querySelector('#dlg .t').textContent; G.E.dlgNext(); for (let k = 0; k < 6; k++) await 0; return t; }); if (!e) break; falas.push(e); } console.log('     ', falas.join(' / ')); ok(falas[0] === 'El Rosengo!' && falas[1] === 'El Rosengo! El Rosengo precisa te explicar uma história. Uma história lendária dos Acerolitos.', 'as duas falas dele, exatas');
  const partes = []; let ult = '', n = 0, maior = 0; for (let i = 0; i < 9000; i++) { const e = await anda(j, .1); if (!e.cine) break; if (await j.jogo(() => G.E.falando())) await j.page.waitForTimeout(40); /* v1.14.0: a narração tem voz, e o áudio corre no relógio de verdade */ if ((e.t || '').length < ult.length) partes.push(ult); if (e.t !== ult && fotos && e.t && e.t.length > 3) maior = e.t.length; if (fotos && e.t && e.t === ult && !e.fot && maior) { maior = 0; await j.page.waitForTimeout(260); n++; fs.mkdirSync(SAIDA, { recursive: true }); await j.page.screenshot({ path: `${SAIDA}/lenda-${toque ? 'cel-' : ''}${String(n).padStart(2, '0')}.png` }); } ult = e.t || ''; if (i === 8999) ok(false, 'a cena não acabou'); }
  if (ult) partes.push(ult); ok(partes.join('\n') === TEXTO, 'narração exata, na ordem' + (partes.join('\n') === TEXTO ? '' : '\n' + partes.join('\n')));
  await j.passo(1); ok(await j.jogo(() => !G.state.cine && !G.state.dlg && !document.getElementById('lenda') && G.state.flags.cenas.lenda === 1), 'voltou ao jogo');
  ok(await j.jogo(() => JSON.parse(localStorage.getItem('registro1367-save-1')).flags.cenas.lenda === 1), 'fica no save'); const x0 = await j.jogo(() => { const z = G.player.pos.z; tecla('KeyW', true); passo(10); tecla('KeyW', false); tecla('KeyS', true); passo(20); tecla('KeyS', false); return Math.abs(G.player.pos.z - z) + Math.abs(G.player.pos.x + 11.2); }); ok(x0 > .05, 'dá pra andar de novo');
  await chega(j); await j.passo(.5); ok(await j.jogo(() => !G.state.dlg && !G.state.cine && /ROSENGO/.test(document.getElementById('sub').textContent)), 'segunda conversa: só ¡EL ROSENGO!'); ok(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha(); }
{ const j = await abre(); await chega(j); await j.jogo(async () => { for (let k = 0; k < 8; k++) { passo(60); G.E.dlgNext(); for (let q = 0; q < 6; q++) await 0; } }); await anda(j, 6); ok((await anda(j)).tela, 'a cena está na tela');
  if (toque) { await j.jogo(() => { dispatchEvent(new Event('touchstart')); document.querySelector('.cenaPula').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 1 })); }); await j.page.waitForTimeout(500); ok(await j.jogo(() => { const r = document.querySelector('.cenaPula').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!e && !!e.closest('.cenaPula'); }), 'o botão PULAR fica por cima da cena'); } else await j.jogo(() => tecla('KeyX', true));
  await j.passo(1.2); if (!toque) await j.jogo(() => tecla('KeyX', false)); await anda(j, .5); const e = await anda(j, .3); ok(!e.cine && !e.tela, 'pular encerra na hora'); ok(await j.jogo(() => G.state.flags.cenas.lenda === 1), 'pulada também conta como vista'); ok(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha(); }
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
