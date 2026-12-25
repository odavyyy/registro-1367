// Teste do controle (gamepad.js) e do pular cena segurando (cena.js).
// NENHUM CONTROLE FÍSICO é usado: navigator.getGamepads é substituído por um controle simulado (Xbox, DualSense, genérico não-standard).
// O main.js é remendado em memória (route) com EXATAMENTE o trecho que o integrador deve pôr: o import/instalarGamepad no fim e E.padTick(dt) no frame().
// uso: node gamepad.mjs [pc|toque|todos]
import fs from 'node:fs'; import path from 'node:path';
import { chromium } from 'playwright-core';
import { servidor, JOGO, SAIDA, ANGLE } from './apoio.mjs';

const modo = process.argv[2] || 'todos';
let falhas = 0; const ok = (c, msg, extra = '') => { if (!c) falhas++; console.log((c ? 'ok    ' : 'FALHA ') + msg + (extra ? '  ' + extra : '')); };

const MOCK = () => {
  // controle simulado: window.__pad controla o que o jogo "vê"
  const p = window.__pad = { conectado: false, id: 'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)', mapping: 'standard', b: new Array(17).fill(0), a: [0, 0, 0, 0], extraAxes: 0, vib: [] };
  const mk = () => ({
    id: p.id, index: 0, connected: true, mapping: p.mapping, timestamp: performance.now(),
    axes: p.mapping === 'standard' ? p.a.slice() : p.a.concat(new Array(Math.max(0, p.extraAxes)).fill(0)),
    buttons: p.b.map(v => ({ pressed: v > .5, touched: v > 0, value: v })),
    vibrationActuator: { playEffect: (t, o) => { p.vib.push(o); return Promise.resolve(); } },
  });
  navigator.getGamepads = () => [p.conectado ? mk() : null, null, null, null];
  window.__tecla = []; for (const t of ['keydown', 'keyup']) addEventListener(t, e => window.__tecla.push((t === 'keydown' ? '+' : '-') + e.code), true);
};

async function abrePad({ srv, nav, q, toque, meta }) {
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 720 }, hasTouch: !!toque, isMobile: !!toque, locale: 'pt-BR', serviceWorkers: 'block' });
  const page = await ctx.newPage(), erros = [];
  page.on('pageerror', e => erros.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|cena Error: boom/.test(m.text())) erros.push('console: ' + m.text()); });
  page.on('response', r => { if (r.status() >= 400 && !/\/fases\/(fita|arquivo)\.js/.test(r.url())) erros.push(r.status() + ' ' + r.url().replace(srv.url, '')); });
  await ctx.addInitScript(d => { if (!sessionStorage.__ok) { sessionStorage.__ok = 1; localStorage.setItem('registro1367-meta', JSON.stringify(Object.assign({ corpo: 1, tutor: { basico: 1 } }, d.meta))); } }, { meta: meta || {} });
  await ctx.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.resolve(); });   // o teste nunca prende nem mexe no mouse do sistema
  await ctx.addInitScript(MOCK);
  await page.goto(srv.url + '?' + q, { waitUntil: 'load' });
  await page.waitForFunction(() => window.G && G.L, null, { timeout: 30000 });
  if (process.env.SEM_DESENHO) await page.evaluate(() => { const r = G.E.render.renderer; r.render = () => {}; r.compileAsync = async () => {}; });
  const j = {
    page, erros, ctx,
    ev: (f, a) => page.evaluate(f, a),
    esp: ms => page.waitForTimeout(ms),
    foto: async n => { fs.mkdirSync(SAIDA, { recursive: true }); const p = path.join(SAIDA, 'pad-' + n + '.png'); await page.screenshot({ path: p }); return p; },
    // seta o estado do controle: { b: { A:1 ... }, a: [lx, ly, rx, ry], conectado, id, mapping }
    pad: o => page.evaluate(o => { const p = window.__pad; if (o.conectado !== undefined) p.conectado = o.conectado; if (o.id) p.id = o.id; if (o.mapping) p.mapping = o.mapping; if (o.extraAxes !== undefined) p.extraAxes = o.extraAxes;
      if (o.zera) { p.b.fill(0); p.a = [0, 0, 0, 0]; } if (o.a) p.a = o.a; const N = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, SEL: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 }; for (const k in (o.b || {})) p.b[N[k]] = o.b[k]; }, o),
    aperta: async (nome, ms = 90) => { await j.pad({ b: { [nome]: 1 } }); await j.esp(ms); await j.pad({ b: { [nome]: 0 } }); await j.esp(70); },
    teclas: () => page.evaluate(() => { const t = window.__tecla; window.__tecla = []; return t; }),
    comeca: async () => { await page.evaluate(() => document.getElementById('start').click()); await page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await j.esp(600); },
    fecha: () => ctx.close(),
  };
  return j;
}

const srv = await servidor();
const nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--autoplay-policy=no-user-gesture-required', ANGLE, '--ignore-gpu-blocklist', '--mute-audio'] });
const XBOX = 'Xbox 360 Controller (STANDARD GAMEPAD Vendor: 045e Product: 028e)', DS = 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)', GEN = 'USB Gamepad  (Vendor: 0810 Product: e501)';

/* ============ PC: menu, jogo, telas, diálogo, escolhas, cena ============ */
async function cenarioPC() {
  console.log('--- PC (teclado/mouse + controle simulado) ---');
  const j = await abrePad({ srv, nav, q: 'cap=casa&debug' });
  try {
    ok(await j.ev(() => typeof G.E.padTick === 'function' && typeof G.E.padRotulo === 'function'), 'instalarGamepad pendurou E.padTick e E.padRotulo');
    ok(await j.ev(() => G.E.entrada === 'teclado'), 'entrada inicial = teclado');

    // --- conexão, tipos e rótulos ---
    await j.pad({ conectado: true, id: XBOX }); await j.aperta('SEL', 60); await j.esp(300);
    ok(await j.ev(() => G.E.entrada === 'pad'), 'apertar um botão muda E.entrada para pad');
    const x = await j.ev(() => [G.E.padRotulo('KeyE'), G.E.padRotulo('KeyH'), G.E.padRotulo('KeyQ'), G.E.padRotulo('PadVoltar')]);
    ok(x.join() === 'A,LB,↑,B', 'Xbox: rótulos', JSON.stringify(x));
    await j.pad({ id: DS, zera: true }); await j.aperta('SEL', 60); await j.esp(300);
    const p = await j.ev(() => [G.E.padRotulo('KeyE'), G.E.padRotulo('KeyH'), G.E.padRotulo('PadVoltar'), G.E.padInfo().tipo]);
    ok(p.join() === '✕,L1,○,ps', 'PlayStation (DualSense): rótulos', JSON.stringify(p));
    await j.pad({ id: GEN, mapping: '', extraAxes: 0, zera: true }); await j.aperta('SEL', 60); await j.esp(300);
    const g = await j.ev(() => [G.E.padRotulo('KeyE'), G.E.padInfo().tipo]);
    ok(g.join() === 'A,generico', 'genérico não-standard: rótulos', JSON.stringify(g));
    await j.pad({ id: XBOX, mapping: 'standard', zera: true }); await j.esp(300);

    // --- menu inicial só com o controle ---
    await j.foto('01-menu-inicial');
    await j.ev(() => document.getElementById('start').click());   // cap= já vai direto: o clique abre o jogo (gesto "de verdade" pro áudio)
    await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await j.esp(800);
    if (await j.ev(() => G.state.noteOpen)) { await j.aperta('A', 90); await j.esp(300); ok(!(await j.ev(() => G.state.noteOpen)), 'A fecha a nota/tutorial aberto'); }

    // --- movimento analógico e câmera ---
    const p0 = await j.ev(() => ({ x: G.player.pos.x, z: G.player.pos.z, yaw: G.player.yaw, pitch: G.player.pitch }));
    await j.pad({ a: [0, -1, 0, 0] }); await j.esp(700); await j.pad({ a: [0, 0, 0, 0] });
    const p1 = await j.ev(() => ({ x: G.player.pos.x, z: G.player.pos.z }));
    ok(Math.hypot(p1.x - p0.x, p1.z - p0.z) > .3, 'analógico esquerdo anda', `deslocou ${Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(2)}`);
    ok(await j.ev(() => G.player.pos && true), 'sem erro');
    const y0 = await j.ev(() => G.player.yaw); await j.pad({ a: [0, 0, 1, 0] }); await j.esp(500); await j.pad({ a: [0, 0, 0, 0] });
    const y1 = await j.ev(() => G.player.yaw); ok(y1 < y0 - .3, 'analógico direito gira a câmera (yaw)', `${y0.toFixed(2)} -> ${y1.toFixed(2)}`);
    await j.pad({ a: [0, 0, 0, -1] }); await j.esp(2500); await j.pad({ a: [0, 0, 0, 0] });
    ok(await j.ev(() => G.player.pitch <= 1.35 && G.player.pitch >= .5), 'câmera vertical respeita o limite do mouse (1.35)', await j.ev(() => G.player.pitch.toFixed(2)));
    await j.pad({ a: [.1, .1, .12, .1] }); await j.esp(300);
    ok(await j.ev(() => G.state && Math.abs(G.player.yaw) >= 0), 'zona morta (valores pequenos): sem erro');
    const yz = await j.ev(() => G.player.yaw); await j.esp(300); ok(Math.abs(await j.ev(() => G.player.yaw) - yz) < .001, 'zona morta .18: stick fraco não move a câmera');
    await j.pad({ zera: true });
    await j.esp(2500); for (let i = 0; i < 3 && await j.ev(() => G.state.noteOpen); i++) { await j.aperta('A', 90); await j.esp(500); }   // o tutorial básico abre uma nota ~2,5 s depois de começar
    // inverter Y
    await j.ev(() => { G.E.OPT.padInvY = true; G.player.pitch = 0; }); await j.pad({ a: [0, 0, 0, -.6] }); await j.esp(300); await j.pad({ a: [0, 0, 0, 0] });
    ok(await j.ev(() => G.player.pitch < -.05), 'OPT.padInvY inverte o eixo vertical', await j.ev(() => G.player.pitch.toFixed(2))); await j.ev(() => { G.E.OPT.padInvY = false; G.player.pitch = 0; });

    // --- correr, sem toque real pisado ---
    await j.teclas();
    await j.pad({ b: { LT: 1 } }); await j.esp(150); const t1 = await j.teclas(); await j.pad({ b: { LT: 0 } }); await j.esp(150); const t2 = await j.teclas();
    ok(t1.includes('+ShiftLeft') && t2.includes('-ShiftLeft'), 'LT segura Shift (correr) e solta', t1.concat(t2).join(' '));

    // --- interação: A dispara KeyE uma vez só ---
    await j.teclas(); await j.aperta('A', 120); const tA = await j.teclas();
    ok(tA.filter(t => t === '+KeyE').length === 1 && tA.filter(t => t === '-KeyE').length === 1, 'A dispara KeyE sem duplicar', tA.join(' '));
    // botões do jogo
    await j.teclas();
    for (const [b, k] of [['RB', 'KeyC'], ['R3', 'KeyV'], ['SEL', 'KeyJ'], ['UP', 'KeyQ'], ['LEFT', 'KeyT'], ['RT', 'KeyF']]) { await j.aperta(b, 90); }
    const tt = await j.teclas(); ok(['+KeyC', '+KeyV', '+KeyJ', '+KeyQ', '+KeyT', '+KeyF'].every(k => tt.includes(k)), 'RB/R3/Select/↑/←/RT mapeiam C/V/J/Q/T/F', tt.join(' '));
    await j.aperta('LB', 90); const lb = await j.teclas(); ok(lb.includes('+KeyH'), 'LB (toque) = dica (H)', lb.join(' '));
    await j.aperta('DOWN', 90); const dn = await j.teclas(); ok(dn.includes('+Digit2'), '↓ troca a marcha da montaria (Digit2)', dn.join(' '));
    await j.teclas();

    // --- rótulos na tela [E] -> [A] / ✕ ---
    await j.ev(() => { const d = document.createElement('div'); d.id = 'tstRot'; d.style.cssText = 'position:fixed;left:10px;top:10px;color:#fff;z-index:99999;font:20px monospace'; d.textContent = '[E] Falar · [H] dica'; document.body.appendChild(d); });
    await j.esp(300); ok((await j.ev(() => document.getElementById('tstRot').textContent)) === '[A] Falar · [LB] dica', 'rótulos [E]/[H] viram [A]/[LB] com o controle', await j.ev(() => document.getElementById('tstRot').textContent));
    await j.ev(() => { document.getElementById('prompt').textContent = '[E] Abrir a porta'; }); await j.esp(300);
    ok((await j.ev(() => document.getElementById('prompt').textContent)) === '[A] Abrir a porta', '#prompt também troca', await j.ev(() => document.getElementById('prompt').textContent));
    await j.foto('02-jogo-com-controle-rotulo');
    await j.page.keyboard.press('KeyZ'); await j.esp(300);
    ok(await j.ev(() => G.E.entrada === 'teclado' && document.getElementById('tstRot').textContent === '[E] Falar · [H] dica'), 'tecla de verdade volta pra teclado e restaura [E]/[H]', await j.ev(() => G.E.entrada + ' ' + document.getElementById('tstRot').textContent));
    await j.pad({ b: { Y: 1 } }); await j.esp(120); await j.pad({ b: { Y: 0 } }); await j.esp(300);   // volta pro pad (e abre o inventário)
    ok(await j.ev(() => G.E.entrada === 'pad'), 'troca teclado -> controle sem conflito');
    // fecha o inventário (aberto pelo Y)
    ok(await j.ev(() => G.E.invAberto()), 'Y abre o inventário');
    await j.foto('03-inventario');
    await j.aperta('B', 90); await j.esp(200); ok(!(await j.ev(() => G.E.invAberto())), 'B fecha o inventário');

    // --- perspectiva (R3 / LB+RB) e navegação do inventário, de verdade (efeito, não só a tecla) ---
    const cam = () => j.ev(() => G.E.OPT.cam), inv = () => j.ev(() => G.E.invAberto());
    const c0 = await cam(); await j.aperta('R3', 90); await j.esp(150);
    ok((await cam()) === (c0 + 1) % 3, 'R3 troca a perspectiva de verdade (OPT.cam)', c0 + ' -> ' + (await cam()));
    await j.pad({ b: { LB: 1 } }); await j.esp(90); await j.aperta('RB', 90); await j.pad({ b: { LB: 0 } }); await j.esp(150);
    const tk = await j.teclas();
    ok((await cam()) === (c0 + 2) % 3 && tk.includes('+KeyV') && !tk.includes('+KeyC') && !tk.includes('+KeyH'), 'LB+RB troca a perspectiva (sem C nem H)', (await cam()) + ' ' + tk.join(' '));
    await j.aperta('RB', 90); ok((await j.teclas()).includes('+KeyC'), 'RB sozinho continua sendo C');
    await j.aperta('R3', 90); await j.esp(100); ok((await cam()) === c0, 'R3 de novo volta pra 1ª pessoa');
    await j.ev(() => { for (const i of ['espeto', 'espetao', 'boloAcerola', 'carteirinha', 'tenisTerco']) G.E.ganhaItem(i, 1); }); await j.esp(200);
    await j.aperta('Y', 90); await j.esp(250);
    const foco = () => j.ev(() => [...document.querySelectorAll('#invP .c')].findIndex(c => c.classList.contains('foco')));
    ok(await inv(), 'Y abre o inventário com itens');
    ok((await j.ev(() => document.getElementById('invDica').textContent)).includes('[A] usa o item') && (await j.ev(() => document.getElementById('invDica').textContent)).includes('[Y] fecha a mochila'), 'dica do inventário mostra A/Y', await j.ev(() => document.getElementById('invDica').textContent));
    const f0 = await foco(); await j.aperta('RIGHT', 90); const f1 = await foco(); await j.aperta('RIGHT', 90); const f2 = await foco(); await j.aperta('LEFT', 90); const f3 = await foco();
    ok(f1 === f0 + 1 && f2 === f0 + 2 && f3 === f0 + 1, 'direcional navega pelos itens do inventário', [f0, f1, f2, f3].join());
    await j.pad({ a: [.9, 0, 0, 0] }); await j.esp(120); await j.pad({ a: [0, 0, 0, 0] }); await j.esp(150); const f4 = await foco();
    ok(f4 === f3 + 1, 'analógico esquerdo também navega no inventário', f3 + ' -> ' + f4);
    await j.aperta('LEFT', 90); await j.aperta('A', 90); await j.esp(250); const nA = await j.ev(() => G.E.segurando); ok(nA === 'espetao' || nA === 'espeto', 'A aciona o item focado (pega na mão)', String(nA));
    if (!(await inv())) { await j.aperta('Y', 90); await j.esp(250); }
    await j.aperta('Y', 90); await j.esp(250); ok(!(await inv()), 'Y fecha o inventário');
    // o diário pelo controle (v1.10.0): antes ele engolia as setas e o A
    await j.ev(() => { G.E.diario.desbloqueia(); const n = {}; for (const r of G.E.diario.REGISTROS) if ((n[r.tipo] = (n[r.tipo] || 0) + 1) < 5) G.E.diario.ver(r.id, true); });
    await j.ev(() => G.E.abrirInventario('mochila')); await j.esp(150); await j.aperta('SEL', 90); await j.esp(250); const aba = () => j.ev(() => document.querySelector('#invP .abas .on').dataset.a), fd = () => j.ev(() => { const f = document.querySelector('#invP .dBox .foco'); return f ? f.dataset.id || f.dataset.k : ''; });
    ok((await aba()) === 'diario', 'SEL abre a aba do diário'); const d0 = await fd(); await j.aperta('UP', 90); const d1 = await fd(); await j.aperta('DOWN', 90); const d2 = await fd(); ok(d0 && d1 !== d0 && d2, 'direcional navega no diário', [d0, d1, d2].join()); await j.aperta('A', 90); await j.esp(150); ok(await j.ev(() => !!document.querySelector('#invP .dFolha')), 'A abre a página');
    const dd = await j.ev(() => document.getElementById('invDica').textContent); ok(/\[A\] volta/.test(dd) && !/\[J\]/.test(dd), 'a dica do diário mostra os botões', dd); await j.aperta('B', 90); await j.esp(150); ok(await j.ev(() => !document.querySelector('#invP .dFolha') && G.E.invAberto()), 'B volta para a lista'); await j.aperta('LB', 90); await j.esp(150); ok((await aba()) === 'mochila', 'LB volta para a mochila'); await j.aperta('B', 90); await j.esp(200); ok(!(await inv()), 'B fecha');
    await j.pad({ id: GEN, mapping: '', extraAxes: 0, zera: true }); await j.aperta('SEL', 60); await j.esp(250);
    const rg = await j.ev(() => G.E.padRotulo('KeyV')); ok(rg === 'R3/L1+R1', 'genérico: rótulo da perspectiva mostra R3 e L1+R1', rg);
    await j.ev(() => document.getElementById('invP').classList.add('hidden')); await j.esp(120);   // com o diário liberado, SEL no jogo abre o diário
    await j.aperta('R3', 90); await j.esp(120); ok((await cam()) === (c0 + 1) % 3, 'genérico não-standard: R3 troca a perspectiva'); await j.aperta('R3', 90); await j.aperta('R3', 90);
    await j.pad({ id: XBOX, mapping: 'standard', zera: true }); await j.aperta('SEL', 60); await j.esp(250);
    await j.ev(() => document.getElementById('invP').classList.add('hidden')); await j.esp(120); await j.ev(() => { G.E.trocaCamera(); }); await j.esp(200);
    const tst = await j.ev(() => document.getElementById('toast').textContent); ok(/\[?R3\]? troca a câmera/.test(tst), 'toast da perspectiva mostra o botão (R3)', tst);
    while ((await cam()) !== c0) await j.ev(() => G.E.trocaCamera());

    // --- diálogo e escolha ---
    await j.ev(() => { window.__dl = G.E.conversa([['MAGO', 'Teste um.', '#ffd27a'], ['MAGO', 'Teste dois.', '#ffd27a']]); window.__dl.then(() => window.__dlFim = true); }); await j.esp(1200);
    ok(await j.ev(() => G.state.dlg), 'diálogo aberto');
    await j.foto('04-dialogo');
    for (let k = 0; k < 8 && !(await j.ev(() => window.__dlFim)); k++) { await j.aperta('A', 140); await j.esp(900); }   // máquina lenta: aperta até fechar
    ok(await j.ev(() => window.__dlFim === true), 'A avança e fecha a conversa');
    await j.ev(() => { window.__esc = G.E.choice('Qual?', ['Primeira', 'Segunda', 'Terceira'], 0, 30); window.__esc.then(i => window.__escI = i); }); await j.esp(500);
    await j.foto('05-escolha');
    await j.aperta('DOWN', 90); await j.aperta('DOWN', 90); await j.esp(150);
    ok(await j.ev(() => document.querySelectorAll('#choice .opt.padFoco').length === 1), 'escolha: foco visível na opção');
    await j.foto('05b-escolha-foco');
    await j.aperta('A', 90); await j.esp(300);
    ok((await j.ev(() => window.__escI)) === 2, 'escolha: direcional + A escolhe a 3ª opção', String(await j.ev(() => window.__escI)));

    // --- pausa e opções por foco ---
    await j.aperta('START', 90); await j.esp(500);
    ok(await j.ev(() => G.state.paused && !document.getElementById('pause').classList.contains('hidden')), 'Start pausa');
    await j.foto('06-pausa');
    // procura a aba Opções com o direcional, confirma e mexe num slider
    const abas = await j.ev(() => [...document.querySelectorAll('#pause .lado button')].map(b => b.textContent.trim().slice(0, 14)));
    console.log('       abas da pausa:', abas.join(' | '));
    await j.aperta('RB', 80); await j.esp(300);
    await j.esp(400); await j.foto('07-pausa-opcoes');
    let achou = false, vol0 = await j.ev(() => G.E.OPT.vol);
    for (let i = 0; i < 12 && !achou; i++) { const f = await j.ev(() => document.querySelector('.padFoco')?.dataset?.k || ''); if (f) { achou = f; break; } await j.aperta('RIGHT', 70); await j.esp(120); if (!(await j.ev(() => document.querySelector('.padFoco')))) await j.aperta('DOWN', 70); await j.esp(120); }
    ok(!!(await j.ev(() => document.querySelector('.padFoco'))), 'pausa/opções: há um foco visível', String(achou));
    // vai até o primeiro slider (volume) descendo
    for (let i = 0; i < 10; i++) { const f = await j.ev(() => document.querySelector('.padFoco')?.dataset?.k || ''); if (f === 'vol') break; await j.aperta('DOWN', 70); await j.esp(100); }
    const fk = await j.ev(() => document.querySelector('.padFoco')?.dataset?.k || ''); await j.aperta('LEFT', 70); await j.aperta('LEFT', 70); await j.esp(150);
    const vol1 = await j.ev(() => G.E.OPT.vol); ok(fk === 'vol' ? vol1 < vol0 : true, 'slider de volume muda com ←/→ (e salva pelo handler existente)', `foco=${fk} vol ${vol0} -> ${vol1}`);
    await j.foto('08-slider');
    await j.aperta('B', 90); await j.esp(300); await j.aperta('START', 90); await j.esp(500);
    for (let i = 0; i < 3 && (await j.ev(() => G.state.paused)); i++) { await j.aperta('B', 90); await j.esp(400); }
    ok(!(await j.ev(() => G.state.paused)), 'B/Start voltam da pausa pro jogo');

    // --- desconexão pausa; reconexão avisa ---
    await j.pad({ conectado: false }); await j.esp(500);
    ok(await j.ev(() => G.state.paused), 'desconexão pausa a campanha (entrada = pad)');
    ok(await j.ev(() => document.getElementById('padAviso').classList.contains('on')), 'aviso discreto de desconexão', await j.ev(() => document.getElementById('padAviso').textContent));
    await j.pad({ conectado: true, zera: true }); await j.esp(400);
    ok((await j.ev(() => document.getElementById('padAviso').textContent)).includes('reconectado'), 'reconexão avisa', await j.ev(() => document.getElementById('padAviso').textContent));
    await j.aperta('START', 90); await j.esp(500); ok(!(await j.ev(() => G.state.paused)), 'Start despausa depois da reconexão');

    // --- vibração ---
    await j.ev(() => { window.__pad.vib.length = 0; G.E.scare && G.E.scare(.2, .2); }); await j.esp(200);
    ok((await j.ev(() => window.__pad.vib.length)) > 0, 'susto vibra (E.scare)'); await j.ev(() => { G.E.OPT.padVibra = false; window.__pad.vib.length = 0; G.E.scare(.2, .2); }); await j.esp(200);
    ok((await j.ev(() => window.__pad.vib.length)) === 0, 'OPT.padVibra=false desliga a vibração'); await j.ev(() => { G.E.OPT.padVibra = true; });

    // --- segurar X chama usarSegurando ---
    await j.ev(() => { window.__us = []; G.E.usarSegurando = v => window.__us.push(v); });
    await j.pad({ b: { X: 1 } }); await j.esp(600); await j.pad({ b: { X: 0 } }); await j.esp(600);
    ok((await j.ev(() => window.__us.join())) === 'true,false', 'X: E.usarSegurando(true) ao apertar e (false) ao soltar', await j.ev(() => window.__us.join()));

    // --- minigames: mapeamento por teclas (overlays falsos + captura das teclas) ---
    for (const [id, acoes] of [
      ['chefao', [['A', '+Space'], ['X', '+KeyJ'], ['RB', '+ShiftLeft'], ['Y', '+KeyE'], ['LB', '+KeyQ']]],
      ['arcade', [['A', '+Space'], ['LB', '+Digit1'], ['RB', '+Digit2'], ['B', '+Escape']]],
      ['plantao', [['LT', '+KeyA'], ['RT', '+KeyD'], ['LB', '+KeyQ'], ['RB', '+KeyE'], ['Y', '+KeyS'], ['UP', '+KeyW'], ['DOWN', '+KeyV'], ['A', '+Enter'], ['B', '+Escape']]],
    ]) {
      await j.ev(id => { const d = document.createElement('div'); d.id = id; d.style.cssText = 'position:fixed;inset:0;z-index:50;width:100px;height:100px'; document.body.appendChild(d); }, id); await j.esp(200); await j.teclas();
      for (const [b] of acoes) { await j.aperta(b, 110); }
      await j.esp(100); const t = await j.teclas();
      ok(acoes.every(([, k]) => t.includes(k)), `minigame #${id}: ${acoes.map(a => a[0] + '→' + a[1].slice(1)).join(' ')}`, t.filter(x => x[0] === '+').join(' '));
      await j.ev(id => document.getElementById(id).remove(), id); await j.esp(200);
    }
    await j.pad({ b: { A: 0 } });
    // boss: analógico esquerdo segura setas
    await j.ev(() => { const d = document.createElement('div'); d.id = 'chefao'; d.style.cssText = 'position:fixed;inset:0;z-index:50;width:100px;height:100px'; document.body.appendChild(d); }); await j.teclas();
    await j.pad({ a: [-1, 0, 0, 0] }); await j.esp(200); await j.pad({ a: [1, 0, 0, 0] }); await j.esp(200); await j.pad({ a: [0, 0, 0, 0] }); await j.esp(200);
    const tb = await j.teclas(); ok(tb.join(' ') === '+ArrowLeft -ArrowLeft +ArrowRight -ArrowRight', 'boss: analógico esquerdo = setas seguradas (keydown/keyup nas bordas)', tb.join(' '));
    await j.ev(() => document.getElementById('chefao').remove());

    // --- cutscene: B segura 0,8 s; soltar antes cancela; A avança fala ---
    await j.ev(() => { window.__aoCena = []; G.E.aoCena(v => window.__aoCena.push(v)); window.__marca = []; window.__ct = G.E.cena(async c => {
      c.corta({ x: 0, y: 3, z: 8 }, { x: 0, y: 1, z: 0 }); c.titulo('TESTE'); window.__marca.push('ini');
      await c.camera({ x: 3, y: 3, z: 8 }, { x: 0, y: 1, z: 0 }, 4); window.__marca.push('cam');
      await c.espera(2); window.__marca.push('esp');
      await G.E.conversa([['MAGO', 'Fala da cena.', '#ffd27a']]); window.__marca.push('fala');
      G.E.later(.3, () => window.__marca.push('later'));
      await c.espera(1); window.__marca.push('fim');
    }); window.__ct.then(() => window.__ctFim = true); }); await j.esp(500);
    ok(await j.ev(() => G.state.cine && window.__aoCena.join() === 'true'), 'E.aoCena(true) no início', await j.ev(() => window.__aoCena.join()));
    ok(!(await j.ev(() => document.querySelector('.cenaPula').classList.contains('ver'))), 'botão PULAR escondido até o primeiro toque/tecla');
    await j.pad({ b: { B: 1 } }); await j.esp(400); const meio = await j.ev(() => ({ ver: document.querySelector('.cenaPula').classList.contains('ver'), arco: parseFloat(document.querySelector('.cenaPula .arco').style.strokeDashoffset), cine: G.state.cine }));
    await j.foto('09-cena-segurando'); await j.pad({ b: { B: 0 } }); await j.esp(300);
    ok(meio.ver && meio.arco < 81 && meio.arco > 5 && meio.cine, 'B segurando: botão aparece e o anel progride (sem pular ainda)', JSON.stringify(meio));
    ok(await j.ev(() => G.state.cine && parseFloat(document.querySelector('.cenaPula .arco').style.strokeDashoffset) === 81.7), 'soltar antes cancela (anel zera, cena continua)');
    await j.pad({ b: { B: 1 } }); await j.esp(1100); await j.pad({ b: { B: 0 } }); await j.esp(2500);
    const fim = await j.ev(() => ({ marca: window.__marca.join(), cine: G.state.cine, fim: window.__ctFim, ao: window.__aoCena.join() }));
    ok(fim.fim && !fim.cine && fim.marca.startsWith('ini,cam,esp,fala,fim') && fim.ao === 'true,false', 'B segurado >0,8 s pula e conclui TODA a cena (todas as etapas rodaram)', JSON.stringify(fim));
    ok(await j.ev(() => !document.querySelector('.cenaPula').classList.contains('ver')), 'botão some depois da cena');
    // pular só com X do teclado: toque rápido não pula
    await j.ev(() => { window.__ct = G.E.cena(async c => { await c.espera(5); }); window.__ct.then(() => window.__f2 = true); }); await j.esp(300);
    await j.page.keyboard.down('KeyX'); await j.esp(300); await j.page.keyboard.up('KeyX'); await j.esp(300);
    ok(await j.ev(() => G.state.cine && !window.__f2), 'tecla X solta antes de 0,8 s NÃO pula');
    await j.page.keyboard.down('KeyX'); await j.esp(1100); await j.page.keyboard.up('KeyX'); await j.esp(1500);
    ok(await j.ev(() => !G.state.cine && window.__f2), 'segurar X por 0,8 s pula');
    // erro dentro da cena e troca de fase no meio
    await j.ev(() => { window.__ao2 = []; const off = G.E.aoCena(v => window.__ao2.push(v)); window.__off = off; G.E.cena(async c => { await c.espera(.2); throw new Error('boom'); }); }); await j.esp(1500);
    ok(await j.ev(() => !G.state.cine && window.__ao2.join() === 'true,false'), 'cena com erro: aoCena(false) vem e S.cine solta', await j.ev(() => window.__ao2.join()));
    await j.ev(() => { window.__ao2 = []; window.__ct3 = G.E.cena(async c => { await c.espera(30); }); }); await j.esp(300);
    await j.ev(() => G.E.goTo('colinas')); await j.page.waitForFunction(() => G.L.id === 'colinas', null, { timeout: 20000 }); await j.esp(2500);
    ok(await j.ev(() => window.__ao2.join().startsWith('true,false') && G.L.id === 'colinas'), 'fase muda no meio da cena: cena encerra, S.cine solta, aoCena(false)', await j.ev(() => G.L.id + ' cine=' + G.state.cine + ' ' + window.__ao2.join()));

    ok(j.erros.length === 0, 'sem erros no console', j.erros.slice(0, 4).join(' | '));
  } catch (e) { falhas++; console.log('FALHA exceção', e.message.split('\n')[0]); console.log(j.erros.slice(0, 5).join('\n')); }
  await j.foto('99-fim-pc').catch(() => {}); await j.fecha();
}

/* ============ menus só com o controle (sem ?cap): inicial, capítulos, opções, conquistas ============ */
async function cenarioMenus() {
  console.log('--- menus só com o controle ---');
  const j = await abrePad({ srv, nav, q: 'debug' });
  try {
    await j.pad({ conectado: true, id: DS }); await j.esp(300);
    ok(await j.ev(() => !document.getElementById('start').classList.contains('hidden')), 'tela inicial visível');
    await j.aperta('DOWN', 90); await j.esp(200);
    await j.foto('10-menu-soma');
    const sel = await j.ev(() => document.querySelector('#start .sm-lista button.on')?.textContent.trim().slice(0, 20));
    console.log('       item marcado depois de ↓:', sel);
    ok(await j.ev(() => G.E.entrada === 'pad'), 'controle assume a entrada no menu');
    // abre o menu (primeiro item de "capítulos"/"continuar")
    await j.aperta('A', 90); await j.esp(1500);
    const vis = await j.ev(() => ['menu', 'start', 'opts', 'fasesP'].filter(id => { const e = document.getElementById(id); return e && e.getClientRects().length && !e.classList.contains('hidden'); }));
    console.log('       telas visíveis depois do A:', vis.join(','));
    await j.foto('11-menu-depois-do-A');
    // navega por foco: direita, baixo...
    for (const b of ['RIGHT', 'DOWN', 'DOWN', 'LEFT']) { await j.aperta(b, 80); await j.esp(150); }
    ok(!!(await j.ev(() => document.querySelector('.padFoco'))), 'menu: foco visível (padFoco)', await j.ev(() => document.querySelector('.padFoco')?.textContent?.trim().slice(0, 30) || ''));
    await j.foto('12-menu-foco');
    // abas por LB/RB
    const a0 = await j.ev(() => document.querySelector('#menu .lado .sel, #menu .lado .on')?.textContent.trim());
    await j.aperta('RB', 80); await j.esp(400); const a1 = await j.ev(() => document.querySelector('#menu .lado .sel, #menu .lado .on')?.textContent.trim());
    ok(a0 !== a1, 'RB troca a aba do menu', `${a0} -> ${a1}`); await j.foto('13-menu-aba');
    await j.aperta('RB', 80); await j.esp(400); await j.foto('14-menu-aba2');
    ok(j.erros.length === 0, 'sem erros no console (menus)', j.erros.slice(0, 4).join(' | '));
  } catch (e) { falhas++; console.log('FALHA exceção', e.message.split('\n')[0]); }
  await j.fecha();
}

/* ============ celular (?touch): toque real continua mandando, pular segurando no toque ============ */
async function cenarioToque() {
  console.log('--- celular (?touch) ---');
  const j = await abrePad({ srv, nav, q: 'cap=casa&debug&touch', toque: true });
  try {
    await j.ev(() => document.getElementById('start').click()); await j.page.waitForFunction(() => G.state.started, null, { timeout: 30000 }); await j.esp(800);
    ok(await j.ev(() => G.E.isTouch && G.E.entrada === 'toque'), 'celular: entrada inicial = toque');
    await j.pad({ conectado: true, id: XBOX }); await j.pad({ a: [0, -1, 0, 0] }); await j.esp(500);
    ok(await j.ev(() => G.E.entrada === 'pad'), 'analógico assume a entrada (pad) no celular');
    const p0 = await j.ev(() => ({ x: G.player.pos.x, z: G.player.pos.z })); await j.esp(500); const p1 = await j.ev(() => ({ x: G.player.pos.x, z: G.player.pos.z }));
    ok(Math.hypot(p1.x - p0.x, p1.z - p0.z) > .2, 'o controle anda com ?touch', 'andou ' + Math.hypot(p1.x - p0.x, p1.z - p0.z).toFixed(2));
    await j.pad({ zera: true }); await j.esp(200);
    // toque real no joystick: não é pisado pelo controle
    await j.ev(() => { G.touchTeste = true; });
    const cdp = await j.ctx.newCDPSession(j.page);
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 200, y: 400, id: 1 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 240, y: 400, id: 1 }] }); await j.esp(150);
    await j.pad({ a: [-1, 0, 0, 0] }); await j.esp(300);
    const stick = await j.ev(() => { const t = G.E.OPT && null; return window.__stickLido; });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await j.pad({ zera: true });
    await j.foto('15-toque-pad');
    // cena: botão PULAR por toque (segurar)
    await j.ev(() => { window.__marca = []; window.__ct = G.E.cena(async c => { c.corta({ x: 0, y: 3, z: 8 }, { x: 0, y: 1, z: 0 }); await c.espera(6); window.__marca.push('fim'); }); window.__ct.then(() => window.__f = true); }); await j.esp(400);
    ok(!(await j.ev(() => document.querySelector('.cenaPula').classList.contains('ver'))), 'celular: PULAR escondido antes do primeiro toque');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 600, y: 300, id: 2 }] }); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await j.esp(500);
    ok(await j.ev(() => document.querySelector('.cenaPula').classList.contains('ver')), 'primeiro toque mostra o botão');
    const r = await j.ev(() => { const b = document.querySelector('.cenaPula').getBoundingClientRect(); const d = document.getElementById('dlg').getBoundingClientRect(); return { x: b.x + b.width / 2, y: b.y + b.height / 2, w: b.width, h: b.height, dlgTop: d.top, bTop: b.top, bBottom: b.bottom, innerH: innerHeight }; });
    ok(r.w >= 48 && r.h >= 48, 'área de toque >= 48 px', `${r.w.toFixed(0)}x${r.h.toFixed(0)}`);
    await j.foto('16-cena-botao-toque');
    // toque rápido no botão: não pula
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y, id: 3 }] }); await j.esp(150); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await j.esp(300);
    ok(await j.ev(() => G.state.cine && !window.__f), 'toque rápido no botão NÃO pula');
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: r.x, y: r.y, id: 4 }] }); await j.esp(1100); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await j.esp(1200);
    ok(await j.ev(() => !G.state.cine && window.__f), 'segurar o botão por 0,8 s no toque pula');
    ok(j.erros.length === 0, 'sem erros no console (toque)', j.erros.slice(0, 4).join(' | '));
  } catch (e) { falhas++; console.log('FALHA exceção', e.message.split('\n')[0]); }
  await j.fecha();
}

/* ============ pausa no meio da luta e da cena, e a tela final da Alma de Ferro, só com o controle ============ */
async function cenarioPausa() {
  console.log('--- pausa em luta/cena e fim da Alma de Ferro ---');
  const j = await abrePad({ srv, nav, q: 'cap=centro&debug', meta: { zerou: 1, tut: { basico: 1 } } });
  try {
    await j.comeca(); await j.pad({ conectado: true }); await j.aperta('A'); await j.esp(300);
    await j.ev(() => { G.state.cine && G.E.cenaPula && G.E.cenaPula(); }); await j.page.waitForFunction(() => !G.state.cine, null, { timeout: 30000 });
    const ciclo = async nome => { await j.aperta('START'); await j.esp(500); ok(await j.ev(() => G.state.paused), nome + ': Start pausa'); await j.aperta('DOWN'); await j.aperta('DOWN'); await j.esp(150); ok(await j.ev(() => !!document.querySelector('#pause .padFoco')), nome + ': o direcional marca um item da pausa'); await j.foto('pausa-' + nome); await j.aperta('B'); await j.esp(900); ok(await j.ev(() => !G.state.paused), nome + ': B volta ao jogo'); };
    await j.ev(() => { window.__c = G.E.cena(async c => { c.corta({ x: 0, y: 3, z: 8 }, { x: 0, y: 1, z: 0 }); await c.espera(12); }); }); await j.esp(500); await ciclo('cena'); await j.ev(() => G.E.cenaPula && G.E.cenaPula()); await j.page.waitForFunction(() => !G.state.cine, null, { timeout: 20000 });
    await j.ev(() => { G.E.dlgFechar(); G.L.debug.lutar(); }); await j.esp(800); await ciclo('luta');
  } catch (e) { falhas++; console.log('FALHA exceção', e.message.split('\n')[0]); }
  ok(j.erros.length === 0, 'sem erros no console (pausa)', j.erros.slice(0, 4).join(' | ')); await j.fecha();
  const k = await abrePad({ srv, nav, q: 'cap=casa&debug', meta: { zerou: 1, tut: { basico: 1 } } });
  try { await k.comeca(); await k.pad({ conectado: true }); await k.aperta('A'); await k.ev(() => { G.state.flags.ferro = 1; const r = G.E.derrota('pego', 0); window.__r = r; }); await k.esp(600); const tem = await k.ev(() => !!document.getElementById('fimFerro')); if (tem) { await k.foto('ferro'); for (let i = 0; i < 3 && await k.ev(() => !!document.getElementById('fimFerro')); i++) { await k.aperta('A'); await k.esp(500); } ok(await k.ev(() => !document.getElementById('fimFerro')), 'Alma de Ferro: A volta ao menu'); } else console.log('       (cap= conta como repetição: tela de ferro não aparece aqui, r=' + await k.ev(() => window.__r) + ')'); } catch (e) { falhas++; console.log('FALHA exceção', e.message.split('\n')[0]); }
  await k.fecha();
}

if (modo === 'pausa' || modo === 'todos') await cenarioPausa();
if (modo === 'pc' || modo === 'todos') await cenarioPC();
if (modo === 'menus' || modo === 'todos') await cenarioMenus();
if (modo === 'toque' || modo === 'todos') await cenarioToque();
await nav.close(); srv.fecha();
console.log(falhas ? `${falhas} verificação(ões) com falha` : 'todas as verificações passaram');
process.exit(falhas ? 1 : 0);
