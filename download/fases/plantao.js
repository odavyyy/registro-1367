// PLANTÃO NO CLUBEX · uma noite, em 3D. Você fica sentado no escritório do QG; portas, duto e câmeras.
// Seis visitantes, cada um com um jeito próprio de chegar e uma resposta certa.
// Som: nada de música. Só ventilador (laço), os visitantes (com direção), estalos raros e os sustos. Tudo sai por um barramento
// próprio (`saida`) que é cortado ao fechar; os únicos nós em laço são parados e desconectados quando o equipamento desliga.

const HORA = 15;   // segundos por hora: a noite dura 1min30
const NOMES = { acerolito: 'Acerolito', rosengo: 'El Rosengo', douradex: 'Douradex', ratabrumga: 'RataBrumga', bibilulu: 'Carambufa Bibilulu', passarex: 'Passarex' };
export const COMO = {
  acerolito: 'Vem pelo corredor ESQUERDO, rápido. Feche a porta esquerda.',
  rosengo: 'Fica no DEPÓSITO. Sem ninguém olhando, se anima e corre. Vigie a câmera 5; se correr, feche a esquerda.',
  douradex: 'Vem pela DIREITA. Odeia luz: segure a luz direita nele (ou feche a porta).',
  ratabrumga: 'Anda pelo DUTO, em cima. Feche o duto.',
  bibilulu: 'A bolha entra pelas câmeras e flutua no escritório. Clique nela pra estourar.',
  passarex: 'Depois das 2h. Não encare na câmera. Se aparecer na JANELA: abaixe o tablet, apague a luz e fique quieto.',
};
const CAMS = [
  { n: 'PORTÕES', cor: 0x3a3060, p: [10, 8], m: [50, 4] },
  { n: 'CALÇADA', cor: 0x55554c, p: [22, 22], m: [20, 18] },
  { n: 'MATAGALÉ', cor: 0x1f4a2a, p: [78, 22], m: [80, 18] },
  { n: 'COZINHA', cor: 0x5a3a30, p: [50, 30], m: [50, 26] },
  { n: 'DEPÓSITO', cor: 0x4a3a22, p: [14, 48], m: [14, 44] },
  { n: 'CORREDOR O.', cor: 0x2c3448, p: [24, 74], m: [22, 70] },
  { n: 'CORREDOR L.', cor: 0x48302c, p: [76, 74], m: [78, 70] },
  { n: 'DUTO', cor: 0x2a2e30, p: [50, 56], m: [50, 52] },
];
const [PORT, CALC, MATA, COZ, DEP, COR_O, COR_L, DUTO] = [0, 1, 2, 3, 4, 5, 6, 7];
const rnd = (a, b) => a + Math.random() * (b - a);

/* ===================== síntese (Web Audio) ===================== */
// Pequeno sintetizador: osc() e ruido() mandam tudo pra `destino`. `base` fixo serve pro teste offline; sem ele usa o relógio do contexto.
function criaSint(ac, destino, base = null) {
  const buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const T0 = () => base === null ? ac.currentTime : base;
  const lig = (no, pan) => { if (pan === undefined) no.connect(destino); else { const p = ac.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); no.connect(p); p.connect(destino); } };
  const filtro = (no, f) => { if (!f) return no; const b = ac.createBiquadFilter(); b.type = f[0]; b.frequency.value = f[1]; if (f[2]) b.Q.value = f[2]; no.connect(b); return b; };
  // o: atraso, pan, f (filtro [tipo, freq, q]), vib [hz, profundidade em Hz], am [hz] (tremolo áspero)
  const osc = (tipo, f0, f1, dur, vol, o = {}) => {
    const t = T0() + (o.atraso || 0), s = ac.createOscillator(); s.type = tipo; s.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) s.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + Math.min(.02, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    if (o.vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.vib[0]; lg.gain.value = o.vib[1]; l.connect(lg); lg.connect(s.frequency); l.start(t); l.stop(t + dur + .05); }
    if (o.am) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = o.am; lg.gain.value = vol * .6; l.connect(lg); lg.connect(g.gain); l.start(t); l.stop(t + dur + .05); }
    s.connect(g); lig(filtro(g, o.f), o.pan); s.start(t); s.stop(t + dur + .05);
  };
  const ruido = (dur, vol, freq, tipo = 'lowpass', o = {}) => {
    const t = T0() + (o.atraso || 0), s = ac.createBufferSource(); s.buffer = buf;
    const f = ac.createBiquadFilter(); f.type = tipo; f.frequency.value = freq; if (o.q) f.Q.value = o.q;
    if (o.f1) f.frequency.exponentialRampToValueAtTime(o.f1, t + dur);
    const g = ac.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + Math.min(.015, dur / 3)); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(f); f.connect(g); lig(g, o.pan); s.start(t, Math.random() * .9); s.stop(t + dur + .05);
  };
  return { osc, ruido, lig, buf };
}

// Uma voz de susto para cada um (nada de arquivo, nada de voz clonada). O Passarex usa o grito gravado (E.scream), fora daqui.
// Cada uma passa por um limitador e um ganho de acerto (TRIM) pra todas soarem com o mesmo peso e nunca estourarem.
export const TRIM = { acerolito: .62, rosengo: .52, douradex: .62, ratabrumga: .95, bibilulu: .76 };
export const DURACAO = { acerolito: 1.2, rosengo: 1.25, douradex: 1.2, ratabrumga: 1, bibilulu: 1.15 };
export function somSusto(ac, destino, nome, base = null) {
  const lim = ac.createDynamicsCompressor(); lim.threshold.value = -14; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .12;
  const sai = ac.createGain(); sai.gain.value = TRIM[nome] || .8; lim.connect(sai); sai.connect(destino);
  const { osc, ruido } = criaSint(ac, lim, base);
  if (nome === 'acerolito') {   // grito fino e esganiçado de fruta, com vibrato rápido e um "squish" no começo
    ruido(.09, .5, 3200, 'highpass');
    osc('sawtooth', 1300, 2500, .16, .5, { f: ['bandpass', 2200, 2.5] });
    osc('sawtooth', 2500, 1700, 1.1, .55, { atraso: .16, vib: [26, 140], f: ['bandpass', 2300, 2.5] });
    osc('square', 2620, 1750, 1.1, .22, { atraso: .16, vib: [26, 150], f: ['bandpass', 3200, 2] });
    osc('sine', 520, 380, 1, .3, { atraso: .05, vib: [9, 30] });
  } else if (nome === 'rosengo') {   // urro grave e áspero, com três pisadas
    [0, .32, .64].forEach(a => { osc('sine', 85, 32, .26, .9, { atraso: a }); ruido(.2, .55, 160, 'lowpass', { atraso: a }); });
    osc('sawtooth', 90, 150, .15, .55, { f: ['lowpass', 900] });
    osc('sawtooth', 150, 62, 1.05, .6, { atraso: .15, am: 31, f: ['lowpass', 900] });
    osc('sawtooth', 155, 64, 1.05, .35, { atraso: .15, am: 27, f: ['bandpass', 520, 2] });
    ruido(1, .22, 1500, 'lowpass', { atraso: .1 });
  } else if (nome === 'douradex') {   // dois latidos e um rosnado, com plaquinha tilintando
    [0, .3].forEach(a => { osc('sawtooth', 420, 190, .2, .75, { atraso: a, f: ['bandpass', 900, 3] }); ruido(.12, .4, 1800, 'bandpass', { atraso: a, q: 1.5 }); osc('sine', 3300, 3100, .2, .13, { atraso: a + .02 }); osc('sine', 4200, 3900, .2, .1, { atraso: a + .05 }); });
    osc('sawtooth', 120, 85, .62, .75, { atraso: .6, am: 38, f: ['lowpass', 520] });
    osc('sawtooth', 240, 170, .6, .4, { atraso: .6, am: 38, f: ['bandpass', 700, 2] });
    [.7, .9, 1.05].forEach((a, i) => osc('sine', 3300 + i * 300, 3000, .14, .1, { atraso: a }));
  } else if (nome === 'ratabrumga') {   // guinchos agudos em rajada e um guincho longo no fim
    for (let i = 0; i < 6; i++) osc('square', 3100 + i * 60, 4700, .075, .42, { atraso: i * .11, f: ['bandpass', 4200, 2.5] });
    ruido(.9, .24, 5200, 'highpass', { atraso: .02 });
    osc('triangle', 2500, 3700, .18, .65, { atraso: .62 });
    osc('triangle', 3700, 2000, .32, .65, { atraso: .8, vib: [18, 90] });
  } else {   // bibilulu: bolhas estourando em sequência e um PLOC grande
    [[0, 260, 800], [.09, 330, 1100], [.2, 240, 700], [.3, 380, 1250], [.41, 300, 950], [.52, 420, 1400], [.62, 260, 900]].forEach(([a, f0, f1]) => osc('sine', f0, f1, .13, .85, { atraso: a }));
    osc('sine', 170, 950, .22, 1, { atraso: .78 }); ruido(.14, .55, 1800, 'bandpass', { atraso: .78, q: 1 });
    ruido(.75, .34, 420, 'bandpass', { atraso: .05, q: 3 });
    osc('sine', 1500, 1700, .9, .18, { atraso: .1, vib: [12, 160] });
  }
  return DURACAO[nome] || 1;
}

function bolhaCanvas() {
  const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d');
  g.fillStyle = 'rgba(160,230,255,.22)'; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.fill();
  g.fillStyle = '#6a7a34'; g.beginPath(); g.ellipse(48, 72, 14, 18, 0, 0, 7); g.fill();
  g.fillStyle = '#5a6a2c'; g.fillRect(40, 84, 3, 10); g.fillRect(53, 84, 3, 10); g.fillRect(30, 70, 9, 3); g.fillRect(57, 70, 9, 3);
  g.fillStyle = '#8a9a44'; g.beginPath(); g.ellipse(48, 42, 25, 22, 0, 0, 7); g.fill();
  for (const x of [37, 59]) { g.fillStyle = '#e8d8a0'; g.beginPath(); g.arc(x, 44, 9.5, 0, 7); g.fill(); g.fillStyle = '#3a1410'; g.beginPath(); g.arc(x, 44, 8, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 4, 39, 3, 3); }
  g.strokeStyle = '#ff9cdc'; g.lineWidth = 1.5; g.beginPath(); g.arc(48, 48, 45, 0, 7); g.stroke(); g.strokeStyle = '#8ae8ff'; g.beginPath(); g.arc(48, 48, 43, 0, 7); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.ellipse(27, 22, 9, 4, -.7, 0, 7); g.fill();
  return c;
}

export function abrirPlantao(E, fim) {
  const { THREE } = E;
  const ov = document.createElement('div'); ov.id = 'plantao';
  ov.innerHTML = `<style>
  #plantao{position:fixed;inset:0;z-index:50;background:#000;font-family:'VT323',monospace;color:#ffe9a8;user-select:none;-webkit-user-select:none;touch-action:none;overflow:hidden}
  #plantao canvas.v{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;cursor:pointer}
  #plantao button{font:inherit;color:#ffe9a8;background:rgba(22,18,36,.92);border:2px solid #6a5a90;border-radius:8px;cursor:pointer;touch-action:none}
  #plantao button.on{background:#ffd94a;color:#1a1300;border-color:#ffd94a}
  #plantao button.warn{border-color:#ff5d4e;box-shadow:0 0 12px #ff5d4e}
  #plantao .hud{position:absolute;inset:auto;pointer-events:none;text-shadow:2px 2px 0 #000}
  #plantao .hora{right:calc(14px + env(safe-area-inset-right));top:62px;font-size:34px;text-align:right}
  #plantao .bat{left:calc(14px + env(safe-area-inset-left));bottom:calc(80px + env(safe-area-inset-bottom));font-size:22px}
  #plantao .bat i{display:block;width:170px;height:12px;border:2px solid #ffe9a8;margin-top:3px} #plantao .bat b{display:block;height:100%;background:#9fe3aa}
  #plantao .msg{left:50%;top:13%;transform:translateX(-50%);font-size:clamp(17px,3.4vmin,26px);text-align:center;width:min(90vw,640px)}
  #plantao .barra{position:absolute;left:env(safe-area-inset-left);right:env(safe-area-inset-right);bottom:calc(8px + env(safe-area-inset-bottom));display:flex;gap:6px;justify-content:center;flex-wrap:wrap;padding:0 6px}
  #plantao .barra button{font-size:clamp(16px,3.2vmin,22px);padding:8px 10px;min-height:52px;min-width:80px}
  #plantao .barra .cam{min-width:130px;border-color:#9fe3aa}
  #plantao kbd{display:inline-block;margin-left:6px;padding:0 5px;font:inherit;font-size:.78em;line-height:1.25;color:#1a1300;background:#ffe9a8;border-radius:4px;vertical-align:middle}
  #plantao .sai{position:absolute;left:calc(10px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));font-size:19px;padding:6px 12px;z-index:5}
  #plantao .ajuda{position:absolute;left:calc(96px + env(safe-area-inset-left));top:calc(10px + env(safe-area-inset-top));font-size:19px;padding:6px 12px;z-index:5}
  #plantao .tab{position:absolute;inset:0;pointer-events:none;transform:translateY(103%);transition:transform .22s cubic-bezier(.2,.8,.3,1);border-top:10px solid #17141f;box-shadow:inset 0 0 90px #000}
  #plantao.cams .tab{transform:none}
  #plantao .nome{position:absolute;left:calc(14px + env(safe-area-inset-left));top:62px;font-size:26px;background:rgba(0,0,0,.6);padding:2px 10px}
  #plantao .nome:before{content:'● ';color:#ff5d4e}
  #plantao .mapa{position:absolute;right:calc(10px + env(safe-area-inset-right));bottom:calc(72px + env(safe-area-inset-bottom));width:min(46vw,330px);height:min(46vh,250px);background:rgba(8,10,16,.86);border:2px solid #6a5a90;border-radius:10px;pointer-events:auto;display:none}
  #plantao.cams .mapa{display:block}
  #plantao.cams .bat{bottom:80px}
  #plantao .mapa button{position:absolute;transform:translate(-50%,0);font-size:clamp(11px,2.2vmin,16px);padding:4px 5px;min-width:22%;line-height:1}
  #plantao .mapa .voce{position:absolute;left:50%;top:84%;transform:translateX(-50%);font-size:15px;color:#9fe3aa}
  #plantao .acoes{position:absolute;left:calc(10px + env(safe-area-inset-left));top:100px;display:none;flex-direction:column;gap:6px;pointer-events:auto}
  #plantao.cams .acoes{display:flex} #plantao .acoes button{font-size:18px;padding:7px 10px}
  #plantao .estatica{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:0;image-rendering:pixelated}
  #plantao .jfx{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .35s;z-index:2}
  #plantao.jump .barra,#plantao.jump .hud,#plantao.jump .acoes,#plantao.jump .mapa{visibility:hidden}
  #plantao .tela{position:absolute;inset:0;background:rgba(5,4,10,.97);display:flex;flex-direction:column;align-items:center;justify-content:safe center;overflow:auto;touch-action:pan-y;padding:20px;text-align:center;gap:8px;z-index:3}
  #plantao .tela h2{font-weight:400;margin:0;font-size:clamp(28px,6vmin,52px);color:#ff8f6a}
  #plantao .tela p{margin:0;max-width:640px;font-size:clamp(16px,2.8vmin,21px);text-align:left} #plantao .tela b{color:#ffd94a;font-weight:400}
  #plantao .tela button{font-size:26px;padding:10px 30px;margin-top:10px;flex-shrink:0}
  @media (max-height:460px){#plantao .barra button{min-height:40px;padding:4px 8px;min-width:62px}#plantao .bat{bottom:56px;font-size:17px}#plantao .mapa{bottom:52px;height:56vh}#plantao.cams .bat{bottom:56px}#plantao .hora{font-size:24px}}
  </style><canvas class="v"></canvas><canvas class="estatica" width="96" height="60"></canvas><div class="jfx"></div>
  <div class="tab"><div class="nome"></div></div>
  <div class="mapa">${CAMS.map((c, i) => `<button data-c="${i}" style="left:${c.m[0]}%;top:${c.m[1] - 2}%">${i + 1} ${c.n}</button>`).join('')}<div class="voce">▲ VOCÊ</div></div>
  <div class="acoes"><button data-a="prox">PRÓXIMA CÂMERA</button><button data-a="som">TOCAR FIU FIU FALSO</button><button data-a="reboot">REINICIAR CÂMERA</button></div>
  <div class="hud hora"></div><div class="hud bat">BATERIA <span></span><i><b></b></i><small></small></div><div class="hud msg"></div>
  <button class="sai" data-a="sair">SAIR</button><button class="ajuda" data-a="ajuda">?</button>
  <div class="barra"><button data-a="pE">PORTA ESQ</button><button data-a="lE">LUZ ESQ</button><button data-a="duto">DUTO</button><button class="cam" data-a="cam">CÂMERAS</button><button data-a="ventil">VENTILADOR</button><button data-a="lD">LUZ DIR</button><button data-a="pD">PORTA DIR</button></div>`;
  document.body.appendChild(ov);
  const $q = s => ov.querySelector(s), btn = a => ov.querySelector(`[data-a="${a}"]`);

  /* ---------------- som ---------------- */
  const AC = E.ac(); let saida = null, S = null, fechado = false, pausado = false;
  const lacos = new Map();   // nós em laço ativos: nome -> { parar() }
  if (AC) { try { AC.resume(); } catch (e) {} saida = AC.createGain(); saida.gain.value = 1; saida.connect(E.master || AC.destination); S = criaSint(AC, saida); }
  const Lfase = E.L, Lbus = Lfase && Lfase.bus;
  if (Lbus && AC) Lbus.gain.setTargetAtTime(0, AC.currentTime, .15);   // o zumbido da sala branca não toca aqui dentro
  E.musicaCala && E.musicaCala('plantao', true); E.cortaVoz && E.cortaVoz();   // nem música nem narração por cima
  const osc = (...a) => { if (S && !fechado) S.osc(...a); }, ruido = (...a) => { if (S && !fechado) S.ruido(...a); };
  // direção: posição no escritório (x, z) -> pan, levando em conta pra onde você está olhando
  const panDe = (x, z) => { const dx = x, dz = z - .55, l = Math.hypot(dx, dz) || 1; return Math.max(-.95, Math.min(.95, (dx * Math.cos(olhar) - dz * Math.sin(olhar)) / l)); };
  const PAN = { L: () => panDe(-3.9, -.85), R: () => panDe(3.9, -.85), duto: () => panDe(.2, -1.4), dep: () => panDe(-5.5, -3.2), janela: () => panDe(0, -3.5) };
  const abafa = () => G.vent && G.bat > 0 ? .6 : 1;   // o ventilador cobre os passos: ruído de fundo tem preço
  // sons indispensáveis das mecânicas
  const toque = (f, d = .08, v = .05, tipo = 'square', pan) => osc(tipo, f, null, d, v, { pan });
  const clique = pan => ruido(.04, .12, 3500, 'highpass', { pan });
  const batida = (pan, v = .22) => { ruido(.2, v, 450, 'lowpass', { pan }); osc('square', 90, 45, .22, v * .5, { pan }); };
  const sino = () => { osc('triangle', 1320, null, .9, .06); osc('sine', 1980, null, .7, .03, { atraso: .08 }); };
  const estatica = (s = .25) => { estT = s; ruido(Math.min(.3, s), .05, 3000, 'highpass'); };
  // sons dos visitantes (cada um com timbre próprio)
  const passosMiudo = (pan, v) => { for (let k = 0; k < 3; k++) ruido(.035, v, 3000, 'bandpass', { pan, atraso: k * .09 + Math.random() * .02, q: 2 }); };   // Acerolito: pititi
  const passoPesado = (pan, v) => { ruido(.16, v, 230, 'lowpass', { pan }); osc('sine', 90, 40, .2, v * 1.2, { pan }); };                              // Rosengo: tum
  const tilintar = (pan, v) => [3300, 4200].forEach((f, k) => osc('sine', f, f * .97, .16, v * .35, { pan, atraso: k * .03 }));                          // Douradex: plaquinha
  const clop = (pan, v) => { ruido(.07, v, 700, 'bandpass', { pan, q: 1.5 }); tilintar(pan, v); };
  const arranha = (pan, v, n = 4) => { for (let k = 0; k < n; k++) ruido(.05, v, 5000, 'highpass', { pan, atraso: k * .06 + Math.random() * .02 }); };     // RataBrumga: unhas
  const bolhinha = (pan, v) => osc('sine', rnd(260, 420), rnd(800, 1200), .13, v, { pan });                                                              // Bibilulu: blub
  // laços (ventilador): ligam e desligam de verdade, soltando os nós
  function laco(nome, liga) {
    if (!liga) { const l = lacos.get(nome); if (l) { lacos.delete(nome); l.parar(); } return; }
    if (lacos.has(nome) || !S || fechado) return;
    if (nome === 'vent') {
      const t = AC.currentTime, src = AC.createBufferSource(); src.buffer = S.buf; src.loop = true;
      const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 430; bp.Q.value = .7;
      const g = AC.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(.075, t, .15);
      const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 5.2; lg.gain.value = .02; lfo.connect(lg); lg.connect(g.gain);   // as pás passando
      src.connect(bp); bp.connect(g); S.lig(g, .3); src.start(t, Math.random()); lfo.start(t);
      lacos.set(nome, { parar() { const a = AC.currentTime; g.gain.cancelScheduledValues(a); g.gain.setTargetAtTime(0, a, .03); src.stop(a + .15); lfo.stop(a + .15); src.onended = () => { try { src.disconnect(); bp.disconnect(); g.disconnect(); lfo.disconnect(); lg.disconnect(); } catch (e) {} }; } });
    }
  }
  const paraLacos = () => { for (const n of [...lacos.keys()]) laco(n, false); };

  /* ---------------- cena ---------------- */
  const canvas = $q('canvas.v');
  const R = new THREE.WebGLRenderer({ canvas, antialias: false });
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05040a);
  const cam = new THREE.PerspectiveCamera(66, 16 / 9, .1, 60); cam.rotation.order = 'YXZ';
  const mat = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c }, o));
  const bas = (c, o = {}) => new THREE.MeshBasicMaterial(Object.assign({ color: c }, o));
  const box = (w, h, d, m, x, y, z, pai = scene) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); pai.add(o); return o; };
  const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; return t; };
  const placa = (txt, w, h, cor = '#ffe9a8', fundo = '#241726') => { const c = document.createElement('canvas'); c.width = 256; c.height = Math.round(256 * h / w); const g = c.getContext('2d'); g.fillStyle = fundo; g.fillRect(0, 0, c.width, c.height); g.fillStyle = cor; g.textAlign = 'center'; g.textBaseline = 'middle'; let f = 44; do { g.font = `${f}px VT323, monospace`; f -= 2; } while (g.measureText(txt).width > 240 && f > 10); g.fillText(txt, 128, c.height / 2); return new THREE.Mesh(new THREE.PlaneGeometry(w, h), bas(0xffffff, { map: tex(c) })); };
  scene.add(new THREE.HemisphereLight(0x8a80b0, 0x201818, .9));
  const lampada = new THREE.PointLight(0xffd8a0, 9, 9, 1.4); lampada.position.set(0, 2.7, 0); scene.add(lampada);

  // escritório: x -3..3, z -3..2.5, você sentado olhando pra -z
  const parede = mat(0x4a3d5c), chao = mat(0x2c2434), metal = mat(0x8a8c98), madeira = mat(0x6a4a2c), preto = mat(0x14121a);
  box(6.4, .1, 6, chao, 0, -.05, -.25); box(6.4, .1, 6, mat(0x241e30), 0, 3.05, -.25);
  box(6.4, 3, .1, parede, 0, 1.5, 2.55);
  // parede da frente com a janela
  box(2.1, 3, .1, parede, -2.15, 1.5, -3.05); box(2.1, 3, .1, parede, 2.15, 1.5, -3.05); box(2.2, 1.1, .1, parede, 0, .55, -3.05); box(2.2, .7, .1, parede, 0, 2.65, -3.05);
  for (const x of [-1.1, 0, 1.1]) box(.07, 1.25, .14, madeira, x, 1.7, -3.02);
  box(2.3, .07, .16, madeira, 0, 1.1, -3.0); box(2.3, .07, .16, madeira, 0, 2.3, -3.0);
  box(4, 3, .1, bas(0x0a0c20), 0, 1.5, -4.6);   // a noite lá fora
  { const lua = new THREE.Mesh(new THREE.CircleGeometry(.16, 12), bas(0xf4f0d0)); lua.position.set(.62, 2.08, -4.5); scene.add(lua); }
  const s67 = placa('SÓ ENTRA QUEM TEM AURA', 1.9, .3); s67.position.set(0, 2.68, -2.98); scene.add(s67);
  // paredes laterais com o vão das portas (z -1.5 .. -.2)
  const portas = {};
  for (const [k, s] of [['L', -1], ['R', 1]]) {
    const x = s * 3.05;
    box(.1, 3, 1.55, parede, x, 1.5, -2.28); box(.1, 3, 2.75, parede, x, 1.5, 1.17); box(.1, .7, 1.3, parede, x, 2.65, -.85);
    for (const z of [-1.52, -.18]) box(.18, 2.3, .09, metal, x - s * .02, 1.15, z);
    box(.18, .09, 1.43, metal, x - s * .02, 2.31, -.85);
    // corredor atrás da porta
    box(2, .1, 1.5, mat(0x1c1a22), s * 4.1, -.05, -.85); box(.1, 3, 1.5, mat(0x20222c), s * 5.1, 1.5, -.85);
    for (const z of [-1.65, -.05]) box(2, 3, .1, mat(0x2a2c38), s * 4.1, 1.5, z);
    const luz = new THREE.PointLight(0xfff2c0, 0, 4, 1.2); luz.position.set(s * 3.7, 2.2, -.85); scene.add(luz);
    const porta = new THREE.Group(); porta.position.set(s * 2.99, 3.45, -.85); scene.add(porta);
    box(.09, 2.3, 1.28, mat(0x70727e), 0, 0, 0, porta);
    for (let y = -1; y <= 1; y += .33) box(.11, .05, 1.28, preto, 0, y, 0, porta);
    for (let i = 0; i < 6; i++) box(.115, .16, .12, mat(i % 2 ? 0x1a1a1a : 0xd8b030), 0, -1.05, -.5 + i * .2, porta);
    // painel com os botões 3D
    box(.08, .62, .34, preto, s * 2.96, 1.3, .14);
    const bP = box(.09, .19, .2, mat(0xb02820, { emissive: 0x300806 }), s * 2.92, 1.44, .14), bL = box(.09, .19, .2, mat(0xd8d0a0, { emissive: 0x201c08 }), s * 2.92, 1.16, .14);
    bP.userData.a = k === 'L' ? 'pE' : 'pD'; bL.userData.a = k === 'L' ? 'lE' : 'lD';
    const tP = placa('PORTA', .3, .08); tP.position.set(s * 2.87, 1.59, .14); tP.rotation.y = -s * Math.PI / 2; scene.add(tP);
    const tL = placa('LUZ', .3, .08); tL.position.set(s * 2.87, 1.01, .14); tL.rotation.y = -s * Math.PI / 2; scene.add(tL);
    portas[k] = { porta, luz, bP, bL };
  }
  // duto no teto
  box(1.2, .06, 1.2, preto, 0, 2.99, -1.4); for (const x of [-.62, .62]) box(.06, .08, 1.3, metal, x, 2.96, -1.4);
  const tampa = box(1.18, .05, 1.18, mat(0x9a9ca8), 0, 2.93, -2.62); for (let i = -4; i <= 4; i += 2) box(1.1, .02, .05, preto, 0, -.035, i * .12, tampa);
  const bDuto = box(.24, .2, .08, mat(0x2a90b0, { emissive: 0x082830 }), 1.45, 2.45, -2.96); bDuto.userData.a = 'duto';
  { const t = placa('DUTO', .34, .09); t.position.set(1.45, 2.63, -2.98); scene.add(t); }
  // mesa e coisas
  box(2.6, .09, .8, madeira, 0, .82, -1.75); for (const x of [-1.2, 1.2]) box(.1, .8, .7, madeira, x, .4, -1.75);
  const monitor = box(.62, .4, .08, preto, -.35, 1.1, -1.95); monitor.userData.a = 'cam'; { const t = placa('CÂMERAS', .54, .32, '#9fe3aa', '#10281c'); t.position.set(-.35, 1.1, -1.9); t.userData.a = 'cam'; scene.add(t); }
  const vent = new THREE.Group(); vent.position.set(.75, 1.12, -1.8); scene.add(vent); box(.07, .24, .07, preto, .75, .96, -1.84);
  const pas = new THREE.Group(); vent.add(pas); for (let i = 0; i < 3; i++) { const p = box(.2, .07, .015, metal, 0, 0, 0, pas); p.geometry.translate(.1, 0, 0); p.rotation.z = i * 2.094; p.userData.a = 'ventil'; }
  const fone = box(.22, .08, .16, mat(0xc03028), -1.0, .91, -1.62); fone.userData.a = 'fone';
  const pato = new THREE.Group(); pato.position.set(.28, .93, -1.55); scene.add(pato);
  { const a = new THREE.Mesh(new THREE.SphereGeometry(.07, 8, 6), mat(0xf4c828)); pato.add(a); const b = new THREE.Mesh(new THREE.SphereGeometry(.045, 8, 6), mat(0xf4c828)); b.position.set(0, .085, .02); pato.add(b); box(.035, .02, .04, mat(0xe8701c), 0, .075, .07, pato); a.userData.a = b.userData.a = 'pato'; }
  const goiaba = new THREE.Mesh(new THREE.SphereGeometry(.09, 10, 8), mat(0xffd23a, { emissive: 0x806008 })); goiaba.position.set(1.0, .96, -1.55); goiaba.userData.a = 'goiaba'; goiaba.visible = false; scene.add(goiaba);
  const quadro = (nome, w, h, x, y, z, ry) => { const q = E.quadro(nome, w, h, '#efe6d0'); q.position.set(x, y, z); q.rotation.y = ry; scene.add(q); q.userData.a = 'quadro_' + nome; return q; };
  quadro('homemDistinto', .55, .75, -1.95, 1.75, -2.98, 0); quadro('bicho', .55, .75, 2.12, 1.55, -2.98, 0);
  const poster = placa('67', .45, .3, '#ffd23a', '#401820'); poster.position.set(-2.98, 2.0, 1.0); poster.rotation.y = Math.PI / 2; poster.userData.a = 'p67'; scene.add(poster);

  /* ---------------- salas das câmeras (longe do escritório) ---------------- */
  const salas = CAMS.map((c, i) => {
    const ox = 40 + i * 16, g = new THREE.Group(); g.position.set(ox, 0, 0); scene.add(g);
    const base = new THREE.Color(c.cor), claro = base.clone().multiplyScalar(1.5), esc = base.clone().multiplyScalar(.7);
    box(7, .1, 8, mat(esc), 0, -.05, 0, g); box(7, 4, .1, mat(base), 0, 2, -4, g); box(.1, 4, 8, mat(claro), -3.5, 2, 0, g); box(.1, 4, 8, mat(claro), 3.5, 2, 0, g);
    const l = new THREE.PointLight(0xe8e0ff, 14, 11, 1.3); l.position.set(0, 3.2, 1); g.add(l);
    const t = placa(c.n, 1.8, .36); t.position.set(0, 2.75, -3.9); g.add(t);
    if (i === PORT) { for (let x = -1.8; x <= 1.8; x += .3) box(.07, 2.3, .07, mat(0xd8b040, { emissive: 0x302408 }), x, 1.15, -2.8, g); box(3.9, .14, .12, mat(0xd8b040), 0, 2.35, -2.8, g); }
    if (i === CALC) { for (let z = -3; z < 3; z += .8) box(6.8, .02, .04, mat(0x22221e), 0, .02, z, g); box(.12, 2.6, .12, preto, 2.4, 1.3, -2, g); box(.34, .18, .34, bas(0xfff0b0), 2.4, 2.65, -2, g); box(1.2, 1.4, .1, mat(0x7a3a30), -2.2, .7, -3.8, g); }
    if (i === MATA) for (let k = 0; k < 46; k++) { const x = -3.3 + (k * 1.37) % 6.6, z = -3.7 + (k * .91) % 3.4, h = .5 + (k % 5) * .28; const m = new THREE.Mesh(new THREE.ConeGeometry(.22, h, 6), mat(k % 3 ? 0x2f6a38 : 0x24502c)); m.position.set(x, h / 2, z); if (Math.abs(x) > .9 || z < -2.4) g.add(m); }
    if (i === COZ) { box(3.4, .9, .8, mat(0x8a6a4a), -1.5, .45, -3.5, g); box(1, 2, .8, mat(0xd8dce0), 2.4, 1, -3.4, g); for (let k = 0; k < 5; k++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.14, .12, .2, 8), metal); p.position.set(-2.8 + k * .6, 1.0, -3.4); g.add(p); } }
    if (i === DEP) for (let k = 0; k < 11; k++) { const x = (k % 2 ? -1 : 1) * (1.6 + (k % 3) * .55), y = .35 + (k % 3 === 2 ? .7 : 0); box(.7, .7, .7, mat(k % 2 ? 0x8a6a3a : 0x7a5a30), x, y, -3.3 + (k % 4) * .5, g); }
    if (i === COR_O || i === COR_L) { for (const x of [-2.4, 2.4]) box(.3, 3.4, 6, mat(esc), x, 1.7, -.6, g); for (let z = -3; z <= 1; z += 2) box(1, .05, .3, bas(0xcfd8ff), 0, 3.4, z, g); box(1.3, 2.3, .1, preto, 0, 1.15, -3.92, g); }
    if (i === DUTO) { for (const [x, y, w, h] of [[-1.7, 1, .2, 2.2], [1.7, 1, .2, 2.2], [0, 2.1, 3.6, .2]]) box(w, h, 7, mat(0x6a7078), x, y, -.6, g); for (let z = -3.4; z < 2; z += 1.1) box(3.5, .06, .08, preto, 0, .04, z, g); }
    const vistas = new THREE.PerspectiveCamera(62, 16 / 9, .1, 14);
    vistas.position.set(ox + (i % 2 ? 1.6 : -1.6), i === DUTO ? 1.7 : 2.7, 3.6); vistas.lookAt(ox, i === DUTO ? .6 : .9, -1.6);
    return { g, ox, view: vistas };
  });

  /* ---------------- figuras ---------------- */
  const bolha = bolhaCanvas(), ALT = { acerolito: 1.5, rosengo: 2.05, douradex: 2.1, ratabrumga: .85, bibilulu: .85, passarex: 2.2 };
  function figura(nome) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), bas(0xffffff, { transparent: true, alphaTest: .06, side: THREE.DoubleSide }));
    const monta = (src, asp) => { if (fechado) return; m.material.map = tex(src); m.material.needsUpdate = true; const h = ALT[nome]; m.userData.h = h; m.scale.set(h * asp, h, 1); };
    if (nome === 'bibilulu') monta(bolha, 1);
    else { m.scale.set(.001, .001, 1); const ci = E.clubImg(nome); ci.ready.then(r => { const c = document.createElement('canvas'); c.width = r.W; c.height = r.H; c.getContext('2d').drawImage(r.img, 0, 0); monta(c, r.aspect); }); }
    m.userData.h = ALT[nome]; m.visible = false; scene.add(m); return m;
  }
  const F = {}; for (const n of Object.keys(NOMES)) F[n] = figura(n);
  const naSala = (n, i, dx = 0, dz = -1) => { const m = F[n]; m.visible = true; m.position.set(salas[i].ox + dx, m.userData.h / 2 + (n === 'bibilulu' ? .7 : 0), dz); m.rotation.y = i % 2 ? .35 : -.35; };

  /* ---------------- estado ---------------- */
  let G, raf = 0, ultimo = performance.now(), olhar = 0, olharAlvo = 0, olharY = -.04, estT = 0, arrasto = null, morto = false, lampI = 9, vel = 1;
  const Z = { ace: 0, dou: 0, rat: 0, ros: 0, bib: 0, estalo: 0, pas: 0, banho: 0, semBat: 0 };   // relógios dos sons
  const diz = (t, s = 3) => { G.msg = t; G.msgT = s; E.falaSolta(t.replace(' (no quadro)', '')); };   // 'NOME: fala' também sai na voz do personagem
  function nova() {
    G = { rodando: false, t: 0, bat: 100, porta: { L: false, R: false }, luz: { L: false, R: false }, duto: false, cams: false, cam: 0, vent: true, msg: '', msgT: 0,
      quebrada: -1, som: 0, apagao: 0, semBat: 0, semBatMax: 0, apagou: false, evento: 14, ligou: 0, goiabaT: 0, pisca: 0, jump: null, jT: 0, venceu: false, final: false,
      ace: { i: 0, cd: 7, rota: [PORT, CALC, COR_O], porta: 0 },
      ros: { fase: 0, anima: 0, corre: 0 },
      dou: { i: 0, cd: 13, rota: [MATA, COZ, COR_L], porta: 0, banho: 0 },
      rat: { i: 0, cd: 18, rota: [COZ, DUTO], porta: 0 },
      bib: { cd: 24, cam: -1, sala: 0, vida: 0, x: 0 },
      pas: { fase: 0, cd: 2 * HORA, olhado: 0, janela: 0, quieto: 0 },
    };
    morto = false; lampI = 9; ov.classList.remove('cams', 'jump'); $q('.jfx').style.opacity = 0; for (const k in F) F[k].visible = false;
    Object.assign(Z, { ace: 0, dou: 0, rat: 0, ros: rnd(4, 8), bib: rnd(2, 4), estalo: rnd(14, 26), pas: 0, banho: 0, semBat: 0 }); sync();
  }
  function tela(titulo, corpo, botao, aoClicar, pausa = false) {
    const d = document.createElement('div'); d.className = 'tela'; if (pausa) d.dataset.p = 1; d.innerHTML = `<h2>${titulo}</h2>${corpo}<button>${botao}</button>`; ov.appendChild(d);
    d.querySelector('button').onclick = e => { e.stopPropagation(); d.remove(); aoClicar(); };
  }
  const guia = () => Object.keys(COMO).map(n => `<p><b>${NOMES[n]}:</b> ${COMO[n]}</p>`).join('');
  function sync() {
    if (!G) return;
    const on = (a, v) => btn(a).classList.toggle('on', !!v);
    on('pE', G.porta.L); on('pD', G.porta.R); on('lE', G.luz.L); on('lD', G.luz.R); on('duto', G.duto); on('cam', G.cams); on('ventil', G.vent);
    ov.classList.toggle('cams', G.cams);
    ov.querySelectorAll('.mapa button').forEach((b, i) => b.classList.toggle('on', i === G.cam));
    $q('.nome').textContent = `CAM ${G.cam + 1} · ${CAMS[G.cam].n}`;
  }
  const temTela = () => !!ov.querySelector('.tela');
  // pausa: abre uma tela e congela a noite (e o som, que depende de G.rodando)
  function pausar(titulo = 'PAUSADO', corpo = '<p style="text-align:center">A noite está parada. A bateria não gasta.</p>') {
    if (fechado || G.jump || G.venceu || temTela() || !G.rodando) return;
    G.rodando = false; tela(titulo, corpo, 'VOLTAR', () => { G.rodando = true; }, true);
  }
  function energiaAcabou() {
    G.apagou = true; G.bat = 0; G.porta.L = G.porta.R = G.duto = G.cams = G.vent = false; G.luz.L = G.luz.R = false; goiaba.visible = false; G.goiabaT = 0;
    G.semBatMax = rnd(12, 46); sync(); laco('vent', false);
    osc('sawtooth', 200, 30, 1.2, .1, { f: ['lowpass', 700] }); diz('SEM BATERIA. Reze pelas 6h.', 6);
  }
  function acao(a) {
    if (fechado) return;
    if (a === 'sair') return fechar(G.venceu);
    if (a === 'ajuda') { if (!temTela() && !G.jump && G.rodando) pausar('QUEM VEM VISITAR', guia()); return; }
    if (!G.rodando || G.jump) return;
    if (a === 'quadro_homemDistinto') return diz('HOMEM-DISTINTO (no quadro): Eu sei.');
    if (a === 'quadro_bicho') return diz('O Bicho Que Sabe sabe que você está com sono.');
    if (a === 'p67') { toque(670); toque(760); return diz('67.'); }
    if (a === 'pato') { G.patos = (G.patos || 0) + 1; if (G.patos === 5) { E.META.egg = Object.assign({}, E.META.egg, { pato: 1 }); E.salvarMeta(); sino(); G.ace.cd += 1.5; return diz('SEGREDO! Pato de cabeça liberado no criador.', 4); } osc('square', 900, 500, .12, .06); G.ace.cd += 1.5; return diz('QUÉC. (O Acerolito parou pra escutar.)', 2); }
    if (a === 'goiaba') { if (goiaba.visible && !G.apagou) { G.goiabaT = 0; goiaba.visible = false; G.bat = Math.min(100, G.bat + 8); sino(); diz('Goiaba dourada: +8% de bateria.'); } return; }
    if (a === 'fone') { if (G.ligou > 0) { G.ligou = 0; diz('HOMEM-DISTINTO: ' + dica(), 6); clique(); } else diz('(Sem ligação.)', 1.5); return; }
    if (G.bat <= 0) return;
    if (a === 'pE' || a === 'pD') { const k = a === 'pE' ? 'L' : 'R', pan = k === 'L' ? -.8 : .8; G.porta[k] = !G.porta[k]; if (G.porta[k]) batida(pan, .25); else { ruido(.15, .1, 900, 'bandpass', { pan }); osc('sine', 110, 150, .18, .05, { pan }); } }
    if (a === 'lE' || a === 'lD') { const k = a === 'lE' ? 'L' : 'R'; G.luz[k] = !G.luz[k]; if (G.luz[k]) G.luz[k === 'L' ? 'R' : 'L'] = false; clique(k === 'L' ? -.7 : .7); }
    if (a === 'duto') { G.duto = !G.duto; ruido(.25, .14, 900, 'lowpass', { pan: .1 }); }
    if (a === 'ventil') { G.vent = !G.vent; clique(.3); }
    if (a === 'cam') { G.cams = !G.cams; G.luz.L = G.luz.R = false; estatica(.2); }
    if (a === 'prox') { if (!G.cams) return acao('cam'); G.cam = (G.cam + 1) % CAMS.length; estatica(.2); }
    if (a === 'som' && G.cams) { if (G.som > 0) return diz(`Alto-falante recarregando (${Math.ceil(G.som)}s).`, 1.5); G.som = 14; G.bat -= 2; E.whistle && E.whistle(.1, { dest: saida }); if (G.cam === CALC || G.cam === PORT || G.cam === COR_O) { G.ace.i = 0; G.ace.porta = 0; G.ace.cd = 9; diz('O Acerolito foi atrás do assobio.'); } else if (G.cam === MATA || G.cam === COZ || G.cam === COR_L) { G.dou.i = 0; G.dou.porta = 0; G.dou.cd = 9; diz('DOURADEX: É por ali, confia! (e foi embora)'); } else diz('Ninguém ligou pra esse assobio.', 2); estatica(.3); }
    if (a === 'reboot' && G.cams && G.quebrada === G.cam) { G.quebrada = -1; G.bat -= 1; estatica(.6); diz('Câmera de volta.', 2); }
    sync();
  }
  const dica = () => G.rat.i ? 'A rata está andando. Olhe o duto.' : G.ros.fase > 1 ? 'O Rosengo está se animando no depósito.' : G.t > 2 * HORA ? 'Se ele aparecer na janela: tablet abaixado, luz apagada.' : 'Economize. Porta aberta não gasta nada.';
  function selCam(i) { if (!G.rodando || G.jump || G.bat <= 0 || i < 0 || i >= CAMS.length) return; if (!G.cams) { G.cams = true; G.luz.L = G.luz.R = false; } G.cam = i; estatica(.2); sync(); }
  function estoura() { if (!G.rodando || G.jump || G.bib.vida <= 0) return; G.bib.vida = 0; G.bib.cd = 20 + Math.random() * 8; F.bibilulu.visible = false; osc('sine', 1400, 200, .12, .09, { pan: panDe(F.bibilulu.position.x, F.bibilulu.position.z) }); diz('PLOC! Bibilulú...', 2); }
  // Controle (gamepad): nomes das ações aceitas por E.plantaoPad.acao(nome)
  const PAD = { portaEsq: 'pE', portaDir: 'pD', luzEsq: 'lE', luzDir: 'lD', duto: 'duto', camera: 'cam', proxCamera: 'prox', ventilador: 'ventil', ventil: 'ventil', assobio: 'som', som: 'som', reiniciar: 'reboot', telefone: 'fone', goiaba: 'goiaba', pato: 'pato', ajuda: 'ajuda' };
  const pad = {
    nomes: [...Object.keys(PAD), 'antCamera', 'cam1', 'cam2', 'cam3', 'cam4', 'cam5', 'cam6', 'cam7', 'cam8', 'estourar', 'olharEsq', 'olharDir', 'olharCentro', 'pausa', 'confirmar', 'sair'],
    acao(nome) {
      if (fechado) return false;
      if (nome === 'confirmar') { const t = ov.querySelector('.tela button'); if (t) { t.click(); return true; } return false; }
      if (nome === 'sair') { acao('sair'); return true; }
      if (nome === 'voltar') {   // B: fecha a ajuda ou o monitor; sem nada aberto, pausa (nunca abandona a noite sem querer)
        const t = ov.querySelector('.tela[data-p] button'); if (t) { t.click(); return true; } if (temTela()) return false;
        if (G.cams) acao('cam'); else pausar(); return true;
      }
      if (nome === 'pausa') { if (temTela()) ov.querySelector('.tela[data-p] button')?.click(); else pausar(); return true; }
      if (temTela()) return false;
      if (nome === 'olharEsq') { olharAlvo = 1.1; return true; }
      if (nome === 'olharDir') { olharAlvo = -1.1; return true; }
      if (nome === 'olharCentro') { olharAlvo = 0; return true; }
      if (nome === 'estourar') { estoura(); return true; }
      if (nome === 'antCamera') { if (!G.cams) acao('cam'); else selCam((G.cam + CAMS.length - 1) % CAMS.length); return true; }
      if (/^cam[1-8]$/.test(nome)) { selCam(+nome.slice(3) - 1); return true; }
      if (nome === 'usar') {   // A: o que estiver na sua frente agora
        if (G.cams) acao(G.quebrada === G.cam ? 'reboot' : 'som');
        else if (G.ligou > 0) acao('fone'); else if (G.bib.vida > 0 && F.bibilulu.visible) estoura(); else if (goiaba.visible && !G.apagou) acao('goiaba'); else return false;
        return true;
      }
      if (PAD[nome]) { acao(PAD[nome]); return true; }
      return false;
    },
    cams: () => !!(G && G.cams),
    // direcional no mapa das câmeras: vai pra mais próxima naquela direção
    navega(dx, dy) {
      if (temTela() || !G.cams) return; const a = CAMS[G.cam].m; let m = -1, md = 1e9;
      CAMS.forEach((c, i) => { if (i === G.cam) return; const x = c.m[0] - a[0], y = c.m[1] - a[1], f = x * dx + y * dy, l = Math.abs(x * dy) + Math.abs(y * dx); if (f < 3) return; const d = f + l * 2; if (d < md) { md = d; m = i; } });
      if (m < 0) m = (G.cam + (dx + dy > 0 ? 1 : CAMS.length - 1)) % CAMS.length;
      selCam(m);
    },
  };
  E.plantaoPad = pad;
  // v1.5.0: cada botão mostra a tecla (ou o botão do controle) do aparelho que você está usando agora; no toque, nada
  const DICAS = { teclado: { pE: 'A', lE: 'Q', duto: 'W', cam: 'S', ventil: 'V', lD: 'E', pD: 'D', prox: 'C', som: 'X', reboot: 'R', sair: 'F', ajuda: 'H' }, pad: { pE: 'LT', lE: 'LB', duto: '↑', cam: 'Y', ventil: '↓', lD: 'RB', pD: 'RT', prox: '✥', som: 'X', reboot: 'A', ajuda: 'SEL' } };
  const poeDicas = () => { const d = DICAS[E.entrada]; ov.querySelectorAll('button[data-a]').forEach(b => { let k = b.querySelector('kbd'); const t = d && d[b.dataset.a]; if (!t) { k && k.remove(); return; } if (!k) { k = document.createElement('kbd'); k.setAttribute('data-no-tr', ''); b.appendChild(k); } k.textContent = E.entrada === 'pad' && E.padRotulo ? E.padRotulo(t) : t; });
    const c = ov.querySelector('.tela .cmds'); if (c) c.textContent = comandos(); };
  const comandos = () => { const T = t => window.I18N ? I18N.T(t) : t, r = b => E.padRotulo(b); return E.entrada === 'pad' ? `${r('LT')}/${r('RT')} ${T('portas')} · ${r('LB')}/${r('RB')} ${T('luzes')} · ${r('Y')} ${T('câmeras')} · ${T('direcional: trocar de câmera, duto e ventilador')} · ${r('A')} ${T('usar')} · ${r('X')} ${T('assobio ou duto')} · ${r('B')} ${T('voltar')} · ${r('SEL')} ${T('ajuda')} · ${r('START')} ${T('pausa')}`
    : E.entrada === 'toque' ? '' : T('A porta esq · D porta dir · Q/E luzes · W duto · S câmeras · C próxima · 1-8 trocar · X assobio · R reiniciar câmera · T telefone · B estourar bolha · setas olhar · Esc pausa · F sai'); };
  const soltaDicas = E.aoEntrada ? E.aoEntrada(poeDicas) : () => {};

  ov.addEventListener('pointerdown', e => {
    const b = e.target.closest('button'); if (b && !b.closest('.tela')) { e.preventDefault(); if (b.dataset.c !== undefined) { if (G.rodando && !G.jump) { G.cam = +b.dataset.c; estatica(.22); sync(); } } else acao(b.dataset.a); return; }
    if (e.target === canvas) { arrasto = { x: e.clientX, y: e.clientY, o: olharAlvo, moveu: 0 }; }
  });
  const raio = new THREE.Raycaster();
  const mira = e => { raio.setFromCamera({ x: e.clientX / innerWidth * 2 - 1, y: -(e.clientY / innerHeight) * 2 + 1 }, cam); const h = raio.intersectObjects(scene.children, true).find(h => h.object.visible); return h && h.object; };
  const pm = e => { if (!G || G.cams || temTela()) return; if (arrasto) { arrasto.moveu += Math.abs(e.clientX - arrasto.x - (arrasto.ux || 0)); arrasto.ux = e.clientX - arrasto.x; olharAlvo = Math.max(-1.15, Math.min(1.15, arrasto.o + (e.clientX - arrasto.x) / innerWidth * 2.6)); } else if (e.pointerType === 'mouse') { const x = e.clientX / innerWidth * 2 - 1; olharAlvo = Math.abs(x) < .25 ? 0 : -Math.sign(x) * Math.min(1, (Math.abs(x) - .25) / .6) * 1.15; } };
  const pu = e => { if (arrasto && arrasto.moveu < 12 && G.rodando && !G.cams && !G.jump) { const o = mira(e); if (o) { if (o === F.bibilulu && G.bib.vida > 0) estoura(); else if (o.userData.a) acao(o.userData.a); } } arrasto = null; };
  const pc = () => { arrasto = null; };
  addEventListener('pointermove', pm); addEventListener('pointerup', pu); addEventListener('pointercancel', pc);
  const tecla = e => {
    const m = { KeyA: 'pE', KeyQ: 'lE', KeyS: 'cam', Space: 'cam', KeyE: 'lD', KeyD: 'pD', KeyW: 'duto', KeyV: 'ventil', KeyR: 'reboot', KeyX: 'som', KeyF: 'sair', KeyT: 'fone', KeyC: 'prox', KeyH: 'ajuda' }[e.code];
    if (e.code === 'KeyG') return;
    e.stopPropagation(); e.stopImmediatePropagation(); e.preventDefault(); if (e.repeat) return;
    const t = ov.querySelector('.tela button'); if (t) { if (e.code === 'Enter' || e.code === 'Space') t.click(); else if (m === 'sair') acao('sair'); else if (e.code === 'Escape') ov.querySelector('.tela[data-p] button')?.click(); return; }
    if (e.code === 'Escape' || e.code === 'KeyP') return pausar();
    if (e.code === 'ArrowLeft') return void (olharAlvo = 1.1); if (e.code === 'ArrowRight') return void (olharAlvo = -1.1); if (e.code === 'ArrowDown' || e.code === 'ArrowUp') return void (olharAlvo = 0);
    if (e.code === 'KeyB') return estoura();
    if (m) acao(m); if (/^Digit[1-8]$/.test(e.code) && G.cams) { G.cam = +e.code.slice(-1) - 1; estatica(.2); sync(); }
  };
  addEventListener('keydown', tecla, true);
  const oculta = () => { if (document.hidden) pausar(); };
  document.addEventListener('visibilitychange', oculta); addEventListener('blur', oculta);

  /* ---------------- fim ---------------- */
  const FX = { acerolito: 'radial-gradient(ellipse at 50% 60%,transparent 35%,rgba(120,40,200,.55))', rosengo: 'radial-gradient(ellipse at 50% 50%,transparent 20%,rgba(150,10,0,.75))', douradex: 'radial-gradient(ellipse at 70% 50%,rgba(255,200,40,.28),rgba(60,40,0,.65))', ratabrumga: 'radial-gradient(ellipse at 50% 40%,transparent 25%,rgba(10,50,20,.8))', bibilulu: 'radial-gradient(ellipse at 50% 50%,rgba(120,255,230,.18),rgba(0,60,70,.6))', passarex: 'radial-gradient(ellipse at 50% 50%,transparent 15%,rgba(0,0,0,.9))' };
  function pega(n) {
    if (fechado || G.jump || G.venceu || !F[n]) return;
    G.jump = n; G.jT = 0;   // trava já: a derrota só é decidida uma vez
    let acabou = false; try { acabou = !!(E.derrota && E.derrota('plantao', 2500)); } catch (e) {}   // Alma de Ferro: true = a campanha acabou
    G.final = acabou; G.rodando = true; ov.classList.add('jump'); G.cams = false; G.porta.L = G.porta.R = false; sync(); olhar = olharAlvo = 0; paraLacos();
    for (const k in F) F[k].visible = false;
    $q('.jfx').style.background = FX[n]; $q('.jfx').style.opacity = 1;
    if (n === 'passarex') E.scream && E.scream(.58);
    else if (S) { somSusto(AC, saida, n); E.capSom && E.capSom('[screech]'); }
  }
  // cada um assusta do seu jeito (posição relativa à sua cadeira); luz sempre firme, sem piscar
  function susto(dt) {
    if (morto) return;
    G.jT += dt; const t = G.jT, n = G.jump, m = F[n], k = Math.min(1, t / .55), treme = a => (Math.random() - .5) * a * E.calma();
    m.visible = true; m.rotation.set(0, 0, 0); const h = ALT[n]; let x = 0, y = 1.3, z = -1.1, e = 1, tr = .08;
    lampada.color.setHex(0xffd8a0); lampada.intensity = 9;
    if (n === 'acerolito') { y = .1 + k * 1.1 + Math.abs(Math.sin(t * 9)) * .3 * (1 - t / 2); z = -1.3 + k * .45; e = .8 + k * .5; m.rotation.z = Math.sin(t * 14) * .18; lampada.color.setHex(0xffb060); lampada.intensity = 14; }
    if (n === 'douradex') { x = 2.6 * (1 - k) * (1 - k); y = 1.0; z = -1.0; e = .75 + k * .2; m.rotation.z = -.35 * (1 - k) + Math.sin(t * 8) * .03; lampada.color.setHex(0xffc830); lampada.intensity = 26 + Math.sin(t * 5) * 4; }
    if (n === 'ratabrumga') { y = 3.2 - k * 1.9 + Math.sin(k * 3.14) * .3; z = -1.5 + k * .8; e = .7 + k * .9; m.rotation.z = (1 - k) * 6.28; lampada.color.setHex(0x80ffb0); lampada.intensity = 5; tr = .05; }
    if (n === 'rosengo') { z = -2.9 + Math.pow(k, 3) * 2.05; y = 1.05 + Math.abs(Math.sin(t * 7)) * .14; x = Math.sin(t * 6) * .5 * (1 - k); lampada.color.setHex(0xff6a40); lampada.intensity = 12; tr = .12; }
    if (n === 'bibilulu') { e = .3 + t * 2.1; z = -1.2; y = 1.35 + Math.sin(t * 6) * .08; m.rotation.z = Math.sin(t * 4) * .3; if (t > 1.45) e = .01; lampada.color.setHex(0x70ffd8); lampada.intensity = 14; tr = .02; }
    if (n === 'passarex') { const escuro = t < .7; lampada.intensity = escuro ? .3 : 22; lampada.color.setHex(escuro ? 0xffffff : 0xff3030); z = escuro ? -2.8 : -.72; y = escuro ? 1.1 : .78; e = escuro ? 1 : 1.12; tr = escuro ? .01 : .08; }
    const asp = m.scale.x / m.scale.y || 1; m.scale.set(h * e * asp, h * e, 1); m.position.set(x + treme(tr), y + treme(tr), z);
    if (t > 2.1) { morto = true; m.visible = false; lampada.color.setHex(0xffd8a0); m.scale.set(h * asp, h, 1); $q('.jfx').style.opacity = 0;
      if (G.final) return fechar(false);   // campanha acabou (Alma de Ferro): sem "tentar de novo"
      tela(`${NOMES[n].toUpperCase()} TE PEGOU`, `<p><b>Da próxima:</b> ${COMO[n]}</p>`, 'TENTAR DE NOVO', () => { nova(); G.rodando = true; }); }
  }
  function vence() {
    if (G.jump || G.venceu) return;
    G.rodando = false; G.venceu = true; paraLacos(); sino(); [523, 659, 784, 1046, 1318].forEach((f, i) => osc('triangle', f, null, .6, .06, { atraso: .2 + i * .18 }));
    tela('6:00 AM', `<p style="text-align:center">O plantão acabou. Sobrou ${Math.ceil(G.bat)}% de bateria.<br>HOMEM-DISTINTO: Eu sei. Você tem aura.</p>`, 'CONTINUAR', () => fechar(true));
    if (G.bat >= 35) { E.META.sobra = 1; E.salvarMeta(); }
  }

  /* ---------------- noite ---------------- */
  // sons de movimento: quanto mais perto (i maior), mais alto; corredor esquerdo/direito com pan; o ventilador abafa
  function sonsAnda(nome, i) {
    if (nome === 'acerolito') { passosMiudo(PAN.L(), [0, .03, .075, .13][i] * abafa()); if (i === 3) { batida(PAN.L(), .06); diz('(Passinhos rápidos na porta esquerda.)', 2.5); } }
    if (nome === 'douradex') { clop(PAN.R(), [0, .03, .08, .14][i] * abafa()); if (i === 3) { osc('sawtooth', 110, 80, .5, .05, { pan: PAN.R(), f: ['lowpass', 400] }); diz(E.state.flags.douradexIgnorou ? '(Um tilintar na porta direita. Ele ainda lembra que você não ouviu o rumo.)' : '(Um tilintar na porta direita.)', E.state.flags.douradexIgnorou ? 3.4 : 2.5); } }
    if (nome === 'ratabrumga') { arranha(i === 1 ? PAN.duto() * .6 : PAN.duto(), [0, .035, .08][i], 5); if (i === 2) diz('(Arranhando no duto.)', 2.5); }
  }
  function sonsVai(nome) {
    const pan = nome === 'acerolito' ? PAN.L() : PAN.R();
    [.1, .05, .025].forEach((v, k) => { const f = () => (nome === 'acerolito' ? passosMiudo : clop)(pan, v * abafa()); if (k === 0) f(); else ruido(.05, v * .5, 2500, 'bandpass', { pan, atraso: k * .25 }); });
  }
  function chega(bot, nome, lado, dt) {   // quem está na porta: fechou, desiste; não fechou a tempo, entra
    bot.porta += dt * E.dif().ia;
    if (G.porta[lado]) { bot.fecha = (bot.fecha || 0) + dt; if (bot.fecha > 1.6) { bot.i = 0; bot.porta = bot.fecha = 0; bot.cd = 9 + Math.random() * 6; ruido(.3, .15, 250, 'lowpass', { pan: lado === 'L' ? -.8 : .8 }); sonsVai(nome); diz(nome === 'acerolito' ? 'ACEROLITO: Que isso?' : '(Passos indo embora.)', 2); } }
    else if (bot.porta > 7) pega(nome);
  }
  function anda(bot, dt, base, nome) { bot.cd -= dt * E.dif().ia * (1 + G.t / (HORA * 12)); if (bot.cd > 0) return false; bot.cd = base * (.8 + Math.random() * .5); bot.i++; sonsAnda(nome, bot.i); if (G.cams) estatica(.18); return true; }
  // a "trilha sonora" da noite é só o que acontece: aproximações, parada brusca (= ele está na porta) e estalos raros
  function sons(dt, olhando) {
    if (!S) return;
    const { ace: A, dou: D, rat: T, ros: O, bib: B, pas: P } = G, m = abafa();
    // Acerolito: pititi na porta esquerda; nos últimos instantes os passos PARAM
    if (A.i >= A.rota.length && A.porta < 5.4) { Z.ace -= dt; if (Z.ace <= 0) { Z.ace = .42; passosMiudo(PAN.L(), (.07 + A.porta * .012) * m * (G.porta.L ? .5 : 1)); } }
    // Douradex: clop e plaquinha; rosnado baixo; com a luz, ele ganim
    if (D.i >= D.rota.length && D.porta < 5.4) { Z.dou -= dt; if (Z.dou <= 0) { Z.dou = G.luz.R ? 9 : 1.25; if (!G.luz.R) { clop(PAN.R(), (.07 + D.porta * .01) * m * (G.porta.R ? .5 : 1)); osc('sawtooth', 100, 70, .55, .06 + D.porta * .008, { pan: PAN.R(), f: ['lowpass', 380] }); } } }
    if (D.i >= D.rota.length && G.luz.R && !G.porta.R && D.banho > 0 && Z.banho <= 0) { Z.banho = 99; osc('sawtooth', 900, 1700, .22, .06, { pan: PAN.R(), f: ['bandpass', 1500, 2] }); }
    if (!(D.banho > 0)) Z.banho = 0;
    // RataBrumga: unhas no duto, mais seguido a cada segundo; silêncio antes do bote
    if (T.i >= T.rota.length && T.porta < 5) { Z.rat -= dt; if (Z.rat <= 0) { Z.rat = Math.max(.3, 1.3 - T.porta * .2); arranha(PAN.duto(), (.06 + T.porta * .012) * (G.duto ? .5 : 1), 4); } }
    // El Rosengo: batidas abafadas no depósito se ninguém olha; correndo: galope que cresce e para antes do impacto
    if (O.corre > 0) { if (O.corre < 3.7) { Z.ros -= dt; if (Z.ros <= 0) { Z.ros = Math.max(.17, .36 - O.corre * .06); passoPesado(PAN.L(), (.09 + O.corre * .05) * (G.porta.L ? .6 : 1)); } } }
    else if (O.fase > 0 && olhando !== DEP) { Z.ros -= dt; if (Z.ros <= 0) { Z.ros = O.fase === 1 ? rnd(7, 11) : rnd(3.5, 6); ruido(.14, .06 * m + .02, 200, 'lowpass', { pan: PAN.dep() }); osc('sine', 70, 40, .22, .05, { pan: PAN.dep() }); } }
    // Bibilulu: bolhinhas fracas na câmera; no escritório, cada vez mais rápidas e perto
    if (B.vida > 0) { Z.bib -= dt; if (Z.bib <= 0) { Z.bib = Math.max(.45, 1.6 - B.vida * .13); const p = F.bibilulu.position; bolhinha(panDe(p.x, p.z), .035 + B.vida * .013); } }
    else if (B.cam >= 0) { Z.bib -= dt; if (Z.bib <= 0) { Z.bib = rnd(3, 5); bolhinha(rnd(-.7, .7), .02); } }
    // Passarex: assobio longe a cada passo da aproximação; na janela, o assobio volta mais perto (e fica mais forte)
    if (P.janela > 0) { Z.pas -= dt; if (Z.pas <= 0) { Z.pas = 3.4; E.whistle && E.whistle(.07 + P.janela * .012, { pan: PAN.janela(), dest: saida }); } } else Z.pas = 1.2;
    // sem bateria: ele vem; dois avisos antes do bote
    if (G.apagou) { if (G.semBat > G.semBatMax - 6 && !Z.semBat) { Z.semBat = 1; E.whistle && E.whistle(.05, { pan: PAN.janela(), dest: saida }); } if (G.semBat > G.semBatMax - 2.5 && Z.semBat === 1) { Z.semBat = 2; E.whistle && E.whistle(.1, { pan: PAN.janela(), dest: saida }); } }
    // estalos raros do prédio (nada de ruído de fundo: o silêncio é o que incomoda)
    Z.estalo -= dt; if (Z.estalo <= 0) { Z.estalo = rnd(16, 38); const pan = rnd(-.9, .9), r = (Math.random() * 3) | 0;
      if (r === 0) ruido(.02, .09, 3000, 'highpass', { pan });
      if (r === 1) { osc('sine', 230, 105, .4, .035, { pan }); ruido(.12, .04, 400, 'lowpass', { pan }); }
      if (r === 2) osc('triangle', 1100, 820, .55, .02, { pan: PAN.duto() }); }
    laco('vent', G.vent && G.bat > 0);
  }
  function ecoRota() {
    const f = E.state.flags, u = f.upper || {}, b = f.bichoF || {};
    return u.bat === 'fugiu' ? '(Você fugiu da Calçada. Os tênis ainda lembram.)' : u.bat === 'venceu' ? '(Os tênis dormem. A calçada ficou quieta.)' : b.fim === 'perdao' ? '(Alguém no arquivo agora sabe o que é perdão.)' : b.fim === 'batalha' ? '(O arquivo ficou quieto demais. Ele ainda está remendado.)' : '';
  }
  function noite(dt) {
    G.t += dt;
    const Df = E.dif(), di = dt * Df.ia;
    if (!G.eco && G.t > HORA * .6) { G.eco = 1; const t = ecoRota(); if (t) diz(t, 5); }   // v1.1: legenda sem voz sobre a rota escolhida na sala de brincar
    if (G.t >= HORA * 6) return vence();
    const olhando = G.cams && G.quebrada !== G.cam ? G.cam : -1;
    // bateria: base pequena e cada sistema ligado soma
    if (G.bat > 0) G.bat -= dt * Df.dreno * (.16 + (G.porta.L ? .42 : 0) + (G.porta.R ? .42 : 0) + (G.duto ? .3 : 0) + (G.luz.L || G.luz.R ? .35 : 0) + (G.cams ? .2 : 0) + (G.vent ? .07 : 0));
    if (G.bat <= 0 && !G.apagou) energiaAcabou();   // vale também quando outra coisa (Rosengo, assobio, bolha) esvazia a bateria
    if (G.apagou) { G.semBat += dt; if (G.semBat > G.semBatMax) return pega('passarex'); }
    G.som = Math.max(0, G.som - dt);
    // Acerolito
    const A = G.ace; if (A.i >= A.rota.length) chega(A, 'acerolito', 'L', dt); else anda(A, dt, 6.5, 'acerolito');
    if (G.jump) return;
    // Douradex: a luz manda ele embora
    const D = G.dou; if (D.i >= D.rota.length) { if (G.luz.R && !G.porta.R) { D.banho += dt; if (D.banho > 1.4) { D.i = 0; D.porta = D.banho = 0; D.cd = 12; ruido(.2, .08, 600, 'lowpass', { pan: .8 }); sonsVai('douradex'); diz('DOURADEX: Minha vista! Confia não!', 2); } } else chega(D, 'douradex', 'R', dt); } else anda(D, dt, 8.5, 'douradex');
    if (G.jump) return;
    // RataBrumga: duto
    const T = G.rat; if (T.i >= T.rota.length) { T.porta += di; if (G.duto) { if (T.porta > 1) { T.i = 0; T.porta = 0; T.cd = 15 + Math.random() * 8; osc('square', 3200, 1800, .16, .05, { pan: PAN.duto() }); ruido(.3, .14, 1200, 'lowpass', { pan: PAN.duto() }); diz('(Um guincho se afasta pelo duto.)', 2); } } else if (T.porta > 6) pega('ratabrumga'); } else anda(T, dt, 9, 'ratabrumga');
    if (G.jump) return;
    // El Rosengo: se anima quando ninguém olha
    const O = G.ros;
    if (O.corre > 0) { O.corre += di; if (G.porta.L && O.corre > 2.2) { O.corre = 0; O.fase = 0; G.bat -= 2; [0, .25, .5].forEach(d => batida(-.8, .26)); diz('EL ROSENGO! (bateu na porta e voltou)', 2.5); } else if (O.corre > 4.5) pega('rosengo'); }
    else { O.anima = Math.max(0, O.anima + (olhando === DEP ? -dt * 4 : di)); if (O.anima > 11 && G.t > 8) { O.anima = 0; O.fase++; osc('sawtooth', 75, 52, .5, .05, { pan: PAN.dep(), f: ['lowpass', 220] }); if (O.fase >= 3) { O.corre = .01; batida(PAN.dep(), .2); diz('(Alguém saiu correndo do depósito!)', 2); } } }
    if (G.jump) return;
    // Bibilulu
    const B = G.bib;
    if (B.vida > 0) { B.vida += di; G.bat -= dt * .35; if (B.vida > 9) pega('bibilulu'); }
    else { B.cd -= di; if (B.cam < 0 && B.cd <= 0) { B.cam = [PORT, CALC, MATA, COZ][(Math.random() * 4) | 0]; B.sala = 0; } if (B.cam >= 0) { B.sala += dt; if (olhando === B.cam || B.sala > 9) { B.vida = .01; B.cam = -1; B.x = (Math.random() - .5) * 2.4; Z.bib = .2; estatica(.7); osc('sine', 200, 900, .2, .08, { pan: panDe(B.x, -1.35) }); diz('Uma bolha saiu da câmera pro escritório!', 3); } } }
    if (G.jump) return;
    // Passarex
    const P = G.pas;
    if (P.janela > 0) { P.janela += di; const quieto = !G.cams && !G.luz.L && !G.luz.R; P.quieto = quieto ? P.quieto + dt : 0; if (P.quieto > 3) { P.janela = 0; P.fase = 0; P.cd = 17; diz('(O fiu fiu foi se afastando...)', 3); } else if (P.janela > 6.5) pega('passarex'); }
    else if (G.t > 2 * HORA) { P.cd -= di; if (olhando === PORT && P.fase === 1 || olhando === COZ && P.fase === 2) { P.olhado += dt; if (P.olhado > 2.2) { P.cd -= dt * 3; if (Math.random() < dt * 2.5) estatica(.1); } } else P.olhado = 0; if (P.cd <= 0) { P.fase++; P.cd = 9; if (P.fase >= 3) { P.janela = .01; P.quieto = 0; Z.pas = 3.4; E.whistle && E.whistle(.16, { pan: PAN.janela(), dest: saida }); diz('fiu fiu.', 2.5); } else E.whistle && E.whistle(.03, { pan: rnd(-.8, .8), dest: saida }); } }
    if (G.jump) return;
    // eventos aleatórios
    G.evento -= dt;
    if (G.evento <= 0) { G.evento = 13 + Math.random() * 9; const r = (Math.random() * 5) | 0;
      if (r === 0) { G.apagao = 2.2; diz('A luz do QG piscou.', 2); osc('sine', 55, null, 1.5, .1); }
      if (r === 1) { G.ligou = 8; diz('O telefone vermelho está tocando.', 4); }
      if (r === 2) { G.quebrada = (Math.random() * 8) | 0; diz(`Sinal perdido na CAM ${G.quebrada + 1}. Reinicie por ela.`, 4); }
      if (r === 3) { goiaba.visible = !G.apagou; G.goiabaT = 9; if (!G.apagou) diz('Caiu uma goiaba dourada na mesa.', 3); }
      if (r === 4) { const l = D.i ? 1 : -1; osc('sawtooth', 300, 180, .12, .09, { pan: l * .8 }); osc('sawtooth', 300, 180, .12, .09, { atraso: .25, pan: l * .8 }); diz(D.i ? 'Au au! (O Orelha latiu pra DIREITA.)' : 'Au au! (O Orelha latiu pra ESQUERDA.)', 3); }
    }
    if (G.ligou > 0) { const a = G.ligou; G.ligou -= dt; if ((a | 0) !== (G.ligou | 0) && (a | 0) % 2) { osc('square', 440, null, .4, .05, { pan: -.4 }); osc('square', 480, null, .4, .05, { pan: -.4 }); } }
    if (G.goiabaT > 0) { G.goiabaT -= dt; if (G.goiabaT <= 0) goiaba.visible = false; }
    sons(dt, olhando);
  }
  function posiciona(t) {
    for (const k in F) F[k].visible = false;
    const { ace: A, dou: D, rat: T, ros: O, bib: B, pas: P } = G;
    if (G.cams) {
      const c = G.cam;
      if (A.i < A.rota.length && A.rota[A.i] === c) naSala('acerolito', c, -.5, -1);
      if (D.i < D.rota.length && D.rota[D.i] === c) naSala('douradex', c, .7, -1.4);
      if (T.i < T.rota.length && T.rota[T.i] === c) naSala('ratabrumga', c, .2, c === DUTO ? -1.2 + Math.sin(t * 2) * .5 : .2);
      if (c === DEP && !O.corre) naSala('rosengo', c, -.2, [-3.1, -1.9, -.4][Math.min(2, O.fase)]);
      if (c === COR_O && O.corre) naSala('rosengo', c, 0, -3 + O.corre * 1.2);
      if (B.cam === c) naSala('bibilulu', c, Math.sin(t) * .8, -.6);
      if (!P.janela && ((P.fase === 1 && c === PORT) || (P.fase === 2 && c === COZ))) naSala('passarex', c, 1.1, -2.1);
      if (A.i >= A.rota.length && c === COR_O) naSala('acerolito', c, .9, -3.2);
    } else {
      const naPorta = (n, s, dz = 0) => { const m = F[n]; m.visible = true; m.position.set(s * 3.75, ALT[n] / 2, -.85 + dz); m.rotation.y = -s * Math.PI / 2; };
      if (A.i >= A.rota.length && G.luz.L && !G.porta.L) naPorta('acerolito', -1);
      if (D.i >= D.rota.length && G.luz.R && !G.porta.R) naPorta('douradex', 1);
      if (B.vida > 0) { const m = F.bibilulu; m.visible = true; m.rotation.set(0, olhar, Math.sin(t * 2) * .15); const e = .45 + B.vida * .055; m.scale.set(e, e, 1); m.position.set(B.x * Math.max(.2, 1 - B.vida / 12) + Math.sin(t * 1.4) * .25, 1.55 + Math.sin(t * 2.3) * .18, -1.35); }
      if (P.janela > 0) { const m = F.passarex; m.visible = true; m.rotation.set(0, 0, 0); m.position.set(Math.sin(t * .7) * .1, 1.2, -3.5); }
    }
  }
  const est = $q('.estatica').getContext('2d');
  function quadroLaco(agora) {
    raf = requestAnimationFrame(quadroLaco);
    const dt = Math.min(.05, (agora - ultimo) / 1000), t = agora / 1000; ultimo = agora;
    if (E.state && E.state.paused && G.rodando) pausar();
    pausado = !!(document.hidden || (E.state && E.state.paused));
    if (saida) saida.gain.value = pausado ? 0 : 1;
    if (G.rodando && !G.jump) { noite(dt * vel); if (fechado) return; }
    if (!(G.rodando && !G.jump && !pausado)) laco('vent', false);
    const w = Math.round(innerWidth / innerHeight * 360); if (canvas.width !== w) R.setSize(w, 360, false);
    olhar += (olharAlvo - olhar) * Math.min(1, dt * 7);
    if (G.jump) { susto(dt); if (fechado) return; } else {
      posiciona(t);
      G.apagao = Math.max(0, G.apagao - dt);
      // apagão: escurece de uma vez, fica no escuro e volta devagar (nada de piscar rápido)
      const alvoL = G.bat <= 0 ? .4 : G.apagao > 0 ? (G.apagao > 2 ? 3 : .4) : 9; lampI += (alvoL - lampI) * Math.min(1, dt * (alvoL > lampI ? 2.5 : 10));
      lampada.color.setHex(0xffd8a0); lampada.intensity = lampI;
    }
    for (const [k, s] of [['L', -1], ['R', 1]]) {
      const p = portas[k], alvo = G.porta[k] ? 1.15 : 3.45; p.porta.position.y += (alvo - p.porta.position.y) * Math.min(1, dt * 11);
      p.luz.intensity = G.luz[k] ? 12 : 0; p.bP.material.emissive.setHex(G.porta[k] ? 0xd02010 : 0x300806); p.bL.material.emissive.setHex(G.luz[k] ? 0xd8c860 : 0x201c08);
      p.bP.position.x = s * (G.porta[k] ? 2.945 : 2.92);
    }
    tampa.position.z += ((G.duto ? -1.4 : -2.62) - tampa.position.z) * Math.min(1, dt * 9); bDuto.material.emissive.setHex(G.duto ? 0x20c8f0 : 0x082830);
    if (G.vent && G.bat > 0) pas.rotation.z += dt * 17;
    fone.position.y = .91 + (G.ligou > 0 ? Math.abs(Math.sin(t * 30)) * .03 : 0); goiaba.rotation.y += dt * 2;
    btn('pE').classList.toggle('warn', G.ace.i >= 3 && !G.porta.L || G.ros.corre > 0 && !G.porta.L);
    const hr = Math.min(6, Math.floor(G.t / HORA));
    $q('.hora').innerHTML = `${hr || 12} AM<br><small style="font-size:18px">uma noite</small>`;
    $q('.bat span').textContent = Math.ceil(Math.max(0, G.bat)) + '%'; const bb = $q('.bat b'); bb.style.width = Math.max(0, G.bat) + '%'; bb.style.background = G.bat > 25 ? '#9fe3aa' : '#ff5d4e';
    $q('.bat small').textContent = 'gasto ' + '▮'.repeat(1 + G.porta.L + G.porta.R + G.duto + (G.luz.L || G.luz.R) + G.cams);
    G.msgT -= dt; $q('.msg').textContent = G.msgT > 0 ? G.msg : '';
    btn('reboot').style.display = G.quebrada === G.cam ? '' : 'none';
    estT = Math.max(0, estT - dt);
    const cheia = G.cams && (G.quebrada === G.cam || G.bat <= 0), op = cheia ? 1 : estT > 0 ? .85 : G.cams ? .09 : 0; $q('.estatica').style.opacity = op;
    if (op) { const im = est.createImageData(96, 60); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 255; } est.putImageData(im, 0, 0); }
    if (G.cams) { const s = salas[G.cam]; s.view.aspect = innerWidth / innerHeight; s.view.updateProjectionMatrix(); const o = Math.sin(t * .6) * .09; s.view.rotateY(o); R.render(scene, s.view); s.view.rotateY(-o); }
    else { cam.aspect = innerWidth / innerHeight; cam.fov = cam.aspect < 1.5 ? 76 : 66; cam.updateProjectionMatrix(); cam.position.set(0, 1.5, .55); cam.rotation.set(olharY + (G.jump ? (Math.random() - .5) * .03 : 0), olhar, 0); R.render(scene, cam); }
  }
  function fechar(venceu) {
    if (fechado) return; fechado = true;
    cancelAnimationFrame(raf); removeEventListener('keydown', tecla, true); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pc);
    document.removeEventListener('visibilitychange', oculta); removeEventListener('blur', oculta);
    paraLacos();   // ventilador (único laço): para e desconecta
    if (saida) { saida.gain.cancelScheduledValues(0); saida.gain.value = 0; try { saida.disconnect(); } catch (e) {} }   // corta qualquer som ainda agendado
    E.musicaCala && E.musicaCala('plantao', false);
    if (Lbus && AC) requestAnimationFrame(() => { if (E.L === Lfase && Lfase.bus === Lbus) Lbus.gain.setTargetAtTime(1, AC.currentTime, .4); });   // devolve o zumbido da sala (se ainda estamos nela)
    if (E.plantaoPad === pad) E.plantaoPad = null; soltaDicas();
    scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) { o.material.map && o.material.map.dispose(); o.material.dispose(); } });
    R.dispose(); R.forceContextLoss(); ov.remove(); G.rodando = false; fim(venceu);
  }
  nova();
  tela('PLANTÃO NO CLUBEX', `<p style="text-align:center">Uma noite. Sobreviva das 12h às 6h. Tudo que você liga gasta bateria.<br>Arraste (ou mova o mouse) pra olhar pros lados. Dá pra clicar nos botões e objetos do escritório.<br>Sem música: escute. Os passos mostram de que lado vem, e quando eles PARAM, ele está na porta.</p>${guia()}<p class="cmds" data-no-tr style="text-align:center;opacity:.8">${comandos()}</p>`, 'COMEÇAR O PLANTÃO', () => { G.rodando = true; diz('12 AM. Boa sorte.', 3); });
  poeDicas();
  raf = requestAnimationFrame(quadroLaco);
  return { fechar, get G() { return G; }, cheat() { G.t = HORA * 6 - .1; G.rodando = true; ov.querySelector('.tela')?.remove(); }, pega, acao, pad, set vel(v) { vel = v; }, get vel() { return vel; }, get saida() { return saida; }, get lacos() { return lacos; } };
}
