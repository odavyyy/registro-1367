// v1.12: MAR SEM FIM · depois de vencer a batalha, a luneta ao lado do leme chama navios sem parar (N.comecaSemFim). Não vale para a Alma de Ferro nem mexe na viagem; o recorde fica em E.META.mar.
// A BATALHA NO MAR (v1.11.0) · acontece no leme do navio de 1491, no meio da travessia. Uma vez por campanha (S.flags.naval).
// Regra inteira: olhe para um navio e aperte [E] (o tiro sai para onde você olha) · A e D viram o leme, que é o que desvia dos tiros deles.
// Três levas. Casco no zero: a leva recomeça (na Alma de Ferro, acabou). No fim o mar abre e a viagem segue no mesmo lugar em que parou.
//   criaNaval(E, L, { C, wrap, velas, aoVencer }) → { ativa, comeca(), fogo(), tick(dt, t), dica(), sai() }
const LEVAS = [[3], [3, 3], [2, 7, 2]];   // quantos tiros cada navio aguenta
export function criaNaval(E, L, { C, wrap, velas, aoVencer }) {
  const { THREE, lam, basic } = E, S = E.state, V3 = THREE.Vector3, dif = E.difId ? E.difId() : 'normal', CASCO = { facil: 7, dificil: 4, pesadelo: 4 }[dif] || 5, CAD = { facil: 1.3, dificil: .85, pesadelo: .75 }[dif] || 1;
  const N = { ativa: false, leva: 0, casco: CASCO, recarga: 0, inimigos: [], balas: [], efeitos: [], ameaca: null, respiro: 0, tremor: 0, acertos: 0, tiros: 0, mira: null, fim: false };
  const madeira = lam({ color: 0x3a2620 }), madeiraC = lam({ color: 0x4e3428 }), escuro = lam({ color: 0x15101a }), ferro = lam({ color: 0x2a2a30 });
  const panoT = E.canvasTex(48, 48, (g, w, h) => { g.fillStyle = '#6a5a5a'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 260, ['#5a4a4c', '#786868']); g.fillStyle = 'rgba(20,14,20,.55)'; for (const [x, y, a, b] of [[6, 30, 7, 5], [34, 9, 5, 7], [27, 36, 8, 4]]) { g.beginPath(); g.ellipse(x, y, a, b, .5, 0, 7); g.fill(); } g.fillStyle = '#4a3c40'; for (let x = 11; x < w; x += 12) g.fillRect(x, 0, 1, h); });   // velas rasgadas, sem brasão nem bandeira
  const pano = lam({ map: panoT, side: THREE.DoubleSide }), fogoT = E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fffbe0'); r.addColorStop(.35, '#ffc050'); r.addColorStop(.7, 'rgba(230,90,30,.6)'); r.addColorStop(1, 'rgba(120,30,10,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), fumoT = E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 1, 16, 16, 16); r.addColorStop(0, 'rgba(235,228,220,.9)'); r.addColorStop(.6, 'rgba(200,190,185,.45)'); r.addColorStop(1, 'rgba(200,190,185,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const grupo = E.add(new THREE.Group()); grupo.visible = false; const gBala = new THREE.SphereGeometry(.34, 7, 5), mBala = basic({ color: 0x15131a, fog: false });

  /* ---------- os canhões da proa: dois, um de cada lado, que viram junto com o seu olhar ---------- */
  const canhoes = [-1.25, 1.25].map(x => { const g = new THREE.Group(); g.position.set(x, .62, -6.2); const c = new THREE.Mesh(new THREE.CylinderGeometry(.13, .19, 1.5, 9), ferro); c.rotation.x = -Math.PI / 2; c.position.z = -.45; g.add(c); for (const z of [-.05, -.9]) { const a = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .08, 9), ferro); a.rotation.x = Math.PI / 2; a.position.z = z; g.add(a); } const b = new THREE.Mesh(new THREE.BoxGeometry(.5, .3, .9), madeiraC); b.position.set(0, -.3, .05); g.add(b); g.userData.coice = 0; g.visible = false; E.add(g); return g; }); let vez = 0;

  /* ---------- os navios deles ---------- */
  function navio(vida, i, n) {
    const g = new THREE.Group(), s = vida > 4 ? 1.62 : 1.2, mm = (geo, m, x, y, z) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); g.add(k); return k; };
    // o casco anda no eixo x: quem olha do nosso navio vê o costado inteiro
    mm(new THREE.BoxGeometry(8, 2, 2.8), madeira, 0, .3, 0); mm(new THREE.BoxGeometry(8.3, .3, 3), madeiraC, 0, 1.35, 0); mm(new THREE.BoxGeometry(2.4, 1.3, 2.8), madeira, -3.2, 1.9, 0); mm(new THREE.BoxGeometry(2.6, .2, 3), madeiraC, -3.2, 2.6, 0);
    const pr = mm(new THREE.ConeGeometry(1.4, 2.6, 4), madeira, 5, .35, 0); pr.rotation.set(0, Math.PI / 4, -Math.PI / 2); pr.scale.set(1, 1, 1); mm(new THREE.CylinderGeometry(.08, .12, 3, 5), madeiraC, 6.6, 1.9, 0).rotation.z = -1.15;
    for (let k = 0; k < 4; k++) { mm(new THREE.BoxGeometry(.5, .5, 2.95), escuro, -2 + k * 1.5, .55, 0); for (const z of [-1, 1]) { const c = mm(new THREE.CylinderGeometry(.13, .16, .7, 7), ferro, -2 + k * 1.5, .55, z * 1.6); c.rotation.x = Math.PI / 2; } }
    const vs = []; for (const [x, h, w] of [[1.9, 7.4, 3.5], [-1.5, 8.8, 4]]) { mm(new THREE.CylinderGeometry(.11, .16, h, 6), madeiraC, x, 1.2 + h / 2, 0); for (const [y, q, a] of [[.42, 1, 2.6], [.78, .72, 1.9]]) { const v = mm(new THREE.PlaneGeometry(w * q, a, 4, 2), pano, x, 1.4 + h * y, .22); const p = v.geometry.attributes.position; for (let k = 0; k < p.count; k++) p.setZ(k, .5 * (1 - (p.getX(k) / (w * q / 2)) ** 2)); v.geometry.computeVertexNormals(); vs.push(v); } }
    const lant = mm(new THREE.SphereGeometry(.2, 7, 5), basic({ color: 0xff7a3a, fog: false }), -4.3, 3.1, 0); void lant;
    const furos = [0, 1, 2, 3, 4].map(k => { const f = new THREE.Sprite(new THREE.SpriteMaterial({ map: fogoT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); f.position.set(-2.6 + k * 1.4, 1.3 + (k % 2) * .7, 0); f.scale.setScalar(2); f.visible = false; g.add(f); return f; });
    g.scale.setScalar(s); grupo.add(g); const lado = n === 1 ? 0 : (i / (n - 1) - .5) * 2, B0 = C.H + lado * .62 + (Math.random() - .5) * .12;
    return { g, s, vida, max: vida, B: B0, B0, r: 92 + i * 9, rq: (vida > 4 ? 41 : 31) + (i % 2) * 6, ph: i * 2.1 + Math.random(), vel: (.045 + Math.random() * .02) * (i % 2 ? -1 : 1), tiro: 4.2 + i * 2.6, furos, st: 'vem', t: 0, pos: new V3() };
  }
  const vivos = () => N.inimigos.filter(e => e.st !== 'afunda' && e.st !== 'fora');
  const some = (sp, dur, cresce, sobe, op) => N.efeitos.push({ sp, t: 0, dur, cresce, sobe, op, s0: sp.scale.x });
  function sopro(tex, pos, tam, dur, o = {}) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: o.luz ? THREE.AdditiveBlending : THREE.NormalBlending, color: o.cor || 0xffffff })); sp.position.copy(pos); sp.scale.setScalar(tam); grupo.add(sp); some(sp, dur, o.cresce ?? 1.4, o.sobe ?? .6, o.op ?? .9); return sp; }
  const agua = (x, z, k = 1) => { for (let i = 0; i < 5; i++) sopro(fumoT, new V3(x + (Math.random() - .5) * 1.6, -1.2 + i * .75 * k, z + (Math.random() - .5)), (1.5 + i * .25) * k, .7 + i * .06, { cor: 0xd8ecff, sobe: 1.6 - i * .2, cresce: .8, op: .85 }); E.noiseHit(.5, .16 * k, 1300, null, 'bandpass'); E.noiseHit(.35, .12 * k, 500); };
  const canhao = (pos, perto) => { const v = perto ? 1 : .42; E.noiseHit(.5, .7 * v, 190); E.noiseHit(.16, .35 * v, 1400, null, 'bandpass'); E.tone(72, .4, .24 * v, 'sine', null, 0, 0, 30); };

  /* ---------- o painel ---------- */
  const hud = document.createElement('div'); hud.id = 'naval'; hud.className = 'hidden';
  hud.innerHTML = `<style>
    #naval{position:absolute;inset:0;pointer-events:none;z-index:4;font-family:'VT323',monospace;color:#ffe9a8;text-shadow:1px 1px 0 #000,0 0 5px #000;font-size:max(3vmin,15px)}
    #naval.hidden{display:none}
    #naval .topo{position:absolute;left:50%;top:max(9.5%,calc(env(safe-area-inset-top) + 8px));transform:translateX(-50%);display:flex;gap:1.1em;align-items:flex-end;white-space:nowrap}
    #naval .alvo{text-align:center;line-height:1;opacity:.85;border-bottom:2px solid transparent;padding-bottom:.15em}
    #naval .alvo.on{opacity:1;border-color:#ffd23a}
    #naval .alvo.morto{opacity:.35;text-decoration:line-through}
    #naval .p{display:flex;gap:3px;justify-content:center;margin-top:.2em}
    #naval .p i{width:.62em;height:.62em;background:#ff6f5e;border:1px solid #000}
    #naval .p i.o{background:rgba(0,0,0,.45)}
    #naval .casco{position:absolute;left:max(8%,calc(8px + env(safe-area-inset-left)));bottom:max(9%,calc(env(safe-area-inset-bottom) + 12px));line-height:1.05}
    #naval .casco .p{justify-content:flex-start}
    #naval .casco .p i{width:1.15em;height:.8em;background:#9fe3aa}
    #naval .casco.mal .p i:not(.o){background:#ff6f5e}
    #naval .mira{position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px}
    #naval .mira circle{fill:none;stroke-width:3}
    #naval .av{position:absolute;left:50%;top:64%;transform:translate(-50%,-50%);text-align:center;font-size:1.5em;color:#ff8f6a;line-height:1;opacity:0;transition:opacity .12s}
    #naval .av.on{opacity:1}
    #naval .av .b{height:6px;width:8em;margin:.3em auto 0;background:rgba(0,0,0,.5);border:1px solid #000}
    #naval .av .b i{display:block;height:100%;background:#9fe3aa;width:0}
    #naval .dica{position:absolute;left:50%;bottom:max(8%,calc(env(safe-area-inset-bottom) + 10px));transform:translateX(-50%);white-space:nowrap;opacity:.92;font-size:.95em}
    #naval .batida{position:absolute;inset:0;background:radial-gradient(ellipse,transparent 45%,rgba(200,40,20,.55));opacity:0}
    body.cine #naval{display:none}
    body.naval #obj,body.naval #bl,body.naval #hkey{opacity:0!important}
    body.naval #toast{top:30%}
    @media (pointer:coarse){#naval .casco{bottom:auto;top:max(26%,70px)}#naval .dica{bottom:auto;top:74%}}
  </style><div class="batida"></div><div class="topo"></div><div class="casco"><span>CASCO</span><div class="p"></div></div><svg class="mira" viewBox="0 0 64 64"><circle cx="32" cy="32" r="24" stroke="rgba(0,0,0,.45)"/><circle class="r" cx="32" cy="32" r="24" stroke="#ffe9a8" stroke-dasharray="150.8" transform="rotate(-90 32 32)"/></svg><div class="av"><span></span><div class="b"><i></i></div></div><div class="dica"></div>`;
  document.getElementById('wrap').appendChild(hud); const q = s => hud.querySelector(s); let chaveHud = '';
  function pintaHud() {
    const k = N.inimigos.map(e => e.vida + '' + (e === N.mira ? 'm' : '')).join() + '|' + N.casco; if (k !== chaveHud) { chaveHud = k; const pt = (n, m) => Array.from({ length: m }, (_, i) => `<i class="${i < n ? '' : 'o'}"></i>`).join('');
      q('.topo').innerHTML = N.inimigos.map(e => `<div class="alvo ${e.vida <= 0 ? 'morto' : e === N.mira ? 'on' : ''}"><span>${e.max > 4 ? 'NAVIO GRANDE' : 'NAVIO'}</span><div class="p">${pt(Math.max(0, e.vida), e.max)}</div></div>`).join(''); q('.casco .p').innerHTML = pt(N.casco, CASCO); q('.casco').classList.toggle('mal', N.casco <= 2); }
    const r = q('.mira .r'); r.style.strokeDashoffset = 150.8 * Math.max(0, Math.min(1, N.recarga / RECARGA())); r.style.stroke = N.recarga > 0 ? '#a89878' : N.mira ? '#ffd23a' : '#ffe9a8'; q('.mira').style.transform = `scale(${N.mira && N.recarga <= 0 ? 1.12 : 1})`;
    const a = N.ameaca; q('.av').classList.toggle('on', !!a); if (a) { const ok = a.virou >= a.precisa; q('.av span').textContent = ok ? 'DESVIOU' : E.isTouch ? '◀ VIRE O LEME ▶' : '◀ A · VIRE · D ▶'; q('.av').style.color = ok ? '#9fe3aa' : '#ff8f6a'; q('.av i').style.width = Math.min(100, a.virou / a.precisa * 100) + '%'; }
  }
  const bat = document.getElementById('bAct'), rotulo = on => { if (!bat) return; if (on) { if (bat.dataset.antes === undefined) bat.dataset.antes = bat.innerHTML; bat.textContent = '💣'; } else if (bat.dataset.antes !== undefined) { bat.innerHTML = bat.dataset.antes; delete bat.dataset.antes; } };

  /* ---------- começo, levas e fim ---------- */
  // o mar sem fim: cada onda pede mais tiros e eles atiram mais vezes. A cada cinco, um navio grande
  const onda = k => { const n = Math.min(3, 1 + Math.floor((k + 1) / 3)), v = Math.min(6, 2 + Math.floor(k / 3)), l = Array.from({ length: n }, () => v); if ((k + 1) % 5 === 0) l[n >> 1] = Math.min(14, 7 + Math.floor(k / 3)); return l; }; N.onda = onda;
  const ultima = () => !N.semFim && N.leva >= LEVAS.length - 1, pressa = () => N.semFim ? Math.max(.55, Math.pow(.95, N.leva)) : 1, RECARGA = () => N.semFim ? Math.max(.62, 1.05 - Math.floor(N.leva / 3) * .08) : 1.05;
  function leva(n) {
    N.leva = n; for (const e of N.inimigos) e.g.removeFromParent(); for (const b of N.balas) b.m.removeFromParent(); N.balas.length = 0; N.ameaca = null; N.respiro = 0;
    const l = N.semFim ? onda(n) : LEVAS[n]; N.inimigos = l.map((v, i) => navio(v, i, l.length)); chaveHud = '';
    if (N.semFim) { E.toast(`Onda ${n + 1}<small>${n && n % 3 === 0 ? 'Tonho lubrificou os canhões: recarga mais rápida' : (n + 1) % 5 === 0 ? 'navio grande à vista' : 'velas no horizonte'}</small>`); return; }
    E.toast(n === 0 ? 'Navio à vista<small>olhe para ele e atire · vire o leme quando ele atirar</small>' : n === 1 ? 'Vêm mais dois<small>um de cada lado</small>' : 'O maior deles<small>e dois na escolta</small>');
  }
  const aperta = e => { if (N.ativa && !S.paused && !S.dlg && !S.noteOpen && e.button === 0) N.fogo(); }, tecla = e => { if (N.ativa && e.code === 'Space' && !e.repeat && !S.paused) { e.preventDefault(); N.fogo(); } };
  N.comeca = () => {
    if (N.ativa || S.flags.naval) return; N.ativa = true; N.fim = false; N.casco = CASCO; L.noTiro = true; L.noIdle = true; document.body.classList.add('naval'); grupo.visible = true; canhoes.forEach(c => { c.visible = true; }); hud.classList.remove('hidden'); rotulo(true);
    q('.dica').textContent = E.isTouch ? 'arraste para mirar · 💣 atira · joystick vira o leme' : 'mouse mira · [E] ou clique atira · [A] [D] viram o leme';
    E.perigo('naval'); E.atualizaMusica(); L.glitchT = .4; for (let k = 0; k < 2; k++) E.tone(98, 1.4, .1, 'sawtooth', null, k * 1.6, 0, 92);   // uma trompa, longe
    E.say('TONHO: Vela no horizonte, chefe! Eles não têm bandeira!', 3.6, 'npc'); E.later(3.8, () => { if (N.ativa) E.say('COLOMBO: Isso não estava no mapa. Atirem! Atirem!', 3.2, 'npc'); });
    addEventListener('mousedown', aperta); addEventListener('keydown', tecla); leva(0);
  };
  N.comecaSemFim = () => {
    if (N.ativa) return; const REC = E.META.mar = Object.assign({ ondas: 0, navios: 0, vezes: 0 }, E.META.mar); REC.vezes++; Object.assign(N, { ativa: true, fim: false, semFim: true, casco: CASCO, afundados: 0, troca: false, pausa: 0, recarga: 0, tiros: 0, acertos: 0 }); L.noTiro = true; L.noIdle = true; document.body.classList.add('naval'); grupo.visible = true; canhoes.forEach(c => { c.visible = true; }); hud.classList.remove('hidden'); rotulo(true);
    q('.dica').textContent = E.isTouch ? 'arraste para mirar · 💣 atira · joystick vira o leme' : 'mouse mira · [E] ou clique atira · [A] [D] viram o leme'; E.perigo('naval'); E.atualizaMusica(); L.glitchT = .3; for (let k = 0; k < 2; k++) E.tone(98, 1.4, .1, 'sawtooth', null, k * 1.6, 0, 92); E.say('TONHO: Você que pediu, chefe!', 2.6, 'npc'); addEventListener('mousedown', aperta); addEventListener('keydown', tecla); leva(0);
  };
  function encerraSemFim() {
    const REC = E.META.mar, k = N.leva, novo = k > REC.ondas, ganho = Math.min(12, Math.ceil(k * .7)); REC.ondas = Math.max(REC.ondas, k); REC.navios = Math.max(REC.navios, N.afundados); N.ativa = false; N.semFim = false; N.ameaca = null; N.inimigos.forEach(e => { if (e.st !== 'afunda') e.st = 'fora'; });
    E.perigo(null); L.noTiro = false; L.noIdle = false; document.body.classList.remove('naval'); hud.classList.add('hidden'); rotulo(false); limpaEventos(); E.atualizaMusica(); E.glitchText('O CASCO ABRIU', .9); if (ganho) E.ganhaMoedas(ganho); E.salvarMeta(); N.ultimo = { ondas: k, navios: N.afundados, ganho, novo };
    E.later(1, () => E.toast(`${novo && k ? '★ Novo recorde ★' : 'Mar sem fim'}<small>${k} ${k === 1 ? 'onda' : 'ondas'} · ${N.afundados} ${N.afundados === 1 ? 'navio' : 'navios'}${ganho ? ` · 🪙 +${ganho}` : ''}</small>`)); E.later(1.4, () => E.say('TONHO: Tapei com a outra mesa. Quando quiser de novo, chefe, a luneta tá aí.', 4, 'npc')); E.later(7, () => { if (!N.ativa) { canhoes.forEach(c => { c.visible = false; }); grupo.visible = false; } });
  }
  function vence() {
    N.ativa = false; N.fim = true; S.flags.naval = 1; E.perigo(null); E.save(); L.noTiro = false; L.noIdle = false; document.body.classList.remove('naval'); hud.classList.add('hidden'); rotulo(false); limpaEventos(); E.atualizaMusica(); E.sfx.chime();
    let n = 0; for (let k = 0; k < 3; k++) { const id = 'navio:naval' + k; if (!E.META.coins[id]) { E.META.coins[id] = 1; n++; } } if (n) E.salvarMeta();
    E.toast(`Mar aberto<small>siga para a ilha${n ? ` · 🪙 +${n} moedas` : ''}</small>`); E.later(1.6, () => E.say('TONHO: Mar limpo, chefe! O leme é seu de novo.', 3.4, 'npc')); E.later(9, () => { canhoes.forEach(c => { c.visible = false; }); grupo.visible = false; }); aoVencer && aoVencer();
  }
  function perde() {
    if (N.semFim) return encerraSemFim();
    if (E.derrota('naval')) { N.ativa = false; return; }
    N.casco = CASCO; E.glitchText('O CASCO ABRIU', .9); L.glitchT = .9; const n = N.leva; N.inimigos.forEach(e => { e.st = 'fora'; }); N.ameaca = null; N.pausa = 1.6;
    E.later(1.4, () => { if (N.ativa) { leva(n); E.say('TONHO: Tapei o buraco com a mesa! De novo, chefe!', 3.4, 'npc'); } });
  }
  const limpaEventos = () => { removeEventListener('mousedown', aperta); removeEventListener('keydown', tecla); };
  N.sai = () => { document.body.classList.remove('naval'); limpaEventos(); hud.remove(); rotulo(false); N.ativa = false; };

  /* ---------- tiros ---------- */
  const mirado = () => { const a = -E.player.yaw; let m = null, md = 9; for (const e of vivos()) { if (e.st === 'vem' && e.r > 70) continue; const d = Math.abs(wrap(e.B - C.H - a)), tol = .035 + 3.6 * e.s / e.r; if (d < tol && d < md) { md = d; m = e; } } return m; };
  N.fogo = () => {
    if (!N.ativa || N.recarga > 0 || S.cine || N.pausa > 0) return; N.recarga = RECARGA(); N.tiros++; const c = canhoes[vez = 1 - vez], de = new V3(0, 0, -1.3).applyEuler(c.rotation).add(c.position), alvo = mirado(), a = -E.player.yaw, inc = Math.tan(-E.player.pitch), r = inc > .02 ? Math.max(9, Math.min(80, (E.camera.position.y + 1.4) / inc)) : 80;   // v1.19.0: quem não acerta navio cai no ponto do mar que o retículo mostra
    c.userData.coice = 1; canhao(de, true); sopro(fogoT, de, 1.5, .16, { luz: 1, cresce: 1, sobe: 0 }); for (let k = 0; k < 4; k++) sopro(fumoT, de.clone().add(new V3((Math.random() - .5) * .5, (Math.random() - .5) * .3, -k * .4)), .9 + k * .2, .8 + k * .12, { cresce: 2, sobe: .5, op: .6 }); N.tremor = Math.max(N.tremor, .25);
    const m = new THREE.Mesh(gBala, mBala); m.position.copy(de); grupo.add(m); const fim = new V3(Math.sin(a) * r, -1.4, -Math.cos(a) * r); N.balas.push({ m, de, fim, alvo, t: 0, T: .4 + (alvo ? alvo.r : r) / 85, meu: true, alto: 3 });
  };
  function atiraEles(e) {
    const de = e.pos.clone().setY(1.6), pr = pressa(), T = N.semFim ? 1.35 + 1.15 * (pr - .55) / .45 : 2.5; e.tiro = (5.6 + Math.random() * 2.4) * CAD * pressa(); N.respiro = Math.max(T + .25, 2.9 * CAD * pr); N.ameaca = { t: 0, T, virou: 0, precisa: N.semFim ? .52 + .24 * (1 - pr) / .45 : .52, de: e };
    sopro(fogoT, de, 4.4, .3, { luz: 1, cresce: .8, sobe: 0 }); for (let k = 0; k < 5; k++) sopro(fumoT, de.clone().add(new V3((Math.random() - .5) * 4, Math.random(), 0)), 2 + Math.random(), 1.3, { cresce: 1.6, sobe: .8, op: .7 }); E.later(.12, () => canhao(de, false));
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(gBala, mBala); m.position.copy(de); grupo.add(m); N.balas.push({ m, de: de.clone().add(new V3((k - 1) * 1.6, 0, 0)), fim: new V3((k - 1) * 1.7, .6, -2 + k * 2.6), t: -k * .1, T, meu: false, alto: 11, pri: k === 0, am: N.ameaca }); }
    E.tone(1500, T * .9, .02, 'sine', null, .35, 0, 420);   // o assovio da bala chegando
  }
  function acerta(e) {
    e.vida--; N.acertos++; e.tomou = .35; const p = e.pos.clone().setY(1.4 + Math.random()); sopro(fogoT, p, 5, .35, { luz: 1, cresce: 1.2, sobe: .4 }); for (let k = 0; k < 6; k++) sopro(fumoT, p.clone().add(new V3((Math.random() - .5) * 4, Math.random() * 2, .5)), 1.6 + Math.random(), 1.1 + Math.random() * .5, { cor: k % 2 ? 0x6a5a50 : 0xb8a898, cresce: 1.8, sobe: 1.6, op: .8 }); E.noiseHit(.5, .4, 320); E.noiseHit(.25, .26, 1800, null, 'bandpass'); E.tone(140, .3, .1, 'square', null, 0, 0, 50); E.vibra && E.vibra(.2, 90);
    const f = e.furos[(e.max - e.vida - 1) % 5]; if (f) f.visible = true; if (e.vida <= 0) { N.afundados = (N.afundados || 0) + 1; e.st = 'afunda'; e.t = 0; E.noiseHit(1.4, .4, 160); }
  }
  function toma() {
    N.casco--; N.tremor = 1; E.noiseHit(.7, .75, 170); E.noiseHit(.3, .4, 1100, null, 'bandpass'); E.tone(60, .5, .2, 'sine', null, 0, 0, 28); E.vibra && E.vibra(.8, 260); L.glitchT = .2; const b = q('.batida'); b.style.transition = 'none'; b.style.opacity = E.calma() < 1 ? .35 : .85; requestAnimationFrame(() => { b.style.transition = 'opacity .7s'; b.style.opacity = 0; });
    for (let k = 0; k < 8; k++) sopro(fumoT, new V3((Math.random() - .5) * 4, 1 + Math.random(), -3 + Math.random() * 7), 1.1, 1, { cor: k % 2 ? 0x8a6a48 : 0xc8b8a0, cresce: 1.6, sobe: 1.2, op: .7 }); if (N.casco <= 0) perde(); else if (N.casco === 2) E.say('TONHO: Tá entrando água, chefe! Vira esse leme quando eles atirarem!', 3.4, 'npc');
  }

  const tmp = new V3();
  N.tick = (dt, t) => {
    // as velas sobem para dar vista na batalha e descem depois
    const rec = N.ativa ? 1 : 0; N.vela = (N.vela || 0) + (rec - (N.vela || 0)) * Math.min(1, dt * 1.6); if (N.vela > .002 || rec) for (const v of velas) { const k = 1 - N.vela * .84; v.m.scale.y = k; v.m.position.y = v.y + v.h / 2 * (1 - k); L.eye = 1.6 + N.vela * .8; }   // e você sobe no caixote do timoneiro: o leme sai da frente
    if (!grupo.visible) return;
    N.recarga = Math.max(0, N.recarga - dt); N.pausa = Math.max(0, (N.pausa || 0) - dt); N.respiro -= dt; N.tremor = Math.max(0, N.tremor - dt * 1.5); L.roll += Math.sin(t * 31) * N.tremor * .035 * E.calma();
    for (const c of canhoes) { c.userData.coice = Math.max(0, c.userData.coice - dt * 3); c.rotation.set(0, Math.max(-1, Math.min(1, wrap(E.player.yaw))), 0); c.children[0].position.z = -.45 + c.userData.coice * .35; }
    if (N.ameaca) { const a = N.ameaca; a.t += dt; a.virou += Math.abs(E.axis().s) > .1 ? dt : 0; }
    for (const e of N.inimigos) {
      e.t += dt; e.tomou = Math.max(0, (e.tomou || 0) - dt); if (e.st === 'fora') { e.r += dt * 26; } else if (e.st === 'vem') { e.r += (e.rq - e.r) * dt * .5; if (e.r < e.rq + 9) e.st = 'luta'; } else if (e.st === 'luta') { e.B = e.B0 + Math.sin(t * e.vel * 6 + e.ph) * .2; e.r = e.rq + Math.sin(t * .4 + e.ph) * 4; }
      // ninguém foge do seu campo: se você vira muito, eles dão a volta para continuar na sua frente
      if (e.st === 'luta') { const d = wrap(e.B0 - C.H); if (Math.abs(d) > .95) e.B0 -= Math.sign(d) * dt * .5; }
      const rel = wrap(e.B - C.H); e.pos.set(Math.sin(rel) * e.r, -1.3 + Math.sin(t * 1.1 + e.ph) * .35, -Math.cos(rel) * e.r); if (e.st === 'afunda') { const k = Math.min(1, e.t / 3.6); e.pos.y -= k * k * 11; e.g.rotation.z = k * .75; if (e.t < 2.6 && Math.random() < dt * 9) sopro(fumoT, e.pos.clone().add(tmp.set((Math.random() - .5) * 8, 7 * k + 1.5, 0)), 2.4, 1, { cor: 0xd8ecff, sobe: 1.4 }); if (k >= 1) { e.st = 'fora'; e.g.visible = false; } }
      e.g.position.copy(e.pos); e.g.rotation.y = -rel + (e.vel < 0 ? Math.PI : 0); if (e.st !== 'afunda') e.g.rotation.z = Math.sin(t * .9 + e.ph) * .05 + (e.tomou > 0 ? Math.sin(t * 40) * .05 : 0); for (const f of e.furos) if (f.visible) f.scale.setScalar(1.7 + Math.sin(t * 13 + f.position.x) * .4);
      if (N.ativa && e.st === 'luta' && !N.pausa) { e.tiro -= dt; if (e.tiro <= 0) { if (!N.ameaca && N.respiro <= 0) atiraEles(e); else e.tiro = .4 + Math.random() * .8; } }
    }
    N.balas = N.balas.filter(b => {
      b.t += dt; const k = Math.max(0, Math.min(1, b.t / b.T)); if (b.alvo) b.fim.copy(b.alvo.pos).setY(1.2); if (!b.meu && b.am && b.am.virou >= b.am.precisa && !b.desvio) b.desvio = Math.random() < .5 ? -1 : 1; b.lado = (b.lado || 0) + ((b.desvio || 0) * 9 - (b.lado || 0)) * Math.min(1, dt * 2.6);
      b.m.position.lerpVectors(b.de, b.fim, k); b.m.position.y += Math.sin(k * Math.PI) * b.alto; b.m.position.x += b.lado * k; if (b.desvio) b.m.position.y -= k * 2.2;
      if (k < 1) return true; b.m.removeFromParent();
      if (b.meu) { if (b.alvo && b.alvo.vida > 0) acerta(b.alvo); else agua(b.fim.x, b.fim.z, 1.5); }
      else { const passou = b.am.virou >= b.am.precisa; if (passou) agua(b.m.position.x, b.m.position.z, 1.1); if (b.pri) { if (N.ameaca === b.am) N.ameaca = null; if (N.ativa && !passou) toma(); } }
      return false;
    });
    N.efeitos = N.efeitos.filter(f => { f.t += dt; const k = f.t / f.dur; if (k >= 1) { f.sp.removeFromParent(); f.sp.material.dispose(); return false; } f.sp.scale.setScalar(f.s0 * (1 + k * f.cresce)); f.sp.position.y += f.sobe * dt; f.sp.material.opacity = (1 - k) * f.op; return true; });
    if (!N.ativa) return; N.mira = mirado(); pintaHud();
    if (!N.pausa && !vivos().length && !N.troca) { N.troca = true; if (N.casco < CASCO && !ultima()) { N.casco++; } E.later(!ultima() ? 2.4 : 2.8, () => { N.troca = false; if (!N.ativa) return; if (!ultima()) leva(N.leva + 1); else vence(); }); }
  };
  N.LEVAS = LEVAS; N.vivos = vivos; return N;
}
