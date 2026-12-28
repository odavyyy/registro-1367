// ESPAÇO (v1.3.0) · o som de cada lugar: um eco gerado na hora (sem arquivo) para tudo que toca dentro da fase (L.bus).
// Vozes, música e sustos continuam secos, para a fala ser sempre clara.
// [duração do eco em s, abafado 0..1 (1 = pano e tapete), quanto se ouve, atraso da primeira volta em s]
const LUGAR = {
  casa: [.5, .7, .1, .004], colinas: [1.6, .5, .07, .06], amarelas: [1.7, .55, .26, .012], sonho: [1.8, .4, .14, .03],
  brinquedo: [3, .25, .32, .025], upperflags: [2.4, .45, .12, .05], bicho: [2.8, .4, .26, .02], navio: [.5, .6, .06, .005],
  salabranca: [1.6, .15, .22, .01], avenida: [1.5, .5, .15, .045], centro: [1.9, .5, .14, .06], floresta: [1.8, .55, .16, .04], vilarejo: [1.3, .6, .13, .03], masmorra: [2.2, .45, .26, .02],
  matagale: [.9, .75, .12, .02], arvore: [1.2, .65, .26, .012], escola: [2.2, .3, .28, .018], pizzaria: [.5, .55, .1, .005],
  fita: [3.2, .35, .36, .03], arquivo: [2.6, .35, .32, .02], ruinas: [2.4, .45, .2, .05], conexao: [2.8, .4, .28, .03], juizo: [3.6, .3, .34, .05], portoes: [3.4, .3, .2, .05], ilha: [1.2, .5, .05, .05],
};
const CATEDRAL = [4.6, .3, .42, .035];

export function criaEspaco(E, { leve }) {
  const IR = new Map(); let AC, conv, volta, ent, atual = '', troca = 0;
  function eco([seg, abafa, , atraso]) {
    const k = seg + '|' + abafa; if (IR.has(k)) return IR.get(k);
    const sr = AC.sampleRate, dur = leve ? Math.min(1.4, seg * .6) : seg, ini = atraso * sr | 0, n = ini + (dur * sr | 0), b = AC.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) {
      const d = b.getChannelData(c); let y = 0;
      for (let i = ini; i < n; i++) { const t = (i - ini) / (n - ini), a = (1 - abafa * .85) * (1 - t * .75) + .02; y += ((Math.random() * 2 - 1) - y) * a; d[i] = y * Math.pow(10, -3 * t) / Math.sqrt(a); }   // cai 60 dB até o fim, escurecendo
    }
    if (IR.size > 6) IR.delete(IR.keys().next().value);
    IR.set(k, b); return b;
  }
  function poe(id, l) {
    if (atual === id) return; atual = id; clearTimeout(troca); const t = AC.currentTime; volta.gain.cancelScheduledValues(t); volta.gain.setTargetAtTime(0, t, .06);
    troca = setTimeout(() => { if (!l) return; conv.buffer = eco(l); volta.gain.setTargetAtTime(l[2], AC.currentTime, .15); }, 260);
  }
  return {
    // liga o som da fase ao eco do lugar
    liga(L, ac, master) {
      if (!conv) { AC = ac; ent = AC.createGain(); conv = AC.createConvolver(); volta = AC.createGain(); volta.gain.value = 0; ent.connect(conv).connect(volta).connect(master); }
      L.bus.connect(ent); poe(E.faseId(), LUGAR[E.faseId()]);
    },
    // dentro da catedral o eco é o dela
    tick(L, p) { if (conv && L.bus) { const c = !!(L.zonaCalma && L.zonaCalma(p.x, p.z)); poe(c ? 'catedral' : E.faseId(), c ? CATEDRAL : LUGAR[E.faseId()]); } },
    get atual() { return atual; },
  };
}
