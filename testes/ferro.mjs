// Alma de Ferro e Pesadelo, jogados: node ferro.mjs [pego|fechou|luta|novo|pesadelo|normal]
import { abre } from './apoio.mjs';
const q = process.argv[2] || 'pego'; let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + q + ': ' + t); if (!c) ruim++; };
const META = { zerou: 1, moedas: 12, ferroQuedas: 0 }, sv = j => j.jogo(() => localStorage.getItem('registro1367-save-1')), meta = j => j.jogo(() => JSON.parse(localStorage.getItem('registro1367-meta')));
const flags = { ferro: 1, t: 125, centro: {} }, opcoes = q === 'pesadelo' ? { dif: 'pesadelo' } : {};
const fimTela = j => j.jogo(() => { const e = document.getElementById('fimFerro'); return e ? e.innerText : ''; });
async function persegue(j) { await j.jogo(() => { G.L.debug.startChase(); }); }
if (q === 'pego') {
  const j = await abre({ save: { fase: 'amarelas', noticed: 0, clues: {}, penas: 0, flags }, meta: META }); await j.continua(); diz(await j.jogo(() => G.E.ferro()), 'campanha de ferro continuada'); diz(await j.jogo(() => document.getElementById('seloFerro').style.display) === 'block', 'selo na tela');
  await persegue(j); diz(JSON.parse(await sv(j)).flags.perigo === 'perseguição', 'o save marca o perigo'); await j.espera(() => G.state.fitaMorta, 45000); diz(await sv(j) === null, 'o save some no instante da derrota');
  await j.espera(() => document.getElementById('fimFerro'), 8000); const t = await fimTela(j); diz(/Passarex te pegou/.test(t) && /2:/.test(t), 'tela final: ' + t.replace(/\s+/g, ' ').slice(0, 110)); await j.foto('ferro-fim');
  await j.page.click('#fimFerro button'); await j.page.waitForTimeout(1500); diz(!(await fimTela(j)), 'voltou ao menu'); diz(!(await j.jogo(() => { const c = document.querySelector('#start [data-k="cont"]'); return c && c.offsetParent !== null; })), 'sem CONTINUAR no menu'); const m = await meta(j); diz(m.moedas === 12 && m.ferroQuedas === 1, 'moedas ficam, queda contada (' + m.ferroQuedas + ')'); diz(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha();
}
if (q === 'fechou') {
  const j = await abre({ save: { fase: 'amarelas', noticed: 0, clues: {}, penas: 0, flags }, meta: META }); await j.continua(); await persegue(j); await j.page.waitForTimeout(800);
  await j.page.reload(); await j.page.waitForFunction(() => window.G && G.L); await j.page.evaluate(() => { document.querySelector('#start [data-k="cont"]').click(); const b = document.querySelector('#start .sm-slot.ativo [data-k^="sl:c:"]') || document.querySelector('#start [data-k^="sl:c:"]'); b && b.click(); }); await j.espera(() => document.getElementById('fimFerro'), 12000); diz(/fechou a fita/.test(await fimTela(j)), 'fechar no meio da perseguição acaba a campanha'); diz(await sv(j) === null, 'save apagado'); diz(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha();
}
if (q === 'novo') {   // o botão do menu liga o modo, e NOVO JOGO começa de ferro; sem o modo, a derrota não apaga nada
  const j = await abre({ meta: META, }); await j.page.evaluate(() => { const b = [...document.querySelectorAll('#start [data-k]')].find(b => /novo/i.test(b.dataset.k + b.textContent)); b.click(); }); await j.page.waitForTimeout(800); await j.page.evaluate(() => { const b = document.querySelector('#start .sm-slot [data-k^="sl:n:"]'); b && b.click(); }); await j.page.waitForTimeout(500); await j.page.evaluate(() => document.querySelector('#start [data-k="df:ferro"]').click()); await j.page.waitForTimeout(800);   // v1.1: escolhe a campanha · v1.7.0: e a dificuldade
  if (!(await j.jogo(() => G.state.started))) await j.page.evaluate(() => { const b = [...document.querySelectorAll('button')].find(b => b.offsetParent && /COMEÇAR|SIM|NOVO JOGO|APAGAR/i.test(b.textContent)); b && b.click(); });
  await j.espera(() => G.state.started, 30000); diz(await j.jogo(() => G.state.flags.ferro === 1 && G.E.ferro()), 'NOVO JOGO em Alma de Ferro começa de ferro'); await j.jogo(() => { G.state.flags.ferro = 0; }); diz(await j.jogo(() => G.E.derrota('pego') === false && !G.state.fitaMorta), 'fora do modo, derrota não apaga a campanha'); diz(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha();
}
if (['luta', 'pesadelo', 'normal'].includes(q)) {
  const j = await abre({ save: { fase: 'centro', noticed: 0, clues: {}, penas: 0, flags: { ...flags, ferro: q === 'luta' ? 1 : 0, centro: { st: 2 } } }, meta: META, opcoes }); await j.continua(); await j.page.waitForTimeout(1500); await j.jogo(() => { G.E.dlgFechar(); window.__lut = G.L.debug.lutar(); window.__lut.then(() => window.__fimLuta = 1); }); await j.espera(() => G.E.bossDebug, 8000);
  const g = () => j.jogo(() => { const s = G.E.bossDebug.get(); return { hp: s.P.hp, st: s.state, bh: s.B.max }; }); const a = await g(); diz(a.hp === (q === 'normal' ? 6 : 3), 'corações: ' + a.hp + ' · chefe com ' + a.bh); await j.foto('luta-' + q); for (let i = 0; i < 12 && (await g()).st === 'intro'; i++) { await j.page.keyboard.press('Space'); await j.page.waitForTimeout(400); }
  diz((await g()).st === 'luta', 'a luta começou com ESPAÇO');
  if (q === 'normal') { await j.page.keyboard.down('KeyD'); await j.page.waitForTimeout(900); await j.page.keyboard.up('KeyD'); const x = await j.jogo(() => G.E.bossDebug.get().P.x); diz(x > 90, 'anda na luta (x ' + x.toFixed(0) + ')'); await j.jogo(() => G.E.bossDebug.win()); await j.espera(() => G.E.bossDebug.get().state === 'ganhou', 8000); await j.foto('luta-nocaute'); for (let i = 0; i < 20 && !(await j.jogo(() => window.__fimLuta)); i++) { await j.page.keyboard.press('Space'); await j.page.waitForTimeout(500); } diz(await j.jogo(() => !!window.__fimLuta && !G.state.painting), 'nocaute fecha a luta e a história segue'); }
  else { await j.page.keyboard.down('KeyD'); await j.espera(() => G.E.bossDebug.get().state === 'perdeu', 45000); await j.page.keyboard.up('KeyD'); await j.page.waitForTimeout(700); await j.foto('luta-perdeu-' + q);
    if (q === 'luta') { diz(await sv(j) === null, 'perder a luta apaga o save na hora'); await j.espera(() => document.getElementById('fimFerro'), 9000); diz(/caiu na luta/.test(await fimTela(j)), 'motivo certo'); await j.foto('ferro-luta'); }
    else { await j.espera(() => ['intro', 'luta'].includes(G.E.bossDebug.get().state), 12000); const b = await g(); diz(b.hp === 3 && b.bh === a.bh, 'no Pesadelo a segunda tentativa não facilita (' + b.hp + ' corações, chefe ' + b.bh + ')'); } }
  diz(!j.erros.length, 'sem erros ' + j.erros.slice(0, 3)); await j.fecha();
}
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
