// CONTROLE (v1.0) — Gamepad API: a campanha inteira só com o controle.
//
// Como entra no jogo (main.js, no fim do arquivo):
//   import { instalarGamepad } from './gamepad.js';
//   instalarGamepad(E, { state, player, keys, touch, OPT, fechaNota: closeNote });
//   ...e no laço frame(), logo depois de updateTouchUI(): E.padTick && E.padTick(dt);   (roda em menu e pausa também)
//
// Princípios
//  · O controle NÃO duplica lógica: ele dispara os mesmos caminhos do teclado (KeyboardEvent sintético, keydown + keyup, sem repetir),
//    exceto o movimento (touch.stick, analógico) e a câmera (player.yaw/pitch com a mesma faixa do mouse).
//  · Telas (menu, opções, painéis, inventário, escolhas...) usam navegação por FOCO (direcional/analógico, A confirma, B volta) e um cursor
//    virtual no analógico direito pras telas que só têm clique (colorir, sinuca, plantão). Setas do teclado só são enviadas pro menu inicial
//    (soma.js) e pro inventário, que guardam a própria seleção — assim ninguém anda dois itens por toque.
//  · Mapeamento "standard" direto; controle não-standard recebe um palpite (ver normaliza()).
//  · Eventos sintéticos têm isTrusted=false: nada que o navegador exige de "gesto do usuário" funciona só com o controle. Ver "ÁUDIO" abaixo.
//
// ÁUDIO: apertar botão de controle NÃO conta como gesto de usuário para o AudioContext, pointer lock ou tela cheia (nem sempre, e varia por
// navegador). Quem começa o jogo só no controle pode ficar sem som: se o AudioContext continuar "suspended" mostramos o aviso discreto
// "aperte uma tecla ou toque na tela uma vez pra ligar o som" e retomamos no primeiro gesto de verdade (teclado/mouse/toque).
//
// API exposta em E: padTick(dt), padRotulo(code), entrada ('pad'|'teclado'|'toque'), aoEntrada(fn), padInfo(), vibra(forca, ms), padSolta()
//   E.usarSegurando(true|false)  → o integrador implementa (segurar X/□ pra comer); se não existir, cai no clique esquerdo sintético.
//   E.plantaoPad.acao(nome)      → se existir (plantão), recebe 'pE','pD','lE','lD','cam','duto','ventil','reboot','som','sair'.
//   E.pausar()                   → vem do ui.js.
const $ = id => document.getElementById(id);
const visivel = el => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const tt = s => (window.I18N && I18N.T ? I18N.T(s) : s);   // textos fixos entram no i18n-en-v100-controle.js

// botões do mapeamento standard
const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, SEL: 8, START: 9, L3: 10, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15, HOME: 16 };
// símbolos por tipo de controle
const ROT = {
  xbox:    { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'LB', RB: 'RB', LT: 'LT', RT: 'RT', SEL: 'View', START: 'Menu', L3: 'L3', R3: 'R3' },
  ps:      { A: '✕', B: '○', X: '□', Y: '△', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', SEL: 'Create', START: 'Options', L3: 'L3', R3: 'R3' },
  switch:  { A: 'B', B: 'A', X: 'Y', Y: 'X', LB: 'L', RB: 'R', LT: 'ZL', RT: 'ZR', SEL: '−', START: '+', L3: 'L3', R3: 'R3' },
  generico: { A: 'A', B: 'B', X: 'X', Y: 'Y', LB: 'L1', RB: 'R1', LT: 'L2', RT: 'R2', SEL: 'Select', START: 'Start', L3: 'L3', R3: 'R3' },
};
// qual botão do controle faz o papel de cada tecla do teclado (usado pelos rótulos [E], [H]...)
const TECLA_BOTAO = { KeyE: 'A', Enter: 'A', PadVoltar: 'B', KeyH: 'LB', KeyC: 'RB', KeyF: 'RT', KeyI: 'Y', Tab: 'Y', KeyJ: 'SEL', KeyV: 'R3', Escape: 'START', KeyP: 'START', KeyR: 'X', KeyX: 'B', Space: 'A', ShiftLeft: 'LT' };
const TECLA_DIR = { KeyQ: '↑', KeyT: '←→', Digit1: '↓', Digit2: '↓', Digit3: '↓' };
const TOKENS = { E: 'KeyE', H: 'KeyH', C: 'KeyC', T: 'KeyT', Q: 'KeyQ', V: 'KeyV', I: 'KeyI', J: 'KeyJ', F: 'KeyF', Tab: 'Tab', Esc: 'Escape', 'Espaço': 'Space', Space: 'Space', Shift: 'ShiftLeft' };
const TELAS = ['#saveIO',
  '#fimFerro', '#menu', '#pause', '#opts', '#how', '#cred', '#fasesP', '#extrasP', '#end', '#lost',
  '.cxP', '#cxChat.aberto', '#cxVoto', '#cxRes', '#cxMural', '#criaP', '#conqP', '#radioP:not(.bg)',
  '#invP', '#skinP', '#ctrlEd', '#apP', '#colorir', '#livro', '#telP', '#linhaP', '#masP', '#masB',
];
const SEL_FOCO = 'button:not(:disabled),a[href],input:not([type=hidden]):not(:disabled),select:not(:disabled),textarea:not(:disabled),summary,[role=button],[data-k],[data-c],[data-i],[data-a],[data-id],[data-t],[data-l],.c,.item,.opt,.tog,.mlink';
const SEL_VOLTA = '.back,.backMenu,#pCont,[data-a="fechar"],[data-x],.fecha,.close,button.nao';
const KEYMAP = c => /^Key/.test(c) ? c.slice(3).toLowerCase() : /^Digit/.test(c) ? c.slice(5) : c === 'Space' ? ' ' : /^Shift/.test(c) ? 'Shift' : c;

export function instalarGamepad(E, { state, player, keys, touch, OPT, fechaNota }) {
  // opções (padrões sem gravar: só vão pro localStorage quando a pessoa mexe)
  OPT.padZona ??= .18; OPT.padSens ??= 1; OPT.padInvY ??= false; OPT.padVibra ??= true;
  E.entrada = E.isTouch ? 'toque' : 'teclado';
  const L = () => E.L;

  /* ================= estilo ================= */
  const css = document.createElement('style');
  css.textContent = `
  body.entradaPad.cursorJogo,body.entradaPad.cursorJogo *{cursor:none!important}
  /* v1.6.0 · com um controle ligado, os botões da tela somem (exploração, minijogos e batalhas). Objetivo, vida, legendas e as escolhas (#tchoice) ficam */
  body.padLigado:not(.editando) #touch>:not(#tchoice):not(#tzLook){display:none!important}
  body.padLigado #cxJump,body.padLigado #cxAct,body.padLigado #bPulo,body.padLigado #bDescer,body.padLigado #bTiro{display:none!important}
  .padFoco{outline:3px solid #ffd94a!important;outline-offset:2px!important;box-shadow:0 0 0 6px rgba(255,217,74,.28),0 0 14px rgba(255,217,74,.55)!important;position:relative;z-index:1}
  #choice .opt.padFoco,#tchoice button.padFoco{background:rgba(255,217,74,.22)!important;color:#fff!important}
  #padCursor{position:fixed;left:0;top:0;width:24px;height:24px;z-index:9998;pointer-events:none;display:none;image-rendering:pixelated;will-change:transform}
  #padAviso{position:fixed;left:50%;bottom:calc(14px + env(safe-area-inset-bottom,0px));transform:translate(-50%,8px);z-index:9997;max-width:min(92vw,520px);padding:6px 14px;font:clamp(15px,2.6vmin,20px) 'VT323',monospace;letter-spacing:.04em;text-align:center;color:#ffe9a8;background:rgba(13,10,22,.88);border:2px solid #6a5a90;border-radius:8px;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s}
  #padAviso.on{opacity:.95;transform:translate(-50%,0)}`;
  document.head.appendChild(css);
  const aviso = document.createElement('div'); aviso.id = 'padAviso'; aviso.setAttribute('role', 'status'); aviso.setAttribute('data-no-tr', ''); document.body.appendChild(aviso);
  let avisoT = 0;
  const avisa = (txt, seg = 3.2) => { aviso.textContent = txt; aviso.classList.add('on'); clearTimeout(avisoT); avisoT = setTimeout(() => aviso.classList.remove('on'), seg * 1000); };
  const cur = document.createElement('div'); cur.id = 'padCursor';
  cur.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" shape-rendering="crispEdges"><path d="M2 1h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-5v1h1v1h1v2h1v2h-3v-1h-1v-2h-1v-1h-1v1h-1v1h-2z" fill="#2a1f52"/><path d="M3 3h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-4v1h1v1h1v2h1v1h-1v-1h-1v-2h-1v-1h-2v1h-1v1h-1z" fill="#ffd94a"/></svg>';
  document.body.appendChild(cur);

  /* ================= teclas sintéticas ================= */
  const seg = new Set();   // códigos que estão "apertados" por nós
  const alvoTecla = () => document.body;
  const disp = (tipo, code) => { try { alvoTecla().dispatchEvent(new KeyboardEvent(tipo, { code, key: KEYMAP(code), bubbles: true, cancelable: true })); } catch (e) { console.error('pad tecla', e); } };
  const aperta = code => { if (seg.has(code)) return; seg.add(code); disp('keydown', code); };
  const solta = code => { if (!seg.has(code)) return; seg.delete(code); disp('keyup', code); };
  const toca = code => { aperta(code); solta(code); };
  const mouse = (tipo, alvo = document.body) => { try { alvo.dispatchEvent(new MouseEvent(tipo, { button: 0, buttons: tipo === 'mouseup' ? 0 : 1, bubbles: true, cancelable: true })); } catch (e) {} };
  let usandoItem = false, tiroMouse = false, meuStick = false, corrida = false;
  function usar(on) {
    if (on === usandoItem) return; usandoItem = on;
    if (typeof E.usarSegurando === 'function') { E.usarSegurando(on); return; }
    // sem a função do integrador: o mesmo caminho do clique esquerdo (extras.js: segurar o clique come o espeto)
    const w = $('wrap'); if (on) { if (w) mouse('mousedown', w); } else mouse('mouseup', window);
  }
  // solta tudo que o controle segurava (desconexão, aba escondida, pausa, cena, troca de modo)
  function soltaTudo() {
    for (const c of [...seg]) solta(c);
    if (tiroMouse) { tiroMouse = false; mouse('mouseup', window); }
    if (usandoItem) usar(false);
    if (meuStick) { if (touch.moveId === null) touch.stick = null; meuStick = false; }
    if (corrida) corrida = false;
    E.cenaSegurar && E.cenaSegurar(false, 'pad');
    for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ShiftLeft']) if (keys[k] && !realKeys.has(k)) keys[k] = false;
  }
  E.padSolta = soltaTudo;
  const realKeys = new Set();
  addEventListener('keydown', e => { if (e.isTrusted) realKeys.add(e.code); }, true);
  addEventListener('keyup', e => { realKeys.delete(e.code); }, true);

  /* ================= qual dispositivo manda ================= */
  const ouvEntrada = new Set(); E.aoEntrada = fn => { ouvEntrada.add(fn); return () => ouvEntrada.delete(fn); };
  function setEntrada(n) {
    if (E.entrada === n) return;
    E.entrada = n;
    document.body.classList.toggle('entradaPad', n === 'pad');
    if (n === 'pad') { observa(true); troca(true); } else { observa(false); troca(false); limpaFoco(); cur.style.display = 'none'; soltaTudo(); }
    for (const f of [...ouvEntrada]) { try { f(n); } catch (e) {} }
  }
  const real = e => e.isTrusted;
  addEventListener('keydown', e => { if (real(e)) setEntrada('teclado'); }, { capture: true, passive: true });
  addEventListener('pointerdown', e => { if (real(e)) setEntrada(e.pointerType === 'mouse' ? 'teclado' : 'toque'); }, { capture: true, passive: true });
  addEventListener('touchstart', e => { if (real(e)) setEntrada('toque'); }, { capture: true, passive: true });
  addEventListener('mousemove', e => { if (real(e) && (Math.abs(e.movementX) + Math.abs(e.movementY) > 1)) setEntrada('teclado'); }, { capture: true, passive: true });
  // gesto de verdade: libera o áudio, se o controle começou o jogo sozinho
  let somAviso = false;
  const gesto = e => { if (!real(e)) return; const ac = E.ac && E.ac(); if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (er) {} } if (somAviso) { somAviso = false; aviso.classList.remove('on'); } };
  for (const ev of ['keydown', 'pointerdown', 'touchstart', 'mousedown']) addEventListener(ev, gesto, { capture: true, passive: true });

  /* ================= rótulos ================= */
  let tipo = 'generico', infoId = '';
  const nomeTipo = { xbox: 'Xbox', ps: 'PlayStation', switch: 'Nintendo', generico: 'genérico' };
  const nomeT = () => tipo === 'generico' ? tt('genérico') : nomeTipo[tipo];
  const detecta = id => /xbox|xinput|045e/i.test(id) ? 'xbox' : /dualsense|dualshock|playstation|054c|wireless controller|ps[345]/i.test(id) ? 'ps' : /nintendo|switch|057e|joy-?con|pro controller/i.test(id) ? 'switch' : 'generico';
  // E.padRotulo('KeyE') → 'A' (Xbox) ou '✕' (PlayStation). Também aceita 'PadVoltar' (B/○) e nomes de botão ('LB').
  E.padRotulo = code => {
    const t = ROT[tipo] || ROT.generico;
    if (TECLA_DIR[code]) return TECLA_DIR[code];
    if (code === 'KeyV' && tipo === 'generico') return t.R3 + '/' + t.LB + '+' + t.RB;   // controle genérico pode não ter R3: LB+RB faz o mesmo
    const b = TECLA_BOTAO[code] || code;
    return t[b] || b;
  };
  // troca [E], [H]... por [A], [LB]... nos textos da tela enquanto o último dispositivo for o controle
  const orig = new WeakMap(), escrito = new WeakMap(); let lista = [];
  const RE = new RegExp('\\[(' + Object.keys(TOKENS).join('|') + ')\\]', 'g');
  const tokenTxt = t => t.replace(RE, (m, k) => '[' + E.padRotulo(TOKENS[k]) + ']');
  function trocaNo(n, volta) {
    const v = n.nodeValue; if (!v) return;
    if (volta) { if (orig.has(n) && v === escrito.get(n)) { n.nodeValue = orig.get(n); } orig.delete(n); escrito.delete(n); return; }
    if (v.indexOf('[') < 0) return;
    const novo = tokenTxt(v); if (novo === v) return;
    orig.set(n, v); escrito.set(n, novo); n.nodeValue = novo; lista.push(new WeakRef(n));
  }
  function varre(raiz, volta) {
    if (raiz.nodeType === 3) return trocaNo(raiz, volta);
    if (raiz.nodeType !== 1) return;
    const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) continue; trocaNo(n, volta); }
  }
  function troca(pad) {
    if (pad) varre(document.body, false);
    else { for (const r of lista) { const n = r.deref(); if (n) trocaNo(n, true); } lista = []; }
  }
  let obs = null, fila = [], filaRaf = 0;
  function observa(on) {
    if (!on) { if (obs) obs.disconnect(); obs = null; return; }
    if (obs) return;
    obs = new MutationObserver(ms => { for (const m of ms) { if (m.type === 'characterData') fila.push(m.target); else for (const a of m.addedNodes) fila.push(a); } if (!filaRaf) filaRaf = requestAnimationFrame(() => { filaRaf = 0; const f = fila; fila = []; for (const n of f) if (n.isConnected) varre(n, false); if (lista.length > 4000) lista = lista.filter(r => r.deref()); }); });
    obs.observe(document.body, { subtree: true, childList: true, characterData: true });
  }

  /* ================= leitura do controle ================= */
  let ativoIdx = -1, idAtivo = '', tPad = 0, ultimoToque = 0;
  const vazio = () => ({ b: Array.from({ length: 17 }, () => ({ p: false, v: 0 })), lx: 0, ly: 0, rx: 0, ry: 0, nome: '' });
  // normaliza qualquer controle pro formato standard. Não-standard: botões 0-11 iguais ao standard, direcional nos botões 12-15 ou no
  // eixo 9 (hat), gatilhos nos botões 6/7 ou nos eixos 2/5 (-1..1) quando há 6+ eixos, analógico direito nos eixos 2,3 (4 eixos) ou 3,4 (6+).
  function normaliza(gp) {
    const r = vazio(), bt = gp.buttons, ax = gp.axes, std = gp.mapping === 'standard';
    const set = (i, p, v) => { r.b[i].p = !!p; r.b[i].v = v === undefined ? (p ? 1 : 0) : v; };
    for (let i = 0; i < 12 && i < bt.length; i++) set(i, bt[i].pressed || bt[i].value > .5, bt[i].value);
    if (bt.length > 16) set(16, bt[16].pressed);
    if (std || bt.length >= 16) for (let i = 12; i < 16 && i < bt.length; i++) set(i, bt[i].pressed || bt[i].value > .5, bt[i].value);
    r.lx = ax[0] || 0; r.ly = ax[1] || 0;
    if (std || ax.length < 6) { r.rx = ax[2] || 0; r.ry = ax[3] || 0; }
    else {
      r.rx = ax[3] || 0; r.ry = ax[4] || 0;
      const lt = ((ax[2] || -1) + 1) / 2, rt = ((ax[5] || -1) + 1) / 2;
      if (!(bt[6] && bt[6].value > lt)) set(6, lt > .4, lt);
      if (!(bt[7] && bt[7].value > rt)) set(7, rt > .4, rt);
    }
    if (!std && ax.length >= 10 && !(bt.length >= 16)) {   // hat no eixo 9
      const h = ax[9]; if (Math.abs(h) < 1.1) { const alvo = [[-1, 'u'], [-.714, 'ur'], [-.428, 'r'], [-.143, 'dr'], [.143, 'd'], [.428, 'dl'], [.714, 'l'], [1, 'ul']].reduce((a, c) => Math.abs(c[0] - h) < Math.abs(a[0] - h) ? c : a)[1]; set(12, alvo.includes('u')); set(13, alvo.includes('d')); set(14, alvo.includes('l')); set(15, alvo.includes('r')); }
    }
    r.nome = gp.id; return r;
  }
  // zona morta radial + curva de resposta
  const radial = (x, y, z) => { const m = Math.hypot(x, y); if (m <= z) return [0, 0, 0]; const k = Math.min(1, (m - z) / (1 - z)); return [x / m * k, y / m * k, k]; };
  let conectado = false;
  // alguns celulares anunciam o leitor de digital ou os botões do aparelho como "gamepad": sem dois eixos e um punhado de botões não é controle
  const ehControle = g => !!g && g.connected !== false && g.buttons.length >= 6 && g.axes.length >= 2 && !/fpc|fingerprint|goodix|uinput-|gpio|virtual.?key/i.test(g.id || '');
  // liga e desliga os botões da tela na hora, sem recarregar nada. E.aoPad(fn) avisa quem quiser saber
  const ouvPad = new Set(); E.aoPad = fn => { ouvPad.add(fn); return () => ouvPad.delete(fn); }; E.padLigado = () => conectado;
  function telaDeToque(ligado) {
    document.body.classList.toggle('padLigado', ligado);
    if (ligado && E.isTouch) { touch.moveId = null; if (!meuStick) touch.stick = null; const s = $('stick'); if (s) s.style.display = 'none'; document.querySelectorAll('#touch button.on').forEach(b => { if (b.id !== 'bRun') b.classList.remove('on'); }); }
    for (const f of [...ouvPad]) { try { f(ligado); } catch (e) {} }
  }
  function poll() {
    let gps = []; try { gps = navigator.getGamepads ? [...navigator.getGamepads()] : []; } catch (e) {}
    gps = gps.filter(ehControle);
    if (!gps.length) { if (conectado) { conectado = false; ativoIdx = -1; desconectou(); } return null; }
    // quem mexeu por último manda (vários controles conectados)
    let g = gps.find(x => x.index === ativoIdx) || gps[0];
    for (const x of gps) if (x.index !== g.index && (x.buttons.some(b => b.pressed) || x.axes.some(a => Math.abs(a) > .6))) g = x;
    if (!conectado) { conectado = true; conectou(g); }
    else if (g.index !== ativoIdx || g.id !== idAtivo) conectou(g, true);
    ativoIdx = g.index; return g;
  }
  function conectou(g, troca) {
    telaDeToque(true);
    idAtivo = g.id; tipo = detecta(g.id); infoId = g.id;
    const re = pausadoPorMim; pausadoPorMim = false;   // reconexão depois de pausa por desconexão
    avisa(`${tt(re && !troca ? 'Controle reconectado' : 'Controle conectado')}: ${nomeT()}${g.mapping === 'standard' ? '' : ' (' + tt('mapeamento aproximado') + ')'}`, 3);
    if (E.entrada === 'pad') { troca_(); }
  }
  const troca_ = () => { troca(false); troca(true); };
  let pausadoPorMim = false;
  function desconectou() {
    const pad = E.entrada === 'pad';
    soltaTudo(); cur.style.display = 'none'; telaDeToque(false);
    if (E.isTouch) { setEntrada('toque'); avisa(tt('Controle desconectado: os botões voltaram para a tela'), 4); return; }   // no celular o jogo segue na hora, com o dedo
    if (pad && state.started && !state.paused && !state.ended && E.pausar) { E.pausar(); pausadoPorMim = true; avisa(tt('Controle desconectado. Jogo pausado: reconecte, ou use teclado/toque.'), 6); }
    else avisa(tt('Controle desconectado'), 3);
  }
  for (const ev of ['gamepadconnected', 'gamepaddisconnected']) addEventListener(ev, () => poll());   // não espera o próximo quadro
  addEventListener('blur', soltaTudo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) soltaTudo(); });

  /* ================= vibração leve ================= */
  E.vibra = (forca = .35, ms = 140) => {
    if (OPT.padVibra === false || E.entrada !== 'pad') return;
    try { const gp = (navigator.getGamepads() || [])[ativoIdx]; const a = gp && (gp.vibrationActuator || (gp.hapticActuators && gp.hapticActuators[0])); if (a && a.playEffect) a.playEffect('dual-rumble', { duration: ms, strongMagnitude: forca, weakMagnitude: Math.min(1, forca * 1.4) }).catch(() => {}); else if (a && a.pulse) a.pulse(forca, ms); } catch (e) {}
  };
  for (const [n, f, ms] of [['scream', .6, 260], ['gritoOutro', .45, 200], ['scare', .5, 240], ['flash', .25, 100], ['die', .8, 400]]) {
    const o = E[n]; if (typeof o === 'function') E[n] = function (...a) { try { E.vibra(f, ms); } catch (e) {} return o.apply(this, a); };
  }

  /* ================= estado por quadro ================= */
  let prev = vazio(), cur_ = vazio();
  const P = i => cur_.b[i].p && !prev.b[i].p, Rl = i => !cur_.b[i].p && prev.b[i].p, H = i => cur_.b[i].p;
  const rep = { dir: '', t: 0, n: 0 };   // repetição do direcional nas telas
  let lbUsou = false, marcha = 0, padSel = -1, foco = null, modoCursor = false, cx = innerWidth / 2, cy = innerHeight / 2, telaAnt = null, pulaAnt = 0;
  let sinceIdle = 0;

  /* ---------- foco nas telas ---------- */
  const limpaFoco = () => { document.querySelectorAll('.padFoco').forEach(e => e.classList.remove('padFoco')); foco = null; };
  const telasVisiveis = () => TELAS.flatMap(s => [...document.querySelectorAll(s)]).filter(visivel);
  const zi = el => { let z = 0; for (let e = el; e && e !== document.body; e = e.parentElement) { const v = parseInt(getComputedStyle(e).zIndex, 10); if (!isNaN(v)) z = Math.max(z, v); } return z; };
  function telaTopo() {
    const ts = telasVisiveis(); if (!ts.length) return null;
    let best = null, bz = -1; ts.forEach(t => { const z = zi(t); if (z >= bz) { bz = z; best = t; } });
    return best;
  }
  function candidatos(raiz) {
    let cs = [...raiz.querySelectorAll(SEL_FOCO)].filter(e => visivel(e) && !e.closest('[aria-hidden="true"]') && !e.closest('.cenaPula') && e.getBoundingClientRect().width > 2);
    if (raiz.matches && raiz.matches(SEL_FOCO)) cs.unshift(raiz);
    cs = cs.filter(e => !cs.some(o => o !== e && o.contains(e) && /^(BUTTON|A|SUMMARY)$/.test(o.tagName)));   // filho de botão: vale o botão
    cs = cs.filter(e => !cs.some(o => o !== e && e.contains(o)));   // pai de outro candidato: vale o de dentro
    return cs;
  }
  const centro = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, r }; };
  function vizinho(cs, de, dx, dy) {
    const a = centro(de); let melhor = null, ms = Infinity;
    for (const e of cs) {
      if (e === de) continue; const b = centro(e);
      const px = (b.x - a.x) * dx, py = (b.y - a.y) * dy;   // quanto avançou na direção pedida
      const along = px + py; if (along < 3) continue;
      const lat = Math.abs((b.x - a.x) * dy) + Math.abs((b.y - a.y) * dx);
      const sobre = dx ? (Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 0) : (Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 0);
      const s = along + lat * (sobre ? 1.2 : 3.5);
      if (s < ms) { ms = s; melhor = e; }
    }
    return melhor;
  }
  function rolaAte(e) { try { e.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (er) {} }
  function marca(e) {
    if (foco && foco !== e) foco.classList.remove('padFoco');
    document.querySelectorAll('.foco').forEach(x => { if (x !== e) x.classList.remove('foco'); });   // o "foco" do menu.js/ui.js não compete com o nosso
    foco = e; if (!e) return; e.classList.add('padFoco'); rolaAte(e);
    if (e.focus && !/^(INPUT|TEXTAREA)$/.test(e.tagName)) { try { e.focus({ preventScroll: true }); } catch (er) {} }
    E.sfx && E.sfx.click && E.sfx.click();
  }
  function foco0(cs, tela) {
    const pref = tela.querySelector('.foco,.sel,[autofocus],#pCont,button.on');
    return (pref && cs.includes(pref) ? pref : null) || cs[0] || null;
  }
  function rolavel(e) { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (/(auto|scroll)/.test(s.overflowY) && n.scrollHeight > n.clientHeight + 4) return n; } return null; }
  function navega(tela, dx, dy) {
    modoCursor = false; cur.style.display = 'none';
    const cs = candidatos(tela); if (!cs.length) return;
    if (!foco || !cs.includes(foco)) { marca(foco0(cs, tela)); return; }
    // controle deslizante: esquerda/direita muda o valor
    if (dx && foco.tagName === 'INPUT' && foco.type === 'range') {
      const st = +foco.step || 1, mn = +foco.min || 0, mx = foco.max === '' ? 100 : +foco.max;
      foco.value = String(clamp(+foco.value + dx * st, mn, mx)); foco.dispatchEvent(new Event('input', { bubbles: true })); foco.dispatchEvent(new Event('change', { bubbles: true })); E.sfx && E.sfx.click && E.sfx.click(); return;
    }
    if (dx && foco.tagName === 'SELECT') { foco.selectedIndex = clamp(foco.selectedIndex + dx, 0, foco.options.length - 1); foco.dispatchEvent(new Event('change', { bubbles: true })); return; }
    const v = vizinho(cs, foco, dx, dy);
    if (v) marca(v);
    else { const r = rolavel(foco); if (r) r.scrollBy({ top: dy * 90, left: dx * 90 }); }
  }
  function confirma(tela) {
    if (modoCursor) return clicaEm(cx, cy);
    const cs = candidatos(tela); if (!foco || !cs.includes(foco)) { marca(foco0(cs, tela)); return; }
    if (foco.tagName === 'INPUT' && foco.type === 'range') return;
    if (/^(INPUT|TEXTAREA)$/.test(foco.tagName) && !/(checkbox|radio|button|submit)/.test(foco.type)) { foco.focus(); return; }
    foco.click();
  }
  function volta(tela) {
    if (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && document.activeElement.type !== 'range') { document.activeElement.blur(); return; }
    const b = tela && tela.querySelector(SEL_VOLTA);
    if (b && visivel(b)) { b.click(); return; }
    toca('Escape');
  }

  /* ---------- cursor virtual ---------- */
  function dispPonteiro(tipoP, el, x, y) {
    const o = { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, buttons: tipoP.endsWith('up') || /move$/.test(tipoP) ? (/move$/.test(tipoP) ? (down_ ? 1 : 0) : 0) : 1, pointerType: 'mouse', isPrimary: true, pointerId: 1 };
    try { el.dispatchEvent(tipoP.startsWith('pointer') ? new PointerEvent(tipoP, o) : new MouseEvent(tipoP, o)); } catch (e) {}
  }
  let down_ = false;
  function clicaEm(x, y) {
    const el = document.elementFromPoint(x, y); if (!el) return;
    down_ = true; for (const t of ['pointerdown', 'mousedown']) dispPonteiro(t, el, x, y);
    down_ = false; for (const t of ['pointerup', 'mouseup', 'click']) dispPonteiro(t, el, x, y);
    if (el.focus && /^(INPUT|TEXTAREA)$/.test(el.tagName)) el.focus();
  }
  function moveCursor(dt, rx, ry, k) {
    if (!rx && !ry) return;
    if (!modoCursor) { modoCursor = true; limpaFoco(); }
    const v = 620 * Math.max(.5, OPT.padSens || 1) * k;
    cx = clamp(cx + rx * v * dt, 0, innerWidth - 1); cy = clamp(cy + ry * v * dt, 0, innerHeight - 1);
    cur.style.display = 'block'; cur.style.transform = `translate(${cx - 2}px,${cy - 1}px)`;
    const el = document.elementFromPoint(cx, cy); if (el) { dispPonteiro('pointermove', el, cx, cy); dispPonteiro('mousemove', el, cx, cy); }
  }

  /* ---------- escolhas (E.choice) ---------- */
  function escolha(dir) {
    const ops = [...document.querySelectorAll('#choice .opt')]; if (!ops.length) return;
    if (padSel < 0 || padSel >= ops.length) padSel = clamp(state.choosing && state.choosing.def !== undefined ? state.choosing.def : 0, 0, ops.length - 1);
    padSel = clamp(padSel + dir, 0, ops.length - 1);
    ops.forEach((o, i) => o.classList.toggle('padFoco', i === padSel));
    document.querySelectorAll('#tchoice button').forEach((o, i) => o.classList.toggle('padFoco', i === padSel));
    E.sfx && E.sfx.click && E.sfx.click();
  }

  /* ---------- direção do direcional / analógico esquerdo nas telas, com repetição ---------- */
  function dirNav(dt, lx, ly) {
    let dx = 0, dy = 0;
    if (H(B.LEFT)) dx = -1; else if (H(B.RIGHT)) dx = 1; else if (H(B.UP)) dy = -1; else if (H(B.DOWN)) dy = 1;
    else if (Math.abs(lx) > .6 || Math.abs(ly) > .6) { if (Math.abs(lx) > Math.abs(ly)) dx = Math.sign(lx); else dy = Math.sign(ly); }
    const k = dx + ',' + dy;
    if (!dx && !dy) { rep.dir = ''; return null; }
    if (rep.dir !== k) { rep.dir = k; rep.t = .38; rep.n = 0; return [dx, dy]; }
    rep.t -= dt; if (rep.t <= 0) { rep.t = .11; rep.n++; return [dx, dy]; }
    return null;
  }

  /* ================= o laço ================= */
  const ctxDe = () => {
    if (state.paused && telaTopo()) return 'ui';   // a pausa por cima de uma cena ou luta também se navega pelo controle
    if (state.cine) return 'cena';
    if (visivel($('rolagem'))) return 'creditos';
    if (visivel($('foto'))) return 'foto';
    if (visivel($('chefao'))) return 'boss';
    if (visivel($('plantao'))) return 'plantao';
    if (visivel($('arcade'))) return 'arcade';
    if (visivel($('sinuca'))) return 'sinuca';
    if (!state.started && visivel($('start')) && $('start').classList.contains('soma') && !telaTopo()) return 'soma';
    if (telaTopo()) return 'ui';
    if (!state.started || state.ended) return 'nada';
    if (state.paused) return 'nada';
    return 'jogo';
  };
  const mapaPlantao = { pE: 'KeyA', pD: 'KeyD', lE: 'KeyQ', lD: 'KeyE', cam: 'KeyS', duto: 'KeyW', ventil: 'KeyV', reboot: 'KeyR', som: 'KeyX', sair: 'KeyF', voltar: 'Escape', usar: 'Enter', ajuda: 'KeyH' };
  const nomePlantao = { pE: 'portaEsq', pD: 'portaDir', lE: 'luzEsq', lD: 'luzDir', cam: 'camera', ventil: 'ventilador', reboot: 'reiniciar', som: 'assobio' };   // nomes usados por plantao.js
  const acaoPlantao = n => { const pp = E.plantaoPad; if (pp && typeof pp.acao === 'function') pp.acao(nomePlantao[n] || n); else toca(mapaPlantao[n]); };
  

  E.padTick = dt => {
    tPad = performance.now();
    dt = Math.min(.1, Math.max(0, dt || 0));
    const g = poll();
    // áudio ainda suspenso depois de começar com o controle
    if (g && E.entrada === 'pad' && (state.started || !$('start').classList.contains('hidden'))) {
      const ac = E.ac && E.ac();
      if (ac && ac.state === 'suspended') { try { ac.resume(); } catch (e) {} if (!somAviso && state.started) { somAviso = true; avisa(tt('Som desligado: aperte uma tecla ou toque na tela uma vez pra ligar.'), 7); } }
    }
    if (!g) { prev = vazio(); cur_ = vazio(); if (meuStick || seg.size) soltaTudo(); return; }
    prev = cur_; cur_ = normaliza(g);
    const algum = cur_.b.some(b => b.p) || Math.hypot(cur_.lx, cur_.ly) > .4 || Math.hypot(cur_.rx, cur_.ry) > .4;
    if (algum) {
      setEntrada('pad');
      if (state.cine && E.cenaMostrar) E.cenaMostrar();
      sinceIdle += dt; if (sinceIdle > .25) { sinceIdle = 0; try { window.dispatchEvent(new WheelEvent('wheel')); } catch (e) {} }   // reinicia a câmera de cinema do idlecam.js
    }
    if (E.entrada !== 'pad') { if (meuStick || seg.size) soltaTudo(); return; }

    const z = clamp(OPT.padZona ?? .18, 0, .6);
    const [lx, ly] = radial(cur_.lx, cur_.ly, z), [rx0, ry0, rk] = radial(cur_.rx, cur_.ry, z);
    const c = ctxDe();
    if (c !== telaAnt) { if (telaAnt === 'jogo' || telaAnt === 'cena' || telaAnt === 'boss' || telaAnt === 'arcade' || telaAnt === 'plantao') soltaTudo(); limpaFoco(); modoCursor = false; cur.style.display = 'none'; padSel = -1; telaAnt = c; rep.dir = ''; }
    // pausar (Start) vale em quase tudo
    if (c === 'jogo' || c === 'cena' || c === 'boss' || c === 'plantao' || c === 'arcade') {
      if (P(B.START) && E.pausar && !state.paused) { soltaTudo(); E.pausar(); return; }
    }
    if (c !== 'jogo' && meuStick) { if (touch.moveId === null) touch.stick = null; meuStick = false; }
    if (c !== 'jogo') { if (usandoItem) usar(false); if (c !== 'boss') solta('ShiftLeft'); }

    switch (c) {
      case 'cena': return cena(dt);
      case 'creditos': return creditos();
      case 'foto': return foto();
      case 'boss': return boss(lx);
      case 'plantao': return plantao(dt, rx0, ry0, rk);
      case 'arcade': return arcade();
      case 'sinuca': return ui(dt, lx, ly, rx0, ry0, rk, $('sinuca'));
      case 'soma': return soma(dt);
      case 'ui': return ui(dt, lx, ly, rx0, ry0, rk, telaTopo());
      case 'jogo': return jogo(dt, lx, ly, rx0, ry0, rk);
      default: return;
    }
  };
  // se o main.js ainda não chama padTick (ou numa aba escondida), um laço próprio assume
  (function auto() { if (performance.now() - tPad > 250) { try { E.padTick(.016); } catch (e) { console.error('padTick', e); } } setTimeout(auto, 120); })();

  /* ---------- cena: A avança fala, B segura pra pular ---------- */
  function cena() {
    if (P(B.B)) E.cenaSegurar && E.cenaSegurar(true, 'pad');
    if (Rl(B.B)) E.cenaSegurar && E.cenaSegurar(false, 'pad');
    if (P(B.A)) { if (state.dlg) toca('KeyE'); }
    if (P(B.START) && E.pausar && !state.paused) { E.cenaSegurar && E.cenaSegurar(false, 'pad'); E.pausar(); }
  }
  function creditos() { if (P(B.A)) { aperta('Enter'); } if (Rl(B.A)) solta('Enter'); if (P(B.B)) toca('Escape'); if (P(B.START)) toca('Escape'); }
  function foto() { if (P(B.A) || P(B.X)) toca('Enter'); if (P(B.B)) toca('Escape'); if (P(B.Y)) toca('KeyH'); }
  function soma(dt) {
    const d = dirNav(dt, cur_.lx, cur_.ly);   // o soma.js guarda a seleção: só mandamos as setas
    if (d && d[1]) toca(d[1] < 0 ? 'ArrowUp' : 'ArrowDown');
    if (P(B.A) || P(B.START)) { toca('Enter'); }
    if (P(B.B) && document.querySelector('#start.soma.slots')) toca('Escape');   // B volta da tela de slots
    if (P(B.LB) || P(B.RB)) { const bs = [...document.querySelectorAll('#start .langs button')]; if (bs.length) { const i = bs.findIndex(b => b.classList.contains('on')); const alvo = bs[(i + 1) % bs.length]; alvo && alvo.click(); } }
  }

  /* ---------- minigames com teclas próprias ---------- */
  function seguraAxis(neg, pos, v, lim = .4) { if (v < -lim) { solta(pos); aperta(neg); } else if (v > lim) { solta(neg); aperta(pos); } else { solta(neg); solta(pos); } }
  function boss(lx) {
    const d = H(B.LEFT) ? -1 : H(B.RIGHT) ? 1 : lx;
    seguraAxis('ArrowLeft', 'ArrowRight', d, .35);
    (H(B.A) ? aperta : solta)('Space');                       // pular (2x = duplo)
    (H(B.X) || cur_.b[B.RT].v > .4 ? aperta : solta)('KeyJ');  // atirar (segurar)
    (H(B.RB) || H(B.B) ? aperta : solta)('ShiftLeft');        // dash
    if (P(B.Y)) toca('KeyE');                                  // especial
    if (P(B.LB)) toca('KeyQ');                                 // trocar a goiaba
    if (P(B.START) && E.pausar && !state.paused) { soltaTudo(); E.pausar(); }
  }
  function arcade() {
    (H(B.A) || H(B.RT) ? aperta : solta)('Space');
    if (P(B.LB) || P(B.X)) toca('Digit1');
    if (P(B.RB) || P(B.Y)) toca('Digit2');
    if (P(B.B) || P(B.START)) toca('Escape');
  }
  // v1.5.0 · LT/RT portas · LB/RB luzes · Y monitor · direcional/analógico: câmeras (monitor aberto) ou duto, ventilador e olhar · A confirma · X assobio ou duto · B volta
  function plantao(dt, rx, ry, rk) {
    const pp = E.plantaoPad, tela = document.querySelector('#plantao .tela button');
    if (tela && visivel(tela)) {
      if (P(B.A) || P(B.START)) tela.click(); else if (P(B.B)) acaoPlantao('voltar');
      const rol = tela.closest('.tela'), d = dirNav(dt, cur_.lx, cur_.ly); if (d && rol) rol.scrollBy(0, d[1] * 70);
      return;
    }
    if (P(B.LT)) acaoPlantao('pE'); if (P(B.RT)) acaoPlantao('pD');
    if (P(B.LB)) acaoPlantao('lE'); if (P(B.RB)) acaoPlantao('lD');
    if (P(B.Y)) acaoPlantao('cam');
    const cams = !!(pp && pp.cams && pp.cams()), d = dirNav(dt, cur_.lx, cur_.ly);
    if (d) {
      if (cams) pp.navega(d[0], d[1]);
      else if (d[0]) pp ? pp.acao(d[0] < 0 ? 'olharEsq' : 'olharDir') : toca(d[0] < 0 ? 'ArrowLeft' : 'ArrowRight');
      else if (rep.n === 0) acaoPlantao(d[1] < 0 ? 'duto' : 'ventil');
    }
    if (P(B.R3) && pp) pp.acao('olharCentro');
    if (P(B.X)) acaoPlantao(cams ? 'som' : 'duto');
    if (!cams) moveCursor(dt, rx, ry, rk); else if (cur.style.display !== 'none') { cur.style.display = 'none'; modoCursor = false; }
    if (P(B.A)) { if (modoCursor && !cams) clicaEm(cx, cy); else acaoPlantao('usar'); }
    if (P(B.B)) acaoPlantao('voltar');
    if (P(B.SEL)) acaoPlantao('ajuda');
  }

  /* ---------- telas (foco + cursor virtual) ---------- */
  function ui(dt, lx, ly, rx, ry, rk, tela) {
    if (!tela) return;
    const eInv = tela.id === 'invP', temGrade = eInv && tela.querySelector('.grid3');
    moveCursor(dt, rx, ry, rk);
    if (eInv && temGrade) {   // o inventário guarda a própria seleção: manda as setas pra ele (mochila e diário)
      if (modoCursor && (P(B.A) || P(B.RT))) { clicaEm(cx, cy); return; }   // com o cursor do analógico direito na tela, A clica onde ele está
      const d = dirNav(dt, lx, ly);
      if (d) toca(d[0] < 0 ? 'ArrowLeft' : d[0] > 0 ? 'ArrowRight' : d[1] < 0 ? 'ArrowUp' : 'ArrowDown');
      if (P(B.A)) toca('Enter');
      if (P(B.B) || P(B.Y) || P(B.START)) toca('Escape');
      if (P(B.LB) || P(B.RB) || P(B.SEL)) toca('KeyJ');   // aba do diário
      return;
    }
    const d = dirNav(dt, lx, ly);
    if (d) navega(tela, d[0], d[1]);
    if (P(B.A)) confirma(tela);
    if (P(B.RT) && modoCursor) clicaEm(cx, cy);
    if (P(B.B)) volta(tela);
    if (P(B.Y) && eInv) volta(tela);
    if (P(B.START)) { const pc = tela.id === 'pause' ? $('pCont') : null; if (pc) pc.click(); else if (tela.id === 'invP' || tela.id === 'menu') volta(tela); }
    if (P(B.LB) || P(B.RB)) {   // abas do menu: anterior / próxima
      const abas = [...tela.querySelectorAll('.lado button')].filter(b => visivel(b) && !/foto|voltar|salvar|continuar|sair/i.test(b.textContent));
      if (abas.length) { let i = abas.findIndex(b => b.classList.contains('sel') || b.classList.contains('on')); if (i < 0) i = 0; const j = (i + (P(B.RB) ? 1 : -1) + abas.length) % abas.length; abas[j].click(); }
      else if (tela.id === 'invP') toca('KeyJ');
    }
    if (tela.id === 'sinuca') {   // sinuca: força e tacada
      if (P(B.RT)) { const b = tela.querySelector('[data-a="tacar"]'); b && b.click(); }
    }
  }

  /* ---------- o jogo ---------- */
  function jogo(dt, lx, ly, rx, ry, rk) {
    const Lv = L() || {};
    // nota aberta, diálogo, escolha
    if (state.noteOpen && !state.painting) { if (P(B.A) || P(B.B)) fechaNota(); return; }
    if (state.choosing) {
      const d = dirNav(dt, lx, ly); if (d && d[1]) escolha(d[1]);
      if (P(B.A)) { if (padSel < 0) escolha(0); const n = padSel + 1; toca('Digit' + n); padSel = -1; }
      return;
    } else if (padSel >= 0) padSel = -1;
    const partida = document.body.classList.contains('cxPartida');
    // movimento
    if (state.dlg) { if (meuStick) { if (touch.moveId === null) touch.stick = null; meuStick = false; } }
    else if (touch.moveId === null) {
      const m = Math.hypot(lx, ly);
      if (m > 0) { touch.stick = { x: lx, y: ly }; meuStick = true; }
      else if (meuStick) { touch.stick = null; meuStick = false; }
    }
    // câmera (mesma faixa do mouse)
    if (!state.dlg && !state.noteOpen && (rx || ry)) {
      const curva = Math.pow(rk, 1.7) / (rk || 1);   // curva de resposta: devagar perto do centro, rápido na borda
      const v = 2.7 * (OPT.padSens ?? 1) * dt;
      player.yaw -= rx * curva * v; player.pitch = clamp(player.pitch - ry * curva * v * (OPT.padInvY ? -1 : 1), -1.35, 1.35);
    }
    // v1.9.0: na luta da masmorra os botões são todos dela
    if (Lv.pad && Lv.pad(P, B, H)) return;
    // botões
    if (P(B.A)) toca(partida || (Lv.podePular && Lv.podePular() && !(E.temAlvo && E.temAlvo())) ? 'Space' : 'KeyE');   // v1.5.0: sem nada pra usar na frente, o A pula (parkour e barris)
    if (state.dlg) return;
    if (P(B.B) && Lv.podePular && Lv.podePular() && Lv.descer) Lv.descer();   // v1.5.1: sai do barril
    if (P(B.B) && (Lv.montaria || (Lv.montado && Lv.montado())) && Lv.onEmpty) Lv.onEmpty();
    if (P(B.X)) { if (partida) toca('KeyR'); else usar(true); } if (Rl(B.X)) usar(false);
    if (P(B.Y) && !(Lv.especial && Lv.especial())) toca('KeyI');   // v1.7.1: nas batalhas 3D o Y solta o especial, como nas 2D
    if (P(B.LB)) lbUsou = false;
    if (Rl(B.LB) && !lbUsou) toca('KeyH');
    if (P(B.RB)) { if (H(B.LB)) { lbUsou = true; toca('KeyV'); } else toca('KeyC'); }   // LB+RB = trocar a perspectiva (atalho pra controle sem R3 acessível)
    // correr: gatilho esquerdo (segurar) ou L3 (alternar)
    const lt = cur_.b[B.LT].v > .35; (lt ? aperta : solta)('ShiftLeft');
    if (P(B.L3)) { touch.run = !touch.run; const br = $('bRun'); br && br.classList.toggle('on', touch.run); }
    if (P(B.R3)) toca('KeyV');
    if (P(B.SEL)) toca('KeyJ');
    // RT: ação da fase (no Clubex em partida: atirar, segurando)
    if (partida) { if (P(B.RT) && !tiroMouse) { tiroMouse = true; mouse('mousedown'); } if (Rl(B.RT) && tiroMouse) { tiroMouse = false; mouse('mouseup', window); } }
    else { if (P(B.RT)) aperta('KeyF'); if (Rl(B.RT)) solta('KeyF'); }
    // direcional
    const noClubex = L() && (L().id === 'clubex' || state.clubex);
    const lb = H(B.LB);
    if (P(B.UP)) { if (lb && noClubex) { lbUsou = true; toca('KeyX'); } else toca('KeyQ'); }
    if (P(B.DOWN)) { if (lb && noClubex) { lbUsou = true; toca('KeyM'); } else { marcha = (marcha + 1) % 3; toca('Digit' + (marcha + 1)); } }
    if (P(B.LEFT)) { if (lb && noClubex) { lbUsou = true; toca('KeyZ'); } else toca('KeyT'); }
    if (P(B.RIGHT)) { if (lb && noClubex) { lbUsou = true; toca('Enter'); } else toca(E.pesadelo && E.pesadelo() ? 'KeyL' : 'KeyT'); }   // v1.7.0: direcional → liga e desliga a lanterna no Pesadelo
  }

  /* ---------- informações pra depuração e testes ---------- */
  E.padInfo = () => ({ tipo, id: infoId, conectado, entrada: E.entrada, contexto: telaAnt, seg: [...seg], foco: foco && (foco.id || foco.className || foco.tagName) });
}
