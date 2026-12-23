// O BLASTER DE GOIABA (v1.7.1): o especial por cartas das duas batalhas em 3D, a do Piado Supremo (ruinas.js) e a da Conexão Perdida (conexao.js).
// Segue as lutas 2D (boss.js): acertar enche as cartas; 1 carta = um disparo; 5 cartas = o SUPER, com você invencível enquanto dura. O especial não devolve carta.
// No lugar do parry, aqui a carta aparece no chão da arena e vale uma inteira.
// Botões: direito do mouse ou X · Y no controle (o mesmo das lutas 2D) · #bEsp no celular.
//   const bl = criaBlaster(E, L, R, { pai, hud, corrupto, mat, vB, vC, vH, da(), acerta(d), estoura })
//   bl.zera() no começo da luta · bl.ganha(dano) a cada tiro seu que acerta · bl.tick(dt) todo quadro · bl.para() nas cenas · bl.sai() no L.exit
import { vox } from './piado.js';
export const EQB = { carta: .012, dano: 7, passo: .1, dur: [.35, 1.55], raio: [.34, .72], espera: .7, noChao: [8, 15], fica: 12, max: 5 };   // passo: de quanto em quanto tempo o raio machuca (dano por passo)

export function criaBlaster(E, L, R, o) {
  const { THREE } = E, S = E.state, P = E.player.pos, U = Math.random, tr = t => window.I18N ? I18N.T(t) : t, V3 = () => new THREE.Vector3(), C = !!o.corrupto, $ = id => document.getElementById(id);
  const bl = { cartas: 0, on: false, sup: false, t: 0, esp: 0, usos: 0, supers: 0, dano: 0, EQB }; let chao = EQB.noChao[0], tq = 0, avisou = false;
  const cor = C ? { cheia: '#7dffb0', meia: '#2f7a55', borda: '#b8ffd8', n: 0x7dffb0 } : { cheia: '#ff8fb1', meia: '#8a5a6a', borda: '#ffd0d8', n: 0xff8fb1 };

  /* ---------- o raio ---------- */
  const forma = (r, n) => { const g = new THREE.LatheGeometry([[.05, 0], [.3, .1], [.8, .28], [1, .42], [1, 1]].map(([x, y]) => new THREE.Vector2(x * r, y)), n); g.rotateX(Math.PI / 2); return g; };   // fino na boca, largo no alvo: não tapa a tela
  const tex = E.canvasTex(32, 64, C ? g => { g.fillStyle = '#0c3a24'; g.fillRect(0, 0, 32, 64); g.font = 'bold 8px monospace'; for (let y = 0; y < 8; y++) { g.fillStyle = y % 4 === 3 ? '#c8a0ff' : '#d8ffe8'; g.fillText(['{goi', 'aba;', '0x55', 'NaN}', 'fiu(', ');//', '1367', '=!=='][y], (y * 5) % 9, 7 + y * 8); } }
    : g => { g.fillStyle = '#f0688c'; g.fillRect(0, 0, 32, 64); for (let i = 0; i < 40; i++) { g.fillStyle = ['#ffb0c4', '#ff8fb1', '#ffe0a0', '#d84a70'][i % 4]; g.fillRect((i * 13) % 32, (i * 23) % 64, 2 + i % 3, 3 + i % 6); } }, [1, 5]);
  const mt = (c, op, map) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), map: map || null, transparent: true, opacity: op, depthWrite: false, fog: false, side: THREE.DoubleSide });
  const raio = new THREE.Group(), casca = new THREE.Mesh(forma(1, C ? 4 : 10), mt([1.25, 1.25, 1.25], .62, tex)), miolo = new THREE.Mesh(forma(.42, C ? 4 : 8), mt(C ? [1.3, 1.7, 1.45] : [1.7, 1.45, 1.4], .85)); raio.add(casca, miolo); raio.visible = false; raio.renderOrder = 7; o.pai.add(raio);
  // o que gira em volta do raio: goiabas, ou goiabas com a textura trocada
  const gT = E.canvasTex(16, 16, g => { const q = (c, ...a) => { g.fillStyle = c; for (let i = 0; i < a.length; i += 4) g.fillRect(a[i], a[i + 1], a[i + 2], a[i + 3]); }; if (C) { q('#1a5a3a', 4, 3, 8, 10, 3, 5, 10, 6); q('#7dffb0', 5, 5, 6, 3, 8, 8, 5, 3); q('#c41ab0', 4, 8, 3, 3); q('#000', 7, 8, 3, 3); q('#fff', 6, 6, 2, 1); } else { q('#9ac850', 4, 3, 8, 10, 3, 5, 10, 6); q('#e8708a', 5, 5, 6, 6); q('#ffd0d8', 6, 6, 2, 2); } });
  const gira = Array.from({ length: 9 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: gT, transparent: true, alphaTest: .3, fog: false })); s.visible = false; o.pai.add(s); return s; });

  /* ---------- a arma: aparece do lado esquerdo enquanto dispara ---------- */
  const u = .019, m = o.mat || E.lam({ vertexColors: true, emissive: 0x2a1410 }), arma = new THREE.Group(), mescla = (l, a, b, c) => l[(a * 7 + b * 5 + c * 3) % l.length];
  { const add = (g, x, y, z) => { const k = new THREE.Mesh(g, m); k.position.set(x, y, z); arma.add(k); }, casc = C ? [0x1a5a3a, 0x2a8a5a, 0x4ad88a] : [0x7aa83a, 0x9ac850, 0xb4dc6a], polpa = C ? [0x8a2a9a, 0x7dffb0, 0x101014] : [0xe8708a, 0xff9ab0, 0xc8506a], aco = C ? [0x14181a, 0x2a3a34, 0x4a6a5a] : [0x3a3f4a, 0x515866, 0x6d7686];
    add(vox(THREE, 11, 11, 13, u, (x, y, z, a, b, c) => { const d = Math.hypot(x, y, z * .82); return d > 5.3 ? 0 : c < 4 ? mescla(polpa, a, b, c) : mescla(casc, a, b, c); }), 0, 0, .02);
    add(vox(THREE, 9, 9, 12, u, (x, y, z, a, b, c) => { const d = Math.hypot(x, y); return d > (c < 3 ? 4.4 : 3.4) || d < 2.1 ? 0 : c < 3 ? mescla(polpa, a, b, c) : mescla(aco, a, b, c); }), 0, 0, -.2); add(vox(THREE, 3, 7, 4, u, (x, y, z, a, b, c) => mescla(aco, a, b, c)), 0, -.15, .06); }
  arma.scale.setScalar(.54); arma.visible = false; E.add(arma);

  /* ---------- a carta no chão ---------- */
  const carta = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.canvasTex(16, 20, g => { g.fillStyle = '#241726'; g.fillRect(1, 0, 14, 20); g.fillStyle = C ? '#0c3a24' : '#fff2e8'; g.fillRect(2, 1, 12, 18); g.fillStyle = cor.cheia; g.fillRect(3, 2, 10, 16); g.fillStyle = C ? '#0c3a24' : '#fff2e8'; g.fillRect(5, 6, 6, 8); g.fillStyle = C ? '#d8ffe8' : '#e8506a'; g.fillRect(6, 7, 4, 6); }), transparent: true, alphaTest: .3, fog: false })); carta.scale.set(.88, 1.1, 1); carta.visible = false; o.pai.add(carta);
  const pe = new THREE.Mesh(new THREE.RingGeometry(.55, .75, 4), new THREE.MeshBasicMaterial({ color: C ? 0x4aff9a : 0x9fe3aa, transparent: true, opacity: .7, depthWrite: false, fog: false })); pe.rotation.x = -Math.PI / 2; pe.visible = false; o.pai.add(pe); bl.carta = carta;

  /* ---------- tela ---------- */
  const el = document.createElement('div'); el.className = 'blCartas'; el.innerHTML = `<style>
    .blCartas{position:absolute;left:max(2.4%,env(safe-area-inset-left));bottom:calc(5% + clamp(26px,6.4vmin,52px));display:flex;gap:3px;align-items:center;font-size:clamp(13px,3vmin,22px);letter-spacing:.06em;color:${cor.borda}} body.touch .blCartas{bottom:auto;top:calc(27% + clamp(26px,6.4vmin,52px))}
    .blCartas i{display:block;width:clamp(11px,2.5vmin,19px);height:clamp(15px,3.5vmin,27px);background:#4a3646;border:2px solid #241726;box-sizing:border-box;position:relative;overflow:hidden} .blCartas i b{position:absolute;left:0;right:0;bottom:0;height:0;background:${cor.meia}} .blCartas i.ok b{background:${cor.cheia}} .blCartas i.ok{border-color:${cor.borda}} .blCartas span{margin-left:.35em}
    #bEsp{right:34px;bottom:204px;width:72px!important;height:72px!important;border-color:${cor.cheia}!important;color:${cor.cheia}!important;font-size:19px!important;margin-right:env(safe-area-inset-right);margin-bottom:env(safe-area-inset-bottom);touch-action:none} #bEsp.vazio{opacity:.45}</style>${'<i><b></b></i>'.repeat(EQB.max)}<span></span>`; o.hud.appendChild(el);
  const is = [...el.querySelectorAll('i')], rot = el.querySelector('span'); let bE = null; if (E.isTouch) { bE = document.createElement('button'); bE.id = 'bEsp'; bE.className = 'vazio'; bE.textContent = 'ESPEC.'; bE.setAttribute('aria-label', 'Blaster de Goiaba'); bE.style.display = 'none'; $('touch').appendChild(bE); bE.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); bE.classList.add('on'); usa(); }, { passive: false }); for (const ev of ['touchend', 'touchcancel']) bE.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); bE.classList.remove('on'); }, { passive: false }); }
  let vis = ''; const pinta = () => {
    const pad = E.entrada === 'pad', k = bl.cartas.toFixed(2) + pad + E.entrada + R.luta; if (k === vis) return; vis = k; is.forEach((e, i) => { const f = Math.max(0, Math.min(1, bl.cartas - i)); e.firstChild.style.height = f * 100 + '%'; e.classList.toggle('ok', f >= 1); });
    const n = Math.floor(bl.cartas + 1e-6); rot.textContent = n < 1 ? '' : (n >= EQB.max ? tr('SUPER') + ' ' : '') + (pad ? '[' + E.padRotulo('Y') + ']' : E.isTouch ? '' : tr('[clique direito]')); if (bE) { bE.style.display = R.luta ? '' : 'none'; bE.classList.toggle('vazio', n < 1); bE.textContent = n >= EQB.max ? 'SUPER' : 'ESPEC.'; }
  };

  /* ---------- as regras ---------- */
  const poeCartas = n => { const a = Math.floor(bl.cartas + 1e-6); bl.cartas = Math.min(EQB.max, n); const b = Math.floor(bl.cartas + 1e-6); if (b > a) { E.tone(C ? 700 : 880, .09, .035, 'square', null, 0, 0, C ? 1500 : 1320); if (!avisou) { avisou = true; E.toast('Carta cheia: Blaster de Goiaba<small>' + (E.entrada === 'pad' ? E.padRotulo('Y') + ' solta' : E.isTouch ? 'o botão ESPEC. solta' : 'o clique direito solta') + ' · junte cinco para o Super Blaster</small>'); } } };
  bl.ganha = d => { if (!bl.on) poeCartas(bl.cartas + d * EQB.carta); }; bl.poe = n => { bl.cartas = 0; poeCartas(n); };
  bl.para = () => { bl.on = false; raio.visible = arma.visible = false; gira.forEach(s => { s.visible = false; }); };
  bl.zera = () => { bl.para(); bl.cartas = 0; bl.esp = 0; chao = EQB.noChao[0]; carta.visible = pe.visible = false; };
  const usa = bl.usa = () => {
    if (!R.luta || S.cine || S.dead || S.dlg || S.paused || bl.on || bl.esp > 0) return false;
    if (bl.cartas < 1 - 1e-6 || !o.da()) { bl.esp = .3; E.tone(120, .1, .04, 'square'); if (bl.cartas < 1 - 1e-6) E.say(tr('sem carta de especial'), .8, 'som'); return false; }   // com ele sumido, a carta não é gasta
    bl.sup = bl.cartas >= EQB.max - 1e-6; bl.cartas = bl.sup ? 0 : bl.cartas - 1; bl.on = true; bl.t = 0; tq = 0; bl.usos++; if (bl.sup) { bl.supers++; R.inv = Math.max(R.inv, EQB.dur[1] + .3); }
    E.say(tr(bl.sup ? 'SUPER BLASTER DE GOIABA!' : 'BLASTER DE GOIABA!'), bl.sup ? 1.6 : .9, 'som'); E.vibra && E.vibra(bl.sup ? .8 : .45, bl.sup ? 500 : 160);
    if (bl.sup) { E.tone(110, 1.5, .1, C ? 'square' : 'sawtooth', null, 0, 0, C ? 660 : 440); E.noiseHit(1.5, .22, C ? 2600 : 900, null, 'bandpass'); } else { E.tone(260, .35, .08, 'square', null, 0, 0, C ? 1400 : 620); E.noiseHit(.35, .2, C ? 3200 : 1200, null, 'bandpass'); } if (C) for (let i = 0; i < (bl.sup ? 6 : 2); i++) E.later(.08 + i * .2, () => E.tone([523, 392, 784, 330][i % 4], .06, .05, 'square'));
    return true;
  };
  const vD = V3(), vO = V3(), vT = V3(), vF = V3(), vX = V3(), vY = V3(), Z = new THREE.Vector3(0, 0, 1), longe = (p, r) => { vT.copy(p).sub(vO); const t = vT.dot(vD); return t > 0 && vT.addScaledVector(vD, -t).length() < r ? t : 0; };
  function dispara(dt) {
    bl.t += dt; const T = EQB.dur[bl.sup ? 1 : 0], t3 = E.third && E.third(), cam = E.camera; if (bl.t >= T) { bl.para(); bl.esp = EQB.espera; return; }
    if (t3) { E.dirOlhar(vD); vO.set(P.x, 1.35, P.z); } else { cam.getWorldDirection(vD); vO.copy(cam.position); }
    vT.copy(o.vB).sub(vO).normalize(); if (vT.dot(vD) > (E.isTouch || E.entrada === 'pad' ? .965 : .994)) vD.copy(vT);   // a mesma ajudinha da mira dos tiros, um pouco maior
    const pode = o.da(), d = pode ? longe(o.vB, 1.5) || longe(o.vC, 2.5) || longe(o.vH, 1.5) : 0, comp = d || 34; vF.copy(vO).addScaledVector(vD, comp);
    if (t3) { vX.set(-vD.z, 0, vD.x).normalize(); vO.addScaledVector(vX, .3).setY(1.05); } else { arma.visible = true; vX.set(-.2, -.17, -.5).applyQuaternion(cam.quaternion); arma.position.copy(cam.position).add(vX); arma.quaternion.copy(cam.quaternion); arma.rotateX(.05 + Math.sin(bl.t * 70) * .012 * E.calma()); arma.rotateY(-.1); arma.updateMatrixWorld(); vO.set(0, 0, -.34).applyMatrix4(arma.matrixWorld); }
    vT.copy(vF).sub(vO); const l = vT.length(); vT.normalize(); const abre = Math.min(1, bl.t / .07) * Math.min(1, (T - bl.t) / .12), r = EQB.raio[bl.sup ? 1 : 0] * abre * (1 + Math.sin(bl.t * 38) * .06); raio.visible = true; raio.position.copy(vO); raio.quaternion.setFromUnitVectors(Z, vT); raio.scale.set(r, r, l); casca.rotation.z = C ? Math.floor(bl.t * 12) * .8 : bl.t * 9; tex.offset.y = C ? -Math.floor(bl.t * 20) / 8 : -bl.t * 4;
    vX.set(vT.z, 0, -vT.x).normalize(); vY.crossVectors(vT, vX); const n = bl.sup ? 9 : 4; gira.forEach((s, i) => { s.visible = i < n; if (i >= n) return; const k = (i / n + bl.t * 1.5) % 1, a = i * 2.4 + bl.t * 13, q = r * (.35 + k) * 1.15; s.position.copy(vO).addScaledVector(vT, l * (.12 + k * .86)).addScaledVector(vX, Math.cos(a) * q).addScaledVector(vY, Math.sin(a) * q); if (C && (Math.floor(bl.t * 15) + i) % 5 === 0) s.position.addScaledVector(vX, .5); s.scale.setScalar((bl.sup ? .55 : .36) * (.4 + k)); });
    if (bl.sup) R.shake = Math.max(R.shake || 0, .1); tq += dt; while (tq >= EQB.passo && bl.on) { tq -= EQB.passo; if (d) { bl.dano += EQB.dano; R.mk = .12; o.estoura(vF, 2, cor.n, 7); o.acerta(EQB.dano); } }
  }
  function noChao(dt) {
    if (carta.visible) { bl.fica -= dt; carta.position.y = .95 + Math.sin(L.t * 3.4) * .14; pe.rotation.z = L.t; if (Math.hypot(carta.position.x - P.x, carta.position.z - P.z) < 1.35) { carta.visible = pe.visible = false; chao = EQB.noChao[1]; E.sfx.chime(); o.estoura(carta.position, 6, cor.n, 4); poeCartas(bl.cartas + 1); } else if (bl.fica <= 0) { carta.visible = pe.visible = false; chao = EQB.noChao[1] * .6; } return; }
    if (bl.cartas >= EQB.max) return; chao -= dt; if (chao > 0) return; for (let i = 0; i < 12; i++) { const a = U() * 6.283, d = 5 + U() * 9, x = Math.sin(a) * d, z = Math.cos(a) * d; if (E.blocked(x, z) || Math.hypot(x - P.x, z - P.z) < 4) continue; carta.position.set(x, 1, z); pe.position.set(x, .14, z); carta.visible = pe.visible = true; bl.fica = EQB.fica; E.tone(1180, .16, .03, 'triangle'); E.tone(1570, .22, .03, 'triangle', null, .09); return; } chao = 1;
  }
  bl.tick = dt => { pinta(); if (!R.luta || S.cine || S.dead) { if (bl.on) bl.para(); return; } bl.esp -= dt; if (bl.on) dispara(dt); if (R.luta) noChao(dt); };

  /* ---------- entrada ---------- */
  const md = e => { if (e.button === 2 && R.luta) usa(); }, cm = e => { if (R.luta) e.preventDefault(); }, kd = e => { if (e.code === 'KeyX' && !e.repeat) usa(); }; $('wrap').addEventListener('mousedown', md); addEventListener('contextmenu', cm); addEventListener('keydown', kd);
  L.especial = () => { if (!R.luta || S.cine) return false; usa(); return true; };   // o Y do controle (gamepad.js); fora da luta ele continua abrindo a mochila
  bl.sai = () => { bl.para(); $('wrap').removeEventListener('mousedown', md); removeEventListener('contextmenu', cm); removeEventListener('keydown', kd); bE && bE.remove(); };
  return bl;
}
