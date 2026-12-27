// Teste da fase A Calçada Sagrada (upperflags): percorre tudo pelas interações de verdade.
// v1.1: a vigília virou a BATALHA POR TURNOS contra a Upper Flégui (menu pelo E.choice: teclado 1-5, toque em #tchoice, como no celular).
// uso: node upperflags.mjs [cenario...]   cenarios: bom (campanha inteira, batalha de verdade com Dica/Arrepio/Goiaba, vence e devolve os tênis), mau (vence rápido e toca nos tênis),
//   fuga (cai uma vez, recomeça com mais fôlego e foge), pad (menu pelo controle simulado), retoma (save no meio e save ANTIGO em st 4 sem U.bat: volta na batalha)
// TOQUE=1: celular deitado (844x390), os botões do menu são tocados de verdade · EN=1: abre em inglês e falha se sobrar texto da batalha sem tradução
import { chromium } from 'playwright-core';
import { abre, servidor, ANGLE } from './apoio.mjs';
const TOQUE = !!process.env.TOQUE, EN = !!process.env.EN;
const OPC = { ...(TOQUE ? { toque: true, tela: { width: 844, height: 390 } } : {}), ...(EN ? { locale: 'en-US' } : {}) };   // celular deitado e/ou inglês
const quais = process.argv.slice(2).length ? process.argv.slice(2) : ['bom', 'mau', 'fuga', 'pad', 'retoma'];
const srv = await servidor();
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', ANGLE, '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding', '--disable-background-timer-throttling'] });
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
  // escolhe a opção i do menu da batalha: tecla (1-5) ou toque de verdade no botão do #tchoice
  async function pick(i) {
    if (TOQUE) { const b = await j.page.locator('#tchoice button[data-i="' + i + '"]').boundingBox(); await j.page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2); }
    else await j.page.keyboard.press('Digit' + (i + 1));
    await esp(150);
  }
  const bat = () => j.jogo(() => { const B = G.L.debug.B; return B.s ? { on: B.on, menu: B.menu, hp: B.s.hp, hpMax: B.s.hpMax, uhp: B.s.uhp, uhpMax: B.s.uhpMax, goi: B.s.goi, turno: B.s.turno, furia: B.s.furia, choosing: !!G.state.choosing, nopt: document.querySelectorAll('#choice .opt').length } : { on: B.on }; });
  // joga a batalha pelo menu até acabar: pol(menu, estado) devolve o índice da opção. Devolve o log dos menus vistos
  async function joga(pol, max = 420000) {
    const vistos = []; const t0 = Date.now();
    while (Date.now() - t0 < max) {
      const s = await bat();
      if (!s.on && vistos.length && await j.jogo(() => G.L.id !== 'upperflags' || !!G.L.debug.U.bat)) break;   // perdeu? a luta recomeça sozinha, continua jogando
      if (s.on && s.choosing && s.menu) { const i = pol(s.menu, s, vistos); vistos.push(s.menu + ':' + i); await pick(i); await esp(250); }
      else await esp(200);
    }
    return vistos;
  }
  // espera o menu `nome` ('main' | 'golpe' | 'item' | 'fugir') aparecer de verdade na tela
  async function menu(nome, max = 60000) { const t0 = Date.now(); for (;;) { const s = await bat(); if (s.on && s.choosing && s.menu === nome) return s; if (Date.now() - t0 > max) throw new Error('menu ' + nome + ' não apareceu'); await esp(150); } }
  const B = f => j.jogo(f);
  return { tp, agir, fala, U, dec, olha, pick, bat, joga, menu, B };
}

async function novo(nome, q = 'cap=upperflags&debug') {
  const j = await abre({ srv, nav, q: q + (TOQUE ? '&touch' : ''), meta: { zerou: true, tut: { basico: 1 } }, ...OPC });
  { const o = j.jogo; j.jogo = (f, a) => Promise.race([o(f, a), new Promise((_, rej) => setTimeout(() => rej(new Error('PÁGINA TRAVADA em: ' + String(f).slice(0, 70))), 20000))]); }
  await j.comeca(); await j.espera(() => G.L.id === 'upperflags');
  await j.jogo(() => { if (G.E.META) G.E.META.diario = { on: true, vistos: {} }; });
  return { j, h: ajudantes(j) };
}

async function cenarioBom() {
  console.log('== bom: promete, ajuda o acerolito, limpa tudo, vence a batalha de verdade e devolve os tênis');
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
  console.log('  (esperando st3)'); await esp(3500); await h.fala(); U = await h.U(); ok(U.st === 3 && U.mk === 3, 'três marcas limpas e st=3 (st=' + U.st + ' mk=' + U.mk + ')');
  // santuário e a Upper Flégui (intro automática + ovo de 3 nomes)
  await h.tp(0, -70.5); await h.olha([0, 1.5, -88]); await esp(300); await j.foto('upper-05-santuario-longe');
  await h.tp(0, -75); await esp(1500); await h.fala([2, 3, 3, 3, 4]);  // intro, depois a Upper: pergunta sobre os tênis (2) e chama o nome 3 vezes (3,3,3), fecha com 'Agora não' automático
  U = await h.U(); ok(U.intro === 1 && U.egg === 1 && U.fungu === 3, 'intro da Upper Flégui e ovo dos três nomes (fungu=' + U.fungu + ')');
  await esp(1200); await j.foto('upper-06-ovo'); await esp(5000);
  // batalha de verdade (sem atalho): usa Dica, Arrepio, Mergulho, Bicada e Goiaba pelo menu
  await h.tp(0, -80);
  await h.agir('Falar com a Upper'); await esp(200); await h.fala([1]);
  await j.espera(() => G.L.debug.B.on && G.L.debug.B.menu, 30000); ok(true, 'batalha começou, menu na tela'); await esp(1500); await j.foto('upper-07-batalha-menu');
  let s0 = await h.bat(); ok(s0.hp === s0.hpMax && s0.hpMax === 72 && s0.uhp === 76 && s0.goi === 2, 'estado inicial: 72/72 vs 76, 2 goiabas');
  const TB = Date.now(); const MENUS = new Set(); let tirou = 0, ataques = 0, dica = false, foto2 = false;
  const vistos = await h.joga((m, s, v) => {
    MENUS.add(m + ':' + s.nopt);
    if (m === 'main') { if (!dica && v.length < 4) return 1; if (s.hp < 30 && s.goi > 0) return 1; return 0; }
    if (m === 'item') { if (!dica) { dica = true; return 1; } if (s.hp < 30 && s.goi > 0) { tirou = 1; return 0; } return 2; }
    if (m === 'golpe') { ataques++; if (!foto2) { foto2 = true; } return ataques === 1 ? 3 : ataques % 3 === 0 ? 2 : 0; }
    return 1;
  });
  console.log('  (' + vistos.length + ' escolhas no menu, ' + Math.round((Date.now() - TB) / 1000) + ' s de batalha, derrotas antes de vencer: ' + ((await h.U()).bats - 1) + ')'); ok(MENUS.has('main:3') && MENUS.has('golpe:5') && MENUS.has('item:3'), 'menus: principal (3), golpes (4+voltar) e item/dica (3) [' + [...MENUS].join(' ') + ']');
  await esp(2500); await h.fala(); await esp(3500); await h.fala(); U = await h.U(); ok(U.st === 4 && U.bat === 'venceu' && U.bt >= 3, 'batalha vencida: st=4, bat=venceu, turnos=' + U.bt + ', vida restante=' + U.bhp + '%');
  { const d = await h.dec(); ok(d.upper_batalha && d.upper_batalha.v === 2, 'decisão upper_batalha +2'); }
  await esp(500); await j.foto('upper-09-pos-batalha');
  // devolve os tênis
  await h.tp(0, -85.8); await h.olha([0, .9, -88.4]); await esp(300);
  ok(await h.agir('Os tênis sagrados'), 'interagiu com os tênis (só depois de vencer)'); await esp(200); await h.fala([3]); await esp(200);
  const d = await h.dec(); ok(d.upper_devolveu && d.upper_devolveu.v === 2 && d.upper_promessa.v === 2 && !d.upper_tocou, 'devolveu (+2), promessa mantida');
  await j.foto('upper-10-devolvido');
  await j.espera(() => G.L.id === 'salabranca', 20000).catch(() => {}); ok(await L() === 'salabranca', 'seguiu para a sala branca'); ok(await j.jogo(() => (G.state.flags.portas || {}).upperflags === 1), 'portas.upperflags = 1');
  await upperEn(j);
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

async function cenarioMau() {
  console.log('== mau: recusa a promessa, manda o acerolito embora, vence a batalha (rápido) e toca nos tênis');
  const { j, h } = await novo('mau');
  await h.tp(2.9, 4.4); await h.agir('Falar com o Marcão'); await h.fala([2]); let U = await h.U(); ok(U.st === 1 && U.prom === 0, 'recusou a promessa'); ok((await h.dec()).upper_promessa.v === -1, 'upper_promessa -1');
  await h.tp(4.9, -31.5); await h.agir('Acerolito'); await h.fala([2]); ok((await h.U()).acero === 'mandou' && (await h.dec()).upper_acerolito.v === -1, 'mandou embora (-1)');
  // atalho: pula direto pro estágio 3 (o resto foi testado no cenário bom)
  await j.jogo(() => { const d = G.L.debug; d.U.obj = { cad: 1, esc: 1, cai: 1 }; d.U.mk = 6; d.setSt(3); d.U.intro = 1; d.U.egg = 1; });
  await h.tp(0, -80); await h.agir('Falar com a Upper'); await h.fala([1]);
  await j.espera(() => G.L.debug.B.on && G.L.debug.B.menu, 30000); await esp(800); await j.foto(TOQUE ? 'upper-11-batalha-toque' : 'upper-11-batalha');
  await j.jogo(() => { G.L.debug.B.s.uhp = 6; });   // atalho: a Upper Flégui já está no limite, um golpe resolve
  await h.joga(m => m === 'main' ? 0 : m === 'golpe' ? 0 : 2);
  await esp(2500); await h.fala(); await esp(3500); await h.fala();
  { const U2 = await h.U(); ok(U2.st === 4 && U2.bat === 'venceu', 'st=4 e bat=venceu depois de vencer'); ok((await h.dec()).upper_batalha.v === 2, 'upper_batalha +2'); }
  await upperEn(j);
  await h.tp(0, -85.8); await h.olha([0, .9, -88.4]); await esp(300); await h.agir('Os tênis sagrados'); await esp(200); await h.fala([2]); await esp(200);
  const d = await h.dec(); ok(d.upper_tocou && d.upper_tocou.v === -2, 'tocou sem promessa: upper_tocou -2'); await j.foto('upper-13-tocou');
  await j.espera(() => G.L.id === 'salabranca', 20000).catch(() => {}); ok(await j.jogo(() => G.L.id) === 'salabranca', 'seguiu para a sala branca');
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

// EN=1: nada da batalha pode ficar em português na tela
async function upperEn(j) {
  if (!EN) return;
  // __i18nFaltas guarda tudo o que passou pelo tradutor (inclusive o inglês já traduzido): sobra só o que ainda é português
  const f = await j.jogo(() => [...window.__i18nFaltas].map(t => t.replace(/Fl[ée]gui|Marcão|Calçaria|Fungu\w+|Acerolitos?|Orelha|Davy\w*|Eduardo|Luís/gi, '')).filter(t => /[à-ú]|\b(você|dói|golpes?|passarinho|goiabas?|ela|seu|sua|pra|com|não|vai|mais|calçada|turnos?|tênis|ATACAR|FUGIR|VOLTAR|BICADA|ASSOBIO|MERGULHO|ARREPIO|GOIABAS?|DICA|FOCO|GUARDA|FIRME|ERROU|PV)\b/i.test(t) && !/oDavyy|amigos|tela inicial|sala\b|github|suno|^Falar com|Pegar|NAVIRA|Sente no computador|^Os tênis sagrados$/i.test(t)));
  console.log('  sem inglês:', JSON.stringify(f)); ok(f.length === 0, 'tudo da batalha tem tradução (' + f.length + ' em português na tela)');
}

async function cenarioFuga() {
  console.log('== fuga: cai uma vez (recomeça com mais fôlego), usa Dica/Goiaba/Arrepio e foge');
  const { j, h } = await novo('fuga');
  await j.jogo(() => { const d = G.L.debug; d.U.obj = { cad: 1, esc: 1, cai: 1 }; d.U.mk = 6; d.U.prom = 1; d.setSt(3); d.U.intro = 1; d.U.egg = 1; });
  await h.tp(0, -80); await h.agir('Falar com a Upper'); await h.fala([1]);
  await j.espera(() => G.L.debug.B.on && G.L.debug.B.menu, 30000);
  ok((await j.jogo(() => G.L.debug.U.st)) === 4, 'st=4 já na batalha (o save volta nela)');
  // 1) Dica: espia o golpe do PRÓXIMO turno e deixa o próximo golpe do passarinho mais forte
  await h.menu('main'); await j.foto('upper-12-menu-principal'); await h.pick(1); await h.menu('item'); await j.foto('upper-12b-menu-item'); await h.pick(1);
  await h.menu('main'); let s = await h.bat();
  const dica = await h.B(() => ({ d: G.L.debug.B.dica, foco: G.L.debug.B.s.p.foco, prox: G.L.debug.B.s.intent.nome }));
  ok(s.turno === 2 && dica.d && dica.d === dica.prox && dica.foco === 1, 'Dica: no turno 2 ela mostra o golpe que vem (' + dica.d + ') e o passarinho está com FOCO');
  // 2) Goiaba com a vida cheia não gasta o turno (volta ao menu)
  await h.B(() => { const s = G.L.debug.B.s; s.hp = s.hpMax; });
  await h.pick(1); await h.menu('item'); const t1 = (await h.bat()).turno; await h.pick(0); await h.menu('main'); ok((await h.bat()).turno === t1, 'goiaba com vida cheia: não gasta o turno');
  // 3) Golpe: Mergulho (pode errar, mas o turno passa) e Arrepio
  await h.pick(0); await h.menu('golpe'); await j.foto(TOQUE ? 'upper-12c-golpes-toque' : 'upper-12c-golpes'); ok((await h.bat()).nopt === 5, 'menu de golpes: 4 golpes + voltar'); await h.pick(2); await h.menu('main'); ok((await h.bat()).turno === 3, 'Mergulho gastou o turno 2');
  await h.pick(0); await h.menu('golpe'); await h.pick(3); await h.menu('main'); ok((await h.bat()).turno === 4, 'Arrepio gastou o turno 3');
  // 4) Goiaba com a vida baixa cura e gasta uma
  await h.B(() => { G.L.debug.B.s.hp = 20; }); await h.pick(1); await h.menu('item'); await h.pick(0); await h.menu('main'); s = await h.bat(); ok(s.goi === 1 && s.hp > 20, 'goiaba curou e sobrou 1 (hp=' + s.hp + ' goi=' + s.goi + ')');
  // 5) cai: fica com 1 de vida e ataca até perder; a luta recomeça com mais fôlego
  let guarda = 0; for (let i = 0; i < 14 && (await h.B(() => G.L.debug.U.bats)) < 2; i++) {
    const m = await h.bat(); if (m.on && m.choosing && m.menu === 'main') { await h.B(() => { const s = G.L.debug.B.s; s.hp = 1; s.p.guarda = 0; s.u.desfoca = 0; }); await h.pick(0); await h.menu('golpe'); await h.pick(0); }
    await esp(1500);
  }
  await j.espera(() => G.L.debug.U.bats === 2 && G.L.debug.B.on && G.L.debug.B.menu && G.state.choosing, 40000);
  s = await h.bat(); ok(s.hpMax === 80 && s.hp === 80 && s.uhp === s.uhpMax && s.goi === 2, 'recomeçou com mais fôlego (80 de vida, ela de volta ao máximo, 2 goiabas)'); await j.foto('upper-13-recomeco');
  // 6) fugir pede confirmação; VOLTAR não foge
  await h.menu('main'); await h.pick(2); await h.menu('fugir'); ok((await h.bat()).nopt === 2, 'FUGIR pede confirmação (2 opções)'); await h.pick(1); await h.menu('main'); ok(await h.B(() => G.L.debug.B.on && !G.L.debug.U.bat), 'VOLTAR na confirmação não foge');
  await h.pick(2); await h.menu('fugir'); await h.pick(0);
  await j.espera(() => G.L.debug.U.bat === 'fugiu', 20000);   // ainda dentro das falas de despedida: o save já tem que valer como fase terminada
  { const sv = await j.jogo(() => { const s = JSON.parse(localStorage.getItem('registro1367-save-1') || '{}'); return { st: s.flags && s.flags.upper && s.flags.upper.st, p: s.flags && s.flags.portas && s.flags.portas.upperflags, d: !!(s.clues && s.clues.diario) }; }); ok(sv.st === 5 && sv.p === 1 && sv.d, 'save gravado na hora da fuga: st=5, porta e página do diário (' + JSON.stringify(sv) + ')'); }
  await j.espera(() => G.L.id === 'salabranca', 40000).catch(() => {}); ok(await j.jogo(() => G.L.id) === 'salabranca', 'fugir leva para a sala branca');
  const f = await j.jogo(() => { const F = G.state.flags; return { st: F.upper.st, bat: F.upper.bat, fim: F.upper.fim, bats: F.upper.bats, porta: (F.portas || {}).upperflags, diario: !!G.state.clues.diario, dec: F.dec && F.dec.upper_batalha, tocou: F.dec && F.dec.upper_tocou, dev: F.dec && F.dec.upper_devolveu }; });
  ok(f.st === 5 && f.bat === 'fugiu' && f.fim === '' && f.bats === 2, 'st=5, U.bat=fugiu, U.fim fica vazio (o diário não lê isso como "toquei"), tentativas=2');
  ok(f.dec && f.dec.v === -1 && !f.tocou && !f.dev, 'upper_batalha -1 e nenhuma decisão dos tênis'); ok(f.porta === 1 && f.diario, 'portas.upperflags=1 e página do diário liberada (final C possível)');
  await upperEn(j);
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

// controle SIMULADO (navigator.getGamepads trocado, igual ao gamepad.mjs): nenhum controle físico é usado
const PAD = () => { const p = window.__pad = { conectado: false, b: new Array(17).fill(0), a: [0, 0, 0, 0] };
  navigator.getGamepads = () => [p.conectado ? { id: 'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)', index: 0, connected: true, mapping: 'standard', timestamp: performance.now(), axes: p.a.slice(), buttons: p.b.map(v => ({ pressed: v > .5, touched: v > 0, value: v })), vibrationActuator: { playEffect: () => Promise.resolve() } } : null, null, null, null]; };
async function cenarioPad() {
  console.log('== pad: o menu da batalha pelo controle simulado (direcional + A)');
  const save = { fase: 'upperflags', noticed: 0, clues: {}, penas: 0, flags: { upper: { st: 4, obj: { cad: 1, esc: 1, cai: 1 }, mk: 6, prom: 1, acero: 'ajudou', fungu: 0, intro: 1, egg: 1, vigs: 1, fim: '' }, dec: {} }, pos: { x: 0, z: -84, yaw: 0 }, t: Date.now() };
  const j = await abre({ srv, nav, q: 'debug', save, antes: PAD, meta: { zerou: true, tut: { basico: 1 } }, ...OPC }); await j.page.evaluate(() => document.getElementById('mCont').click());
  await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 });
  const h = ajudantes(j), aperta = async (b, ms = 90) => { const N = { A: 0, DOWN: 13, SEL: 8 }[b]; await j.jogo(([n, v]) => { window.__pad.b[n] = v; }, [N, 1]); await esp(ms); await j.jogo(([n, v]) => { window.__pad.b[n] = v; }, [N, 0]); await esp(160); };
  await j.jogo(() => { window.__pad.conectado = true; }); await aperta('SEL', 60); await esp(300);
  ok(await j.jogo(() => G.E.entrada) === 'pad', 'o controle foi reconhecido (E.entrada = pad)');
  await h.menu('main', 40000); await esp(300);
  await aperta('A'); await h.menu('golpe', 15000); ok(true, 'A no menu principal abre os golpes (ATACAR é a opção marcada)');
  await aperta('DOWN'); await j.foto('upper-17-pad-foco'); await aperta('A');
  await esp(600); ok(await j.jogo(() => /ASSOBIO|WHISTLE/.test(G.L.debug.B.msgEl.textContent)), 'direcional ↓ + A escolhem o golpe 2 (ASSOBIO)');
  await h.menu('main', 40000);
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

async function cenarioRetoma() {
  console.log('== retoma: save no meio das marcas e na vigília');
  const save = { fase: 'upperflags', noticed: 0, clues: {}, penas: 0, flags: { upper: { st: 2, obj: { cad: 1, esc: 1, cai: 1 }, mk: 2, prom: 1, acero: 'ajudou', fungu: 0, intro: 0, egg: 0, vigs: 0, fim: '' }, dec: { upper_promessa: { v: 2, q: 'upper' } } }, pos: { x: 0, z: -30, yaw: 0 }, t: Date.now() };
  let j = await abre({ srv, nav, q: 'debug' + (TOQUE ? '&touch' : ''), save, meta: { zerou: true, tut: { basico: 1 } }, ...OPC }); await j.page.evaluate(() => document.getElementById('mCont').click());
  await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await esp(1500);
  const U = await j.jogo(() => ({ st: G.L.debug.U.st, mk: G.L.debug.U.mk, z: G.player.pos.z, abertas: G.L.debug.MK.filter(o => o.on && !o.clean).length, limpas: G.L.debug.MK.filter(o => o.clean).length, objs: Object.values(G.L.debug.OBJS).filter(o => o.g.visible).length, obj: G.L.objetivo() }));
  ok(U.st === 2 && U.mk === 2 && Math.abs(U.z + 30) < .5, 'voltou na posição e no estágio (z=' + U.z.toFixed(1) + ')'); ok(U.limpas === 2 && U.objs === 0, 'duas marcas já limpas, objetos não reaparecem'); ok(/2\/3/.test(U.obj), 'objetivo: ' + U.obj);
  await esp(4000); ok(await j.jogo(() => G.L.debug.MK.filter(o => o.on && !o.clean).length) >= 1, 'as marcas restantes voltam a aparecer');
  await j.foto('upper-14-retoma'); await j.fecha();
  // vigília: o save guarda o estágio 3 no santuário
  const save2 = JSON.parse(JSON.stringify(save)); save2.flags.upper.st = 3; save2.flags.upper.mk = 6; save2.flags.upper.intro = 1; save2.pos = { x: 0, z: -78, yaw: 0 };
  j = await abre({ srv, nav, q: 'debug' + (TOQUE ? '&touch' : ''), save: save2, meta: { zerou: true, tut: { basico: 1 } }, ...OPC }); await j.page.evaluate(() => document.getElementById('mCont').click());
  await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await esp(1500);
  const r = await j.jogo(() => ({ st: G.L.debug.U.st, z: G.player.pos.z, aberto: G.L.walkable(0, -90), objetivo: G.L.objetivo() }));
  ok(r.st === 3 && r.aberto && Math.abs(r.z + 78) < .5, 'retomou no santuário, muro aberto'); await j.foto('upper-15-retoma-santuario');
  await j.fecha();
  // save ANTIGO (v1.0) parado em st 4 (vigília vencida, escolha dos tênis pendente): sem U.bat, o jogo volta na batalha
  const save3 = JSON.parse(JSON.stringify(save)); Object.assign(save3.flags.upper, { st: 4, mk: 6, intro: 1, egg: 1, vigs: 1 }); delete save3.flags.upper.bat; delete save3.flags.upper.bats; save3.pos = { x: 0, z: -84, yaw: 0 };
  j = await abre({ srv, nav, q: 'debug' + (TOQUE ? '&touch' : ''), save: save3, meta: { zerou: true, tut: { basico: 1 } }, ...OPC }); await j.page.evaluate(() => document.getElementById('mCont').click());
  await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 });
  const h = ajudantes(j); await j.espera(() => G.L.debug.B.on && G.L.debug.B.menu && G.state.choosing, 40000);
  ok(await j.jogo(() => G.L.debug.U.st === 4 && !G.L.debug.U.bat && G.L.debug.U.bats === 1), 'save antigo em st 4 retomou direto na batalha'); await j.foto(TOQUE ? 'upper-16-retoma-batalha-toque' : 'upper-16-retoma-batalha');
  ok(await j.jogo(() => G.L.objetivo()).then(o => /Derrote|Prove/.test(o)), 'objetivo da batalha'); 
  await j.jogo(() => { G.L.debug.B.s.uhp = 5; }); await h.joga(m => m === 'main' ? 0 : m === 'golpe' ? 0 : 2);
  await esp(3000); await h.fala(); await esp(3500); await h.fala(); const U4 = await h.U(); ok(U4.bat === 'venceu' && U4.st === 4, 'venceu a batalha retomada: bat=venceu');
  await h.tp(0, -85.8); await esp(300); ok(await j.jogo(() => G.L.interactables.map(o => o.userData.it).some(i => { try { return !!(i && i.label && i.label().includes('Os tênis sagrados')); } catch (e) { return false; } })), 'depois de vencer, os tênis ficam liberados');
  await upperEn(j);
  console.log('  erros de console:', j.erros.length ? j.erros.slice(0, 5) : 'nenhum'); if (j.erros.length) ruim++;
  await j.fecha();
}

for (const c of quais) { try { await ({ bom: cenarioBom, mau: cenarioMau, fuga: cenarioFuga, pad: cenarioPad, retoma: cenarioRetoma })[c](); } catch (e) { ruim++; console.log('  EXCEÇÃO em', c, e.message.split('\n')[0]); } }
await nav.close(); srv.fecha(); console.log(ruim ? ruim + ' falha(s)' : 'tudo ok'); process.exit(ruim ? 1 : 0);
