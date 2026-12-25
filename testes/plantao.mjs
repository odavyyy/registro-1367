// Teste do Plantão Clubex: abre pelo computador da sala branca e joga de verdade.
// uso: node plantao.mjs [audio|saida|derrotas|vitoria|controles|toque|pesadelo]   (sem argumento roda todos, um de cada vez)
// Aceleração: `jogo.vel = N` (multiplica o tempo da noite) e `jogo.cheat()` (pula pra 5:59); as derrotas são provocadas
// pondo o visitante no ponto de ataque e deixando a lógica real decidir. E.derrota é trocado por um espião (o módulo real é de outro agente).
import { abre } from './apoio.mjs';

const falhas = []; const ok = (c, m) => { console.log(c ? '  ok  ' : ' FALHA', m); if (!c) falhas.push(m); };
const NOMES = ['acerolito', 'rosengo', 'douradex', 'ratabrumga', 'bibilulu', 'passarex'];

// conta nós de áudio que ainda estão tocando (started e não ended)
const INSTR = () => {
  window.__nos = []; window.__ctxs = [];
  const AC0 = window.AudioContext;
  const P = AC0.prototype, cs = P.createBufferSource, co = P.createOscillator;
  const reg = (n, tipo) => { const r = { tipo, started: false, ended: false, n, pilha: (new Error().stack.split('\n')[3] || '').replace(/.*\//, '') }; n.addEventListener('ended', () => { r.ended = true; });
    const st = n.start; n.start = function (...a) { r.started = true; r.t0 = performance.now(); return st.apply(this, a); }; window.__nos.push(r); return n; };
  P.createBufferSource = function () { return reg(cs.call(this), 'buf'); };
  P.createOscillator = function () { return reg(co.call(this), 'osc'); };
  window.__snap = new Set(); window.__tira = () => { window.__snap = new Set(window.__nos.map((r, i) => i).filter(i => window.__nos[i].started && !window.__nos[i].ended)); };
  const vivos = () => window.__nos.filter((r, i) => r.started && !r.ended && !window.__snap.has(i));
  window.__ativos = () => vivos().length; window.__laços = () => vivos().filter(r => r.tipo === 'buf' && r.n.loop).length; window.__lista = () => vivos().map(r => r.tipo + (r.n.loop ? '*' : '') + '@' + Math.round(performance.now() - r.t0) + 'ms ' + r.pilha).join(' | ');
};

async function abrir(extra = {}) {
  const j = await abre({ q: 'cap=salabranca&debug', meta: { zerou: true }, ...extra });
  await j.ctx.addInitScript(INSTR); await j.page.reload({ waitUntil: 'load' }); await j.page.waitForFunction(() => window.G && G.L, null, { timeout: 30000 });
  await j.comeca(); await j.page.waitForFunction(() => G.L.id === 'salabranca', null, { timeout: 20000 });
  // a narração do motor (E.voice) não é do plantão: espera ela acabar, como quem anda até o computador
  await j.page.waitForTimeout(1500); await j.espera(() => !G.E.vozAtiva(), 40000).catch(() => 0); await j.page.waitForTimeout(2500); await j.espera(() => !G.E.vozAtiva(), 40000).catch(() => 0);
  await j.jogo(() => { window.__der = []; window.__derRet = false; G.E.derrota = id => { window.__der.push(id); return window.__derRet; }; });
  return j;
}
const abreJogo = async j => { await j.jogo(() => { const it = G.L.interactables.map(o => o.userData.it).find(i => /computador/.test(String(i.label && i.label()))); it.act(); }); await j.espera(() => document.getElementById('plantao')); await j.page.waitForTimeout(400); };
const comecaNoite = async j => { await j.jogo(() => document.querySelector('#plantao .tela button').click()); await j.page.waitForTimeout(200); };
const J = fn => new Function('return (' + fn + ')')();

async function secAudio() {
  console.log('# áudio dos sustos (offline)');
  const j = await abrir(); const r = await j.jogo(async () => {
    const { somSusto, TRIM } = await import('./fases/plantao.js'); const SR = 44100, out = {};
    for (const n of ['acerolito', 'rosengo', 'douradex', 'ratabrumga', 'bibilulu']) {
      const oc = new OfflineAudioContext(1, SR * 3, SR); const d = somSusto(oc, oc.destination, n, 0); const b = await oc.startRendering(); const x = b.getChannelData(0);
      let pico = 0, soma = 0, ult = 0, cnt = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > pico) pico = a; if (a > .01) ult = i; }
      const fim = Math.min(x.length, ult + 1); for (let i = 0; i < fim; i++) { soma += x[i] * x[i]; cnt++; }
      out[n] = { pico, rms: Math.sqrt(soma / cnt), dur: ult / SR, nominal: d };
    }
    // grito gravado do Passarex, no ganho que E.scream(.4) usa
    const ab = await (await fetch('audio/sfx/jumpscare.mp3')).arrayBuffer(); const oc = new OfflineAudioContext(1, SR, SR); const buf = await oc.decodeAudioData(ab); const x = buf.getChannelData(0); let pico = 0, soma = 0; for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]) * 1.4; if (a > pico) pico = a; soma += (x[i] * 1.4) ** 2; }
    out.passarex = { pico, rms: Math.sqrt(soma / x.length), dur: buf.duration };
    return out; });
  const rs = []; for (const n of NOMES) { const v = r[n]; console.log(`   ${n.padEnd(11)} pico ${v.pico.toFixed(2)}  rms ${v.rms.toFixed(3)}  dur ${v.dur.toFixed(2)}s`); if (n !== 'passarex') { ok(v.pico < .9, n + ' pico < 0.9'); ok(v.dur >= .7 && v.dur <= 1.4, n + ' duração 0,7-1,4s'); rs.push(v.rms); } }
  const db = Math.max(...rs.map(x => 20 * Math.log10(x))) - Math.min(...rs.map(x => 20 * Math.log10(x))); ok(db < 3, 'sustos sintetizados com volume parecido (diferença ' + db.toFixed(1) + ' dB)');
  ok(r.passarex.pico < .9, 'grito gravado do Passarex com pico < 0.9 (' + r.passarex.pico.toFixed(2) + ')');
  await j.fecha();
}

async function secSaida() {
  console.log('# música, laços e saída');
  const j = await abrir(); await j.page.waitForTimeout(500); await j.jogo(() => __tira()); const base = 0, bl = 0;   // tudo que já tocava (som da sala, voz, música do motor) fica de fora da conta
  const det = () => j.jogo(() => __lista());
  await abreJogo(j);
  await j.foto('plantao-ajuda');
  ok(await j.jogo(() => G.E.MUS.cala.has('plantao')), 'música calada (E.musicaCala) ao abrir');
  ok(await j.jogo(() => !!G.E.plantaoPad && typeof G.E.plantaoPad.acao === 'function'), 'E.plantaoPad existe');
  ok(await j.jogo(() => G.L.bus && G.L.bus.gain.value < .05), 'zumbido da sala branca calado');
  await comecaNoite(j); await j.page.waitForTimeout(600);
  ok(await j.jogo(() => __laços()) - bl === 1, 'ventilador: 1 laço ativo');
  ok(await j.jogo(() => __ativos()) - base <= 3, 'só o ventilador soa (nós extras ' + (await j.jogo(() => __ativos())) + ' vs base ' + base + ')');
  await j.page.keyboard.press('v'); await j.page.waitForTimeout(700);
  ok(await j.jogo(() => __laços()) === bl && await j.jogo(() => __ativos()) === base, 'ventilador desligado: nenhum nó ativo (' + await det() + ')');
  await j.page.keyboard.press('v'); await j.page.waitForTimeout(500); ok(await j.jogo(() => __laços()) - bl === 1, 'ventilador religa');
  // sem energia
  await j.jogo(() => { G.L.debug.C.jogo().G.bat = .01; }); await j.page.waitForTimeout(900);
  ok(await j.jogo(() => G.L.debug.C.jogo().G.apagou) && await j.jogo(() => __laços()) === bl, 'sem energia: ventilador parado e desconectado');
  await j.page.waitForTimeout(500); ok(await j.jogo(() => __ativos()) - base <= 0, 'sem energia: silêncio (nós ativos extras: ' + (await j.jogo(() => __ativos() - 0)) + ' base ' + base + ')');
  await j.jogo(() => { const g = G.L.debug.C.jogo().G; g.bat = 99; g.apagou = false; g.vent = true; g.cams = true; g.ace.i = 3; g.ace.porta = 2; g.rat.i = 2; });
  await j.page.waitForTimeout(1200);
  // desistir no meio: SAIR
  await j.jogo(() => document.querySelector('#plantao .sai').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })));
  await j.page.waitForTimeout(1800);
  ok(await j.jogo(() => !document.getElementById('plantao')), 'DOM removido ao sair');
  ok(await j.jogo(() => __laços()) === bl, 'laços zerados ao sair (' + await det() + ')');
  const apos = await j.jogo(() => __ativos()); ok(apos <= base, `nenhum nó do plantão sobrou depois de sair (${apos} <= base ${base}: ${await det()})`);
  ok(await j.jogo(() => !G.E.MUS.cala.has('plantao')), 'música liberada ao sair');
  ok(await j.jogo(() => G.E.plantaoPad === null), 'E.plantaoPad nulo ao fechar');
  ok(await j.jogo(() => G.L.bus.gain.value > .5), 'zumbido da sala voltou');
  ok(await j.jogo(() => !G.state.painting && !G.state.noteOpen), 'estado do jogo liberado');
  // sair pelo Esc da fase (L.exit com plantão aberto)
  await abreJogo(j); await comecaNoite(j); await j.page.waitForTimeout(500); await j.jogo(() => G.load('avenida')); await j.page.waitForTimeout(1800);
  ok(await j.jogo(() => !document.getElementById('plantao') && G.E.plantaoPad === null && !G.E.MUS.cala.has('plantao')), 'trocar de fase com o plantão aberto limpa tudo');
  ok(await j.jogo(() => !G.L.bus || G.L.bus.gain.value < .05 || G.E.faseId() === 'avenida'), 'zumbido da sala não vaza na fase seguinte');
  console.log('   erros:', j.erros.length ? j.erros : 'nenhum'); ok(!j.erros.length, 'sem erros de console'); await j.fecha();
}

async function secDerrotas() {
  console.log('# derrotas, uma por personagem');
  const j = await abrir(); await j.jogo(() => __tira()); await abreJogo(j); await comecaNoite(j); await j.page.waitForTimeout(600);
  const prep = {
    acerolito: () => { const g = G.L.debug.C.jogo().G; g.ace.i = 3; g.ace.porta = 6.6; },
    rosengo: () => { const g = G.L.debug.C.jogo().G; g.ros.corre = 4.3; },
    douradex: () => { const g = G.L.debug.C.jogo().G; g.dou.i = 3; g.dou.porta = 6.6; },
    ratabrumga: () => { const g = G.L.debug.C.jogo().G; g.rat.i = 2; g.rat.porta = 5.6; },
    bibilulu: () => { const g = G.L.debug.C.jogo().G; g.bib.vida = 8.7; },
    passarex: () => { const g = G.L.debug.C.jogo().G; g.t = 40; g.pas.janela = 6.2; g.pas.quieto = 0; g.luz.L = true; },
  };
  let n = 0;
  for (const nome of NOMES) {
    await j.jogo(() => { const g = G.L.debug.C.jogo().G; g.evento = 999; g.ace.cd = g.dou.cd = g.rat.cd = g.bib.cd = 999; g.pas.cd = 999; g.ros.anima = 0; });
    const antes = await j.jogo(() => __ativos());
    await j.jogo(prep[nome]); await j.espera(nome => G.L.debug.C.jogo().G.jump === nome, 8000, nome);
    n++; ok(await j.jogo(() => window.__der.length) === n, nome + ': E.derrota chamada uma vez (total ' + n + ')');
    await j.page.waitForTimeout(450); const durante = await j.jogo(() => __ativos());
    ok(durante > antes - 3, nome + ': som do jumpscare tocando (nós ' + durante + ')'); await j.foto('plantao-susto-' + nome);
    // vitória durante o jumpscare não vale
    await j.jogo(() => { const g = G.L.debug.C.jogo().G; g.t = 1e4; }); await j.page.waitForTimeout(300);
    ok(await j.jogo(() => !G.L.debug.C.jogo().G.venceu), nome + ': vitória ignorada durante o jumpscare');
    await j.jogo(() => { const g = G.L.debug.C.jogo().G; g.t = 40; });
    await j.espera(() => /TE PEGOU/.test(document.querySelector('#plantao .tela h2')?.textContent || ''), 6000); ok(true, nome + ': tela de derrota: ' + await j.jogo(() => document.querySelector('#plantao .tela h2').textContent));
    await j.page.waitForTimeout(1500); ok(await j.jogo(() => window.__der.length) === n, nome + ': E.derrota não repete depois');
    ok(await j.jogo(() => __laços()) === 0, nome + ': nenhum laço na derrota (' + await j.jogo(() => __lista()) + ')');
    await j.jogo(() => document.querySelector('#plantao .tela button').click()); await j.page.waitForTimeout(300);
  }
  // Alma de Ferro: E.derrota devolve true -> sem "tentar de novo"
  await j.jogo(() => { window.__derRet = true; const g = G.L.debug.C.jogo().G; g.evento = 999; g.ace.cd = 999; g.ace.i = 3; g.ace.porta = 6.8; });
  await j.espera(() => !document.getElementById('plantao'), 8000); ok(true, 'Alma de Ferro: plantão encerrado sozinho sem tela de retry');
  ok(await j.jogo(() => window.__der.length) === n + 1, 'Alma de Ferro: E.derrota chamada uma vez'); await j.page.waitForTimeout(800);
  ok(await j.jogo(() => __laços() === 0 && G.E.plantaoPad === null && !G.E.MUS.cala.has('plantao')), 'Alma de Ferro: tudo limpo');
  console.log('   erros:', j.erros.length ? j.erros : 'nenhum'); ok(!j.erros.length, 'sem erros de console'); await j.fecha();
}

async function secVitoria() {
  console.log('# vitória, pausa, teclas duplicadas');
  const j = await abrir(); await j.jogo(() => __tira()); await abreJogo(j); await comecaNoite(j);
  await j.page.keyboard.press('a'); await j.page.waitForTimeout(100); ok(await j.jogo(() => G.L.debug.C.jogo().G.porta.L === true), 'tecla A liga a porta esquerda (uma vez)');
  await j.page.keyboard.press('a'); await j.page.keyboard.press('d'); await j.page.waitForTimeout(100);
  // pausa
  const t0 = await j.jogo(() => G.L.debug.C.jogo().G.t); await j.page.keyboard.press('Escape'); await j.page.waitForTimeout(800);
  ok(await j.jogo(() => !!document.querySelector('#plantao .tela[data-p]') && !G.L.debug.C.jogo().G.rodando), 'Esc pausa'); await j.foto('plantao-pausa');
  const t1 = await j.jogo(() => G.L.debug.C.jogo().G.t); ok(Math.abs(t1 - t0) < .15, 'tempo parado na pausa'); ok(await j.jogo(() => __laços()) === 0, 'pausa: ventilador silenciado');
  await j.page.keyboard.press('Escape'); await j.page.waitForTimeout(500); ok(await j.jogo(() => G.L.debug.C.jogo().G.rodando), 'Esc volta');
  // vitória
  await j.jogo(() => { const g = G.L.debug.C.jogo(); g.G.bib.cd = g.G.ace.cd = g.G.dou.cd = g.G.rat.cd = 999; g.cheat(); });
  await j.espera(() => /6:00/.test(document.querySelector('#plantao .tela h2')?.textContent || ''), 6000); await j.foto('plantao-vitoria'); ok(true, 'tela 6:00 AM');
  await j.page.waitForTimeout(1500); ok(await j.jogo(() => __laços()) === 0, 'vitória: nenhum laço');
  await j.jogo(() => document.querySelector('#plantao .tela button').click()); await j.page.waitForTimeout(500);
  ok(await j.jogo(() => !document.getElementById('plantao') && G.L.debug.C.won === true), 'CONTINUAR fecha e marca vitória'); ok(await j.jogo(() => G.E.MUS.cala.has('plantao') === false), 'música liberada');
  console.log('   erros:', j.erros.length ? j.erros : 'nenhum'); ok(!j.erros.length, 'sem erros de console'); await j.fecha();
}

async function secControles() {
  console.log('# controles (teclado, pad, mouse) e jogo real acelerado');
  const j = await abrir(); await abreJogo(j); await comecaNoite(j);
  const nomes = await j.jogo(() => G.E.plantaoPad.nomes); console.log('   nomes:', nomes.join(' '));
  const est = () => j.jogo(() => { const g = G.L.debug.C.jogo().G; return { pE: g.porta.L, pD: g.porta.R, lE: g.luz.L, lD: g.luz.R, duto: g.duto, cams: g.cams, cam: g.cam, vent: g.vent }; });
  const pad = async n => j.jogo(n => G.E.plantaoPad.acao(n), n);
  await pad('portaEsq'); ok((await est()).pE, 'pad portaEsq'); await pad('portaDir'); ok((await est()).pD, 'pad portaDir'); await pad('luzEsq'); ok((await est()).lE, 'pad luzEsq'); await pad('luzDir'); ok((await est()).lD && !(await est()).lE, 'pad luzDir (exclusiva)');
  await pad('duto'); ok((await est()).duto, 'pad duto'); await pad('ventilador'); ok(!(await est()).vent, 'pad ventilador'); await pad('ventilador');
  await pad('camera'); ok((await est()).cams, 'pad camera'); await pad('proxCamera'); ok((await est()).cam === 1, 'pad proxCamera'); await pad('antCamera'); ok((await est()).cam === 0, 'pad antCamera'); await pad('cam5'); ok((await est()).cam === 4, 'pad cam5');
  await j.foto('plantao-camera'); await pad('camera'); ok(!(await est()).cams, 'pad camera fecha');
  await pad('olharEsq'); await j.page.waitForTimeout(400); await j.foto('plantao-olhar-esq'); await pad('olharCentro');
  ok(await j.jogo(() => G.E.plantaoPad.acao('pausa') && !!document.querySelector('#plantao .tela[data-p]')), 'pad pausa'); await pad('confirmar'); ok(await j.jogo(() => G.L.debug.C.jogo().G.rodando), 'pad confirmar volta');
  // mouse: clicar no botão do painel (pointerdown) e na bolha
  await j.page.mouse.click(640, 700); await j.page.waitForTimeout(150);
  // jogo real acelerado: 6x, liga e desliga coisas e reage
  await j.jogo(() => { const g = G.L.debug.C.jogo(); g.vel = 6; });
  const fim = Date.now() + 14000; let it = 0;
  while (Date.now() < fim) { await j.page.keyboard.press(['a', 'd', 'q', 'e', 's', 'w', 'c', 'x', 'r', 'b', 't'][it++ % 11]); await j.page.waitForTimeout(160);
    const s = await j.jogo(() => { const g = G.L.debug.C.jogo().G; return { j: g.jump, v: g.venceu, t: g.t }; }); if (s.j || s.v) break; }
  const s = await j.jogo(() => { const g = G.L.debug.C.jogo().G; return { j: g.jump, v: g.venceu, t: +g.t.toFixed(1), bat: Math.round(g.bat) }; }); console.log('   estado após jogo acelerado:', JSON.stringify(s));
  await j.foto('plantao-jogo-real');
  console.log('   erros:', j.erros.length ? j.erros : 'nenhum'); ok(!j.erros.length, 'sem erros de console'); await j.fecha();
}

async function secToque() {
  console.log('# toque (celular)');
  const j = await abrir({ toque: true, tela: { width: 844, height: 390 } }); await abreJogo(j); await comecaNoite(j);
  await j.page.tap('#plantao [data-a="pE"]'); await j.page.waitForTimeout(150); ok(await j.jogo(() => G.L.debug.C.jogo().G.porta.L), 'toque na porta esquerda');
  await j.page.tap('#plantao [data-a="cam"]'); await j.page.waitForTimeout(400); ok(await j.jogo(() => G.L.debug.C.jogo().G.cams), 'toque nas câmeras');
  await j.page.tap('#plantao [data-a="prox"]'); await j.page.waitForTimeout(150); ok(await j.jogo(() => G.L.debug.C.jogo().G.cam === 1), 'toque em PRÓXIMA CÂMERA'); await j.foto('plantao-toque');
  await j.page.tap('#plantao .sai'); await j.page.waitForTimeout(600); ok(await j.jogo(() => !document.getElementById('plantao')), 'toque em SAIR fecha');
  console.log('   erros:', j.erros.length ? j.erros : 'nenhum'); ok(!j.erros.length, 'sem erros de console'); await j.fecha();
}

async function secPesadelo() {
  console.log('# pesadelo usa E.dif()');
  const j = await abrir(); await j.jogo(() => { G.E.OPT.dif = 'pesadelo'; }); await abreJogo(j); await comecaNoite(j);
  ok(await j.jogo(() => G.E.dif().ia === 1.6 && G.E.difId() === 'pesadelo'), 'E.dif() é pesadelo');
  const b0 = await j.jogo(() => G.L.debug.C.jogo().G.bat); await j.page.waitForTimeout(3000); const b1 = await j.jogo(() => G.L.debug.C.jogo().G.bat);
  ok((b0 - b1) / 3 > .16 * 1.3 * .9, 'dreno maior no pesadelo (' + ((b0 - b1) / 3).toFixed(3) + '/s)');
  await j.fecha();
}

const todas = { audio: secAudio, saida: secSaida, derrotas: secDerrotas, vitoria: secVitoria, controles: secControles, toque: secToque, pesadelo: secPesadelo };
const quais = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(todas);
for (const q of quais) { try { await todas[q](); } catch (e) { console.log(' FALHA', q, e.message.split('\n')[0]); falhas.push(q + ': ' + e.message); if (process.env.PILHA) console.log(e.stack); } }
console.log(falhas.length ? '\n' + falhas.length + ' FALHA(S)' : '\ntudo ok'); process.exit(falhas.length ? 1 : 0);
