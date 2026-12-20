// Teste da fase A Calçada Sagrada (upperflags): percorre tudo pelas interações de verdade.
// uso: node upperflags.mjs [cenario...]   cenarios: bom (padrão: campanha inteira, devolve os tênis), mau (toca nos tênis, perde a vigília uma vez), retoma (save no meio)
import { chromium } from 'playwright-core';
import { abre, servidor } from './apoio.mjs';
const quais = process.argv.slice(2).length ? process.argv.slice(2) : ['bom', 'mau', 'retoma'];
const srv = await servidor();
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', '--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
let ruim = 0; const ok = (c, m) => { if (!c) { ruim++; console.log('  FALHA:', m); } else console.log('  ok:', m, '[' + Math.round((Date.now() - T0) / 1000) + 's]'); };
const T0 = Date.now();
const esp = ms => new Promise(r => setTimeout(r, ms));

function ajudantes(j) {
  const tp = (x, z, yaw = 0) => j.jogo(([x, z, yaw]) => { G.player.pos.set(x, 0, z); G.player.yaw = yaw; }, [x, z, yaw]);
  // acha o interagível pelo rótulo (e chama o act dele, como o [E])
  const agir = txt => j.jogo(t => { const it = G.L.interactables.map(o => o.userData.it).find(i => { try { return i && i.label && i.label().includes(t); } catch (e) { return false; } }); if (!it) return false; it.act(); return true; }, txt);
  // avança falas e responde escolhas (fila de teclas) até a tela ficar livre por um instante
  async function fala(teclas = []) {
    let livre = 0;
    for (let i = 0; i < 400 && livre < 5; i++) {
      const s = await j.jogo(() => ({ d: !!G.state.dlg, c: !!G.state.choosing }));
      if (s.c) { livre = 0; await j.page.keyboard.press('Digit' + (teclas.shift() || 1)); await esp(120); }
      else if (s.d) { livre = 0; await j.jogo(() => G.E.dlgNext()); await esp(40); }
      else { livre++; await esp(150); }
    }
  }
  const U = () => j.jogo(() => JSON.parse(JSON.stringify(G.state.flags.upper)));
  const dec = () => j.jogo(() => JSON.parse(JSON.stringify(G.state.flags.dec || {})));
  const olha = pos => j.jogo(([x, y, z]) => { const p = G.player.pos, c = G.E.camera || null; const dx = x - p.x, dz = z - p.z; G.player.yaw = Math.atan2(-dx, -dz); const d = Math.hypot(dx, dz); G.player.pitch = Math.atan2(y - 1.6, d); }, pos);
  return { tp, agir, fala, U, dec, olha };
}

async function novo(nome, q = 'cap=upperflags&debug') {
  const j = await abre({ srv, nav, q, meta: { zerou: true, tut: { basico: 1 } } });
  { const o = j.jogo; j.jogo = (f, a) => Promise.race([o(f, a), new Promise((_, rej) => setTimeout(() => rej(new Error('PÁGINA TRAVADA em: ' + String(f).slice(0, 70))), 20000))]); }
  await j.comeca(); await j.espera(() => G.L.id === 'upperflags');
  await j.jogo(() => { if (G.E.META) G.E.META.diario = { on: true, vistos: {} }; });
  return { j, h: ajudantes(j) };
}

async function cenarioBom() {
  console.log('== bom: promete, ajuda o acerolito, limpa tudo, vence a vigília e devolve os tênis');
  const { j, h } = await novo('bom'); const L = () => j.jogo(() => G.L.id);
  await h.tp(2.9, 4.4); await h.olha([2.9, 1.2, 2.5]); await esp(300); await j.foto('upper-01-inicio');
  ok(await h.agir('Falar com o Marcão'), 'achou o Marcão'); await h.fala([1]);
  let U = await h.U(); ok(U.st === 1 && U.prom === 1, 'st=1 e prometeu'); ok((await h.dec()).upper_promessa.v === 2, 'decisão upper_promessa +2');
  // objetos
  for (const [k, x, z] of [['cad', -5.5, -19], ['esc', 8.23, -33], ['cai', -11.4, -61.5]]) { await h.tp(x + (x < 0 ? 1.2 : -1.2), z + 1); await h.olha([x, .3, z]); await esp(400); if (k === 'cad') await j.foto('upper-02-cadarco'); ok(await h.agir('Pegar'), 'pegou ' + k); if (k === 'cai') { await j.espera(() => G.state.dlg || G.L.debug.U.st === 2, 12000).catch(() => {}); await h.fala(); } await esp(200); }
  U = await h.U(); ok(U.st === 2 && U.obj.cad && U.obj.esc && U.obj.cai, 'três objetos e st=2');
  // acerolito
  await h.tp(4.9, -31.5); await h.olha([4.9, .6, -33.5]); await esp(400); await j.foto('upper-03-acerolito');
  ok(await h.agir('Acerolito'), 'achou o acerolito'); await h.fala([1]);
  ok((await h.U()).acero === 'ajudou' && (await h.dec()).upper_acerolito.v === 1, 'ajudou (+1)');
  // marcas (intervalo de surgimento encurtado só no teste)
  await j.jogo(() => { G.L.debug.CFG.mkGap = 2; });
  let n = 0;
  for (let i = 0; i < 400 && (await h.U()).st === 2; i++) {
    const m = await j.jogo(() => { const o = G.L.debug.MK.find(q => q.on && !q.clean && !q.fade); return o ? { x: o.x, z: o.z } : null; });
    if (m) { await h.tp(m.x, m.z + 1.4); await h.olha([m.x, .1, m.z]); await esp(300); if (n === 0) await j.foto('upper-04-marca'); ok(await h.agir('Esfregar'), 'esfregou marca ' + (++n)); await esp(900); }
    else { await esp(1500); await h.fala(); await esp(500); }
    if (n > 8) break;
  }
  console.log('  (marcas feitas)'); await h.fala();
  console.log('  (esperando st3)'); await esp(3500); await h.fala(); U = await h.U(); ok(U.st === 3 && U.mk === 6, 'seis marcas limpas e st=3 (st=' + U.st + ' mk=' + U.mk + ')');
  // santuário e a Upper Flégui (intro automática + ovo de 3 nomes)
  await h.tp(0, -70.5); await h.olha([0, 1.5, -88]); await esp(300); await j.foto('upper-05-santuario-longe');
  await h.tp(0, -75); await esp(1500); await h.fala([2, 3, 3, 3, 4]);  // intro, depois a Upper: pergunta sobre os tênis (2) e chama o nome 3 vezes (3,3,3), fecha com 'Agora não' automático
  U = await h.U(); ok(U.intro === 1 && U.egg === 1 && U.fungu === 3, 'intro da Upper Flégui e ovo dos três nomes (fungu=' + U.fungu + ')');
  await esp(1200); await j.foto('upper-06-ovo'); await esp(5000);
  // vigília (encurtada pra 14 s) olhando para a luz certa
  await h.tp(0, -80); await j.jogo(() => { G.L.debug.V.secs = 14; });
  await h.agir('Falar com a Upper'); await esp(200); await h.fala([1]);
  ok(await j.jogo(() => G.L.debug.V.on), 'vigília começou');
  await j.foto('upper-07-vigilia');
  for (let i = 0; i < 400 && await j.jogo(() => G.L.debug.V.on); i++) { const a = await j.jogo(() => { const V = G.L.debug.V; const t = [[0, 1.2, -88.4], [-7.2, 3.3, -80], [7.2, 3.3, -80], [-2.5, 3.3, -73.6]][V.act]; return t; }); await h.olha(a); await esp(80); if (i === 60) await j.foto('upper-08-vigilia-olhando'); }
  await esp(3500); await h.fala(); U = await h.U(); ok(U.st === 4, 'vigília vencida, st=4');
  await esp(500); await j.foto('upper-09-pos-vigilia');
  // devolve os tênis
  await h.tp(0, -85.8); await h.olha([0, .9, -88.4]); await esp(300);
  ok(await h.agir('Os tênis sagrados'), 'interagiu com os tênis'); await esp(200); await h.fala([3]); await esp(200);
  const d = await h.dec(); ok(d.upper_devolveu && d.upper_devolveu.v === 2 && d.upper_promessa.v === 2 && !d.upper_tocou, 'devolveu (+2), promessa mantida');
  await j.foto('upper-10-devolvido');
  await j.espera(() => G.L.id === 'brinquedo', 20000).catch(() => {}); ok(await L() === 'brinquedo', 'voltou para a sala de brincar'); ok(await j.jogo(() => (G.state.flags.portas || {}).upperflags === 1), 'portas.upperflags = 1');
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

async function cenarioMau() {
  console.log('== mau: recusa a promessa, perde a vigília, manda o acerolito embora e toca nos tênis');
  const { j, h } = await novo('mau');
  await h.tp(2.9, 4.4); await h.agir('Falar com o Marcão'); await h.fala([2]); let U = await h.U(); ok(U.st === 1 && U.prom === 0, 'recusou a promessa'); ok((await h.dec()).upper_promessa.v === -1, 'upper_promessa -1');
  await h.tp(4.9, -31.5); await h.agir('Acerolito'); await h.fala([2]); ok((await h.U()).acero === 'mandou' && (await h.dec()).upper_acerolito.v === -1, 'mandou embora (-1)');
  // atalho: pula direto pro estágio 3 (o resto foi testado no cenário bom)
  await j.jogo(() => { const d = G.L.debug; d.U.obj = { cad: 1, esc: 1, cai: 1 }; d.U.mk = 6; d.setSt(3); d.U.intro = 1; d.U.egg = 1; d.V.secs = 40; });
  await h.tp(0, -80); await h.agir('Falar com a Upper'); await h.fala([1, 1]);
  ok(await j.jogo(() => G.L.debug.V.on), 'vigília começou'); await esp(1000); await j.foto('upper-11-vigilia-longe');
  // olhando pro lado errado até perder
  let perdeu = false; for (let i = 0; i < 700; i++) { const s = await j.jogo(() => { const V = G.L.debug.V, p = G.player.pos, t = [[0, -88.4], [-7.2, -80], [7.2, -80], [-2.5, -73.6]][V.act]; G.player.yaw = Math.atan2(t[0] - p.x, t[1] - p.z); G.player.pitch = 0; return { on: V.on, d: V.d, dead: G.state.dead }; }); if (i % 30 === 0 && s.d < 14 && !perdeu) await j.foto('upper-12-perto'); if (s.dead) { perdeu = true; break; } await esp(100); }
  ok(perdeu, 'morreu na vigília (E.die)'); await esp(4500);
  const r = await j.jogo(() => ({ on: G.L.debug.V.on, d: G.L.debug.V.d, z: G.player.pos.z })); ok(r.on && r.d > 20, 'vigília recomeçou do começo (d=' + r.d.toFixed(1) + ')');
  await j.jogo(() => { G.L.debug.V.on = false; document.querySelectorAll('div').forEach(() => {}); G.L.debug.ganha(); }); await esp(500); await h.fala(); await esp(3500); await h.fala();
  ok((await h.U()).st === 4, 'st=4 depois de vencer');
  await h.tp(0, -85.8); await h.olha([0, .9, -88.4]); await esp(300); await h.agir('Os tênis sagrados'); await esp(200); await h.fala([2]); await esp(200);
  const d = await h.dec(); ok(d.upper_tocou && d.upper_tocou.v === -2, 'tocou sem promessa: upper_tocou -2'); await j.foto('upper-13-tocou');
  await j.espera(() => G.L.id === 'brinquedo', 20000).catch(() => {}); ok(await j.jogo(() => G.L.id) === 'brinquedo', 'voltou para a sala de brincar');
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

async function cenarioRetoma() {
  console.log('== retoma: save no meio das marcas e na vigília');
  const save = { fase: 'upperflags', noticed: 0, clues: {}, penas: 0, flags: { upper: { st: 2, obj: { cad: 1, esc: 1, cai: 1 }, mk: 2, prom: 1, acero: 'ajudou', fungu: 0, intro: 0, egg: 0, vigs: 0, fim: '' }, dec: { upper_promessa: { v: 2, q: 'upper' } } }, pos: { x: 0, z: -30, yaw: 0 }, t: Date.now() };
  let j = await abre({ srv, nav, q: 'debug', save, meta: { zerou: true, tut: { basico: 1 } } }); await j.page.evaluate(() => document.getElementById('mCont').click());
  await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await esp(1500);
  const U = await j.jogo(() => ({ st: G.L.debug.U.st, mk: G.L.debug.U.mk, z: G.player.pos.z, abertas: G.L.debug.MK.filter(o => o.on && !o.clean).length, limpas: G.L.debug.MK.filter(o => o.clean).length, objs: Object.values(G.L.debug.OBJS).filter(o => o.g.visible).length, obj: G.L.objetivo() }));
  ok(U.st === 2 && U.mk === 2 && Math.abs(U.z + 30) < .5, 'voltou na posição e no estágio (z=' + U.z.toFixed(1) + ')'); ok(U.limpas === 2 && U.objs === 0, 'duas marcas já limpas, objetos não reaparecem'); ok(/2\/6/.test(U.obj), 'objetivo: ' + U.obj);
  await esp(4000); ok(await j.jogo(() => G.L.debug.MK.filter(o => o.on && !o.clean).length) >= 1, 'as marcas restantes voltam a aparecer');
  await j.foto('upper-14-retoma'); await j.fecha();
  // vigília: o save guarda o estágio 3 no santuário
  const save2 = JSON.parse(JSON.stringify(save)); save2.flags.upper.st = 3; save2.flags.upper.mk = 6; save2.flags.upper.intro = 1; save2.pos = { x: 0, z: -78, yaw: 0 };
  j = await abre({ srv, nav, q: 'debug', save: save2, meta: { zerou: true, tut: { basico: 1 } } }); await j.page.evaluate(() => document.getElementById('mCont').click());
  await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await esp(1500);
  const r = await j.jogo(() => ({ st: G.L.debug.U.st, z: G.player.pos.z, aberto: G.L.walkable(0, -90), objetivo: G.L.objetivo() }));
  ok(r.st === 3 && r.aberto && Math.abs(r.z + 78) < .5, 'retomou no santuário, muro aberto'); await j.foto('upper-15-retoma-santuario');
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

for (const c of quais) { try { await ({ bom: cenarioBom, mau: cenarioMau, retoma: cenarioRetoma })[c](); } catch (e) { ruim++; console.log('  EXCEÇÃO em', c, e.message.split('\n')[0]); } }
await nav.close(); srv.fecha(); console.log(ruim ? ruim + ' falha(s)' : 'tudo ok'); process.exit(ruim ? 1 : 0);
