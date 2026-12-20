// v1.0 · Tensão das primeiras fases: coisas pequenas que não deviam acontecer. Nada aqui tranca, empurra ou mata; só deixa o lugar errado.
// Cada acontecimento toca uma vez por visita, com folga entre eles, e nunca por cima de conversa, cena, nota ou escolha.
export function instalarTensao(E) {
  const { THREE } = E, S = E.state, v = new THREE.Vector3();
  // saída com lado (esquerda/direita), reaproveitada em passos de .1: nada de um nó novo a cada passo
  const lados = new Map();
  const lado = pan => { if (!E.master) return undefined; const k = Math.round((pan || 0) * 10); if (!lados.has(k)) { const n = E.master.context.createStereoPanner(); n.pan.value = Math.max(-1, Math.min(1, k / 10)); n.connect(E.master); lados.set(k, n); } return lados.get(k); };
  let lvl = null, fila = [], t = 0, vivo = [];
  const luzes = L => { const a = []; L.group.traverse(o => { if (o.isLight) a.push([o, o.intensity]); }); return a; };
  // efeitos que duram: f(k de 0 a 1, dt); fim() sempre roda, mesmo se a fase acabar antes
  const dura = (seg, f, fim) => vivo.push({ t: 0, seg, f, fim });
  const passos = (n, pan, vol = .12, ritmo = .62) => { for (let i = 0; i < n; i++) E.later(i * ritmo, () => { E.noiseHit(.12, vol, 190 + (i % 2) * 40, lado(pan)); E.tone(62, .12, vol * .6, 'sine', lado(pan)); }); };
  const sombra = (seg, min = .18) => { const ls = luzes(E.L); dura(seg, k => { const q = Math.sin(Math.PI * Math.min(1, k)), m = 1 - (1 - min) * Math.min(1, q * 1.8); for (const [l, b] of ls) l.intensity = b * m; }, () => { for (const [l, b] of ls) l.intensity = b; }); };
  const vulto = (x, z, alt = 1.9) => { const f = E.add(E.sticker(alt, { sil: true, eyes: true, s: .14 })); f.position.set(x, E.ground ? E.ground(x, z) || 0 : 0, z); return f; };
  // aparece longe, na frente, e some quando você encara (ou cansa de esperar)
  const espreita = (d, frase) => {
    const p = E.player.pos, y = E.player.yaw, R = E.L.rect;
    for (let i = 0; i < 10; i++) {
      const a = y + (Math.random() - .5) * 1.1, x = p.x - Math.sin(a) * d, z = p.z - Math.cos(a) * d;
      if (!E.L.walkable && (x < R.x0 + .8 || x > R.x1 - .8 || z < R.z0 + .8 || z > R.z1 - .8)) continue;   // fase ao ar livre não tem retângulo
      if (E.blocked && E.blocked(x, z)) continue;
      const f = vulto(x, z); let visto = 0;
      dura(9, (k, dt) => { v.set(x, f.position.y + 1.4, z); if (E.looking(v, .95)) visto += dt; if (visto > .9) return false; }, () => { f.removeFromParent(); if (visto > .3) { E.whistle(.05, { pan: E.pan(f.position) }); E.L.glitchT = .35; frase && E.say(frase, 2.8); } });
      return true;
    }
    return false;
  };
  const caixinha = (lento = 1) => { [659, 587, 523, 587, 659, 659, 659, 587, 587].forEach((f, i) => E.tone(f * (1 - i * .012 * lento), .5, .025, 'triangle', lado(Math.sin(i) * .6), i * .42 * (1 + i * .06 * lento))); };
  const bate = pan => { for (let i = 0; i < 3; i++) E.later(i * .34, () => { E.noiseHit(.09, .2, 420, lado(pan)); E.tone(96, .1, .12, 'sine', lado(pan)); }); };

  const ROTEIRO = {
    casa: [
      () => { passos(5, .7, .07, .8); E.later(4.6, () => E.say('(Passos no andar de cima. Esta casa não tem andar de cima.)', 4)); },
      () => { const L = E.L; dura(2.4, k => { L.pisca = Math.random() < .5 ? .25 : .9; }, () => { L.pisca = 1; }); E.tone(52, 2.4, .05, 'sine'); },
      () => { const f = vulto(-5.6, -4.6, 1.75); dura(4.2, k => { f.position.z = -4.6 + k * 8; }, () => f.removeFromParent()); passos(6, -.8, .05, .66); },
      () => { E.sfx.knob(); E.later(.9, () => E.sfx.knob()); E.later(2, () => E.say('(A maçaneta mexeu. Por fora.)', 3)); },
    ],
    colinas: [
      () => { caixinha(1.3); },
      () => { const fog = E.scene.fog, b = fog && fog.density; sombra(7, .35); if (fog) dura(7, k => { fog.density = b * (1 + 3 * Math.sin(Math.PI * k)); }, () => { fog.density = b; }); E.later(2.5, () => E.say('(O sol piscou.)', 3)); },
      () => espreita(19, '(Tinha alguém no morro. Agora tem só o morro.)'),
      () => { for (let i = 0; i < 4; i++) E.later(i * .9, () => E.whistle(.02 + i * .012, { pan: i % 2 ? .9 : -.9, pitch: 1 - i * .06 })); },
      () => { passos(7, 0, .09, .5); E.later(3.7, () => E.say('(Os passos na grama pararam quando eu parei.)', 3.5)); },
    ],
    sonhos: [
      () => caixinha(1.6), () => sombra(5, .3), () => espreita(14), () => passos(6, .5, .08, .55),
    ],
    brinquedo: [
      () => { const B = (E.L.bolas || []).filter(b => b.m), p = E.player.pos; if (!B.length) return false; const b = B[(Math.random() * B.length) | 0], dx = p.x - b.m.position.x, dz = p.z - b.m.position.z, d = Math.hypot(dx, dz) || 1; b.vx = dx / d * 3; b.vz = dz / d * 3; E.later(1.2, () => E.say('(Eu não encostei nessa bola.)', 3)); },
      () => { caixinha(2); },
      () => { bate(-.8); E.later(2.1, () => bate(.8)); E.later(4, () => E.say('(Bateram na porta. Do lado de dentro da parede.)', 3.5)); },
      () => { sombra(4.5, .12); E.later(2, () => espreita(8, '(Quando a luz voltou, tinha mais um brinquedo na sala.)')); },
    ],
  };
  for (const id of ['vilasol', 'estrelas', 'reino']) ROTEIRO[id] = ROTEIRO.sonhos;

  const calmo = () => S.started && !S.paused && !S.ended && !S.dlg && !S.noteOpen && !S.choosing && !S.cine && !S.painting && !S.dead && !S.trans && !(E.falando && E.falando()) && !S.flags.final && !S.clubex;
  E.tensaoTick = dt => {
    const L = E.L; if (!L) return;
    if (L !== lvl) { for (const e of vivo) try { e.fim && e.fim(); } catch (er) {} vivo = []; lvl = L; fila = (ROTEIRO[L.id] || []).slice(); t = 24; }
    for (const e of vivo.slice()) { e.t += dt; const k = Math.min(1, e.t / e.seg); if (e.f(k, dt) === false || k >= 1) { vivo.splice(vivo.indexOf(e), 1); e.fim && e.fim(); } }
    if (!fila.length || !calmo() || (L.id === 'casa' && L.fitaRodando && L.fitaRodando())) return;
    t -= dt; if (t > 0) return;
    const f = fila.shift(); t = 26 + Math.random() * 16;
    if (f() === false) { fila.push(f); t = 12; if ((f.n = (f.n || 0) + 1) > 4) fila.pop(); }
  };
  E.tensaoTeste = () => { t = 0; return fila.length; };
  E.tensaoPorque = () => ({ id: E.L.id, cine: S.cine, dlg: !!S.dlg, nota: S.noteOpen, esc: !!S.choosing, trans: S.trans, fala: E.falando(), dead: S.dead, pausa: S.paused });
}
