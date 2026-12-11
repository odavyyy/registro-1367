// TRILHAS SINTETIZADAS (v2.21) · músicas próprias de algumas regiões, compostas em código e renderizadas na hora
// (OfflineAudioContext), sem MP3 novo pra baixar. Cada uma vira um AudioBuffer em loop perfeito: a cauda dos últimos
// compassos (reverb, notas soltas) é dobrada de volta pro começo, então o loop não tem emenda nem silêncio.
//
//   arvore       · a árvore do Passarex explorando: drone grave, cluster dissonante, coração e vidro. Desconforto.
//   arvore_caca  · ele te viu (e a fuga com o Serjão): 172 bpm, ostinato, batida reta, sirene subindo e o "fiu fiu" em pânico.
//   matagale     · Matagalé e Acerolândia: lo-fi calmo, piano elétrico, kalimba, passarinhos e um chiado de vinil.
//   navirai      · o centro de Naviraí: baião noturno (zabumba, triângulo, sanfona) com o assobio do Passarex como tema.
//
// main.js pede pelo nome (loadSfx), como se fosse um MP3, e a troca entre faixas é sempre um crossfade (setMusic).
export const TRILHAS = ['arvore', 'arvore_caca', 'matagale', 'navirai'];
// v2.21: o jogo toca os MP3 gerados daqui (audio/sfx/<nome>.mp3), porque renderizar na hora leva segundos em celular fraco.
// Pra regerar depois de mudar uma composição: abra o jogo com ?debug, rode no console
//   const m = await import('./trilhas.js'); const b = await m.renderTrilha('matagale');   // e salve como WAV → MP3 (80 kbps)
// O loop é exato: main.js usa LOOP[nome] (segundos) como loopEnd e pula o atraso do codificador no começo.
// Se o MP3 não existir, main.js renderiza aqui mesmo como reserva.

export const LOOP = {};   // preenchido logo abaixo, a partir das composições
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);
const SR = 24000;   // metade da taxa de um MP3: sobra qualidade pra música de fundo e gasta metade da memória

export async function renderTrilha(nome) {
  const C = COMPOE[nome]; if (!C) return null;
  const { len, tail = 4 } = C;
  const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!OAC) return null;
  const ctx = new OAC(2, Math.ceil(SR * (len + tail)), SR);
  const k = kit(ctx);
  C.fn(k, len);
  // as notas só viram nós de áudio perto da hora de tocar (janelas de 2 s com suspend/resume):
  // nó agendado custa processamento desde já, então criar tudo de uma vez deixava a renderização dezenas de vezes mais lenta
  const fila = k.fila.sort((a, b) => a[0] - b[0]), JAN = 6, total = len + tail;
  let i = 0;
  const roda = ate => { k.direto = true; while (i < fila.length && fila[i][0] < ate) fila[i++][1](); k.direto = false; };
  roda(JAN);
  for (let w = 1; w * JAN < total; w++) { const at = w * JAN; ctx.suspend(at - .5).then(() => { roda(at + JAN); ctx.resume(); }); }
  const r = await ctx.startRendering();
  // dobra a cauda no começo (loop sem emenda) e normaliza
  const n = Math.round(SR * len), out = ctx.createBuffer(2, n, SR);
  let pico = 0;
  for (let ch = 0; ch < 2; ch++) {
    const a = r.getChannelData(ch), b = out.getChannelData(ch);
    for (let i = 0; i < n; i++) { const v = a[i] + (i + n < a.length ? a[i + n] : 0); b[i] = v; const av = v < 0 ? -v : v; if (av > pico) pico = av; }
  }
  const g = pico > 0 ? .9 / pico : 1;
  for (let ch = 0; ch < 2; ch++) { const b = out.getChannelData(ch); for (let i = 0; i < n; i++) b[i] *= g; }
  return out;
}

/* ------------------------------------------------------------ o kit de síntese ------------------------------------------------------------ */
function kit(ctx) {
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .2; comp.connect(ctx.destination);
  const mix = ctx.createGain(); mix.gain.value = .5; mix.connect(comp);
  // reverb: resposta de impulso feita de ruído que decai (estéreo)
  const rev = ctx.createConvolver(), segs = 2.8, ir = ctx.createBuffer(2, Math.floor(SR * segs), SR);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 3.2); }
  rev.buffer = ir; const revG = ctx.createGain(); revG.gain.value = .35; rev.connect(revG).connect(mix);
  const ruido = ctx.createBuffer(1, SR * 2, SR); { const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const BUS = new Map();
  const saida = (o = {}) => {   // pan + mandada pro reverb (barramentos compartilhados: poucas dezenas de nós em vez de milhares)
    const pan = Math.round((o.pan || 0) * 10) / 10, send = Math.round((o.send || 0) * 10) / 10, chave = pan + '|' + send;
    if (BUS.has(chave)) return BUS.get(chave);
    o = { pan, send };
    const g = ctx.createGain(); g.gain.value = 1; BUS.set(chave, g);
    const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (p) { p.pan.value = o.pan || 0; g.connect(p).connect(mix); } else g.connect(mix);
    if (o.send) { const s = ctx.createGain(); s.gain.value = o.send; g.connect(s).connect(rev); }
    return g;
  };
  const env = (g, t, dur, o) => {   // ADSR simples
    const v = o.vol ?? .2, a = o.a ?? .01, d = o.d ?? .1, s = o.s ?? .6, r = o.r ?? .2;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.linearRampToValueAtTime(v * s, t + a + d);
    g.gain.setValueAtTime(v * s, t + Math.max(a + d, dur)); g.gain.linearRampToValueAtTime(0, t + Math.max(a + d, dur) + r);
    return t + Math.max(a + d, dur) + r;
  };
  const K = {
    ctx, len: 0, fila: [], direto: false,
    // nota: osciladores (um ou mais, desafinados), filtro, envelope, vibrato/tremolo e glissando opcionais
    nota(t, m, dur, o = {}) {
      const tipos = [].concat(o.tipo || 'sine'), g = ctx.createGain(), fim = env(g, t, dur, o);
      let alvo = g;
      if (o.corte) { const f = ctx.createBiquadFilter(); f.type = o.filtro || 'lowpass'; f.frequency.setValueAtTime(o.corte, t); if (o.corteFim) f.frequency.exponentialRampToValueAtTime(o.corteFim, t + (o.corteT || dur)); f.Q.value = o.q || .7; f.connect(g); alvo = f; }
      if (o.trem) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.trem; lg.gain.value = o.tremP || .3; l.connect(lg).connect(g.gain); l.start(t); l.stop(fim); }
      g.connect(saida(o));
      tipos.forEach((tp, i) => {
        const os = ctx.createOscillator(); os.type = tp; const f0 = mtof(m + (o.oit ? o.oit[i] || 0 : 0));
        os.frequency.setValueAtTime(o.de ? mtof(o.de) : f0, t); if (o.de) os.frequency.exponentialRampToValueAtTime(f0, t + (o.glT || .08));
        if (o.para) os.frequency.exponentialRampToValueAtTime(mtof(o.para), t + (o.paraT || dur));
        os.detune.value = (o.desaf || 0) * (i - (tipos.length - 1) / 2);
        if (o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = o.vib; lg.gain.value = o.vibP || 6; l.connect(lg).connect(os.detune); l.start(t); l.stop(fim); }
        const og = ctx.createGain(); og.gain.value = 1 / tipos.length; os.connect(og).connect(alvo); os.start(t); os.stop(fim + .02);
      });
    },
    ruido(t, dur, o = {}) {
      const s = ctx.createBufferSource(); s.buffer = ruido; s.loop = true;
      const f = ctx.createBiquadFilter(); f.type = o.filtro || 'highpass'; f.frequency.setValueAtTime(o.freq || 6000, t); if (o.freqFim) f.frequency.exponentialRampToValueAtTime(o.freqFim, t + dur); f.Q.value = o.q || .7;
      const g = ctx.createGain(), fim = env(g, t, dur, Object.assign({ a: .002, d: .02, s: 1, r: .05 }, o));
      s.connect(f).connect(g).connect(saida(o)); s.start(t, Math.random()); s.stop(fim + .02);
    },
    bumbo(t, vol = .9, o = {}) {   // kick: seno que despenca
      const os = ctx.createOscillator(), g = ctx.createGain(); os.frequency.setValueAtTime(o.f0 || 150, t); os.frequency.exponentialRampToValueAtTime(o.f1 || 42, t + (o.q || .12));
      g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + (o.dur || .4)); os.connect(g).connect(saida(o)); os.start(t); os.stop(t + (o.dur || .4) + .02);
      if (o.clique !== false) K.ruido(t, .01, { vol: vol * .25, freq: 2500, r: .02 });
    },
    caixa(t, vol = .4, o = {}) { K.ruido(t, .02, Object.assign({ vol, filtro: 'bandpass', freq: o.freq || 1800, q: .8, r: o.r || .16, send: o.send ?? .15 }, o)); K.nota(t, 50, .02, { tipo: 'triangle', vol: vol * .5, r: .08, de: 57, glT: .03 }); },
    chimbal(t, vol = .12, aberto = false, o = {}) { K.ruido(t, .01, Object.assign({ vol, freq: o.freq || 7500, r: aberto ? .22 : .04, pan: o.pan ?? .2 }, o)); },
  };
  // as composições chamam K.nota(...) etc. à vontade: cada chamada entra numa fila (por tempo) e só é criada na janela dela
  for (const nome of ['nota', 'ruido', 'bumbo', 'caixa', 'chimbal']) { const f = K[nome]; K[nome] = (t, ...a) => { if (K.direto) f(t, ...a); else K.fila.push([t, () => f(t, ...a)]); }; }
  return K;
}

/* ------------------------------------------------------------ as composições ------------------------------------------------------------ */
const COMPOE = {
  /* ---------- a árvore: explorando, com medo ---------- */
  arvore: { len: 48, tail: 6, fn(K, len) {
    // drone grave que muda de chão a cada 12 s (D → Eb → D → C#): a frígia rastejando
    const chaos = [26, 27, 26, 25];
    chaos.forEach((m, i) => {
      const t = i * 12;
      K.nota(t, m, 12, { tipo: ['sawtooth', 'sawtooth'], desaf: 14, vol: .26, a: 3, d: .5, s: .9, r: 3.5, corte: 220, corteFim: 380, corteT: 8, q: 2, send: .3 });
      K.nota(t, m + 7, 12, { tipo: 'triangle', vol: .08, a: 4, s: 1, r: 3, send: .4, trem: .17, tremP: .05 });
    });
    // cluster alto e dissonante (segunda menor), entra e sai como respiração
    for (const [t, ms] of [[3, [62, 63]], [15, [63, 64, 69]], [27, [62, 63]], [38, [61, 62, 68]]]) for (const m of ms) K.nota(t, m, 5, { tipo: 'sine', vol: .045, a: 3.5, s: 1, r: 4, trem: 5.5 + Math.random(), tremP: .02, send: .7, pan: (m % 3 - 1) * .5 });
    // o coração: duas batidas surdas, cada vez um pouco mais perto
    for (let t = 1; t < len; t += 3.2) { K.bumbo(t, .5, { f0: 90, f1: 38, dur: .35, clique: false }); K.bumbo(t + .28, .32, { f0: 80, f1: 36, dur: .3, clique: false }); }
    // vidro: notas soltas lá em cima, longe uma da outra
    for (const [t, m, p] of [[5.3, 86, -.6], [11.7, 87, .5], [19.2, 93, -.2], [24.6, 85, .7], [31.1, 92, -.7], [36.8, 86, .3], [43.5, 91, .6]]) K.nota(t, m, .1, { tipo: 'sine', vol: .05, a: .005, d: .2, s: .4, r: 3.5, send: .9, pan: p, vib: 7, vibP: 12 });
    // ruído que sobe e corta seco (o susto que não vem)
    for (const t of [9, 21.5, 33, 45]) K.ruido(t - 2.6, 2.6, { vol: .06, filtro: 'bandpass', freq: 300, freqFim: 2600, q: 3, a: 2.5, d: .05, s: 1, r: .03, send: .4 });
    // um trítono de cordas que range (G# contra o D)
    for (const t of [17, 41]) K.nota(t, 44, 4.5, { tipo: ['sawtooth', 'sawtooth'], desaf: 20, vol: .07, a: 2.2, s: 1, r: 2, corte: 900, q: 1, send: .5, vib: 4.5, vibP: 18 });
  } },

  /* ---------- a árvore: ELE TE VIU ---------- */
  arvore_caca: { len: 16 * 4 * 60 / 172, tail: 3, fn(K, len) {
    const b = 60 / 172, s16 = b / 4, comp = b * 4;
    const RAIZ = [38, 38, 39, 38, 38, 41, 38, 44, 38, 38, 39, 38, 41, 39, 38, 37];   // D com bII, bIII e trítono
    for (let c = 0; c < 16; c++) {
      const t0 = c * comp, sobe = c >= 8 ? 1 : 0;   // a segunda metade sobe um tom de tensão
      // batida reta e pesada + síncope
      for (let i = 0; i < 4; i++) K.bumbo(t0 + i * b, .95, { f0: 170, f1: 45, dur: .32 });
      K.bumbo(t0 + 2.75 * b, .6, { f0: 160, f1: 45, dur: .25 });
      K.caixa(t0 + b, .5); K.caixa(t0 + 3 * b, .5);
      if (c % 4 === 3) for (let i = 0; i < 4; i++) K.caixa(t0 + 3 * b + i * s16, .25 + i * .08, { freq: 900 + i * 300 });   // virada
      for (let i = 0; i < 16; i++) K.chimbal(t0 + i * s16, i % 4 === 2 ? .14 : .07, i % 8 === 6, { pan: i % 2 ? .3 : -.1 });
      // ostinato do baixo em semicolcheias
      for (let i = 0; i < 16; i++) { const m = RAIZ[i] + sobe * (c % 2 ? 1 : 0); K.nota(t0 + i * s16, m - 12, s16 * .8, { tipo: 'sawtooth', vol: i % 4 === 0 ? .22 : .15, a: .003, d: .05, s: .5, r: .03, corte: i % 4 === 0 ? 1400 : 800, q: 4 }); }
      // stabs de metal (acorde diminuto) nos contratempos
      for (const i of [2, 6, 10, 13]) for (const m of [62, 65, 68]) K.nota(t0 + i * s16, m + sobe, s16 * .9, { tipo: ['sawtooth', 'square'], desaf: 10, vol: .055, a: .004, d: .06, s: .4, r: .05, corte: 2600, send: .1, pan: (m - 65) * .12 });
      // o "fiu fiu" em pânico no começo de cada dois compassos
      if (c % 2 === 0) { K.nota(t0 + .02, 84, .12, { tipo: 'sine', de: 79, glT: .1, vol: .1, a: .01, r: .06, send: .5, pan: -.4 }); K.nota(t0 + b * .75, 88, .16, { tipo: 'sine', de: 81, glT: .12, vol: .11, a: .01, r: .1, send: .5, pan: .4 }); }
    }
    // a sirene: um glissando que sobe sem parar, a cada 4 compassos (parece não ter fim)
    for (let c = 0; c < 16; c += 4) K.nota(c * comp, 62, comp * 4, { tipo: ['sawtooth', 'sawtooth'], desaf: 25, de: 50, glT: comp * 4, vol: .05, a: comp * 2, d: .1, s: 1, r: .2, corte: 1800, send: .3 });
    // pancada metálica nos tempos fortes de cada frase
    for (let c = 0; c < 16; c += 2) K.ruido(c * comp, .05, { vol: .2, filtro: 'bandpass', freq: 3200, q: 9, r: .6, send: .6 });
  } },

  /* ---------- Matagalé: calmo, relaxante, bem chill ---------- */
  matagale: { len: 16 * 4 * 60 / 76, tail: 5, fn(K, len) {
    const b = 60 / 76, comp = b * 4, sw = b / 2 * 1.16;   // colcheia com swing
    // Fmaj7 · Em7 · Dm9 · Bbmaj7 (dois compassos cada), duas voltas
    const ACORDES = [[53, [57, 60, 64, 67]], [52, [55, 59, 62, 66]], [50, [57, 60, 64, 65]], [46, [57, 62, 65, 69]]];
    for (let c = 0; c < 16; c++) {
      const t0 = c * comp, [baixo, voz] = ACORDES[Math.floor(c / 2) % 4];
      // piano elétrico: acorde macio no 1 e um eco no "e" do 2 (só no segundo compasso)
      for (const m of voz) { K.nota(t0 + .01 * (m % 3), m, comp * .9, { tipo: ['triangle', 'sine'], oit: [0, 12], vol: .055, a: .02, d: .8, s: .45, r: 1.2, corte: 1900, trem: 3.2, tremP: .012, send: .35, pan: (m % 5 - 2) * .1 }); }
      if (c % 2) for (const m of voz.slice(1)) K.nota(t0 + 1.5 * b, m, b, { tipo: 'triangle', vol: .03, a: .02, d: .4, s: .3, r: .8, corte: 1500, send: .4 });
      // baixo redondo
      K.nota(t0, baixo - 12, b * 1.4, { tipo: 'sine', vol: .32, a: .01, d: .3, s: .7, r: .2 });
      K.nota(t0 + 2.5 * b, baixo - 12 + (c % 2 ? 7 : 0), b * .9, { tipo: 'sine', vol: .24, a: .01, d: .2, s: .6, r: .2 });
      // bateria bem baixinha, abafada
      K.bumbo(t0, .45, { f0: 110, f1: 45, dur: .3, clique: false }); K.bumbo(t0 + 2.5 * b, .3, { f0: 100, f1: 45, dur: .25, clique: false });
      K.caixa(t0 + b, .12, { freq: 1200, r: .1, send: .25 }); K.caixa(t0 + 3 * b, .12, { freq: 1200, r: .1, send: .25 });
      for (let i = 0; i < 4; i++) { K.chimbal(t0 + i * b, .022, false, { freq: 9000 }); K.chimbal(t0 + i * b + sw, .014, false, { freq: 9000 }); }
    }
    // kalimba: uma frase pentatônica leve a cada dois compassos, com respiro
    const FRASES = [[72, 74, 77, 79], [81, 79, 77, 74], [72, 77, 74, 72], [79, 81, 84, 81]];
    for (let f = 0; f < 8; f++) {
      if (f === 3 || f === 7) continue;   // compassos sem melodia: respira
      const t0 = f * comp * 2 + b, fr = FRASES[f % 4];
      fr.forEach((m, i) => { const t = t0 + i * b * (i === 3 ? 1.5 : .75); K.nota(t, m, .05, { tipo: 'sine', vol: .07, a: .002, d: .5, s: 0, r: .6, send: .45, pan: .25 }); K.nota(t, m + 24, .03, { tipo: 'sine', vol: .012, a: .002, d: .15, s: 0, r: .2, send: .4, pan: .25 }); });
    }
    // passarinhos ao longe
    for (const t of [6.2, 19.8, 33.4, 44.1]) for (let i = 0; i < 3; i++) K.nota(t + i * .13, 96 + (i % 2) * 3, .05, { tipo: 'sine', de: 100, glT: .05, vol: .018, a: .005, r: .05, send: .6, pan: -.7 });
    // chiado de vinil
    for (let t = .1; t < len; t += .17 + Math.random() * .5) K.ruido(t, .002, { vol: .008 + Math.random() * .01, freq: 2500, r: .008, pan: Math.random() - .5 });
    K.ruido(0, len, { vol: .0025, filtro: 'bandpass', freq: 3500, q: 1, a: .5, s: 1, r: .5 });
  } },

  /* ---------- o centro de Naviraí: baião noturno ---------- */
  navirai: { len: 16 * 4 * 60 / 96, tail: 4, fn(K, len) {
    const b = 60 / 96, s16 = b / 4, comp = b * 4;
    // Am7 · D7 · Fmaj7 · E7(b9), dois compassos cada (lá dórico, com a dominante no fim pra puxar de volta)
    const ACORDES = [[45, [60, 64, 67, 69]], [50, [60, 62, 66, 69]], [41, [60, 64, 65, 69]], [40, [59, 62, 65, 68]]];
    for (let c = 0; c < 16; c++) {
      const t0 = c * comp, [raiz, voz] = ACORDES[Math.floor(c / 2) % 4];
      // zabumba: grave no 1 e no "a" do 2 (o pé do baião), bacalhau agudo no contratempo
      for (const [i, v] of [[0, .7], [7, .5], [8, .6], [15, .35]]) K.bumbo(t0 + i * s16, v, { f0: 120, f1: 55, dur: .3, clique: false });
      for (const i of [4, 12]) K.ruido(t0 + i * s16, .015, { vol: .16, filtro: 'bandpass', freq: 2200, q: 2, r: .05, pan: -.2 });
      // triângulo em semicolcheias (fechado, aberto no último de cada tempo)
      for (let i = 0; i < 16; i++) K.nota(t0 + i * s16, 100, .01, { tipo: 'sine', oit: [0], vol: i % 4 === 3 ? .035 : .018, a: .001, d: .02, s: i % 4 === 3 ? .5 : 0, r: i % 4 === 3 ? .18 : .03, pan: .45, send: .1 });
      // ganzá
      for (let i = 0; i < 16; i++) K.ruido(t0 + i * s16, .02, { vol: i % 2 ? .02 : .035, freq: 5500, r: .04, pan: -.35 });
      // baixo sincopado (colcheia pontuada + semicolcheia + colcheia)
      for (const [i, d, iv] of [[0, 3, 0], [3, 3, 0], [6, 2, 7], [8, 3, 0], [11, 3, 10], [14, 2, 7]]) K.nota(t0 + i * s16, raiz - 12 + iv, d * s16 * .9, { tipo: ['triangle', 'sine'], vol: .26, a: .005, d: .1, s: .7, r: .06, corte: 700 });
      // sanfona: acorde curto nos contratempos, com o fole respirando
      for (const i of [2, 6, 10, 13]) for (const m of voz) K.nota(t0 + i * s16, m, s16 * 1.6, { tipo: ['sawtooth', 'square'], desaf: 12, vol: .028, a: .015, d: .05, s: .8, r: .05, corte: 1700, filtro: 'lowpass', q: 1.2, send: .15, pan: .15 });
      if (c % 2 === 1) for (const m of voz) K.nota(t0 + 2 * b, m - 12, b * 1.8, { tipo: ['sawtooth', 'square'], desaf: 9, vol: .02, a: .2, s: 1, r: .3, corte: 1200, send: .2, trem: 5, tremP: .006 });
    }
    // o tema: um assobio (o "fiu fiu" do Passarex virou melodia da cidade), na segunda metade, com resposta da sanfona
    const TEMA = [[0, 76, .5, 71], [.75, 79, .5, 74], [2, 81, .75], [3, 79, .25], [3.5, 76, .5], [4, 74, 1, 69], [5.5, 72, .25], [6, 74, .5], [6.5, 76, 1.5]];
    for (const volta of [4, 12]) {
      for (const [bt, m, d, de] of TEMA) K.nota(volta * comp + bt * b, m, d * b, { tipo: 'sine', de, glT: .09, vol: .085, a: .02, d: .1, s: .85, r: .12, vib: 5.5, vibP: 9, send: .45, pan: -.1 });
      // resposta (uma oitava abaixo, na sanfona)
      for (const [bt, m, d] of [[8, 69, .5], [8.5, 71, .5], [9, 72, 1], [10.5, 71, .5], [11, 69, 1.5]]) K.nota(volta * comp + bt * b, m, d * b, { tipo: ['sawtooth', 'square'], desaf: 10, vol: .035, a: .03, s: .9, r: .1, corte: 1600, send: .25, pan: .3 });
    }
    // cidade à noite: um carro passando longe e um cachorro (filtrados, quase sem querer)
    K.ruido(10, 4, { vol: .02, filtro: 'bandpass', freq: 300, freqFim: 900, q: 1, a: 2, s: 1, r: 1.8, pan: -.6 });
    for (const t of [27.3, 27.6]) K.nota(t, 57, .08, { tipo: 'square', de: 62, glT: .05, vol: .01, a: .005, r: .08, corte: 900, send: .8, pan: .7 });
  } },
};
for (const [n, c] of Object.entries(COMPOE)) LOOP[n] = c.len;
