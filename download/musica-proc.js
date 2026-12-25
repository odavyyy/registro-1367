// Trilhas geradas na hora (v2.21), sem arquivo de áudio: pesam quase nada e cada região ganha a sua identidade.
//   arvore   · a Árvore do Passarex. Drone grave, batimento lento, intervalos que incomodam. Tem uma camada de PERSEGUIÇÃO
//              (rápida, agoniante) que entra por cima, só com o volume, quando ele percebe você: sem corte e sem sobreposição de faixas.
//   matagale · Matagalé. Calma, lo-fi, chill: acordes abertos, teclinha, chiado de disco e um sininho de vez em quando.
//   navio    · o leme do navio de Colombo, 1491. Um 6/8 de mar: fole, alaúde, tambor de convés e um tema antigo que nunca resolve.
//   centro   · o centro de Naviraí. Uma noite de cidade: baixo andando, guitarra abafada, bateria de vassourinha e um tema
//              de 6 notas (o "tema de Naviraí") que volta a cada 8 compassos.
// Uso: const m = criaMusicaProc(AC); const h = m.toca('arvore', saida); h.intens(0..1); h.para();
// Funciona em AudioContext e em OfflineAudioContext (as notas são agendadas por tempo, não por eventos): dá pra renderizar e conferir o nível.
const hz = m => 440 * Math.pow(2, (m - 69) / 12);

export function criaMusicaProc(AC) {
  let rbuf = null;
  const ruidoBuf = () => rbuf || (rbuf = (() => { const b = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; })());

  function toca(nome, saida) {
    const T = FAIXAS[nome]; if (!T) return { para() {}, intens() {} };
    const out = AC.createGain(); out.gain.value = 1; out.connect(saida);
    const calma = AC.createGain(), caca = AC.createGain(), ev = AC.createGain(); calma.connect(out); caca.connect(out); ev.connect(out); caca.gain.value = 0;   // calma = drones · ev = batimento e sustos da faixa calma (somem quando a perseguição entra)
    // eco curtinho (pra teclas, sinos e a guitarra não ficarem secos)
    const ecoIn = AC.createGain(), eco = AC.createDelay(1), fb = AC.createGain(), lp = AC.createBiquadFilter();
    ecoIn.gain.value = T.eco ?? .4; eco.delayTime.value = T.ecoT ?? .3; fb.gain.value = .36; lp.type = 'lowpass'; lp.frequency.value = 2400;
    ecoIn.connect(eco); eco.connect(lp); lp.connect(fb); fb.connect(eco); lp.connect(out);
    const fontes = [];   // osciladores contínuos (drones) que precisam parar no fim
    let vivo = true, alvoK = 0, kAtual = 0;

    const nota = (bus, f, t, d, o = {}) => {
      const osc = AC.createOscillator(); osc.type = o.tipo || 'sine'; osc.frequency.setValueAtTime(f, t);
      if (o.f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.f2), t + d);
      if (o.det) osc.detune.value = o.det;
      const g = AC.createGain(), v = o.v ?? .1, a = o.a ?? .01, r = o.r ?? d;
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d + r);
      let n = osc; if (o.lp) { const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp; osc.connect(fl); n = fl; }
      n.connect(g); g.connect(bus); if (o.eco) { const e = AC.createGain(); e.gain.value = o.eco; g.connect(e); e.connect(ecoIn); }
      osc.start(t); osc.stop(t + a + d + r + .05);
    };
    const rui = (bus, t, d, o = {}) => {
      const s = AC.createBufferSource(); s.buffer = ruidoBuf(); s.loop = true;
      const fl = AC.createBiquadFilter(); fl.type = o.tipo || 'highpass'; fl.frequency.value = o.f || 6000; fl.Q.value = o.q || 1;
      const g = AC.createGain(); g.gain.setValueAtTime(o.v ?? .03, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
      s.connect(fl); fl.connect(g); g.connect(bus); s.start(t, Math.random() * 1.5); s.stop(t + d + .02);
    };
    // um oscilador que fica ligado o tempo todo (drone), com um filtro que respira devagar
    const drone = (bus, f, tipo, v, o = {}) => {
      const osc = AC.createOscillator(); osc.type = tipo; osc.frequency.value = f; if (o.det) osc.detune.value = o.det;
      const fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = o.lp || 300;
      const g = AC.createGain(); g.gain.value = v; osc.connect(fl); fl.connect(g); g.connect(bus); osc.start(); fontes.push(osc);
      if (o.lfo) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.lfo; lg.gain.value = o.prof || (o.lp || 300) * .5; l.connect(lg); lg.connect(fl.frequency); l.start(); fontes.push(l); }
      if (o.trem) { const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = o.trem; lg.gain.value = v * .5; l.connect(lg); lg.connect(g.gain); l.start(); fontes.push(l); }
    };
    const ctx = { nota, rui, drone, hz, calma, caca, ev, eco: ecoIn, k: () => kAtual, rnd: Math.random };
    const grades = T.grades.map(gr => ({ gr, i: 0, t: 0 }));
    let iniciado = false;
    const inicia = t0 => { iniciado = true; grades.forEach(g => { g.t = t0 + .05; }); T.init && T.init(ctx, t0); };
    const agenda = ate => {
      if (!vivo) return;
      if (!iniciado) inicia(AC.currentTime);
      for (const g of grades) { const dt = 60 / g.gr.bpm / 4;
        if (typeof AC.startRendering !== 'function' && g.t < AC.currentTime - .05) { const n = Math.ceil((AC.currentTime - g.t) / dt); g.i += n; g.t += n * dt; }   // ficou pra trás (timer segurado): pula as notas perdidas em vez de tocar tudo de uma vez
        while (g.t < ate) { g.gr.fn(ctx, g.i, g.t); g.i++; g.t += dt; } }
    };
    let timer = null;
    if (typeof AC.startRendering !== 'function') {   // tempo real: agenda um pouquinho à frente e acompanha a intensidade
      timer = setInterval(() => {
        if (!vivo) return;
        kAtual += (alvoK - kAtual) * .12; caca.gain.setTargetAtTime(alvoK * 1.5, AC.currentTime, 1.1); calma.gain.setTargetAtTime(1 - .4 * alvoK, AC.currentTime, 1.1); ev.gain.setTargetAtTime(1 - alvoK, AC.currentTime, .9);
        agenda(AC.currentTime + .35);
      }, 60);
    }
    return {
      intens(k) { alvoK = Math.max(0, Math.min(1, k || 0)); },
      // pra renderização offline: instante e agenda tudo até "ate"
      _offline(k, ate) { alvoK = kAtual = k; caca.gain.value = k * 1.5; calma.gain.value = 1 - .4 * k; ev.gain.value = 1 - k; inicia(0); agenda(ate); },
      get k() { return kAtual; },
      para() {
        vivo = false; if (timer) clearInterval(timer); const t = AC.currentTime + .05; for (const o of fontes) { try { o.stop(t); } catch (e) {} }
        setTimeout(() => { for (const n of [out, calma, caca, ev, ecoIn, eco, fb, lp]) { try { n.disconnect(); } catch (e) {} } }, 1500);   // depois da última nota morrer
      },
    };
  }
  return { toca };
}

/* ------------------------------------------------------------------ as faixas ------------------------------------------------------------------ */
const FAIXAS = {
  // ---------- A ÁRVORE DO PASSAREX: tensa, desconfortável ----------
  arvore: {
    eco: .5, ecoT: .42,
    init(c) {
      // drone: um lá embaixo e outro desafinado em cima, batendo (a "batida" de duas notas quase iguais dá enjoo)
      c.drone(c.calma, hz(33), 'sawtooth', .075, { lp: 180, lfo: .06, prof: 90 });
      c.drone(c.calma, hz(33) * 1.012, 'sawtooth', .06, { lp: 160, lfo: .045, prof: 70 });
      // intervalo de segunda menor + trítono, bem baixinho, respirando
      c.drone(c.calma, hz(40), 'triangle', .05, { lp: 420, trem: .13 });
      c.drone(c.calma, hz(46), 'triangle', .032, { lp: 500, trem: .09 });
      c.drone(c.calma, hz(76), 'sine', .012, { lp: 1200, trem: .21 });
    },
    grades: [
      { bpm: 100, fn(c, i, t) {   // 1 passo = .15 s · 8 passos = um batimento (50 bpm)
        if (i % 8 === 0) { c.nota(c.ev, 62, t, .16, { f2: 34, v: .34, a: .004 }); c.nota(c.ev, 58, t + .26, .18, { f2: 32, v: .26, a: .004 }); }
        // um fantasma assobiando: duas notas que não combinam, descendo devagar
        if (c.rnd() < .011) { const f = hz(88 + Math.floor(c.rnd() * 8)); c.nota(c.ev, f, t, 2.6, { f2: f * .93, v: .03, a: 1.2, r: 1.6, eco: .8 }); c.nota(c.ev, f * 1.06, t + .1, 2.4, { f2: f * .99, v: .018, a: 1.4, r: 1.6, eco: .8 }); }
        // um acorde de cordas arranhando, entrando devagar
        if (c.rnd() < .005) { const b = 45 + Math.floor(c.rnd() * 5); for (const iv of [0, 1, 6]) c.nota(c.ev, hz(b + iv), t, 3, { tipo: 'sawtooth', lp: 700, v: .022, a: 2, r: 2.4, det: iv * 7 }); }
        // um estalo metálico, de longe
        if (c.rnd() < .022) c.rui(c.ev, t, .05, { tipo: 'bandpass', f: 2400 + c.rnd() * 3000, q: 9, v: .014 });
        // um rangido: serra subindo lento
        if (c.rnd() < .004) c.nota(c.ev, hz(38), t, 2.2, { tipo: 'sawtooth', f2: hz(41), lp: 260, v: .03, a: 1.2, r: .8 });
      } },
      // a perseguição: 168 bpm. Só soa quando a intensidade sobe (o volume dela é a transição)
      { bpm: 168, fn(c, i, t) {
        if (c.k() < .02) return;
        const p = i % 16, B = c.caca, e = [28, 28, -1, 28, 29, -1, 28, -1, 28, 28, -1, 34, -1, 29, 28, -1][p];
        if (e > 0) c.nota(B, hz(e + 12), t, .1, { tipo: 'sawtooth', lp: 420, v: .13, a: .004, r: .05 });
        if (p % 4 === 0) c.nota(B, 128, t, .13, { f2: 38, v: .34, a: .003 });                                   // bumbo em todo tempo
        if (p === 4 || p === 12) { c.rui(B, t, .14, { tipo: 'bandpass', f: 1700, q: .8, v: .11 }); c.nota(B, 210, t, .08, { f2: 120, v: .06, a: .002 }); }
        if (p % 2 === 1) c.rui(B, t, .035, { f: 7500, v: .028 });
        // pancadas dissonantes (mi, fá e sib juntos)
        if (p === 0 || p === 6 || p === 10) for (const m of [52, 53, 58]) c.nota(B, hz(m), t, .1, { tipo: 'sawtooth', lp: 1500, v: .03, a: .003, r: .05 });
        // violino agoniante: tremida aguda alternando mi e fá
        if (p % 2 === 0) c.nota(B, hz(p % 4 === 0 ? 88 : 89), t, .13, { tipo: 'sawtooth', lp: 3600, v: .016, a: .01, r: .03, det: (p % 8) * 6 });
        // sirene subindo ao longo de 8 compassos
        if (p === 0) { const comp = Math.floor(i / 16) % 8, f0 = 300 + comp * 80; c.nota(B, f0, t, 1.45, { f2: f0 + 80, tipo: 'sawtooth', lp: 1800, v: .018, a: .2, r: .1 }); }
      } },
    ],
  },

  // ---------- MATAGALÉ: calma, lo-fi, chill ----------
  matagale: {
    eco: .55, ecoT: .34,
    init(c) { c.drone(c.calma, hz(29), 'sine', .02, { lp: 120 }); },
    grades: [{ bpm: 72, fn(c, i, t) {
      const B = c.calma, p = i % 16, comp = Math.floor(i / 16) % 4;
      const ACO = [[53, 57, 60, 64, 67], [52, 55, 59, 62, 66], [50, 53, 57, 60, 64], [48, 52, 55, 59, 62]], RAIZ = [41, 40, 38, 36];
      if (p === 0) { for (const [k, m] of ACO[comp].entries()) { c.nota(B, hz(m), t, 3.4, { tipo: 'triangle', lp: 900, v: .036, a: .9, r: 1.5, det: (k - 2) * 5, eco: .35 }); }
        c.nota(B, hz(RAIZ[comp]), t, .95, { v: .17, a: .02, r: .4 }); }
      if (p === 6 || p === 10) c.nota(B, hz(RAIZ[comp] + (p === 10 ? 7 : 0)), t, .32, { v: .11, a: .02, r: .25 });
      if (p === 0 || p === 10) c.nota(B, 112, t, .15, { f2: 46, v: .2, a: .004 });                                    // bumbo macio
      if (p === 4 || p === 12) c.rui(B, t, .2, { tipo: 'bandpass', f: 2200, q: .7, v: .03 });                         // vassourinha
      if (p % 2 === 0) c.rui(B, t + (p % 4 === 2 ? .028 : 0), .04, { f: 9000, v: .011 + (p % 8 === 0 ? .006 : 0) });  // chimbal com swing
      // a teclinha: pentatônica, nunca a mesma frase
      if (p % 2 === 0 && c.rnd() < .3) { const m = [72, 74, 76, 79, 81, 84][Math.floor(c.rnd() * 6)] - (c.rnd() < .3 ? 12 : 0); c.nota(B, hz(m), t, .5, { v: .05, a: .006, eco: .6 }); c.nota(B, hz(m) * 2, t, .25, { v: .013, a: .004 }); }
      if (c.rnd() < .14) c.rui(B, t, .012, { f: 3000, v: .018 });                                                      // chiado de disco
      if (c.rnd() < .008) { const m = [91, 95, 98][Math.floor(c.rnd() * 3)]; c.nota(B, hz(m), t, 1.8, { v: .028, a: .004, eco: .9 }); }   // um sininho
    } }],
  },

  // ---------- VILA DO PRECIPÍCIO (v1.8.0): alaúde, flautinha desafinada e um tambor de taberna, em ré dórico ----------
  vilarejo: {
    eco: .35, ecoT: .27,
    init(c) { c.drone(c.calma, hz(38), 'sawtooth', .016, { lp: 240, lfo: .09, prof: 80 }); c.drone(c.calma, hz(45), 'triangle', .018, { lp: 420, trem: .14 }); },
    grades: [{ bpm: 84, fn(c, i, t) {   // 12 passos = um compasso de 6/8
      const B = c.calma, p = i % 12, bar = Math.floor(i / 12), k = bar % 8, AC_ = [[62, 65, 69], [60, 64, 67], [62, 65, 69], [57, 60, 64], [58, 62, 65], [60, 64, 67], [62, 67, 69], [57, 61, 64]][k], BX = [38, 36, 38, 33, 34, 36, 38, 33][k];
      const al = [0, 2, 1, 2, 1, 2][p / 2]; if (p % 2 === 0) c.nota(B, hz(AC_[al]), t, .16, { tipo: 'triangle', lp: 2200, v: .042, a: .003, r: .28, eco: .3 });   // alaúde dedilhado
      if (p === 0 || p === 6) c.nota(B, hz(BX + (p ? 7 : 0)), t, .3, { tipo: 'triangle', lp: 480, v: .15, a: .006, r: .2 });
      if (p === 0) c.nota(B, 104, t, .16, { f2: 52, v: .17, a: .003 }); if (p === 6 || p === 10) c.nota(B, 150, t, .09, { f2: 90, v: .07, a: .003 }); if (p % 2 === 0) c.rui(B, t, .03, { f: 6800, v: .008 + (p === 4 ? .01 : 0) });
      if (Math.floor(bar / 8) % 3 !== 2) { const M = { 0: [[74, 0], [77, 4], [76, 6], [74, 10]], 1: [[72, 0], [74, 4], [76, 6]], 2: [[77, 0], [79, 4], [81, 6], [79, 10]], 3: [[76, 0], [72, 6]], 4: [[74, 0], [77, 4], [82, 6], [81, 10]], 5: [[79, 0], [76, 4], [72, 6]], 6: [[74, 0], [79, 4], [77, 6], [76, 10]], 7: [[73, 0], [74, 8]] }[k]; for (const [m, s] of M) if (s === p) c.nota(B, hz(m), t, .3, { tipo: 'sine', v: .046, a: .03, r: .2, det: 9, eco: .5 }); }   // a flauta, um fio acima do tom
    } }],
  },
  // ---------- A HISTÓRIA DOS ACEROLITOS (v1.9.0): uma lenda muito séria. Caixinha de música, cordas baixas e um sino, em lá menor ----------
  lenda: {
    eco: .55, ecoT: .46,
    init(c) { c.drone(c.calma, hz(33), 'triangle', .03, { lp: 220, trem: .08 }); },
    grades: [{ bpm: 58, fn(c, i, t) {   // 16 passos = um compasso
      const B = c.calma, p = i % 16, bar = Math.floor(i / 16), k = bar % 8, AC_ = [[57, 60, 64], [53, 57, 60], [55, 59, 62], [52, 56, 59], [57, 60, 64], [50, 53, 57], [52, 56, 59], [57, 60, 64]][k], BX = [33, 29, 31, 28, 33, 38, 28, 33][k];
      if (p === 0) { c.nota(B, hz(BX), t, 3.2, { tipo: 'triangle', lp: 300, v: .13, a: .09, r: .8 }); for (const m of AC_) c.nota(B, hz(m), t, 3.1, { tipo: 'sawtooth', lp: 620, v: .014, a: .7, r: .9 }); }
      if (p % 4 === 2) c.nota(B, hz(AC_[(p >> 2) % 3] + 12), t, .3, { tipo: 'square', lp: 1500, v: .014, a: .004, r: .3, eco: .5 });
      const M = [[[76, 0], [72, 6], [74, 8], [71, 12]], [[72, 0], [69, 8]], [[74, 0], [71, 6], [72, 8], [67, 12]], [[71, 0], [68, 8]], [[76, 0], [77, 6], [76, 8], [81, 12]], [[77, 0], [74, 8], [72, 12]], [[71, 0], [74, 6], [72, 8], [68, 12]], [[69, 0]]][k];
      for (const [m, s] of M) if (s === p) { c.nota(B, hz(m), t, .5, { tipo: 'square', lp: 2100, v: .034, a: .004, r: .7, eco: .6 }); c.nota(B, hz(m + 12), t, .3, { v: .012, a: .003, r: .4, eco: .5 }); }
      if (p === 0 && k % 4 === 0) { c.nota(B, hz(57), t, 1.6, { v: .05, a: .004, r: 2, eco: .4 }); c.nota(B, hz(57) * 2.76, t, .9, { v: .014, a: .003, r: 1 }); }
    } }],
  },
  // ---------- A MASMORRA (v1.9.0): passos de pedra e um baixo teimoso. Com a onda na sala (intens) entram o tambor, o cravo e o tema ----------
  masmorra: {
    eco: .45, ecoT: .3,
    init(c) { c.drone(c.calma, hz(26), 'sawtooth', .05, { lp: 170, lfo: .07, prof: 70 }); c.drone(c.calma, hz(38), 'triangle', .02, { lp: 380, trem: .17 }); },
    grades: [{ bpm: 132, fn(c, i, t) {
      const p = i % 16, bar = Math.floor(i / 16), k = bar % 8, R = [38, 38, 41, 36, 38, 38, 34, 33][k], X = c.caca, B = c.calma, quente = c.k() > .05;
      if (p === 0) c.nota(B, hz(R - 12), t, .9, { tipo: 'triangle', lp: 260, v: .15, a: .02, r: .5 }); if (p % 8 === 4) c.rui(B, t, .05, { tipo: 'bandpass', f: 900, q: 3, v: .02 });
      if (p === 0 && bar % 2 === 0) for (const m of [R + 24, R + 27, R + 31]) c.nota(B, hz(m), t, 1.5, { tipo: 'triangle', lp: 900, v: .014, a: .3, r: .6, eco: .5 });   // o lugar, vazio
      if (!quente) return;
      if ([0, 3, 6, 8, 11, 14].includes(p)) c.nota(X, hz(R + (p === 6 ? 7 : p === 14 ? 10 : 0)), t, .13, { tipo: 'sawtooth', lp: 620, v: .15, a: .004, r: .06 });
      if (p === 0 || p === 8 || p === 10) c.nota(X, 128, t, .15, { f2: 44, v: .34, a: .002, r: .06 }); if (p === 4 || p === 12) { c.rui(X, t, .14, { tipo: 'bandpass', f: 1700, q: .8, v: .13 }); c.nota(X, 190, t, .08, { f2: 120, v: .1, a: .002, r: .04 }); } if (p % 2 === 0) c.rui(X, t, .025, { f: 8200, v: .02 });
      const AC_ = [[62, 65, 69], [62, 65, 69], [60, 65, 69], [60, 64, 67], [62, 65, 69], [62, 65, 70], [58, 62, 65], [57, 61, 64]][k]; c.nota(X, hz(AC_[[0, 1, 2, 1][p % 4]] + (p % 8 > 3 ? 12 : 0)), t, .06, { tipo: 'square', lp: 2600, v: .022, a: .002, r: .07, eco: .2 });   // cravo
      const M = [[[74, 0], [77, 3], [81, 6], [79, 10], [77, 12]], [[74, 0], [69, 6], [72, 8], [74, 12]], [[77, 0], [81, 3], [84, 6], [82, 10], [81, 12]], [[79, 0], [76, 6], [72, 10]], [[74, 0], [77, 3], [81, 6], [86, 10]], [[84, 0], [82, 4], [81, 8], [77, 12]], [[74, 0], [77, 4], [79, 8], [77, 12]], [[73, 0], [76, 6], [79, 10], [81, 14]]][k];
      if (Math.floor(bar / 8) % 3 !== 1) for (const [m, s] of M) if (s === p) { c.nota(X, hz(m), t, .2, { tipo: 'square', lp: 3000, v: .055, a: .005, r: .14, det: 5, eco: .35 }); c.nota(X, hz(m - 12), t, .18, { tipo: 'sawtooth', lp: 1500, v: .026, a: .005, r: .1 }); }
    } }],
  },
  // ---------- FINAL A: Naviraí de manhã. O mesmo tema do centro, agora em maior, com palmas e sanfona ----------
  aurora: {
    eco: .4, ecoT: .31,
    init(c) { c.drone(c.calma, hz(43), 'triangle', .02, { lp: 300, trem: .12 }); },
    grades: [{ bpm: 104, fn(c, i, t) {
      const B = c.calma, p = i % 16, bar = Math.floor(i / 16), k = bar % 4, AC_ = [[55, 59, 62, 67], [52, 55, 59, 64], [48, 55, 60, 64], [50, 57, 62, 66]][k], BX = [43, 40, 36, 38][k];
      if (p === 0 || p === 6 || p === 10) c.nota(B, hz(BX + (p === 10 ? 7 : 0)), t, .24, { tipo: 'triangle', lp: 520, v: .2, a: .006, r: .12 });
      if (p % 4 === 2) for (const m of AC_) c.nota(B, hz(m), t, .13, { tipo: 'sawtooth', lp: 1700, v: .022, a: .006, r: .08, eco: .2 });   // sanfona no contratempo
      if (p === 0) for (const m of AC_) c.nota(B, hz(m + 12), t, 2, { tipo: 'triangle', lp: 1800, v: .014, a: .7, r: .9 });
      if (p % 8 === 0) c.nota(B, 118, t, .14, { f2: 48, v: .2, a: .003 }); if (p % 8 === 4) c.rui(B, t, .1, { tipo: 'bandpass', f: 1900, q: 1.1, v: .05 }); if (p % 2 === 0) c.rui(B, t, .03, { f: 8600, v: .012 });
      const T = { 0: [[74, 0], [78, 3], [79, 4], [83, 8], [81, 11], [79, 12]], 2: [[76, 0], [79, 4], [84, 8], [83, 12]], 4: [[83, 0], [81, 3], [79, 4], [78, 8], [74, 12]], 6: [[72, 0], [74, 2], [76, 4], [79, 8], [74, 12]] }[bar % 8];
      if (T) for (const [m, s] of T) if (s === p) { c.nota(B, hz(m), t, .5, { tipo: 'triangle', v: .06, a: .005, eco: .6 }); c.nota(B, hz(m) * 2, t, .25, { v: .012, a: .004 }); }
    } }],
  },
  // ---------- O PESADELO (v1.7.0): quase nada. Um grave que respira, o tema de Naviraí numa caixinha sem corda, e alguém arrastando alguma coisa ----------
  pesadelo: {
    eco: .8, ecoT: .73,
    init(c) { c.drone(c.calma, hz(24), 'sawtooth', .07, { lp: 120, lfo: .043, prof: 70 }); c.drone(c.calma, hz(25), 'sawtooth', .04, { lp: 110, lfo: .061, prof: 50 }); c.drone(c.calma, hz(66), 'sine', .005, { lp: 1500, trem: .13 }); c.drone(c.calma, hz(67) * 1.01, 'sine', .004, { lp: 1500, trem: .09 }); },
    grades: [{ bpm: 38, fn(c, i, t) {
      const B = c.calma, p = i % 16, bar = Math.floor(i / 16) % 6;
      if (bar === 1 || bar === 4) { const T = bar === 1 ? [[81, 0], [84, 3], [86, 4], [89, 8]] : [[88, 2], [86, 5], [85, 11]]; for (const [m, s] of T) if (s === p && c.rnd() > .15) { const f = hz(m) * (1 + (c.rnd() - .5) * .03); c.nota(B, f, t, 1.1, { tipo: 'sine', f2: f * .985, v: .028, a: .003, r: 1.4, eco: .9 }); c.nota(B, f * 2.76, t, .2, { v: .006, a: .002 }); } }
      if (p === 0) { c.nota(B, 52, t, 1.5, { f2: 27, v: .15, a: .02, r: 1 }); if (bar % 2) c.nota(B, 50, t + .42, 1.2, { f2: 26, v: .1, a: .02, r: 1 }); }
      if (c.rnd() < .035) { const m = 50 + (c.rnd() * 3 | 0); for (let k = 0; k < 4; k++) c.nota(B, hz(m) * (1 + (c.rnd() - .5) * .04), t, 3.5, { tipo: 'sawtooth', lp: 620, v: .012, a: 1.6, r: 2.4, eco: .8 }); }   // vozes que não concordam
      if (c.rnd() < .05) c.rui(B, t, 1.2 + c.rnd() * 1.6, { tipo: 'bandpass', f: 240 + c.rnd() * 500, q: 3, v: .03 });
      if (c.rnd() < .02) c.nota(B, 1900 + c.rnd() * 500, t, 1.6, { f2: 1300, v: .006, a: .4, r: 1, eco: .9 });
    } }],
  },
  // ---------- FINAL B: o mesmo tema, com a fita escorregando: notas que caem, compassos que faltam ----------
  ruina: {
    eco: .7, ecoT: .51,
    init(c) { c.drone(c.calma, hz(26), 'sawtooth', .06, { lp: 150, lfo: .05, prof: 80 }); c.drone(c.calma, hz(26) * 1.03, 'sawtooth', .045, { lp: 140, lfo: .07, prof: 60 }); c.drone(c.calma, hz(69), 'sine', .008, { lp: 1600, trem: .19 }); },
    grades: [{ bpm: 47, fn(c, i, t) {
      const B = c.calma, p = i % 16, bar = Math.floor(i / 16); if (c.rnd() < .13) return;   // a fita engole pedaços
      const T = bar % 2 === 0 ? [[69, 0], [72, 3], [74, 4], [77, 8], [76, 11], [74, 12]] : [[77, 0], [76, 4], [72, 9]];
      for (const [m, s] of T) if (s === p) { const f = hz(m - 12) * (1 + (c.rnd() - .5) * .05); c.nota(B, f, t, 1.2, { tipo: 'triangle', f2: f * (c.rnd() < .5 ? .84 : 1.03), lp: 1100, v: .06, a: .02, r: .8, eco: .9 }); if (c.rnd() < .35) c.nota(B, f * 1.06, t + .19, .9, { tipo: 'sawtooth', f2: f * .7, lp: 900, v: .02, a: .05, eco: .8 }); }
      if (c.rnd() < .06) c.rui(B, t, .4 + c.rnd() * .5, { tipo: 'bandpass', f: 900 + c.rnd() * 3000, q: 2, v: .035 });
      if (p === 0) c.nota(B, 70, t, .8, { f2: 30, v: .2, a: .01 });
      if (c.rnd() < .03) for (let k = 0; k < 6; k++) c.nota(B, hz(81), t + k * .06, .04, { tipo: 'square', lp: 1800, v: .018, a: .002, r: .02 });   // a nota que engasga
    } }],
  },
  // ---------- FINAL C: um arquivo que grava a si mesmo: três notas de piano, um motor de fita, nenhuma resolução ----------
  registro: {
    eco: .65, ecoT: .66,
    init(c) { c.drone(c.calma, 60, 'sawtooth', .012, { lp: 160 }); c.drone(c.calma, hz(41), 'sine', .03, { lp: 300, trem: .08 }); },
    grades: [{ bpm: 60, fn(c, i, t) {
      const B = c.calma, p = i % 32, v = Math.floor(i / 32) % 4, T = [[[65, 0], [68, 6], [72, 12]], [[65, 0], [68, 6], [73, 12]], [[63, 0], [68, 6], [72, 12], [70, 20]], [[65, 0], [68, 6], [72, 12], [77, 24]]][v];
      for (const [m, s] of T) if (s === p) { c.nota(B, hz(m), t, 1.6, { v: .06, a: .004, r: 1.6, eco: .8 }); c.nota(B, hz(m) * 2, t, .7, { v: .014, a: .003 }); c.nota(B, hz(m) * 1.003, t, 1.4, { tipo: 'triangle', lp: 700, v: .02, a: .01, r: 1.2 }); }
      if (p % 4 === 0) c.rui(B, t, .02, { f: 5200, v: .012 }); if (p === 0) c.nota(B, hz(29), t, 3, { v: .08, a: .3, r: 1.6 });
    } }],
  },
  // ---------- FINAL C, a praça depois da batalha (v1.4.0): piano devagar, um acorde que respira, o "tema de Naviraí" quase esquecido ----------
  saudade: {
    eco: .6, ecoT: .58,
    init(c) { c.drone(c.calma, hz(38), 'sine', .03, { lp: 260, trem: .07 }); c.drone(c.calma, hz(50) * 1.002, 'triangle', .008, { lp: 420, trem: .11 }); },
    grades: [{ bpm: 54, fn(c, i, t) {
      const B = c.calma, p = i % 16, k = Math.floor(i / 16) % 8, AC_ = [[50, 57, 60, 65], [46, 53, 58, 62], [53, 57, 60, 64], [48, 55, 60, 64], [50, 57, 60, 65], [46, 53, 58, 65], [43, 55, 58, 62], [45, 52, 57, 61]][k];
      const T = [[[69, 0], [67, 6], [65, 10]], [[65, 2], [62, 10]], [[64, 0], [65, 4], [69, 8]], [[67, 0]], [[69, 0], [72, 6], [74, 10]], [[70, 0], [69, 8]], [[65, 0], [67, 6], [62, 10]], [[64, 0], [61, 8]]][k];
      if (p === 0) c.nota(B, hz(AC_[0] - 12), t, 2.4, { v: .1, a: .02, r: 2 }); if (p % 4 === 0) { const m = AC_[(p / 4) % 4]; c.nota(B, hz(m), t, 1.4, { tipo: 'triangle', lp: 900, v: .035, a: .01, r: 1.6, eco: .5 }); }
      for (const [m, s] of T) if (s === p) { c.nota(B, hz(m), t, 1.8, { v: .065, a: .005, r: 2, eco: .8 }); c.nota(B, hz(m) * 2, t, .8, { v: .012, a: .003, eco: .5 }); }
    } }],
  },
  // ---------- A PIZZARIA DO MANUEL: o rádio do balcão, um fado preguiçoso ----------
  pizzaria: {
    eco: .25, ecoT: .22,
    grades: [{ bpm: 92, fn(c, i, t) {
      const B = c.calma, p = i % 8, bar = Math.floor(i / 8), k = bar % 8, AC_ = [[57, 60, 64], [57, 60, 64], [56, 59, 64], [56, 62, 64], [56, 59, 62], [56, 62, 64], [57, 60, 64], [57, 60, 69]][k], BX = [45, 40, 40, 44, 40, 47, 45, 40][k];
      if (p === 0) c.nota(B, hz(BX), t, .4, { tipo: 'triangle', lp: 420, v: .15, a: .006, r: .2 }); if (p === 4 || p === 6) for (const m of AC_) c.nota(B, hz(m), t, .18, { tipo: 'triangle', lp: 1600, v: .03, a: .004, r: .12, eco: .2 });
      const M = [[76, 0], [77, 3], [76, 4], [74, 8], [72, 12], [71, 16], [74, 20], [72, 24], [71, 27], [69, 28], [68, 32], [71, 36], [74, 40], [72, 44], [71, 48], [68, 52], [69, 56]];
      for (const [m, s] of M) if (s === i % 64 && Math.floor(i / 64) % 3 !== 2) for (let q = 0; q < 3; q++) c.nota(B, hz(m), t + q * .075, .09, { tipo: 'triangle', lp: 2800, v: .038 - q * .008, a: .003, r: .12, eco: .4 });   // guitarra portuguesa, em tremolo
      if (c.rnd() < .05) c.rui(B, t, .02, { f: 2600, v: .01 });
    } }],
  },

  // ---------- O LEME DE COLOMBO (1491): mar, história e mistério ----------
  navio: {
    eco: .55, ecoT: .46,
    init(c) {   // o fole: ré e lá respirando com a onda, e uma nota que quase briga com elas
      c.drone(c.calma, hz(38), 'sawtooth', .04, { lp: 260, lfo: .11, prof: 120 });
      c.drone(c.calma, hz(45), 'triangle', .03, { lp: 520, trem: .11 });
      c.drone(c.calma, hz(62) * 1.004, 'sine', .009, { lp: 1200, trem: .07 });
    },
    grades: [{ bpm: 58, fn(c, i, t) {   // 12 passos = um compasso de 6/8 bem lento (a onda sobe e desce)
      const B = c.calma, p = i % 12, bar = Math.floor(i / 12), comp = bar % 8;
      // ré dórico: Dm · C · Dm · Am · Bb · C · Dm · A sem terça (fica no ar)
      const AC_ = [[50, 57, 62, 65], [48, 55, 60, 64], [50, 57, 62, 69], [45, 52, 57, 60], [46, 53, 58, 62], [48, 55, 60, 67], [50, 57, 62, 65], [45, 52, 57, 64]][comp];
      const ORD = [0, 1, 2, 3, 2, 1, 0, 2, 3, 2, 1, 2];
      c.nota(B, hz(AC_[ORD[p]] + (p === 8 ? 12 : 0)), t + c.rnd() * .012, .5, { tipo: 'triangle', lp: 1900, v: p % 6 === 0 ? .075 : .042, a: .004, r: .5, eco: .35 });   // alaúde
      if (p === 0) { c.nota(B, hz(AC_[0] - 12), t, 2.2, { tipo: 'triangle', lp: 300, v: .16, a: .05, r: 1 });
        for (const m of AC_.slice(1)) c.nota(B, hz(m), t, 2.4, { tipo: 'sawtooth', lp: 820, v: .012, a: .9, r: 1.2, det: (m % 3) * 5 }); }   // o fole abre
      if (p === 0) c.nota(B, 92, t, .34, { f2: 44, v: .26, a: .004 }); if (p === 7) c.nota(B, 80, t, .22, { f2: 42, v: .13, a: .004 });   // tambor do convés
      if (p === 6) c.rui(B, t, 1.5, { tipo: 'lowpass', f: 700, v: .035 });   // a água bate no casco
      // o tema: uma rabeca distante, frase e resposta, e depois quatro compassos só de mar
      const ct = bar % 16, T = { 4: [[69, 0, 5], [72, 6, 3], [74, 9, 3]], 5: [[76, 0, 6], [74, 6, 5]], 6: [[72, 0, 3], [69, 3, 3], [67, 6, 5]], 7: [[69, 0, 10]], 10: [[74, 0, 5], [77, 6, 5]], 11: [[76, 0, 3], [72, 3, 3], [74, 6, 5]], 12: [[70, 0, 5], [69, 6, 5]], 13: [[67, 0, 10]], 15: [[73, 0, 9]] }[ct];
      if (T) for (const [m, s, d] of T) if (s === p) { c.nota(B, hz(m), t, d * .2, { tipo: 'sawtooth', lp: 1500, v: .03, a: .16, r: .6, eco: .8 }); c.nota(B, hz(m) * 1.006, t + .03, d * .2, { tipo: 'triangle', lp: 2200, v: .022, a: .22, r: .6, eco: .6 }); }
      if (c.rnd() < .006) c.nota(B, hz(86), t, 2.4, { f2: hz(85), v: .012, a: 1, r: 1.2, eco: .9 });   // algo lá longe, na névoa
    } }],
  },

  // ---------- A BATALHA NO MAR (1491, v1.11.0): o mesmo ré do leme, com o tambor na frente ----------
  naval: {
    eco: .3, ecoT: .29,
    init(c) { c.drone(c.calma, hz(38), 'sawtooth', .035, { lp: 300, lfo: .22, prof: 140 }); c.drone(c.calma, hz(45), 'triangle', .02, { lp: 500, trem: .22 }); },
    grades: [{ bpm: 104, fn(c, i, t) {   // 12 passos = um compasso de 6/8
      const B = c.calma, p = i % 12, bar = Math.floor(i / 12), comp = bar % 8, enche = bar % 4 === 3;
      const AC_ = [[50, 57, 62, 65], [50, 57, 62, 65], [46, 53, 58, 62], [48, 55, 60, 64], [50, 57, 62, 65], [43, 55, 58, 62], [45, 52, 57, 61], [45, 52, 57, 61]][comp];
      if (p === 0 || p === 6 || (enche && p >= 9)) c.nota(B, p === 0 ? 96 : 82, t, .26, { f2: 42, v: p === 0 ? .32 : .2, a: .003, r: .1 });   // tambores do convés
      if (p === 3 || p === 9 || (enche && p > 6)) c.rui(B, t, .09, { tipo: 'bandpass', f: 1500, q: .8, v: .05 });
      if (p % 2 === 0) c.rui(B, t, .03, { f: 5200, v: p % 6 === 0 ? .016 : .008 });
      c.nota(B, hz(AC_[0] - 12 + (p === 9 ? 7 : 0)), t, .12, { tipo: 'sawtooth', lp: p % 3 === 0 ? 520 : 300, v: p % 3 === 0 ? .1 : .05, a: .004, r: .06 });   // baixo que não para
      if (p % 3 === 0) for (const m of AC_.slice(1)) c.nota(B, hz(m), t, .1, { tipo: 'triangle', lp: 1700, v: .034, a: .003, r: .09, eco: .2 });
      const T = { 0: [[62, 0, 2], [65, 3, 2], [69, 6, 5]], 1: [[67, 0, 2], [65, 3, 2], [64, 6, 2], [65, 9, 2]], 2: [[62, 0, 5], [70, 6, 5]], 3: [[72, 0, 2], [70, 3, 2], [67, 6, 5]], 4: [[69, 0, 2], [74, 3, 2], [77, 6, 5]], 5: [[74, 0, 2], [70, 3, 2], [67, 6, 5]], 6: [[69, 0, 2], [73, 3, 2], [76, 6, 5]], 7: [[69, 0, 9]] }[comp];
      if (bar >= 2) for (const [m, s, d] of T) if (s === p) { c.nota(B, hz(m), t, d * .11, { tipo: 'sawtooth', lp: 2000, v: .036, a: .02, r: .16, eco: .4 }); c.nota(B, hz(m) * 1.005, t + .01, d * .11, { tipo: 'square', lp: 1300, v: .014, a: .03, r: .16, eco: .3 }); }   // a rabeca
    } }],
  },

  // ---------- CENTRO DE NAVIRAÍ: noite de cidade, com tema próprio ----------
  centro: {
    eco: .4, ecoT: .34,
    init(c) { c.drone(c.calma, 100, 'sine', .006, { lp: 200 }); c.drone(c.calma, hz(26), 'sine', .02, { lp: 100 }); },   // o zumbido das lâmpadas e um chão grave
    grades: [{ bpm: 88, fn(c, i, t) {
      const B = c.calma, p = i % 16, bar = Math.floor(i / 16), comp = bar % 4;
      const BX = [[38, 41, 45, 43], [34, 38, 41, 40], [43, 46, 50, 45], [45, 49, 52, 51]][comp], AC_ = [[50, 53, 57, 60, 64], [46, 50, 53, 57], [55, 58, 62, 65, 69], [49, 55, 58, 61]][comp];
      const sw = p % 4 === 2 ? .035 : 0;
      if (p % 4 === 0) c.nota(B, hz(BX[p / 4]), t, .26, { tipo: 'triangle', lp: 520, v: .24, a: .006, r: .1 });         // baixo andando
      if (p === 3 || p === 10) for (const m of AC_) c.nota(B, hz(m), t + sw, .15, { tipo: 'sawtooth', lp: 1300, v: .026, a: .004, r: .08, eco: .25 });   // guitarra abafada
      if (p === 0) for (const m of AC_) c.nota(B, hz(m + 12), t, 2.6, { tipo: 'triangle', lp: 1500, v: .014, a: 1.1, r: 1, eco: .2 });                 // cordas ao fundo
      if (p === 0 || p === 8 || p === 11) c.nota(B, 125, t, .14, { f2: 48, v: .22, a: .004 });
      if (p === 4 || p === 12) { c.rui(B, t, .09, { tipo: 'bandpass', f: 3000, q: 1.2, v: .06 }); c.nota(B, 190, t, .06, { f2: 140, v: .05, a: .002 }); }
      if (p % 2 === 0) c.rui(B, t + sw, .035, { f: 8200, v: .014 + (p % 8 === 0 ? .007 : 0) });
      // o tema de Naviraí: 6 notas num vibrafone, a cada 8 compassos (e uma resposta no meio)
      const ct = bar % 8;
      const TEMA = ct === 0 ? [[69, 0], [72, 3], [74, 4], [77, 8], [76, 11], [74, 12]] : ct === 4 ? [[77, 0], [76, 3], [74, 4], [72, 8], [69, 12]] : null;
      if (TEMA) for (const [m, s] of TEMA) if (s === p) { c.nota(B, hz(m), t + sw, .7, { v: .06, a: .005, eco: .7 }); c.nota(B, hz(m) * 4, t + sw, .2, { v: .008, a: .003 }); }
    } }],
  },
};
export const FAIXAS_PROC = Object.keys(FAIXAS);
