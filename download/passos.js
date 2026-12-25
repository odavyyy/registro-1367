// PASSOS (v1.11.0) · cada piso tem o seu som, montado amostra por amostra na primeira vez que você pisa nele (nada de arquivo).
// Um passo de verdade são dois toques: o calcanhar e, logo depois, a ponta do pé rolando. O que muda de um chão para o outro é o que
// responde a eles: pedrinhas no asfalto, folhas na grama, a tábua que ressoa. São 6 passos por piso (e 4 de corrida), sem repetir o último.
//   chaoEm(E, L, x, z) → nome do piso. A fase manda em L.chao(x, z); sem isso valem a tabela LUGARES e o L.floor de sempre
const TAU = Math.PI * 2, R = Math.random, entre = (a, b) => a + R() * (b - a);
const DE = { grass: 'grama', carpet: 'tapete', wood: 'madeira', stone: 'concreto', tile: 'azulejo', rua: 'asfalto' };
const NIVEL = { asfalto: .2, concreto: .17, madeira: .2, grama: .13, terra: .17, areia: .13, tapete: .12, azulejo: .15 };
export const PISOS = Object.keys(NIVEL);

// ruído passando por um filtro ressonante (f, q), com ataque e queda em segundos
function sopro(d, sr, t0, f, q, amp, atk, dec, tipo = 'banda') {
  const i0 = t0 * sr | 0, n = Math.min(d.length - i0, (atk + dec * 6) * sr | 0), g = 2 * Math.sin(Math.PI * Math.min(f, sr * .22) / sr), a = 1 / q; let lo = 0, bd = 0;
  for (let i = 0; i < n; i++) { const t = i / sr, e = t < atk ? t / atk : Math.exp(-(t - atk) / dec), hi = (R() * 2 - 1) - lo - a * bd; bd += g * hi; lo += g * bd; d[i0 + i] += (tipo === 'banda' ? bd * a : tipo === 'baixo' ? lo : hi) * e * amp; }
}
// o corpo do piso: senos que morrem rápido [frequência, força, queda]
function corpo(d, sr, t0, modos, amp) {
  for (const [f, a, dec] of modos) { const w = TAU * f * entre(.94, 1.06) / sr, i0 = t0 * sr | 0, n = Math.min(d.length - i0, dec * 7 * sr | 0), k = Math.exp(-1 / (dec * sr)); let e = a * amp; for (let i = 0; i < n; i++) { d[i0 + i] += Math.sin(w * i) * e * Math.min(1, i / (sr * .0015)); e *= k; } }
}
// grãos: pedrinhas, areia e folhas estalando debaixo da sola
function graos(d, sr, t0, dur, porSeg, f0, f1, amp, dec) {
  for (let t = t0; t < t0 + dur; t += -Math.log(1 - R()) / porSeg) { const k = (t - t0) / dur, f = entre(f0, f1), a = amp * Math.pow(R(), 2.2) * Math.sin(Math.PI * Math.min(1, k * .9 + .1)), w = TAU * f / sr, i0 = t * sr | 0, n = Math.min(d.length - i0, dec * 6 * sr | 0), q = Math.exp(-1 / (dec * sr)), ph = R() * 6; let e = a; for (let i = 0; i < n; i++) { d[i0 + i] += (Math.sin(w * i + ph) * .6 + (R() - .5) * .9) * e; e *= q; } }
}
// c = quanto pesa a corrida (0 ou 1): o pé bate mais forte e a ponta chega antes
const FAZ = {
  asfalto(d, sr, c) { const p = entre(.075, .1) - c * .035; corpo(d, sr, 0, [[74, .9, .022], [128, .5, .014], [212, .24, .009]], .5); sopro(d, sr, 0, 620, .8, .9, .001, .013, 'baixo'); sopro(d, sr, .001, 2300, .9, .32, .001, .007); graos(d, sr, .004, .075, 620, 1500, 5200, .3, .0011);
    corpo(d, sr, p, [[96, .5, .016], [175, .24, .01]], .38); sopro(d, sr, p, 1050, .7, .34, .003, .018); sopro(d, sr, p + .008, 3100, .6, .13 + c * .08, .018, .032); graos(d, sr, p, .13, 760, 1700, 6200, .27, .0009); },
  concreto(d, sr, c) { const p = entre(.08, .105) - c * .035; corpo(d, sr, 0, [[92, .8, .02], [188, .5, .012], [430, .2, .006]], .7); sopro(d, sr, 0, 1700, 1.1, .75, .0006, .006); sopro(d, sr, 0, 520, .8, .6, .001, .014, 'baixo'); corpo(d, sr, p, [[120, .4, .014], [260, .22, .008]], .5); sopro(d, sr, p, 1400, .9, .36, .001, .009); sopro(d, sr, p + .01, 3400, .7, .06, .015, .025); graos(d, sr, p, .06, 180, 2200, 6000, .13, .0008); },
  madeira(d, sr, c) { const p = entre(.085, .115) - c * .04, k = entre(.9, 1.12); corpo(d, sr, 0, [[88 * k, 1, .052], [167 * k, .62, .036], [291 * k, .3, .024], [508 * k, .14, .014], [870 * k, .06, .008]], .8); sopro(d, sr, 0, 1150, 1, .42, .0008, .007); corpo(d, sr, p, [[104 * k, .6, .044], [198 * k, .38, .03], [352 * k, .18, .018]], .62); sopro(d, sr, p, 900, .9, .26, .001, .01);
    if (R() < .22) { const f = entre(210, 330), i0 = (p + .03) * sr | 0, n = .13 * sr | 0; let ph = 0; for (let i = 0; i < n && i0 + i < d.length; i++) { const u = i / n; ph += TAU * f * (1 + u * .35 + Math.sin(i * .02) * .02) / sr; d[i0 + i] += (Math.sin(ph) + Math.sin(ph * 2.02) * .5 + Math.sin(ph * 3.1) * .3) * .05 * Math.sin(Math.PI * u) * (.6 + .4 * Math.sin(i * .11)); } } },   // de vez em quando a tábua range
  grama(d, sr, c) { const p = entre(.07, .1) - c * .03; corpo(d, sr, .004, [[66, .7, .026], [112, .25, .016]], .45); sopro(d, sr, 0, 2700, .55, .34, .022, .034); sopro(d, sr, .006, 850, .6, .3, .012, .026); graos(d, sr, .006, .13, 210, 2300, 7200, .24, .0016); sopro(d, sr, p, 3600, .5, .3 + c * .12, .03, .046); graos(d, sr, p, .17, 260, 1800, 6800, .22, .0019); },
  terra(d, sr, c) { const p = entre(.08, .105) - c * .035; corpo(d, sr, 0, [[62, 1, .034], [104, .5, .022]], .58); sopro(d, sr, 0, 420, .8, .8, .002, .026, 'baixo'); graos(d, sr, .006, .09, 210, 600, 2600, .24, .0021); corpo(d, sr, p, [[78, .5, .024]], .5); sopro(d, sr, p, 1100, .6, .2, .014, .03); graos(d, sr, p, .11, 260, 700, 3200, .2, .0018); },
  areia(d, sr, c) { const p = entre(.09, .12) - c * .035; corpo(d, sr, .004, [[58, .6, .03]], .4); sopro(d, sr, 0, 1350, .5, .42, .026, .04); graos(d, sr, .01, .12, 900, 1700, 5200, .13, .0008); sopro(d, sr, p, 1900, .5, .34, .036, .05); graos(d, sr, p, .16, 1100, 1900, 5600, .12, .0008); },
  tapete(d, sr, c) { const p = entre(.08, .11) - c * .035; corpo(d, sr, 0, [[70, .9, .03], [118, .35, .02]], .6); sopro(d, sr, 0, 300, .8, .8, .004, .026, 'baixo'); sopro(d, sr, .008, 1900, .6, .05, .014, .024); corpo(d, sr, p, [[84, .4, .024]], .45); sopro(d, sr, p, 360, .8, .4, .006, .024, 'baixo'); sopro(d, sr, p + .01, 2300, .5, .06, .022, .032); },
  azulejo(d, sr, c) { const p = entre(.08, .105) - c * .035; corpo(d, sr, 0, [[110, .7, .016], [236, .4, .012], [940, .16, .012], [1630, .1, .009]], .65); sopro(d, sr, 0, 2500, 1.2, .62, .0005, .0045); sopro(d, sr, 0, 600, .8, .4, .001, .01, 'baixo'); corpo(d, sr, p, [[150, .32, .012], [1080, .1, .01]], .5); sopro(d, sr, p, 2050, 1, .3, .0008, .006); sopro(d, sr, p + .014, 4200, .7, .035, .014, .02); },
};
const CORTE = { grama: 2600, areia: 2800, asfalto: 5200, concreto: 7000, terra: 3000, azulejo: 9000, madeira: 6000, tapete: 3500 };   // sola e roupa abafam: nada de chiado de ruído branco
// devolve um Float32Array de um passo já no volume certo (os testes usam direto)
export function umPasso(piso, sr, corre = 0) {
  const d = new Float32Array(sr * .42 | 0); FAZ[piso](d, sr, corre);
  const a = 1 - Math.exp(-TAU * CORTE[piso] / sr);
  let m = 0, y = 0, x0 = 0, l1 = 0, l2 = 0; for (let i = 0; i < d.length; i++) { l1 += (d[i] - l1) * a; l2 += (l1 - l2) * Math.min(1, a * 1.8); const x = l2; y = x - x0 + .996 * y; x0 = x; d[i] = Math.tanh(y * 1.1); m = Math.max(m, Math.abs(d[i])); }   // tira o grave parado e segura os picos
  const k = 1 / (m || 1), fim = d.length * .12 | 0; for (let i = 0; i < d.length; i++) d[i] *= k * Math.min(1, (d.length - i) / fim); return d;
}

const LUGARES = {
  avenida: (x, z) => x > 7.7 ? 'azulejo' : Math.abs(x) < 4 ? 'asfalto' : 'concreto',
  centro: (x, z) => { const r = Math.hypot(x, z); if (Math.abs(x) < 6.2 && z < -21 && z > -33) return 'azulejo'; if (x < -19.2 && Math.abs(z) < 4) return 'azulejo'; if (r < 13) return Math.abs(x) < 1.25 || Math.abs(z) < 1.25 || r > 12.4 ? 'concreto' : 'grama'; if (r > 19.6 && Math.abs(x) > 2.4 && z < 56) return 'concreto'; return z > 56 ? 'concreto' : 'asfalto'; },
  floresta: (x, z) => (Math.abs(x) < 1.5 && z > 2) || (x > 12 && Math.abs(z + 1.5) < 3.2) || (x > 0 && x <= 12 && z > -3 && z < 9 && Math.abs(z - (8 - x * .77)) < 1.1) ? 'concreto' : 'grama',
  matagale: () => 'terra', arvore: () => 'terra', masmorra: () => 'concreto', upperflags: (x) => Math.abs(x) < 2.2 ? 'concreto' : 'grama', ilha: (x, z) => Math.hypot(x + 2, z - 9.5) < 5.4 ? 'grama' : 'areia',
};
export function chaoEm(E, L, x, z) { const f = L.chao || LUGARES[L.id]; return (f && f(x, z)) || DE[L.floor] || 'madeira'; }

export function criaPassos(E, o) {
  const { ac, dest } = o;
  const banco = new Map(); let pe = 1, ult = -1;
  function pega(piso, corre) {
    const k = piso + corre; if (banco.has(k)) return banco.get(k);
    const AC = ac(), l = []; for (let i = 0; i < (corre ? 4 : 6); i++) { const d = umPasso(piso, AC.sampleRate, corre), b = AC.createBuffer(1, d.length, AC.sampleRate); b.copyToChannel(d, 0); l.push(b); }
    banco.set(k, l); return l;
  }
  return () => {
    const AC = ac(), L = E.L; if (!AC || !L) return;
    const P = E.player, corre = P.run ? 1 : 0, piso = chaoEm(E, L, P.pos.x, P.pos.z), l = pega(piso, corre); let i = Math.random() * l.length | 0; if (i === ult) i = (i + 1) % l.length; ult = i; pe = -pe;
    const s = AC.createBufferSource(), g = AC.createGain(), p = AC.createStereoPanner(); s.buffer = l[i]; s.playbackRate.value = (pe > 0 ? 1 : .965) * entre(.95, 1.05) * (corre ? 1.05 : 1);
    g.gain.value = NIVEL[piso] * entre(.82, 1.12) * (corre ? 1.4 : 1); p.pan.value = pe * .1; s.connect(g).connect(p).connect(dest()); s.start();
    return piso;
  };
}
