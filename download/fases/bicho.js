// FASE · O Bicho que Não Sabe (opcional, pela porta da escada da Sala de Brincar).
// O arquivo impossível do BICHO QUE SABE: estantes altíssimas, escadas que não chegam, uma porta azul no alto.
// Uma ficha amanheceu escrita com XIMILIXIRULICIMII. Ninguém confirma o que significa (e nunca confirma).
// Estado salvo em S.flags.bichoF = { pistas:{}, teoria, rota, fim, teorias, intro, contou, duvida, passarex }.
import { papel as papelT, persa, tabuas } from './texturas.js';
import { desenhaPassaro } from '../passaro.js';
const PALAVRA = 'XIMILIXIRULICIMII';
const NOTAS = [600, 700, 800, 650, 760, 640, 540, 680, 880];   // o assobio do Passarex: 9 sons, um por sílaba (xi-mi-li-xi-ru-li-ci-mi-i)

// conversas do BICHO QUE SABE em encontros posteriores do jogo (ex.: Portões do Clubex), por rota
export const FALAS_DEPOIS = {
  confiou: [
    ['BICHO QUE SABE', 'Ah, é você. O que acreditou nas minhas teorias. Todas as quatro.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Sabe que eu ainda não sei o que é aquela palavra? Falei isso em voz alta e foi leve.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Se ouvir alguém dizer XIMILIXIRULICIMII, me avisa. Eu finjo que já sabia.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muito. Demasiado. E agora sei que não sei tudo. Conhecimento novo. Anotei.', '#c8a0ff'],
  ],
  sozinho: [
    ['BICHO QUE SABE', 'Você de novo. O que investigou sozinho e depois voltou pra contar. Raro. Fiz uma ficha de raridades.', '#c8a0ff'],
    ['BICHO QUE SABE', 'As pistas que você achou, eu guardei todas. Na gaveta das coisas que eu não achei.', '#c8a0ff'],
    ['BICHO QUE SABE', 'A palavra continua sem significado oficial. Tenho umas cinco leituras. Nenhuma ganha.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muito. Demasiado. E uma vez, graças a você, não soube. Foi... agradável?', '#c8a0ff'],
  ],
  escondeu: [
    ['BICHO QUE SABE', 'Olha quem chegou. O que guardou o que achou. Eu não perguntei. Estou orgulhoso de mim.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muita coisa. Demasiado. Menos o que está no seu bolso.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Tudo bem. Todo arquivo tem uma gaveta trancada. A minha agora tem o formato da sua pista.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Se um dia quiser me contar, eu vou dizer que já sabia.', '#c8a0ff'],
  ],
  semFase: [
    ['BICHO QUE SABE', 'Ontem a ficha amanheceu escrita. XIMILIXIRULICIMII. Eu sei o que é. Eu ia saber.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Tem uma escada aqui perto, se você quiser descer. Eu sei aonde ela leva. Não sei. Desce e conta.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Lá no alto tem uma porta azul. Ninguém sobe. Eu sei por quê. Não sei por quê.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muito. Eu sei demasiado. Mas falta uma pasta.', '#c8a0ff'],
  ],
};

/* ======================= A BATALHA (estilo Undertale, pixel 426x240, estética de fita VHS) =======================
   Menu: BATALHAR (barra de acerto), FALAR (ajudar o Bicho a achar o significado) e PERDOAR (só depois de ajudar, e só se ninguém apanhou).
   Nos turnos dele o jogador desvia dentro de uma caixa, no lugar do coração um PASSARINHO com a skin que estiver usando.
   Entradas: teclado (setas/WASD, E/Enter/Espaço, X), toque (tocar nos botões, arrastar pra mover) e controle (lido direto: direcional/analógico, A, B).
   Devolve 'perdao' ou 'batalha'. Tudo o que é texto passa por I18N.T (a tela é canvas). */
const BW = 426, BH = 240;
const CR = '#ece6cf', OURO = '#ffd94a', ROXO = '#c8a0ff', VERDE = '#7dffb0', VERM = '#ff4a4a', CINZA = '#5a5a6a', ESC = '#1a1030';
const ORDEM = ['fichas', 'palavra', 'gavetas', 'duvida', 'relogio', 'assobio'];
const LEAD = {
  fichas: 'Teoria um: chuva de fichas!', palavra: 'Teoria dois: a palavra inteira, de uma vez!', gavetas: 'Teoria três: gavetas. Tem brecha. Eu sei onde. Não sei.',
  duvida: 'Teoria quatro: e se? E se? E SE?', relogio: 'Quem sabe a hora? Eu sei. O relógio não.', assobio: 'Escute com atenção. Nove sílabas.',
};
const FLAVOR = ['* O Bicho que Sabe anda de um lado pro outro. Dentro da caixa. Na ficha.', '* As etiquetas das gavetas cochicham a mesma palavra.', '* O Bicho consulta uma ficha em branco. Duas vezes.', '* O arquivo prende a respiração. Ou finge.', '* O Bicho parece mais baixo do que sabia ser.'];
const GOLPES = ['Ai! Isso eu não tinha anotado!', 'Pare! Eu ia pedir pra parar!', 'Essa estava na ficha! Na ficha errada!', 'Eu SEI que dói! Eu... não sei por quê!'];

function criaBatalha(E, S, F, TEORIAS, opts) {
  const tr = s => (window.I18N && I18N.T ? I18N.T(s) : s), rnd = Math.random, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), rr = (a, b) => a + rnd() * (b - a);
  const B = { on: false, vel: 1, t: 0, fase: '', hp: 20, hpMax: 20, saber: 70, saberMax: 70, ent: 0, bateu: false, turno: 0, quedas: 0, golpes: 0, usou: {}, sel: 0, sub: 0, fala: null, flv: null, res: null, wait: null, shake: 0, flash: 0, inv: 0, bird: { x: 213, y: 145, fl: 1 }, bul: [], part: [], nums: [], hits: 0, bar: null, irr: 1, spr: { hit: 0, desvio: 0, morto: false }, box: { x0: 28, y0: 112, x1: 398, y1: 178 }, alvo: null, mus: 0, asa: 0, asaT: 0, atq: null, fim: null, fase0: '', miss1: false, subOps: [], subTitulo: '', blip: 0, deus: false, tocou: 0 };
  const IN = { held: new Set(), edge: [], ok: 0, no: 0, ptr: null, pad: { x: 0, y: 0, a: false, b: false, dk: '' } };
  const DIR = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  const OKS = ['Enter', 'KeyE', 'Space', 'KeyZ'], NOS = ['KeyX', 'Backspace', 'KeyB'], BLOQ = ['KeyI', 'Tab', 'KeyH', 'KeyC', 'KeyQ', 'KeyT', 'KeyJ', 'KeyV', 'Digit1', 'Digit2', 'Digit3'];
  let ov, cv, g, bichoImg, birdCv;
  const BTN = [[22, 198, 118, 24], [154, 198, 118, 24], [286, 198, 118, 24]], VOLTAR = [352, 114, 44, 12];
  const dentro = (p, r) => p.x >= r[0] && p.x <= r[0] + r[2] && p.y >= r[1] && p.y <= r[1] + r[3];
  const skin = () => (E.passaro && E.passaro.atual && E.passaro.atual()) || { c: ['#ffd94a', '#f2a81d', '#e8762a', '#222222', '#fff0aa'] };

  /* ---------- som ---------- */
  const mudo = () => B.vel > 2;   // os testes aceleram o tempo: sem som nessa hora
  const T_ = (...a) => { if (!mudo()) E.tone(...a); }, N_ = (...a) => { if (!mudo()) E.noiseHit(...a); };
  const som = {
    nav: () => T_(520, .04, .04, 'square'), ok: () => { T_(760, .06, .05, 'square'); T_(1140, .05, .03, 'square', null, .05); }, no: () => T_(300, .06, .04, 'square'),
    blip: q => T_((q === 'B' ? 360 : 240) + rnd() * 70, .03, .022, q === 'B' ? 'triangle' : 'square'),
    dano: () => { N_(.2, .3, 900); T_(180, .25, .1, 'sawtooth', null, 0, 0, 70); },
    graze: () => T_(1900, .02, .012, 'sine'),
    golpe: () => { N_(.15, .32, 1500, null, 'bandpass'); T_(320, .18, .1, 'square', null, 0, 0, 120); },
    perfeito: () => { E.sfx.chime(); N_(.2, .3, 2600, null, 'bandpass'); },
    aviso: () => T_(220, .15, .05, 'sawtooth', null, 0, 0, 440),
    sobe: () => { T_(660, .1, .05, 'triangle'); T_(990, .14, .05, 'triangle', null, .09); T_(1320, .22, .05, 'triangle', null, .18); },
  };

  /* ---------- entrada ---------- */
  const tecla = e => {
    if (!B.on || S.paused) return;
    const c = e.code; if (!(DIR[c] || OKS.includes(c) || NOS.includes(c) || BLOQ.includes(c))) return;
    e.preventDefault(); e.stopImmediatePropagation();   // o jogo atrás não anda nem interage
    if (!e.isTrusted) return;   // o controle manda teclas sintéticas pro resto do jogo: aqui ele é lido direto (lePad)
    if (e.type === 'keyup') { IN.held.delete(c); return; }
    IN.held.add(c);
    if (DIR[c]) IN.edge.push(DIR[c]); else if (e.repeat) return; else if (OKS.includes(c)) IN.ok = 1; else if (NOS.includes(c)) IN.no = 1;
  };
  const pt = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * BW, y: (e.clientY - r.top) / r.height * BH }; };
  function toque(p) {
    if (B.fase === 'fala' || B.fase === 'barra') { IN.ok = 1; return; }
    if (B.fase === 'menu') { BTN.forEach((r, i) => { if (dentro(p, r)) { B.sel = i; IN.ok = 1; } }); return; }
    if (B.fase === 'sub') {
      if (dentro(p, VOLTAR)) { IN.no = 1; return; }
      B.subOps.forEach((o, i) => { const y = B.box.y0 + 8 + i * 12; if (p.y >= y && p.y < y + 12 && p.x > B.box.x0 && p.x < B.box.x1 - 50) { B.sub = i; IN.ok = 1; } });
    }
  }
  const aoDown = e => { e.preventDefault(); const p = pt(e); IN.ptr = { id: e.pointerId, x0: p.x, y0: p.y, x: p.x, y: p.y }; try { ov.setPointerCapture(e.pointerId); } catch (er) {} if (B.fase !== 'esq') toque(p); };
  const aoMove = e => { if (IN.ptr && IN.ptr.id === e.pointerId) { const p = pt(e); IN.ptr.x = p.x; IN.ptr.y = p.y; } };
  const aoUp = e => { if (IN.ptr && IN.ptr.id === e.pointerId) IN.ptr = null; };
  function lePad() {
    const gp = navigator.getGamepads ? [...navigator.getGamepads()].find(x => x && x.connected) : null, P = IN.pad;
    if (!gp) { P.x = P.y = 0; P.a = P.b = false; return; }
    const b = i => !!(gp.buttons[i] && gp.buttons[i].pressed);
    let x = gp.axes[0] || 0, y = gp.axes[1] || 0; if (Math.hypot(x, y) < .3) { x = 0; y = 0; }
    if (b(14)) x = -1; if (b(15)) x = 1; if (b(12)) y = -1; if (b(13)) y = 1;
    P.x = x; P.y = y;
    const dk = Math.abs(x) >= Math.abs(y) ? (x < -.5 ? 'L' : x > .5 ? 'R' : '') : (y < -.5 ? 'U' : y > .5 ? 'D' : '');
    if (dk && dk !== P.dk) IN.edge.push({ L: [-1, 0], R: [1, 0], U: [0, -1], D: [0, 1] }[dk]); P.dk = dk;
    const a = b(0), bb = b(1); if (a && !P.a) IN.ok = 1; if (bb && !P.b) IN.no = 1; P.a = a; P.b = bb;
  }
  function direcao() {   // teclado, controle e arrasto: vale o de maior força
    const h = IN.held, kx = (['ArrowRight', 'KeyD'].some(k => h.has(k)) ? 1 : 0) - (['ArrowLeft', 'KeyA'].some(k => h.has(k)) ? 1 : 0), ky = (['ArrowDown', 'KeyS'].some(k => h.has(k)) ? 1 : 0) - (['ArrowUp', 'KeyW'].some(k => h.has(k)) ? 1 : 0);
    let best = [kx, ky]; const cand = [[IN.pad.x, IN.pad.y]];
    if (IN.ptr) { const dx = IN.ptr.x - IN.ptr.x0, dy = IN.ptr.y - IN.ptr.y0, m = Math.hypot(dx, dy); if (m > 2) cand.push([dx / m * Math.min(1, m / 14), dy / m * Math.min(1, m / 14)]); }
    for (const c of cand) if (Math.hypot(c[0], c[1]) > Math.hypot(best[0], best[1])) best = c;
    const m = Math.hypot(best[0], best[1]); return m > 1 ? [best[0] / m, best[1] / m] : best;
  }

  /* ---------- primitivas de fluxo ---------- */
  const aguarda = () => new Promise(r => { B.res = r; });
  const resolve = v => { const r = B.res; B.res = null; r && r(v); };
  const pausa = s => new Promise(r => { B.wait = { t: s, r }; });
  function quebra(txt, larg, fonte) {
    g.font = fonte; const out = [];
    for (const par of txt.split('\n')) { let l = ''; for (const w of par.split(' ')) { const t = l ? l + ' ' + w : w; if (g.measureText(t).width > larg && l) { out.push(l); l = w; } else l = t; } out.push(l); }
    return out;
  }
  function prepara(f) { const l = f.l[f.i], bolha = l.q === 'B'; f.fonte = bolha ? '15px VT323, monospace' : '16px VT323, monospace'; f.ls = quebra(l.t, bolha ? 170 : 340, f.fonte); f.n = f.ls.join('').length; f.c = 0; f.voz = bolha && E.temVoz('BICHO QUE SABE', l.o); if (f.voz) E.falaDe('BICHO QUE SABE', l.o); else E.falaPara(); }   // v1.7.2: o Bicho fala na batalha também
  function dizer(linhas) {
    return new Promise(res => { const f = B.fala = { l: linhas.map(([q, t]) => ({ q, t: tr(t), o: t })), i: 0, c: 0, ls: [], n: 0, res }; B.fase0 = B.fase; B.fase = 'fala'; prepara(f); });
  }
  const sub = (titulo, ops, def = 0) => { B.subTitulo = titulo; B.subOps = ops; B.sub = def; B.fase = 'sub'; return aguarda(); };
  const menu = () => { B.fase = 'menu'; const f = B.flv; B.flv = { t: tr(f || ''), c: 0 }; return aguarda(); };
  function flavor() {
    if (B.ent >= 3 && !B.bateu) return '* O Bicho parou. Ele quase sabe. Dá pra perdoar.';
    if (B.saber <= 25) return '* O Bicho mal se segura nas gavetas. Cada ficha pesa uma tonelada.';
    if (B.hits === 0 && B.turno > 1) return '* Nem um arranhão. O Bicho anota isso.';
    return FLAVOR[B.turno % FLAVOR.length];
  }
  function parts(x, y, n, cor, v = 60, vida = .6) { for (let i = 0; i < n; i++) { const a = rnd() * 6.28, s = rr(.3, 1) * v; B.part.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 10, t: vida * rr(.6, 1.2), c: cor, s: rnd() < .4 ? 2 : 1 }); } }
  const num = (txt, x, y, c) => B.nums.push({ txt, x, y, t: 1, c });

  /* ---------- ataques ---------- */
  const caixa = () => B.box;
  const add = b => { b.dm = b.dm || 3; B.bul.push(b); return b; };
  const ATQ = {
    fichas: { dur: 6.5, ini(a) { a.sp = 0; }, step(a, dt, K) { a.sp -= dt; if (a.sp <= 0) { a.sp = .3 / K.dens; const b = caixa(); add({ k: 'ficha', x: rr(b.x0 + 6, b.x1 - 6), y: b.y0 - 8, vx: 0, vy: (48 + rnd() * 26) * K.v, w: 8, h: 11 }); } } },
    palavra: { dur: 6.5, ini(a) { a.sp = .3; a.i = 0; }, step(a, dt, K) { a.sp -= dt; if (a.sp <= 0) { a.sp = .3 / K.dens; const b = caixa(), d = rnd() < .5 ? 1 : -1; add({ k: 'letra', g: PALAVRA[a.i++ % PALAVRA.length], x: d > 0 ? b.x0 - 6 : b.x1 + 6, y: rr(b.y0 + 8, b.y1 - 8), vx: d * rr(52, 72) * K.v, vy: 0, w: 7, h: 9 }); } } },
    gavetas: { dur: 7, ini(a) { a.sp = .2; a.gx = 213; }, step(a, dt, K) {
      a.sp -= dt; if (a.sp > 0) return; a.sp = 1.5 / K.v; const b = caixa(), gap = 36; a.gx = clamp(a.gx + rr(-45, 45), b.x0 + gap / 2 + 4, b.x1 - gap / 2 - 4);
      const l = a.gx - gap / 2 - b.x0, r = b.x1 - (a.gx + gap / 2);
      add({ k: 'gaveta', x: b.x0 + l / 2, y: b.y0 - 6, vx: 0, vy: 40 * K.v, w: l, h: 7 }); add({ k: 'gaveta', x: b.x1 - r / 2, y: b.y0 - 6, vx: 0, vy: 40 * K.v, w: r, h: 7 });
    } },
    duvida: { dur: 7, ini(a) { a.n = 0; a.sp = 0; }, step(a, dt, K) {
      a.sp -= dt; const b = caixa();
      if (a.sp <= 0 && a.n < 5) { a.sp = .7; a.n++; const an = rr(.5, 2.6); add({ k: 'duvida', x: rr(b.x0 + 10, b.x1 - 10), y: b.y0 + 8, vx: Math.cos(an) * 44 * K.v * (rnd() < .5 ? 1 : -1), vy: Math.abs(Math.sin(an)) * 44 * K.v, r: 5, dm: 3 }); }
      for (const q of B.bul) { if (q.x < b.x0 + q.r) { q.x = b.x0 + q.r; q.vx = Math.abs(q.vx); } if (q.x > b.x1 - q.r) { q.x = b.x1 - q.r; q.vx = -Math.abs(q.vx); } if (q.y < b.y0 + q.r) { q.y = b.y0 + q.r; q.vy = Math.abs(q.vy); } if (q.y > b.y1 - q.r) { q.y = b.y1 - q.r; q.vy = -Math.abs(q.vy); } }
    } },
    relogio: { dur: 7, ini(a) { a.ang = rnd() * 6; a.sp = 1.2; }, step(a, dt, K) {
      const w = (a.t < 3.6 ? 1 : -1) * .95 * K.v; a.ang += w * dt; a.sp -= dt;
      if (a.sp <= 0) { a.sp = 1.1 / K.dens; const b = caixa(); add({ k: 'ficha', x: rr(b.x0 + 6, b.x1 - 6), y: b.y0 - 8, vx: 0, vy: 44 * K.v, w: 8, h: 11 }); }
      a.hands = a.t > .9 ? [a.ang, a.ang + Math.PI] : null;
    } },
    assobio: { dur: 7, ini(a) { a.sp = .3; a.i = 0; }, step(a, dt, K) {
      a.sp -= dt; if (a.sp > 0 || a.i >= 9) return; const b = caixa(), ult = a.i === 8, lado = (rnd() * 3) | 0;
      const x = lado === 0 ? rr(b.x0, b.x1) : lado === 1 ? b.x0 - 6 : b.x1 + 6, y = lado === 0 ? b.y0 - 6 : rr(b.y0, b.y1), dx = B.bird.x - x, dy = B.bird.y - y, m = Math.hypot(dx, dy) || 1, v = (ult ? 48 : 68) * K.v;
      add({ k: 'nota', x, y, vx: dx / m * v, vy: dy / m * v, r: ult ? 6 : 3.5, dm: ult ? 4 : 2 }); a.sp = (ult ? .6 : .55) / K.dens; T_(NOTAS_B[a.i], ult ? .5 : .18, .035, 'sine'); a.i++;
    } },
  };
  const NOTAS_B = [600, 700, 800, 650, 760, 640, 540, 680, 880];
  function distancia(b) {   // do centro do passarinho até a borda do projétil (0 = encostou)
    const px = B.bird.x, py = B.bird.y;
    if (b.r) return Math.max(0, Math.hypot(px - b.x, py - b.y) - b.r);
    const nx = clamp(px, b.x - b.w / 2, b.x + b.w / 2), ny = clamp(py, b.y - b.h / 2, b.y + b.h / 2); return Math.hypot(px - nx, py - ny);
  }
  function dano(n) {
    if (B.inv > 0 || B.deus) return;
    B.hp = Math.max(0, B.hp - n); B.inv = 1.2; B.hits++; B.shake = .3; B.flash = .25; som.dano(); parts(B.bird.x, B.bird.y, 8, skin().c[0], 70, .5); num('-' + n, B.bird.x, B.bird.y - 8, VERM);
    ov.classList.remove('bbHit'); void ov.offsetWidth; ov.classList.add('bbHit');
  }
  function passoEsq(dt) {
    const a = B.atq, b = caixa();
    const K = { v: (1 + .06 * B.turno) * B.irr * (B.bateu ? 1.08 : 1) * (B.ent >= 2 ? .88 : 1), dens: (1 + .05 * B.turno) * (B.ent >= 2 ? .85 : 1) };
    a.t += dt; ATQ[a.id].step(a, dt, K);
    // passarinho
    const [dx, dy] = direcao(), v = 82; if (dx) B.bird.fl = dx > 0 ? 1 : -1;
    B.bird.x = clamp(B.bird.x + dx * v * dt, b.x0 + 3, b.x1 - 3); B.bird.y = clamp(B.bird.y + dy * v * dt, b.y0 + 3, b.y1 - 3);
    B.inv = Math.max(0, B.inv - dt);
    for (let i = B.bul.length - 1; i >= 0; i--) {
      const q = B.bul[i]; q.x += q.vx * dt; q.y += q.vy * dt;
      if (q.x < b.x0 - 40 || q.x > b.x1 + 40 || q.y < b.y0 - 40 || q.y > b.y1 + 40) { B.bul.splice(i, 1); continue; }
      const d = distancia(q);
      if (d < 2.4) { dano(q.dm); if (q.k !== 'gaveta') B.bul.splice(i, 1); }
      else if (d < 8 && !q.graze) { q.graze = 1; som.graze(); parts(B.bird.x, B.bird.y, 2, OURO, 30, .3); }
    }
    if (a.hands && a.t > 0) for (const an of a.hands) {   // ponteiros do relógio
      const ex = b.x0 + (b.x1 - b.x0) / 2, ey = b.y0 + (b.y1 - b.y0) / 2, L = 52, tx_ = Math.cos(an) * L, ty_ = Math.sin(an) * L;
      const t = clamp(((B.bird.x - ex) * tx_ + (B.bird.y - ey) * ty_) / (L * L), 0, 1), d = Math.hypot(B.bird.x - (ex + tx_ * t), B.bird.y - (ey + ty_ * t)) - 1.5;
      if (d < 2.4) dano(3); else if (d < 8 && !a.gr) { a.gr = 1; som.graze(); }
      if (d >= 8) a.gr = 0;
    }
    if (B.hp <= 0) { B.morto = true; B.bul.length = 0; B.fimEsq && B.fimEsq(); B.fimEsq = null; return; }
    if (a.t >= a.dur) { for (const q of B.bul) parts(q.x, q.y, 2, CR, 30, .3); B.bul.length = 0; B.fimEsq && B.fimEsq(); B.fimEsq = null; }
  }
  async function ataque() {
    B.morto = false; B.hits = 0;
    const id = ORDEM[B.turno % ORDEM.length]; B.turno++; B.flv = '';
    await dizer([['B', LEAD[id]]]); som.aviso();
    B.alvo = { x0: 157, y0: 112, x1: 269, y1: 178 }; B.fase = 'caixa'; await pausa(.45);
    B.bird.x = 213; B.bird.y = 145; B.inv = .8; B.bul.length = 0; B.atq = { id, t: 0, dur: ATQ[id].dur }; ATQ[id].ini(B.atq); B.fase = 'esq'; IN.ok = IN.no = 0;
    await new Promise(r => { B.fimEsq = r; });
    B.fase = 'caixa'; B.alvo = { x0: 28, y0: 112, x1: 398, y1: 178 }; B.atq = null; await pausa(.4);
    if (B.morto) { B.quedas++; await dizer([['B', 'Ops! Fichas demais. Levanta, levanta.']]); B.hp = 14; B.inv = 0; }
    else { B.hp = Math.min(B.hpMax, B.hp + 3); som.sobe(); }
  }

  /* ---------- ações ---------- */
  async function batalhar() {
    B.fase = 'barra'; B.bar = { p: 0, ok: false, q: 0 }; B.flv = '';
    await aguarda();   // resolve com a qualidade (ou -1 = passou do fim)
    const q = B.bar.q; await pausa(.35);
    if (!B.miss1) {   // a primeira ele sabia que vinha
      B.miss1 = true; B.bateu = true; B.spr.desvio = .7; num(tr('ERROU'), 148, 60, CR); await pausa(.7);
      await dizer([['B', 'Eu sabia que você ia atacar. Sabia desde ontem.']]); return 'ataque';
    }
    if (q < 0) { await dizer([['B', 'Errou. Eu sabia. Não sabia. Errou.']]); return 'ataque'; }
    B.bateu = true;
    const d = Math.round(8 + 18 * Math.pow(q, 1.2)), perfeito = q > .9;
    B.spr.hit = .6; B.shake = .25; B.flash = .15; som.golpe(); if (perfeito) som.perfeito();
    num(String(d), 148, 50, perfeito ? OURO : CR); if (perfeito) num(tr('EM CHEIO!'), 148, 70, OURO); parts(148, 64, 12, CR, 80, .6);
    B.saber = Math.max(0, B.saber - d); B.golpes++;
    await pausa(.9);
    if (B.saber <= 0) {
      await dizer([['B', 'Eu sabia... que ia terminar assim.'], ['B', '...Não sabia.']]);
      B.spr.morto = true; for (let i = 0; i < 40; i++) B.part.push({ x: rr(120, 176), y: rr(12, 106), vx: rr(-50, 50), vy: rr(-70, -10), t: rr(.8, 1.8), c: CR, s: 2 });
      N_(.6, .3, 1200); await pausa(1.6);
      await dizer([['N', '* O Bicho que Sabe virou um monte de fichas em branco.'], ['N', '* Nenhuma tinha resposta.']]);
      return 'fim';
    }
    if (B.golpes === 1) await dizer([['B', 'Então é assim? Você também não sabe o que significa. Só bate.']]);
    else if (B.saber <= 25) await dizer([['B', 'Se eu cair, quem é que sabe?']]);
    else await dizer([['B', GOLPES[B.golpes % GOLPES.length]]]);
    return 'ataque';
  }
  async function falar() {
    const ops = [['teoria', 'Dizer a sua teoria'], ['sentir', 'Perguntar: o que você sente?'], ['ninguem', 'Dizer: ninguém precisa saber tudo'], ['mentir', 'Mentir: dizer que já descobriu']].map(([id, t]) => ({ id, t, off: !!B.usou[id] }));
    const i = await sub('FALAR', ops); if (i < 0) return 'cancelou';
    const o = ops[i]; if (o.off) { await dizer([['N', '* Você já disse isso. O Bicho anota de novo.']]); return 'ataque'; }
    B.usou[o.id] = 1;
    if (B.bateu) { await dizer([['N', '* O Bicho não ouve mais. Só olha as fichas no chão.']]); return 'ataque'; }
    let ganha = 1;
    if (o.id === 'teoria') {
      let tid = F.teoria;
      if (F.teorias.length > 1) { const k = await sub('TEORIAS', F.teorias.map(t => ({ id: t, t: TEORIAS[t].nome })), Math.max(0, F.teorias.indexOf(F.teoria))); if (k < 0) { B.usou.teoria = 0; return 'cancelou'; } tid = F.teorias[k]; F.teoria = tid; }
      const T = TEORIAS[tid];
      await dizer([['N', '* ' + T.fala[0][1]], ['B', T.bicho[0][1]], ['B', T.bicho[1][1]], ['B', 'Isso é uma teoria. É uma teoria boa. E eu não escolhi.']]);
    } else if (o.id === 'sentir') {
      await dizer([['N', '* Você pergunta o que ele sente quando lê a palavra.'], ['B', 'Sinto? Eu sei! É... é aquilo de quando a luz apaga e ninguém levanta.'], ['B', 'Eu nunca falei isso em voz alta. Foi leve.']]);
    } else if (o.id === 'ninguem') {
      await dizer([['N', '* Você diz que ninguém precisa saber tudo. Nem ele. Nem a ficha.'], ['B', 'Ninguém... precisa saber tudo.'], ['B', 'Isso nunca foi dito neste arquivo. Não tem ficha pra isso. Vou ter que fazer uma.']]);
    } else {
      ganha = 0; B.irr = 1.15;
      await dizer([['N', '* Você diz que já descobriu o significado.'], ['B', 'Descobriu? Você? E eu não?'], ['B', 'Ah. Claro. Claro! É isso mesmo. Eu sabia. ...Eu sabia?'], ['N', '* O Bicho ficou ainda mais agitado.']]);
    }
    if (ganha) {
      B.ent++; som.sobe(); B.spr.pulo = .5;
      if (B.ent >= 3) {
        await pausa(.4);
        await dizer([['B', 'Espera. A ficha está escrevendo sozinha!'], ['B', 'XIMILIXIRULICIMII. É quando a luz apaga, ninguém levanta, e alguém levanta.'], ['B', 'É isso. Eu acho. Eu QUERO achar.'], ['N', '* O Bicho parou de atacar. Dá pra perdoar.']]);
        return 'livre';
      }
    }
    return 'ataque';
  }
  async function perdoar() {
    if (B.bateu) { await dizer([['B', 'Perdoar? Agora? Com as fichas caídas? Eu ia. Não consigo.']]); return 'ataque'; }
    if (B.ent < 3) { await dizer([['B', 'Perdoar o quê? Eu ainda nem terminei de não saber!'], ['N', '* Talvez ele precise de ajuda antes. Tente FALAR.']]); return 'ataque'; }
    B.flash = .5; som.sobe(); opts.assobio && opts.assobio();
    await dizer([['N', '* Você perdoa o Bicho que Sabe. Ele não pediu. Você perdoa mesmo assim.'], ['B', 'Me perdoar... Eu ia pedir perdão. Eu ia saber como.'], ['B', 'Não sei. Mas foi bom. Anotei: foi bom.'], ['B', 'A palavra continua sem resposta. Eu continuo aqui. Os dois estão bem.'], ['B', 'Obrigado. Não conta que eu agradeci. ...Conta.']]);
    return 'fim';
  }
  async function roda() {
    montaDom(); B.on = true; B.fase = 'entrada'; B.flash = 1; B.t = 0; IN.held.clear(); IN.edge = []; IN.ok = IN.no = 0;
    addEventListener('keydown', tecla, true); addEventListener('keyup', tecla, true);
    N_(.5, .3, 1800, null, 'bandpass'); T_(110, .8, .1, 'sawtooth', null, 0, 0, 55);
    await pausa(.8);
    await dizer([['N', '* Você demora a responder. O arquivo, não.'], ['B', 'Calma. Eu estou calmo. Estou pondo o pânico em ordem alfabética.'], ['B', 'A, de arquivo. B, de bicho. C, de CADÊ A RESPOSTA?!'], ['B', 'Se eu não sei, o arquivo errou. Se o arquivo errou, EU errei!'], ['B', 'Fichas! Me ajudem a lembrar!'], ['N', E.isTouch ? '* Arraste na tela pra mover o passarinho.' : '* Desvie com as setas. O passarinho é você.']]);
    await ataque();
    let r = null;
    for (;;) {
      B.flv = flavor(); const s = await menu();
      let seg;
      if (s === 0) seg = await batalhar(); else if (s === 1) seg = await falar(); else seg = await perdoar();
      if (seg === 'fim') { r = s === 2 ? 'perdao' : 'batalha'; break; }
      if (seg === 'cancelou' || seg === 'livre') continue;
      await ataque();
    }
    B.fim = r; B.fase = 'saida'; await pausa(.5);
    ov.style.opacity = '0'; await pausa(.4);
    removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    B.on = false; ov.remove(); IN.ptr = null; return r;
  }

  /* ---------- laço ---------- */
  function passo(dt, inp) {
    B.t += dt; B.shake = Math.max(0, B.shake - dt); B.flash = Math.max(0, B.flash - dt * 1.6); B.spr.hit = Math.max(0, B.spr.hit - dt); B.spr.desvio = Math.max(0, B.spr.desvio - dt); B.spr.pulo = Math.max(0, (B.spr.pulo || 0) - dt);
    B.asaT += dt; if (B.asaT > .16) { B.asaT = 0; B.asa = B.asa ? 0 : 1; desenhaPassaroC(); }
    for (let i = B.part.length - 1; i >= 0; i--) { const p = B.part[i]; p.t -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 90 * dt; if (p.t <= 0) B.part.splice(i, 1); }
    for (let i = B.nums.length - 1; i >= 0; i--) { const n = B.nums[i]; n.t -= dt; n.y -= 14 * dt; if (n.t <= 0) B.nums.splice(i, 1); }
    // caixa
    const al = B.alvo || (B.fase === 'esq' ? B.box : { x0: 28, y0: 112, x1: 398, y1: 178 }), k = Math.min(1, dt * 12);
    for (const c of ['x0', 'y0', 'x1', 'y1']) B.box[c] += (al[c] - B.box[c]) * k;
    // trilha (baixo + tique, mais clara quando ele está entendendo)
    B.mus += dt; if (B.mus >= .5) { B.mus -= .5; B.tocou++; const bx = [110, 110, 130.8, 98, 110, 110, 146.8, 98][B.tocou % 8]; T_(bx, .42, .045, 'triangle'); N_(.03, .06, 5200, null, 'highpass'); if (B.ent > 0 && B.tocou % 2) T_([440, 523, 659, 784][(B.tocou >> 1) % 4], .3, .018, 'sine'); }
    if (B.wait) { B.wait.t -= dt; if (B.wait.t <= 0) { const r = B.wait.r; B.wait = null; r(); } }
    switch (B.fase) {
      case 'fala': {
        const f = B.fala; if (!f) break;
        if (f.c < f.n) { const antes = Math.floor(f.c / 2); f.c = Math.min(f.n, f.c + dt * 46); if (Math.floor(f.c / 2) !== antes && !f.voz) som.blip(f.l[f.i].q); }
        if (inp.ok) {
          if (f.c < f.n) f.c = f.n;
          else if (f.i + 1 < f.l.length) { f.i++; prepara(f); som.nav(); }
          else { E.falaPara(); B.fala = null; B.fase = 'livre'; const r = f.res; r(); }
        }
        break;
      }
      case 'menu': {
        if (B.flv && B.flv.c < B.flv.t.length) B.flv.c += dt * 60;
        for (const [dx, dy] of inp.edge) { B.sel = (B.sel + (dx || dy) + 3) % 3; som.nav(); }
        if (inp.ok) { som.ok(); resolve(B.sel); }
        break;
      }
      case 'sub': {
        const n = B.subOps.length;
        for (const [, dy] of inp.edge) if (dy) { B.sub = (B.sub + dy + n) % n; som.nav(); }
        if (inp.ok) { som.ok(); resolve(B.sub); } else if (inp.no) { som.no(); resolve(-1); }
        break;
      }
      case 'barra': {
        const b = B.bar; if (b.ok) break;
        b.p += dt * 1.15;
        if (inp.ok) { b.ok = true; b.q = clamp(1 - Math.abs(b.p - .5) / .5, 0, 1); som.ok(); resolve(); }
        else if (b.p > 1) { b.ok = true; b.q = -1; som.no(); resolve(); }
        break;
      }
      case 'esq': passoEsq(dt); break;
    }
  }
  function tick(dt) {
    if (!B.on) return;
    lePad(); dt = Math.min(dt, .1) * B.vel; const n = Math.max(1, Math.ceil(dt / .02));
    const inp = { ok: IN.ok, no: IN.no, edge: IN.edge }; IN.ok = IN.no = 0; IN.edge = [];
    for (let i = 0; i < n; i++) passo(dt / n, i ? { ok: 0, no: 0, edge: [] } : inp);
    desenha();
  }

  /* ---------- desenho ---------- */
  function desenhaPassaroC() { try { opts.desenhaPassaro(birdCv.getContext('2d'), skin(), B.asa); } catch (e) {} }
  function tx(s, x, y, c = CR, f = '15px VT323, monospace', al = 'left') { g.font = f; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'alphabetic'; g.fillText(s, x, y); }
  function passaroIco(x, y, tam = 16, fl = 1) { g.save(); g.translate(x + tam / 2, y + tam / 2); g.scale(fl, 1); g.drawImage(birdCv, -tam / 2, -tam / 2, tam, tam); g.restore(); }
  function botao(r, txt, cor, sel, fraco) {
    g.fillStyle = '#000'; g.fillRect(r[0], r[1], r[2], r[3]); g.strokeStyle = sel ? OURO : cor; g.lineWidth = 2; g.strokeRect(r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2);
    tx(txt, r[0] + r[2] / 2 + (sel ? 6 : 0), r[1] + 17, fraco ? CINZA : sel ? OURO : cor, '17px VT323, monospace', 'center'); if (sel) passaroIco(r[0] + 6, r[1] + 4, 16);
  }
  function barra(x, y, w, h, p, cor, fundo = '#2a2a38') { g.fillStyle = fundo; g.fillRect(x, y, w, h); g.fillStyle = cor; g.fillRect(x, y, Math.round(w * clamp(p, 0, 1)), h); g.strokeStyle = CR; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); }
  function desenha() {
    const b = B.box; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#05080a'; g.fillRect(0, 0, BW, BH);
    const sh = B.shake > 0 ? Math.round((rnd() - .5) * 6 * Math.min(1, B.shake * 4) * E.calma()) : 0; g.translate(sh, 0);
    // fundo de fita: grade tênue e riscos de tracking
    g.fillStyle = 'rgba(125,255,176,.05)'; for (let y = 0; y < 110; y += 6) g.fillRect(0, y, BW, 1);
    if (rnd() < .25) { g.fillStyle = 'rgba(236,230,207,.12)'; g.fillRect(0, Math.floor(rnd() * BH), BW, 1); }
    tx(Math.floor(B.t * 2) % 2 ? '▶ PLAY' : '▶', 8, 14, 'rgba(236,230,207,.7)', '14px VT323, monospace'); tx('00:' + String(59 - (Math.floor(B.t) % 60)).padStart(2, '0'), BW - 8, 14, 'rgba(236,230,207,.5)', '14px VT323, monospace', 'right');
    // o Bicho
    if (!B.spr.morto && bichoImg && bichoImg.complete && bichoImg.naturalWidth) {
      const hh = 96, ww = hh * bichoImg.naturalWidth / bichoImg.naturalHeight, bob = Math.sin(B.t * 3) * 1.5, ds = B.spr.desvio > 0 ? -22 * Math.sin(Math.min(1, B.spr.desvio / .7) * Math.PI) : 0, pulo = B.spr.pulo > 0 ? -Math.sin(B.spr.pulo / .5 * Math.PI) * 8 : 0;
      const jx = B.spr.hit > 0 ? (rnd() - .5) * 8 : 0;
      g.save(); g.globalAlpha = B.spr.hit > 0 && Math.floor(B.t * 30) % 2 ? .4 : 1; g.drawImage(bichoImg, 148 - ww / 2 + ds + jx, 108 - hh + bob + pulo, ww, hh); g.restore();
      if (B.spr.hit > 0) { g.strokeStyle = CR; g.lineWidth = 2; const k = 1 - B.spr.hit / .6; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(120 + i * 8 + k * 30, 20 + k * 20); g.lineTo(100 + i * 8 + k * 60, 80 + k * 30); g.stroke(); } }
    }
    // caixa
    g.fillStyle = '#000'; g.fillRect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); g.strokeStyle = B.flash > 0 && B.hits ? VERM : CR; g.lineWidth = 3; g.strokeRect(b.x0 - 1.5, b.y0 - 1.5, b.x1 - b.x0 + 3, b.y1 - b.y0 + 3);
    const ebox = B.fase === 'esq' || B.fase === 'caixa';
    if (!ebox) desenhaConteudo();
    // projéteis e passarinho
    if (B.fase === 'esq' || (B.fase === 'caixa' && B.atq)) desenhaEsq();
    // balão
    const f = B.fala; if (f && f.l[f.i].q === 'B') {
      g.fillStyle = CR; g.fillRect(222, 14, 192, 90); g.fillStyle = ESC; g.fillRect(224, 16, 188, 86); g.fillStyle = CR; g.fillRect(225, 17, 186, 84);
      g.fillStyle = CR; g.beginPath(); g.moveTo(222, 52); g.lineTo(208, 58); g.lineTo(222, 64); g.fill();
      let n = Math.floor(f.c); f.ls.forEach((l, i) => { const t = l.slice(0, Math.max(0, n)); n -= l.length; tx(t, 232, 32 + i * 14, ESC, f.fonte); });
      if (f.c >= f.n) tx('▼', 402, 98, ESC, '12px VT323, monospace', 'right');
    }
    // barras
    tx('PASSARINHO', 12, 192, CR, '14px VT323, monospace'); tx('HP', 78, 192, CR, '12px VT323, monospace'); barra(92, 184, 40, 8, B.hp / B.hpMax, B.hp <= 6 ? VERM : OURO); tx(B.hp + '/' + B.hpMax, 136, 192, B.hp <= 6 ? VERM : CR, '13px VT323, monospace');
    tx('SABER', 196, 192, ROXO, '14px VT323, monospace'); barra(228, 184, 48, 8, B.saber / B.saberMax, ROXO);
    tx('ENTENDER', 290, 192, VERDE, '14px VT323, monospace'); for (let i = 0; i < 3; i++) { const x = 346 + i * 14; g.fillStyle = i < B.ent ? VERDE : '#1a2a22'; g.beginPath(); g.moveTo(x + 5, 184); g.lineTo(x + 10, 189); g.lineTo(x + 5, 194); g.lineTo(x, 189); g.fill(); g.strokeStyle = VERDE; g.lineWidth = 1; g.stroke(); }
    // botões
    const mn = B.fase === 'menu', pOk = B.ent >= 3 && !B.bateu;
    botao(BTN[0], 'BATALHAR', VERM, mn && B.sel === 0); botao(BTN[1], 'FALAR', ROXO, mn && B.sel === 1); botao(BTN[2], 'PERDOAR', pOk ? OURO : CINZA, mn && B.sel === 2, !pOk);
    if (pOk && mn) { g.fillStyle = 'rgba(255,217,74,' + (.15 + .1 * Math.sin(B.t * 6)) + ')'; g.fillRect(BTN[2][0], BTN[2][1], BTN[2][2], BTN[2][3]); }
    dica();
    // números, partículas, flash
    for (const p of B.part) { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
    for (const n of B.nums) tx(n.txt, n.x, n.y, n.c, '18px VT323, monospace', 'center');
    if (B.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(1, B.flash) * .8 + ')'; g.fillRect(-10, 0, BW + 20, BH); }
  }
  function dica() {
    const modo = E.entrada || (E.isTouch ? 'toque' : 'teclado'), y = 236, c = 'rgba(236,230,207,.55)', f = '12px VT323, monospace';
    if (B.fase === 'esq') { tx(modo === 'toque' ? 'arraste para mover o passarinho' : modo === 'pad' ? 'mova o passarinho com o direcional' : 'mova o passarinho com as setas', BW / 2, y, c, f, 'center'); return; }
    if (modo === 'toque') { tx('toque para escolher', BW / 2, y, c, f, 'center'); return; }
    const ok = modo === 'pad' && E.padRotulo ? E.padRotulo('KeyE') : 'E', no = modo === 'pad' && E.padRotulo ? E.padRotulo('PadVoltar') : 'X';
    let x = 120; for (const [k, t] of [[modo === 'pad' ? '◀ ▶' : '← →', 'escolher'], ['[' + ok + ']', 'confirmar'], ['[' + no + ']', 'voltar']]) { tx(k, x, y, OURO, f); g.font = f; x += g.measureText(k).width + 4; tx(t, x, y, c, f); x += g.measureText(t).width + 18; }
  }
  function desenhaConteudo() {
    const b = B.box, f = B.fala;
    if (B.fase === 'fala' && f && f.l[f.i].q === 'N') { let n = Math.floor(f.c); f.ls.forEach((l, i) => { const t = l.slice(0, Math.max(0, n)); n -= l.length; tx(t, b.x0 + 12, b.y0 + 20 + i * 15, CR, f.fonte); }); if (f.c >= f.n) tx('▼', b.x1 - 8, b.y1 - 6, CR, '12px VT323, monospace', 'right'); return; }
    if (B.fase === 'menu' && B.flv) { const ls = quebra(B.flv.t, 340, '16px VT323, monospace'); let n = Math.floor(B.flv.c); ls.forEach((l, i) => { const t = l.slice(0, Math.max(0, n)); n -= l.length; tx(t, b.x0 + 12, b.y0 + 20 + i * 15, CR, '16px VT323, monospace'); }); return; }
    if (B.fase === 'sub') {
      tx(B.subTitulo, b.x0 + 12, b.y0 - 4, OURO, '12px VT323, monospace');
      B.subOps.forEach((o, i) => { const y = b.y0 + 8 + i * 12, s = i === B.sub; tx(o.t, b.x0 + 26, y + 10, o.off ? CINZA : s ? OURO : CR, '14px VT323, monospace'); if (s) passaroIco(b.x0 + 10, y - 1, 12); });
      g.strokeStyle = CINZA; g.lineWidth = 1; g.strokeRect(VOLTAR[0] + .5, VOLTAR[1] + .5, VOLTAR[2], VOLTAR[3]); tx('‹ VOLTAR', VOLTAR[0] + VOLTAR[2] / 2, VOLTAR[1] + 10, CR, '12px VT323, monospace', 'center'); return;
    }
    if (B.fase === 'barra' && B.bar) {
      const x0 = b.x0 + 24, w = b.x1 - b.x0 - 48, y = b.y0 + 20, p = B.bar.p;
      g.fillStyle = '#17171f'; g.fillRect(x0, y, w, 26); g.fillStyle = 'rgba(255,217,74,.35)'; g.fillRect(x0 + w * .4, y, w * .2, 26); g.fillStyle = 'rgba(255,217,74,.7)'; g.fillRect(x0 + w * .475, y, w * .05, 26);
      g.strokeStyle = CR; g.lineWidth = 2; g.strokeRect(x0, y, w, 26);
      g.fillStyle = B.bar.ok ? OURO : '#fff'; g.fillRect(Math.round(x0 + w * clamp(p, 0, 1)) - 2, y - 4, 4, 34);
      tx(E.isTouch ? 'toque no meio' : 'aperte no meio', b.x0 + (b.x1 - b.x0) / 2, y + 48, CR, '14px VT323, monospace', 'center');
    }
  }
  function desenhaEsq() {
    const b = B.box; g.save(); g.beginPath(); g.rect(b.x0, b.y0, b.x1 - b.x0, b.y1 - b.y0); g.clip();
    const a = B.atq;
    if (a && a.id === 'relogio') {
      const ex = (b.x0 + b.x1) / 2, ey = (b.y0 + b.y1) / 2; g.fillStyle = CR; g.beginPath(); g.arc(ex, ey, 3, 0, 7); g.fill();
      for (const an of [a.ang, a.ang + Math.PI]) { g.strokeStyle = a.hands ? VERM : 'rgba(255,74,74,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex + Math.cos(an) * 52, ey + Math.sin(an) * 52); g.stroke(); }
    }
    for (const q of B.bul) {
      if (q.k === 'ficha') { g.fillStyle = '#e6dcc0'; g.fillRect(q.x - 4, q.y - 5.5, 8, 11); g.fillStyle = '#a03030'; g.fillRect(q.x - 4, q.y - 3.5, 8, 1); g.fillStyle = '#6a5a38'; g.fillRect(q.x - 3, q.y, 6, 1); g.fillRect(q.x - 3, q.y + 2, 6, 1); }
      else if (q.k === 'letra') { g.fillStyle = '#3a0f0c'; g.fillRect(q.x - 4, q.y - 5, 8, 10); tx(q.g, q.x, q.y + 4, VERM, 'bold 13px VT323, monospace', 'center'); }
      else if (q.k === 'gaveta') { g.fillStyle = '#82633c'; g.fillRect(q.x - q.w / 2, q.y - 3.5, q.w, 7); g.fillStyle = '#d8c06a'; g.fillRect(q.x - 3, q.y - 1, 6, 2); g.fillStyle = '#2a2014'; g.fillRect(q.x - q.w / 2, q.y + 2.5, q.w, 1); }
      else if (q.k === 'duvida') { g.fillStyle = '#2a1850'; g.beginPath(); g.arc(q.x, q.y, 5, 0, 7); g.fill(); g.strokeStyle = ROXO; g.lineWidth = 1; g.stroke(); tx('?', q.x, q.y + 4, ROXO, '13px VT323, monospace', 'center'); }
      else if (q.k === 'nota') { g.fillStyle = VERDE; g.beginPath(); g.arc(q.x, q.y, q.r, 0, 7); g.fill(); g.fillStyle = '#05080a'; g.fillRect(q.x + q.r - 1.5, q.y - q.r * 2, 1.5, q.r * 2); }
    }
    g.restore();
    if (B.fase === 'esq' || B.atq) { if (B.inv <= 0 || Math.floor(B.t * 18) % 2) passaroIco(B.bird.x - 8, B.bird.y - 8, 16, B.bird.fl); }
  }

  function montaDom() {
    if (!document.getElementById('bichoBatCss')) {
      const st = document.createElement('style'); st.id = 'bichoBatCss';
      st.textContent = '#bichoBat{position:fixed;inset:0;z-index:25;background:#05080a;display:flex;align-items:center;justify-content:center;touch-action:none;user-select:none;opacity:0;transition:opacity .3s;cursor:default}' +
        '@media (min-aspect-ratio:426/240){#bichoBat{background:repeating-linear-gradient(180deg,rgba(125,255,176,.05) 0 calc(100vh/240),transparent calc(100vh/240) calc(100vh/40)) 0 0/100% calc(100vh*110/240) no-repeat #05080a}}' +   // v1.7.2: o fundo da fita (o mesmo de desenha) segue pelos lados em tela mais larga
        '#bichoBat canvas{width:min(100vw,calc(100vh*426/240));aspect-ratio:426/240;image-rendering:pixelated;image-rendering:crisp-edges;display:block;filter:contrast(1.08) saturate(1.1)}' +
        '#bichoBat:after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.22) 0 1px,transparent 1px 3px),radial-gradient(ellipse at center,transparent 55%,rgba(0,0,0,.55) 100%)}' +
        '#bichoBat.bbHit canvas{animation:bbHit .28s steps(4)}@keyframes bbHit{0%{filter:hue-rotate(90deg) contrast(1.4);transform:translateX(-6px)}50%{filter:hue-rotate(-60deg);transform:translateX(5px)}100%{filter:none;transform:none}}';
      document.head.appendChild(st);
    }
    ov = document.createElement('div'); ov.id = 'bichoBat'; ov.setAttribute('data-no-tr', '');
    cv = document.createElement('canvas'); cv.width = BW; cv.height = BH; ov.appendChild(cv); g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    birdCv = document.createElement('canvas'); birdCv.width = birdCv.height = 16; desenhaPassaroC();
    bichoImg = E.clubImg ? E.clubImg('bicho').img : null;
    ov.addEventListener('pointerdown', aoDown); ov.addEventListener('pointermove', aoMove); ov.addEventListener('pointerup', aoUp); ov.addEventListener('pointercancel', aoUp);
    document.body.appendChild(ov); requestAnimationFrame(() => { ov.style.opacity = '1'; });
  }
  function cancela() {   // saiu da fase no meio da batalha: solta teclas e overlay (promessas pendentes ficam sem dono de propósito: retomar o fluxo rodaria efeitos fora da fase)
    removeEventListener('keydown', tecla, true); removeEventListener('keyup', tecla, true);
    if (B.fala) E.falaPara(); B.on = false; B.res = null; B.wait = null; B.fala = null; IN.held.clear(); IN.edge = []; IN.ptr = null;
    if (ov) ov.remove();
  }
  return { roda, cancela, tick, B, IN, ativo: () => B.on, BTN, VOLTAR, passaroCanvas: () => birdCv, cvEl: () => cv };
}

export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd;
  E.seed(1367);
  const { lam, basic, box } = E;
  const COR = '#c8a0ff';
  let F = S.flags.bichoF;
  if (F && F.fim && S.started) F = null;   // entrou de novo pela porta: refazer a fase começa do zero
  if (F && F.fim) { (S.flags.portas = S.flags.portas || {}).bicho = 1; S.clues.diario = true; E.later(.8, () => E.goTo('salabranca')); }   // fechou o jogo durante o desfecho: a fase já valeu
  if (!F) F = S.flags.bichoF = { pistas: {}, teoria: null, rota: null, fim: null };
  F.teorias = F.teorias || [];
  const NP = () => Object.keys(F.pistas).length;
  const C = { batalha: false, busy: false, parou: false, u: 0, climax: false, final: false, porta: 0, ponteT: 0, avisou: 0, pxVis: false, pxLook: 0, tick: 0, rustle: 6, mut: 22, bi: 0, falaI: 0 };
  const esp = s => new Promise(r => E.later(s, r));
  const marco = () => { const p = E.player; E.save({ pos: { x: p.pos.x, z: p.pos.z, yaw: p.yaw } }); };
  const lerNota = html => { E.note(html); return new Promise(r => { const iv = setInterval(() => { if (!S.noteOpen) { clearInterval(iv); r(); } }, 150); }); };
  const nota = (sm, h, ps, mao) => '<small>' + sm + '</small><h2>' + h + '</h2>' + ps.map(p => '<p>' + p + '</p>').join('') + (mao ? '<p class="hand">' + mao + '</p>' : '');

  /* ---------- cenário ---------- */
  const X = 9, ZF = -17, ZN = 10, H = 12;
  E.scene.background = new THREE.Color(0x070d0b);
  E.scene.fog = new THREE.FogExp2(0x0e1a14, .02);
  E.camera.far = 70;
  L.floor = 'wood'; L.speed = 1.8; L.eye = 1.6; L.reach = 2.3; L.semAssombro = L.poucoAssombro = true;
  L.rect = { x0: -7.6, x1: 7.6, z0: ZF + 1.4, z1: ZN - .7 };
  L.spawn = { x: 0, z: 8.3, yaw: 0, pitch: -.02 };
  E.osd('▶ PLAY', 'ARQUIVO · FICHA ??');
  L.clock = t => '00:' + String(59 - (Math.floor(t) % 60)).padStart(2, '0');   // o tempo anda para trás
  L.missaoNome = 'O Bicho que Não Sabe';

  const wallT = E.canvasTex(160, 160, (g, w, h) => { E.speckle(g, w, h, 60, ['#12201a', '#203327']); papelT(g, w, h, { base: '#25402f', faixa: '#2d4b39', flor: '#1a3024', claro: '#385a45', n: 4, mancha: 'rgba(4,12,8,.25)' }); }, [6, 4]);
  const floorT = E.canvasTex(160, 160, (g, w, h) => { E.speckle(g, w, h, 70, ['#33241a', '#241811']); tabuas(g, w, h, 5, ['#4a3322', '#402b1d', '#523a27', '#463020'], true); }, [6, 9]);
  const woodM = lam({ color: 0x5a4330 }), woodL = lam({ color: 0x7a5c3c });
  const fl = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * X, ZN - ZF), lam({ map: floorT }))); fl.rotation.x = -Math.PI / 2; fl.position.z = (ZN + ZF) / 2;
  const ce = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * X, ZN - ZF), basic({ color: 0x050908 }))); ce.rotation.x = Math.PI / 2; ce.position.set(0, H, (ZN + ZF) / 2);
  const wallM = lam({ map: wallT });
  box(2 * X, H, .4, wallM, 0, H / 2, ZF - .2); box(2 * X, H, .4, wallM, 0, H / 2, ZN + .2); box(.4, H, ZN - ZF, wallM, -X - .2, H / 2, (ZN + ZF) / 2); box(.4, H, ZN - ZF, wallM, X + .2, H / 2, (ZN + ZF) / 2);
  const tapete = E.add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 22), lam({ map: E.canvasTex(96, 640, (g, w, h) => persa(g, w, h, ['#6a2428', '#4a181c', '#b08a4a', '#26364a'])) }))); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, .012, -3);
  E.add(new THREE.HemisphereLight(0xb4d8c4, 0x4a3828, 3.4));
  const lampC = E.add(new THREE.PointLight(0x7dffb0, 3, 13, 1.3)); lampC.position.set(0, 2.9, -3);
  const lampE = E.add(new THREE.PointLight(0x7dffb0, 2.2, 11, 1.3)); lampE.position.set(0, 2.6, 6.5);
  const lampD = E.add(new THREE.PointLight(0x7dffb0, 3, 11, 1.3)); lampD.position.set(0, 2.6, -12);
  const lampB = E.add(new THREE.PointLight(0x5a95ff, .6, 14, 1.4)); lampB.position.set(0, 8.4, -15);

  // gavetas de fichário (uma textura, um InstancedMesh por estante) e etiquetas
  const drawerT = E.canvasTex(32, 20, (g, w, h) => { g.fillStyle = '#6a4e32'; g.fillRect(0, 0, w, h); g.fillStyle = '#82633c'; g.fillRect(2, 2, w - 4, h - 4); g.fillStyle = '#d8c06a'; g.fillRect(12, 11, 8, 2); g.fillStyle = '#e8dcb0'; g.fillRect(11, 4, 10, 4); g.fillStyle = '#2a2014'; g.fillRect(0, h - 1, w, 1); });
  const drawerM = lam({ map: drawerT }), drawerG = new THREE.BoxGeometry(1, .56, .07);
  const shelves = [], labels = [];
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function pintaLab(l, palavra) {
    const g = l.g; g.fillStyle = '#d8cfa8'; g.fillRect(0, 0, 128, 22); g.strokeStyle = '#6a5a38'; g.strokeRect(1.5, 1.5, 125, 19);
    g.fillStyle = palavra ? '#6a1a14' : '#3a2f1c'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(palavra ? PALAVRA : l.txt, 64, 15, 118); l.tex.needsUpdate = true; l.on = !!palavra;
  }
  function shelf(x, z, ry, dupla) {
    const g = E.add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = ry;
    const t = new THREE.Group(); g.add(t);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, H - 1, 1.1), woodM); body.position.y = (H - 1) / 2; t.add(body); L.occluders.push(body);
    const faces = dupla ? [1, -1] : [1], im = new THREE.InstancedMesh(drawerG, drawerM, faces.length * 2 * 16), o = new THREE.Object3D(); let k = 0;
    for (const f of faces) for (let c = 0; c < 2; c++) for (let r = 0; r < 16; r++) {
      const out = rnd() < .12 ? .08 + rnd() * .25 : 0;
      o.position.set(-.57 + c * 1.14, .55 + r * .62, f * (.58 + out)); o.rotation.y = f > 0 ? 0 : Math.PI; o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
    }
    im.frustumCulled = false; t.add(im);
    const i = labels.length, cv = document.createElement('canvas'); cv.width = 128; cv.height = 22;
    const l = { g: cv.getContext('2d'), tex: E.texFrom(cv), txt: ABC[(i * 3) % 26] + ABC[(i * 3 + 1) % 26] + ' – ' + ABC[(i * 3 + 4) % 26] + ABC[(i * 3 + 5) % 26], on: false, th: 0 };
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .33), basic({ map: l.tex })); lp.position.set(0, 1.1 + (i % 3) * .62, .64); t.add(lp);
    pintaLab(l, false); labels.push(l);
    shelves.push({ t, amp: (rnd() < .75 ? 1 : -.5) * (.05 + rnd() * .1), ph: rnd() * 6, tw: (rnd() - .5) * .05 });
    return g;
  }
  for (let k = 0; k < 11; k++) { const z = -14.2 + 2.3 * k; shelf(-X + .55, z, Math.PI / 2, false); shelf(X - .55, z, -Math.PI / 2, false); }
  for (const [x, z] of [[4.4, -9], [4.4, 3.2], [-4.4, 4.4]]) { shelf(x, z, Math.PI / 2, true); E.solid(x - .62, x + .62, z - 1.2, z + 1.2); }
  labels.map((l, i) => [rnd(), l]).sort((a, b) => a[0] - b[0]).forEach(([, l], i) => { l.th = .1 + .8 * (i / labels.length); });   // quais etiquetas viram a palavra primeiro
  const guardadas = labels.slice(0, 3);

  // escadas que não chegam
  const stepM = lam({ color: 0x6a4e30 });
  function escada(x, z, dir, n, rise, run, w) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stepM, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const h = rise * (i + 1); o.position.set(x, h / 2, z + dir * run * i); o.scale.set(w, h, run); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.frustumCulled = false; E.add(im);
    E.solid(x - w / 2, x + w / 2, Math.min(z, z + dir * run * (n - 1)) - run / 2, Math.max(z, z + dir * run * (n - 1)) + run / 2);
  }
  escada(-6.2, -4.2, -1, 14, .35, .6, 1.6);
  box(1.8, .25, 1.8, stepM, -6.2, 4.78, -13.2, { occ: false });
  escada(6.7, -9.8, -1, 10, .45, .62, 1.6);
  // ponte que só existe no fim
  const ponte = [];
  for (let i = 0; i < 7; i++) { const s = box(.9, .2, .8, woodL, -5.2 + .8 * i, 5.05 + .15 * i, -14.2 - .3 * i, { occ: false }); s.visible = false; s.scale.setScalar(.01); ponte.push(s); }
  box(2.6, .2, 1.3, stepM, 0, 5.9, -16.1, { occ: false });
  // a porta azul, no alto
  const dg = E.add(new THREE.Group()); dg.position.set(0, 6, -16.8);
  for (const [w, h, x, y] of [[.14, 2.8, -.9, 1.4], [.14, 2.8, .9, 1.4], [1.94, .14, 0, 2.8]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .16), lam({ color: 0x1a2a4a })); f.position.set(x, y, 0); dg.add(f); }
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.7), basic({ color: 0xcfe6ff, fog: false })); brilho.position.set(0, 1.4, -.05); brilho.visible = false; dg.add(brilho);
  const hinge = new THREE.Group(); hinge.position.set(-.85, 0, .02); dg.add(hinge);
  const folha = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.7, .08), basic({ color: 0x2a62d8 })); folha.position.set(.85, 1.4, 0); hinge.add(folha);

  // relógio que anda para trás
  const clk = E.add(new THREE.Group()); clk.position.set(-4.6, 8.4, -16.75);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), basic({ map: E.canvasTex(64, 64, g => { g.fillStyle = '#d8cfa8'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2a2014'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 32 + Math.sin(a) * 24, 35 - Math.cos(a) * 24); } }) })); clk.add(face);
  const mkHand = (len, w) => { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, len, .03), basic({ color: 0x1a120a })); b.position.y = len / 2; p.add(b); p.position.z = .03; clk.add(p); return p; };
  const hMin = mkHand(.9, .05), hHor = mkHand(.55, .08);
  // cartas flutuando
  const cardBlank = E.canvasTex(24, 32, g => { g.fillStyle = '#e6dcc0'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#6a5a38'; for (let y = 6; y < 30; y += 4) g.fillRect(3, y, 18, 1); g.fillStyle = '#a03030'; g.fillRect(0, 3, 24, 1); });
  const cardWord = E.canvasTex(24, 32, g => { g.fillStyle = '#e6dcc0'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#6a1a14'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; ['XIMILI', 'XIRULI', 'CIMII'].forEach((t, i) => g.fillText(t, 12, 12 + i * 7)); });
  const cardMat = basic({ map: cardBlank, side: THREE.DoubleSide });
  const NC = 40, cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(.22, .3), cardMat, NC); cards.frustumCulled = false; E.add(cards);
  const cd = Array.from({ length: NC }, () => ({ x: (rnd() - .5) * 13, y: 2.5 + rnd() * 6.5, z: -14 + rnd() * 21, ph: rnd() * 6, sp: .2 + rnd() * .3, r: 1 + rnd() * 2 }));
  const o3 = new THREE.Object3D();
  // lâmpadas de mesa verdes (brilho sem luz) e mesas
  function lampada(x, y, z) {
    box(.14, .03, .14, lam({ color: 0x1a1a1a }), x, y + .015, z, { occ: false }); box(.025, .26, .025, lam({ color: 0x8a7a40 }), x, y + .15, z, { occ: false });
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.07, .15, .14, 8), basic({ color: 0x66f0a0 })); s.position.set(x, y + .32, z); E.add(s);
  }
  function mesinha(x, z, w = .9, d = .6, h = .85) {
    const mad = lam({ color: 0x7a5a3a }); box(w, .05, d, mad, x, h, z, { occ: false });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.05, h, .05, mad, x + a * (w / 2 - .05), h / 2, z + b * (d / 2 - .05), { occ: false });
    E.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  }
  const papel = (w, h, x, y, z, ry, rx, draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: E.canvasTex(32, Math.round(32 * h / w), draw), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); return E.add(m); };

  // porta de entrada (a escada de onde você veio)
  const ent = E.add(new THREE.Group()); ent.position.set(0, 0, ZN - .05);
  for (const [w, h, x, y] of [[.14, 2.4, -.7, 1.2], [.14, 2.4, .7, 1.2], [1.54, .14, 0, 2.4]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .14), woodL); f.position.set(x, y, 0); ent.add(f); }
  const eg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.3), basic({ color: 0xf5e6a8, fog: false })); eg.position.set(0, 1.15, .06); eg.rotation.y = Math.PI; ent.add(eg);
  lampada(-1.4, .85, ZN - .5); mesinha(-1.4, ZN - .5, .6, .5);

  /* ---------- as cinco pistas ---------- */
  const CLUES = [
    { id: 'ass', curto: 'o assobio em sílabas', pos: new THREE.Vector3(-7.4, 1.7, -1.8), dica: 'Um papel preso numa estante, perto da escada que sobe.',
      html: s => nota('FICHA · TRANSCRIÇÃO', 'O assobio da escada', ['Alguém anotou a lápis o que ouviu lá em cima:', 'xi · mi · li · xi · ru · li · ci · mi · i', 'Nove sons. Oito passos: sobe, sobe, desce, sobe, desce, desce, sobe, sobe. O último, comprido.'].concat(s ? ['No verso: “pedi pra ele repetir. Repetiu igualzinho. Ele nunca erra a ordem.”'] : []), 'não é palavra. é só o jeito que dá pra escrever'),
      bicho: [
        ['BICHO QUE SABE', 'Assobio! Eu sabia! Está na ficha! Nove sílabas, nove notas! Dez, se contar o silêncio.', COR],
        ['BICHO QUE SABE', 'Teoria: é o nome do Passarex. Ele não tem nome, tem um assobio. E a gente tentou escrever o assobio.', COR],
        ['BICHO QUE SABE', 'Ou é um endereço. Ou uma senha. Enfim, assobio.', COR],
      ] },
    { id: 'inf', curto: 'a ficha de criança', pos: new THREE.Vector3(6.4, .5, 4.6), dica: 'Um banquinho baixo, perto da porta, com uma ficha em cima.',
      html: s => nota('FICHA · PALAVRAS', 'Letra de criança', ['Papel quadriculado, giz de cera. A palavra inteira, sem pausa, com o X do tamanho de uma árvore.', 'Embaixo, outra letra, de adulto: “inventou sozinho. Quis dizer o que a gente sente quando a luz da sala apaga e ninguém levanta”.'].concat(s ? ['No canto, um carimbo desbotado: DEVOLVER AO DONO. O dono não está escrito.'] : []), 'palavra de criança não se explica'),
      bicho: [
        ['BICHO QUE SABE', 'Palavra de criança! Eu já ia chegar nela. Criança inventa, adulto arquiva. Eu sou o arquivo.', COR],
        ['BICHO QUE SABE', 'Teoria: significa a sensação. A de quando a luz apaga. Ou a de quando acende. Depende do dia.', COR],
        ['VOCÊ', '(Ele ia dizer isso? Parece que acabou de ter a ideia.)'],
      ] },
    { id: 'fita', curto: 'a fita sem rótulo', pos: new THREE.Vector3(-5.5, 1, .5), dica: 'Uma mesinha com uma fita de vídeo, do lado esquerdo.',
      html: s => nota('FICHA · MÍDIA', 'Fita sem rótulo', ['Uma fita de vídeo. O adesivo foi raspado com a unha, mas sobrou o começo e o fim: XIM… …CIMII.', 'Embaixo, riscado fundo: 1367.', 'A fita está morna, como se tivesse acabado de rodar.'].concat(s ? ['Dentro da caixa, um recibo de devolução assinado por ninguém: “Visto: 0 vezes. Gravado: sempre.”'] : []), 'quem raspou deixou o começo e o fim. por quê?'),
      bicho: [
        ['BICHO QUE SABE', 'A fita! Eu sei qual é. A que não está em nenhuma gaveta. Eu conheço TODAS as fitas.', COR],
        ['BICHO QUE SABE', 'Teoria: a palavra é o título. O título do Registro que falta. O título disso tudo que a gente está vivendo.', COR],
        ['BICHO QUE SABE', 'Se for isso, estamos dentro de uma fita. Eu já sabia. Eu não sabia, mas já sabia.', COR],
      ] },
    { id: 'diar', curto: 'a página de 1491', pos: new THREE.Vector3(6.6, 1.15, -6.5), dica: 'Um atril com um livro aberto, no lado direito do fundo.',
      html: s => nota('DIÁRIO DE BORDO · 1491 · PÁGINA SOLTA', 'Terra, ou o que parecia', ['“Avistada a terra ao amanhecer. Cheiro de pão. O grumete diz que a terra tem nome e que o nome é uma ave. Não sei escrever o que ele disse. Escrevo o que ouvi.”', 'Nas margens, em tinta marrom, de várias mãos, a mesma palavra: ximilixirulicimii. Uma vez por dia, e nunca igual.'].concat(s ? ['Último dia, riscado: “não era nome de terra. Era aviso.”'] : []), 'a gente aprendeu a não perguntar'),
      bicho: [
        ['BICHO QUE SABE', 'Mil quatrocentos e noventa e um! Eu estava lá. Não pessoalmente. Pelos autos. Eu sempre estou lá pelos autos.', COR],
        ['BICHO QUE SABE', 'Teoria: é mais velha que o Clubex e que o Passarex. Nome de um lugar que ainda não existia.', COR],
        ['BICHO QUE SABE', 'Ou um aviso. Marinheiro adora um aviso.', COR],
      ] },
    { id: 'rec', curto: 'o recibo da padaria', pos: new THREE.Vector3(4.6, 1.1, -12.8), dica: 'Uma mesinha com um espeto de recibos, no fundo, perto da mesa grande.',
      html: s => nota('FICHA · COMÉRCIO', 'Padaria da Padeira', ['Assinado: Manuel da Padeira. Ninguém sabe se é o nome da pessoa ou o da padaria.', '1 pão de forma · 1 pão de queijo · 1 fatia de bolo de fubá', 'Cliente: XIMILIXIRULICIMII.', 'Pago em: um assobio. Troco: um assobio.'].concat(s ? ['No verso, a letra miúda do Manuel: “cliente antigo. Não fala. Paga certinho. Deixa migalha pra quem vem depois.”'] : []), 'volta amanhã, diz que sempre volta'),
      bicho: [
        ['BICHO QUE SABE', 'Recibo de padaria! Esse é mais difícil de explicar. Mas eu explico.', COR],
        ['BICHO QUE SABE', 'Teoria: é um nome. Um freguês. Alguém que paga em assobio e some. O Manuel da Padeira sabe. Eu perguntaria a ele.', COR],
        ['VOCÊ', '(Ele não perguntou. Ele nunca pergunta nada a ninguém. Ele sabe.)'],
      ] },
  ];
  const clueObj = {};
  function pista(c) {
    return async () => {
      if (C.busy || S.dlg || F.fim) return;
      if (!F.rota) { E.say('(Primeiro o Bicho. Ele não para de andar e não tira os olhos de mim.)', 3.5); return; }
      C.busy = true;
      try {
        const nova = !F.pistas[c.id]; F.pistas[c.id] = 1;
        await lerNota(c.html(F.rota === 'sozinho'));
        if (nova) {
          marco(); E.sfx.pick();
          E.toast('Pista achada<small>' + NP() + '/5 · [H] dica</small>');
          if (F.rota === 'confiou') await E.conversa(c.bicho);
        }
      } finally { C.busy = false; }
    };
  }
  // 1: assobio num papel de estante
  { const m = papel(.5, .62, -7.84, 1.75, -1.8, Math.PI / 2, 0, (g, w, h) => { g.fillStyle = '#e8dca0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a5a38'; for (let y = 8; y < 24; y += 3) { g.beginPath(); g.moveTo(2, y); g.lineTo(30, y); g.stroke(); } g.fillStyle = '#2a2014'; for (let i = 0; i < 9; i++) g.fillRect(3 + i * 3, 9 + ((i * 7) % 11), 2, 2); });
    clueObj.ass = m; }
  // 2: banquinho com a ficha
  { const b = box(.5, .42, .5, woodL, 6.4, .21, 4.6, { occ: false }); E.solid(6.15, 6.65, 4.35, 4.85);
    const m = papel(.46, .32, 6.4, .435, 4.6, .3, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#f2e48a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c03a3a'; g.font = 'bold 6px monospace'; g.fillText('XIMILI', 2, 10); g.fillText('XIRULI', 3, 16); g.fillText('CIMII', 5, 22); g.fillStyle = '#3a6ac8'; g.fillRect(20, 4, 8, 1); g.fillRect(22, 2, 1, 6); });
    clueObj.inf = m; }
  // 3: mesinha com a fita
  { mesinha(-5.5, .5, .9, .6); lampada(-5.8, .875, .4);
    const m = box(.4, .05, .22, lam({ color: 0x15151a }), -5.4, .9, .5, { occ: false });
    const r = papel(.2, .1, -5.4, .93, .5, 0, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#d8d0b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8470'; for (let i = 0; i < 10; i++) g.fillRect(i * 3, 3 + (i * 5) % 8, 3, 2); g.fillStyle = '#6a1a14'; g.font = 'bold 5px monospace'; g.fillText('XIM', 2, 8); g.fillText('MII', 20, 8); });
    clueObj.fita = E.hitbox(.5, .3, .35, -5.4, 1, .5); void m; void r; }
  // 4: atril com a página de 1491
  { box(.4, 1, .4, woodM, 6.6, .5, -6.5, { occ: false }); E.solid(6.35, 6.85, -6.75, -6.25);
    const tp = box(.85, .05, .6, woodL, 6.6, 1.05, -6.5, { occ: false }); tp.rotation.x = -.35;
    const m = papel(.7, .5, 6.6, 1.1, -6.52, 0, -Math.PI / 2 + .35, (g, w, h) => { g.fillStyle = '#d6c79a'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a3418'; for (let y = 4; y < 20; y += 3) g.fillRect(3, y, 16 + (y * 5) % 9, 1); g.font = '4px monospace'; g.fillStyle = '#6a2a10'; g.fillText('ximili', 22, 6); g.fillText('xirulicimii', 18, 17); });
    clueObj.diar = m; }
  // 5: espeto de recibos
  { mesinha(4.6, -12.8, .8, .5); lampada(4.9, .875, -12.9);
    box(.02, .3, .02, lam({ color: 0xaaaaaa }), 4.4, 1.02, -12.8, { occ: false });
    const m = papel(.3, .22, 4.4, 1.14, -12.8, .4, -.5, (g, w, h) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4a4a'; for (let y = 3; y < 20; y += 3) g.fillRect(3, y, 10 + (y * 3) % 12, 1); g.fillStyle = '#a03030'; g.fillRect(3, 21, 20, 2); });
    clueObj.rec = E.hitbox(.6, .5, .6, 4.5, 1.05, -12.8); void m; }
  for (const c of CLUES) {
    const o = clueObj[c.id];
    E.interact(o, { label: () => F.fim ? '' : F.pistas[c.id] ? '[E] Reler: ' + c.curto : '[E] Examinar', act: pista(c) });
  }
  // um alvo maior para os papéis pequenos
  CLUES.forEach(c => { const p = c.pos; if (c.id !== 'fita' && c.id !== 'rec') E.interact(E.hitbox(.7, .8, .7, p.x, p.y, p.z), { label: () => F.fim ? '' : F.pistas[c.id] ? '[E] Reler: ' + c.curto : '[E] Examinar', act: pista(c) }); });

  /* ---------- a mesa de montagem ---------- */
  const mad = lam({ color: 0x7a5a3a });
  box(2.6, .08, 1.1, mad, 0, .85, -13.2, { occ: false }); for (const x of [-1.2, 1.2]) box(.12, .85, .9, mad, x, .42, -13.2, { occ: false });
  E.solid(-1.35, 1.35, -13.8, -12.6);
  for (const x of [-.7, .7]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(.5, .35), lam({ color: 0xd8cfa0 })); s.rotation.x = -Math.PI / 2; s.position.set(x, .895, -13.2); E.add(s); }
  lampada(1.1, .89, -13.4);
  const TEORIAS = {
    assobio: { nome: 'É o assobio, escrito', pares: 'ass+fita ass+inf',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É o assobio, escrito', ['Duas fichas lado a lado, e uma leitura: a palavra é o assobio do Passarex, escrito do jeito que dava.', 'Quem sabe ouvir entende. Quem lê só gagueja.'], 'serve. não prova'),
      bicho: [
        ['BICHO QUE SABE', 'Assobio escrito! Era a minha primeira teoria. A primeira e a quarta.', COR],
        ['BICHO QUE SABE', 'Só que eu ia escrever com mais sílabas.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é o assobio dele, escrito do jeito que dava. A gente é que não sabe ouvir.']] },
    nome: { nome: 'É um nome', pares: 'ass+rec inf+rec',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É um nome', ['Duas fichas lado a lado, e uma leitura: é o nome de alguém. Um freguês que chega, paga em assobio e some.', 'Cada papel guarda só um pedaço dele.'], 'ou dela. ou de uma coisa'),
      bicho: [
        ['BICHO QUE SABE', 'Um nome! Era a minha segunda. Quer dizer, a primeira, só que de outro jeito.', COR],
        ['BICHO QUE SABE', 'Um nome de quem paga em assobio. Eu conheço todo mundo. Menos esse. Eu conheço esse. Menos.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é um nome. De alguém que chega, paga em assobio e some.']] },
    crianca: { nome: 'É palavra de criança', pares: 'fita+inf diar+inf',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É palavra de criança', ['Duas fichas lado a lado, e uma leitura: foi inventada pra dizer uma sensação sem palavra, e todo mundo esqueceu qual.', 'O significado era a própria sensação.'], 'por isso ninguém acha a definição'),
      bicho: [
        ['BICHO QUE SABE', 'Palavra de criança! Brilhante. Eu ia sugerir. Era a terceira. Ou a nona.', COR],
        ['BICHO QUE SABE', 'A sensação de quando a luz apaga. Eu sei qual é. Eu estou sentindo agora.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é palavra de criança. Foi feita pra um sentimento, e o sentimento era o significado.']] },
    registro: { nome: 'É o título da fita', pares: 'fita+rec diar+fita',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É o título da fita', ['Duas fichas lado a lado, e uma leitura: é o nome do Registro que falta. Tudo isto é a fita, e a palavra é a etiqueta raspada.', 'Resta saber quem raspou o resto.'], 'toda fita tem um fim e um começo'),
      bicho: [
        ['BICHO QUE SABE', 'O título da fita! Eu sabia que a gente estava dentro de uma. Eu sabia desde... agora.', COR],
        ['BICHO QUE SABE', 'Se a palavra é a etiqueta, quem raspou o resto? Eu ia perguntar. Não ia.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é o título da fita que falta. A etiqueta raspada. A gente está dentro dela.']] },
    antiga: { nome: 'É mais velha que tudo', pares: 'ass+diar diar+rec',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É mais velha que tudo', ['Duas fichas lado a lado, e uma leitura: a palavra já era dita em 1491, bem antes do Clubex.', 'Nome de terra, ou aviso, ou outra coisa que sempre esteve do outro lado do assobio.'], 'quem chegou primeiro, a palavra ou a ave?'),
      bicho: [
        ['BICHO QUE SABE', 'Mais velha que o Clubex! Claro. Eu sou mais velho que o Clubex. Quer dizer, cheguei depois. Mas sou velho.', COR],
        ['BICHO QUE SABE', 'Se existia em 1491 e eu não sabia... o que mais eu não sei?', COR],
      ],
      fala: [['VOCÊ', 'Acho que é mais velha que tudo isto. Já era dita em 1491. Talvez aviso, talvez nome de terra.']] },
  };
  const TEORIA_DE = {};
  for (const [id, t] of Object.entries(TEORIAS)) for (const par of t.pares.split(' ')) TEORIA_DE[par] = id;
  async function mesa() {
    if (C.busy || S.dlg || F.fim) return;
    const tem = CLUES.filter(c => F.pistas[c.id]);
    if (tem.length < 2) { E.say('(Duas marcas de ficha na mesa. Falta eu ter o que pôr nelas.)', 3.5); return; }
    C.busy = true;
    try {
      const a = await E.choice('Primeira ficha na mesa?', tem.map(c => c.curto), 0, 40);
      const resto = tem.filter((c, i) => i !== a);
      const b = await E.choice('Junto com qual?', resto.map(c => c.curto), 0, 40);
      const par = [tem[a].id, resto[b].id].sort().join('+'), tid = TEORIA_DE[par], T = TEORIAS[tid];
      await lerNota(T.html());
      const nova = !F.teorias.includes(tid); if (nova) F.teorias.push(tid);
      const primeira = !F.teoria; F.teoria = tid;
      marco(); E.sfx.pick();
      if (primeira) E.toast('Teoria montada<small>diga ao Bicho · [H] dica</small>');
      if (F.rota === 'confiou' && nova) await E.conversa(T.bicho);
      else await E.conversa([['VOCÊ', '(É uma leitura. Não é a leitura. Sempre tem outra gaveta.)']]);
    } finally { C.busy = false; }
  }
  E.interact(E.hitbox(2.7, 1, 1.3, 0, .9, -13.2), { label: () => F.fim ? '' : '[E] Mesa de montagem', act: mesa });

  /* ---------- o Bicho ---------- */
  const bicho = E.add(E.club('bicho', 1.8)); bicho.position.set(-3, 0, -2.4);
  const bc = E.circle(-3, -2.4, .45), bhit = E.hitbox(1.1, 1.9, 1.1, 0, .95, 0);
  const PATH = [[-3.2, -2.4], [3.2, -3.6]];
  const B = { i: 1, esp: 1.5, v: 0 };
  const FALAS_AVULSAS = [
    [['BICHO QUE SABE', 'Teoria nova: é um espirro. Não. Teoria velha com nome novo: é um espirro.', COR]],
    [['BICHO QUE SABE', 'Eu não estou andando de um lado pro outro. Eu estou percorrendo o acervo.', COR]],
    [['BICHO QUE SABE', 'Eu ia dizer isso agora. Estava na ponta da língua. Agora está na ponta de outra coisa.', COR]],
    [['BICHO QUE SABE', 'Você sabe? Não. Ninguém sabe. EU sei. Eu ia saber.', COR]],
    [['BICHO QUE SABE', 'Silêncio. Ouviu? É o arquivo pensando. Ele também não sabe.', COR]],
  ];
  E.interact(bhit, { label: () => (C.busy || S.dlg || F.fim) ? '' : '[E] Falar com o Bicho que Sabe', act: () => falar() });
  const pendente = () => F.rota && !C.final && ((F.rota === 'sozinho' && NP() >= 2 && !F.contou) || (NP() >= 3 && !F.duvida));

  async function intro() {
    if (C.busy || F.intro) return; C.busy = true; C.parou = true;
    try {
      await E.conversa([
        ['BICHO QUE SABE', 'Parado. Não. Pode vir. Eu sei quem você é. Sei sim. Sei muito.', COR],
        ['VOCÊ', 'Eu só desci a escada.'],
        ['BICHO QUE SABE', 'Eu sei que você desceu a escada. Eu sabia que ia descer. Sabia antes de você.', COR],
        ['BICHO QUE SABE', 'Mas olha isto aqui.', COR],
        ['VOCÊ', '(Ele me estende uma ficha de arquivo. Na linha, a tinta ainda parece molhada: XIMILIXIRULICIMII.)'],
      ]);
      E.diario && E.diario.ver('ximi', true);
      await E.conversa([
        ['BICHO QUE SABE', 'Ontem esta ficha estava em branco. Hoje, isso. Ninguém escreveu. Eu estava aqui. Eu sempre estou aqui.', COR, { anim: 'treme' }],
        ['VOCÊ', 'Como se lê?'],
        ['BICHO QUE SABE', 'Xi-mi-li-xi-ru-li-ci-mi-i. Nove sílabas. Ler eu sei. O difícil é o resto.', COR],
        ['VOCÊ', 'E o que significa?'],
        ['BICHO QUE SABE', 'Significa... significa. É claro que eu sei o que significa. Eu ia dizer.', COR],
        ['BICHO QUE SABE', 'Você sabe? Não. Ninguém sabe. EU sei. Eu ia saber.', COR, { anim: 'susto', ico: '!' }],
        ['BICHO QUE SABE', 'Eu tenho umas teorias. Ótimas. Várias. Ou você prefere procurar por conta própria, tipo detetive? Eu não me ofendo. Eu me ofendo um pouco.', COR],
      ]);
      const i = await E.choice('O que fazer com as teorias do Bicho?', ['Ouvir as teorias dele', 'Investigar sozinho'], 1, 40);
      if (i === 0) {
        F.rota = 'confiou';
        await E.conversa([
          ['VOCÊ', 'Pode contar as suas teorias.'],
          ['BICHO QUE SABE', 'Obrigado. Finalmente alguém que confia em quem sabe.', COR],
          ['BICHO QUE SABE', 'Primeira: é um assobio. Segunda: é um nome. Terceira: é pegadinha do Arquivo. Quarta, que é a primeira de outro jeito: é um assobio.', COR],
          ['VOCÊ', 'Isso são duas.'],
          ['BICHO QUE SABE', 'São quatro. Eu sou o Bicho que Sabe, eu sei contar.', COR],
          ['BICHO QUE SABE', 'Procure pelo arquivo. Cinco coisas pedem pra ser lidas. Eu digo o que significam. Eu grito de longe, se precisar.', COR],
        ]);
      } else {
        F.rota = 'sozinho';
        await E.conversa([
          ['VOCÊ', 'Prefiro olhar com os meus próprios olhos.'],
          ['BICHO QUE SABE', 'Claro. Claro! Perfeito. Eu ia sugerir isso.', COR],
          ['BICHO QUE SABE', 'Se achar alguma coisa, não precisa me contar. Pode me contar. Quer dizer, conta, mas só se quiser.', COR],
        ]);
      }
      F.intro = true; if (F.rota === 'confiou') E.decide('bicho_confiou', 2, 'bicho'); marco();
      E.toast('O Bicho que Não Sabe<small>' + 'ache as pistas do arquivo · [H] dica</small>');
    } finally { C.busy = false; C.parou = false; }
  }

  async function perguntaSozinho() {
    await E.conversa([
      ['BICHO QUE SABE', 'Ei. Psiu. Você está com cara de quem achou uma coisa. Eu conheço essa cara. É a que eu nunca fiz.', COR],
    ]);
    const i = await E.choice('Contar ao Bicho o que você achou?', ['Contar o que achou', 'Esconder o que achou'], 0, 30);
    if (i === 0) {
      F.contou = 'contou'; E.decide('bicho_sozinho', 1, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Achei umas fichas. Posso te mostrar.'],
        ['BICHO QUE SABE', 'Mostra! Não. Conta. Não. Mostra. ...Obrigado. Ninguém me conta nada. Eles perguntam.', COR],
        ['BICHO QUE SABE', 'A teoria que você montar, eu quero ouvir no fim. Se você quiser dizer.', COR],
      ]);
    } else {
      F.contou = 'escondeu'; E.decide('bicho_escondeu', -2, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Não achei nada.'],
        ['BICHO QUE SABE', 'Nada. Hum. Nada, é? ...Eu sei que é mentira. Eu sei de tudo. Não. Não sei. Eu prefiro achar que sei.', COR],
        ['BICHO QUE SABE', 'Tudo bem. Todo mundo tem uma gaveta que não abre.', COR],
      ]);
    }
    marco();
  }

  async function duvida() {
    await E.conversa([
      ['BICHO QUE SABE', 'Pode chegar mais perto. Eu não vou fugir. Parei de andar. Isso nunca acontece.', COR],
      ['BICHO QUE SABE', 'Sabe o que eu fiquei pensando? Olhei tudo. Cada ficha, cada gaveta. A palavra não está em nenhuma. Em nenhuma!', COR, { anim: 'treme' }],
      ['BICHO QUE SABE', 'Se tem uma coisa que eu não sei... o que garante que eu sabia as outras?', COR],
      ['BICHO QUE SABE', 'O nome do Passarex. O tamanho do mar. E se eu soube errado esse tempo todo?', COR],
      ['VOCÊ', '(Ele me olha como quem pede o gabarito.)'],
    ]);
    const i = await E.choice('O Bicho duvida de si mesmo.', ['Acolher: “Isso não apaga o que você sabe”', 'Provocar: “Talvez você nunca tenha sabido”'], 0, 30);
    if (i === 0) {
      F.duvida = 'acolheu'; E.decide('bicho_acolheu', 1, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Você sabe muita coisa. Uma pergunta sem resposta não apaga as outras respostas.'],
        ['BICHO QUE SABE', '...Isso é bonito. É falso, mas é bonito. Quer dizer, é verdade. Eu sabia que você ia dizer isso.', COR],
        ['BICHO QUE SABE', 'Obrigado. Não conta pra ninguém que eu agradeci.', COR],
      ]);
    } else {
      F.duvida = 'provocou'; E.decide('bicho_provocou', -1, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Talvez você nunca tenha sabido nada. Talvez só tenha andado bem rápido de um lado pro outro.'],
        ['BICHO QUE SABE', 'Ah. Ah, é? É?', COR, { anim: 'treme' }],
        ['BICHO QUE SABE', 'Isso é uma teoria. Péssima. Vou guardar na gaveta das péssimas, do lado da minha.', COR],
        ['BICHO QUE SABE', 'E se for verdade? ...Não. Não. Mas e se for?', COR],
      ]);
    }
    marco();
  }

  async function fecho() {
    const ok = await E.choice('Falar com ele sobre a palavra agora?', ['Sim, conversar de verdade', 'Ainda não'], 1, 25);
    if (ok !== 0) return;
    await E.conversa([
      ['BICHO QUE SABE', 'Então. Chegou a hora. A hora em que eu digo o que significa.', COR],
      ['BICHO QUE SABE', 'XIMILIXIRULICIMII. Significa... significa...', COR, { anim: 'treme' }],
    ]);
    C.climax = true; E.voice('n_bicho_clima', 'Todas as etiquetas começaram a dizer a mesma coisa.', 'nar');
    await esp(4.5);
    await E.conversa([
      ['BICHO QUE SABE', 'Não sei.', COR, { anim: 'susto' }],
    ]);
    await esp(1.8);
    await E.conversa([
      ['BICHO QUE SABE', 'Eu não sei! A sala inteira está dizendo e eu não sei!', COR, { anim: 'treme', ico: '!' }],
      ['BICHO QUE SABE', 'Fala alguma coisa. Qualquer coisa. Eu sei todas as respostas menos essa. Me dá uma que eu ainda não tenha.', COR],
    ]);
    // a batalha por turnos (estilo Undertale): quem decide o final é você
    const old = L.speed; L.speed = 0; C.batalha = true;
    const bat = L.bat = L.bat || criaBatalha(E, S, F, TEORIAS, { desenhaPassaro, assobio });
    E.tema && E.tema('ele-sabe', .32);   // v1.2.0: tema da batalha em loop
    const r = await bat.roda();
    E.temaFim && E.temaFim();
    L.speed = old; C.batalha = false;
    F.bat = { ent: bat.B.ent, golpes: bat.B.golpes, quedas: bat.B.quedas, turnos: bat.B.turno };
    F.fim = r; C.climax = false; C.final = true; S.clues.diario = true;
    if (r === 'perdao') {
      E.decide('bicho_perdao', 2, 'bicho'); E.conquista && E.conquista('quenada'); C.porta = 0.001;
    } else {
      E.decide('bicho_batalha', -3, 'bicho'); bicho.visible = false; E.noiseHit(1.2, .25, 500);
    }
    marco(); E.save();
    if (r === 'perdao') {
      await E.conversa([['BICHO QUE SABE', 'QUE NADA!', COR, { anim: 'pulo', ico: '!' }]]);
      E.noiseHit(1.2, .2, 600);
      await esp(3.2);
      if (F.rota === 'confiou') await E.conversa([
        ['BICHO QUE SABE', 'Obrigado por ter acreditado em mim. Até quando eu me repeti. Principalmente quando eu me repeti.', COR],
      ]);
      else if (F.contou === 'escondeu') await E.conversa([
        ['BICHO QUE SABE', 'Você guardou o que achou. Tudo bem. Eu ia fazer igual. Eu faço igual com tudo.', COR],
      ]);
      else await E.conversa([
        ['BICHO QUE SABE', 'Você foi lá sozinho e voltou contando. Isso eu nunca soube fazer.', COR],
      ]);
      await E.conversa([['BICHO QUE SABE', 'Ninguém precisa saber tudo. Vou mandar bordar isso. Numa ficha. Em letra miúda.', COR]]);
      await E.conversa([
        ['BICHO QUE SABE', 'A porta azul abriu. Nunca vi aberta. Pode ir. Eu fico, andando. Dessa vez só por andar.', COR],
        ['VOCÊ', '(Olho a ficha na mão dele. Está em branco. Ou nunca esteve escrita. Ou eu é que não sei ler.)'],
      ]);
      E.voice('n_bicho_fim', 'A palavra continuou sendo uma palavra. O arquivo, pela primeira vez, ficou em silêncio.', 'nar');
      await esp(5);
      E.glitchText('QUE NADA!', .7);
      await esp(1.2);
    } else {
      E.say('As estantes pararam de tremer. Ficou tudo no lugar. Menos o Bicho.', 4.5, 'nar');
      await esp(4.8);
      E.glitchText('SILÊNCIO', .9);
      await esp(1.4);
      E.say('(A ficha dele ficou em branco. A minha também.)', 4);
      await esp(4.2);
    }
    (S.flags.portas = S.flags.portas || {}).bicho = 1;
    E.diario && E.diario.ver('bicho');
    S.clues.diario = true;   // v1.1: sem passar pelo navio, a página solta chega por aqui (mantém o final C possível)
    E.save(); E.goTo('salabranca');
  }

  async function falar() {
    if (C.busy || S.dlg || F.fim) return;
    if (!F.intro) { intro(); return; }
    C.busy = true; C.parou = true;
    try {
      if (F.rota === 'sozinho' && NP() >= 2 && !F.contou) await perguntaSozinho();
      else if (NP() >= 3 && !F.duvida) await duvida();
      else if (F.teoria) await fecho();
      else if (NP() === 0) {
        if (F.rota === 'confiou') await E.conversa([['BICHO QUE SABE', 'Começa pelo assobio da escada. Eu falei. Falei? Falei agora.', COR]]);
        else await E.conversa([['BICHO QUE SABE', 'Pode procurar. Eu fico aqui, sabendo. E andando.', COR]]);
      } else await E.conversa(FALAS_AVULSAS[C.falaI++ % FALAS_AVULSAS.length]);
    } finally { C.busy = false; C.parou = false; C.avisou = 0; }
  }

  // sair antes de terminar
  E.interact(E.hitbox(1.6, 2.4, .6, 0, 1.2, ZN - .5), {
    label: () => F.fim || C.busy ? '' : '[E] A escada (sumiu)',
    act: async () => {
      if (C.busy || S.dlg || F.fim) return; C.busy = true;
      try { E.say('(A escada sumiu. Só dá pra ir adiante.)', 3); } finally { C.busy = false; }
    },
  });

  /* ---------- o Passarex, uma vez, no alto da escada ---------- */
  const px = E.add(E.sticker(1.75, { sil: true, eyes: true, s: .14 })); px.position.set(-6.2, 4.9, -13.2); px.visible = false;
  const assobio = () => NOTAS.forEach((f, i) => E.tone(f, i === 8 ? .7 : .2, .05, 'sine', null, i * .27, 0, f * (i === 8 ? 1.06 : 1.02)));

  /* ---------- moedas, objetivo, dica ---------- */
  E.moedas([[-6, null, 6.5], [6.4, null, -2.2], [-2, null, -9.8], [2.8, null, -15]]);
  L.objetivo = () => {
    if (F.fim) return 'Siga a luz da porta azul';
    if (!F.intro) return 'Fale com o Bicho que Sabe';
    if (pendente()) return 'O Bicho parou de andar: fale com ele';
    if (F.teoria) return 'Diga a sua teoria ao Bicho, ou ache mais pistas';
    if (NP() >= 2) return 'Ache pistas e junte duas na mesa de montagem';
    return 'Ache e examine as pistas do arquivo';
  };
  L.objetivoProg = () => (F.intro && !F.fim) ? [NP(), 5] : null;
  const alvoBicho = () => new THREE.Vector3(bicho.position.x, 1.2, bicho.position.z);
  L.hint = () => {
    const falta = CLUES.filter(c => !F.pistas[c.id]);
    if (F.fim) return { text: 'A porta azul abriu, lá no alto.', target: new THREE.Vector3(0, 7, -16) };
    if (!F.intro) return { text: 'O Bicho anda de um lado pro outro, falando sozinho. Fale com ele.', target: alvoBicho() };
    if (pendente()) return { text: 'O Bicho parou de andar. Ele quer falar com você.', target: alvoBicho() };
    if (F.teoria) return { text: 'Você tem uma teoria. Diga a ele. Ou ache as pistas que faltam.', target: alvoBicho() };
    if (NP() >= 2 && (!falta.length || F.pistas.ass)) return { text: 'Duas pistas já dão uma teoria. A mesa de montagem fica no fundo.', target: new THREE.Vector3(0, 1, -13.2) };
    const p = E.player.pos, c = falta.sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0];
    return { text: F.rota === 'confiou' ? 'O Bicho jura que tem mais coisa pra ler. ' + c.dica : c.dica, target: c.pos.clone() };
  };

  /* ---------- som ---------- */
  let hum = null, hum2 = null;
  L.ambience = bus => {
    const ac = E.ac();
    E.loopNoise('highpass', 5200, 0, .005, bus); E.loopNoise('lowpass', 160, 0, .02, bus);
    hum = ac.createOscillator(); hum.type = 'sine'; hum.frequency.value = 58; hum.connect(E.gain(.014, bus)); hum.start();
    hum2 = ac.createOscillator(); hum2.type = 'triangle'; hum2.frequency.value = 87.5; hum2.connect(E.gain(.005, bus)); hum2.start();
  };
  L.enter = () => {
    E.later(1, () => E.voice('n_bicho_entrada', 'O arquivo não tem janelas. Tem escadas, e nenhuma delas chega.', 'nar'));
    E.later(6, () => E.toast('O arquivo do Bicho que Sabe<small>fale com o Bicho · [H] dica</small>'));
  };
  L.exit = () => { E.temaFim && E.temaFim(false); try { L.bat && L.bat.cancela(); } catch (e) {} try { hum && hum.stop(); hum2 && hum2.stop(); } catch (e) {} };

  /* ---------- laço ---------- */
  const tmp = new THREE.Vector3(), MUT = [
    '(O Bicho passa de novo. Para. Volta. Faz de conta que não viu você olhando.)', '(Ele conta alguma coisa nos dedos e perde a conta.)',
    '(Uma ficha cai de uma gaveta lá em cima e demora muito pra chegar no chão.)', '(O relógio da parede anda para trás. Ninguém reparou. Ou ninguém comentou.)'];
  // retoma de onde parou: o cenário já nasce no estado salvo
  C.u = F.fim ? 0 : Math.min(.8, .09 * NP() + (F.teoria ? .1 : 0) + (F.duvida ? .08 : 0));
  L.update = dt => {
    const t = L.t, p = E.player.pos;
    if (L.bat && L.bat.ativo()) L.bat.tick(dt);
    // inquietação: a falta de uma resposta entorta a sala
    const alvo = C.climax ? 1 : C.final ? (F.fim === 'batalha' ? .6 : 0) : Math.min(.8, .09 * NP() + (F.teoria ? .1 : 0) + (F.duvida ? .08 : 0));
    C.u += (alvo - C.u) * Math.min(1, dt * (C.climax ? .5 : .35));
    const u = C.u;
    for (const s of shelves) { s.t.rotation.x = s.amp * u + Math.sin(t * .35 + s.ph) * .007 * u; s.t.rotation.z = s.tw * u; }
    labels.forEach(l => { const quer = (C.final && (l === guardadas[0] || (F.fim === 'mentira' && guardadas.includes(l)))) || u > l.th; if (quer !== l.on) pintaLab(l, quer); });
    const cw = u > .5 ? cardWord : cardBlank; if (cardMat.map !== cw) { cardMat.map = cw; cardMat.needsUpdate = true; }
    for (let i = 0; i < NC; i++) { const c = cd[i], a = t * c.sp + c.ph, k = .3 + u * 1.2; o3.position.set(c.x + Math.cos(a) * c.r * k, c.y + Math.sin(a * 1.3) * .6 * k, c.z + Math.sin(a) * c.r * k); o3.rotation.set(Math.sin(a) * .8, a, Math.cos(a) * .6); o3.updateMatrix(); cards.setMatrixAt(i, o3.matrix); }
    cards.instanceMatrix.needsUpdate = true;
    hMin.rotation.z += dt * (.6 + u * 3); hHor.rotation.z += dt * (.05 + u * .25);
    lampC.intensity = 3 + Math.sin(t * 1.3) * .15 - u * .6 * (.5 + .5 * Math.sin(t * .8));
    lampE.intensity = 2.2 + Math.sin(t * 1.1 + 1) * .12; lampD.intensity = 3 + Math.sin(t * 1.5 + 2) * .12;
    E.scene.fog.density = .02 + u * .012;
    L.glitch = Math.max(0, u - .5) * .1;
    if (hum) { hum.frequency.value = 58 - u * 8 + Math.sin(t * .6) * u * 2; hum2.detune.value = u * 40; }
    C.tick -= dt; if (C.tick <= 0) { C.tick = C.climax ? .6 : 1; E.noiseHit(.02, .12, 3200, null, 'highpass'); }
    C.rustle -= dt; if (C.rustle <= 0) { C.rustle = 6 + rnd() * 8; E.noiseHit(.5, .05 + u * .05, 2400, null, 'bandpass'); }
    // a porta azul abre e a ponte se completa
    if (C.final && C.porta > 0) {
      C.porta = Math.min(1, C.porta + dt * .25); C.ponteT += dt;
      hinge.rotation.y = -C.porta * 1.9; brilho.visible = true; lampB.intensity = .6 + C.porta * 3.4;
      ponte.forEach((s, i) => { const k = Math.max(0, Math.min(1, (C.ponteT - 1 - i * .4) / .5)); s.visible = k > 0; s.scale.setScalar(Math.max(.01, k)); });
    }
    // o Bicho
    const bx = bicho.position.x, bz = bicho.position.z;
    const dlg = S.dlg || C.busy;
    if (C.parou || dlg || pendente()) {
      if (pendente() && !C.busy && !F.fim) { if (!C.avisou) { C.avisou = 1; E.toast('O Bicho parou de andar<small>ele quer falar com você</small>'); } }
      const [tx, tz] = C.climax || C.final ? [0, -5.2] : [bx, bz], d = Math.hypot(tx - bx, tz - bz);
      if (d > .05 && !dlg) { const k = Math.min(1, 2.2 * dt / d); bicho.position.x += (tx - bx) * k; bicho.position.z += (tz - bz) * k; }
    } else {
      if (B.esp > 0) { B.esp -= dt; B.v = 0; if (B.esp <= 0 && rnd() < .3) B.i = 1 - B.i; }
      else {
        const [tx, tz] = PATH[B.i], d = Math.hypot(tx - bx, tz - bz), v = 1 + u * .9;
        if (d < .15) { B.i = 1 - B.i; B.esp = .6 + rnd() * 1.4; }
        else { bicho.position.x += (tx - bx) / d * v * dt; bicho.position.z += (tz - bz) / d * v * dt; B.v = v; if (rnd() < dt * .08) B.esp = .8 + rnd(); }
      }
    }
    bicho.position.y = Math.abs(Math.sin(t * 7)) * .03 * (B.v ? 1 : 0);
    bc.x = bicho.position.x; bc.z = bicho.position.z; bhit.position.set(bicho.position.x, .95, bicho.position.z);
    if (!F.intro && !C.busy && !S.dlg && p.z < 3.2) intro();
    // resmungos de fundo
    C.mut -= dt; if (C.mut <= 0) { C.mut = 24 + rnd() * 14; if (F.intro && !C.busy && !S.dlg && !F.fim) E.say(MUT[(rnd() * MUT.length) | 0], 4); }
    // o Passarex, uma vez
    if (F.rota && NP() >= 2 && !F.passarex && !C.pxVis) { C.pxVis = true; px.visible = true; }
    if (C.pxVis && px.visible) {
      if (E.looking(tmp.set(px.position.x, px.position.y + 1.2, px.position.z), .97)) C.pxLook += dt; else C.pxLook = Math.max(0, C.pxLook - dt * .5);
      if (C.pxLook > .6) { px.visible = false; F.passarex = 1; assobio(); E.say('(Nove sons. Nove sílabas. Contei duas vezes. Ele já não estava lá.)', 5); E.salvaFlags(); }
    }
  };
  L.debug = { F, C, CLUES, TEORIAS, falar, mesa, intro, fecho, get bat() { return L.bat; } };
}
