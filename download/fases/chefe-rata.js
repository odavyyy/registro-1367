// A RATABRUMGA · o chefe de dentro da árvore. Usa o mesmo motor da luta (boss.js): suas goiabas, parry e cartas.
// Fase 1: queijo em arco, toca (some na terra; a rachadura com "!" mostra onde ela sai), roda de queijo, rabada.
// Fase 2: + chuva de queijo suíço, fedor de gorgonzola, filhotes e a corrida. Fase 3: + ratoeiras, tudo mais rápido.
// v1.6.0: os BURACOS que ela cava ficam abertos a luta inteira e ela volta por eles (olhos acesos = vai sair ali); QUEIJOS GIGANTES caem do teto e
// viram escudo, obstáculo e plataforma (são feitos de pedaços: cada pedaço comido some de vez); na fase 3, O Banquete, ela come as plataformas.
import { criaRataArte, suave } from './chefes-arte.js';
export function criaRata(c) {
  const { E, g } = c; let W = 480, H = 270, GY = 232;
  const arte = criaRataArte(), alt = 66, LW = 10, LH = 11, sorte = Math.random;   // LW x LH: um pedaço de queijo
  let buracos = [], queijos = [], tabuas = [], olho = null, pose = {};
  const preso = x => Math.max(36, Math.min(W - 36, x));
  const R = {};
  R.fases = ['', 'FASE 2 · O GORGONZOLA', 'FASE 3 · O BANQUETE'];

  R.reset = (B) => { Object.assign(B, { x: W - 100, y: GY, sub: false, afunda: 0, toca: null, aperto: 0, rabo: 0, correndo: 0, pulo: 0, tonto: 0, boca: 0, x0: null }); buracos = []; tabuas = []; queijos = []; pose = { fase: 0, corre: 0, ergue: 0, boca: 0, vira: 1, dir: -1 }; poeQueijo(W * .36, true); };
  R.medidas = (w, h, gy, kx, zera) => { const dy = gy - GY; W = w; H = h; GY = gy; if (zera) return; for (const l of [buracos, queijos, tabuas]) for (const o of l) { o.x *= kx; if (o.y !== undefined) o.y += dy; } const B = c.B(); if (B && B.toca) B.toca.x *= kx; };

  /* ---- buracos ---- */
  const cava = x => { let b = buracos.find(b => Math.abs(b.x - x) < 30); if (!b) { b = { x: preso(x), abre: 0, olho: 0 }; buracos.push(b); if (buracos.length > 5) { const v = buracos.shift(); for (let i = 0; i < 8; i++) c.fx({ po: 1, x: v.x + (sorte() - .5) * 30, y: GY, vx: 0, vy: -20 * sorte(), t: .4, c: '#7a5230' }); } } for (let i = 0; i < 9; i++) c.fx({ po: 1, x: x + (sorte() - .5) * 26, y: GY, vx: (sorte() - .5) * 150, vy: -60 - sorte() * 110, t: .55, c: i % 2 ? '#7a5230' : '#5a3a1e' }); return b; };

  /* ---- queijos gigantes e tábuas de queijo: colunas de pedaços ---- */
  function poeQueijo(x, ja) { const alts = [1, 2, 2, 3, 3, 3].map(v => v); if (sorte() < .5) alts.reverse(); queijos.push({ x: Math.max(44, Math.min(W - 44, x)), y: ja ? GY : -40, vy: 0, cai: !ja, alts, hp: alts.map(() => 2), pisca: 0 }); }
  const col = (q, i) => q.x + (i - q.alts.length / 2) * LW, vazio = q => q.alts.every(a => a <= 0);
  const topoEm = (x, folga = 5) => { let t = GY; for (const q of queijos) if (!q.cai) q.alts.forEach((a, i) => { const e = col(q, i); if (a > 0 && x > e - folga && x < e + LW + folga) t = Math.min(t, GY - a * LH); }); return t; };
  const migalha = (x, y, n = 5) => { for (let i = 0; i < n; i++) c.fx({ po: 1, x: x + (sorte() - .5) * 12, y: y + (sorte() - .5) * 8, vx: (sorte() - .5) * 110, vy: -30 - sorte() * 70, t: .5, c: i % 2 ? '#f2c030' : '#ffe08a' }); };
  const quebraEm = (x, r) => { let n = 0; for (const q of queijos) if (!q.cai) q.alts.forEach((a, i) => { if (a > 0 && Math.abs(col(q, i) + LW / 2 - x) < r) { migalha(col(q, i) + LW / 2, GY - a * LH / 2, 4); q.alts[i] = 0; n++; } }); return n; };
  // o jogador: anda contra um queijo → sobe um degrau; parede alta → para
  R.anda = (P, x0) => { const t = topoEm(P.x, 4); if (t >= P.y - 1) return; if (P.y - t <= LH + 2 && P.vy >= 0) { P.y = t; P.vy = Math.max(0, P.vy); return; } if (topoEm(x0, 4) >= P.y - 1) P.x = x0; };
  R.chao = (P, y0, chao) => { const t = topoEm(P.x, 4); if (y0 <= t + 5) chao = Math.min(chao, t); if (P.vy >= 0) for (const b of tabuas) b.alts.forEach((a, i) => { const e = b.x + i * 13; if (a > 0 && b.pronta && P.x > e - 4 && P.x < e + 17 && y0 <= b.y + 4 && P.y >= b.y) chao = Math.min(chao, b.y); }); return chao; };
  R.tiroNoQueijo = s => { if (s.sup) return false; for (const q of queijos) if (!q.cai) for (let i = 0; i < q.alts.length; i++) { const e = col(q, i); if (q.alts[i] > 0 && s.x > e && s.x < e + LW && s.y > GY - q.alts[i] * LH + 2) { q.pisca = .08; c.fx({ x: s.x, y: s.y, t: .15, c: '#ffe08a' }); if ((q.hp[i] -= s.d) <= 0) { q.hp[i] = 2; q.alts[i]--; migalha(e + LW / 2, s.y); E.tone(300, .06, .03, 'square'); } return true; } } return false; };
  function tick(dt) {   // cai, treme, abre e some
    const P = c.P(), B = c.B(); for (const b of buracos) { b.abre = Math.min(1, b.abre + dt * 4); b.olho = Math.max(0, b.olho - dt * 3); }
    for (const q of queijos) { if (q.pisca > 0) q.pisca -= dt; if (!q.cai) continue; q.vy += 900 * dt; q.y += q.vy * dt; if (q.y >= GY) { q.y = GY; q.cai = false; c.tremer(.35); E.noiseHit(.45, .4, 140); for (let i = 0; i < 6; i++) migalha(q.x + (i - 3) * 10, GY - 4, 1); if (Math.abs(P.x - q.x) < 34 && P.y > GY - 40) { c.hurt(); P.y = Math.min(P.y, topoEm(P.x)); } } }
    queijos = queijos.filter(q => q.cai || !vazio(q)); for (const b of tabuas) { if (!b.pronta) { b.y += (b.yf - b.y) * Math.min(1, dt * 3); if (Math.abs(b.y - b.yf) < 1) { b.y = b.yf; b.pronta = 1; } } } tabuas = tabuas.filter(b => !vazio(b));
    if (c.fase() === 3 && !B.banq) { B.banq = 1; const n = 8, y1 = GY - 62; tabuas.push({ x: W * .2 - 52, y: -30, yf: y1, pronta: 0, alts: Array(n).fill(1) }, { x: W * .62 - 52, y: -60, yf: y1 - 22, pronta: 0, alts: Array(n).fill(1) }); if (queijos.length < 2) poeQueijo(W * .5); }
  }

  const queijo = (x, y, vx, vy, o = {}) => c.add({ k: 'queijo', x, y, vx, vy, g: o.g || 0, r: o.r || 7, life: o.life || 4, pink: o.pink, gira: Math.random() * 6 });

  R.start = (ph, forca) => {
    const B = c.B(), P = c.P(), d = Math.abs(P.x - B.x);
    const lista = ph === 1 ? ['queijo', 'toca', 'roda', 'rabada'] : ph === 2 ? ['queijo', 'toca', 'roda', 'rabada', 'suico', 'fedor', 'filhotes', 'corrida'] : ['queijo', 'toca', 'roda', 'rabada', 'suico', 'fedor', 'filhotes', 'corrida', 'ratoeira'];
    if (queijos.length < (ph === 1 ? 1 : 2)) lista.push('queijao'); if (ph > 1 && buracos.length > 1) lista.push('buracos'); if (ph === 3 && (tabuas.some(b => b.pronta) || queijos.some(q => !q.cai))) lista.push('banquete');
    const peso = { queijo: 1.5, toca: 2.2, roda: 1, rabada: .3, suico: 1, fedor: .8, filhotes: .8, corrida: .9, ratoeira: 1.4, queijao: 1.5, buracos: 1.6, banquete: 2.6 };
    if (d < 100) { peso.rabada += 3; peso.corrida += .8; } else if (d > 220) { peso.queijo += 1; peso.roda += 1; }
    const ops = lista.filter(x => x !== B.last && x !== B.last2); let tot = 0; for (const x of ops) tot += peso[x];
    let r = Math.random() * tot, a = ops[0]; for (const x of ops) { r -= peso[x]; if (r <= 0) { a = x; break; } }
    if (forca) a = forca; B.tonto = 0;
    B.last2 = B.last; B.last = a; B.atk = { k: a, t: 0, n: 0 };
    B.dir = Math.sign(P.x - B.x) || B.dir;
    if (a === 'toca') { B.atk.vezes = ph === 3 ? 3 : ph === 2 ? 2 : 1; B.atk.i = 0; E.noiseHit(.6, .25, 300); c.say('ELA ENTROU NA TERRA', .9); }
    if (a === 'buracos') { if (buracos.length < 2) { B.atk.k = 'toca'; B.atk.vezes = 1; B.atk.i = 0; } else { B.atk.vezes = ph === 3 ? 4 : 3; B.atk.i = 0; E.noiseHit(.6, .25, 300); c.say('DE QUAL BURACO ELA SAI?', 1.2); } }
    if (a === 'queijao') { B.atk.x = preso(P.x + (sorte() < .5 ? -1 : 1) * (20 + sorte() * 60)); for (let i = 0; i < 6 && queijos.some(q => Math.abs(q.x - B.atk.x) < 72); i++) B.atk.x = 60 + sorte() * (W - 120); c.say('LÁ VEM O QUEIJÃO!', 1.1); E.tone(120, .8, .06, 'sawtooth', null, 0, 0, 60); }
    if (a === 'banquete') { B.atk.vezes = 2; B.atk.i = 0; c.say('HORA DO BANQUETE!', 1.1); }
    if (a === 'suico') { const n = 4 + ph * 2; for (let i = 0; i < n; i++) { const x = i % 3 === 0 ? preso(P.x + P.vx * .4) : 16 + Math.random() * (W - 32); c.add({ k: 'aviso', x, y: GY, life: .75 + i * .17, then: () => queijo(x, -10, 0, 200 + ph * 25, { r: 7 }) }); } E.tone(900, .15, .03, 'square', null, 0, 0, 1400); }
    if (a === 'rabada') E.tone(500, .15, .05, 'square');
    if (a === 'ratoeira') { const xs = [preso(P.x), preso(P.x + 95), preso(P.x - 95)]; xs.forEach((x, i) => c.add({ k: 'ratoeira', x, y: GY - 5, t: -i * .35, r: 11, life: 3.4 })); c.say('RATOEIRAS!', .9); }
  };

  R.run = (dt, a, ph) => {
    const B = c.B(), P = c.P(), olha = () => { B.dir = Math.sign(P.x - B.x) || B.dir; };
    const acaba = () => { B.atk = null; B.aperto = 0; B.rabo = 0; B.correndo = 0; B.pulo = 0; B.boca = 0; };
    if (a.k === 'buracos') return pelosBuracos(dt, a, ph, acaba, olha);
    if (a.k === 'queijao') { olha(); B.boca = .3; if (a.t > .9 && !a.n) { a.n = 1; poeQueijo(a.x); } if (a.t > 1.9) acaba(); return; }
    if (a.k === 'banquete') return banquete(dt, a, ph, acaba);
    if (a.k === 'queijo') {   // ela enrola o braço e arremessa os queijos em arco
      olha(); const every = ph === 3 ? .34 : ph === 2 ? .45 : .6, tot = 2 + ph;
      if (a.n < tot && a.t > .55 + a.n * every) {
        a.n++; const x0 = B.x + B.dir * 26, y0 = GY - 48, T = .85 + Math.random() * .25, g0 = 420;
        const alvo = preso(P.x + P.vx * T * (a.n % 2 ? .6 : 0) + (Math.random() - .5) * 40);
        queijo(x0, y0, (alvo - x0) / T, (GY - 10 - y0 - .5 * g0 * T * T) / T, { g: g0, pink: a.n === 2 });
        B.aperto = .2; E.noiseHit(.1, .14, 1700, null, 'bandpass');
      }
      if (a.t > .9 + tot * every) acaba();
      return;
    }
    if (a.k === 'toca') {   // afunda → o montinho corre pela terra → a rachadura trava (com "!") → ela sai
      const corre = ph === 3 ? .55 : .75, aviso = ph === 3 ? .6 : ph === 2 ? .7 : .85;
      if (a.fase === undefined) { a.fase = 'desce'; a.ft = 0; }
      a.ft += dt;
      if (a.fase === 'desce') { B.afunda = Math.min(1, a.ft / .45); if (a.ft >= .45) { cava(B.x); B.sub = true; a.fase = 'corre'; a.ft = 0; B.toca = { x: B.x, trava: false }; } return; }
      if (a.fase === 'corre') {
        B.toca.x += Math.sign(P.x - B.toca.x) * Math.min(Math.abs(P.x - B.toca.x), (170 + ph * 25) * dt);
        if (Math.random() < dt * 14) c.fx({ x: B.toca.x + (Math.random() - .5) * 20, y: GY - 2, t: .25, c: '#7a5230' });
        if (a.ft >= corre) { a.fase = 'avisa'; a.ft = 0; B.toca = { x: preso(P.x + P.vx * .18), trava: true }; if (buracos.length > 1 && sorte() < .45) { const b = buracos.slice().sort((p, q) => Math.abs(p.x - P.x) - Math.abs(q.x - P.x))[0]; if (Math.abs(b.x - P.x) < 90) { B.toca.x = b.x; B.toca.b = b; } } /* às vezes ela volta por um buraco que já existe */ E.tone(180, .5, .06, 'sawtooth', null, 0, 0, 520); E.noiseHit(aviso, .22, 260); }
        return;
      }
      if (a.fase === 'avisa') {
        if (B.toca.b) B.toca.b.olho = 1;
        if (a.ft >= aviso) {
          a.fase = 'sai'; a.ft = 0; B.sub = false; B.x = B.toca.x; B.afunda = 1; cava(B.x); quebraEm(B.x, 24); olha(); c.tremer(.35); E.noiseHit(.45, .4, 190);
          if (Math.abs(P.x - B.x) < 32 && P.y > GY - 84) c.hurt();
          if (ph > 1) for (const s of [-1, 1]) queijo(B.x + s * 20, GY - 30, s * 120, -230, { g: 520, r: 6 });
          B.toca = null;
        }
        return;
      }
      B.afunda = Math.max(0, 1 - a.ft / .18);
      a.i = a.i || 0;
      const resto = a.i + 1 < a.vezes ? .55 : 1.25;   // depois da última ela fica de fora, tonta: hora de bater
      if (a.ft >= resto) { if (++a.i < a.vezes) { a.fase = 'desce'; a.ft = 0; } else acaba(); }
      return;
    }
    if (a.k === 'roda') {   // a rodona de queijo rolando: pule
      olha(); const tot = ph === 3 ? 2 : 1;
      if (a.n < tot && a.t > .65 + a.n * .85) { a.n++; B.boca = 1; c.add({ k: 'roda', x: B.x + B.dir * 34, y: GY - 13, vx: B.dir * (165 + ph * 25), r: 12, life: 5, gira: 0 }); E.noiseHit(.4, .25, 130); }
      B.aperto = a.t < .65 ? a.t / .65 * .25 : 0;
      if (a.t > 1.3 + tot * .85) acaba();
      return;
    }
    if (a.k === 'rabada') {   // gira e varre o chão com o rabo: pule
      if (a.t < .55) { B.rabo = -1; return; }
      if (a.t < .85) { const k = (a.t - .55) / .3; B.rabo = k; if (!a.som) { a.som = 1; E.noiseHit(.22, .25, 1500, null, 'highpass'); } if (Math.abs(P.x - B.x) < 30 + k * 85 && P.y > GY - 16) c.hurt(); return; }
      B.rabo = 0; if (a.t > 1.35) acaba();
      return;
    }
    if (a.k === 'corrida') {   // dispara até o outro canto: pulo duplo ou dash
      if (a.t < .6) { olha(); B.aperto = .3; a.alvo = P.x < W / 2 ? 40 : W - 40; if (Math.abs(a.alvo - B.x) < W * .29) a.alvo = B.x < W / 2 ? W - 40 : 40; B.dir = Math.sign(a.alvo - B.x) || B.dir; return; }
      B.aperto = 0; B.correndo = 1; const d = a.alvo - B.x, passo = (300 + ph * 30) * Math.sqrt(W / 480) * dt; if (quebraEm(B.x + B.dir * 30, 14)) { c.tremer(.2); E.noiseHit(.2, .25, 500); }   // atravessa o queijão no peito
      if (Math.abs(d) <= passo) { B.x = a.alvo; B.correndo = 0; olha(); if (!a.fim) a.fim = a.t; if (a.t - a.fim > .35) acaba(); } else B.x += Math.sign(d) * passo;
      if (Math.random() < dt * 20) c.fx({ x: B.x - B.dir * 30, y: GY - 3, t: .2, c: '#8a6a4a' });
      return;
    }
    if (a.k === 'fedor') {   // nuvens de gorgonzola que vêm devagar atrás de você: atire nelas
      olha(); const tot = 1 + ph;
      if (a.n < tot && a.t > .4 + a.n * .5) { a.n++; c.add({ k: 'fedor', x: B.x, y: GY - 80 - Math.random() * 40, vx: B.dir * 40, vy: 0, home: 3.2, r: 9, hp: 3, life: 5.5, pink: a.n === 2 }); E.noiseHit(.3, .12, 700, null, 'bandpass'); }
      if (a.t > .8 + tot * .5) acaba();
      return;
    }
    if (a.k === 'filhotes') {   // ratinhos atravessando o chão: pule ou derrube
      const tot = 1 + ph;
      if (a.n < tot && a.t > .35 + a.n * .65) { a.n++; const de = a.n % 2 ? 1 : -1, bu = buracos.length && sorte() < .5 ? buracos[(sorte() * buracos.length) | 0] : null; if (bu && Math.abs(bu.x - P.x) > 60) { bu.olho = 1; c.add({ k: 'filhote', x: bu.x, y: GY - 6, vx: Math.sign(P.x - bu.x) * (105 + ph * 12), r: 6, hp: 2, life: 7, ph: 0 }); } else c.add({ k: 'filhote', x: de > 0 ? -12 : W + 12, y: GY - 6, vx: de * (105 + ph * 12), r: 6, hp: 2, life: 7, ph: Math.random() * 6 }); E.tone(1900, .06, .03, 'square'); }
      if (a.t > .8 + tot * .65) acaba();
      return;
    }
    if (a.k === 'suico') { olha(); if (a.t > 2.4 + ph * .25) acaba(); return; }
    if (a.k === 'ratoeira') { olha(); if (a.t > 2.3) acaba(); return; }
    acaba();
  };

  // some num buraco e aparece em outro: os olhos acesos avisam qual. Cada vez que sai, arremessa queijo e fica exposta
  function pelosBuracos(dt, a, ph, acaba, olha) {
    const B = c.B(), P = c.P(); if (a.fase === undefined) { a.fase = 'desce'; a.ft = 0; } a.ft += dt;
    if (a.fase === 'desce') { B.afunda = Math.min(1, a.ft / .3); if (a.ft >= .3) { if (!a.i) cava(B.x); B.sub = true; B.toca = null; a.fase = 'some'; a.ft = 0; } return; }
    if (a.fase === 'some') { if (a.ft > .3) { const ops = buracos.filter(b => b !== a.b); a.b = ops[(sorte() * ops.length) | 0] || buracos[0]; a.fase = 'avisa'; a.ft = 0; E.tone(260, .3, .05, 'sawtooth', null, 0, 0, 480); } return; }
    if (a.fase === 'avisa') { a.b.olho = 1; if (a.ft > (ph === 3 ? .5 : .65)) { a.fase = 'sai'; a.ft = 0; a.n = 0; B.sub = false; B.x = a.b.x; B.afunda = 1; olha(); quebraEm(B.x, 24); c.tremer(.2); E.noiseHit(.3, .3, 210); for (let i = 0; i < 6; i++) c.fx({ po: 1, x: B.x + (sorte() - .5) * 26, y: GY, vx: (sorte() - .5) * 120, vy: -90 * sorte(), t: .4, c: '#7a5230' }); if (Math.abs(P.x - B.x) < 28 && P.y > GY - 60) c.hurt(); } return; }
    B.afunda = Math.max(.12, 1 - a.ft / .14); olha();
    if (a.n < (ph === 3 ? 2 : 1) && a.ft > .3 + a.n * .2) { a.n++; const T = .8, al = preso(P.x + P.vx * .4); queijo(B.x + B.dir * 22, GY - 50, (al - B.x) / T, (GY - 10 - GY + 50 - .5 * 420 * T * T) / T, { g: 420, pink: a.n === 1 && sorte() < .4 }); B.boca = 1; }
    if (a.ft > .95) { if (++a.i < a.vezes) { a.fase = 'desce'; a.ft = 0; } else { B.afunda = 0; acaba(); } }
  }
  // O BANQUETE: corre até a plataforma (de preferência a sua), avisa piscando, salta e arranca uma mordida. O que ela come não volta, e ela recupera um pouco de vida
  function banquete(dt, a, ph, acaba) {
    const B = c.B(), P = c.P(); a.ft = (a.ft || 0) + dt;
    if (!a.al) { const ops = []; for (const b of tabuas) if (b.pronta) b.alts.forEach((v, i) => { if (v > 0) ops.push({ b, i, x: b.x + i * 13 + 6, y: b.y, d: Math.abs(b.x + i * 13 + 6 - P.x) + (Math.abs(P.y - b.y) < 6 ? -200 : 0) }); }); for (const q of queijos) if (!q.cai) q.alts.forEach((v, i) => { if (v > 0) ops.push({ q, i, x: col(q, i) + LW / 2, y: GY - v * LH, d: Math.abs(col(q, i) - P.x) + 60 }); });
      if (!ops.length) return acaba(); ops.sort((x, y) => x.d - y.d); a.al = ops[0]; a.ft = 0; a.st = 0; }
    const al = a.al, d = al.x - B.x; olho = { x: al.x, y: al.y };
    if (a.st === 0) { B.correndo = Math.abs(d) > 4 ? 1 : 0; if (Math.abs(d) > 4) { B.dir = Math.sign(d); B.x += Math.sign(d) * Math.min(Math.abs(d), 330 * dt); } else if (a.ft > .75) { a.st = 1; a.ft = 0; B.correndo = 0; } return; }
    if (a.st === 1) { B.aperto = .3; if (a.ft > .22) { a.st = 2; a.ft = 0; B.aperto = 0; E.tone(200, .25, .05, 'square', null, 0, 0, 520); } return; }
    const sobe = Math.max(8, GY - al.y - 26); B.pulo = Math.sin(Math.min(1, a.ft / .6) * Math.PI) * sobe; B.boca = a.ft < .32 ? 1 : 0;
    if (a.ft >= .28 && !a.nhac) { a.nhac = 1; let n = 0; if (al.b) for (let i = al.i - 1; i <= al.i + 1; i++) { if (al.b.alts[i] > 0) { al.b.alts[i] = 0; n++; migalha(al.b.x + i * 13 + 6, al.b.y, 6); } } else for (let i = al.i - 1; i <= al.i + 1; i++) { if (al.q.alts[i] > 0) { al.q.alts[i]--; n++; migalha(col(al.q, i), GY - 20, 5); } } c.cura(n * 1.1); c.say('NHAC!', .7); c.tremer(.2); E.noiseHit(.12, .35, 1200, null, 'bandpass'); E.noiseHit(.2, .25, 260); if (Math.abs(P.x - al.x) < 24 && Math.abs(P.y - 8 - al.y) < 26) c.hurt(); }
    if (a.ft > .62) { B.pulo = 0; a.al = null; a.nhac = 0; olho = null; if (++a.i >= a.vezes) acaba(); }
  }

  // perigos próprios; true = já resolvido aqui (o laço comum não mexe)
  R.perigo = (f, dt) => {
    const P = c.P();
    if ((f.k === 'queijo' || f.k === 'roda') && f.life > 0) { const t = topoEm(f.x, 0); if (t < GY && f.y > t + 2) { f.life = 0; migalha(f.x, f.y, 6); if (f.k === 'roda') { for (const q of queijos) q.alts.forEach((v, i) => { if (v > 0 && Math.abs(col(q, i) + LW / 2 - f.x) < 11) q.alts[i]--; }); E.noiseHit(.2, .25, 420); } return true; } }   // o queijão protege
    if (f.k === 'queijo') { f.gira += dt * 9; if (f.y > GY - 3 && f.vy > 0) { f.life = 0; c.fx({ x: f.x, y: GY - 4, t: .22, c: '#e8b030' }); } return false; }
    if (f.k === 'roda') { f.gira += dt * 10 * Math.sign(f.vx); return false; }
    if (f.k === 'ratoeira') {
      f.t += dt;
      if (f.t >= .95 && !f.pegou) { f.pegou = 1; E.noiseHit(.1, .3, 3000, null, 'highpass'); if (Math.abs(P.x - f.x) < 17 && P.y > GY - 20) c.hurt(); }
      else if (f.pegou && f.t < 1.5 && Math.abs(P.x - f.x) < 12 && P.y > GY - 8) c.hurt();
      if (f.t > 1.9) f.life = 0;
      return true;
    }
    return false;
  };
  R.destrutivel = f => f.k === 'fedor' || f.k === 'filhote';

  R.aceita = s => { const B = c.B(); return !B.sub && B.afunda < .6 && Math.abs(s.x - B.x) < (s.r || 0) + 34 && s.y > GY - 78 - (B.pulo || 0) && s.y < GY - 2 - (B.pulo || 0); };
  R.contato = () => { const B = c.B(), P = c.P(); return !B.sub && B.afunda < .5 && Math.abs(P.x - B.x) < 30 && P.y > GY - (B.correndo ? 36 : 54) - (B.pulo || 0) && P.y - 30 < GY - (B.pulo || 0); };
  R.tick = tick; R.dbg = () => ({ buracos, queijos, tabuas, topoEm });

  let olhos = [];
  R.fundo = b => {   // o oco da árvore: a despensa dela
    const sk = b.createLinearGradient(0, 0, 0, GY); sk.addColorStop(0, '#120a08'); sk.addColorStop(.7, '#3a2012'); sk.addColorStop(1, '#5a3418'); b.fillStyle = sk; b.fillRect(0, 0, W, H);
    for (let i = 0; i < W / 18; i++) { const x = (i * 97) % W; b.strokeStyle = i % 2 ? '#24140a' : '#4a2a14'; b.lineWidth = 3 + (i % 4) * 2; b.beginPath(); b.moveTo(x, -8); b.bezierCurveTo(x + 30, 60, x - 34, 120, x + ((i * 13) % 40) - 20, GY - 40 - (i % 5) * 18); b.stroke(); }
    olhos = [[70, GY - 82, 26], [W * .5, GY - 136, 18], [W - 68, GY - 64, 30]]; if (W > 560) olhos.push([W * .72, GY - 120, 16]); for (const [x, y, rx] of olhos) { b.fillStyle = '#080403'; b.beginPath(); b.ellipse(x, y, rx, rx * .8, 0, 0, 7); b.fill(); b.strokeStyle = '#6a4020'; b.lineWidth = 2; b.stroke(); }
    const lamp = b.createRadialGradient(W * .3, 40, 4, W * .3, 40, 130); lamp.addColorStop(0, 'rgba(255,190,90,.22)'); lamp.addColorStop(1, 'rgba(255,190,90,0)'); b.fillStyle = lamp; b.fillRect(0, 0, W, GY);
    b.fillStyle = '#3a2012'; b.fillRect(W * .08, GY - 100, 74, 4); b.fillRect(W * .82, GY - 116, 64, 4); for (const [x, y, n] of [[W * .08, GY - 100, 3], [W * .82, GY - 116, 2], [24, GY, 3], [W - 40, GY, 4]]) for (let k = 0; k < n; k++) { const qx = x + 14 + k * 19, qy = y - 8; b.fillStyle = '#7a5a18'; b.beginPath(); b.moveTo(qx - 10, qy + 8); b.lineTo(qx + 10, qy + 8); b.lineTo(qx + 10, qy - 5); b.fill(); b.fillStyle = '#4a340a'; b.fillRect(qx + 2, qy + 2, 3, 3); }   // a despensa ao fundo, apagada: o queijo que vale é o aceso
    for (let x = 30; x < W; x += 88) { b.fillStyle = 'rgba(120,255,190,.5)'; b.beginPath(); b.arc(x, GY - 46 - (x % 30), 2, 0, 7); b.fill(); }
    b.fillStyle = '#4a2c16'; b.fillRect(0, GY, W, H - GY); b.fillStyle = '#5e3a1e'; for (let x = 0; x < W; x += 7) b.fillRect(x, GY + (x % 3), 4, 2); b.fillStyle = '#2a180a'; b.fillRect(0, GY + 12, W, H); b.fillStyle = '#3a2412'; for (let i = 0; i < W * (H - GY) / 150; i++) b.fillRect((i * 91) % W, GY + 14 + (i * 57) % Math.max(1, H - GY - 14), 5, 2);
  };

  function rachadura(x, forte) {
    const t = c.B().t, k = forte ? 1 : .5;
    g.fillStyle = '#8a5a32'; g.beginPath(); g.ellipse(x, GY + 1, 22 + Math.sin(t * 30) * 3, 8 * k + Math.random() * 3, 0, Math.PI, 0); g.fill();
    if (!forte) return;
    g.fillStyle = `rgba(255,70,40,${.35 + .3 * Math.sin(t * 26)})`; g.beginPath(); g.ellipse(x, GY + 3, 32, 5, 0, 0, 7); g.fill();
    g.strokeStyle = '#ffd08a'; g.lineWidth = 2; g.beginPath(); for (const s of [-1, 1]) { g.moveTo(x, GY + 2); g.lineTo(x + s * 10, GY + 7); g.lineTo(x + s * 21, GY + 1); g.lineTo(x + s * 30, GY + 6); } g.stroke();
    g.fillStyle = '#ff5d4e'; g.font = '28px VT323, monospace'; g.textAlign = 'center'; g.fillText('!', x, GY - 20 + Math.sin(t * 20) * 2);
  }
  const furo = (x, y, q) => { g.fillStyle = '#c8961c'; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.fillStyle = '#a87c10'; g.beginPath(); g.arc(x + q * .2, y + q * .2, q * .65, 0, 7); g.fill(); };
  // um bloco de pedaços: contorno só na beirada, buracos do suíço e marca de mordida onde falta um vizinho
  function pedacos(alts, ex, base, lw, lh, pisca) {
    const n = alts.length; for (let i = 0; i < n; i++) if (alts[i] > 0) { const x = ex + i * lw, y = base - alts[i] * lh; g.fillStyle = '#241726'; g.fillRect(x - 1.5, y - 1.5, lw + 3, alts[i] * lh + 3); }
    for (let i = 0; i < n; i++) if (alts[i] > 0) { const x = ex + i * lw, h = alts[i] * lh, y = base - h; g.fillStyle = pisca ? '#fff6d0' : '#f2c030'; g.fillRect(x, y, lw, h); g.fillStyle = '#ffe08a'; g.fillRect(x, y, lw, 3); g.fillStyle = '#d8a020'; g.fillRect(x, base - 3, lw, 3); for (let k = 0; k < alts[i]; k++) if ((i * 7 + k * 5) % 3 === 0) furo(x + lw * .5, base - k * lh - lh * .45, 2.6); }
  }
  R.cena = () => {   // atrás dela: olhos na parede, buracos, queijos e tábuas
    const t = c.B().t || performance.now() / 1000; olhos.forEach(([x, y], i) => { if (Math.sin(t * .8 + i * 2) < -.86) return; const o = Math.sin(t * .6 + i) * 3; g.fillStyle = '#f4e2a8'; g.fillRect(x - 6 + o, y - 2, 2.5, 2.5); g.fillRect(x + 4 + o, y - 2, 2.5, 2.5); });
    for (const b of buracos) { const w = 24 * b.abre; g.fillStyle = '#6a4424'; g.beginPath(); g.ellipse(b.x, GY + 3, w + 5, 7, 0, 0, 7); g.fill(); g.fillStyle = '#8a5a32'; for (let i = 0; i < 7; i++) g.fillRect(b.x - w + i * w / 3 - 2, GY - 1 - (i % 2) * 2, 6, 4); g.fillStyle = '#0a0503'; g.beginPath(); g.ellipse(b.x, GY + 4, w, 5.5, 0, 0, 7); g.fill();
      if (b.olho > 0) { g.globalAlpha = b.olho; g.fillStyle = '#ff5d4e'; for (const s of [-1, 1]) { g.beginPath(); g.arc(b.x + s * 5, GY + 2, 2.6 + Math.sin(t * 20) * .5, 0, 7); g.fill(); } g.font = '26px VT323, monospace'; g.textAlign = 'center'; g.fillStyle = '#241726'; g.fillText('!', b.x + 1, GY - 17 + Math.sin(t * 20) * 2); g.fillStyle = '#ff5d4e'; g.fillText('!', b.x, GY - 18 + Math.sin(t * 20) * 2); if (sorte() < .4) c.fx({ po: 1, x: b.x + (sorte() - .5) * 34, y: GY, vx: 0, vy: -40 * sorte(), t: .3, c: '#8a5a32' }); g.globalAlpha = 1; } }
    for (const q of queijos) { if (q.cai) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(q.x, GY + 2, 30, 4, 0, 0, 7); g.fill(); } pedacos(q.alts, q.x - q.alts.length * LW / 2, q.y, LW, LH, q.pisca > 0); }
    const A = c.B().atk; if (A && A.k === 'queijao' && !A.n) { g.fillStyle = `rgba(255,70,50,${.3 + .25 * Math.sin(t * 22)})`; g.beginPath(); g.ellipse(A.x, GY + 2, 34, 5, 0, 0, 7); g.fill(); }
    for (const b of tabuas) { g.strokeStyle = '#4a2a14'; g.lineWidth = 3; for (const i of [1, 6]) if (b.alts[i] > 0) { g.beginPath(); g.moveTo(b.x + i * 13 + 6 + Math.sin(i + t) * 2, -4); g.quadraticCurveTo(b.x + i * 13 + 14, b.y * .5, b.x + i * 13 + 6, b.y + 2); g.stroke(); } pedacos(b.alts, b.x, b.y + 11, 13, 11, false); }
    if (olho && Math.floor(t * 12) % 2) { g.strokeStyle = '#ff5d4e'; g.lineWidth = 2; g.strokeRect(olho.x - 20, olho.y - 2, 40, 14); }
  };
  R.frente = () => {};
  /* o corpo dela: a pose sai do ataque */
  R.desenha = (estado, stT, dt, dor) => {
    const B = c.B(), P = c.P(), morta = estado === 'ganhou', a = B.atk, k = a ? a.k : ''; if (!a || k !== 'banquete') olho = null;
    if (B.sub) { if (B.toca && !B.toca.b) rachadura(B.toca.x, B.toca.trava); return; }
    const ox = B.x0 ?? B.x, mv = Math.abs(B.x - ox); B.x0 = B.x; pose.fase += mv * .13 + (B.correndo ? dt * 12 : 0); pose.corre = suave(pose.corre, B.correndo || mv > .4 ? 1 : 0, dt, 12);
    let expr = B.ph > 1 ? 'bravo' : 'neutro', er = 0, cab = 0, cav = 0, arr, boca = B.boca || 0; if (B.boca > 0 && k !== 'banquete' && k !== 'queijao') B.boca = Math.max(0, B.boca - dt * 3);
    if (k === 'queijo') { const ev = B.ph === 3 ? .34 : B.ph === 2 ? .45 : .6, q = a.t < .55 ? a.t / .55 * .5 : .5 + Math.min(.5, ((a.t - .55) % ev) / ev); arr = a.t < .55 ? q : q; er = .55; expr = 'bravo'; }
    else if (k === 'toca' || k === 'buracos') { cav = B.afunda > 0 && a.fase === 'desce' ? 1 : 0; er = a.fase === 'sai' ? .8 * Math.max(0, 1 - a.ft * 2) : 0; expr = a.fase === 'sai' ? 'bravo' : 'foco'; if (k === 'toca' && a.fase === 'sai' && a.i + 1 >= a.vezes && a.ft > .25) expr = 'tonto'; if (k === 'buracos' && a.fase === 'sai') { er = .5; boca = Math.max(boca, .4); } }
    else if (k === 'roda') { er = a.t < .65 ? .75 : .1; expr = 'bravo'; } else if (k === 'suico' || k === 'queijao') { er = .85 + Math.sin(B.t * 8) * .1; cab = -.2; boca = .5 + Math.sin(B.t * 16) * .25; expr = 'guloso'; }
    else if (k === 'fedor') { boca = .8; cab = -.1; expr = 'bravo'; er = .2; } else if (k === 'filhotes') { er = .6; boca = .35 + Math.sin(B.t * 20) * .3; } else if (k === 'corrida') { expr = 'bravo'; cab = .1; } else if (k === 'ratoeira') { er = .5; expr = 'guloso'; } else if (k === 'banquete') { expr = 'guloso'; er = a.st === 2 ? .9 : 0; boca = a.st === 2 ? boca : .25 + Math.sin(B.t * 18) * .2; cab = a.st ? -.3 : 0; } else if (k === 'rabada') { expr = 'bravo'; cab = B.rabo < 0 ? .15 : -.1; }
    if (estado === 'intro') { er = .3 + Math.sin(stT * 3) * .3; boca = Math.max(0, Math.sin(stT * 6)) * .5; expr = 'guloso'; } if (dor && expr !== 'tonto') { expr = 'dor'; cab += .16; } if (morta) { expr = 'ko'; er = 0; boca = .5; } if (estado === 'perdeu') { expr = 'guloso'; boca = .4 + Math.sin(stT * 14) * .4; er = .5; }
    pose.ergue = suave(pose.ergue, er, dt, 13); pose.boca = suave(pose.boca, boca, dt, 26); pose.cab = suave(pose.cab || 0, cab, dt, 12); pose.vira = suave(pose.vira, 1, dt, 14); if (pose.dir !== B.dir) { pose.dir = B.dir; pose.vira = -.6; }
    const y = GY + 3 + B.afunda * alt - (B.pulo || 0) - (pose.corre ? Math.abs(Math.sin(pose.fase)) * 4 * pose.corre : 0), v = pose.vira < 0 ? -Math.max(.15, -pose.vira) : Math.max(.15, pose.vira), ap = B.aperto || 0;
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(B.x, GY + 3, 36 - Math.min(16, (B.pulo || 0) * .2), 5, 0, 0, 7); if (B.afunda < .5) g.fill();
    if (B.rabo) {   // o rabo: armando (atrás) e varrendo
      g.lineCap = 'round'; const curva = (cor, w) => { g.strokeStyle = cor; g.lineWidth = w; if (B.rabo < 0) { g.beginPath(); g.moveTo(B.x - B.dir * 22, GY - 14); g.quadraticCurveTo(B.x - B.dir * 66, GY - 20, B.x - B.dir * (52 + Math.sin(B.t * 26) * 4), GY - 74); g.stroke(); } else for (const s of [-1, 1]) { g.beginPath(); g.moveTo(B.x + s * 18, GY - 12); g.quadraticCurveTo(B.x + s * (40 + B.rabo * 40), GY - 2, B.x + s * (30 + B.rabo * 85), GY - 6); g.stroke(); } };
      curva('#241726', 8); curva('#d89a94', 5); g.lineCap = 'butt'; if (B.rabo < 0) aviso(B.x, GY - 92, 'pule!');
    }
    g.save(); g.beginPath(); g.rect(0, -60, W, GY + 65); g.clip();
    const o = { t: B.t + (estado === 'intro' ? stT : 0), dir: B.dir, expr, corre: pose.corre, fase: pose.fase, ergue: pose.ergue, boca: Math.max(0, pose.boca), cava: cav, cabeca: pose.cab, arremessa: arr, semRabo: !!B.rabo, brilha: B.ph === 3, flash: B.flash > 0, olhaX: 1, olhaY: Math.max(-1, Math.min(1, (P.y - 20 - (GY - 40)) / 60)), ex: v * (1 + ap * .35), ey: 1 - ap * .25 };
    if (morta) { const q = Math.min(1, stT * 1.5); g.translate(B.x, y - Math.sin(q * Math.PI) * 40 - 30 * q); g.rotate(q * Math.PI); arte.desenha(g, 0, 30 * q, o); } else arte.desenha(g, B.x, y, o);
    g.restore();
    if (B.afunda > 0 && B.afunda < 1) rachadura(B.x, false);
    if (k === 'corrida' && a.t < .6) aviso(B.x, GY - 88, 'lá vem!');
    if (expr === 'tonto') for (let i = 0; i < 3; i++) { const q = B.t * 5 + i * 2.1; g.fillStyle = '#ffe97a'; g.fillRect(B.x + B.dir * 26 + Math.cos(q) * 20, GY - 74 + Math.sin(q) * 5, 3.5, 3.5); }
  };
  const aviso = (x, y, t) => { g.textAlign = 'center'; g.font = '26px VT323, monospace'; g.fillStyle = '#241726'; g.fillText('!', x + 1, y + 1); g.fillStyle = '#ff5d4e'; g.fillText('!', x, y); g.font = '14px VT323, monospace'; g.fillStyle = '#241726'; g.fillText(t, x + 1, y + 12); g.fillStyle = '#ff5d4e'; g.fillText(t, x, y + 11); };

  const cunha = (x, y, r, a, rosa) => {
    g.save(); g.translate(x, y); g.rotate(a);
    g.fillStyle = rosa ? '#ff8fb1' : '#f2c030'; g.beginPath(); g.moveTo(-r - 2, r * .7); g.lineTo(r + 2, r * .7); g.lineTo(r + 2, -r * .8); g.closePath(); g.fill();
    g.strokeStyle = rosa ? '#fff' : '#8a6410'; g.lineWidth = 1; g.stroke();
    g.fillStyle = rosa ? '#fff' : '#a87c10'; g.fillRect(1, 0, 3, 3); g.fillRect(r - 3, -3, 2, 2); g.restore();
  };
  R.desenhaPerigo = f => {
    const t = c.B().t;
    if (f.k === 'queijo') { cunha(f.x, f.y, f.r, f.gira, f.pink); return true; }
    if (f.k === 'roda') { g.save(); g.translate(f.x, f.y); g.rotate(f.gira); g.fillStyle = '#f2c030'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.strokeStyle = '#8a6410'; g.lineWidth = 3; g.stroke(); g.fillStyle = '#a87c10'; for (const [x, y, r] of [[-5, -3, 3], [5, 4, 2.5], [3, -6, 2], [-3, 6, 1.5]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.restore(); return true; }
    if (f.k === 'fedor') { g.fillStyle = f.pink ? 'rgba(255,143,177,.85)' : 'rgba(150,200,90,.75)'; for (let i = 0; i < 4; i++) { const a = t * 3 + i * 1.57; g.beginPath(); g.arc(f.x + Math.cos(a) * 5, f.y + Math.sin(a) * 4, 6, 0, 7); g.fill(); } g.fillStyle = '#1a2a10'; g.fillRect(f.x - 4, f.y - 2, 2, 2); g.fillRect(f.x + 2, f.y - 2, 2, 2); g.fillRect(f.x - 3, f.y + 3, 6, 1); return true; }
    if (f.k === 'filhote') { const d = Math.sign(f.vx), pe = Math.sin(t * 22 + f.ph) * 2; g.fillStyle = '#8a8a90'; g.beginPath(); g.ellipse(f.x, f.y, 9, 5, 0, 0, 7); g.fill(); g.beginPath(); g.arc(f.x + d * 8, f.y - 2, 4, 0, 7); g.fill(); g.fillStyle = '#d89a94'; g.beginPath(); g.arc(f.x + d * 7, f.y - 6, 2.2, 0, 7); g.fill(); g.fillRect(f.x - 4 + pe, f.y + 4, 2, 3); g.fillRect(f.x + 3 - pe, f.y + 4, 2, 3); g.strokeStyle = '#d89a94'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(f.x - d * 8, f.y); g.quadraticCurveTo(f.x - d * 16, f.y - 6 + pe, f.x - d * 19, f.y + 1); g.stroke(); g.fillStyle = '#1a1a1a'; g.fillRect(f.x + d * 9, f.y - 3, 1.5, 1.5); return true; }
    if (f.k === 'ratoeira') { if (f.t < 0) return true; const x = f.x; g.fillStyle = '#a87c48'; g.fillRect(x - 14, GY - 4, 28, 6); g.strokeStyle = '#d8d8e0'; g.lineWidth = 2; g.beginPath(); if (f.pegou) { g.moveTo(x - 13, GY - 4); g.quadraticCurveTo(x, GY - 20, x + 13, GY - 4); g.moveTo(x - 6, GY - 4); g.lineTo(x - 6, GY - 11); g.moveTo(x + 6, GY - 4); g.lineTo(x + 6, GY - 11); } else { g.moveTo(x - 13, GY - 4); g.lineTo(x - 13, GY - 7); g.lineTo(x - 1, GY - 6); g.fillStyle = '#f2c030'; g.fillRect(x + 3, GY - 9, 6, 5); } g.stroke(); if (!f.pegou) { g.fillStyle = `rgba(255,60,60,${.35 + .35 * Math.sin(t * 22)})`; g.beginPath(); g.ellipse(x, GY + 5, 17, 3, 0, 0, 7); g.fill(); } return true; }
    return false;
  };
  return R;
}
