// O PESADELO (v1.7.0). Vale na dificuldade PESADELO e na ALMA DE FERRO (que é sempre Pesadelo). Nada daqui roda nas outras dificuldades nem no Clubex.
//   E.pesadelo()        → true se a campanha (ou o capítulo) atual está no Pesadelo
//   E.pesadeloFase(L)   → veste a fase de noite: apaga postes, põe cartazes, riscos, velas, a lua que olha (chamado por load())
//   E.pesadeloTick(dt)  → quem observa, os sons, a lanterna que falha
//   E.dicaGasta()       → conta uma dica; false = acabaram as DICAS da fase
//   E.lanterna(on)      → liga e desliga ([L], direcional → no controle, botão no celular)
// O escuro é feito no pós-processamento (main.js, função noite()): a cena inteira perde a luz e só o feixe da lanterna devolve.
// Por isso serve para qualquer fase, até as claras, sem trocar um material. Lugar por lugar: a tabela LUGAR.
import * as THREE from 'three';
export const DICAS = 10;
// v1.9.0: a decoração ficou mais rala. RISCOS = frases na parede [sala, ao ar livre] · CHAO = marcas no chão [dentro, fora] · VELAS = rodas de vela por fase [dentro, fora] · NV = velas em cada roda
export const RISCOS = [1, 2], CHAO = [1, 3], VELAS = [1, 1], NV = 4, CARTAZES = 3;   // v1.14.0: menos ainda, e no máximo 3 cartazes por fase
// [quanto sobra de luz sem a lanterna, força da lanterna, ao ar livre?]. L.escuro = [resto, ganho] muda no meio da fase
const LUGAR = {   // a conta é em luz linear: .02 já é noite fechada, .2 é uma sala com abajur
  casa: [.2, 1.6], colinas: [.018, .62, 1], amarelas: [.05, .9], sonho: [.075, 1.1, 1], brinquedo: [.022, .72], upperflags: [.05, .95, 1], bicho: [.14, 1.5], navio: [.02, .85, 1], salabranca: [.026, .66],
  centro: [.24, 3.2, 1], floresta: [.11, 1.5, 1], vilarejo: [.13, 1.6, 1], masmorra: [.62, .9], matagale: [.2, 2, 1], arvore: [.42, 1.4], portoes: [.035, .7, 1], ilha: [.026, .8, 1], escola: [.075, 1.1], pizzaria: [.12, 1.2],
  fita: [.6, 1], arquivo: [.34, 1.4], ruinas: [.42, 1.3], conexao: [.62, .9], juizo: [.8, .7],
};
const SEM_VULTO = ['arvore', 'ruinas', 'conexao', 'juizo', 'fita', 'arquivo', 'portoes', 'clubex', 'masmorra'];   // já têm perigo ou silêncio próprios
const U = Math.random;

/* ================= O ESCURO E O FEIXE ================= */
export function criaEscuro(E, { camera, postMesh, postU }) {
  Object.assign(postU, { uPes: { value: 0 }, uResto: { value: 1 }, uGanho: { value: 1 }, uFeixe: { value: 1 }, uFeP: { value: new THREE.Vector3() }, uFeD: { value: new THREE.Vector3(0, 0, -1) }, uFeC: { value: new THREE.Vector2(.9, .972) }, uTan: { value: new THREE.Vector2(1, 1) }, uNF: { value: new THREE.Vector2(.1, 90) } });
  const F = E.feixe = { on: true, k: 1, falha: 0, yaw: 0, pitch: 0, resto: 1 }, p = new THREE.Vector3(), d = new THREE.Vector3(), inv = new THREE.Matrix4(); let ult = 0;
  const antes = postMesh.onBeforeRender;
  postMesh.onBeforeRender = (...a) => { mira(); antes && antes(...a); };
  function mira() {
    const L = E.L, S = E.state, on = !!(L && E.pesadelo && E.pesadelo()); postU.uPes.value = on ? 1 : 0; if (!on) return;
    const [resto, ganho] = L.escuro || LUGAR[L.id] || [.4, 1.2], cine = S.cine || !!E.idleAvatar || S.exerc, t = postU.time.value, dt = Math.min(.1, Math.max(0, t - ult)); ult = t; if (F.L !== L) { F.L = L; F.resto = resto; F.yaw = E.player.yaw; F.pitch = E.player.pitch; }
    // na cutscene a luz vem de quem filma, mais aberta: dá pra acompanhar a história
    F.resto += ((cine ? Math.max(resto, .16) : resto * (F.on ? 1 : .8)) - F.resto) * Math.min(1, dt * 5);
    postU.uResto.value = F.resto; postU.uGanho.value = cine ? ganho * .85 : ganho; postU.uFeixe.value = cine ? 1 : F.on ? F.k : 0; postU.uFeC.value.set(cine ? .62 : .9, cine ? .92 : .972);
    const h = Math.tan(camera.fov * Math.PI / 360) / camera.zoom; postU.uTan.value.set(h * camera.aspect, h); postU.uNF.value.set(camera.near, camera.far);
    camera.updateMatrixWorld(); inv.copy(camera.matrixWorld).invert();
    if (cine || !E.third || !E.third()) {   // na sua mão, um pouco para a direita: a sombra não fica colada na mira
      postU.uFeP.value.set(cine ? 0 : .16, cine ? 0 : -.18, 0); const P = E.player, dy = Math.atan2(Math.sin(P.yaw - F.yaw), Math.cos(P.yaw - F.yaw)), k = 1 - Math.exp(-dt * 11);
      F.yaw += dy * k; F.pitch += (P.pitch - F.pitch) * k; const b = P.bob || 0;   // o feixe chega um instante depois do olho e balança com o passo
      postU.uFeD.value.set(cine ? 0 : dy * (1 - k) * .8 + Math.sin(b * .5) * .012, cine ? 0 : (F.pitch - P.pitch) * .8 + Math.sin(b) * .009, -1).normalize();
    } else {   // em 3ª pessoa: sai do peito do boneco, para onde ele olha
      const q = E.player.pos, y = E.L.vert ? E.L.vert.y : E.ground(q.x, q.z); E.dirOlhar(d); p.set(q.x + d.x * .2, y + .95, q.z + d.z * .2).applyMatrix4(inv); postU.uFeP.value.copy(p); postU.uFeD.value.copy(d.transformDirection(inv));
    }
  }
}

/* ================= O QUE MORA NO ESCURO ================= */
export function instalarPesadelo(E, { state: S }) {
  const $ = E.$; E.pesadelo = () => !!(E.difId && E.difId() === 'pesadelo' && !S.clubex);

  /* ---------- as dicas: 10 por fase ---------- */
  const usadas = () => { const f = S.flags.dicas = S.flags.dicas || {}; return f; };
  E.dicasRestam = () => E.pesadelo() ? Math.max(0, DICAS - (usadas()[E.faseId()] || 0)) : Infinity;
  E.dicaGasta = () => {
    if (!E.pesadelo()) return true; const u = usadas(), n = u[E.faseId()] || 0;
    if (n >= DICAS) { E.say('(Eu chamei o passarinho. Quem respondeu não foi ele.)', 3.5); E.whistle(.09, { pitch: .62, pan: U() < .5 ? -.9 : .9 }); if (E.L) E.L.glitchT = .3; return false; }
    u[E.faseId()] = n + 1; E.salvaFlags && E.salvaFlags(); const r = DICAS - n - 1; E.later(.1, () => E.toast(r ? `Dicas nesta fase: ${r} de ${DICAS}` : 'Era a última dica desta fase')); return true;
  };

  /* ---------- a lanterna ---------- */
  const F = E.feixe; let bLuz = null;
  E.lanterna = on => { if (!E.pesadelo() || !S.started) return; F.on = on === undefined ? !F.on : on; E.noiseHit(.03, .16, 3200, null, 'highpass'); E.tone(F.on ? 1300 : 700, .03, .03, 'square'); if (bLuz) bLuz.classList.toggle('on', F.on); if (!F.on && !S.flags.luzOff) { S.flags.luzOff = 1; E.later(.8, () => E.say('(Sem a luz eu escuto melhor. Preferia não escutar.)', 3.5)); } };
  addEventListener('keydown', e => { if (e.code === 'KeyL' && !e.repeat && !/INPUT|TEXTAREA/.test((e.target && e.target.tagName) || '') && !S.paused && !S.dlg && !S.noteOpen && !S.painting) E.lanterna(); });
  const css = document.createElement('style'); css.textContent = `
    #bLuz{left:calc(16px + env(safe-area-inset-left));top:46%;width:48px!important;height:48px!important;font-size:22px!important;opacity:.75} body:not(.pesadelo) #touch #bLuz{display:none} #bLuz.on{border-color:#ffe9a8!important;background:rgba(255,233,168,.22)!important}
    body.pesadelo #bLuz{display:block} body.padLigado #bLuz{display:none!important}
    body.pesadelo #chefao::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 55%,transparent 46%,rgba(12,0,6,.62) 100%)}`; document.head.appendChild(css);
  if (E.isTouch && $('touch')) { bLuz = document.createElement('button'); bLuz.id = 'bLuz'; bLuz.className = 'on'; bLuz.textContent = '🔦'; bLuz.setAttribute('aria-label', 'Lanterna'); bLuz.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); E.lanterna(); }, { passive: false }); $('touch').appendChild(bLuz); }

  /* ---------- desenhos ---------- */
  const tex = {}, pega = (k, w, h, f) => tex[k] || (tex[k] = E.canvasTex(w, h, f));
  const mOlho = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.1, 1.1), fog: false }), mRubro = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, .32, .2), fog: false }), gOlho = new THREE.PlaneGeometry(1, 1);
  // o Vigia: alto demais, braços compridos demais, a cabeça de pássaro sem rosto. Só os olhos têm luz
  const vigiaT = () => pega('vigia', 64, 160, g => {
    g.fillStyle = '#0b0809'; g.beginPath(); g.ellipse(32, 18, 9, 12, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(25, 20); g.lineTo(32, 43); g.lineTo(39, 20); g.fill();
    g.fillRect(29, 26, 6, 16); g.beginPath(); g.moveTo(17, 46); g.quadraticCurveTo(32, 34, 47, 46); g.lineTo(42, 104); g.lineTo(22, 104); g.fill();
    for (const s of [-1, 1]) { g.lineWidth = 3.4; g.strokeStyle = '#0b0809'; g.beginPath(); g.moveTo(32 + s * 13, 47); g.lineTo(32 + s * 19, 88); g.lineTo(32 + s * 16, 128); g.stroke(); g.lineWidth = 1.2; for (let k = -1; k < 3; k++) { g.beginPath(); g.moveTo(32 + s * 16, 127); g.lineTo(32 + s * (15 + k * 2.4), 140); g.stroke(); } g.lineWidth = 4; g.beginPath(); g.moveTo(32 + s * 5, 100); g.lineTo(32 + s * 7, 132); g.lineTo(32 + s * 5, 158); g.stroke(); }
    g.fillStyle = 'rgba(70,46,44,.5)'; for (let i = 0; i < 70; i++) g.fillRect(22 + (i * 37) % 21, 44 + (i * 23) % 60, 1, 3);
  });
  function vigia(alt = 2.5) {
    const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(alt * .4, alt), new THREE.MeshBasicMaterial({ map: vigiaT(), transparent: true, alphaTest: .4 })); m.position.y = alt / 2; g.add(m);
    for (const s of [-1, 1]) { const o = new THREE.Mesh(gOlho, mOlho); o.scale.set(alt * .016, alt * .02, 1); o.position.set(s * alt * .024, alt * .895, .02); g.add(o); } E.add(g); E.L.billboards.push(g); g.userData.m = m; return g;
  }
  const tira = g => { if (!g) return; g.removeFromParent(); const b = E.L.billboards, i = b.indexOf(g); if (i >= 0) b.splice(i, 1); };
  const FRASES = ['ELE TE VÊ', 'NÃO OLHE PRA CIMA', 'FIU FIU', 'QUEM ASSOBIOU?', 'ELE JÁ ENTROU', 'APAGUE A LUZ', 'NÃO ESTAMOS SÓS', 'EU TAMBÉM ERA O 1367', 'ATRÁS DE VOCÊ', 'NÃO ACORDE'];
  const risco = i => pega('risco' + i, 128, 64, g => {   // giz e unha: letra torta, repassada
    g.textAlign = 'center'; const t = FRASES[i % FRASES.length], s = Math.min(24, 200 / t.length); g.font = `bold ${s}px monospace`; for (let k = 0; k < 4; k++) { g.save(); g.translate(64 + (k * 7 % 5) - 2, 30 + (k * 5 % 4)); g.rotate((k - 1.5) * .018); g.fillStyle = k % 2 ? 'rgba(236,226,210,.55)' : 'rgba(150,30,24,.6)'; g.fillText(t, 0, 0); g.restore(); }
    g.strokeStyle = 'rgba(236,226,210,.5)'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(18 + k * 7, 42); g.lineTo(26 + k * 7, 62); g.stroke(); }
    g.beginPath(); g.ellipse(96, 52, 14, 7, 0, 0, 7); g.stroke(); g.fillStyle = 'rgba(150,30,24,.8)'; g.beginPath(); g.arc(96, 52, 3.4, 0, 7); g.fill();
  });
  const CART = [['DESAPARECIDO', 'ACEROLITO', 'visto olhando para cima'], ['DESAPARECIDA', 'A RUA 7', 'ontem ela estava aqui'], ['DESAPARECIDO', 'VOCÊ', 'desde amanhã'], ['AVISO', 'NÃO ASSOBIE', 'depois das 23h ele responde'], ['PROCURA-SE', '67 PESSOAS', 'todas ouviram o mesmo som'], ['DESAPARECIDO', 'O CARTEIRO', 'a sombra dele continua na praça']];
  const cartaz = i => pega('cart' + i, 48, 64, g => {
    const [a, b, c] = CART[i % CART.length]; g.fillStyle = '#b8ac90'; g.fillRect(0, 0, 48, 64); g.fillStyle = 'rgba(60,40,30,.35)'; for (let k = 0; k < 60; k++) g.fillRect((k * 29) % 48, (k * 17) % 64, 2, 1); g.textAlign = 'center'; g.fillStyle = '#7a1612'; g.font = 'bold 6px monospace'; g.fillText(a, 24, 8);
    g.fillStyle = '#1a1412'; g.fillRect(12, 11, 24, 26); g.fillStyle = '#b8ac90'; g.beginPath(); g.ellipse(24, 23, 6, 8, 0, 0, 7); g.fill(); g.fillRect(16, 31, 16, 6); g.fillStyle = '#1a1412'; for (let k = 0; k < 14; k++) g.fillRect(17 + (k * 5) % 14, 16 + (k * 3) % 13, 4, 1);   // o rosto riscado
    g.font = 'bold 6px monospace'; g.fillText(b, 24, 46, 44); g.font = '4px monospace'; g.fillText(c, 24, 54, 45); });
  const mancha = () => pega('mancha', 64, 64, g => { g.fillStyle = 'rgba(14,6,8,.85)'; for (let k = 0; k < 26; k++) { const a = k * 2.4, d = (k * 13) % 20; g.beginPath(); g.ellipse(32 + Math.cos(a) * d, 32 + Math.sin(a) * d, 3 + k % 7, 2 + k % 5, a, 0, 7); g.fill(); } g.strokeStyle = 'rgba(14,6,8,.8)'; for (let k = 0; k < 4; k++) { g.lineWidth = 2; g.beginPath(); g.moveTo(8 + k * 6, 4); g.lineTo(20 + k * 7, 60); g.stroke(); } });
  const decal = (t, w, h) => new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }));

  /* ---------- a fase vestida de noite ---------- */
  const ray = new THREE.Raycaster(), v = new THREE.Vector3(), w = new THREE.Vector3(); let P0 = null;
  const livre = (x, z) => { try { return !E.blocked(x, z) && !(E.L.zonaCalma && E.L.zonaCalma(x, z)); } catch (e) { return false; } };
  function pontos(L, n, raio, longe = 4) {   // lugares por onde dá pra passar, espalhados: longe = distância mínima entre eles (se não couber, aperta)
    const r = [], c = L.spawn; for (let i = 0; i < n * 60 && r.length < n; i++) { const a = U() * 6.283, d = 2.5 + U() * raio, x = c.x + Math.sin(a) * d, z = c.z + Math.cos(a) * d; if (livre(x, z) && livre(x + .5, z) && livre(x - .5, z) && livre(x, z + .5) && livre(x, z - .5) && !r.some(q => Math.hypot(q[0] - x, q[1] - z) < (i < n * 40 ? longe : 3.5))) r.push([x, z]); } return r;
  }
  E.pesadeloFase = L => {
    document.body.classList.toggle('pesadelo', E.pesadelo()); P0 = null; if (!E.pesadelo()) return; const T = LUGAR[L.id] || [.4, 1.2]; F.on = true; F.k = 1; if (bLuz) bLuz.classList.add('on');
    P0 = { L, t: 14 + U() * 8, olhos: [], vig: null, aves: [], som: 6, anda: 0, seg: 0, pas: 0, apag: 0, frase: 40, decor: 0 }; const fora = !!T[2];
    if (SEM_VULTO.includes(L.id)) return;
    L.group.updateMatrixWorld(true); const sala = !L.walkable;
    // riscos na parede: um raio de um ponto livre até bater numa parede reta
    { const ps = pontos(L, 9, sala ? 9 : 34, 7), teto = sala ? RISCOS[0] : RISCOS[1], postos = []; let k = 0; for (const [x, z] of ps) { if (k >= teto) break; for (let j = 0; j < 5; j++) { const a = U() * 6.283; v.set(Math.sin(a), 0, Math.cos(a)); w.set(x, (E.ground(x, z) || 0) + 1.35, z); ray.far = 7; ray.set(w, v); const h = ray.intersectObjects(L.occluders, false)[0]; if (!h || !h.face) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (Math.abs(n.y) > .1 || postos.some(q => Math.hypot(q[0] - h.point.x, q[1] - h.point.z) < 5)) continue;   // v1.9.0: nunca dois riscos juntos
      const lx = n.z, lz = -n.x; let reto = true; for (const s of [-.62, .62]) { w.set(h.point.x + lx * s + n.x * .5, h.point.y, h.point.z + lz * s + n.z * .5); ray.far = .6; ray.set(w, v.copy(n).negate()); const q = ray.intersectObjects(L.occluders, false)[0]; if (!q || Math.abs(q.distance - .5) > .04) reto = false; } if (!reto) continue;
      const m = E.add(decal(risco(k + (L.id.length % 3)), 1.25, .62)); m.position.copy(h.point).addScaledVector(n, .015); m.rotation.y = Math.atan2(n.x, n.z); m.rotateZ((U() - .5) * .16); postos.push([h.point.x, h.point.z]); k++; break; } } P0.decor = k; }
    // no chão: manchas, marcas de garra, um círculo de velas em volta de nada
    { const ps = pontos(L, L.semMarcas ? 0 : fora ? CHAO[1] : CHAO[0], sala ? 7 : 26, fora ? 7 : 4); let rodas = 0; ps.forEach(([x, z], i) => { const y = E.ground(x, z) || 0; if (y > .3) return; if (i % 3 === 1 && rodas < VELAS[+fora]) { rodas++; return velas(x, z, y); } const m = E.add(decal(i % 5 === 3 ? risco(i + 4) : mancha(), i % 5 === 3 ? 1.7 : 1.3, i % 5 === 3 ? .85 : 1.3)); m.rotation.set(-Math.PI / 2, 0, U() * 6.283); m.position.set(x, y + .06, z); }); }
    // cartazes e aves nos postes e troncos
    { const post = L.circles.filter(c => c.r >= .1 && c.r <= .3 && Math.hypot(c.x - L.spawn.x, c.z - L.spawn.z) < 60).slice(0, 40); const ONDE = []; post.forEach((c, i) => { if (!fora) return; if (ONDE.length < CARTAZES && !ONDE.some(q => Math.hypot(q.x - c.x, q.z - c.z) < 16)) { ONDE.push(c); const a = Math.atan2(L.spawn.x - c.x, L.spawn.z - c.z) + (U() - .5), m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.52, .7), new THREE.MeshBasicMaterial({ map: cartaz(ONDE.length - 1), side: THREE.DoubleSide }))); m.position.set(c.x + Math.sin(a) * (c.r + .03), (E.ground(c.x, c.z) || 0) + 1.5, c.z + Math.cos(a) * (c.r + .03)); m.rotation.set(0, a, (U() - .5) * .12); } });
      if (L.id === 'centro') P0.poleiro = post.filter((c, i) => i % 2).map(c => [c.x, 4.42, c.z]); }
    // metade dos postes morreu
    if (L.id === 'centro') { let i = 0; L.group.traverse(o => { if (o.isPointLight && o.position.y > 2.5 && o.distance <= 16 && i++ % 2) o.visible = false; }); }
    if (fora) lua(L);
  };
  function velas(x, z, y) {
    const cera = E.lam({ color: 0xcfc4a8 }), fogo = new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.5, .4), fog: false }), g = E.add(new THREE.Group()); g.position.set(x, y, z);
    for (let k = 0; k < NV; k++) { const a = k / NV * 6.283, h = .12 + (k * 7 % 5) * .03, c = new THREE.Mesh(new THREE.CylinderGeometry(.03, .035, h, 6), cera), f = new THREE.Mesh(new THREE.ConeGeometry(.016, .06, 5), fogo); c.position.set(Math.sin(a) * .6, h / 2, Math.cos(a) * .6); f.position.set(c.position.x, h + .035, c.position.z); f.userData.v = k; g.add(c, f); }
    const m = decal(mancha(), .8, .8); m.rotation.x = -Math.PI / 2; m.position.y = .055; g.add(m); g.userData.chamas = g.children.filter(o => o.userData.v !== undefined); (P0.velas || (P0.velas = [])).push(g);
  }
  // a lua: vermelha, baixa. Quem olha para ela tempo demais descobre que não é uma lua
  function lua(L) {
    if (L.luaVelha) L.luaVelha.forEach(o => { o.visible = false; });
    const g = E.add(new THREE.Group()), D = Math.min(84, E.camera.far * .8), r = D * .075, disco = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ map: pega('lua', 64, 64, c => { c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 64); for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(90,20,14,${.12 + (i % 5) * .05})`; c.beginPath(); c.arc((i * 37) % 64, (i * 23) % 64, 2 + i % 7, 0, 7); c.fill(); } }), color: new THREE.Color(1.75, .36, .22), fog: false, depthWrite: false }));
    const pup = new THREE.Mesh(new THREE.CircleGeometry(1, 18), new THREE.MeshBasicMaterial({ color: 0x040102, fog: false, depthWrite: false })), palp = new THREE.Mesh(new THREE.RingGeometry(r * .98, r * 1.05, 28), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.3, .2, .12), fog: false, depthWrite: false })); pup.position.z = .02; pup.scale.set(.001, r * .8, 1); g.add(disco, pup, palp); g.children.forEach((o, i) => { o.renderOrder = -.5 + i * .01; });
    P0.lua = { g, pup, r, D, a: Math.PI + (L.spawn.yaw || 0) + .5, olha: 0, abre: 0 };
  }

  /* ---------- a cada quadro ---------- */
  const calmo = () => S.started && !S.paused && !S.ended && !S.dlg && !S.noteOpen && !S.choosing && !S.cine && !S.painting && !S.dead && !S.trans && !E.L.semAssombro && !S.flags.perigo;
  const atras = () => { const p = E.player.pos, a = E.player.yaw + (U() - .5) * 1.4; return { x: p.x + Math.sin(a) * 6, y: 1.4, z: p.z + Math.cos(a) * 6 }; };
  const SONS = [
    () => { const q = atras(); v.set(q.x, q.y, q.z); for (let i = 0; i < 4; i++) E.later(i * .55, () => E.noiseHit(.11, .15 - i * .02, 210 + i % 2 * 50)); },                                                  // alguém anda atrás de você
    () => { for (let i = 0; i < 14; i++) E.later(i * .11 + U() * .05, () => E.noiseHit(.07 + U() * .08, .035, 1700 + U() * 2600, null, 'bandpass')); },                                                  // sussurro
    () => E.whistle(.03, { pan: U() * 2 - 1, pitch: .55 + U() * .15 }),
    () => { E.tone(58, 3.4, .06, 'sawtooth', null, 0, 0, 41); E.noiseHit(2.6, .05, 160); },                                                                                                               // alguma coisa grande se ajeita
    () => { for (let i = 0; i < 3; i++) E.later(i * 1.5, () => { E.noiseHit(.8, .045, 620, null, 'bandpass'); E.later(.7, () => E.noiseHit(.6, .03, 420, null, 'bandpass')); }); },                      // respiração
    () => [659, 622, 523, 494].forEach((f, i) => E.tone(f * .5, .9, .02, 'triangle', null, i * .62)),                                                                                                      // a caixinha de música de outra casa
    () => { E.tone(2100, .7, .012, 'sine', null, 0, 0, 1500); E.noiseHit(.5, .06, 2600, null, 'bandpass'); },                                                                                             // unha no metal
  ];
  const PENSA = ['(Eu contei os meus passos. Tinha um a mais.)', '(Não é o vento. O vento não para quando eu paro.)', '(Se eu não olhar, ele não está ali.)', '(Alguém acabou de apagar uma luz lá longe.)', '(O meu nome. Alguém falou o meu nome, bem baixo.)', '(Eu já passei por aqui. Aquilo não estava aí.)', '(Está respirando comigo.)'];
  E.pesadeloTick = dt => {
    const L = E.L, on = E.pesadelo(); if (document.body.classList.contains('pesadelo') !== (on && S.started)) document.body.classList.toggle('pesadelo', on && S.started);
    if (!P0 || P0.L !== L || !on) return; const p = E.player.pos, y = E.player.yaw, t = L.t;
    // a luz da mão: treme quando tem alguém perto e morre de vez em quando
    { const perto = P0.vig ? Math.max(0, 1 - Math.hypot(P0.vig.g.position.x - p.x, P0.vig.g.position.z - p.z) / 13) : 0; let k = .96 + Math.sin(t * 7.3) * .02; if (F.falha > 0) { F.falha -= dt; k = E.OPT.calmo ? .35 : Math.sin(t * 31) * Math.sin(t * 13) > .1 ? .85 : .22; } else if (perto && U() < dt * perto * .9) F.falha = .25 + U() * .35; if (P0.apag > 0) k = 0; F.k += (k - F.k) * Math.min(1, dt * 14); }
    if (P0.lua) { const M = P0.lua, c = E.camera.position; M.g.position.set(c.x + Math.sin(M.a) * M.D * .93, c.y + M.D * .34, c.z + Math.cos(M.a) * M.D * .93); M.g.lookAt(c); E.camera.getWorldDirection(v); w.copy(M.g.position).sub(c).normalize(); const vendo = v.dot(w) > .965; M.olha = vendo ? M.olha + dt : Math.max(0, M.olha - dt * 2); M.abre += ((M.olha > 2.2 ? 1 : 0) - M.abre) * Math.min(1, dt * 1.6); M.pup.scale.x = Math.max(.001, M.r * .17 * M.abre); if (M.abre > .9 && !M.viu) { M.viu = 1; E.tone(44, 3, .12, 'sine'); E.say('(Ela piscou.)', 2.6); } }
    if (P0.velas) for (const g of P0.velas) { const d = Math.hypot(g.position.x - p.x, g.position.z - p.z); if (d < 1.5 && !g.userData.ap) { g.userData.ap = 1; E.noiseHit(.3, .1, 900, null, 'lowpass'); } for (const f of g.userData.chamas) { f.visible = !g.userData.ap; f.scale.y = .8 + Math.sin(t * 9 + f.userData.v * 2) * .25; } }   // chegou perto: todas se apagam juntas
    // aves nos postes: cada vez que você não está olhando, tem mais uma
    if (P0.poleiro && P0.aves.length < Math.min(P0.poleiro.length, L.poucoAssombro ? 2 : 5) && (P0.tAve = (P0.tAve ?? 3) - dt) <= 0) { P0.tAve = 9 + U() * 9; const l = P0.poleiro.filter(q => !q.usado && Math.hypot(q[0] - p.x, q[2] - p.z) < 34 && !E.looking(v.set(q[0], q[1], q[2]), .45)); if (l.length) { const q = l[U() * l.length | 0]; q.usado = 1; const a = E.add(E.sticker(1.05, { sil: true, s: .14 })); a.position.set(q[0], q[1], q[2]); for (const s of [-1, 1]) { const o = new THREE.Mesh(gOlho, mRubro); o.scale.set(.03, .035, 1); o.position.set(s * .055, .74, .03); a.add(o); } P0.aves.push(a); } }
    if (SEM_VULTO.includes(L.id)) return;
    // pares de olhos no limite da luz: piscam, acompanham, fecham quando o feixe chega
    while (P0.olhos.length < (L.poucoAssombro ? 2 : 5)) { const g = E.add(new THREE.Group()); for (const s of [-1, 1]) { const o = new THREE.Mesh(gOlho, U() < .25 ? mRubro : mOlho); o.scale.set(.05, .06, 1); o.position.x = s * .1; g.add(o); } g.visible = false; L.billboards.push(g); P0.olhos.push({ g, t: 2 + U() * 9, vida: 0 }); }
    for (const o of P0.olhos) {
      if (!o.vida) { o.t -= dt; if (o.t <= 0) { o.t = (5 + U() * 10) * (L.poucoAssombro ? 3 : 1); const a = y + Math.PI + (U() < .55 ? (U() < .5 ? 1 : -1) * (1.9 + U() * .9) : (U() - .5) * 2), d = 9 + U() * 10, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (livre(x, z)) { o.vida = 5 + U() * 9; o.fecha = 0; const h = (E.ground(x, z) || 0) + [.5, 1.5, 1.6, 2.3][U() * 4 | 0], e = .8 + U() * .7; o.g.position.set(x, h, z); o.g.scale.set(e, e, 1); o.g.visible = true; } } continue; }
      o.vida -= dt; const q = o.g.position; E.dirOlhar(v); w.set(q.x - p.x, 0, q.z - p.z); const d = w.length(); w.normalize(); const noFeixe = F.on && v.x * w.x + v.z * w.z > .93 && d < 13; if (noFeixe || d < 5) o.fecha += dt * 3; const pis = (t + q.x) % 4.3 < .14 ? .05 : 1; o.g.scale.y = Math.max(.02, (1 - o.fecha) * pis * o.g.scale.x); if (o.fecha >= 1 || o.vida <= 0) { o.vida = 0; o.g.visible = false; }
    }
    if (!calmo()) return;
    // o Vigia: parado, longe. Chega mais perto toda vez que você tira os olhos dele
    if (P0.vig) { const V = P0.vig, q = V.g.position, d = Math.hypot(q.x - p.x, q.z - p.z), vendo = E.looking(v.set(q.x, q.y + 1.8, q.z), .86); V.t += dt; if (vendo) { V.visto += dt; V.fora = 0; } else V.fora += dt;
      if (!vendo && V.fora > 1.1 && d > 5.5 && V.visto > .2) { const k = Math.min(3.2, d - 4.8) / d, x = q.x + (p.x - q.x) * k, z = q.z + (p.z - q.z) * k; if (livre(x, z)) { q.set(x, E.ground(x, z) || 0, z); V.pulos++; V.fora = -.8; E.noiseHit(.16, .1, 190); } }
      if ((vendo && d < 7 && V.visto > .55) || V.t > 34 || d > 40 || d < 3) { const susto = vendo && d < 8; tira(V.g); P0.vig = null; F.falha = .5; if (susto) { E.noiseHit(.5, .22, 1500, null, 'bandpass'); L.poucoAssombro || E.whistle(.09, { pitch: .7 }); L.glitchT = Math.max(L.glitchT || 0, .3); } P0.t = (22 + U() * 22) * (L.poucoAssombro ? 3 : 1); } }
    else if ((P0.t -= dt) <= 0) { P0.t = 7; for (let i = 0; i < 9; i++) { const a = y + Math.PI + (U() - .5) * 2.4, d = 10 + U() * 8, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (!livre(x, z)) continue; const g = vigia(2.3 + U() * .5); g.position.set(x, E.ground(x, z) || 0, z); P0.vig = { g, t: 0, visto: 0, fora: 0, pulos: 0 }; E.tone(52, 2.2, .07, 'sine'); break; } }
    // o blecaute, uma vez por fase: a luz morre, e quando volta tem alguém na sua frente
    if (P0.apag > 0) { P0.apag -= dt; if (P0.apag <= 0) { const x = p.x - Math.sin(y) * 2.9, z = p.z - Math.cos(y) * 2.9; F.k = 1; if (livre(x, z)) { const g = vigia(2.6); g.position.set(x, E.ground(x, z) || 0, z); E.scream(E.OPT.calmo ? .08 : .3); E.vibra && E.vibra(.7, 260); L.glitchT = .35; E.later(.42, () => { tira(g); F.falha = .7; }); } } }
    else if (!P0.blec && t > 70 && !P0.vig && !L.vert && F.on && U() < dt / 45) { P0.blec = 1; F.falha = .7; E.later(.7, () => { if (P0 && P0.L === L) { P0.apag = 1.5; E.noiseHit(.05, .2, 2500); E.later(.7, () => E.noiseHit(.5, .06, 520, null, 'bandpass')); } }); }
    // passos que seguem os seus e param um instante depois
    { const an = Math.abs(E.player.bob - (P0.bob ?? E.player.bob)) > .001; P0.bob = E.player.bob; if (an) { P0.anda += dt; P0.seg = 0; } else { if (P0.anda > 5 && P0.seg === 0 && U() < .5) { P0.seg = 1; E.later(.45, () => E.noiseHit(.1, .16, 230)); E.later(.95, () => E.noiseHit(.1, .11, 200)); } P0.anda = 0; } }
    P0.som -= dt; if (P0.som <= 0) { P0.som = (9 + U() * 12) * (L.poucoAssombro ? 2 : 1); const s = U() * SONS.length | 0; if (!L.mudo && !(s === 2 && L.poucoAssombro)) SONS[s](); }   // SONS[2] = o fiu fiu
    P0.frase -= dt; if (P0.frase <= 0 && !(E.falando && E.falando())) { P0.frase = 65 + U() * 50; E.say(PENSA[U() * PENSA.length | 0], 3.6); }
  };
  // a primeira vez: o que muda
  E.pesadeloAviso = () => { if (!E.pesadelo() || (E.META.tut || {}).pesadelo) return; E.tutorial('pesadelo', 'O Pesadelo', [['L', '🔦', 'ligar e desligar a lanterna'], ['H', '💡', `dica: só ${DICAS} por fase`]], 'Aqui é sempre noite. Ande com a luz na mão e não confie no que ela não alcança.'); };
  E.pesadeloDbg = { get P() { return P0; }, vigia, SONS, LUGAR };
}
