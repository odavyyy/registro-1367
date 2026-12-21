// A fase "O Bicho que Não Sabe": percorre pelas interações de verdade (it.act, teclas 1-3 nas escolhas, E nas notas, dlgNext nas falas).
// uso: node bicho.mjs [confiou|sozinho|pad|retoma]...   (sem argumento roda os quatro, um depois do outro; rode em paralelo com comandos separados)
//   confiou = ajudar e PERDOAR (final bom), sozinho = BATALHAR (final ruim), pad = controle (mock da Gamepad API).
//   TOQUE=1: celular (toques nos botões, arrastar pra desviar).  EN=1: em inglês (confere que a tela da batalha não perde tradução).
import { abre } from './apoio.mjs';
let falhas = 0; const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
const cenas = process.argv.slice(2).length ? process.argv.slice(2) : ['confiou', 'sozinho', 'pad', 'retoma'];
const TOQUE = !!process.env.TOQUE, EN = !!process.env.EN;
const ABRE = o => abre({ ...o, toque: TOQUE, locale: EN ? 'en-US' : undefined });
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

// a batalha pelas entradas de verdade: teclado (Enter, setas) ou toque (tap nos botões); plano({ent,bateu,usou,saber,turno,menus}) devolve { m: 0|1|2, s: [índices do submenu] }
const rect = j => j.jogo(() => { const c = document.querySelector('#bichoBat canvas').getBoundingClientRect(); return { x: c.x, y: c.y, w: c.width, h: c.height }; });
async function tocaTela(j, bx, by) { const r = await rect(j); await j.page.touchscreen.tap(r.x + bx / 426 * r.w, r.y + by / 240 * r.h); }
const estado = j => j.jogo(() => { const d = G.L.debug.bat; if (!d || !d.ativo()) return null; const B = d.B; return { fase: B.fase, sel: B.sel, vel: B.vel, sub: B.sub, nsub: B.subOps.length, ent: B.ent, bateu: B.bateu, p: B.bar && B.bar.p, usou: { ...B.usou }, saber: B.saber, turno: B.turno, hp: B.hp, bx: B.bird.x, by: B.bird.y, quedas: B.quedas, btn: d.BTN }; });
async function lutar(j, plano, log = {}) {
  const t0 = Date.now(); let menus = 0, subs = [], mexeu = false; if (EN) await j.jogo(() => { window.__falt2 = new Set(); const T0 = I18N.T; I18N.T = s => { const r = T0(s); if (r === s && /[A-Za-zÀ-ÿ]{3}/.test(s) && window.I18N_EN[s.replace(/\d+/g, "#")] === undefined) window.__falt2.add(s); return r; }; });
  while (Date.now() - t0 < 150000) {
    const st = await estado(j); if (!st) return true; if (st.fase !== 'esq' && st.vel !== 1) await j.jogo(() => { G.L.debug.bat.B.vel = 1; }); if (process.env.DEBUG && j.erros.length && !log.er) { log.er = 1; console.log('  ERRO', j.erros[0]); } if (process.env.DEBUG && st.fase !== log.ult) { log.ult = st.fase; console.log('  [' + ((Date.now() - t0) / 1000).toFixed(1) + 's] fase=' + st.fase + ' sel=' + st.sel + ' ent=' + st.ent + ' hp=' + st.hp + ' saber=' + st.saber + ' turno=' + st.turno); }
    if (st.fase === 'fala') { TOQUE ? await tocaTela(j, 213, 130) : await j.page.keyboard.press('Enter'); await j.page.waitForTimeout(70); }
    else if (st.fase === 'menu') {
      const pl = plano({ ...st, menus }); subs = pl.s ? [...pl.s] : []; subs.m = pl.m; menus++; log.menus = menus;
      await j.page.waitForTimeout(120);
      if (TOQUE) await tocaTela(j, st.btn[subs.m][0] + 50, st.btn[subs.m][1] + 12);
      else { for (let k = st.sel; k !== subs.m; k = (k + 1) % 3) await j.page.keyboard.press('ArrowRight'); await j.page.keyboard.press('Enter'); }
      await j.page.waitForTimeout(150);
    } else if (st.fase === 'sub') {
      const alvo = subs.length ? subs.shift() : -1; await j.page.waitForTimeout(120);
      if (alvo < 0) { TOQUE ? await tocaTela(j, 374, 120) : await j.page.keyboard.press('KeyX'); }
      else if (TOQUE) await tocaTela(j, 120, 112 + 8 + alvo * 12 + 6);
      else { for (let k = st.sub; k !== alvo; k = (k + 1) % st.nsub) await j.page.keyboard.press('ArrowDown'); await j.page.keyboard.press('Enter'); }
      await j.page.waitForTimeout(150);
    } else if (st.fase === 'barra') {
      await j.espera(() => { const b = G.L.debug.bat.B.bar; return !b || b.ok || Math.abs(b.p - .5) < .03; }, 6000).catch(() => {});
      TOQUE ? await tocaTela(j, 213, 140) : await j.page.keyboard.press('Enter'); await j.page.waitForTimeout(150);
    } else if (st.fase === 'esq') {
      await j.jogo(() => { G.L.debug.bat.B.vel = 1; });
      if (!mexeu) {   // desviar de verdade: segura o direcional (ou arrasta o dedo) e confere que o passarinho andou
        const x0 = st.bx;
        if (TOQUE) { await j.jogo(() => { const o = document.getElementById('bichoBat'), r = o.querySelector('canvas').getBoundingClientRect(); const ev = (t, x) => o.dispatchEvent(new PointerEvent(t, { bubbles: true, pointerId: 7, clientX: x, clientY: r.y + r.height * .6, pointerType: 'touch' })); ev('pointerdown', r.x + r.width * .5); ev('pointermove', r.x + r.width * .4); window.__ev = ev; }); }
        else await j.page.keyboard.down('ArrowLeft');
        await j.page.waitForTimeout(260); const dep = await estado(j);
        if (TOQUE) await j.jogo(() => window.__ev('pointerup', 0)); else await j.page.keyboard.up('ArrowLeft');
        if (dep && dep.fase === 'esq') { mexeu = true; diz(dep.bx < x0 - 4, 'o passarinho andou pra esquerda (' + x0.toFixed(0) + ' → ' + dep.bx.toFixed(0) + ')'); }
      }
      await j.jogo(() => { G.L.debug.bat.B.vel = 9; }); await j.page.waitForTimeout(150); if (process.env.DEBUG) console.log('   esq', JSON.stringify(await j.jogo(() => { try { G.L.debug.bat.tick(.02); } catch (e) { return String(e.stack).slice(0, 300); } const B = G.L.debug.bat.B; return [B.atq && B.atq.id, B.atq && +B.atq.t.toFixed(2), B.vel, B.bul.length, B.hp, B.on]; })));
    } else await j.page.waitForTimeout(80);
  }
  return false;
}
// EN=1: tudo que a batalha manda traduzir (falas) e os rótulos fixos desenhados têm que estar no dicionário
async function confereTraducao(j) {
  if (!EN) return;
  const f = await j.jogo(() => [...window.__falt2, ...['BATALHAR', 'FALAR', 'PERDOAR', 'PASSARINHO', 'SABER', 'ENTENDER', 'TEORIAS', '‹ VOLTAR', 'ERROU', 'EM CHEIO!', 'aperte no meio', 'toque no meio', 'toque para escolher', 'arraste para mover o passarinho', 'mova o passarinho com o direcional', 'mova o passarinho com as setas', 'escolher', 'confirmar', 'voltar'].filter(k => !window.I18N_EN[k])]);
  diz(!f.length, 'tradução: tudo da batalha está no dicionário' + (f.length ? ' → ' + JSON.stringify(f.slice(0, 12)) : ''));
}
async function ate3D(j, cond) { return drena(j, [0], cond); }
async function fim3D(j) { try { await drena(j, [], 'G.L.id === "salabranca"'); } catch (e) {} await j.espera(() => G.L.id === 'salabranca', 60000); await j.page.waitForTimeout(400); }
async function preparaFecho(j) {   // atalho do arquivo: pistas, duas teorias e a dúvida já resolvida; falar com o Bicho abre a conversa final
  await j.jogo(() => { const F = G.L.debug.F; F.intro = true; F.rota = 'confiou'; F.pistas = { ass: 1, inf: 1, fita: 1 }; F.teorias = ['assobio', 'nome']; F.teoria = 'assobio'; F.duvida = 'acolheu'; F.contou = 'contou'; G.player.pos.set(0, 0, -2); });
  await bicho(j);
}

async function confiou() {
  const j = await ABRE({ q: 'cap=bicho&debug', tela: TELA, meta: { zerou: true, tut: { basico: 1 }, passaro: 'arquivista', conq: { quenada: 1 } } });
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
  // o fechamento: a conversa, a batalha estilo Undertale e o final BOM (FALAR x3, depois PERDOAR)
  await j.jogo(() => G.player.pos.set(0, 0, -2));
  await bicho(j);
  await ate3D(j, 'G.L.debug.bat && G.L.debug.bat.ativo()'); await j.page.waitForTimeout(1800); await j.foto('bicho-batalha-entrada');
  diz(await j.jogo(() => G.L.debug.C.climax && G.L.debug.C.u > .5), 'a conversa de clímax entortou a sala antes da batalha');
  diz(!!await j.jogo(() => G.L.debug.bat.ativo()), 'a batalha abriu');
  diz(await j.jogo(() => { const d = G.L.debug.bat.passaroCanvas().getContext('2d').getImageData(6, 7, 1, 1).data, c = G.E.passaro.atual().c[0], h = n => parseInt(c.slice(n, n + 2), 16); return d[0] === h(1) && d[1] === h(3) && d[2] === h(5); }), 'o passarinho usa a skin atual (' + await j.jogo(() => G.E.passaro.atual().nome) + ')');
  await j.espera(() => G.L.debug.bat.B.fase === 'fala' || G.L.debug.bat.B.fase === 'menu', 6000); await j.foto('bicho-batalha-fala');
  const planoPaz = e => [{ m: 1, s: [0, 0] }, { m: 1, s: [1] }, { m: 1, s: [2] }, { m: 2 }][Math.min(e.menus, 3)];
  const log = {}; await j.jogo(() => { G.L.debug.bat.B.vel = 1; });
  const ok = await lutar(j, planoPaz, log); diz(ok, 'a batalha terminou (' + log.menus + ' turnos de menu)'); await confereTraducao(j);
  diz(await j.jogo(() => G.L.debug.F.fim) === 'perdao' && await j.jogo(() => G.E.decidiu('bicho_perdao')) === 2, 'fim: perdão (+2)');
  diz(await j.jogo(() => G.L.debug.F.bat.ent) === 3 && await j.jogo(() => G.L.debug.F.bat.golpes) === 0, 'ajudou 3 vezes e não bateu');
  diz(await j.jogo(() => !!G.state.flags.dec.bicho_perdao && !G.state.flags.dec.bicho_batalha), 'só a decisão de perdão foi gravada');
  await fim3D(j);
  diz(await j.jogo(() => G.L.id) === 'salabranca' && await j.jogo(() => (G.state.flags.portas || {}).bicho) === 1, 'portas.bicho marcado e saída pra sala branca');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

async function sozinho() {
  const j = await ABRE({ q: 'cap=bicho&debug', tela: TELA, meta: { zerou: true, tut: { basico: 1 }, passaro: 'arquivista', conq: { quenada: 1 } } });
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
  // o fechamento pelo lado ruim: PERDOAR cedo não vale; BATALHAR até o fim; PERDOAR depois de bater também não vale
  await j.jogo(() => G.player.pos.set(0, 0, -2)); await bicho(j);
  await ate3D(j, 'G.L.debug.bat && G.L.debug.bat.ativo()'); await j.page.waitForTimeout(1500);
  const planoBat = e => e.menus === 0 ? { m: 2 } : e.menus === 2 ? { m: 2 } : { m: 0 };
  const log = {}; await j.jogo(() => { G.L.debug.bat.B.vel = 1; });
  const vigia = setInterval(() => j.jogo(() => { const d = G.L.debug.bat; if (!d || !d.ativo() || !d.B.fala) return; const t = d.B.fala.l[d.B.fala.i].t; if (/terminei de não saber|finished not knowing/.test(t)) window.__r1 = 1; if (/Eu ia\. Não consigo|I was going to\. I can/.test(t)) window.__r2 = 1; }).catch(() => {}), 120);
  const ok = await lutar(j, planoBat, log); clearInterval(vigia);
  diz(ok, 'a batalha terminou (' + log.menus + ' turnos de menu)'); await confereTraducao(j);
  diz(await j.jogo(() => G.L.debug.F.fim) === 'batalha' && await j.jogo(() => G.E.decidiu('bicho_batalha')) === -3, 'fim: batalha (-3)');
  diz(await j.jogo(() => G.L.debug.F.bat.golpes) >= 2, 'bateu ' + await j.jogo(() => G.L.debug.F.bat.golpes) + 'x até zerar o SABER');
  diz(await j.jogo(() => window.__r1 === 1) && await j.jogo(() => window.__r2 === 1), 'PERDOAR cedo e PERDOAR depois de bater foram recusados');
  diz(await j.jogo(() => G.E.decidiu('bicho_perdao')) === undefined, 'não gravou a decisão de perdão');
  await j.page.waitForTimeout(1500); await j.foto('bicho-batalha-fim'); await fim3D(j);
  diz(await j.jogo(() => G.L.id) === 'salabranca' && await j.jogo(() => (G.state.flags.portas || {}).bicho) === 1, 'portas.bicho marcado e saída pra sala branca');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

// o controle: Gamepad API simulada (direcional/analógico, A, B); teclas sintéticas do gamepad.js não podem vazar pro jogo atrás
async function pad() {
  const j = await ABRE({ q: 'cap=bicho&debug', tela: TELA, meta: { zerou: true, tut: { basico: 1 } } });
  await j.comeca(); await j.page.waitForTimeout(1200);
  await j.jogo(() => { window.__gp = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false, value: 0 })), mapping: 'standard', id: 'Mock Pad' }; navigator.getGamepads = () => [window.__gp]; });
  const aperta = async i => { await j.jogo(i => { __gp.buttons[i].pressed = true; }, i); await j.page.waitForTimeout(110); await j.jogo(i => { __gp.buttons[i].pressed = false; }, i); await j.page.waitForTimeout(110); };
  await preparaFecho(j); await ate3D(j, 'G.L.debug.bat && G.L.debug.bat.ativo()'); await j.page.waitForTimeout(1200);
  const pos0 = await j.jogo(() => [G.player.pos.x, G.player.pos.z]);
  for (let k = 0; k < 90 && (await estado(j)).fase !== 'menu'; k++) { const st = await estado(j); if (st.fase === 'fala') await aperta(0); else if (st.fase === 'esq') { await j.jogo(() => { __gp.axes[0] = -1; G.L.debug.bat.B.vel = 9; }); await j.page.waitForTimeout(500); await j.jogo(() => { __gp.axes[0] = 0; }); } else await j.page.waitForTimeout(150); }
  diz((await estado(j)).fase === 'menu', 'pelo controle: A avança as falas, o analógico desvia, e chega no menu');
  diz(await j.jogo(([x, z]) => Math.hypot(G.player.pos.x - x, G.player.pos.z - z) < .01, pos0), 'o analógico não anda com o jogador por trás da batalha');
  await j.jogo(() => { G.L.debug.bat.B.vel = 1; });
  await aperta(15); diz((await estado(j)).sel === 1, 'direcional → seleciona FALAR');
  await j.jogo(() => document.body.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyE', bubbles: true }))); await j.page.waitForTimeout(150);
  diz((await estado(j)).fase === 'menu', 'tecla sintética do gamepad.js (E) não confirma nem interage atrás');
  await aperta(0); await j.page.waitForTimeout(200); diz((await estado(j)).fase === 'sub', 'A abre o FALAR');
  await aperta(13); diz((await estado(j)).sub === 1, 'direcional ↓ muda a opção do submenu');
  await aperta(1); await j.page.waitForTimeout(200); diz((await estado(j)).fase === 'menu', 'B volta do submenu');
  await j.foto('bicho-batalha-pad');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

async function retoma() {
  const save = { fase: 'bicho', noticed: 0, clues: {}, penas: 0, t: Date.now(), pos: { x: 2, z: -6, yaw: 0 },
    flags: { bichoF: { pistas: { ass: 1, inf: 1, fita: 1 }, teoria: null, rota: 'confiou', fim: null, teorias: [], intro: true, passarex: 1 } } };
  const j = await abre({ q: '', tela: TELA, save, meta: { zerou: true, tut: { basico: 1 } } });
  await j.jogo(() => { document.querySelector('#start [data-k="cont"]').click(); const b = document.querySelector('#start .sm-slot.ativo [data-k^="sl:c:"]') || document.querySelector('#start [data-k^="sl:c:"]'); if (b) b.click(); });
  await j.espera(() => G.state.started && G.L.id === 'bicho', 20000); await j.page.waitForTimeout(1500);
  const r = await j.jogo(() => ({ x: G.player.pos.x, z: G.player.pos.z, np: Object.keys(G.L.debug.F.pistas).length, u: G.L.debug.C.u, intro: G.L.debug.F.intro, busy: G.L.debug.C.busy, dlg: G.state.dlg }));
  diz(Math.abs(r.x - 2) < .3 && Math.abs(r.z + 6) < .3, 'voltou à posição salva ' + JSON.stringify([r.x, r.z]));
  diz(r.np === 3 && r.intro && r.u > .2, 'estado e sala deformada recuperados (u=' + r.u.toFixed(2) + ')');
  diz(!r.busy && !r.dlg, 'sem conversa de abertura repetida');
  await j.foto('bicho-retoma');
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 4).join(' | '));
  await j.fecha();
}

const M = { confiou, sozinho, pad, retoma };
for (const c of cenas) { console.log('--- ' + c); try { await M[c](); } catch (e) { falhas++; console.log('FALHA  ' + c + ': ' + e.message.split('\n')[0]); } }
process.exit(falhas ? 1 : 0);
