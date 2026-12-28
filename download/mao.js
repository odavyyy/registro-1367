// v1.0 · O que você leva na mão: o BONÉ DO ROSENGO (na sua mão, na sua cabeça ou na dele, nunca em dois lugares) e o ESPETINHO (segurar pra comer).
//   E.boneComVoce()      → true enquanto o boné está com você (emprestado, ou se você ainda não devolveu)
//   E.boneNaCabeca()     → true se está vestido. Em Matagalé e na Árvore, vestir é trocar de dimensão; no resto do jogo é só vestir
//   E.rosengo()          → nome do desenho do Rosengo: com boné ('rosengo') ou sem ('rosengoSem')
//   E.usarSegurando(on)  → segurar pra usar o item da mão (mouse, F, botão COMER no celular, X/□ no controle)
// O estado mora em S.flags.centro (mata, boneRos, boneCabeca) e vai junto no save da campanha.
import * as THREE from 'three';
import { criaEspeto } from './espeto3d.js';
// o que está na mão fica a um palmo da lanterna: a cor vai até a cor de verdade do objeto e para (antes o boné virava um clarão amarelo)
function naMao(o) {
  const m = new THREE.MeshLambertMaterial(o); m.customProgramCacheKey = () => 'na-mao';
  m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight = min(outgoingLight, diffuseColor.rgb * 1.05);\n#include <opaque_fragment>'); };
  return m;
}
export function instalarMao(E, api) {   // api: { temComida(), comer(), elemento (o canvas da mão) }
  const { $ } = E, S = E.state;
  const Q = () => S.flags.centro || {};
  E.boneComVoce = () => { const q = Q(); return !S.clubex && q.mata >= 2 && (q.mata < 6 || q.boneRos === 'ficou' || q.boneRos === 'pendente'); };
  // v1.7.0: boneRos 'pendente' = já encontrou o Rosengo e ainda não devolveu · 'ficou' = começou a luta final sem devolver (só aí a decisão vale)
  E.bonePendente = () => E.boneComVoce() && Q().mata >= 5 && !(Q().st >= 3) && !Q().boneFim;
  E.boneNaCabeca = () => E.boneComVoce() && !!Q().boneCabeca;
  E.rosengo = () => E.boneComVoce() ? 'rosengoSem' : 'rosengo';

  /* ---------------- o modelo 3D: copa de gomos, aba curva, botão e o símbolo do Douradex ---------------- */
  function modelo() {
    const g = new THREE.Group(), m = (c, e = .34) => naMao({ color: c, emissive: c, emissiveIntensity: e, flatShading: true });
    const LJ = m(0xe4a53b), ES = m(0xd5922e), MR = m(0xc18b35), OU = m(0xffd24a, .5);
    const copa = new THREE.Group(); g.add(copa);
    for (let k = 0; k < 6; k++) copa.add(new THREE.Mesh(new THREE.SphereGeometry(1, 3, 6, k * Math.PI / 3, Math.PI / 3, 0, Math.PI / 2), k % 2 ? LJ : ES));
    copa.scale.set(1, .86, 1.08);
    const faixa = new THREE.Mesh(new THREE.CylinderGeometry(1.015, 1.03, .16, 18, 1, true), MR); faixa.scale.z = 1.08; faixa.position.y = .06; g.add(faixa);
    const bot = new THREE.Mesh(new THREE.SphereGeometry(.1, 8, 6), MR); bot.position.y = .88; g.add(bot);
    // a aba: um leque curvado (pontas pra baixo), com espessura
    const pos = [], idx = [], N = 12, M = 4;
    for (const y0 of [0, -.07]) for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - .5) * 2.1, r = 1 + j / M * .95 * Math.cos(a * .75), x = Math.sin(a) * r * (1 - j / M * .12); pos.push(x, y0 + .02 - x * x * .16 - j / M * .12, Math.cos(a) * r * 1.06); }
    const f = (N + 1) * (M + 1);
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, b, a + 1, b, b + 1, a + 1, f + a, f + a + 1, f + b, f + b, f + a + 1, f + b + 1); }
    const ult = M * (N + 1); for (let i = 0; i < N; i++) idx.push(ult + i, f + ult + i, ult + i + 1, f + ult + i, f + ult + i + 1, ult + i + 1);
    const ab = new THREE.BufferGeometry(); ab.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ab.setIndex(idx); ab.computeVertexNormals(); const abaM = m(0xe4a53b); abaM.side = THREE.DoubleSide; g.add(new THREE.Mesh(ab, abaM));
    const sim = new THREE.Mesh(new THREE.CircleGeometry(.24, 12), OU); sim.position.set(0, .46, 1.02); sim.rotation.x = -.5; g.add(sim);   // o medalhão dourado, com o bico
    const bico = new THREE.Mesh(new THREE.ConeGeometry(.08, .2, 4), m(0xe8701c, .5)); bico.position.set(.1, .46, 1.06); bico.rotation.z = -Math.PI / 2; g.add(bico);
    return g;
  }
  const mao = new THREE.Group(); { const b = modelo(); b.scale.setScalar(.037); b.rotation.set(.35, -.55, .16); b.position.set(0, .035, 0); mao.add(b);
    const pele = naMao({ color: 0xe8b48c, emissive: 0xe8b48c, emissiveIntensity: .25, flatShading: true }), manga = naMao({ color: 0x3a4a6a, emissive: 0x3a4a6a, emissiveIntensity: .25, flatShading: true });
    const palma = new THREE.Mesh(new THREE.SphereGeometry(.034, 8, 6), pele); palma.scale.set(1.15, .7, 1); palma.position.set(-.012, .008, .012); mao.add(palma); mao.userData.pele = pele; mao.userData.manga = manga;
    for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.013, .013, .036), pele); d.position.set(-.034 + k * .016, .02, .05); d.rotation.x = -.9; mao.add(d); }
    const br = new THREE.Mesh(new THREE.CylinderGeometry(.028, .036, .2, 8), manga); br.position.set(-.045, -.075, .075); br.rotation.set(.7, 0, -.4); mao.add(br); }
  const solto = modelo(); solto.scale.setScalar(.15);   // 3ª pessoa
  mao.visible = solto.visible = false; E.scene.add(mao, solto);
  const v = new THREE.Vector3();
  let fase = null, ultimo = null, entra = 1;
  E.bonePoe = on => {   // veste/tira (fora das fases com dimensão)
    const q = Q(); q.boneCabeca = on ? 1 : 0; E.salvaFlags && E.salvaFlags(); E.tone(on ? 520 : 390, .12, .05, 'triangle'); E.noiseHit(.08, .05, 1800);
    E.say(on ? '(O boné do Rosengo na minha cabeça. Cheira a espeto.)' : '(O boné voltou pra minha mão.)', 2.6);
  };
  function chegou(L) {   // fase nova: confere o estado salvo
    fase = L; const q = Q(); if (!E.boneComVoce()) { if (q.boneCabeca) q.boneCabeca = 0; }
    if (L.bone) { if (q.boneCabeca) { if (L.bone.podeVestido()) L.bone.poe(true); else q.boneCabeca = 0; } return; }
    if (!L.onCap && !S.clubex) { L.onCap = () => { if (!E.boneComVoce() || S.dlg || S.noteOpen || S.choosing || S.cine || S.dead || S.painting) return; E.bonePoe(!Q().boneCabeca); }; L.temBone = E.boneComVoce; }
  }
  function tickBone(dt, third) {
    const L = E.L; if (!L || !S.started || S.ended) { mao.visible = solto.visible = false; return; }
    if (L !== fase) chegou(L);
    if (L.bone) { const d = L.bone.dim ? 1 : 0; if (!!Q().boneCabeca !== !!d && E.boneComVoce()) { Q().boneCabeca = d; E.salvaFlags && E.salvaFlags(); } }
    const tem = E.boneComVoce(), cab = E.boneNaCabeca(), est = !tem ? 0 : cab ? 2 : 1;
    if (est !== ultimo) { ultimo = est; entra = 0; E.pintaSkin && E.pintaSkin(); }
    entra = Math.min(1, entra + dt * 3.2);
    const oculto = L.semBone || S.cine || S.exerc || S.dead || S.painting || !!(E.idleAvatar);
    mao.visible = est === 1 && !third && !oculto; const voce = E.META.skin === 'voce';
    solto.visible = !oculto && third && (est === 1 || (est === 2 && !voce));
    if (mao.visible) {   // preso à câmera, no canto esquerdo (a direita é do espeto), com o balanço do passo
      const cam = E.camera, b = E.player.bob || 0, k = 1 - Math.pow(1 - entra, 3);
      v.set(-.165 + Math.sin(b * .5) * .004, -.115 - (1 - k) * .16 + Math.abs(Math.sin(b * .5)) * .006 + Math.sin(L.t * 1.6) * .0015, -.27).applyQuaternion(cam.quaternion); mao.position.copy(cam.position).add(v); mao.quaternion.copy(cam.quaternion);
      const c = E.avatar && E.avatar.corpo ? E.avatar.corpo() : null; if (c && c.pele && mao.userData.p !== c.pele + E.avatar.manga()) { const m = E.avatar.manga(); mao.userData.p = c.pele + m; mao.userData.pele.color.set(c.pele); mao.userData.pele.emissive.set(c.pele); mao.userData.manga.color.set(m); mao.userData.manga.emissive.set(m); }
    }
    if (solto.visible) {
      const p = E.player.pos, y = E.player.yaw, ch = L.vert ? L.vert.y : E.ground(p.x, p.z), lx = -Math.cos(y), lz = Math.sin(y);
      if (est === 2) solto.position.set(p.x, ch + 1.5, p.z); else solto.position.set(p.x + lx * .3, ch + .78, p.z + lz * .3);
      solto.rotation.set(est === 2 ? 0 : .5, y + Math.PI, 0);
    }
  }

  /* ---------------- o espeto em 3D (v1.18.0): na mão direita em 1ª pessoa, do lado do boneco em 3ª. Comer tira os pedaços um a um ---------------- */
  const braco = new THREE.Group(), fora = new THREE.Group(), modelos = {}; braco.visible = fora.visible = false; E.scene.add(braco, fora);
  const peleD = naMao({ color: 0xe8b48c, emissive: 0xe8b48c, emissiveIntensity: .25, flatShading: true }), mangaD = naMao({ color: 0x3a4a6a, emissive: 0x3a4a6a, emissiveIntensity: .25, flatShading: true }), carneM = naMao({ color: 0xffffff, vertexColors: true, emissive: 0x2a1c12, flatShading: true });
  carneM.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .32;'); }; carneM.customProgramCacheKey = () => 'espeto';   // brilha um pouco na própria cor: de noite ainda dá para ver a carne
  { const q = new THREE.Mesh(new THREE.SphereGeometry(.036, 8, 6), peleD); q.scale.set(1.1, .85, 1); braco.add(q); for (let k = 0; k < 4; k++) { const d = new THREE.Mesh(new THREE.BoxGeometry(.04, .014, .014), peleD); d.position.set(-.012, -.024 + k * .0155, -.03); d.rotation.y = .3; braco.add(d); } const dd = new THREE.Mesh(new THREE.BoxGeometry(.014, .036, .014), peleD); dd.position.set(-.032, .02, -.012); dd.rotation.z = .4; braco.add(dd); const br = new THREE.Mesh(new THREE.CylinderGeometry(.03, .04, .24, 8), mangaD); br.position.set(.045, -.085, .085); br.rotation.set(.8, 0, .42); braco.add(br); }
  const pega = tipo => modelos[tipo] || (modelos[tipo] = [criaEspeto(E, tipo, carneM), criaEspeto(E, tipo, carneM)]); let naMaoT = null, volta = 9, mordeu = 0;
  E.espetoSolta = () => { volta = 0; };   // acabou de comer: o próximo sobe do zero
  function tickEspeto(dt, third) {
    const L = E.L, tipo = E.segurando, cab = !!(L && S.started && !S.ended && /^espet/.test(tipo || '') && !S.cine && !S.exerc && !S.dead && !S.painting && !E.idleAvatar && !L.semEspeto); if (tipo !== naMaoT) { naMaoT = tipo; volta = 0; for (const k in modelos) modelos[k].forEach(m => m.g.removeFromParent()); if (/^espet/.test(tipo || '')) { const [a, b] = pega(tipo); braco.add(a.g); fora.add(b.g); const g = tipo === 'espetao'; a.g.scale.setScalar(g ? .2 : .34); a.g.position.set(-.006, g ? 0 : -.004, -.012); b.g.scale.setScalar(g ? .72 : .95); } }
    braco.visible = cab && !third; fora.visible = cab && third; if (!cab) return; volta += dt; const [m1, m2] = pega(tipo), p = Math.min(1, prog / TEMPO), n = fontes.size ? Math.floor(p * (tipo === 'espetao' ? 4 : m1.n) + .001) : 0; if (n !== mordeu || volta < .1) { mordeu = n; m1.mordidas(n); m2.mordidas(n); }
    const ent = 1 - Math.pow(1 - Math.min(1, volta / .35), 3), k = fontes.size ? Math.min(1, prog * 5) : 0, bo = E.player.bob || 0;
    if (!third) { const cam = E.camera, m = Math.sin(prog * 22) * .008 * k, g = tipo === 'espetao'; v.set(.175 - k * .125 + Math.sin(bo * .5) * .005, -.15 - (1 - ent) * .22 + k * (g ? -.03 : .012) + m + Math.abs(Math.sin(bo * .5)) * .007 + Math.sin(L.t * 1.5) * .0015, -.3 + k * .05).applyQuaternion(cam.quaternion); braco.position.copy(cam.position).add(v); braco.quaternion.copy(cam.quaternion); qt.setFromEuler(eu.set(-.35 + k * .75, .15, -.12 + k * .5)); braco.quaternion.multiply(qt);
      const c = E.avatar && E.avatar.corpo ? E.avatar.corpo() : null; if (c && c.pele) { const w = c.pele + E.avatar.manga(); if (braco.userData.p !== w) { braco.userData.p = w; peleD.color.set(c.pele); peleD.emissive.set(c.pele); mangaD.color.set(E.avatar.manga()); mangaD.emissive.set(E.avatar.manga()); } } }
    else { const P = E.player.pos, y = E.player.yaw, ch = L.vert ? L.vert.y : E.ground(P.x, P.z); fora.position.set(P.x + Math.cos(y) * (.3 - k * .16) - Math.sin(y) * (.1 + k * .14), ch + .57 + k * .46 + Math.abs(Math.sin(bo * .5)) * .03, P.z - Math.sin(y) * (.3 - k * .16) - Math.cos(y) * (.1 + k * .14)); fora.rotation.set(0, y, 0); qt.setFromEuler(eu.set(-.5 + k * .3, 0, k * .9)); fora.quaternion.multiply(qt); }
  }
  const qt = new THREE.Quaternion(), eu = new THREE.Euler();
  E.espetoDebug = () => ({ mao: braco.visible, fora: fora.visible, tipo: naMaoT, mordidas: mordeu });

  /* ---------------- segurar pra comer ---------------- */
  const TEMPO = 1.4, fontes = new Set(); let prog = 0, nhac = 0, som = 0;
  const anel = document.createElement('div'); anel.id = 'comeAnel'; anel.style.cssText = 'position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:50%;pointer-events:none;z-index:4;opacity:0;transition:opacity .12s;-webkit-mask:radial-gradient(circle,transparent 19px,#000 20px);mask:radial-gradient(circle,transparent 19px,#000 20px)';
  $('wrap').appendChild(anel);
  const pode = () => S.started && !S.paused && !S.ended && !S.dlg && !S.noteOpen && !S.choosing && !S.cine && !S.dead && !S.painting && !(E.invAberto && E.invAberto()) && api.temComida();
  const solta = () => { fontes.clear(); prog = nhac = 0; anel.style.opacity = 0; api.elemento.style.marginBottom = ''; };
  E.comendo = () => fontes.size ? prog : 0;
  E.usarSegurando = (on, fonte = 'pad') => { if (on) { if (pode() && !som) fontes.add(fonte); } else { fontes.delete(fonte); if (!fontes.size) solta(); som = 0; } return fontes.has(fonte); };
  $('wrap').addEventListener('mousedown', e => { if (e.button === 0) E.usarSegurando(true, 'mouse'); }); addEventListener('mouseup', e => { if (e.button === 0) E.usarSegurando(false, 'mouse'); });
  addEventListener('keydown', e => { if (e.code === 'KeyF' && !e.repeat && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '')) E.usarSegurando(true, 'tecla'); }); addEventListener('keyup', e => { if (e.code === 'KeyF') E.usarSegurando(false, 'tecla'); });
  addEventListener('blur', solta); document.addEventListener('visibilitychange', () => document.hidden && solta());
  let bCome = null;
  if (E.isTouch && $('touch')) {
    bCome = document.createElement('button'); bCome.id = 'bComer'; { const c = document.createElement('canvas'); c.width = c.height = 16; c.style.cssText = 'width:70%;height:70%;image-rendering:pixelated;pointer-events:none;margin:auto;display:block'; const g = c.getContext('2d'), p = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; for (let i = 0; i < 14; i++) p('#d8b080', 1 + i, 14 - i, 1, 1); for (const [k, x, y] of [['#7a3a1a', 4, 8], ['#b8622e', 7, 5], ['#7a3a1a', 10, 2]]) { p(k, x, y, 4, 4); p('#e8a060', x, y, 2, 1); } bCome.appendChild(c); } bCome.setAttribute('aria-label', 'Segure para comer'); bCome.style.display = 'none'; $('touch').appendChild(bCome);
    const css = document.createElement('style'); css.textContent = '#bComer{right:196px;bottom:58px;width:72px!important;height:72px!important;font-size:32px!important;border-color:#ffb070!important;margin-right:env(safe-area-inset-right);margin-bottom:env(safe-area-inset-bottom);touch-action:none}#bComer.on{background:rgba(255,176,112,.5)}'; document.head.appendChild(css);
    bCome.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); if (E.usarSegurando(true, 'toque')) bCome.classList.add('on'); }, { passive: false });
    for (const ev of ['touchend', 'touchcancel']) bCome.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); bCome.classList.remove('on'); E.usarSegurando(false, 'toque'); }, { passive: false });
    bCome.addEventListener('contextmenu', e => e.preventDefault());
  }
  function tickComer(dt) {
    if (bCome) { const d = api.temComida() && !S.cine ? '' : 'none'; if (bCome.style.display !== d) bCome.style.display = d; }
    if (!fontes.size) return; if (!pode()) return solta();
    prog += dt; const k = Math.min(1, prog / TEMPO);
    anel.style.opacity = 1; anel.style.background = `conic-gradient(#ffd94a ${k * 360}deg,rgba(255,255,255,.2) 0)`;
    api.elemento.style.marginBottom = (Math.sin(prog * 22) * 2.2 - 4) + '%';   // a mão leva o espeto até a boca
    if (prog > nhac * .28) { nhac++; E.noiseHit(.06, .05, 900 + Math.random() * 600); }
    if (k >= 1) { solta(); som = 1; api.comer(); }   // som = precisa soltar antes de comer outro
  }
  E.maoTick2 = (dt, third) => { tickBone(dt, third); tickComer(dt); tickEspeto(dt, third); };
  E.boneDebug = () => ({ mao: mao.visible, solto: solto.visible, estado: ultimo, cabeca: E.boneNaCabeca() });
}
