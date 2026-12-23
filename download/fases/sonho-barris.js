// OS BARRIS DO SONHO (v1.5.0) · um caminho opcional por cima dos telhados: entrou num barril, um barril lança pro outro, até o portal.
//   gira: balança de um lado pro outro, você escolhe a hora · auto: dispara sozinho · chão: o primeiro de cada lugar
// Lançar: E, Espaço, clique, A no controle ou o botão da mão. Descer pra explorar: Q, B no controle, botão DESCER ou puxar pra trás;
// vale em qualquer barril (no ar, vale assim que chegar no próximo). Errou: uma nuvem te devolve pro mesmo barril.
// O laço da fase chama tick(dt) DEPOIS do trilho: aqui a câmera é nossa.
const MIRA = { facil: .3, normal: .22, dificil: .19, pesadelo: .16 };   // folga do acerto, em radianos

export function criaBarris(E, L, tr) {
  const { THREE } = E, S = E.state, P = E.player.pos, V3 = THREE.Vector3;
  const B = { on: false, i: 0, voo: null, linha: null, embalo: false, usados: 0, erros: 0, t: 0 }, linhas = {};
  const lam = (c, o = {}) => new THREE.MeshLambertMaterial(Object.assign({ color: c, flatShading: true }, o));
  const madT = E.canvasTex(32, 32, g => { for (let x = 0; x < 32; x += 4) { g.fillStyle = ['#a8703a', '#94602e', '#b87c44'][(x / 4) % 3]; g.fillRect(x, 0, 4, 32); g.fillStyle = 'rgba(40,18,6,.55)'; g.fillRect(x, 0, 1, 32); } });
  const mad = lam(0xffffff, { map: madT, emissive: 0x2a180a }), ferro = lam(0x4a4a58, { emissive: 0x101018 }), oco = new THREE.MeshBasicMaterial({ color: 0x140a06 });
  const nuvT = E.canvasTex(48, 24, g => { for (const [x, y, r] of [[12, 15, 8], [23, 11, 10], [35, 15, 8], [24, 17, 9]]) { const q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } });

  function barril(tipo) {   // o barril aponta pra +z do grupo "gira"; a boca fica um pouco pra cima
    const g = new THREE.Group(), gira = new THREE.Group(), corpo = new THREE.Group(); g.add(gira); gira.add(corpo); corpo.rotation.x = -.32;
    const perfil = [[.62, -.95], [.78, -.5], [.84, 0], [.78, .5], [.64, .95]].map(([x, y]) => new THREE.Vector2(x, y)), c = new THREE.Mesh(new THREE.LatheGeometry(perfil, 14), mad); c.material.side = THREE.DoubleSide; c.rotation.x = Math.PI / 2; corpo.add(c);
    const fundo = new THREE.Mesh(new THREE.CircleGeometry(.6, 14), oco); fundo.position.z = .7; corpo.add(fundo); const tras = new THREE.Mesh(new THREE.CircleGeometry(.62, 14), mad); tras.position.z = -.94; tras.rotation.y = Math.PI; corpo.add(tras);
    for (const z of [-.6, .6]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.76, .06, 5, 18), ferro); a.position.z = z; corpo.add(a); }
    const cor = tipo === 'auto' ? 0xff5a4a : tipo === 'gira' ? 0xffd23a : 0x7affd8, luz = new THREE.MeshBasicMaterial({ color: cor, fog: false }), aro = new THREE.Mesh(new THREE.TorusGeometry(.72, .07, 6, 22), luz); aro.position.z = .96; corpo.add(aro);
    // seta (auto) ou estrela (gira) atrás, que é o lado que você vê de dentro
    const forma = tipo === 'auto' ? new THREE.ConeGeometry(.26, .5, 3) : new THREE.OctahedronGeometry(.24, 0), m = new THREE.Mesh(forma, luz); m.position.set(0, .1, -1.02); m.scale.z = .3; corpo.add(m);
    return { g, gira, corpo, aro, luz, cor };
  }
  // pts: [{ x, y, z, tipo, amp, per }]; o alvo do último é o portal do trecho
  B.monta = (A, pts) => {
    const t = A.trecho, fim = t.caminho[t.caminho.length - 1], lista = pts.map(p => ({ ...p }));
    lista.forEach((p, i) => {
      const q = lista[i + 1] || { x: fim[0], z: fim[1], y: t.ground(fim[0], fim[1]) + .9 }; p.y += p.tipo === 'chao' ? t.ground(p.x, p.z) : 0;
      p.alvo = q; const b = barril(p.tipo); Object.assign(p, b); p.g.position.set(p.x, p.y, p.z); A.g.add(p.g);
      if (p.tipo !== 'chao') { const n = new THREE.Sprite(new THREE.SpriteMaterial({ map: nuvT, transparent: true, depthWrite: false, fog: false })); n.scale.set(4.4, 2.2, 1); n.position.y = 2.6; p.g.add(n); p.nuvem = n; for (const s of [-.45, .45]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.7, 4), ferro); c.position.set(s, 1.5, 0); p.g.add(c); } }
    });
    lista.forEach(p => { p.base = Math.atan2(p.alvo.x - p.x, p.alvo.z - p.z); p.gira.rotation.y = p.base; p.amp = p.amp ?? .75; p.per = p.per ?? 4; });
    const c = lista[0]; A.bloco(c.x, c.z, .85); A.interage(2.1, 1.9, 2.1, c.x, c.y, c.z, 'Entrar no barril', () => { if (!B.on) entra(t.i, 0); });
    A.anima((dt, tt) => { for (const p of lista) if (p.tipo !== 'chao') p.g.position.y = p.y + Math.sin(tt * 1.1 + p.x) * .12; });
    linhas[t.i] = lista;
  };

  /* ---------- aviso na tela e fumaça ---------- */
  const el = document.createElement('div'); el.setAttribute('data-no-tr', ''); el.style.cssText = "position:absolute;left:50%;bottom:27%;transform:translateX(-50%);z-index:4;pointer-events:none;font:3.6vmin 'VT323',monospace;color:#ffe9a8;text-shadow:0 0 6px #000,0 0 2px #000;text-align:center;display:none;white-space:nowrap"; E.$('wrap').appendChild(el);
  const T = t => window.I18N ? I18N.T(t) : t, sair = () => E.isTouch ? '' : (E.entrada === 'pad' ? '[' + E.padRotulo('B') + ']' : '[Q]') + ' ' + T('descer');   // no celular quem diz é o botão DESCER
  let ultTxt = ''; const txt = t => { if (t === ultTxt) return; ultTxt = t; el.textContent = t; el.style.display = t ? 'block' : 'none'; };
  const puffs = [...Array(26)].map(() => { const m = E.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: nuvT, transparent: true, depthWrite: false, opacity: 0 }))); m.userData.t = 9; return m; }); let pi = 0;
  const puff = (v, k = 1, esp = .5) => { const m = puffs[pi++ % puffs.length]; m.position.set(v.x + (Math.random() - .5) * esp, v.y + (Math.random() - .5) * esp, v.z + (Math.random() - .5) * esp); m.userData.t = 0; m.userData.k = k; };

  const ox = () => tr.T[tr.atual].ox, mundo = p => new V3(p.x + ox(), p.g ? p.g.position.y : p.y, p.z);
  let guarda = null, pediu = false, recuo = 0, querDescer = false;
  let bt = null; if (E.isTouch) { bt = document.createElement('button'); bt.id = 'bDescer'; bt.textContent = window.I18N ? I18N.T('DESCER') : 'DESCER'; bt.style.cssText = "position:absolute;z-index:22;left:50%;bottom:calc(10px + env(safe-area-inset-bottom,0px));margin-left:-60px;width:120px;height:46px;font:21px 'VT323',monospace;color:#ffe9a8;display:none;touch-action:none;pointer-events:auto"; bt.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); querDescer = true; }, { passive: false }); E.$('touch').appendChild(bt); }
  function pega() { if (!guarda) { guarda = { speed: L.speed, reach: L.reach, empty: L.onEmpty }; L.speed = 0; L.reach = .02; L.noIdle = true; L.onEmpty = () => { pediu = true; }; querDescer = false; if (bt) bt.style.display = ''; } }
  function solta() { if (guarda) { L.speed = guarda.speed; L.reach = guarda.reach; L.onEmpty = guarda.empty; guarda = null; L.noIdle = false; if (bt) bt.style.display = 'none'; } B.on = false; querDescer = false; B.voo = null; txt(''); L.roll = 0; }
  function entra(sec, i, embalado) {
    const l = linhas[sec]; if (!l) return; pega(); B.on = true; B.linha = l; B.i = i; B.voo = null; B.t = 0; pediu = false; recuo = 0;
    const p = l[i]; P.x = p.x + ox(); P.z = p.z; E.sfx.knob(); E.tone(130, .14, .09, 'square'); E.noiseHit(.12, .16, 500, null, 'lowpass'); p.corpo.scale.set(1.18, 1.18, .82); E.vibra && E.vibra(.25, 80);
    if (!i && !embalado && !B.contou) { B.contou = 1; E.toast('Barris do sonho<small>' + (E.isTouch ? 'botão da mão lança · DESCER volta pro chão' : '[E] lança quando a mira ficar verde · desça quando quiser pra explorar') + '</small>'); }
  }
  // põe você no chão, no ponto livre do caminho mais perto do barril
  function desce() {
    const p = B.linha[B.i], f = tr.T[tr.atual], ops = []; solta(); E.post.fade.value = 0;
    f.caminho.forEach(([x, z], i) => { const n = f.caminho[i + 1]; for (let k = 0; k < (n ? 8 : 1); k++) ops.push(n ? [x + (n[0] - x) * k / 8, z + (n[1] - z) * k / 8] : [x, z]); });
    const fim = f.caminho[f.caminho.length - 1], d = q => Math.hypot(q[0] - p.x, q[1] - p.z);
    const q = ops.filter(q => !E.blocked(q[0] + f.ox, q[1]) && Math.hypot(q[0] - fim[0], q[1] - fim[1]) > 2.5).sort((a, b) => d(a) - d(b))[0] || f.caminho[0];
    P.x = q[0] + f.ox; P.z = q[1]; E.player.pitch = 0; E.player.camY = E.ground(P.x, P.z) + L.eye; for (let k = 0; k < 5; k++) puff(new V3(P.x, E.ground(P.x, P.z) + .5, P.z), 1.2, 1.2); E.noiseHit(.3, .14, 420, null, 'lowpass'); E.sfx.step();
    if (!B.desceu) { B.desceu = 1; E.toast('De volta ao chão<small>o barril da entrada continua lá, se quiser voar de novo</small>'); }
  }
  L.descer = () => { if (B.on) querDescer = true; };
  const dirDe = p => new V3(Math.sin(p.gira.rotation.y), 0, Math.cos(p.gira.rotation.y));
  const erroDe = p => { let d = p.gira.rotation.y - p.base; return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))); };
  const acerta = p => erroDe(p) < (MIRA[E.difId()] || .22);
  function lanca() {
    const p = B.linha[B.i], q = p.alvo, de = mundo(p), ok = p.tipo !== 'gira' || acerta(p), d = Math.hypot(q.x - p.x, q.z - p.z), dir = dirDe(p);
    const ate = ok ? new V3(q.x + ox(), q.g ? q.y : q.y, q.z) : new V3(de.x + dir.x * d * 1.05, Math.min(0, de.y - 4), de.z + dir.z * d * 1.05);
    B.voo = { de, ate, t: 0, T: Math.max(.85, Math.min(1.5, d / 13)) * (ok ? 1 : 1.15), alto: Math.max(2.2, d * .16) + (ok ? 0 : 1), ok, ult: !q.g };
    E.noiseHit(.5, .5, 260, null, 'lowpass'); E.tone(90, .45, .16, 'square', null, 0, 0, 520); E.noiseHit(.9, .12, 1700, null, 'bandpass'); E.vibra && E.vibra(.7, 180);
    for (let k = 0; k < 7; k++) puff(de.clone().addScaledVector(dir, 1.2), 1.4, 1.1); p.corpo.scale.set(.8, .8, 1.4); txt('');
  }
  function chega() {
    const v = B.voo; B.voo = null;
    if (!v.ok) { B.erros++; for (let k = 0; k < 6; k++) puff(v.ate.clone().setY(v.ate.y + 1), 1.6, 1.4); E.tone(420, .3, .06, 'triangle', null, 0, 0, 140); B.volta = .42; return; }
    if (!v.ult) { entra(tr.atual, B.i + 1); return; }
    // o portal: o trilho percebe você em cima dele e troca de lugar
    const f = tr.T[tr.atual], ultimo = tr.atual === tr.T.length - 1; solta(); P.x = f.fim.x; P.z = f.fim.z; E.sfx.chime(); B.embalo = !ultimo; B.feitos = (B.feitos || 0) + 1;
    if (ultimo && B.feitos >= tr.T.length) E.conquista('barris');
  }
  // chegou voando no lugar seguinte: já cai no primeiro barril dele
  B.aoEntrar = i => { if (B.embalo && linhas[i]) { B.embalo = false; entra(i, 0, true); } };
  B.sai = () => { solta(); el.remove(); bt && bt.remove(); removeEventListener('keydown', tecla); removeEventListener('mousedown', clique); };
  const tecla = e => { if (!B.on || e.repeat || S.paused) return; if (e.code === 'Space') { e.preventDefault(); pediu = true; } if (e.code === 'KeyQ') querDescer = true; }, clique = e => { if (e.button === 0 && B.on && S.started && !S.paused && !E.isTouch && !(e.target.closest && e.target.closest('button,.overlay,#pause,#opts'))) pediu = true; };
  addEventListener('keydown', tecla); addEventListener('mousedown', clique);
  L.podePular = () => B.on;

  const cam = new V3(), olha = new V3(), vista = new V3(), a = new V3(), b = new V3(); let novo = true;
  B.tick = dt => {
    for (const m of puffs) { const u = m.userData; if (u.t > 1) { m.material.opacity = 0; continue; } u.t += dt * 1.5; m.material.opacity = Math.max(0, .85 * (1 - u.t)); m.scale.set((.8 + u.t * 1.8) * u.k, (.5 + u.t * 1.1) * u.k, 1); m.position.y += dt * .5; }
    if (!B.on) { novo = true; return; }
    if (S.trans || S.ended) return;
    B.t += dt; const l = B.linha, p = l[B.i];
    for (const q of l) { q.corpo.scale.lerp(b.set(1, 1, 1), Math.min(1, dt * 7)); if (q.nuvem) q.nuvem.material.opacity = q === p && !B.voo ? .18 : 1; }   // a nuvem do seu barril não tampa a mira
    if (B.volta > 0) { B.volta -= dt; E.post.fade.value = Math.max(0, .5 - Math.abs(B.volta - .2) * 2.2) * 1.6; if (B.volta <= .2) novo = true; if (B.volta <= 0) { E.post.fade.value = 0; entra(tr.atual, B.i); E.say(['(Uma nuvem me devolveu.)', '(Quase. A nuvem não reclamou.)', '(Espera a mira ficar verde.)'][B.erros % 3], 1.8); } else { E.camera.position.copy(vista); E.camera.lookAt(olha); return; } }
    if (B.voo) {
      const v = B.voo; v.t += dt;   // o jogador só muda de lugar ao chegar: voar por cima do portal não pode contar como entrar nele
      const k = Math.min(1, v.t / v.T), y = v.de.y + (v.ate.y - v.de.y) * k + Math.sin(k * Math.PI) * v.alto;
      a.set(v.de.x + (v.ate.x - v.de.x) * k, y, v.de.z + (v.ate.z - v.de.z) * k); if (Math.random() < dt * 24) puff(a, .7, .3);
      b.set(v.ate.x - v.de.x, 0, v.ate.z - v.de.z).normalize(); cam.copy(a).addScaledVector(b, -2.2); cam.y += .7; olha.copy(a).addScaledVector(b, 5); olha.y = a.y + (v.ate.y - a.y) * .25 * k;
      vista.lerp(cam, Math.min(1, dt * 9)); E.camera.position.copy(vista); E.camera.lookAt(olha); E.camera.rotateZ(Math.sin(k * Math.PI * 2) * .22 * E.calma()); E.player.camY = E.camera.position.y; E.player.yaw = Math.atan2(-b.x, -b.z);
      if (k >= 1) chega(); return;
    }
    if (p.tipo === 'gira') p.gira.rotation.y = p.base + Math.sin(B.t / p.per * 6.2832 + .9) * p.amp;
    const bom = p.tipo !== 'gira' || acerta(p); p.luz.color.setHex(bom ? 0x6aff7a : p.cor);
    const d = dirDe(p), w = mundo(p); P.x = w.x; P.z = w.z;
    cam.copy(w).addScaledVector(d, -4.1); cam.y += 1.9; olha.copy(w).addScaledVector(d, 7); olha.y = w.y + Math.max(-3, Math.min(3.4, (p.alvo.y - p.y) * .45)) + .6;
    if (novo) { vista.copy(cam); novo = false; } else vista.lerp(cam, Math.min(1, dt * 10));   // o motor repõe a câmera no jogador a cada quadro: a nossa fica guardada em "vista"
    E.camera.position.copy(vista); E.camera.lookAt(olha); E.player.camY = E.camera.position.y; E.player.yaw = Math.atan2(-d.x, -d.z); E.player.pitch = 0;
    if (querDescer && B.t > .12) { desce(); return; }
    if (p.tipo === 'auto') { txt(sair()); if (B.t > .75) lanca(); return; }
    txt((E.isTouch ? (bom ? '● JÁ' : '○') : (bom ? '● ' : '○ ') + (E.entrada === 'pad' ? '[' + E.padRotulo('A') + ']' : '[E]') + ' ' + T('lançar')) + (sair() ? ' · ' + sair() : ''));
    if (S.dlg || S.choosing) { pediu = false; return; }
    if (E.axis().f < -.7) { recuo += dt; if (recuo > .45) { desce(); return; } } else recuo = 0;
    if (pediu && B.t > .18) { pediu = false; lanca(); } else pediu = false;
  };
  B.linhas = linhas; B.entra = entra; B.lanca = lanca; B.acerta = acerta;
  return B;
}

// as rotas, em coordenadas de cada trecho (ordem do sonho.js)
export const ROTAS = [
  [{ x: 2.95, y: .95, z: 1.6, tipo: 'chao' }, { x: -5.5, y: 8.4, z: -6, tipo: 'gira' }, { x: 6.5, y: 10, z: -14, tipo: 'auto' }, { x: -4, y: 9, z: -21, tipo: 'gira', per: 3.6 }, { x: 5.4, y: 9.6, z: -29, tipo: 'auto' }],
  [{ x: -3, y: .95, z: 3.4, tipo: 'chao' }, { x: 5.5, y: 8.4, z: -5, tipo: 'auto' }, { x: -7.5, y: 14.8, z: -18, tipo: 'gira' }, { x: 6, y: 12, z: -25, tipo: 'gira', per: 3.6 }],
  [{ x: 3.7, y: .95, z: 2.6, tipo: 'chao' }, { x: -8, y: 6, z: -7, tipo: 'gira' }, { x: -13, y: 9, z: -19, tipo: 'auto' }, { x: 2, y: 8.4, z: -27, tipo: 'gira', per: 3.6 }, { x: -9, y: 7, z: -36, tipo: 'auto' }],
  [{ x: 2.9, y: .95, z: 2.4, tipo: 'chao' }, { x: -5, y: 8, z: -7, tipo: 'gira' }, { x: 6, y: 11, z: -15, tipo: 'auto' }, { x: -6, y: 12.5, z: -23, tipo: 'gira', per: 3.4 }, { x: 5.5, y: 9, z: -32, tipo: 'auto' }],
];
