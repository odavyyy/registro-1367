// FÔLEGO E CORAÇÃO (v1.11.0) · quando o Passarex entra na tela, você ouve o próprio corpo: o coração e a respiração ofegante.
// Sobe em meio segundo, desce devagar quando ele some, e cansa: quem fica olhando para um Passarex parado se acalma. Sem susto, silêncio total.
// Quem ele é: toda figurinha criada por E.sticker entra em L.passaros. Quanto cada fase pesa está em PESO (fora da lista = nunca toca).
//   L.medo() → 0 a 1, opcional: a fase diz sozinha o tamanho do perigo (perseguições)
//   figurinha.userData.manso = true → esse não assusta ninguém
const PESO = { amarelas: 1, casa: .85, salabranca: .85, avenida: .85, fita: .8, arvore: .8, matagale: .65, colinas: .6, vilasol: .5, estrelas: .5, reino: .5, sonho: .5, navio: .6, centro: .5, brinquedo: .35 };
export function instalarFolego(E, { state: S }) {
  const { THREE } = E, v = new THREE.Vector3(); let L0 = null, T = 0, alvo = 0, cansa = 0, semVer = 99, ver = 0, proxB = 0, proxR = 0, inala = true, gasp = 0, G = null, buf = null;
  const F = E.folego = { get t() { return T; }, get alvo() { return alvo; }, bpm: 0 };
  // respirações prontas: ruído moldado pelas ressonâncias da boca. Puxar o ar é mais agudo e cresce até o fim; soltar é mais grave e desaba
  function monta(AC) {
    const sr = AC.sampleRate, faz = (dur, bandas, env) => { const n = dur * sr | 0, b = AC.createBuffer(1, n, sr), d = b.getChannelData(0); let m = 0;
      for (const [f, q, a] of bandas) { const f0 = f * (.93 + Math.random() * .14); let lo = 0, bd = 0; for (let i = 0; i < n; i++) { const u = i / n, g = 2 * Math.sin(Math.PI * f0 * (1 + (u - .5) * .12) / sr), hi = (Math.random() * 2 - 1) - lo - bd / q; bd += g * hi; lo += g * bd; d[i] += bd / q * a * env(u) * (1 + Math.sin(i * .0021 + f) * .12); } }
      for (let i = 0; i < n; i++) m = Math.max(m, Math.abs(d[i])); for (let i = 0; i < n; i++) d[i] /= m; return b; };
    const V = [0, 1, 2]; buf = { in: V.map(() => faz(.46, [[1150, 2.6, .8], [2150, 3.2, 1], [3400, 2.4, .5], [420, 1.2, .2]], u => Math.pow(u, .8) * (u > .86 ? (1 - u) / .14 : 1))), out: V.map(() => faz(.62, [[520, 2.2, 1], [1080, 3, .8], [2300, 2.6, .35]], u => Math.min(1, u / .07) * Math.pow(1 - u, 1.7))), susto: [faz(.34, [[1300, 2.4, .8], [2600, 3, 1], [3900, 2.4, .6]], u => Math.pow(u, .45) * (u > .9 ? (1 - u) / .1 : 1))] };
  }
  const toca = (b, vol, rate = 1) => { const AC = E.ac(), s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b[Math.random() * b.length | 0]; s.playbackRate.value = rate * (.95 + Math.random() * .1); g.gain.value = vol; s.connect(g).connect(G); s.start(); };
  const bate = (vol, forte) => { E.tone(66, .15, vol, 'sine', G, 0, 0, 38); E.tone(124, .075, vol * .34, 'triangle', G, 0, 0, 62); const d = forte ? .17 : .25; E.tone(58, .13, vol * .68, 'sine', G, d, 0, 36); E.tone(108, .06, vol * .2, 'triangle', G, d, 0, 58); };   // tum-tum. O pouco de médio é para o coração existir no alto-falante do celular
  function quantoVe(L) {
    const p = PESO[E.faseId()]; if (!p || !L.passaros || S.clubex) return 0;
    if (L.id === 'centro' && ((S.flags.centro || {}).alt || (S.flags.centro || {}).fim)) return 0;   // na outra Naviraí ele é amigo
    let m = 0;
    for (const o of L.passaros) {
      if (o.userData.manso || (L.id === 'navio' && !o.userData.sil)) continue; let q = o, vis = true; while (q && vis) { vis = q.visible; if (!q.parent && q.type !== 'Scene') vis = false; q = q.parent; } if (!vis) continue;
      o.getWorldPosition(v); v.y += (o.userData.alt || 1.8) * .6; const d = v.distanceTo(E.camera.position); if (d > 42 || !E.looking(v, .74)) continue;
      m = Math.max(m, p * Math.max(.4, Math.min(1, 1.2 - d / 30)));
    }
    return m;
  }
  E.folegoTick = dt => {
    const L = E.L, AC = E.ac(); if (!AC || !L) return;
    if (L !== L0) { L0 = L; T = alvo = cansa = 0; semVer = 99; }
    const quieto = !S.started || S.ended || S.dead || S.noteOpen;
    ver -= dt; if (ver <= 0) { ver = .18; const vi = quieto ? 0 : quantoVe(L), medo = quieto || !L.medo ? 0 : Math.max(0, Math.min(1, L.medo() || 0));
      if (vi > 0) { if (semVer > 14 && vi > .45 && L.t > gasp) { gasp = L.t + 28; pronto(AC); toca(buf.susto, .1 * vi); proxR = .7; inala = false; } semVer = 0; cansa = Math.min(1, cansa + .18 / 13); } else { semVer += .18; if (semVer > 5) cansa = Math.max(0, cansa - .18 / 16); }
      alvo = Math.max(vi * Math.max(0, 1 - cansa * cansa), medo); }
    T += (alvo - T) * Math.min(1, dt * (alvo > T ? 2.4 : .32)); if (alvo < .02 && T < .07) { T = 0; F.bpm = 0; return; }
    if (T < .07) return;
    pronto(AC); const baixo = S.dlg || S.cine || E.falando() ? .4 : 1; G.gain.setTargetAtTime(baixo, AC.currentTime, .2);
    F.bpm = 74 + T * 74; proxB -= dt; if (proxB <= 0) { proxB = 60 / F.bpm * (.97 + Math.random() * .06); bate(.05 + .3 * T, T > .6); }
    proxR -= dt; if (proxR <= 0 && T > .14) { toca(inala ? buf.in : buf.out, (inala ? .035 : .05) + .1 * T, .94 + T * .22); proxR = (inala ? .62 : .95) * (1.25 - T * .62); inala = !inala; if (E.capSom && inala) E.capSom('[breathing hard]'); }
  };
  function pronto(AC) { if (!G) { G = AC.createGain(); G.connect(E.master); } if (!buf) monta(AC); }
}
