// A LUTA · Passarex em 2D, no estilo dos chefões de desenho antigo.
// Você: anda, pula duas vezes, dá dash, atira goiaba (doce: rápida; azeda: tiro triplo forte e curto),
// faz PARRY nas penas ROSAS (pule de novo encostado nelas), enche as cartas de especial e solta o EX (1 carta)
// ou a SUPER GOIABADA (5 cartas). Goiabas douradas caem de vez em quando e devolvem vida.
// Ele: 3 fases, com chuva de penas, rajadas, bicadas, leque, ondas de fiu fiu, mergulho, passarinhos,
// o giro (se envolve nas asas e vira um redemoinho) e penas teleguiadas. No fim, a nota da luta.
// v1.6.0: a arena ocupa a tela inteira (W e H seguem o aparelho; ver medidas()), as marionetes ficam em chefes-arte.js e chegaram o assobio
// com trajetórias, as ilusões, a maré que muda, as jangadas e a caravela que atira.
import { criaRata } from './chefe-rata.js';
import { criaHeroi, criaPassarex, criaColombo, suave } from './chefes-arte.js';
export function lutar(E, opts = {}) {
  return new Promise(resolve => {
    let morto = false, acabou = false;   // Alma de Ferro: caiu, acabou a campanha
    E.perigo('luta');
    const S = E.state;
    const COL = opts.chefe === 'colombo';   // o final secreto: a mesma luta, mas contra o Colombo, na ilha dos Passarex em 1491
    const RATA = opts.chefe === 'rata';   // a RataBrumga, dentro da árvore (o resto dela está em chefe-rata.js)
    S.painting = true; S.noteOpen = true;
    E.soltarTeclas && E.soltarTeclas();   // o W/Shift que você segurava antes da luta não fica 'preso'
    // música da luta ("Derrote o Pássaro", em 8 bits); na saída volta a trilha da cidade
    const musAntes = E.MUS && E.MUS.name;
    if (RATA && E.tema) E.tema('uma-rata-destemida', .38);   // v1.2.0: tema próprio da RataBrumga
    else E.loadSfx && E.loadSfx(['chefao']).then(() => { if (!acabou) E.setMusic('chefao', .4); });
    document.exitPointerLock && document.exitPointerLock();
    const K_ = 2, touch = E.isTouch, dedo = () => touch && !document.body.classList.contains('padLigado');   // dedo: os botões da tela estão valendo
    let W = 480, H = 270, GY = 232, SAFE = { l: 0, r: 0, t: 0 };
    const ov = document.createElement('div'); ov.id = 'chefao';
    ov.innerHTML = `<style>
      #chefao{position:fixed;inset:0;z-index:50;background:#000;overflow:hidden;font-family:'VT323',monospace;color:#ffe9a8;user-select:none;-webkit-user-select:none;touch-action:none}
      body.classico #chefao{left:calc(50vw - min(50vw,66.67vh));right:auto;top:calc(50vh - min(50vh,37.5vw));bottom:auto;width:min(100vw,133.34vh);height:min(100vh,75vw)}
      #chefao canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
      #chefao .seg{position:absolute;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) 0 env(safe-area-inset-left)}
      #chefao .stick{position:fixed;bottom:calc(14px + env(safe-area-inset-bottom));width:128px;height:128px;border-radius:50%;border:2px solid rgba(255,233,168,.45);background:rgba(20,16,30,.3);touch-action:none}
      #chefao .stick .kn{position:absolute;left:39px;top:39px;width:50px;height:50px;border-radius:50%;background:rgba(255,233,168,.5);pointer-events:none}
      #chefao .stick small{position:absolute;left:0;right:0;top:-20px;text-align:center;font-size:15px;color:#ffe9a8;opacity:.75;white-space:nowrap}
      #chefao .stick.anda{left:calc(16px + env(safe-area-inset-left))} #chefao .stick.mira{right:calc(16px + env(safe-area-inset-right));border-color:rgba(255,143,177,.7)} #chefao .stick.mira .kn{background:rgba(255,143,177,.6)}
      #chefao .bt{position:fixed;width:62px;height:62px;border-radius:50%;font:inherit;font-size:16px;border:2px solid rgba(255,233,168,.6);background:rgba(20,16,30,.5);color:#ffe9a8;touch-action:none;padding:0;right:calc(var(--r) + env(safe-area-inset-right));bottom:calc(var(--b) + env(safe-area-inset-bottom))}
      #chefao .bt.on{background:rgba(255,233,168,.45)} #chefao .bt.sp{border-color:#ff8fb1;color:#ff8fb1} #chefao .bt.big{width:76px;height:76px;font-size:18px}
      #chefao .bt.pz{width:44px;height:44px;bottom:auto;top:calc(8px + env(safe-area-inset-top));font-size:14px}
      #chefao.intro .stick,#chefao.intro .bt:not(.big):not(.pz){opacity:.22}
      body.padLigado #chefao .stick,body.padLigado #chefao .bt{display:none}
      #pause:not(.hidden){z-index:60!important} body:has(#chefao) #apBtn{display:none!important}
    </style>
    <canvas></canvas><div class="seg"></div>
    ${touch ? `<div class="stick anda"><small>ANDAR</small><div class="kn"></div></div>
      <div class="stick mira"><small>MIRAR E ATIRAR</small><div class="kn"></div></div>
      <button class="bt big" data-k="J" style="--r:156px;--b:18px">PULA</button>
      <button class="bt" data-k="D" style="--r:164px;--b:102px">DASH</button>
      <button class="bt sp" data-k="X" style="--r:88px;--b:166px">ESPEC.</button>
      <button class="bt" data-k="T" style="--r:14px;--b:166px;font-size:14px">TROCA</button>
      <button class="bt pz" data-p="1" style="--r:12px" aria-label="Pausar">❚❚</button>` : ''}`;
    document.body.appendChild(ov);
    const cv = ov.querySelector('canvas'), g = cv.getContext('2d'); g.imageSmoothingEnabled = false;
    const K = {};
    const map = { KeyA: 'L', ArrowLeft: 'L', KeyD: 'R', ArrowRight: 'R', KeyW: 'J', ArrowUp: 'J', Space: 'J', KeyJ: 'F', KeyZ: 'F', KeyK: 'D', ShiftLeft: 'D', ShiftRight: 'D', KeyQ: 'T', KeyX: 'T', KeyL: 'X', KeyE: 'X', KeyC: 'X' };
    const down = e => { if (S.paused) return; if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { e.preventDefault(); e.stopPropagation(); return pausa(); } const k = map[e.code]; if (k) { e.preventDefault(); e.stopPropagation(); if (!K[k]) press(k); K[k] = true; } };
    const up = e => { const k = map[e.code]; if (k) { e.preventDefault(); e.stopPropagation(); K[k] = false; } };
    const pausa = () => { if (E.pausar && !S.paused && !acabou) { for (const k in K) K[k] = false; E.pausar(); } };
    addEventListener('keydown', down, true); addEventListener('keyup', up, true);
    cv.addEventListener('pointerdown', e => { if (!touch) { if (e.button === 2) press('X'); else K.F = true; } });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    cv.addEventListener('wheel', e => { e.preventDefault(); press('T'); }, { passive: false });
    const pu = () => { if (!touch) K.F = false; };
    addEventListener('pointerup', pu);
    ov.querySelectorAll('.bt').forEach(b => {
      const k = b.dataset.k; if (b.dataset.p) { b.addEventListener('touchstart', e => { e.preventDefault(); pausa(); }, { passive: false }); return; }
      b.addEventListener('touchstart', e => { e.preventDefault(); if (!K[k]) press(k); K[k] = true; b.classList.add('on'); }, { passive: false });
      const off = e => { e.preventDefault(); K[k] = false; b.classList.remove('on'); };
      b.addEventListener('touchend', off, { passive: false }); b.addEventListener('touchcancel', off, { passive: false });
    });

    // joysticks do celular: o da esquerda anda, o da direita mira e atira pra onde você aponta
    const mira = { x: 1, y: 0, ativa: false };
    function joystick(el, onMove, onEnd) {
      if (!el) return;
      const kn = el.querySelector('.kn'); let id = null;
      const mv = t => {
        const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        let dx = (t.clientX - cx) / (r.width / 2), dy = (t.clientY - cy) / (r.height / 2); const l = Math.hypot(dx, dy); if (l > 1) { dx /= l; dy /= l; }
        kn.style.transform = `translate(${dx * 40}px, ${dy * 40}px)`; onMove(dx, dy);
      };
      el.addEventListener('touchstart', e => { e.preventDefault(); const t = e.changedTouches[0]; id = t.identifier; mv(t); }, { passive: false });
      el.addEventListener('touchmove', e => { e.preventDefault(); for (const t of e.changedTouches) if (t.identifier === id) mv(t); }, { passive: false });
      const fim = e => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; kn.style.transform = ''; onEnd(); } };
      el.addEventListener('touchend', fim); el.addEventListener('touchcancel', fim);
    }
    joystick(ov.querySelector('.stick.anda'), (dx) => { K.L = dx < -.3; K.R = dx > .3; }, () => { K.L = K.R = false; });
    joystick(ov.querySelector('.stick.mira'), (dx, dy) => {
      const l = Math.hypot(dx, dy); if (l < .25) { K.F = false; mira.ativa = false; return; }
      mira.x = dx / l; mira.y = dy / l; mira.ativa = true; K.F = true;
    }, () => { K.F = false; mira.ativa = false; });

    /* ---- marionetes e o que elas estão sentindo ---- */
    const heroi = criaHeroi(E), PXA = COL || RATA ? null : criaPassarex(), COLA = COL ? criaColombo() : null, corpo = { asaE: 0, asaD: 0, encolhe: 0, r: 0, cx: 0, cy: 0, fase: 0, x: null, anda: 0, braco: .35, cotov: .5, braco2: -.25, torso: 0, vento: 0, base: 0, chapeu: 0, dor: 0, vira: 1, dir: -1 };
    let plats = [], navio = null, ilus = null, dtD = 1 / 60;
    let barris = [], tries = 0, P, B, shots, foes, fx, items, state, stT, last = performance.now(), raf = 0, msg = '', msgT = 0, wob = 0, banner = '', bannerT = 0, flashT = 0, stats;

    const R = RATA ? criaRata({ E, g, P: () => P, B: () => B, add: f => foes.push(f), fx: f => fx.push(f), say: (t, d) => say(t, d), hurt: () => hurt(), tremer: v => { wob = v; }, fase: () => phase(), cura: v => { B.hp = Math.min(B.max * .33, B.hp + v); } }) : null;
    function reset() {
      const D = E.dif(), easy = E.difId() === 'pesadelo' ? 0 : Math.min(3, tries);
      P = { x: 70, y: GY, vx: 0, vy: 0, ground: true, face: 1, hp: E.difId() === 'pesadelo' ? 3 : (COL ? 7 : 6) + (easy > 0 ? 1 : 0) + (easy > 2 ? 1 : 0) + D.vida, inv: 0, dash: 0, dashCd: 0, fireT: 0, gun: 0, jumps: 0, cards: 0, jumpT: 0, super: 0 };
      medidas(true);
      B = { x: W - 100, y: GY, hp: (COL ? 230 : 280) * (1 - easy * .15), max: 0, cd: 2.6, atk: null, t: 0, flash: 0, ph: 1, lean: 0, neck: 0, spin: 0, puff: 0, dir: -1, atras: 0, last2: null };   // dir: pra onde ele olha (-1 = esquerda)
      if (RATA) { B.hp = 165 * (1 - easy * .15); R.reset(B); }
      B.hp *= D.chefe; B.max = B.hp;
      shots = []; foes = []; fx = []; items = [];
      barris = COL ? [{ x: W * .32, hp: 3, resp: 0 }, { x: W * .61, hp: 3, resp: 0 }] : [];   // Colombo: barris na areia (dá pra subir e se esconder)
      plats = COL ? [{ x0: W * .17, x: W * .17, w: 50, top: GY - 9, ph: 0, fora: 0 }, { x0: W * .47, x: W * .47, w: 50, top: GY - 9, ph: 2.6, fora: 0 }] : [];   // jangadas: na areia com a maré baixa, boiando quando ela sobe
      navio = COL ? { x: W * .78, alvo: W * .78, portas: 0, fogo: [], t: 0 } : null; ilus = null; Object.assign(corpo, { x: null, dor: 0, vira: 1 });
      Object.assign(B, { tonto: 0, mareT: 0, mare: 0, luneta: 0, nivel: 0, prox: 9, avisaMare: 0, folego: 1, mira2: 0 });
      stats = { t: 0, parry: 0, supers: 0, hits: 0 };
      leitura = { ar: 0, parado: 0 };   // o que ele 'aprende' de você: quanto tempo no ar e parado
      state = 'intro'; stT = 0; banner = ''; bannerT = 0;
    }
    const say = (t, d = 1) => { msg = t; msgT = d; E.falaSolta(t); };
    function press(k) {
      if (state !== 'luta') return;
      if (P.preso > 0) {   // preso na rede: só dá pra se debater (PULAR várias vezes)
        if (k === 'J') { P.preso -= .32; wob = .08; E.tone(300 + Math.random() * 200, .05, .03, 'square'); if (P.preso <= 0) { say('SOLTOU!', .7); P.inv = Math.max(P.inv, .5); } }
        return;
      }
      if (k === 'J') {
        P.jumpT = .2;
        if (!P.ground && tryParry()) return;
        if (P.jumps < 2) { if (P.jumps) heroi.pulo2(); poeira(P.x, P.y, P.jumps ? 2 : 4); P.vy = P.jumps ? -300 : -360; P.ground = false; P.jumps++; E.tone(420 + P.jumps * 120, .08, .03, 'square'); }
      }
      if (k === 'D' && P.dashCd <= 0) { P.dash = .18; P.dashCd = .65; P.inv = Math.max(P.inv, .2); E.noiseHit(.15, .12, 1200); }
      if (k === 'T') { P.gun = 1 - P.gun; E.tone(P.gun ? 300 : 600, .1, .04, 'triangle'); say(P.gun ? 'GOIABA AZEDA' : 'GOIABA DOCE'); }
      if (k === 'X') especial();
    }
    // parry: encostar numa coisa ROSA e apertar pular no ar
    function tryParry() {
      for (const f of foes) {
        if (!f.pink || f.life <= 0) continue;
        if (Math.abs(f.x - P.x) < 18 && Math.abs(f.y - (P.y - 14)) < 22) {
          f.life = 0; P.cards = Math.min(5, P.cards + 1); P.vy = -330; P.jumps = 1; stats.parry++;
          fx.push({ x: f.x, y: f.y, t: .35, c: '#ff8fb1', ring: 1 }); E.tone(1320, .12, .06, 'triangle'); E.tone(1760, .2, .05, 'triangle', null, .06);
          say('PARRY!', .8); flashT = .06; return true;
        }
      }
      return false;
    }
    function especial() {
      if (B.t - (P.ultEsp ?? -9) < EX_ESPERA) return;   // recarga entre especiais
      if (P.cards >= 1) P.ultEsp = B.t;
      if (P.cards >= 5) {   // SUPER GOIABADA
        P.cards = 0; stats.supers++; P.super = 1.1; P.inv = Math.max(P.inv, 1.3);
        shots.push({ x: P.x + P.face * 14, y: P.y - 16, vx: P.face * 240, vy: 0, d: 0, life: 2.4, c: '#ff5d8a', sup: 1, r: 26, tick: 0, resta: SUPER_TETO });
        E.gritoOutro(.2); E.tone(110, .9, .08, 'sawtooth', null, 0, 0, 440); say('SUPER GOIABADA!', 1.4); wob = .3;
      } else if (P.cards >= 1) {   // EX
        P.cards -= 1;
        shots.push({ x: P.x + P.face * 12, y: P.y - 16, vx: P.face * 300, vy: 0, d: EX_DANO, life: 1.6, c: '#ffd23a', big: 2, r: 9, esp: 1 });
        E.tone(260, .2, .07, 'square', null, 0, 0, 520); say('GOIABA EX', .8);
      } else { say('sem carta de especial', .8); E.tone(120, .1, .04, 'square'); }
    }
    const CARTA = .03, EX_DANO = 11, EX_ESPERA = .7, SUPER_TICK = 5.5, SUPER_TETO = 30, AZEDA = 1.7;   // balanceamento da goiaba (2.8)
    const phase = () => B.hp > B.max * .66 ? 1 : B.hp > B.max * .33 ? 2 : 3;
    const hitBoss = (d, esp) => { if (B.atk && B.atk.k === 'giro') d *= .5; if (!RATA && B.tonto > 0 && !esp) d *= 2; B.hp -= d; if (!(corpo.dorCd > 0)) { corpo.dor = .24; corpo.dorCd = 1.5; } if (!(B.flashCd > 0)) { B.flash = .09; B.flashCd = .3; }   /* piscar no máximo ~3x por segundo (fotossensibilidade) */ if (!esp) P.cards = Math.min(5, P.cards + d * CARTA); };   // o especial não devolve carta (antes ele se pagava sozinho)

    /* ---- ataques ---- */
    let leitura = { ar: 0, parado: 0 };
    const HX = () => B.dir < 0 ? W - 100 : 100, LONGO = () => W / 480;   // o canto dele (muda quando ele vira de lado)
    const naFrente = () => (P.x - B.x) * B.dir > 0;
    function feather(x, y, vx, vy, o = {}) { foes.push({ k: 'pena', x, y, vx, vy, r: 6, life: o.life || 6, home: o.home || 0, pink: o.pink || (Math.random() < .16 && !o.noPink) }); }
    const LIST = {
      1: ['chuva', 'rajada', 'bicada', 'leque', 'assobio'],
      2: ['chuva', 'rajada', 'bicada', 'fiu', 'mergulho', 'passarinhos', 'leque', 'assobio', 'ilusoes'],
      3: ['giro', 'teleguiada', 'bicada', 'fiu', 'rajada', 'mergulho', 'chuva', 'assobio', 'ilusoes'],
    };
    function poeira(x, y, n = 3, c = COL ? '#e8d8a8' : RATA ? '#8a6a4a' : '#c8b890') { for (let i = 0; i < n; i++) fx.push({ po: 1, x: x + (Math.random() - .5) * 12, y: y - 2, vx: (Math.random() - .5) * 60, vy: -Math.random() * 34, t: .3 + Math.random() * .2, c }); }
    const topo = b => GY - 28 - B.mare;   // os barris boiam quando a maré sobe
    const escondido = () => barris.some(b => b.hp > 0 && (b.x - B.x) * (P.x - b.x) > 0 && Math.abs(P.x - b.x) < 32 && P.y > topo(b) - 2);
    function poeMira(atraso) { foes.push({ k: 'mira', x: P.x, y: GY, t: -atraso, segue: .9, cai: .45, life: 9 }); }
    function startCol(ph) {
      const lista = ph === 1 ? ['luneta', 'rede', 'rola', 'estocada', 'bordada'] : ph === 2 ? ['luneta', 'rede', 'rola', 'estocada', 'mare', 'marujos', 'bordada', 'ancora'] : ['luneta', 'rede', 'rola', 'estocada', 'mare', 'marujos', 'bombardeio', 'bordada', 'ancora'];
      const dist = Math.abs(P.x - B.x), peso = { luneta: 1.3, rede: 1, rola: 1, estocada: 1, mare: 1, marujos: .8, bombardeio: 1, bordada: 1.4, ancora: 1.2 };
      if (B.mare > 20) peso.marujos = peso.rola = 0;   // de maré cheia ninguém atravessa a areia andando
      if (dist < 140) peso.estocada += 2; else if (dist > 220) { peso.rede += 1.5; peso.rola += 1; }
      if (leitura.parado > 1) { peso.bombardeio += 2; peso.estocada += 1; }
      if (B.mareT > 0 || B.nivel === 2) peso.mare = 0;
      const ops = lista.filter(x => x !== B.last && peso[x] > 0); let tot = 0; for (const x of ops) tot += peso[x];
      let r = Math.random() * tot, a = ops[0]; for (const x of ops) { r -= peso[x]; if (r <= 0) { a = x; break; } }
      if (B.forca) { a = B.forca; B.forca = null; }
      B.last2 = B.last; B.last = a; B.atk = { k: a, t: 0, n: 0 };
      if (a === 'estocada') B.atk.vezes = ph === 3 ? 4 : ph === 2 ? 3 : 2;
      if (a === 'mare') { B.mareT = 8; B.nivel = 2; B.avisaMare = 1.1; B.atk = null; say('MARÉ CHEIA! SUBA NA JANGADA!', 1.8); E.noiseHit(1.6, .22, 300); }
      if (a === 'bordada') { const n = 3 + ph, vao = (Math.random() * (n + 1)) | 0; B.atk.n0 = n; B.atk.col = [...Array(n + 1).keys()].filter(i => i !== vao).sort(() => Math.random() - .5); say('CARAVELA, FOGO!', 1.2); navio.alvo = W * (.3 + Math.random() * .4); E.tone(220, .3, .05, 'square', null, 0, 0, 330); }
      if (a === 'ancora') { B.atk.vezes = ph === 3 ? 2 : 1; navio.alvo = Math.max(60, Math.min(W - 60, P.x)); say('LÁ VEM A ÂNCORA!', 1.1); }
      if (a === 'luneta') E.tone(660, .2, .03, 'triangle', null, 0, 0, 990);
    }
    function runCol(dt, a, ph) {
      if (a.k === 'luneta') {   // ele olha pela luneta: um cone varre a areia. Atrás de um barril, ele não te vê
        if (a.t < .6) { B.luneta = a.t / .6; return; }
        const k = (a.t - .6) / (ph === 3 ? 1.6 : 2);
        a.cx = B.x + B.dir * (30 + k * (W + 40));
        if (!a.viu && Math.abs(P.x - a.cx) < 30 && !escondido()) {
          a.viu = 1; a.fim = a.t + .5; say('TERRA À VISTA!', 1.2); E.noiseHit(.4, .3, 200); wob = .15;
          for (let i = 0; i < 2 + ph; i++) poeMira(i * .55);
        }
        if (a.viu && a.t > a.fim) { B.atk = null; B.luneta = 0; return; }
        if (k >= 1) { B.atk = null; B.luneta = 0; B.tonto = 2; say('COLOMBO: Hmm... cadê você?', 1.6); E.tone(300, .4, .03, 'sine', null, 0, 0, 200); }
        return;
      }
      if (a.k === 'bordada') {   // a caravela para no fundo, abre as escotilhas e dispara uma salva. Uma faixa da praia fica livre
        navio.portas = Math.min(1, a.t / .7); const every = ph === 3 ? .2 : .28;
        if (a.n < a.n0 && a.t > .85 + a.n * every) { const c = a.col[a.n], larg = W / (a.n0 + 1), ox = navio.x - 34 + (a.n % 4) * 19, oy = NY() + 4; a.n++; navio.fogo.push({ i: (a.n - 1) % 4, t: .22 }); foes.push({ k: 'tiro3d', x: larg * (c + .5) + (Math.random() - .5) * 14, y: GY, x0: ox, y0: oy, t: 0, T: 1.05, life: 4 }); E.noiseHit(.3, .24, 170); wob = .1; }
        if (a.t > 1.6 + a.n0 * every) { B.atk = null; }
        return;
      }
      if (a.k === 'ancora') {   // ela cai de cima da caravela, crava e depois é puxada pela areia: pule por cima dela
        if (a.n < a.vezes && a.t > .5 + a.n * 1.9) { a.n++; const x = Math.max(24, Math.min(W - 24, P.x + P.vx * .25)); navio.alvo = x; foes.push({ k: 'ancora', x, y: GY - 210, t: 0, st: 0, r: 13, puxa: P.x > B.x ? 1 : -1, life: 7 }); E.tone(140, .7, .05, 'sawtooth', null, 0, 0, 90); }
        if (a.t > 1.4 + a.vezes * 1.9) B.atk = null;
        return;
      }
      if (a.k === 'rede') {   // a rede em arco: se pegar, você fica preso. Dá pra destruir com tiros
        const n = ph > 1 ? 2 : 1;
        if (a.n < n && a.t > .45 + a.n * .55) {
          a.n++; const x0 = B.x + B.dir * 26, y0 = GY - 110, T = .95, g0 = 330, alvo = Math.max(20, Math.min(W - 20, P.x + P.vx * T * (a.n === 2 ? .9 : .2)));
          foes.push({ k: 'rede', x: x0, y: y0, vx: (alvo - x0) / T, vy: (GY - 18 - y0 - .5 * g0 * T * T) / T, g: g0, r: 13, hp: 3, life: 3 });
          E.noiseHit(.25, .2, 900);
        }
        if (a.t > 1.6 + (n - 1) * .55) B.atk = null;
        return;
      }
      if (a.k === 'rola') {   // balas de canhão rolando e quicando pela areia (rasteira, média ou alta)
        const tot = 2 + ph, every = ph === 3 ? .55 : .75;
        if (a.n < tot && a.t > .4 + a.n * every) {
          a.n++; const de = B.x > W / 2 ? 1 : -1, x0 = de > 0 ? W + 12 : -12, alt = [0, 34, 64][(Math.random() * 3) | 0];
          foes.push({ k: 'rola', bala: 1, x: x0, y: GY - 8, vx: -de * (150 + ph * 25), bh: alt, bf: 4 + Math.random() * 2, t: 0, r: 8, life: 6, pink: a.n === 2 && Math.random() < .6 });
          E.noiseHit(.3, .25, 160);
        }
        if (a.t > .9 + tot * every) B.atk = null;
        return;
      }
      if (a.k === 'estocada') {   // ele ATRAVESSA a tela com a espada. Pular não adianta: use o DASH (você fica invencível)
        const cyc = ph === 3 ? .62 : .75, tt = a.t % cyc, rep = Math.floor(a.t / cyc);
        if (rep >= a.vezes) { B.atk = null; B.prep = 0; return; }
        if (tt < .34) { B.prep = 1; B.dir = Math.sign(P.x - B.x) || B.dir; a['alvo' + rep] = Math.max(30, Math.min(W - 30, P.x + B.dir * 60)); if (!a['w' + rep]) { a['w' + rep] = 1; E.tone(880, .08, .04, 'square'); } }
        else { B.prep = 0; const alvo = a['alvo' + rep], d = alvo - B.x; B.x += Math.sign(d) * Math.min(Math.abs(d), 950 * dt); if (Math.random() < .6) fx.push({ x: B.x - B.dir * 20, y: B.y - 60 - Math.random() * 60, t: .2, c: '#e8ecf4' }); if (!a['s' + rep]) { a['s' + rep] = 1; E.noiseHit(.2, .2, 1800, null, 'highpass'); } }
        return;
      }
      if (a.k === 'marujos') {   // marujos com redes atravessando a areia: pule por cima ou derrube
        const tot = 1 + ph;
        if (a.n < tot && a.t > .3 + a.n * .8) { a.n++; const de = Math.random() < .5 ? 1 : -1; foes.push({ k: 'marujo', x: de > 0 ? -12 : W + 12, y: GY - 12, vx: de * (85 + ph * 10), r: 9, hp: 3, life: 8, ph: Math.random() * 6 }); }
        if (a.t > .6 + tot * .8) B.atk = null;
        return;
      }
      if (a.k === 'bombardeio') {   // a caravela mira em você: as miras te seguem e travam
        if (a.n === 0) { a.n = 1; say('FOGO!', 1); for (let i = 0; i < 3 + ph; i++) poeMira(i * .45); }
        if (a.t > 2.2 + ph * .45) B.atk = null;
        return;
      }
      B.atk = null;
    }
    function startAttack() {
      if (RATA) return R.start(phase());
      if (COL) return startCol(phase());
      const ph = phase(), list = LIST[ph];
      // ele lê você: perto → bicada/giro; longe → rajada/assobio/teleguiada/mergulho; muito no ar → leque; parado → chuva/mergulho
      const dist = Math.abs(P.x - B.x), peso = { bicada: 1, giro: 1, leque: 1, rajada: 1, fiu: 1, teleguiada: 1, mergulho: 1, chuva: 1, passarinhos: .7, assobio: 1.7, ilusoes: 1.5 };
      if (dist < 150) { peso.bicada += 2.5; peso.giro += 2; peso.leque += 1; } else if (dist > 220) { peso.assobio += 1; peso.rajada += 1.5; peso.fiu += 1.5; peso.teleguiada += 1.5; peso.mergulho += 2; }
      if (leitura.ar > .45) { peso.leque += 2; peso.chuva += 1; peso.teleguiada += 1; }
      if (leitura.parado > 1) { peso.chuva += 3; peso.mergulho += 2; }
      const ops = list.filter(x => x !== B.last && x !== B.last2); let tot = 0; for (const x of ops) tot += peso[x] || 1;
      let r = Math.random() * tot, a = ops[0]; for (const x of ops) { r -= peso[x] || 1; if (r <= 0) { a = x; break; } }
      if (B.forca) { a = B.forca; B.forca = null; }
      B.last2 = B.last; B.last = a; B.atk = { k: a, t: 0, n: 0 };
      if (a === 'chuva') { const n = 5 + ph * 2; for (let i = 0; i < n; i++) { const x = i % 2 === 0 ? Math.max(14, Math.min(W - 14, P.x + P.vx * .45 + (Math.random() - .5) * 70)) : 14 + Math.random() * (W - 28);   /* metade cai onde você vai estar; a outra cobre a tela toda */ foes.push({ k: 'aviso', x, y: GY, life: .7 + i * (ph === 3 ? .12 : .18), then: () => feather(x, -10, 0, 210 + ph * 25) }); } }
      if (a === 'fiu') { E.whistle(.1); B.puff = .6; }
      if (a === 'assobio') { const op = ph === 1 ? ['reta', 'seno'] : ph === 2 ? ['reta', 'seno', 'quica', 'volta'] : ['seno', 'quica', 'volta', 'anel']; B.atk.tipos = Array.from({ length: 2 + ph }, (_, i) => op[(i + (Math.random() * op.length | 0)) % op.length]); }
      if (a === 'ilusoes') comecaIlusao(ph);
      if (a === 'bicada') { B.atk.alto = Math.random() < (ph > 1 ? .25 : .45) ? Math.random() < .5 : !P.ground; B.atk.vezes = ph === 3 ? 3 : ph === 2 ? 2 : 1; }   // no chão → bicada baixa (te obriga a pular); no ar → alta
    }
    function runAttack(dt) {
      const a = B.atk; a.t += dt; const ph = phase();
      if (RATA) return R.run(dt, a, ph);
      if (a.k === 'assobio') return assobia(a, ph);
      if (a.k === 'ilusoes') return rodaIlusao(dt, a, ph);
      if (COL) return runCol(dt, a, ph);
      if (a.k === 'chuva' && a.t > 2.6 + ph * .3) B.atk = null;
      if (a.k === 'rajada') {
        const every = ph === 3 ? .45 : .7;
        if (a.t > .4 + a.n * every && a.n < 3 + ph) { a.n++; const low = Math.random() < .55; const mira = ph > 1 && Math.random() < .5, yy = mira ? Math.max(GY - 90, Math.min(GY - 8, P.y - 14)) : low ? GY - 8 : GY - 46; feather(B.x + B.dir * 30, yy, B.dir * (210 + ph * 30), 0); if (ph > 1 && Math.random() < .4) feather(B.x + B.dir * 30, GY - 84, B.dir * (180 + ph * 30), 30); E.noiseHit(.08, .08, 3000, null, 'highpass'); }
        if (a.t > 1 + (3 + ph) * every) B.atk = null;
      }
      if (a.k === 'bicada') {   // ele recua, avisa e estica o pescoço pra frente (baixo: pule; alto: fique no chão)
        const cyc = 1.25, tt = a.t % cyc, rep = Math.floor(a.t / cyc);
        if (rep >= a.vezes) { B.atk = null; B.lean = 0; B.neck = 0; return; }
        if (tt < .6) { B.lean = -tt / .6 * .25; B.neck = 0; if (!a['w' + rep]) { a['w' + rep] = 1; E.tone(880, .12, .04, 'square'); a.alto = rep ? (ph > 1 ? !P.ground : !a.alto) : a.alto; } }
        else if (tt < .95) { B.lean = .3; B.neck = Math.min(1, (tt - .6) / .12); if (!a['s' + rep]) { a['s' + rep] = 1; E.noiseHit(.2, .2, 1800, null, 'highpass'); wob = .15; } }
        else { B.lean *= .8; B.neck = Math.max(0, 1 - (tt - .95) / .2); }
      }
      if (a.k === 'leque') {
        if (a.t > .5 && a.n === 0) { a.n = 1; B.puff = .5; const base = Math.atan2(P.y - 14 - (GY - 100), P.x - B.x); for (let i = 0; i < 7 + ph; i++) { const ang = base + (i / (6 + ph) - .5) * 1.4; feather(B.x + B.dir * 10, GY - 100, Math.cos(ang) * 190, Math.sin(ang) * 190); } E.noiseHit(.2, .12, 2500, null, 'highpass'); }
        if (ph > 1 && a.t > 1.2 && a.n === 1) { a.n = 2; const base = Math.atan2(P.y - 14 - (GY - 100), P.x - B.x); for (let i = 0; i < 6; i++) { const ang = base + (i / 5 - .5) * 1.2 + .1; feather(B.x + B.dir * 10, GY - 100, Math.cos(ang) * 170, Math.sin(ang) * 170); } }
        if (a.t > 2) B.atk = null;
      }
      if (a.k === 'fiu') {
        if (a.t > .5 && a.n === 0) { a.n = 1; foes.push({ k: 'onda', x: B.x + B.dir * 40, y: GY, vx: B.dir * (170 + ph * 20), life: 4, r: 10 }); }
        if (ph === 3 && a.t > 1.4 && a.n === 1) { a.n = 2; foes.push({ k: 'onda', x: B.x + B.dir * 40, y: GY, vx: B.dir * 210, life: 4, r: 10 }); }
        if (a.t > 2.6) B.atk = null;
      }
      if (a.k === 'mergulho') {
        if (a.t < 1.2) { B.y += (GY - 118 - B.y) * Math.min(1, dt * 4); B.x += (Math.max(30, Math.min(W - 30, P.x + P.vx * .35)) - B.x) * Math.min(1, dt * (ph > 1 ? 3 : 2)); if (a.t > .9 && !a.w) { a.w = 1; foes.push({ k: 'aviso', x: B.x, y: GY, life: .5, big: 1 }); } }
        else if (a.t < 1.6) { B.y = Math.min(GY, B.y + dt * 700); if (B.y >= GY && !a.boom) { a.boom = 1; E.noiseHit(.4, .35, 200); wob = .4; for (const s of [-1, 1]) feather(B.x, GY - 10, s * 200, -40); } }
        else { if (!a.lado) { a.lado = 1; B.dir = P.x < W / 2 ? -1 : 1; } B.x += (HX() - B.x) * Math.min(1, dt * 3); B.y = GY; if (a.t > 2.6) { B.atk = null; B.x = HX(); } }   // volta pro canto mais longe de você
      }
      if (a.k === 'passarinhos') {   // passarinhos que atravessam a tela em onda: dá pra derrubar (enchem o especial)
        if (a.t > .3 + a.n * .5 && a.n < 4) { a.n++; foes.push({ k: 'ave', x: B.dir < 0 ? W + 10 : -10, y: 120 + Math.random() * 70, vx: B.dir * 120, ph: Math.random() * 6, life: 6, r: 8, hp: 3, pink: a.n === 3 }); }
        if (a.t > 3) B.atk = null;
      }
      if (a.k === 'giro') {   // ele se envolve nas asas e vira um redemoinho que cruza a tela
        if (a.t < .7) { B.spin = a.t / .7; }
        else if (a.t < 2.4) { B.spin = 1; B.x = HX() + B.dir * Math.sin((a.t - .7) / 1.7 * Math.PI) * (W - 150); if (Math.random() < dt * 6) feather(B.x, GY - 40 - Math.random() * 30, (Math.random() - .5) * 160, -120, { life: 3 }); }
        else { B.spin = Math.max(0, 1 - (a.t - 2.4) / .5); B.x = HX(); if (a.t > 3) { B.atk = null; B.spin = 0; } }
      }
      if (a.k === 'virada') {   // você ficou atrás dele: ele solta penas pra trás e PULA pro outro lado
        if (a.t < .3) { B.lean = .15; if (!a.w) { a.w = 1; if (COL) E.noiseHit(.2, .15, 900); else E.whistle(.08); for (let i = 0; i < 3 + ph; i++) feather(B.x - B.dir * 20, GY - 30 - i * 22, -B.dir * (220 + ph * 20), 0, { noPink: true }); } }
        else if (a.t < 1) { const k = (a.t - .3) / .7; if (a.x0 === undefined) { a.x0 = B.x; a.x1 = B.dir < 0 ? 100 : W - 100; } B.lean = 0; B.x = a.x0 + (a.x1 - a.x0) * k; B.y = GY - Math.sin(k * Math.PI) * 150; }
        else { if (!a.boom) { a.boom = 1; B.dir = -B.dir; B.x = HX(); B.y = GY; E.noiseHit(.4, .35, 200); wob = .4; for (const s2 of [-1, 1]) foes.push({ k: 'onda', x: B.x + s2 * 30, y: GY, vx: s2 * 200, life: 3, r: 10 }); } if (a.t > 1.4) B.atk = null; }
      }
      if (a.k === 'teleguiada') {
        if (a.t > .3 + a.n * .45 && a.n < 3) { a.n++; feather(B.x + B.dir * 20, GY - 120, B.dir * 80, -40, { home: ph === 3 ? 2.8 : 2.2, life: 5, pink: a.n === 2 }); }
        if (a.t > 3.2) B.atk = null;
      }
    }

    /* ---- v1.6.0 · assobios que viajam (cada um com a sua trajetória) ---- */
    const BOCA = () => ({ x: B.x + B.dir * 14, y: B.y - 108 });
    function sopra(traj, x, y, d, ph) {
      const v = 128 + ph * 16, alto = Math.random() < .45, base = { k: 'som', traj, x, y, x0: x, d, t: 0, r: 8, life: 7, v, pink: traj !== 'anel' && Math.random() < .2 };
      if (traj === 'reta') base.alvoY = alto ? GY - 52 : GY - 13; if (traj === 'seno') { base.alvoY = GY - 46; base.amp = 34; } if (traj === 'volta') base.alvoY = alto ? GY - 46 : GY - 14; if (traj === 'anel') Object.assign(base, { R: 16, baixo: Math.random() < .55, life: 6 });
      foes.push(base);
    }
    function assobia(a, ph) {   // ele enche o peito (as bochechas estufam) e solta um fiu fiu de cada vez
      const every = ph === 3 ? .68 : .82, i = a.n; if (a.t > .1 + i * every && !a['p' + i] && i < a.tipos.length) { a['p' + i] = 1; B.puff = .55; }
      if (i < a.tipos.length && a.t > .5 + i * every) { a.n++; const b = BOCA(); sopra(a.tipos[i], b.x, b.y, B.dir, ph); E.whistle(.09, { pitch: { reta: 1, seno: 1.12, quica: .9, volta: 1.25, anel: .82 }[a.tipos[i]], pan: (B.x / W - .5) * 1.4 }); fx.push({ x: b.x, y: b.y, t: .35, c: '#fff2d6', ring: 1 }); }
      if (a.t > 1.1 + a.tipos.length * every) B.atk = null;
    }
    function moveSom(f, dt) {
      f.t += dt; const chega = Math.min(1, f.t * 2.4);
      if (f.traj === 'anel') { f.R += (118 + 14 * B.ph) * dt; if (f.R > W * .95) f.life = 0; const dx = P.x - f.x, dy = P.y - 13 - f.y, d = Math.hypot(dx, dy), an = Math.atan2(dy, Math.abs(dx)); const livre = f.baixo ? an > .2 && P.ground : an < .2 && !P.ground; if (Math.abs(d - f.R) < 8 && !livre) hurt(); return; }   // anel com vão: "baixo" se passa no chão, "alto" se passa no ar
      if (f.traj === 'volta') { const k = f.t / (2.7 * Math.sqrt(LONGO())); f.x = f.x0 + f.d * Math.sin(Math.min(1, k) * Math.PI) * (W - 130); if (k >= 1) f.life = 0; } else f.x += f.d * f.v * dt;
      if (f.traj === 'quica') f.y = f.t < .4 ? f.y + (GY - 78 - f.y) * Math.min(1, dt * 9) : GY - 9 - Math.abs(Math.cos((f.t - .4) * 3.5)) * 70; else { const y = f.alvoY + (f.traj === 'seno' ? Math.sin(f.t * 5.2) * f.amp : 0); f.y += (y - f.y) * Math.min(1, dt * (3 + chega * 22)); }
      if (Math.abs(f.x - P.x) < 13 && Math.abs(f.y - (P.y - 13)) < 17) { if (f.pink && !P.ground && P.jumpT > 0 && tryParry()) return; hurt(); }
    }

    /* ---- v1.6.0 · as ilusões: várias silhuetas, um só Passarex. Só o verdadeiro acerta o "fiu fiu" ---- */
    function comecaIlusao(ph) {
      const n = ph === 3 ? 4 : 3, real = (Math.random() * n) | 0, larg = W / n; E.noiseHit(.5, .2, 900); wob = .2; for (let i = 0; i < 12; i++) poeira(B.x, B.y - 60, 1, '#1a1220');
      ilus = { t: 0, vez: -1, vt: .9, dano: 0, lim: ph === 3 ? 13 : 10, fim: 0, l: Array.from({ length: n }, (_, i) => ({ x: larg * (i + .5), x1: larg * (i + .5), real: i === real, hp: 3, on: true, puff: 0, nota: 0, ap: -i * .12, pisca: 0 })) };
      B.x = ilus.l[real].x; B.y = GY; B.neck = B.lean = B.spin = 0; say('QUAL DELES ASSOBIA DIREITO?', 2.2);
    }
    const pufo = x => { for (let i = 0; i < 9; i++) fx.push({ po: 1, x: x + (Math.random() - .5) * 50, y: GY - 20 - Math.random() * 110, vx: (Math.random() - .5) * 90, vy: -20 - Math.random() * 50, t: .5, c: '#3a3448' }); };
    function acabaIlusao(achou) {
      for (const l of ilus.l) if (l.on && !l.real) pufo(l.x); ilus = null; B.dir = P.x < B.x ? -1 : 1;
      if (achou) { B.tonto = 2.6; B.atk = { k: 'exposto', t: 0, n: 0 }; say('ACHOU! ERA ELE! DANO DOBRADO', 1.8); E.sfx.chime(); wob = .3; } else { B.atk = null; B.volta = 1; say('ELE SE CANSOU DE BRINCAR', 1.2); }
    }
    function rodaIlusao(dt, a, ph) {
      const I = ilus; if (!I) { B.atk = null; return; } I.t += dt; I.vt -= dt; const vivos = I.l.filter(l => l.on);
      for (const l of I.l) { l.ap = Math.min(1, l.ap + dt * 2.6); if (l.puff > 0) l.puff -= dt; if (l.nota > 0) l.nota -= dt; if (l.pisca > 0) l.pisca -= dt; l.x += (l.x1 - l.x) * Math.min(1, dt * 3.2); if (l.real) B.x = l.x; }
      if (I.vt <= 0) {   // um de cada vez: o verdadeiro solta duas notas limpas (douradas); os falsos desafinam (cinza)
        I.vez = (I.vez + 1) % vivos.length; const l = vivos[I.vez], pan = (l.x / W - .5) * 1.8; I.vt = ph === 3 ? .85 : 1.05; l.puff = .7; l.nota = .95;
        if (l.real) E.whistle(.15, { pan }); else { E.whistle(.075, { pan, pitch: l.x % 2 > 1 ? .8 : 1.3 }); E.tone(l.x % 2 > 1 ? 340 : 980, .34, .035, 'sawtooth', null, .3, 0, l.x % 2 > 1 ? 210 : 720); }
        if (I.vez % 2 === (ph === 3 ? 0 : 1)) sopra('reta', l.x, GY - 100, Math.sign(P.x - l.x) || 1, ph);
        if (ph === 3 && I.t > 3.6 && !I.troca) { I.troca = 1; const xs = vivos.map(v => v.x1); vivos.forEach((v, i) => { v.x1 = xs[(i + 1) % xs.length]; }); say('ELES TROCARAM DE LUGAR', 1); E.noiseHit(.3, .16, 700); }
      }
      if (I.t > (ph === 3 ? 10 : 9)) { for (const l of vivos) if (!l.real) for (let i = -1; i <= 1; i++) { const an = Math.atan2(P.y - 14 - (GY - 90), P.x - l.x) + i * .3; feather(l.x, GY - 90, Math.cos(an) * 150, Math.sin(an) * 150, { noPink: true }); } acabaIlusao(false); }
    }
    function tiroNaIlusao(s) {   // devolve true se o tiro bateu em alguém
      for (const l of ilus.l) { if (!l.on || l.ap < .8 || Math.abs(s.x - l.x) > (s.r || 0) + 30 || s.y < GY - 158 || s.y > GY - 8) continue; l.pisca = .1; fx.push({ x: s.x, y: s.y, t: .2, c: s.c });
        if (l.real) { hitBoss(s.d, !!s.esp); ilus.dano += s.d; if (ilus.dano >= ilus.lim) acabaIlusao(true); } else if ((l.hp -= s.d) <= 0) { l.on = false; pufo(l.x); E.tone(200, .25, .06, 'sawtooth', null, 0, 0, 90); for (let i = -1; i <= 1; i++) { const an = Math.atan2(P.y - 14 - (GY - 90), P.x - l.x) + i * .26; feather(l.x, GY - 90, Math.cos(an) * 165, Math.sin(an) * 165, { noPink: true }); } say('ERA FALSO!', .8); }
        return true; } return false;
    }

    /* ---- v1.6.0 · a maré: baixa, média ou cheia, sempre avisada. A cheia cobre a praia e o fôlego acaba ---- */
    const MARE = [0, 15, 40], NY = () => horiz() - 14 - B.mare * .2, horiz = () => GY - 62;   // NY: a linha d'água da caravela, lá no fundo
    function tickMar(dt, ph) {
      if (B.avisaMare > 0) B.avisaMare -= dt; if (B.mareT > 0) B.mareT -= dt; else if ((B.prox -= dt) <= 0) { const op = ph === 1 ? [0, 1] : [0, 1, 2], n = op.filter(x => x !== B.nivel)[(Math.random() * (op.length - 1)) | 0], sobe = n > B.nivel; B.nivel = n; B.prox = n === 2 ? 8 + Math.random() * 3 : 10 + Math.random() * 5; B.avisaMare = 1.1; say(n === 2 ? 'MARÉ CHEIA! SUBA NA JANGADA!' : sobe ? 'A MARÉ ESTÁ SUBINDO' : 'A MARÉ ESTÁ BAIXANDO', 1.6); E.noiseHit(1.4, .18, sobe ? 320 : 700); }
      if (B.avisaMare <= 0) { const q = MARE[B.nivel]; B.mare += Math.sign(q - B.mare) * Math.min(Math.abs(q - B.mare), dt * 17); }
      for (const j of plats) { if (j.fora > 0) { j.fora -= dt; if (j.fora <= 0) fx.push({ x: j.x, y: GY - B.mare - 8, t: .35, c: '#c8a070', ring: 1 }); } const b = Math.min(1, B.mare / 15), nx = j.x0 + Math.sin(B.t * .55 + j.ph) * W * .1 * b, nt = GY - 9 - B.mare * .96 + Math.sin(B.t * 2.1 + j.x * .03) * 3 * b; j.dx = nx - j.x; j.dy = nt - j.top; j.x = nx; j.top = nt; j.incl = Math.cos(B.t * 2.1 + j.x * .03) * .05 * b; }
      navio.t += dt; navio.x += Math.sign(navio.alvo - navio.x) * Math.min(Math.abs(navio.alvo - navio.x), dt * 95); for (const f of navio.fogo) f.t -= dt; navio.fogo = navio.fogo.filter(f => f.t > 0); if (!(B.atk && B.atk.k === 'bordada')) navio.portas = Math.max(0, navio.portas - dt * 2);
      const fundo = B.mare > 26 && P.y > GY - B.mare + 22; B.folego = fundo ? B.folego - dt / 2.6 : Math.min(1, B.folego + dt * 1.6); if (B.folego <= 0) { B.folego = .45; say('SEM FÔLEGO! SUBA!', 1); hurt(); }
    }
    const afunda = x => { for (const j of plats) if (!(j.fora > 0) && Math.abs(j.x - x) < j.w / 2 + 6) { j.fora = 4; fx.push({ x: j.x, y: j.top, t: .35, c: '#c8a070', ring: 1 }); for (let i = 0; i < 6; i++) poeira(j.x, j.top, 1, '#8a5a30'); return true; } return false; };

    /* ---- laço ---- */
    function tick(dt) {
      if (S.paused) { for (const k in K) K[k] = false; return; }
      medidas();
      stT += dt; if (msgT > 0) msgT -= dt; if (wob > 0) wob -= dt; if (bannerT > 0) bannerT -= dt; if (flashT > 0) flashT -= dt;
      if (state === 'intro') { if ((tries > 0 && stT > 2.2) || (stT > .8 && (K.J || K.F))) { state = 'luta'; stT = 0; K.J = K.F = false; } return; }
      if (state === 'perdeu') { if (morto) { if (S.ended || !S.fitaMorta) fim(true); return; } if (stT > 2.4) { tries++; reset(); state = 'intro'; stT = 1; } return; }
      if (state === 'ganhou') { if (stT > 5.5 || (stT > 2.5 && (K.J || K.F))) fim(); return; }
      stats.t += dt;
      // você
      const sp = 150; P.vx = ((K.R ? 1 : 0) - (K.L ? 1 : 0)) * sp; if (P.vx) P.face = Math.sign(P.vx);
      if (mira.ativa && Math.abs(mira.x) > .15) P.face = Math.sign(mira.x);   // no celular, você vira pra onde mira
      if (COL) {
        if (P.preso > 0) { P.preso -= dt; P.vx = 0; P.dash = 0; if (P.preso <= 0) P.inv = Math.max(P.inv, .5); }   // a rede solta sozinha em 1,8 s; PULAR solta mais rápido
        else if (B.mare > 4 && P.y > GY - B.mare + 5) { P.vx = P.vx * .55 + Math.sign(B.x - P.x) * (B.nivel === 2 ? 34 : 46); }   // na água: lento e a correnteza puxa pra ele
      }
      if (P.dash > 0) { P.dash -= dt; P.vx = P.face * 420; P.vy = 0; }
      P.dashCd -= dt; P.inv -= dt; P.jumpT -= dt; if (P.super > 0) P.super -= dt;
      P.vy += 900 * dt; if (P.dash > 0) P.vy = 0;
      const y0 = P.y;
      const x0 = P.x; P.x = Math.max(10, Math.min(W - 10, P.x + P.vx * dt)); P.y += P.vy * dt;
      if (P.on) { P.x = Math.max(10, Math.min(W - 10, P.x + (P.on.dx || 0))); if (P.vy >= 0 && P.dash <= 0) P.y = Math.max(P.y, P.on.top); }   // vai junto com a jangada
      if (RATA) R.anda(P, x0);
      let chao = GY;
      for (const b of barris) if (b.hp > 0 && Math.abs(P.x - b.x) < 14 && y0 <= topo(b) + 4 && P.y >= topo(b) && P.vy >= 0) chao = Math.min(chao, topo(b));
      let emCima = null; for (const j of plats) if (!(j.fora > 0) && Math.abs(P.x - j.x) < j.w / 2 + 4 && y0 <= j.top + 5 + Math.abs(j.dy || 0) && P.y >= j.top - 1 && P.vy >= 0 && j.top <= chao) { chao = j.top; emCima = j; }
      if (RATA) chao = R.chao(P, y0, chao);
      P.on = emCima && P.y >= chao ? emCima : null;
      if (P.y >= chao) { if (!P.ground && P.vy > 260) poeira(P.x, chao, 4); P.y = chao; P.vy = 0; P.ground = true; P.jumps = 0; } else P.ground = false;
      P.fireT -= dt;
      if (K.F && P.fireT <= 0 && P.super <= 0 && !(P.preso > 0)) {
        const ax = mira.ativa ? mira.x : P.face, ay = mira.ativa ? mira.y : 0, ang = Math.atan2(ay, ax);
        if (P.gun === 0) { P.fireT = .12; shots.push({ x: P.x + ax * 10, y: P.y - 14 + ay * 10, vx: ax * 380, vy: ay * 380, d: 1, life: 1.4 * LONGO(), c: '#f2a6c8' }); heroi.tiro(); E.tone(900, .03, .015, 'square'); }
        else { P.fireT = .42; for (const a of [-.25, 0, .25]) shots.push({ x: P.x + ax * 10, y: P.y - 14 + ay * 10, vx: 320 * Math.cos(ang + a), vy: 320 * Math.sin(ang + a), d: AZEDA, life: .38, c: '#b8e05a', big: 1 }); heroi.tiro(); E.tone(220, .08, .04, 'sawtooth'); }
      }
      // tiros
      for (const s of shots) {
        s.x += s.vx * dt; s.y += s.vy * dt; s.life -= dt;
        if (s.sup) { s.tick -= dt; if (Math.abs(s.x - B.x) < 50 && !(RATA && B.sub) && s.tick <= 0 && s.resta > 0) { s.tick = .08; const d = Math.min(SUPER_TICK, s.resta); s.resta -= d; hitBoss(d, true); fx.push({ x: B.x - 20 + Math.random() * 40, y: B.y - 40 - Math.random() * 100, t: .3, c: '#ff5d8a' }); } continue; }
        if (RATA) for (const f of foes) if (R.destrutivel(f) && f.life > 0 && Math.abs(s.x - f.x) < 12 && Math.abs(s.y - f.y) < 14) { f.hp -= s.d; s.life = 0; if (f.hp <= 0) { f.life = 0; P.cards = Math.min(5, P.cards + .4); fx.push({ x: f.x, y: f.y, t: .3, c: '#fff2d6', ring: 1 }); E.tone(1500, .08, .03, 'square'); } }
        for (const f of foes) if ((f.k === 'ave' || f.k === 'rede' || f.k === 'marujo') && f.life > 0 && Math.abs(s.x - f.x) < (f.k === 'ave' ? 10 : 14) && Math.abs(s.y - f.y) < (f.k === 'marujo' ? 16 : f.k === 'rede' ? 14 : 10)) { f.hp -= s.d; s.life = 0; if (f.hp <= 0) { f.life = 0; P.cards = Math.min(5, P.cards + .4); fx.push({ x: f.x, y: f.y, t: .3, c: '#fff2d6', ring: 1 }); E.tone(1500, .08, .03, 'square'); } }
        if (RATA && s.life > 0 && R.tiroNoQueijo(s)) { s.life = 0; continue; }
        if (ilus) { if (s.life > 0 && tiroNaIlusao(s)) s.life = 0; continue; }
        const bt = B.spin > .5 ? 60 : 160;
        if (s.life > 0 && (RATA ? R.aceita(s) : Math.abs(s.x - B.x) < (s.r || 0) + 32 && s.y > B.y - bt && s.y < B.y - 10)) { s.life = 0; hitBoss(s.d, !!s.esp); fx.push({ x: s.x, y: s.y, t: .2, c: s.c }); }
      }
      shots = shots.filter(s => s.life > 0 && s.x > -40 && s.x < W + 40 && s.y > -40 && s.y < H + 40);
      // goiabas douradas caindo (vida)
      if (Math.random() < dt / 16 && items.length < 1) items.push({ x: 40 + Math.random() * (W - 200), y: -10, vy: 60 });
      for (const it of items) { it.y = Math.min(GY - 8 - B.mare * .9, it.y + it.vy * dt); it.life = (it.life ?? 9) - dt; if (Math.abs(it.x - P.x) < 14 && Math.abs(it.y - (P.y - 12)) < 18) { it.life = 0; P.hp = Math.min(9, P.hp + 1); say('+1 VIDA', 1); E.sfx.chime(); } }
      items = items.filter(i => i.life > 0);
      // ele
      if (B.flash > 0) B.flash -= dt; if (B.flashCd > 0) B.flashCd -= dt; if (B.puff > 0) B.puff -= dt;
      B.t += dt; if (!RATA && B.tonto > 0) B.tonto -= dt; if (corpo.dor > 0) corpo.dor -= dt; if (corpo.dorCd > 0) corpo.dorCd -= dt;
      if (B.atk && B.atk.k === 'exposto') { B.x += 0; if (B.tonto <= 0) { B.atk = null; B.volta = 1; } }   // achou o verdadeiro: ele fica tonto no lugar
      if (B.volta && !B.atk) { const d = HX() - B.x; B.x += Math.sign(d) * Math.min(Math.abs(d), 260 * dt); if (Math.abs(d) < 2) B.volta = 0; B.cd = Math.max(B.cd, .5); }
      if (COL) {
        tickMar(dt, phase());
        for (const b of barris) if (b.hp <= 0 && (b.resp -= dt) <= 0) { b.hp = 3; fx.push({ x: b.x, y: GY - 14, t: .3, c: '#c8a070', ring: 1 }); }
      }
      const ph = phase(); if (RATA) R.tick(dt);
      if (RATA && ph !== B.ph) { B.ph = ph; banner = R.fases[ph - 1]; bannerT = 2.2; B.atk = null; B.cd = 1.6; B.sub = false; B.afunda = 0; B.toca = null; B.rabo = 0; B.correndo = 0; B.aperto = 0; B.pulo = 0; B.boca = 0; foes = foes.filter(f => f.k !== 'aviso'); E.gritoOutro(.35); wob = .5; }
      if (ph !== B.ph) { B.ph = ph; ilus = null; B.volta = 0; B.tonto = 0; banner = COL ? (ph === 2 ? 'FASE 2 · TERRA À VISTA!' : 'FASE 3 · O ALMIRANTE') : ph === 2 ? 'FASE 2 · ELE SE IRRITOU' : 'FASE 3 · O VULTO'; bannerT = 2.2; B.atk = null; B.cd = 1.6; B.spin = 0; B.lean = 0; B.neck = 0; B.x = HX(); B.y = GY; foes = foes.filter(f => f.k !== 'aviso'); if (COL) E.noiseHit(.5, .4, 180); else E.whistle(.12); wob = .5; }
      // ele presta atenção em você
      leitura.ar += ((P.ground ? 0 : 1) - leitura.ar) * Math.min(1, dt * .8);
      leitura.parado = Math.abs(P.vx) < 1 && P.ground ? leitura.parado + dt : 0;
      // ficou atrás dele? não tem esconderijo: ele vira e pula pro outro lado
      if (!RATA && !naFrente() && B.y >= GY - 1 && !ilus && !(B.tonto > 0) && !B.volta && !(B.atk && (B.atk.k === 'virada' || B.atk.k === 'mergulho' || B.atk.k === 'giro' || B.atk.k === 'estocada'))) {
        B.atras += dt;
        if (B.atras > (ph === 1 ? .6 : .35)) { B.atras = 0; B.atk = COL ? { k: 'estocada', t: 0, n: 0, vezes: 1 } : { k: 'virada', t: 0, n: 0 }; B.neck = 0; B.lean = 0; B.spin = 0; }
      } else B.atras = 0;
      if (!B.atk) { B.cd -= dt; if (B.cd <= 0) { startAttack(); B.cd = (ph === 3 ? 1.05 : ph === 2 ? 1.35 : 1.7) * (COL ? 1.25 : RATA ? .72 : 1) * (ph > 1 && Math.random() < .2 ? .6 : 1) * (.85 + Math.random() * .3); } }   // na fase 2+ às vezes emenda um ataque no outro
      else runAttack(dt);
      // perigos
      for (const f of foes) {
        f.life -= dt;
        if (RATA && R.perigo(f, dt)) continue;
        if (f.k === 'som') { moveSom(f, dt); continue; }
        if (f.k === 'tiro3d') { f.t += dt; if (f.t >= f.T) { f.life = 0; E.noiseHit(.3, .28, 190); wob = .12; const s = GY - B.mare; fx.push({ x: f.x, y: s - 6, t: .35, c: B.mare > 5 ? '#bfe8ff' : '#ffb070', ring: 1 }); poeira(f.x, s, 6, B.mare > 5 ? '#d8f0ff' : '#e8cc8a'); let prot = false; for (const b of barris) if (b.hp > 0 && Math.abs(f.x - b.x) < 18) { b.hp--; prot = true; if (b.hp <= 0) b.resp = 7; } if (!prot) { if (Math.abs(P.x - f.x) < 21 && P.y > s - 44) hurt(); afunda(f.x); } } continue; }
        if (f.k === 'ancora') { f.t += dt; const chaoA = GY - 6;
          if (f.st === 0) { if (f.t > .55) { f.y += (520 + f.t * 300) * dt; if (Math.abs(P.x - f.x) < 17 && P.y > f.y - 14 && P.y - 30 < f.y + 14) hurt(); if (f.y >= chaoA) { f.y = chaoA; f.st = 1; f.t = 0; wob = .3; E.noiseHit(.5, .4, 150); poeira(f.x, GY, 8); afunda(f.x); for (const b of barris) if (b.hp > 0 && Math.abs(f.x - b.x) < 20) { b.hp = 0; b.resp = 7; } } } }
          else if (f.st === 1) { if (f.t > .6) { f.st = 2; f.t = 0; E.tone(90, 1.1, .06, 'sawtooth', null, 0, 0, 150); } }
          else { f.x += f.puxa * (110 + f.t * 90) * dt; if (Math.random() < .5) poeira(f.x - f.puxa * 10, GY, 1); if (Math.abs(P.x - f.x) < 17 && P.y > GY - 24) hurt(); if (f.x < -30 || f.x > W + 30) f.life = 0; }
          continue; }
        if (f.k === 'aviso') { if (f.life <= 0 && f.then) f.then(); continue; }
        if (f.k === 'mira') {
          f.t += dt; if (f.t < 0) continue;
          if (f.t < f.segue) f.x += (P.x - f.x) * Math.min(1, dt * 5);
          else if (f.t >= f.segue + f.cai) {
            f.life = 0; E.noiseHit(.35, .3, 180); wob = .15; fx.push({ x: f.x, y: GY - 8, t: .35, c: '#ffb070', ring: 1 });
            let protegido = false; for (const b of barris) if (b.hp > 0 && Math.abs(f.x - b.x) < 14) { b.hp--; protegido = true; if (b.hp <= 0) b.resp = 7; }
            if (!protegido && Math.abs(P.x - f.x) < 22 && P.y > GY - 48) hurt();
          }
          continue;
        }
        if (f.k === 'rola') { f.t += dt; f.y = GY - 8 - Math.abs(Math.sin(f.t * f.bf)) * f.bh; }
        if (f.k === 'marujo') { f.ph += dt * 10; }
        if (f.home > 0) { f.home -= dt; const dx = P.x - f.x, dy = P.y - 14 - f.y, d = Math.hypot(dx, dy) || 1; f.vx += dx / d * 260 * dt; f.vy += dy / d * 260 * dt; const v = Math.hypot(f.vx, f.vy); if (v > 150) { f.vx *= 150 / v; f.vy *= 150 / v; } }
        if (f.k === 'ave') { f.ph += dt * 4; f.y += Math.cos(f.ph) * 40 * dt; }
        if (f.g) f.vy += f.g * dt;
        f.x += (f.vx || 0) * dt; f.y += (f.vy || 0) * dt;
        if (f.k === 'pena' && f.y > GY + 4 && f.vy > 0) f.life = 0;
        if (f.k === 'rede' && f.y > GY - 6) { f.y = GY - 6; f.vx = 0; f.vy = 0; f.g = 0; f.life = Math.min(f.life, .6); }
        if (COL && (f.bala || f.k === 'rola')) for (const b of barris) if (b.hp > 0 && Math.abs(f.x - b.x) < 13 && f.y > topo(b) - 4) { f.life = 0; b.hp--; if (b.hp <= 0) b.resp = 7; fx.push({ x: b.x, y: topo(b), t: .3, c: '#c8a070', ring: 1 }); E.noiseHit(.2, .15, 500); }
        if (f.life <= 0) continue;
        const hit = f.k === 'onda' ? Math.abs(f.x - P.x) < 12 && P.y > GY - 18 : Math.abs(f.x - P.x) < f.r + 6 && Math.abs(f.y - (P.y - 12)) < f.r + 11;
        if (hit && f.k === 'rede') { if (P.inv <= 0 && !(P.preso > 0)) { P.preso = 1.8; say('PRESO NA REDE! Aperte PULAR', 1.4); E.noiseHit(.3, .2, 700); } f.life = 0; continue; }
        if (hit) { if (f.pink && !P.ground && P.jumpT > 0 && tryParry()) continue; hurt(); }
      }
      foes = foes.filter(f => f.life > 0 && f.x > -40 && f.x < W + 40);
      // contato com ele, a bicada e o redemoinho
      if (ilus) { /* silhueta não machuca: dá para ficar perto e escutar */ } else if (RATA ? R.contato() : Math.abs(P.x - B.x) < (B.spin > .5 ? 34 : naFrente() ? 26 : 40) && P.y > B.y - (B.spin > .5 ? 60 : 150) && P.y - 30 < B.y) hurt();   // quando ele pula por cima, só pega se encostar
      if (B.neck > .3) { const tip = B.x + B.dir * (40 + B.neck * (W - 230)), hy = B.atk && B.atk.alto ? GY - 62 : GY - 22; if (Math.min(tip, B.x + B.dir * 30) < P.x && P.x < Math.max(tip, B.x + B.dir * 30) && Math.abs(P.y - 14 - hy) < 16) hurt(); }
      for (const f of fx) if (f.po) { f.x += f.vx * dt; f.y += f.vy * dt; f.vy += 90 * dt; }
      fx = fx.filter(f => (f.t -= dt) > 0);
      if (B.hp <= 0) { E.perigo(null); if (RATA) S.flags.lutaRata = { nota: notaFinal(), tempo: Math.round(stats.t), tentativas: tries + 1 }; else if (COL) S.flags.lutaColombo = { nota: notaFinal(), tempo: Math.round(stats.t), tentativas: tries + 1 }; else S.flags.luta = { nota: notaFinal(), tempo: Math.round(stats.t), tentativas: tries + 1 }; !COL && !RATA && E.conquista && (E.conquista('nocaute'), stats.parry >= 5 && E.conquista('parry'), nota() === 'S' && E.conquista('nota_s')); state = 'ganhou'; stT = 0; ilus = null; B.y = GY; B.spin = B.neck = B.lean = 0; setTimeout(() => fim(), 8000); /* trava de segurança: sai do NOCAUTE mesmo se o laço parar */ foes = []; items = []; if (RATA) E.gritoOutro(.4); else if (!COL) E.scream(.3); else E.noiseHit(.6, .4, 300); E.sfx.chime(); E.tone(523, .4, .06, 'triangle', null, .4); E.tone(659, .4, .06, 'triangle', null, .6); E.tone(784, .9, .06, 'triangle', null, .8); }
    }
    function hurt() {
      if (P.inv > 0 || state !== 'luta') return;
      P.hp--; P.inv = 1.9; E.vibra && E.vibra(.5, 160); wob = .3; stats.hits++; E.noiseHit(.3, .3, 800); E.tone(160, .25, .08, 'square', null, 0, 0, 80);
      if (P.hp <= 0) { state = 'perdeu'; stT = 0; P.vx = 0; morto = E.derrota('luta', 2400); if (RATA) E.gritoOutro(.35); else E.scream(.35); }
    }
    function notaFinal() {
      let pts = 0;
      pts += stats.t < 80 ? 3 : stats.t < 120 ? 2 : 1;
      pts += Math.max(0, 3 - stats.hits);
      pts += Math.min(2, stats.parry);
      pts += Math.min(2, stats.supers * 2);
      return pts >= 9 ? 'S' : pts >= 7 ? 'A+' : pts >= 6 ? 'A' : pts >= 4 ? 'B' : 'C';
    }

    /* ---- desenho ---- */
    const bg = document.createElement('canvas');
    // a arena segue o formato da tela: 270 de altura (ou mais, em tela quadrada) e a largura que couber. Com os botões na tela o chão sobe, para o polegar não cobrir você
    let formato = '';
    function medidas(zera) {
      const iw = Math.max(1, ov.clientWidth || innerWidth), ih = Math.max(1, ov.clientHeight || innerHeight), a = iw / ih, nW = Math.round(Math.max(480, 270 * a)), nH = Math.round(nW / a), nG = nH - (dedo() ? 72 : 38), f = nW + 'x' + nH + 'x' + nG; if (f === formato && !zera) return;
      const muda = f !== formato, kx = nW / W, dy = nG - GY; formato = f; W = nW; H = nH; GY = nG;
      const cs = getComputedStyle(ov.querySelector('.seg')), e = ih / H; SAFE = { l: parseFloat(cs.paddingLeft) / e || 0, r: parseFloat(cs.paddingRight) / e || 0, t: (parseFloat(cs.paddingTop) || 0) / e + (/none|normal/.test(getComputedStyle(ov, '::before').content) ? 0 : 12 / e) };   // 12: o varal de luzes de Natal
      if (muda) { cv.width = bg.width = W * K_; cv.height = bg.height = H * K_; if (R) R.medidas(W, H, GY, kx, zera); const b = bg.getContext('2d'); b.setTransform(K_, 0, 0, K_, 0, 0); (RATA ? R.fundo : COL ? fundoMar : fundoCidade)(b); }
      if (muda && !zera && P) {   // girou o aparelho ou mudou a janela no meio da luta: tudo acompanha
        for (const o of [P, B, ...foes, ...shots, ...items, ...fx, ...barris, ...plats, ...(ilus ? ilus.l : [])]) { o.x *= kx; for (const c of ['x0', 'x1', 'y0', 'alvoY']) if (o[c] !== undefined) o[c] = c[0] === 'x' ? o[c] * kx : o[c] + dy; if (o.y !== undefined) o.y += dy; if (o.top !== undefined) o.top += dy; }
        if (navio) { navio.x *= kx; navio.alvo *= kx; } const A = B.atk; if (A) for (const c in A) if (/^(alvo\d*|x0|x1|cx)$/.test(c) && typeof A[c] === 'number') A[c] *= kx;
      }
    }
    function fundoMar(b) {   // a ilha dos Passarex, 1491: mar e o bando olhando de longe (a caravela é viva: desenhada em drawCena)
      const hz = horiz(), sk = b.createLinearGradient(0, 0, 0, hz + 30); sk.addColorStop(0, '#4a5a9a'); sk.addColorStop(.6, '#f29a6a'); sk.addColorStop(1, '#ffd08a'); b.fillStyle = sk; b.fillRect(0, 0, W, H);
      const sx = W * .25; for (const [r, a] of [[58, .12], [46, .2], [34, 1]]) { b.fillStyle = `rgba(255,230,160,${a})`; b.beginPath(); b.arc(sx, hz - 18, r, 0, 7); b.fill(); }
      b.fillStyle = '#3a6a9a'; b.fillRect(0, hz, W, H - hz); b.fillStyle = 'rgba(255,220,150,.35)'; for (let y = hz + 2; y < GY - 12; y += 5) b.fillRect(sx - 26 + (y * 7 % 11), y, 40 - (y * 3 % 14), 1.5);
      const ix = W * .47, iy = hz + 8; b.fillStyle = '#d8bc7a'; b.beginPath(); b.ellipse(ix, iy, 64, 7, 0, Math.PI, 0); b.fill(); b.fillStyle = '#2e6a3a'; b.beginPath(); b.ellipse(ix + 18, iy - 6, 22, 6, 0, Math.PI, 0); b.fill();
      for (const [x, y] of [[-38, -2], [-22, -3], [-8, -4], [8, -4], [26, -3], [40, -2]]) { b.save(); b.translate(ix + x, iy + y); b.scale(.016, .016); window.drawPassarex(b, 1.6, {}); b.restore(); }
      b.fillStyle = '#e8cc8a'; b.beginPath(); b.moveTo(0, GY - 9); for (let x = 0; x <= W; x += 8) b.lineTo(x, GY - 10 + Math.sin(x * .05) * 1.6); b.lineTo(W, H); b.lineTo(0, H); b.fill();
      const pl = [[30, 120], [78, 96], [W - 30, 110]]; if (W > 560) pl.push([W - 74, 88]); for (const [x, h] of pl) { b.strokeStyle = '#6a4a2a'; b.lineWidth = 5; b.beginPath(); b.moveTo(x, GY); b.quadraticCurveTo(x + 10, GY - h / 2, x + 4, GY - h); b.stroke(); b.fillStyle = '#2e6a3a'; for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; b.beginPath(); b.ellipse(x + 4 + Math.cos(a) * 14, GY - h + Math.sin(a) * 5, 16, 4, a, 0, 7); b.fill(); } }
      b.fillStyle = '#d8bc7a'; b.fillRect(0, GY, W, H - GY); b.fillStyle = '#c8ac6a'; for (let x = 0; x < W; x += 6) b.fillRect(x, GY, 3, 2); b.fillStyle = '#b89a5a'; b.fillRect(0, GY + 10, W, 8); b.fillStyle = '#c4a868'; for (let i = 0; i < W * (H - GY) / 130; i++) b.fillRect((i * 97) % W, GY + 4 + (i * 53) % Math.max(1, H - GY - 6), 3, 1);
    }
    function fundoCidade(b) {
      const sk = b.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, '#3a2a52'); sk.addColorStop(.6, '#c86a5a'); sk.addColorStop(1, '#f2b07a'); b.fillStyle = sk; b.fillRect(0, 0, W, H);
      const CX = W * .567; b.fillStyle = 'rgba(255,208,138,.18)'; b.beginPath(); b.arc(CX + 28, GY - 82, 58, 0, 7); b.fill(); b.fillStyle = '#ffd08a'; b.beginPath(); b.arc(CX + 28, GY - 82, 40, 0, 7); b.fill();
      b.fillStyle = 'rgba(58,36,64,.55)'; for (let x = -10; x < W; x += 26) { const h = 22 + (x * 13 % 23 + 23) % 23; b.fillRect(x, GY - h, 24, h); }   // a cidade lá atrás
      // a catedral de Naviraí no contraluz: abas em tenda até a cruz, e o campanário de duas colunas
      const arcoB = (w, h, t) => [CX + Math.sign(t) * w * Math.pow(Math.abs(t), 1.6), GY - h * Math.pow(1 - Math.abs(t), 1.2)];
      for (let k = 3; k >= 0; k--) { const w = 58 + k * 10, h = 150 - k * 19; b.fillStyle = k % 2 ? '#2a1e30' : '#33243a'; b.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = arcoB(w, h, i / 20 - 1); i ? b.lineTo(x, y) : b.moveTo(x, y); } b.fill(); }
      b.strokeStyle = '#4a3650'; b.lineWidth = 1; for (let k = 0; k < 4; k++) { const w = 58 + k * 10, h = 150 - k * 19; b.beginPath(); for (let i = 0; i <= 40; i++) { const [x, y] = arcoB(w, h, i / 20 - 1); i ? b.lineTo(x, y) : b.moveTo(x, y); } b.stroke(); }
      b.fillStyle = '#2a1e30'; b.fillRect(CX - 1, GY - 170, 3, 22); b.fillRect(CX - 7, GY - 163, 15, 3);
      const TX = CX - 86; b.fillRect(TX, GY - 140, 4, 140); b.fillRect(TX + 14, GY - 140, 4, 140); for (let y = GY - 130; y < GY - 10; y += 24) b.fillRect(TX, y, 18, 3);
      b.fillStyle = '#ffd08a'; for (let y = GY - 130; y < GY - 10; y += 24) b.fillRect(TX + 8, y + 5, 2, 2);
      b.fillStyle = '#2a1e30'; const ar = [[40, 30], [110, 22], [175, 30], [W - 80, 28], [W - 25, 24]]; for (let x = CX + 130; x < W - 110; x += 62) ar.push([x, 21 + x % 9]); for (const [x, q] of ar) { b.fillRect(x - 3, GY - 40, 6, 40); b.beginPath(); b.arc(x, GY - 50, q, 0, 7); b.fill(); b.beginPath(); b.arc(x - q * .7, GY - 42, q * .6, 0, 7); b.arc(x + q * .7, GY - 44, q * .6, 0, 7); b.fill(); }
      b.fillRect(135, GY - 34, 34, 4); b.beginPath(); b.moveTo(130, GY - 34); b.lineTo(152, GY - 52); b.lineTo(174, GY - 34); b.fill(); b.fillRect(137, GY - 30, 3, 30); b.fillRect(164, GY - 30, 3, 30);
      b.fillStyle = '#5a7a3a'; b.fillRect(0, GY, W, H - GY); b.fillStyle = '#4a6a30'; for (let x = 0; x < W; x += 6) b.fillRect(x, GY, 3, 2);
      b.fillStyle = '#8a7a60'; b.fillRect(0, GY + 10, W, 8); b.fillStyle = '#4a6a30'; for (let i = 0; i < W * (H - GY) / 160; i++) b.fillRect((i * 89) % W, GY + 20 + (i * 47) % Math.max(1, H - GY - 20), 4, 1.5);
    }
    function drawFeather(f) {
      if (COL) {   // balas de canhão e de mosquete (as rosas dá pra rebater)
        const r = f.bala ? 7 : 4.5; g.fillStyle = f.pink ? '#ff8fb1' : '#1a1418'; g.beginPath(); g.arc(f.x, f.y, r, 0, 7); g.fill();
        g.fillStyle = f.pink ? '#fff' : '#6a6070'; g.fillRect(f.x - r * .4, f.y - r * .5, 2, 2); return;
      }
      const a = Math.atan2(f.vy || 0, f.vx || -1);
      g.save(); g.translate(f.x, f.y); g.rotate(a);
      g.fillStyle = f.pink ? '#ff8fb1' : '#1a1220'; g.beginPath(); g.ellipse(0, 0, 11, 4, 0, 0, 7); g.fill();
      g.fillStyle = '#f4e2a8'; g.fillRect(-12, -1, 4, 2); g.strokeStyle = f.pink ? '#fff' : '#6a5a7a'; g.lineWidth = 1; g.beginPath(); g.moveTo(-11, 0); g.lineTo(11, 0); g.stroke();
      g.restore();
    }
    function drawBird(f) {
      g.save(); g.translate(f.x, f.y);
      g.fillStyle = f.pink ? '#ff8fb1' : '#2a1e30'; g.beginPath(); g.ellipse(0, 0, 7, 5, 0, 0, 7); g.fill();
      const w = Math.sin(f.ph * 3) * 5; g.beginPath(); g.moveTo(-2, 0); g.lineTo(3, -6 - w); g.lineTo(6, 0); g.fill();
      g.fillStyle = '#f4e2a8'; g.fillRect(-5, -2, 2, 2); g.fillStyle = '#f0a040'; g.fillRect(-9, 0, 3, 2);
      g.restore();
    }
    // o assobio no ar: arcos que andam com uma nota no meio. Rosa dá para rebater; o anel mostra onde é o vão
    const nota = (x, y, c, e = 1) => { g.fillStyle = c; g.beginPath(); g.ellipse(x - 2 * e, y + 4 * e, 3.2 * e, 2.4 * e, -.4, 0, 7); g.fill(); g.fillRect(x + .4 * e, y - 6 * e, 1.6 * e, 10 * e); g.fillRect(x + .4 * e, y - 6 * e, 5 * e, 2.4 * e); };
    function drawSom(f) {
      if (f.traj === 'anel') { const a0 = f.baixo ? -Math.PI - .2 : .2, a1 = f.baixo ? .2 : Math.PI - .2; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.strokeStyle = `rgba(255,242,214,${.95 - k * .3})`; g.beginPath(); g.arc(f.x, f.y, Math.max(1, f.R - k * 5), a0, a1); g.stroke(); } g.strokeStyle = 'rgba(122,255,216,.4)'; g.lineWidth = 2; g.setLineDash([4, 6]); g.beginPath(); g.arc(f.x, f.y, f.R, a1, a0 + Math.PI * 2); g.stroke(); g.setLineDash([]);
        if (f.t < 1.1) { g.fillStyle = '#7affd8'; g.font = LETRA(12); g.textAlign = 'center'; g.fillText(f.baixo ? 'fique no chão' : 'pule!', P.x, P.y - 46); } return; }
      const c = f.pink ? '#ff8fb1' : { reta: '#fff2d6', seno: '#9fd8ff', quica: '#ffd23a', volta: '#b8f0a0' }[f.traj], d = f.traj === 'volta' ? f.d * Math.sign(Math.cos(Math.min(1, f.t / (2.7 * Math.sqrt(LONGO()))) * Math.PI) || 1) : f.d;
      g.strokeStyle = c; g.lineWidth = 2.4; for (let k = 0; k < 3; k++) { g.globalAlpha = 1 - k * .28; g.beginPath(); const x = f.x - d * k * 6; g.arc(x - d * 7, f.y, 11 - k * 2, d > 0 ? -1 : Math.PI - 1, d > 0 ? 1 : Math.PI + 1); g.stroke(); } g.globalAlpha = 1; nota(f.x - d * 9, f.y - 1 + Math.sin(f.t * 14) * 1.5, c, .85);
    }
    function drawYou() {
      const chaoS = Math.min(GY, P.on ? P.on.top : GY); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(P.x, (P.ground ? P.y : chaoS) + 2, 9 - Math.min(5, (chaoS - P.y) * .04), 3, 0, 0, 7); g.fill();
      const at = K.F && !(P.preso > 0) && state === 'luta'; heroi.desenha(g, P, { dt: dtD, estado: state, stT, mira: mira.ativa ? mira : { x: P.face, y: 0 }, atirando: at, cor: P.gun ? '#b8e05a' : '#f2a6c8' });
      if (P.cards >= 5) { g.strokeStyle = `rgba(255,143,177,${.4 + .4 * Math.sin(stT * 10)})`; g.lineWidth = 2; for (let i = 0; i < 3; i++) { const q = (stT * 1.4 + i / 3) % 1; g.globalAlpha = 1 - q; g.beginPath(); g.ellipse(P.x, P.y - q * 38, 13, 4, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; }
      if (COL && B.folego < 1) { g.fillStyle = '#000a'; g.fillRect(P.x - 15, P.y - 52, 30, 5); g.fillStyle = B.folego < .35 ? '#ff5d4e' : '#9fd8ff'; g.fillRect(P.x - 14, P.y - 51, 28 * Math.max(0, B.folego), 3); }
    }
    // a caravela, no fundo: balança na água, anda, abre as escotilhas e cospe fogo
    function drawNavio() {
      const n = navio, t = B.t, y = NY() + Math.sin(t * 1.3) * 1.6; g.save(); g.translate(n.x, y); g.rotate(Math.sin(t * 1.1) * .025); g.scale(1.15, 1.15);
      g.fillStyle = '#3a2418'; g.beginPath(); g.moveTo(-56, -4); g.lineTo(-44, -2); g.lineTo(38, -2); g.lineTo(44, -14); g.lineTo(60, -14); g.lineTo(50, 14); g.lineTo(-44, 14); g.closePath(); g.fill(); g.fillStyle = '#5a3a24'; g.fillRect(-48, 1, 98, 2); g.fillStyle = '#c9a24a'; g.fillRect(44, -11, 12, 2);
      g.fillStyle = '#3a2418'; g.fillRect(-20, -72, 3, 72); g.fillRect(16, -84, 3, 84); g.save(); g.translate(-54, -4); g.rotate(-.5); g.fillRect(-22, -1, 24, 2); g.restore();
      const v = Math.sin(t * 1.6) * 2; for (const [x, yy, w, h] of [[-34, -66, 30, 26], [2, -78, 32, 32], [4, -42, 28, 24]]) { g.fillStyle = '#f2e6cc'; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.quadraticCurveTo(x + w - 7 - v, yy + h / 2, x + w, yy + h); g.lineTo(x, yy + h); g.quadraticCurveTo(x - 7 - v, yy + h / 2, x, yy); g.fill(); g.fillStyle = 'rgba(120,90,60,.18)'; g.fillRect(x, yy + h - 4, w, 4); }
      g.fillStyle = '#c8302c'; for (const [x, yy] of [[-22, -54], [14, -63]]) { g.fillRect(x - 5, yy, 11, 2.4); g.fillRect(x - .8, yy - 5, 2.6, 12); } g.beginPath(); g.moveTo(18, -84); g.lineTo(30 + v, -80); g.lineTo(18, -76); g.fill();
      for (let i = 0; i < 4; i++) { const x = -34 + i * 19 * .87, f = n.fogo.find(q => q.i === i); g.fillStyle = '#120c0a'; g.fillRect(x, 4, 7, 6); g.fillStyle = '#6a4830'; g.fillRect(x, 4 - 6 * n.portas, 7, 6 - 4 * n.portas); if (n.portas > .5) { g.fillStyle = '#2a2a30'; g.beginPath(); g.arc(x + 3.5, 7.5, 2.6, 0, 7); g.fill(); } if (f) { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x + 3.5, 8, 9 * f.t / .22 + 2, 0, 7); g.fill(); g.fillStyle = '#fff2d6'; g.beginPath(); g.arc(x + 3.5, 8, 5 * f.t / .22, 0, 7); g.fill(); } }
      g.restore(); g.fillStyle = 'rgba(90,138,186,.9)'; g.fillRect(n.x - 62, y + 13, 122, 6); g.fillStyle = '#bfe0f4'; for (let i = 0; i < 8; i++) g.fillRect(n.x - 60 + i * 15 + Math.sin(t * 3 + i) * 3, y + 13 + (i % 2), 8, 1.2);
    }
    function drawJangada(j) {
      if (j.fora > .5) return; g.save(); g.translate(j.x, j.top); g.rotate(j.incl || 0); if (j.fora > 0) g.globalAlpha = .4; for (let i = 0; i < 5; i++) { g.fillStyle = i % 2 ? '#9a6a3a' : '#8a5a2e'; g.beginPath(); g.ellipse(-20 + i * 10, 4.5, 5.6, 5, 0, 0, 7); g.fill(); g.strokeStyle = '#3a2414'; g.lineWidth = 1; g.stroke(); g.fillStyle = '#c89a62'; g.beginPath(); g.arc(-20 + i * 10, 4.5, 2, 0, 7); g.fill(); } g.fillStyle = '#b07c46'; g.fillRect(-j.w / 2, 0, j.w, 3); g.fillStyle = '#d8b880'; g.fillRect(-15, -1, 3, 10); g.fillRect(12, -1, 3, 10); g.restore();
    }
    function drawCena() {   // o que é vivo no cenário: nuvens, caravela, ondas do fundo, barris, jangadas e o cone da luneta
      if (RATA) return R.cena();
      const t = B.t || stT; g.fillStyle = COL ? 'rgba(255,236,214,.4)' : 'rgba(70,44,80,.45)'; for (let i = 0; i < 4; i++) { const x = ((i * 190 + t * (4 + i)) % (W + 160)) - 80, y = 34 + i * 17; g.beginPath(); g.ellipse(x, y, 40, 5, 0, 0, 7); g.ellipse(x + 16, y - 4, 22, 5, 0, 0, 7); g.fill(); }
      if (!COL) { g.fillStyle = '#ffd08a'; for (let i = 0; i < 4; i++) if (Math.sin(t * .7 + i * 2.3) > -.6) g.fillRect(W * .567 - 6 + (i % 2) * 9, GY - 22 - (i >> 1) * 12, 4, 6); return; }
      drawNavio(); const hz = horiz(); g.fillStyle = '#5a8aba'; for (let k = 0; k < 5; k++) for (let x = -20; x < W; x += 34) g.fillRect(x + (k % 2) * 16 + Math.sin(t * (1 + k * .2) + x) * 5, hz + 5 + k * 9, 10 + k * 2, 1.4);
      for (const b of barris) { if (b.hp <= 0) continue; const y = topo(b); g.fillStyle = '#7a4a24'; g.fillRect(b.x - 12, y, 24, 28); g.fillStyle = '#5a3418'; g.fillRect(b.x - 12, y + 6, 24, 3); g.fillRect(b.x - 12, y + 19, 24, 3); g.fillStyle = '#9a6a3a'; g.fillRect(b.x - 10, y + 1, 4, 26); if (b.hp < 3) { g.strokeStyle = '#2a1a10'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(b.x - 4, y + 2); g.lineTo(b.x + 2, y + 12); g.lineTo(b.x - 2, y + 20); g.stroke(); } }
      for (const j of plats) drawJangada(j);
      if (B.atk && B.atk.k === 'luneta' && B.atk.cx !== undefined) { const ox = B.x + B.dir * 30, oy = B.y - 131, cx = B.atk.cx; g.fillStyle = B.atk.viu ? 'rgba(255,60,40,.28)' : 'rgba(255,240,140,.22)'; g.beginPath(); g.moveTo(ox, oy); g.lineTo(cx - 30, GY); g.lineTo(cx + 30, GY); g.closePath(); g.fill(); }
    }
    function drawAgua() {
      if (!COL) return; if (B.mare > .5) { const y = GY - B.mare, t = B.t;
        g.fillStyle = 'rgba(60,120,190,.5)'; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W + 8; x += 8) g.lineTo(x, y + Math.sin(t * 2.1 + x * .03) * 3 * Math.min(1, B.mare / 15)); g.lineTo(W + 8, GY + 14); g.lineTo(0, GY + 14); g.fill();
        g.strokeStyle = 'rgba(215,240,255,.85)'; g.lineWidth = 1.6; g.beginPath(); for (let x = 0; x <= W + 8; x += 8) { const v = y + Math.sin(t * 2.1 + x * .03) * 3 * Math.min(1, B.mare / 15); x ? g.lineTo(x, v) : g.moveTo(x, v); } g.stroke(); g.fillStyle = 'rgba(200,235,255,.5)'; for (let x = 0; x < W; x += 22) g.fillRect(x + Math.sin(t * 2 + x) * 6, y + 7 + (x % 3) * 5, 9, 1.2);
      } else { g.fillStyle = 'rgba(200,235,255,.6)'; g.fillRect(0, GY + 12 + Math.sin(B.t * 1.4) * 2, W, 1.5); }
    }
    const alerta = (x, y, t2, c = '#ff5d4e') => { g.fillStyle = '#241726'; g.font = LETRA(26); g.textAlign = 'center'; g.fillText('!', x + 1, y + 1); g.fillStyle = c; g.fillText('!', x, y + Math.sin(B.t * 18)); if (t2) { g.font = LETRA(12); g.fillStyle = '#241726'; g.fillText(t2, x + 1, y + 12); g.fillStyle = c; g.fillText(t2, x, y + 11); } };
    /* o corpo do Passarex: a pose sai do ataque que ele está fazendo */
    function drawPx() {
      const a = B.atk, k = a ? a.k : '', c = corpo, d = dtD, ko = state === 'ganhou', per = state === 'perdeu', sil = phase() === 3 && !ko ? 1 : 0, mv = c.x === null ? 0 : B.x - c.x; c.x = B.x; let expr = sil ? 'foco' : B.ph === 2 ? 'bravo' : 'neutro', ae = .04, ad = .04, en = 0, cr = 0, cx = 0, cy = 0, torce = Math.sin(B.t * 1.6) * .012, v = 12, sobe = 0;
      const anda = Math.abs(mv) > .3 && B.y >= GY - 2 && k !== 'giro'; c.anda = suave(c.anda, anda ? 1 : 0, d, 10); c.fase += Math.abs(mv) * .16;
      if (state === 'intro') { expr = Math.sin(stT * 2.4) > .4 ? 'assobio' : 'neutro'; cr = Math.sin(stT * 2) * .05; }
      if (k === 'chuva') { const u = a.t < .9; ae = ad = u ? 1.75 + Math.sin(a.t * 22) * .1 : 1.1 + Math.sin(B.t * 13) * .35; expr = 'grito'; cy = u ? -8 : 0; sobe = u ? -6 : 0; }
      else if (k === 'rajada') { const q = (a.t - .4) / (phase() === 3 ? .45 : .7) % 1; ae = a.t < .4 ? 1.1 : 1.15 - q * .9; ad = .3; expr = 'bravo'; torce = a.t < .4 ? .08 : -.05; v = 20; }
      else if (k === 'bicada') { const tt = a.t % 1.25; expr = 'foco'; if (tt < .6) { ae = ad = .5 + tt; cy = -10 * tt; cr = .12; } else { ae = ad = 1; } v = 18; }
      else if (k === 'leque') { ae = ad = a.t < .5 ? -.02 : a.t < .8 || (a.t > 1.2 && a.t < 1.5) ? 1.6 : .5; expr = a.t < .5 ? 'foco' : 'grito'; v = 22; sobe = a.t < .5 ? 8 : -4; }
      else if (k === 'fiu' || k === 'assobio') { expr = B.puff > 0 || (k === 'assobio' && a.t % .8 < .5) ? 'assobio' : expr; ae = ad = .28 + B.puff * .4; cr = -.08 + Math.sin(B.t * 9) * .05; cx = -B.puff * 10; }
      else if (k === 'mergulho') { if (a.t < 1.2) { ae = ad = 1.15 + Math.sin(B.t * 20) * .6; en = 1; expr = 'bravo'; cr = Math.max(-.3, Math.min(.3, (P.x - B.x) * -.003 * B.dir)); v = 30; } else if (a.t < 1.6) { ae = ad = 1.9; en = 1; expr = 'grito'; v = 30; } else { ae = ad = .4; expr = 'bravo'; } }
      else if (k === 'passarinhos') { ae = .1; ad = .1; ae = 1.5 + Math.sin(B.t * 12) * .2; expr = 'assobio'; cr = .1; }
      else if (k === 'virada') { ae = ad = 1.3 + Math.sin(B.t * 22) * .5; en = a.t > .3 && a.t < 1 ? 1 : 0; expr = 'grito'; v = 30; }
      else if (k === 'teleguiada') { ae = ad = .9 + Math.sin(B.t * 6) * .15; expr = 'foco'; cr = Math.sin(B.t * 5) * .06; }
      if (B.tonto > 0) { expr = 'tonto'; cr = Math.sin(B.t * 5) * .2; cx = Math.sin(B.t * 5) * 8; ae = ad = .25 + Math.sin(B.t * 9) * .08; torce = Math.sin(B.t * 4) * .06; }
      if (c.dor > 0 && expr !== 'grito' && expr !== 'tonto') { expr = 'dor'; cx += 5; cr -= .07; } if (per) { expr = 'assobio'; ae = ad = .5 + Math.sin(stT * 10) * .3; cy = Math.abs(Math.sin(stT * 6)) * -9; } if (ko) { expr = 'ko'; ae = ad = 1.2; en = 0; cr = .2; torce = 0; }
      c.asaE = suave(c.asaE, ae, d, v); c.asaD = suave(c.asaD, ad, d, v); c.encolhe = suave(c.encolhe, en, d, 14); c.r = suave(c.r, cr, d, 12); c.cx = suave(c.cx, cx, d, 12); c.cy = suave(c.cy, cy, d, 12);
      c.vira = suave(c.vira, 1, d, 9); if (c.dir !== B.dir) { c.dir = B.dir; c.vira = -.6; }   // vira de lado girando, sem trocar de uma vez
      const olhaX = Math.max(-1, Math.min(1, (P.x - B.x) / 120)) * (B.dir > 0 ? -1 : 1), olhaY = Math.max(-1, Math.min(1, (P.y - 14 - (B.y - 124)) / 110)), q = Math.sin(c.fase) * c.anda, y = B.y + Math.sin(B.t * 3) * (en ? 2 : .8) - Math.abs(q) * 4;
      const o = { t: B.t + (state === 'intro' ? stT : 0), dir: B.dir, sil, expr, asaE: c.asaE, asaD: c.asaD, encolhe: c.encolhe, pE: q * .42 - c.encolhe * .3, pD: -q * .42 + c.encolhe * .3, dE: -Math.max(0, Math.cos(c.fase)) * 16 * c.anda, dD: -Math.max(0, -Math.cos(c.fase)) * 16 * c.anda, puff: Math.max(0, B.puff), cab: { r: c.r, x: c.cx, y: c.cy }, torce, olhaX, olhaY, flash: B.flash > 0, lean: (B.dir > 0 ? -1 : 1) * B.lean, sobe, ex: c.vira < 0 ? -Math.max(.15, -c.vira) : Math.max(.15, c.vira), ey: 1 };
      if (!en || ko) { g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(B.x, GY + 2, 34, 5, 0, 0, 7); g.fill(); } else { g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(B.x, GY + 2, 24, 4, 0, 0, 7); g.fill(); }
      if (ilus) {   // as silhuetas: iguais na forma; só o assobio entrega
        for (const [i, l] of ilus.l.entries()) { if (!l.on || l.ap <= 0) continue; const canta = l.nota > 0, dv = P.x < l.x ? -1 : 1, bal = Math.sin(B.t * 2 + i * 1.7);
          PXA.desenha(g, l.x, GY - (1 - l.ap) * 14 + bal * .8, { t: B.t + i, dir: dv, sil: 2, expr: canta ? 'assobio' : 'foco', asaE: canta ? .35 : .06, asaD: canta ? .35 : .06, puff: l.puff > 0 ? .8 : 0, cab: { r: canta ? Math.sin(B.t * 9) * .07 : bal * .02, x: 0, y: 0 }, flash: l.pisca > 0, alfa: Math.max(0, l.ap) * .94, olhaX: 0, olhaY: 0 });
          if (canta) { const u = 1 - l.nota / .95, x0 = l.x + dv * 20, y0 = GY - 112; g.globalAlpha = Math.min(1, l.nota * 3); g.lineWidth = 2.4;
            if (l.real) { for (const [q2, dd] of [[u * 1.7, 0], [u * 1.7 - .55, 1]]) if (q2 > 0 && q2 < 1.1) { g.strokeStyle = '#ffd23a'; g.beginPath(); g.arc(x0, y0, 8 + q2 * 26, dv > 0 ? -.8 : Math.PI - .8, dv > 0 ? .8 : Math.PI + .8); g.stroke(); nota(x0 + dv * (12 + q2 * 26), y0 - 10 - dd * 9 - q2 * 10, '#ffe97a'); } g.fillStyle = '#ffe97a'; g.font = LETRA(15); g.textAlign = 'center'; g.fillText('fiu fiu', l.x, Math.max(GY - 166, 66 + SAFE.t)); }
            else { g.strokeStyle = '#8a86a0'; g.beginPath(); for (let k2 = 0; k2 <= 14; k2++) g.lineTo(x0 + dv * k2 * (1 + u * 1.6), y0 + Math.sin(k2 * 1.9 + B.t * 20) * 5); g.stroke(); g.fillStyle = '#a8a4bc'; g.font = LETRA(15); g.textAlign = 'center'; g.fillText(i % 2 ? 'fiu... fom' : 'fio fiuu?', l.x, Math.max(GY - 166, 66 + SAFE.t)); } g.globalAlpha = 1; } }
        return; }
      if (B.spin > 0 && !ko) {   // se envolvendo nas asas: um redemoinho de penas
        const s = B.spin; g.save(); g.translate(B.x, y); g.scale(Math.cos(B.t * 22) * (1 - s * .3), 1 - s * .35); PXA.desenha(g, 0, 0, { ...o, dir: -1, ex: 1, asaE: 0, asaD: 0, lean: 0, expr: 'grito' }); g.restore();
        for (let i = 0; i < 12; i++) { const an = B.t * 14 + i * .55; g.fillStyle = i % 3 ? `rgba(20,14,26,${.75 * s})` : `rgba(122,74,154,${.6 * s})`; g.beginPath(); g.ellipse(B.x + Math.cos(an) * 34, y - 40 + Math.sin(an * 1.3) * 26 - (i % 4) * 9, 14, 5, an, 0, 7); g.fill(); } g.strokeStyle = `rgba(255,242,214,${.35 * s})`; g.lineWidth = 1.5; for (let i = 0; i < 3; i++) { g.beginPath(); g.ellipse(B.x, y - 14 - i * 30, 40 + i * 5, 7, 0, B.t * 16 + i, B.t * 16 + i + 3.6); g.stroke(); } return; }
      if (ko) { const q2 = Math.min(1, stT * 1.6), cai2 = B.x > W / 2 ? -1 : 1; g.save(); g.translate(B.x, GY + 6 - Math.sin(q2 * Math.PI) * 46); const cai = B.x > W / 2 ? -1 : 1; g.rotate(cai * q2 * 1.5); PXA.desenha(g, 0, 0, { ...o, lean: 0 }); g.restore(); for (let i = 0; i < 4; i++) { const an = stT * 4 + i * 1.57; g.fillStyle = '#ffe97a'; g.fillRect(B.x + cai2 * 118 + Math.cos(an) * 20, GY - 34 + Math.sin(an) * 7, 4, 4); } return; }
      if (B.neck > 0) {   // a bicada: o pescoço estica e a cabeça vai junto
        const hy = (a && a.alto ? -62 : -22), tip = -40 - B.neck * (W - 230); PXA.desenha(g, B.x, y, { ...o, semCabeca: B.neck > .12 }); g.save(); g.translate(B.x, GY); if (B.dir > 0) g.scale(-1, 1); if (B.neck > .12) PXA.bica(g, { x: -14, y: -104 }, { x: tip, y: hy }, { t: B.t, sil }); g.restore();
      } else PXA.desenha(g, B.x, y, o);
      if (k === 'bicada' && B.neck === 0 && a.t % 1.25 < .6) alerta(B.x + B.dir * 34, y - 168, a.alto ? 'fique no chão' : 'pule!');
      if (k === 'virada' && a.t < .3) alerta(B.x, y - 168); if (k === 'exposto') { g.fillStyle = '#ffe97a'; g.font = LETRA(15); g.textAlign = 'center'; g.fillText('DANO x2', B.x, y - 172 + Math.sin(B.t * 8) * 2); }
    }
    function drawColombo() {
      const a = B.atk, k = a ? a.k : '', c = corpo, d = dtD, ko = state === 'ganhou', mv = c.x === null ? 0 : B.x - c.x; c.x = B.x; let expr = B.ph > 1 ? 'bravo' : 'neutro', br = .35 + Math.sin(B.t * 1.8) * .06, co = .5, b2 = -.25, tor = 0, base = 0, item = null, lun = 0, cab = 0, ch = 0, v = 12;
      c.anda = suave(c.anda, Math.abs(mv) > .3 ? 1 : 0, d, 10); c.fase += Math.abs(mv) * .09;
      if (k === 'luneta') { lun = B.luneta > .5; br = .4 + B.luneta * 1.85; co = .5 + B.luneta * 1.1; expr = a.viu ? 'grito' : 'neutro'; cab = -.08; tor = .06 * B.luneta; }
      else if (k === 'estocada') { item = 'espada'; if (B.prep) { br = -.7; co = 1.5; tor = -.16; base = .25; expr = 'bravo'; } else { br = 1.5; co = .05; tor = .3; base = .75; expr = 'grito'; } v = 30; b2 = -1.1; }
      else if (k === 'rede') { const q = (a.t % .55) / .55; br = a.t < .45 ? -1.1 - a.t : 2.6 - q * 1.6; co = .3; tor = a.t < .45 ? -.14 : .12; expr = 'grito'; v = 20; }
      else if (k === 'rola' || k === 'bombardeio' || k === 'bordada') { item = 'aponta'; const u = a.t < .5; br = u ? 2.7 : 1.7 + Math.sin(B.t * 6) * .1; co = .05; expr = 'grito'; tor = u ? -.08 : .06; b2 = -.9; }
      else if (k === 'ancora') { br = 2.8 - Math.max(0, Math.sin(a.t * 3.3)) * 1.2; co = .1; item = 'aponta'; expr = 'riso'; }
      else if (k === 'marujos') { br = 2.2 + Math.sin(B.t * 9) * .4; co = .4; expr = 'grito'; b2 = -1.4; } else if (B.avisaMare > 0) { br = 2.3; b2 = -2.3; co = .1; expr = 'riso'; }
      if (state === 'intro') { br = 2.4 + Math.sin(stT * 5) * .3; co = .3; expr = 'riso'; }
      if (B.tonto > 0) { expr = 'tonto'; cab = Math.sin(B.t * 5) * .22; ch = 14 + Math.sin(B.t * 5) * 6; br = .2; b2 = -.2; tor = Math.sin(B.t * 3) * .05; } if (c.dor > 0 && expr !== 'grito' && expr !== 'tonto') { expr = 'dor'; ch = 10; cab -= .08; } if (state === 'perdeu') { expr = 'riso'; br = 2.4 + Math.sin(stT * 9) * .3; b2 = -2.4; } if (ko) { expr = 'ko'; ch = 60 * Math.min(1, stT); br = 2; b2 = -2; item = null; }
      c.braco = suave(c.braco, br, d, v); c.cotov = suave(c.cotov, co, d, v); c.braco2 = suave(c.braco2, b2, d, v); c.torso = suave(c.torso, tor, d, v); c.base = suave(c.base, base, d, v); c.r = suave(c.r, cab, d, 10); c.chapeu = suave(c.chapeu, ch, d, 12); c.vento = suave(c.vento, Math.min(1.1, Math.abs(mv) / Math.max(.001, d) / 700), d, 9); c.vira = suave(c.vira, 1, d, 12); if (c.dir !== B.dir) { c.dir = B.dir; c.vira = -.6; }
      const o = { t: B.t + (state === 'intro' ? stT : 0), dir: B.dir, expr, braco: c.braco, cotov: c.cotov, braco2: c.braco2, torso: c.torso, base: c.base, cabeca: c.r, chapeu: c.chapeu, vento: c.vento, item, luneta: lun, anda: c.anda * .5, fase: c.fase, flash: B.flash > 0, olhaX: Math.min(1, Math.abs(P.x - B.x) / 100), olhaY: Math.max(-1, Math.min(1, (P.y - 14 - (B.y - 128)) / 110)), ex: c.vira < 0 ? -Math.max(.15, -c.vira) : Math.max(.15, c.vira), ey: 1 };
      g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(B.x, GY + 2, 28, 4, 0, 0, 7); g.fill();
      if (ko) { const q = Math.min(1, stT * 1.6); g.save(); g.translate(B.x, GY + 4 - Math.sin(q * Math.PI) * 40); g.rotate((B.x > W / 2 ? -1 : 1) * q * 1.5); COLA.desenha(g, 0, 0, o); g.restore(); return; }
      if (k === 'estocada' && !B.prep && Math.abs(mv) > 2) for (let i = 1; i < 4; i++) COLA.desenha((g.globalAlpha = .28 - i * .07, g), B.x - mv * i * 1.4, B.y, o); g.globalAlpha = 1;
      COLA.desenha(g, B.x, B.y - Math.abs(Math.sin(c.fase)) * 2 * c.anda, o);
      if (B.prep) alerta(B.x, B.y - 160, 'use o DASH'); if (k === 'bordada' && a.t < .8) alerta(navio.x, NY() - 92);
      if (B.tonto > 0) { g.fillStyle = '#ffe9a8'; g.font = LETRA(20); g.textAlign = 'center'; g.fillText('?', B.x, B.y - 172 + Math.sin(B.t * 6) * 3); for (let i = 0; i < 4; i++) { const an = B.t * 4 + i * 1.57; g.fillRect(B.x + Math.cos(an) * 26 - 2, B.y - 160 + Math.sin(an) * 7, 4, 4); } }
    }
    const drawBoss = () => RATA ? R.desenha(state, stT, dtD, corpo.dor > 0) : COL ? drawColombo() : drawPx();
    const LETRA = s => `${Math.round(s * 1.12)}px VT323, monospace`;
    const coracao = (x, y, c) => { g.fillStyle = '#241726'; g.fillRect(x - 1, y, 11, 6); g.fillRect(x, y - 1, 4, 9); g.fillRect(x + 5, y - 1, 4, 9); g.fillRect(x + 2, y + 6, 5, 4); g.fillStyle = c; g.fillRect(x, y + 1, 9, 4); g.fillRect(x + 1, y, 3, 6); g.fillRect(x + 5, y, 3, 6); g.fillRect(x + 2, y + 5, 5, 2); g.fillRect(x + 3, y + 7, 3, 1); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(x + 2, y + 1, 2, 2); };
    function drawHud() {
      const cx = W / 2, larg = Math.min(300, W * .5), y0 = 9 + SAFE.t;
      g.fillStyle = '#241726'; g.fillRect(cx - larg / 2 - 2, y0 - 2, larg + 4, 11); g.fillStyle = '#4a3238'; g.fillRect(cx - larg / 2, y0, larg, 7); const kv = Math.max(0, B.hp / B.max); B.hpV = B.hpV === undefined || B.hpV < kv ? kv : suave(B.hpV, kv, dtD, 3); g.fillStyle = '#fff2d6'; g.fillRect(cx - larg / 2, y0, larg * B.hpV, 7); g.fillStyle = phase() === 3 ? '#c8302c' : '#f2c84a'; g.fillRect(cx - larg / 2, y0, larg * kv, 7); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(cx - larg / 2, y0, larg * kv, 2); g.fillStyle = '#241726'; for (const q of [.33, .66]) g.fillRect(cx - larg / 2 + larg * q, y0, 1.5, 7);
      const esc = (t, x, y, c) => { g.fillStyle = '#241726'; g.fillText(t, x + 1, y + 1); g.fillStyle = c; g.fillText(t, x, y); };
      g.font = LETRA(12); g.textAlign = 'center'; esc(RATA ? 'RATABRUMGA' : COL ? 'CRISTÓVÃO COLOMBO' : 'PASSAREX', cx, y0 + 19, '#fff');
      const em = dedo(), x0 = 10 + SAFE.l, y1 = em ? 10 + SAFE.t : H - 22; for (let i = 0; i < Math.max(0, P.hp); i++) coracao(x0 + i * 12, y1, P.hp > 1 ? '#ff5d6e' : Math.floor(stT * 6) % 2 ? '#ff5d4e' : '#a8303c');
      const x1 = em ? x0 : x0 + Math.max(6, P.hp) * 12 + 8, y2 = em ? y1 + 14 : y1 - 2; for (let i = 0; i < 5; i++) { const fill = Math.max(0, Math.min(1, P.cards - i)); g.fillStyle = '#241726'; g.fillRect(x1 + i * 12 - 1, y2 - 1, 11, 15); g.fillStyle = '#4a3646'; g.fillRect(x1 + i * 12, y2, 9, 13); g.fillStyle = fill >= 1 ? '#ff8fb1' : '#8a5a6a'; g.fillRect(x1 + i * 12, y2 + 13 * (1 - fill), 9, 13 * fill); if (fill >= 1) { g.fillStyle = '#fff'; g.fillRect(x1 + i * 12 + 3, y2 + 4, 3, 5); } }
      g.textAlign = 'left'; g.font = LETRA(13); esc(P.gun ? 'AZEDA' : 'DOCE', x1 + 66, y2 + 11, P.gun ? '#b8e05a' : '#f2a6c8');
      if (COL) { const mx = em ? x0 : W - 78 - SAFE.r, my = em ? y2 + 20 : H - 24; g.font = LETRA(11); esc('MARÉ', mx, my + 9, '#bfe8ff'); for (let i = 0; i < 3; i++) { g.fillStyle = '#241726'; g.fillRect(mx + 28 + i * 13, my - 1, 11, 12); g.fillStyle = i <= B.nivel ? (B.avisaMare > 0 && Math.floor(B.t * 8) % 2 ? '#fff' : '#5aa8e8') : '#33485e'; g.fillRect(mx + 29 + i * 13, my + 7 - i * 3.5, 9, 3 + i * 3.5); } }
    }
    function draw() {
      const agora = performance.now(); dtD = Math.min(.05, Math.max(0, (agora - (draw.t || agora)) / 1000)); draw.t = agora; if (draw.dt !== undefined) { dtD = draw.dt; draw.dt = undefined; } if (S.paused) dtD = 0;
      g.setTransform(K_, 0, 0, K_, 0, 0); g.imageSmoothingEnabled = false;
      const sh = wob > 0 && !S.paused ? (Math.random() - .5) * 8 * E.calma() : 0;
      g.drawImage(bg, sh, sh * .5, W, H); g.translate(sh, sh * .5);
      drawCena();
      drawBoss();
      for (const f of foes) {
        if (RATA && R.desenhaPerigo(f)) continue;
        if (f.k === 'aviso') { g.fillStyle = `rgba(255,60,60,${.35 + .3 * Math.sin(stT * 20)})`; g.beginPath(); g.ellipse(f.x, GY + 3, f.big ? 30 : 10, 3, 0, 0, 7); g.fill(); }
        else if (f.k === 'onda') { g.strokeStyle = '#fff2d6'; g.lineWidth = 3; const s = Math.sign(f.vx) || -1; for (let k = 0; k < 3; k++) { g.globalAlpha = 1 - k * .25; g.beginPath(); g.arc(f.x - s * k * 7, GY, 10 + k * 3, s < 0 ? Math.PI * .95 : -Math.PI * .5, s < 0 ? Math.PI * 1.5 : Math.PI * .05); g.stroke(); } g.globalAlpha = 1; }
        else if (f.k === 'som') drawSom(f);
        else if (f.k === 'ave') drawBird(f);
        else if (f.k === 'mira') { if (f.t < 0) continue; const trav = f.t >= f.segue, y = GY - 6 - B.mare; g.strokeStyle = trav ? '#ff3a2a' : 'rgba(255,90,60,.7)'; g.lineWidth = 2; g.beginPath(); g.arc(f.x, y, trav ? 10 : 14, 0, 7); g.stroke(); g.beginPath(); g.moveTo(f.x - 16, y); g.lineTo(f.x + 16, y); g.moveTo(f.x, y - 16); g.lineTo(f.x, y + 16); g.stroke();
          if (trav) { const k = (f.t - f.segue) / f.cai; g.fillStyle = '#1a1418'; g.beginPath(); g.arc(f.x, -10 + k * (GY - 4), 7, 0, 7); g.fill(); } }
        else if (f.k === 'tiro3d') {   // vem do fundo: nasce pequena na escotilha e cresce até cair na faixa marcada
          const u = f.t / f.T, s = GY - B.mare, x = f.x0 + (f.x - f.x0) * u, y = f.y0 + (s - 6 - f.y0) * u - Math.sin(u * Math.PI) * 74, r = 1.5 + u * 7.5; g.fillStyle = `rgba(255,70,50,${.18 + .22 * u + .1 * Math.sin(f.t * 26)})`; g.beginPath(); g.ellipse(f.x, s + 2, 21, 4, 0, 0, 7); g.fill(); g.strokeStyle = '#ff5d4e'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(f.x, s + 2, 21 * (1.7 - u * .7), 4 * (1.7 - u * .7), 0, 0, 7); g.stroke();
          g.fillStyle = 'rgba(230,220,210,.35)'; for (let k = 1; k < 5; k++) { const v = Math.max(0, u - k * .045); g.beginPath(); g.arc(f.x0 + (f.x - f.x0) * v, f.y0 + (s - 6 - f.y0) * v - Math.sin(v * Math.PI) * 74, r * (1 - k * .15), 0, 7); g.fill(); } g.fillStyle = '#1a1418'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#7a7080'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .28, 0, 7); g.fill(); }
        else if (f.k === 'ancora') {
          if (f.st === 0 && f.t <= .55) { g.fillStyle = `rgba(255,60,60,${.35 + .3 * Math.sin(f.t * 40)})`; g.beginPath(); g.ellipse(f.x, GY - B.mare + 3, 18, 4, 0, 0, 7); g.fill(); alerta(f.x, GY - B.mare - 24); }
          const topoC = f.st === 2 ? { x: f.x + f.puxa * 120, y: GY - 150 } : { x: f.x, y: -12 }, y = f.st === 0 && f.t <= .55 ? -30 : f.y; g.strokeStyle = '#2a2a30'; g.lineWidth = 3; g.setLineDash([5, 3]); g.beginPath(); g.moveTo(topoC.x, topoC.y); g.lineTo(f.x, y - 16); g.stroke(); g.setLineDash([]);
          g.save(); g.translate(f.x, y); g.rotate(f.st === 2 ? f.puxa * .5 : 0); g.strokeStyle = '#16161a'; g.lineCap = 'round'; for (const [c, w] of [['#16161a', 7], ['#5a626c', 4]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(0, -15); g.lineTo(0, 9); g.moveTo(-8, -9); g.lineTo(8, -9); g.moveTo(-14, -1); g.quadraticCurveTo(-11, 10, 0, 10); g.quadraticCurveTo(11, 10, 14, -1); g.stroke(); g.beginPath(); g.arc(0, -18, 3.5, 0, 7); g.stroke(); } g.lineCap = 'butt'; g.restore(); }
        else if (f.k === 'rede') { g.strokeStyle = '#d8c090'; g.lineWidth = 1; for (let i = -12; i <= 12; i += 6) { g.beginPath(); g.moveTo(f.x + i, f.y - 12); g.lineTo(f.x + i, f.y + 12); g.stroke(); g.beginPath(); g.moveTo(f.x - 12, f.y + i); g.lineTo(f.x + 12, f.y + i); g.stroke(); } g.fillStyle = '#8a6a3a'; for (const [dx, dy] of [[-12, -12], [12, -12], [-12, 12], [12, 12]]) g.fillRect(f.x + dx - 2, f.y + dy - 2, 4, 4); }
        else if (f.k === 'marujo') { const x = f.x, y = f.y + 12, pe = Math.sin(f.ph) * 3; g.fillStyle = '#2a3a6a'; g.fillRect(x - 5 + pe, y - 9, 4, 9); g.fillRect(x + 1 - pe, y - 9, 4, 9); g.fillStyle = '#f2f2f2'; g.fillRect(x - 6, y - 21, 12, 12); g.fillStyle = '#2a4a9a'; for (let k = 0; k < 3; k++) g.fillRect(x - 6, y - 19 + k * 4, 12, 1.5); g.fillStyle = '#e0b08a'; g.beginPath(); g.arc(x, y - 26, 5, 0, 7); g.fill(); g.fillStyle = '#c8302c'; g.fillRect(x - 5, y - 32, 10, 3); g.strokeStyle = '#d8c090'; g.lineWidth = 1; g.strokeRect(x + (f.vx > 0 ? 5 : -13), y - 22, 8, 8); }
        else drawFeather(f);
      }
      for (const it of items) { g.fillStyle = 'rgba(255,210,58,.25)'; g.beginPath(); g.arc(it.x, it.y, 11 + Math.sin(stT * 6) * 2, 0, 7); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(it.x, it.y, 6 + Math.sin(stT * 6), 0, 7); g.fill(); g.fillStyle = '#3a6a2a'; g.fillRect(it.x - 1, it.y - 9, 3, 4); }
      for (const s of shots) {
        if (s.sup) { g.fillStyle = 'rgba(255,93,138,.85)'; g.beginPath(); g.arc(s.x, s.y, 24 + Math.sin(stT * 30) * 3, 0, 7); g.fill(); g.fillStyle = '#fff2d6'; g.beginPath(); g.arc(s.x, s.y, 10, 0, 7); g.fill(); g.fillStyle = '#3a6a2a'; g.fillRect(s.x - 3, s.y - 30, 6, 8); continue; }
        g.fillStyle = s.c; g.beginPath(); g.arc(s.x, s.y, s.big === 2 ? 8 : s.big ? 4 : 3, 0, 7); g.fill(); g.fillStyle = '#3a6a2a'; g.fillRect(s.x - 1, s.y - (s.big === 2 ? 10 : s.big ? 5 : 4), 2, 2);
      }
      for (const f of fx) { g.globalAlpha = Math.min(1, f.t * 4); if (f.po) { g.fillStyle = f.c; const q = 1.5 + f.t * 7; g.fillRect(f.x - q / 2, f.y - q / 2, q, q); } else if (f.ring) { g.strokeStyle = f.c; g.lineWidth = 2; g.beginPath(); g.arc(f.x, f.y, Math.max(1, 18 - f.t * 30), 0, 7); g.stroke(); } else { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, Math.max(.5, 7 - f.t * 20), 0, 7); g.fill(); } g.globalAlpha = 1; }
      drawYou();
      if (COL && P.preso > 0) { g.strokeStyle = '#d8c090'; g.lineWidth = 1; for (let i = -12; i <= 12; i += 5) { g.beginPath(); g.moveTo(P.x + i, P.y - 36); g.lineTo(P.x + i, P.y); g.stroke(); g.beginPath(); g.moveTo(P.x - 12, P.y - 36 + (i + 12) * 1.4); g.lineTo(P.x + 12, P.y - 36 + (i + 12) * 1.4); g.stroke(); } }
      drawAgua(); if (RATA) R.frente();
      g.setTransform(K_, 0, 0, K_, 0, 0);
      if (flashT > 0) { g.fillStyle = 'rgba(255,240,250,.25)'; g.fillRect(0, 0, W, H); }
      for (let i = 0; i < 110; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.22)' : 'rgba(255,240,220,.13)'; g.fillRect(Math.random() * W, Math.random() * H, 1, 1); }
      if (vinha.k !== formato) { vinha.k = formato; const r = Math.hypot(W, H) / 2, vg = g.createRadialGradient(W / 2, H / 2, r * .45, W / 2, H / 2, r * 1.06); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(30,15,5,.55)'); vinha.g = vg; } g.fillStyle = vinha.g; g.fillRect(0, 0, W, H);
      if (vinha.st !== state) { vinha.st = state; ov.classList.toggle('intro', state === 'intro'); }
      if (state !== 'intro') drawHud();
      g.textAlign = 'center'; const MX = W / 2;
      const big = (t, y, c = '#ffe9a8', s = 30) => { g.font = LETRA(s); g.fillStyle = '#000'; g.fillText(t, MX + 2, y + 2); g.fillStyle = c; g.fillText(t, MX, y); };
      if (state === 'intro') {
        const oy = Math.max(0, (H - 270) / 2) + (dedo() ? 0 : 4); big(RATA ? 'RATABRUMGA' : COL ? 'COLOMBO' : 'PASSAREX', oy + 34, '#ffe9a8', 32); g.font = LETRA(13); g.fillStyle = '#e8d8c8'; g.fillText(RATA ? 'índole questionável' : COL ? 'o almirante de 1491' : 'o arauto do fiu fiu', MX, oy + 48);
        const pad = E.entrada === 'pad' && E.padRotulo, R_ = b => E.padRotulo(b);
        const L2 = pad ? [['ANALÓGICO', 'andar'], [R_('A'), 'pular (2x = pulo duplo)'], [R_('X') + ' / ' + R_('RT'), 'segure pra atirar goiaba'], [R_('RB') + ' / ' + R_('B'), 'desvia rápido (fica invencível)'], [R_('LB'), 'doce (rápida) ⇄ azeda (forte e curta)'], [R_('Y'), 'especial: gasta as cartas rosas']]
          : dedo() ? [['JOYSTICK ESQ.', 'andar'], ['JOYSTICK DIR.', 'aponte pra mirar e atirar'], ['PULA', 'pular (2x = pulo duplo)'], ['DASH', 'desvia rápido (fica invencível)'], ['TROCA', 'doce (rápida) ⇄ azeda (forte e curta)'], ['ESPECIAL', 'gasta as cartas rosas']]
          : [['A  D', 'andar'], ['ESPAÇO', 'pular (2x = pulo duplo)'], ['CLIQUE', 'segure pra atirar goiaba'], ['SHIFT', 'desvia rápido (fica invencível)'], ['Q / rodinha', 'doce (rápida) ⇄ azeda (forte e curta)'], ['CLIQUE DIR. / E', 'especial: gasta as cartas rosas']];
        const dic = RATA ? [['#ff8fb1', 'Queijos ROSAS: pule de novo encostado = PARRY'], ['#9fd8ff', 'BURACOS ficam abertos: olhos acesos = ela vai sair ALI'], ['#ffd23a', 'QUEIJO GIGANTE: suba nele ou use de escudo']]
          : COL ? [['#ff8fb1', 'Balas ROSAS: pule de novo encostado nelas = PARRY'], ['#9fd8ff', 'LUNETA: se esconda atrás de um BARRIL · REDE: aperte PULAR'], ['#ffd23a', 'MARÉ CHEIA: suba nas JANGADAS · ESPADA: use o DASH']]
          : [['#ff8fb1', 'Penas ROSAS: pule de novo encostado nelas = PARRY (enche carta)'], ['#ffd23a', 'ILUSÕES: só o verdadeiro acerta o “fiu fiu”. Escute e atire nele']];
        const px = MX - 188, py = oy + 56, ph = 6 * 15 + dic.length * 15 + 16; g.fillStyle = '#000b'; g.fillRect(px, py, 376, ph); g.textAlign = 'left'; g.font = LETRA(12.5);
        L2.forEach(([k, d], i) => { g.fillStyle = '#ffe9a8'; g.fillText(k, px + 18, py + 17 + i * 15); g.fillStyle = '#e8d8c8'; g.fillText(d, px + 130, py + 17 + i * 15); });
        dic.forEach(([c, t], i) => { g.fillStyle = c; g.fillText(t, px + 18, py + 17 + 6 * 15 + 4 + i * 15); });
        g.textAlign = 'center'; if (Math.floor(stT * 2) % 2) big(pad ? 'APERTE ' + R_('A') + ' PRA LUTAR' : dedo() ? 'TOQUE EM PULA PRA LUTAR' : 'APERTE ESPAÇO PRA LUTAR', py + ph + 20, '#ff8f6a', 17);
      }
      if (state === 'perdeu') { big(RATA ? 'VOCÊ VIROU QUEIJO' : COL ? 'VOCÊ FOI PRO MAR' : 'VOCÊ FOI DE PENAS', H * .42, '#ff8f6a', 28); g.font = LETRA(14); g.fillStyle = '#e8d8c8'; g.fillText(morto ? 'a fita não volta desta vez.' : E.difId() === 'pesadelo' ? 'tentando de novo. Ele não facilita.' : 'tentando de novo (um pouco mais fácil)...', MX, H * .42 + 24); }
      if (state === 'ganhou' && stT > .4) {
        const y0 = H * .3; big('NOCAUTE!', y0, '#ffe9a8', 42);
        if (stT > 1.2) { g.fillStyle = '#000b'; g.fillRect(MX - 104, y0 + 14, 208, 106); g.font = LETRA(13); g.fillStyle = '#e8d8c8'; g.textAlign = 'left';
          const mm = Math.floor(stats.t / 60), ss = String(Math.floor(stats.t % 60)).padStart(2, '0'), l = (t, v, i) => { g.textAlign = 'left'; g.fillText(t, MX - 92, y0 + 32 + i * 16); g.textAlign = 'right'; g.fillText(v, MX + 92, y0 + 32 + i * 16); };
          l('tempo', `${mm}:${ss}`, 0); l('vida', String(Math.max(0, P.hp)), 1); l('parry', String(stats.parry), 2); l('super goiabada', String(stats.supers), 3);
          g.textAlign = 'center'; g.font = LETRA(24); g.fillStyle = '#ff8fb1'; g.fillText('NOTA ' + notaFinal(), MX, y0 + 108); }
      }
      if (bannerT > 0) big(banner, 58 + SAFE.t, '#ff8f6a', 22);
      if (msgT > 0) { g.font = LETRA(15); const y = dedo() ? 46 + SAFE.t : H - 32; g.fillStyle = '#241726'; g.fillText(msg, MX + 1, y + 1); g.fillStyle = '#fff'; g.fillText(msg, MX, y); }
    }
    const vinha = {};
    function loop(now) {
      const dt = Math.min(.04, (now - last) / 1000); last = now;
      tick(dt); if (raf !== -1) draw();
      if (raf !== -1) raf = requestAnimationFrame(loop);
    }
    function fim(semVolta) {   // semVolta: Alma de Ferro perdida (fecha a luta, mas a história não continua)
      if (acabou) return; acabou = true;
      if (!semVolta) E.perigo(null);
      if (RATA && E.temaFim) E.temaFim(!!semVolta);
      if (!semVolta) E.setMusic && E.setMusic(musAntes === 'chefao' ? 'trilha' : (musAntes || 'trilha'), .22);
      cancelAnimationFrame(raf); raf = -1;
      E.soltarTeclas && E.soltarTeclas();
      removeEventListener('keydown', down, true); removeEventListener('keyup', up, true); removeEventListener('pointerup', pu);
      heroi.fim(); ov.remove(); S.painting = false; S.noteOpen = false;
      if (!semVolta) resolve();
    }
    reset();
    raf = requestAnimationFrame(loop);
    E.bossDebug = { chefe: opts.chefe || 'passarex', atacar: k => { if (R) return R.start(phase(), k); B.x = HX(); B.forca = k; (COL ? startCol : startAttack)(phase()); }, arena: () => ({ W, H, GY, foes, plats, barris, navio, ilus, R, formato, dedo: dedo() }), vai: o => Object.assign(B, o), win: () => { B.hp = 0; }, get: () => ({ P, B, state, stats }), cards: n => { P.cards = n; }, K, pausar: () => { cancelAnimationFrame(raf); raf = -2; }, passo: (dt, so) => { tick(dt); if (!so && raf !== -1) { draw.dt = dt; draw(); } }, pular: () => { state = 'luta'; stT = 0; }, fechar: () => fim() };
  });
}
