// FASE · A Calçada Sagrada (v1.0, porta do campo da sala de brincar). Uma calçada branca e infinita cortando um campo rosado que vira noite.
// Marcão da Calçaria, três objetos de cuidado, marcas de garra do Passarex, o Acerolito Descalço e, no fim, a BATALHA POR TURNOS (v1.1) contra a Upper Flégui, antes dos tênis (as uper fléguis).
// Progresso em S.flags.upper.st: 0 chegou · 1 falou com o Marcão · 2 achou os três objetos (marcas) · 3 calçada limpa (santuário) · 4 batalha em curso (ou vencida: U.bat) · 5 acabou.
// U.bat (v1.1): '' ainda não lutou · 'venceu' (escolha final dos tênis) · 'fugiu' (a fase acaba sem a escolha). U.bats = tentativas, U.bhp = % de vida que sobrou, U.bt = turnos. Save antigo em st 4 sem U.bat retoma direto na batalha.
import { terra } from './texturas.js';
import { relva } from '../relva.js';
import { desenhaPassaro } from '../passaro.js';

/* ---------- regras da batalha (puras, sem motor: dá pra simular fora do jogo) ---------- */
export const BAT = { hp: 72, uhp: 76, goiabas: 2, cura: 20 };
export const GOLPES = [
  { id: 'bicada', nome: 'BICADA', info: 'dano firme · não falha', dano: [8, 10], acc: 1 },
  { id: 'assobio', nome: 'ASSOBIO', info: 'dano leve · ela perde o foco', dano: [3, 4], acc: 1, desfoca: 1 },
  { id: 'mergulho', nome: 'MERGULHO', info: 'dano alto · pode errar e doer', dano: [19, 24], acc: .62, recuo: 6 },
  { id: 'arrepio', nome: 'ARREPIO', info: 'cura um pouco · o próximo golpe dela dói metade', cura: 7, guarda: 1 },
];
export const UPPER = {
  chute: { id: 'chute', nome: 'CHUTE DE TÊNIS', dano: [7, 10], acc: .9 },
  caixas: { id: 'caixas', nome: 'CHUVA DE CAIXAS', golpes: 3, dano: [4, 5], acc: .72 },
  grito: { id: 'grito', nome: 'FUNGURURU!', dano: [2, 3], acc: .95, assusta: 1 },
  orgulho: { id: 'orgulho', nome: 'ORGULHO', cura: 9, firme: 1 },
  calcada: { id: 'calcada', nome: 'CALÇADA SEM FIM', dano: [14, 17], acc: .85, forte: 1 },
};
const rola = (rng, [a, b]) => a + Math.floor(rng() * (b - a + 1));
export function novoEstado(o = {}) {
  const hp = BAT.hp + (o.ajuda || 0);
  const s = { hp, hpMax: hp, uhp: BAT.uhp, uhpMax: BAT.uhp, goi: BAT.goiabas, turno: 1, p: { guarda: 0, assusta: 0, foco: 0 }, u: { desfoca: 0, firme: 0 }, furia: false, cdForte: 2, ultimo: '', intent: null, prox: null };
  return s;
}
export function escolheUpper(s, rng) {
  if (s.furia && s.cdForte <= 0 && rng() < .75) return UPPER.calcada;
  const pesos = [[UPPER.chute, 3], [UPPER.caixas, 3], [UPPER.grito, s.p.assusta ? 0 : 2], [UPPER.orgulho, s.uhp < s.uhpMax * .7 && s.ultimo !== 'orgulho' ? 2 : 0]];
  const ok = pesos.filter(([u, w]) => w > 0 && u.id !== s.ultimo);
  let r = rng() * ok.reduce((t, [, w]) => t + w, 0);
  for (const [u, w] of ok) { r -= w; if (r <= 0) return u; }
  return ok[0][0];
}
// um turno inteiro: ação do passarinho e, se a Upper Flégui ainda estiver de pé, a resposta dela. Muda `s` e devolve os eventos pra tela animar.
export function turno(s, op, rng = Math.random) {
  const ev = [], snap = () => [s.hp, s.uhp];
  // ---- o passarinho ----
  if (op.tipo === 'golpe') {
    const g = GOLPES.find(x => x.id === op.id);
    if (g.cura) {   // arrepio
      const v = Math.min(g.cura, s.hpMax - s.hp); s.hp += v; s.p.guarda = 1;
      ev.push({ k: 'usa', quem: 'p', id: g.id, nome: g.nome, hits: [], snap: snap() });
      ev.push({ k: 'cura', quem: 'p', v, snap: snap() }, { k: 'efeito', quem: 'p', tipo: 'guarda', snap: snap() });
    } else {
      const acc = s.p.foco ? 1 : g.acc * (s.p.assusta ? .55 : 1), ok = rng() < acc, h = { ok, v: 0 };
      s.p.assusta = 0;
      if (ok) {
        let v = rola(rng, g.dano); if (s.p.foco) v = Math.round(v * 1.5); if (s.u.firme) v = Math.round(v * .65);
        s.p.foco = 0; s.u.firme = 0; s.uhp = Math.max(0, s.uhp - v); h.v = v;
      } else { s.p.foco = 0; }
      h.snap = snap();
      const e = { k: 'usa', quem: 'p', id: g.id, nome: g.nome, hits: [h], snap: snap() }; ev.push(e);
      if (!ok && g.recuo) { const v = Math.min(g.recuo, s.hp - 1); s.hp -= v; ev.push({ k: 'recuo', v, snap: snap() }); }
      if (ok && g.desfoca && s.uhp > 0) { s.u.desfoca = 1; ev.push({ k: 'efeito', quem: 'u', tipo: 'desfoca', snap: snap() }); }
    }
  } else if (op.tipo === 'goiaba') {
    const v = Math.min(BAT.cura, s.hpMax - s.hp); s.hp += v; s.goi--;
    ev.push({ k: 'goiaba', v, snap: snap() });
  } else if (op.tipo === 'dica') {
    // a dica espia o golpe do PRÓXIMO turno (fica valendo: ele vira o golpe dela de verdade) e deixa o próximo golpe do passarinho certeiro e 50% mais forte (Dica + Mergulho é a jogada grande)
    if (!s.prox) s.prox = escolheUpper(Object.assign({}, s, { ultimo: s.intent.id, cdForte: s.intent.forte ? 3 : s.cdForte - 1 }), rng);
    s.p.foco = 1; ev.push({ k: 'dica', id: s.prox.id, nome: s.prox.nome, snap: snap() }, { k: 'efeito', quem: 'p', tipo: 'foco', snap: snap() });
  }
  if (s.uhp <= 0) { ev.push({ k: 'fim', res: 'venceu', snap: snap() }); return ev; }
  if (!s.furia && s.uhp <= s.uhpMax * .4) { s.furia = true; ev.push({ k: 'furia', snap: snap() }); }
  // ---- a Upper Flégui ----
  const u = s.intent, mult = s.furia ? 1.2 : 1, guarda = s.p.guarda;
  if (u.cura) {
    const v = Math.min(u.cura, s.uhpMax - s.uhp); s.uhp += v; s.u.firme = 1;
    ev.push({ k: 'usa', quem: 'u', id: u.id, nome: u.nome, hits: [], snap: snap() }, { k: 'cura', quem: 'u', v, snap: snap() }, { k: 'efeito', quem: 'u', tipo: 'firme', snap: snap() });
  } else {
    const n = u.golpes || 1, hits = [];
    for (let i = 0; i < n; i++) {
      const acc = u.acc * (s.u.desfoca ? .5 : 1), ok = rng() < acc, h = { ok, v: 0, meia: false };
      if (ok) { let v = Math.round(rola(rng, u.dano) * mult); if (guarda) { v = Math.ceil(v / 2); h.meia = true; } s.hp = Math.max(0, s.hp - v); h.v = v; }
      h.snap = snap(); hits.push(h);
      if (s.hp <= 0) break;
    }
    ev.push({ k: 'usa', quem: 'u', id: u.id, nome: u.nome, hits, snap: snap() });
    if (u.assusta && hits.some(h => h.ok) && s.hp > 0) { s.p.assusta = 1; ev.push({ k: 'efeito', quem: 'p', tipo: 'assusta', snap: snap() }); }
  }
  s.u.desfoca = 0; s.p.guarda = 0;
  s.ultimo = u.id; s.cdForte = u.forte ? 3 : s.cdForte - 1;
  if (s.hp <= 0) { ev.push({ k: 'fim', res: 'perdeu', snap: snap() }); return ev; }
  s.turno++; s.intent = s.prox || escolheUpper(s, rng); s.prox = null;
  return ev;
}

export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd, { lam, basic, box } = E;
  E.seed(1367);
  const fresh = () => ({ st: 0, obj: {}, mk: 0, prom: 0, acero: '', fungu: 0, intro: 0, egg: 0, vigs: 0, fim: '', bat: '', bats: 0, bhp: 0, bt: 0 });
  let U = S.flags.upper = Object.assign(fresh(), S.flags.upper || {});
  // terminada: entrando de novo pela porta, recomeça; vindo do CONTINUAR (fechou o jogo nos segundos finais), ela já valeu e segue para a sala das portas
  if (U.st >= 5) { if (S.started) U = S.flags.upper = fresh(); else E.later(.8, () => E.goTo('salabranca')); }
  U.obj = U.obj || {};
  const PC = { x: 0, z: -80 }, SHOE = new THREE.Vector3(0, 1.2, -88.4), Z_MURO = -67.5;
  const pp = () => E.player.pos, curPos = () => ({ x: pp().x, z: pp().z, yaw: E.player.yaw });
  const ver = (id, q) => { try { E.diario && E.diario.ver(id, q); } catch (e) {} };
  L.semAssombro = true; L.floor = 'grass'; L.speed = 3; L.eye = 1.6; L.reach = 2.4;
  E.camera.far = 300;
  L.rect = { x0: -18, x1: 18, z0: -95, z1: 14 };
  L.walkable = (x, z) => x > -17.6 && x < 17.6 && z > (U.st < 3 ? Z_MURO : -94.5) && z < 13.6;
  L.spawn = { x: 0, z: 9, yaw: 0, pitch: -.04 };
  L.missaoNome = 'A CALÇADA SAGRADA';
  E.osd('▶ PLAY', 'CALÇADA SEM FIM');
  L.clock = () => ((17 + Math.floor(night * 7)) % 24) + ':00';

  /* ---------- céu, luz e névoa (entardecer que vira noite) ---------- */
  let night = 0;
  const C_DUSK = new THREE.Color(0xe9a6ba), C_NIGHT = new THREE.Color(0x15102b), tmpC = new THREE.Color(), tmpV = new THREE.Vector3();
  E.scene.background = new THREE.Color(C_DUSK); E.scene.fog = new THREE.FogExp2(C_DUSK.getHex(), .0165);
  const skyT = E.canvasTex(4, 64, g => { const gr = g.createLinearGradient(0, 0, 0, 64); gr.addColorStop(0, '#4a3270'); gr.addColorStop(.38, '#b6709c'); gr.addColorStop(.52, '#f4a8a8'); gr.addColorStop(.56, '#ffd2b4'); gr.addColorStop(1, '#e9a6ba'); g.fillStyle = gr; g.fillRect(0, 0, 4, 64); });
  skyT.magFilter = skyT.minFilter = THREE.LinearFilter;
  const dome = E.add(new THREE.Mesh(new THREE.SphereGeometry(250, 32, 24), new THREE.MeshBasicMaterial({ map: skyT, side: THREE.BackSide, fog: false })));
  const hemi = E.add(new THREE.HemisphereLight(0xffd6dc, 0x8a5a78, 2.3));
  const sunL = E.add(new THREE.DirectionalLight(0xffb27a, 1.1)); sunL.position.set(-10, 8, -60);
  const haloT = E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.35, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  haloT.magFilter = haloT.minFilter = THREE.LinearFilter;
  const halo = (x, y, z, s, color, op = .8, fog = true) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloT, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: op, fog })); sp.scale.set(s, s, 1); sp.position.set(x, y, z); sp.userData.s = s; sp.userData.op = op; E.add(sp); return sp; };
  const sun = halo(0, 20, -200, 110, 0xff9a5a, .85, false);
  const moon = halo(-70, 80, -170, 22, 0xcfd8ff, 0, false);
  const starP = new Float32Array(360 * 3); for (let i = 0; i < 360; i++) { const a = rnd() * 6.283, e = .12 + rnd() * 1.2, r = 240; starP[i * 3] = Math.cos(a) * Math.cos(e) * r; starP[i * 3 + 1] = Math.sin(e) * r; starP[i * 3 + 2] = Math.sin(a) * Math.cos(e) * r; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(starP, 3));
  const stars = E.add(new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xffffff, size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })));

  /* ---------- chão rosado, calçada branca e praça do santuário ---------- */
  const gT = E.canvasTex(96, 96, (g, w, h) => { g.fillStyle = '#cf8fa6'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 180, ['#c5849d', '#d99bb0', '#bf7c96']); terra(g, w, h, { base: '#cb8ba2', manchas: ['#c07e98', '#d69ab0', '#b8748e', '#cf90a4'], folhas: ['#f0c0d0', '#a8647e', '#ffe0ea'], pedra: '#d8b0be' }); }, [70, 70]);
  const fl = E.add(new THREE.Mesh(new THREE.PlaneGeometry(300, 300), lam({ map: gT }))); fl.rotation.x = -Math.PI / 2; fl.position.set(0, 0, -40);
  // v1.12: o campo ganhou vida: capim rosado ao vento, flores claras, árvores floridas e morros lá longe (nada disso encosta na calçada nem barra o passo)
  { const fora = (x, z) => Math.abs(x) > 2.1 && Math.hypot(x - PC.x, z - PC.z) > 9, moita = (x, z) => .5 + .5 * Math.sin(x * .33 + Math.sin(z * .21) * 2.2) * Math.cos(z * .29);
    relva(E, L, { n: 5600, vista: 38, seed: 19, alt: .5, larg: .03, folhas: 5, forca: 1.3, cores: ['#d98fae', '#e8a8c0', '#c87a9c', '#f0bccc', '#b8708f'], pos: (i, R) => { const x = (R() - .5) * 64, z = 20 - R() * 128; if (!fora(x, z) || R() > .2 + moita(x, z) * .95) return null; return [x, -.02, z, (Math.abs(x) < 3.4 ? .5 : .75) + moita(x, z) * .8]; } });
    let sd = 313; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, ob = new THREE.Object3D(), c = new THREE.Color(), copia = (geo, mat, n, f) => { const m = new THREE.InstancedMesh(geo, mat, n); for (let i = 0; i < n; i++) { f(ob, i, c); ob.updateMatrix(); m.setMatrixAt(i, ob.matrix); m.setColorAt(i, c); } m.computeBoundingSphere(); E.add(m); return m; };
    const petT = E.canvasTex(16, 16, g => { g.fillStyle = '#fff'; for (let k = 0; k < 5; k++) { const a = k / 5 * 6.283; g.beginPath(); g.ellipse(8 + Math.cos(a) * 4, 8 + Math.sin(a) * 4, 3.4, 2.5, a, 0, 7); g.fill(); } g.fillStyle = '#f0b040'; g.beginPath(); g.arc(8, 8, 2, 0, 7); g.fill(); });
    copia(new THREE.PlaneGeometry(.26, .26), lam({ map: petT, transparent: true, alphaTest: .5, side: THREE.DoubleSide, emissive: 0x4a3a48 }), E.isTouch ? 160 : 360, (o, i, c) => { let x, z, t = 0; do { x = (R() - .5) * 44; z = 14 - R() * 112; } while ((!fora(x, z) || moita(x, z) > .7) && ++t < 9); o.position.set(x, .28 + R() * .2, z); o.rotation.set(-.9 + R() * .5, R() * 6.28, 0, 'YXZ'); o.scale.setScalar(.7 + R() * .7); c.set(['#ffffff', '#fff0d0', '#ffd8ec'][R() * 3 | 0]); });
    // árvores floridas, só do lado de fora de onde dá pra andar
    const AR = []; for (let i = 0; i < 30; i++) { const s = i % 2 ? 1 : -1; AR.push([s * (20.5 + R() * 24), 16 - i * 4.1 - R() * 3, .85 + R() * .7]); } for (let i = 0; i < 9; i++) AR.push([-26 + i * 6.5, -102 - R() * 12, 1 + R() * .6]);
    copia(new THREE.CylinderGeometry(.13, .24, 2.6, 6), lam({ color: 0xffffff }), AR.length, (o, i, c) => { const [x, z, e] = AR[i]; o.position.set(x, 1.25 * e, z); o.rotation.set((R() - .5) * .16, R() * 6, (R() - .5) * .16); o.scale.setScalar(e); c.set('#5a4456'); });
    copia(new THREE.IcosahedronGeometry(1, 1), lam({ color: 0xffffff, emissive: 0x2a1420 }), AR.length * 5, (o, i, c) => { const [x, z, e] = AR[i / 5 | 0], k = i % 5, a = k * 1.57 + (i / 5 | 0), d = k ? .95 : 0; o.position.set(x + Math.cos(a) * d * e, (k ? 2.7 + R() * .5 : 3.4) * e, z + Math.sin(a) * d * e); o.rotation.set(0, R() * 6, 0); const q = (k ? .85 + R() * .3 : 1.25) * e; o.scale.set(q, q * .78, q); c.set(['#f4a8c4', '#ffc2d6', '#e88fb2', '#ffd6e0'][R() * 4 | 0]); });
    copia(new THREE.SphereGeometry(1, 14, 8), lam({ color: 0xffffff }), 14, (o, i, c) => { const s = i % 2 ? 1 : -1; o.position.set(s * (62 + R() * 40), -5, 30 - i * 13); o.rotation.set(0, R() * 3, 0); o.scale.set(26 + R() * 16, 11 + R() * 9, 22 + R() * 14); c.set(['#c884a0', '#b87494', '#d090aa'][i % 3]); });
    // pétalas no vento
    const NP = E.isTouch ? 50 : 120, a = new Float32Array(NP * 3), q = Array.from({ length: NP }, () => [R() * 40, R() * 6, R() * 40, R() * 6, .5 + R()]), pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(a, 3)); const po = E.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffc8dc, size: .1, transparent: true, opacity: .9, depthWrite: false }))); po.frustumCulled = false;
    (L._anims || (L._anims = [])).push(() => { const t = L.t, P = E.player.pos; for (let i = 0; i < NP; i++) { const k = q[i]; a[i * 3] = P.x + (((k[0] + t * 1.1 * k[4] - P.x) % 40) + 40) % 40 - 20; a[i * 3 + 1] = 5.6 - (k[1] + t * .45 * k[4]) % 5.6 + Math.sin(t * 2 + k[3]) * .15; a[i * 3 + 2] = P.z + (((k[2] + t * .4 + Math.sin(t + k[3]) * .4 - P.z) % 40) + 40) % 40 - 20; } pg.attributes.position.needsUpdate = true; }); }
  const tileT = rep => E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#f6f3ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#dcd6d2'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); E.speckle(g, w, h, 20, ['#efebe6', '#ffffff']); }, rep);
  const pavM = lam({ map: tileT([2, 75]), emissive: 0x1a1a24 }), pavM2 = lam({ map: tileT([6, 6]), emissive: 0x1a1a24 });
  const pav = E.add(new THREE.Mesh(new THREE.PlaneGeometry(3, 112), pavM)); pav.rotation.x = -Math.PI / 2; pav.position.set(0, .012, -42);
  const plaza = E.add(new THREE.Mesh(new THREE.CircleGeometry(8.6, 28), pavM2)); plaza.rotation.x = -Math.PI / 2; plaza.position.set(PC.x, .013, PC.z);
  for (const sx of [-1.56, 1.56]) box(.1, .05, 112, lam({ color: 0xe9e5e1 }), sx, .025, -42, { occ: false });
  const ring = E.add(new THREE.Mesh(new THREE.RingGeometry(3.1, 3.3, 32), basic({ color: 0xb89c5a }))); ring.rotation.x = -Math.PI / 2; ring.position.set(PC.x, .02, PC.z);

  /* ---------- postes ao longo da calçada (o Passarex apaga alguns) ---------- */
  const poleM = lam({ color: 0x3c3a4c }), LAMPS = [];
  for (let i = 0, z = 8; z >= -72; z -= 10, i++) {
    const x = i % 2 ? 2.2 : -2.2;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.05, .07, 3.1, 6), poleM); pole.position.set(x, 1.55, z); E.add(pole);
    const arm = box(.5, .05, .05, poleM, x + (x > 0 ? -.22 : .22), 3.08, z, { occ: false });
    const bx = x + (x > 0 ? -.45 : .45), bulb = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), basic({ color: 0xffe9b0 })); bulb.position.set(bx, 2.98, z); E.add(bulb);
    const h = halo(bx, 2.98, z, 3.2, 0xffd890, .7);
    const l = { x, z, bx, bulb, h, on: true }; LAMPS.push(l); E.circle(x, z, .14);
    E.interact(E.hitbox(.8, 3.2, .8, x, 1.6, z), { label: () => !l.on && !S.dlg ? '[E] Acender o poste' : '', act: () => { if (!l.on) { l.on = true; E.tone(520, .3, .05, 'triangle'); E.tone(780, .25, .04, 'sine', null, .08); } } });
  }
  const lampOnLook = (l, on) => { l.bulb.material.color.setHex(on ? 0xffe9b0 : 0x3a3340); l.h.visible = on; };

  /* ---------- caixas de sapato empilhadas como altares (um InstancedMesh só) ---------- */
  const BX = [], VELAS = [], CAIXA_C = ['#c8b090', '#e8e0d0', '#b89a78', '#d8c0c8', '#a88a6a', '#efe6d2'];
  function altar(x, z, n = 4, s = 1) {
    for (let r = 0; r < n; r++) for (let k = 0; k < n - r; k++) {
      const w = .56 * s, ox = (k - (n - r - 1) / 2) * (w + .05);
      BX.push({ x: x + ox, y: .17 * s + r * .33 * s, z: z + (rnd() - .5) * .08, ry: (rnd() - .5) * .3, w, h: .32 * s, d: .38 * s, c: CAIXA_C[(rnd() * CAIXA_C.length) | 0] });
    }
    const ty = n * .33 * s + .08; E.circle(x, z, .5 * n * .5 + .35);
    const cd = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, .22, 6), lam({ color: 0xf4ecd8 })); cd.position.set(x, ty + .1, z); E.add(cd);
    const fl2 = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 5), basic({ color: 0xffd070 })); fl2.position.set(x, ty + .27, z); E.add(fl2);
    const hh = halo(x, ty + .3, z, 1.5, 0xffc060, .65); VELAS.push({ fl: fl2, h: hh, ph: rnd() * 6 });
  }
  altar(5.6, -8, 4); altar(7.8, -33, 4); altar(-6.5, -46, 4); altar(6.3, -58, 4); altar(-6, -64, 3);
  altar(-6.6, -86, 4); altar(6.6, -86, 4); altar(-4.6, -92, 3); altar(4.6, -92, 3);
  { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), lam({}), BX.length), o3 = new THREE.Object3D(), cc = new THREE.Color();
    BX.forEach((b, i) => { o3.position.set(b.x, b.y, b.z); o3.rotation.set(0, b.ry, 0); o3.scale.set(b.w, b.h, b.d); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); im.setColorAt(i, cc.set(b.c)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; E.add(im); }

  /* ---------- vitrines de sapataria abandonadas, no meio do nada ---------- */
  function vitrine(x, z, ry, nome, fala) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; E.add(g);
    const wood = lam({ color: 0x4a3a3e });
    const add = (w, h, d, m, px, py, pz) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); g.add(b); return b; };
    add(2.4, 2.2, .1, wood, 0, 1.1, -.3); add(.1, 2.2, .7, wood, -1.2, 1.1, 0); add(.1, 2.2, .7, wood, 1.2, 1.1, 0); add(2.5, .1, .8, wood, 0, 2.2, 0); add(2.5, .14, .8, wood, 0, .07, 0);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.0), basic({ color: 0xffd9a0 })); glow.position.set(0, 1.1, -.24); g.add(glow);
    for (const sy of [.75, 1.4]) add(2.3, .04, .5, lam({ color: 0xdcd0c0 }), 0, sy, -.04);
    const SHC = [0xe8e0d0, 0xc84a52, 0x4a6ab0, 0x2a2a30, 0xe8c24a, 0x8fc8a0];
    for (const [sy, off] of [[.8, 0], [1.45, 0]]) for (let k = 0; k < 4; k++) { const sh = add(.16, .1, .34, lam({ color: SHC[(k + (sy > 1 ? 2 : 0)) % SHC.length] }), -.85 + k * .56 + off, sy + .07, -.04); sh.rotation.y = (rnd() - .5) * .5; }
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.0), basic({ color: 0xaad4e8, transparent: true, opacity: .16, depthWrite: false })); glass.position.set(0, 1.1, .34); g.add(glass);
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .5), basic({ map: E.canvasTex(96, 20, (c, w, h) => { c.fillStyle = '#2f2a34'; c.fillRect(0, 0, w, h); c.fillStyle = '#d8c8a0'; c.font = 'bold 11px monospace'; c.textAlign = 'center'; c.fillText(nome, 48, 14); }) })); sign.position.set(0, 2.5, .05); g.add(sign);
    const volto = new THREE.Mesh(new THREE.PlaneGeometry(.36, .2), basic({ map: E.canvasTex(32, 18, (c, w, h) => { c.fillStyle = '#efe6c8'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a3a3a'; c.font = 'bold 8px monospace'; c.textAlign = 'center'; c.fillText('VOLTO JÁ', 16, 12); }) })); volto.position.set(.7, 1.1, .36); g.add(volto);
    const c = Math.cos(ry), s = Math.sin(ry), hx = Math.abs(c) > .5 ? 1.25 : .45, hz = Math.abs(c) > .5 ? .45 : 1.25; E.solid(x - hx, x + hx, z - hz, z + hz);
    E.interact(E.hitbox(1.6, 1.8, 1.0, x + s * .5, 1.1, z + c * .5), { label: () => S.dlg ? '' : '[E] Olhar a vitrine', act: () => E.say(fala, 4.2) });
    return g;
  }
  vitrine(-7, -20, Math.PI / 2, 'SAPATARIA', '(Todos os pares da vitrine são de um pé só. O esquerdo.)');
  vitrine(8.6, -42, -Math.PI / 2, 'CALÇADOS · FIM DE LINHA', '(Uma etiqueta: “Liquidação eterna”. Os preços são datas.)');
  vitrine(-9, -60, Math.PI / 2, 'PÉ DE ANJO', '(Um cartão: “Volto já”. Não tem poeira aqui, mas o cartão parece velhíssimo.)');

  /* ---------- pegadas que não são suas: chegam até o meio-fio e param ---------- */
  { const fT = E.canvasTex(16, 32, g => { g.fillStyle = 'rgba(70,28,60,.6)'; g.beginPath(); g.ellipse(8, 10, 5.5, 8, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(8, 25, 4.2, 5.5, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; for (let y = 5; y < 16; y += 3) g.fillRect(4, y, 8, 1); });
    const fp = []; const trilhas = [[-15, 6, -1.9, 1.5], [14, -2, 1.9, -7], [-14, -30, -1.9, -29], [15, -52, 1.9, -53], [-15, -78, -8, -80], [-14, -49, -11.5, -61]];
    for (const [x0, z0, x1, z1] of trilhas) { const len = Math.hypot(x1 - x0, z1 - z0), n = Math.floor(len / .62), dx = (x1 - x0) / len, dz = (z1 - z0) / len; for (let i = 0; i <= n; i++) { const sd = i % 2 ? 1 : -1, cx = x0 + dx * i * .62 - dz * .14 * sd, cz = z0 + dz * i * .62 + dx * .14 * sd; fp.push([cx, cz, Math.atan2(-dx, -dz)]); } }
    const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(.2, .42), basic({ map: fT, transparent: true, depthWrite: false }), fp.length), o3 = new THREE.Object3D(); o3.rotation.order = 'YXZ';
    fp.forEach(([x, z, yw], i) => { o3.position.set(x, 0, z); o3.rotation.set(-Math.PI / 2, yw, 0); o3.updateMatrix(); im.setMatrixAt(i, o3.matrix); });
    im.instanceMatrix.needsUpdate = true; im.position.y = .03; E.add(im); }

  /* ---------- o santuário: pedestal, arco, os tênis sagrados ---------- */
  const white = lam({ color: 0xf0ece6 });
  for (const [r, h] of [[1.7, .18], [1.3, .36], [.95, .55]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 16), white); c.position.set(0, h / 2, -88.5); E.add(c); }
  E.circle(0, -88.5, 1.1);
  for (const sx of [-3.2, 3.2]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(.22, .26, 4.3, 10), white); c.position.set(sx, 2.15, -88.5); E.add(c); E.circle(sx, -88.5, .3); }
  box(7.2, .35, .5, white, 0, 4.45, -88.5, { occ: false });
  const shoes = new THREE.Group(); shoes.position.set(0, .55, -88.4); E.add(shoes);
  for (const sx of [-.15, .15]) {
    const sh = new THREE.Group(); sh.position.x = sx; shoes.add(sh);
    const part = (w, h, d, col, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic({ color: col })); m.position.set(px, py, pz); sh.add(m); };
    part(.16, .06, .48, 0xfff7e0, 0, .05, 0); part(.15, .15, .24, 0xffffff, 0, .15, -.11); part(.15, .09, .2, 0xfff2cc, 0, .1, .14); part(.152, .03, .26, 0x9fd8ff, 0, .19, -.1);
  }
  const shoeHalo = halo(0, 1.0, -88.4, 3.4, 0xfff0c0, .85), shoeLight = E.add(new THREE.PointLight(0xffe2a0, 2.4, 18, 1.6)); shoeLight.position.set(0, 2.2, -87.4);
  for (const rx of [0, Math.PI / 2]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 70), basic({ color: 0xffe9b0, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, side: THREE.DoubleSide })); b.position.set(0, 35, -88.5); b.rotation.y = rx; E.add(b); }
  E.interact(E.hitbox(1.6, 1.4, 1.6, 0, .9, -88.4), { label: () => S.dlg || B.on || U.st !== 4 || U.bat !== 'venceu' ? '' : '[E] Os tênis sagrados', act: () => lock(tenis) });
  /* as três lâmpadas do santuário (só enfeite desde a v1.1; antes eram os alvos da vigília) */
  const SL = [];
  for (const [nm, x, z] of [['W', -7.2, -80], ['E', 7.2, -80], ['S', -2.5, -73.6]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(.06, .09, 3.2, 6), poleM); pole.position.set(x, 1.6, z); E.add(pole);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.24, 10, 8), basic({ color: 0xffe9b0 })); bulb.position.set(x, 3.3, z); E.add(bulb);
    SL.push({ nm, pos: new THREE.Vector3(x, 3.3, z), bulb, h: halo(x, 3.3, z, 3.6, 0xffd890, .75) }); E.circle(x, z, .2);
  }

  /* ---------- objetos de cuidado ---------- */
  const OBJS = {};
  function objeto(k, x, y, z, mk, nome, fala) {
    const g = new THREE.Group(); g.position.set(x, y, z); E.add(g); mk(g);
    const h = halo(x, y + .12, z, 1.7, 0xcfe8ff, .7), hit = E.hitbox(.9, .7, .9, x, y + .15, z);
    const o = { g, h, hit, x, z, y, nome, fala };
    E.interact(hit, { label: () => S.dlg || B.on || U.st < 1 || U.obj[k] ? '' : '[E] Pegar: ' + nome, act: () => acha(k) });
    OBJS[k] = o; return o;
  }
  objeto('cad', -5.5, .1, -19, g => { const t = new THREE.Mesh(new THREE.TorusGeometry(.13, .013, 6, 18), basic({ color: 0xffffff })); t.rotation.x = Math.PI / 2; g.add(t); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.CylinderGeometry(.012, .012, .1, 5), basic({ color: 0xcfe8ff })); e.position.set(s * .08, 0, .17); e.rotation.x = Math.PI / 2; g.add(e); } }, 'cadarço abençoado', '(Um cadarço branco, sem um grão de poeira. Quente, como se alguém tivesse acabado de desamarrar.)');
  objeto('esc', 8.23, 1.06, -33, g => { const w = new THREE.Mesh(new THREE.BoxGeometry(.3, .05, .1), lam({ color: 0x8a5a3a })); g.add(w); const b = new THREE.Mesh(new THREE.BoxGeometry(.2, .06, .08), lam({ color: 0xf0e0b0 })); b.position.set(.04, -.05, 0); g.add(b); }, 'escova de cerdas', '(Uma escova de cerdas macias. Cheira a sabão e a domingo.)');
  objeto('cai', -11.4, .13, -61.5, g => { const b = new THREE.Mesh(new THREE.BoxGeometry(.52, .22, .32), lam({ color: 0xe6d9c0 })); g.add(b); const l = new THREE.Mesh(new THREE.BoxGeometry(.55, .06, .35), lam({ color: 0xd8c8a8 })); l.position.y = .13; g.add(l); const r = new THREE.Mesh(new THREE.BoxGeometry(.53, .05, .08), basic({ color: 0xc8202c })); r.position.set(0, .06, .13); g.add(r); }, 'caixa original', '(A caixa original. Ainda tem papel de seda dentro e um recibo de 1997.)');

  /* ---------- marcas de garra do Passarex ---------- */
  const markT = E.canvasTex(32, 32, g => { for (const [c, o] of [['rgba(190,70,120,.55)', 1], ['rgba(36,10,30,.92)', 0]]) { g.strokeStyle = c; g.lineWidth = 2.2; for (const [a, b] of [[6, 4, 14, 28], [13, 3, 21, 29], [20, 4, 27, 27]].map(v => [[v[0] + o, v[1]], [v[2] + o, v[3]]])) { g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); } } });
  const CFG = { mkGap: 9 }, MK = [], NMK = 3;   // v1.8.0: três marcas (eram seis)
  if (U.mk > NMK) U.mk = NMK;   // save antigo com mais marcas já limpas
  let mkIdx = U.mk, mkT = 0, mkMoveT = 14, lampT = 22, whiT = 12, lampDica = false;
  for (let i = 0; i < NMK; i++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), basic({ map: markT, transparent: true, depthWrite: false, opacity: 1 })); m.rotation.x = -Math.PI / 2; m.visible = false; E.add(m);
    const hit = E.hitbox(1.3, .6, 1.3, 0, .3, 0), o = { m, hit, on: false, clean: i < U.mk, fade: 0, x: 0, z: 0 };
    E.interact(hit, { label: () => o.on && !o.clean && !o.fade && !S.dlg ? (U.obj.esc ? '[E] Esfregar a marca' : '[E] Marca de garra') : '', act: () => esfrega(o) });
    MK.push(o);
  }
  const putMark = (o, x, z) => { o.x = x; o.z = z; o.m.position.set(x, .04, z); o.m.rotation.z = (rnd() - .5) * 1.2; o.hit.position.set(x, .3, z); };
  const abertas = () => MK.filter(o => o.on && !o.clean);
  function spawnMark() {
    const o = MK.find(q => !q.on && !q.clean); if (!o) return;
    o.on = true; o.m.visible = true; o.m.material.opacity = 1; o.fade = 0; putMark(o, (rnd() - .5) * 1.9, -22 - mkIdx * 8 - rnd() * 2); mkIdx++;
    E.noiseHit(.12, .05, 700, null, 'bandpass');
  }
  function esfrega(o) {
    if (!U.obj.esc) { E.say('(Preciso de algo para limpar isso. Uma escova, talvez.)', 3); return; }
    if (!o.on || o.clean || o.fade) return;
    o.fade = .01; E.noiseHit(.7, .1, 2200, null, 'bandpass'); E.tone(300, .2, .03, 'triangle');
  }
  /* o Passarex: figura distante que some quando você chega perto */
  const px = E.add(E.sticker(1.75, { sil: true, eyes: true, s: .14 })); px.visible = false;
  const PX = { vis: false, cd: 2, side: 1, falou: false, whi: 14 };
  const frontZ = () => { const a = abertas(); return a.length ? Math.min(...a.map(o => o.z)) - 9 : -30 - mkIdx * 4; };

  /* ---------- personagens ---------- */
  // Marcão da Calçaria: ancestral dos descendentes, desenhado aqui (barba branca, boné, vassoura de calçada)
  const mcv = document.createElement('canvas'); mcv.width = 48; mcv.height = 96;
  { const g = mcv.getContext('2d'); g.imageSmoothingEnabled = false;
    g.fillStyle = '#3d4a66'; g.beginPath(); g.moveTo(10, 94); g.lineTo(14, 36); g.lineTo(34, 36); g.lineTo(38, 94); g.fill(); g.fillStyle = '#5b6e94'; g.fillRect(22, 40, 4, 52);
    g.fillStyle = '#f4f4f0'; g.fillRect(12, 91, 10, 5); g.fillRect(26, 91, 10, 5);
    g.fillStyle = '#e8b896'; g.beginPath(); g.arc(24, 22, 10, 0, 7); g.fill();
    g.fillStyle = '#f2f2ee'; g.beginPath(); g.moveTo(14, 24); g.lineTo(34, 24); g.lineTo(30, 52); g.lineTo(24, 58); g.lineTo(18, 52); g.fill();
    g.fillStyle = '#2d3a52'; g.fillRect(13, 10, 22, 6); g.fillRect(10, 15, 17, 3);
    g.fillStyle = '#e8b896'; g.fillRect(21, 24, 6, 5); g.fillStyle = '#f2f2ee'; g.fillRect(16, 19, 6, 2); g.fillRect(26, 19, 6, 2); g.fillStyle = '#1a1a22'; g.fillRect(18, 21, 3, 2); g.fillRect(28, 21, 3, 2);
    g.fillStyle = '#8a6a3a'; g.fillRect(41, 22, 2, 70); g.fillStyle = '#e0c878'; g.beginPath(); g.moveTo(37, 94); g.lineTo(47, 94); g.lineTo(45, 82); g.lineTo(39, 82); g.fill();
    g.fillStyle = '#e8b896'; g.fillRect(36, 56, 6, 5); }
  try { E.retrato.registra('MARCÃO DA CALÇARIA', mcv, { cor: '#ffe9a8' }); E.retrato.apelido('FUNGURURURURURUSUSUSUUP', 'uperFleguis', '#9fd8ff'); } catch (e) {}
  const marcao = new THREE.Group(); { const mm = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.1), basic({ map: E.texFrom(mcv), transparent: true, alphaTest: .5, side: THREE.DoubleSide })); mm.position.y = 1.05; marcao.add(mm); }
  marcao.position.set(2.9, 0, 2.5); E.add(marcao); L.billboards.push(marcao); const marcC = E.circle(2.9, 2.5, .4);
  E.interact(E.hitbox(1.5, 2.2, 1.5, 0, 1.1, 0, marcao.parent && marcao), { label: () => S.dlg || B.on ? '' : '[E] Falar com o Marcão', act: () => lock(falaMarcao) });
  const fungu = E.add(E.club('uperFleguis', 1.8)); fungu.position.set(-2.3, 0, -86.2); E.circle(-2.3, -86.2, .5);
  const zz = new THREE.Group(); { const zm = new THREE.Mesh(new THREE.PlaneGeometry(.7, .4), basic({ map: E.canvasTex(32, 18, g => { g.fillStyle = '#cfe8ff'; g.font = 'bold 12px monospace'; g.fillText('z z Z', 2, 14); }), transparent: true, alphaTest: .5 })); zz.add(zm); }
  zz.position.set(-2.3, 2.15, -86.2); zz.visible = false; E.add(zz); L.billboards.push(zz);
  E.interact(E.hitbox(1.4, 2.2, 1.4, -2.3, 1.1, -86.2), { label: () => S.dlg || B.on || U.st < 1 || fechada() ? '' : U.bat === 'venceu' ? '[E] Ela dorme. Deixe dormir.' : '[E] Falar com a Upper Flégui', act: () => lock(falaFungu) });
  const acero = E.add(E.club('acerolito', .85)); const acC = E.circle(4.9, -33.5, .3);
  const acHit = E.hitbox(1, 1.4, 1, 0, .7, 0); E.interact(acHit, { label: () => S.dlg || B.on || U.acero === 'mandou' || !acero.visible ? '' : '[E] Falar com o Acerolito Descalço', act: () => lock(falaAcero) });
  function atores() {
    const a = U.acero, st = U.st;
    let pos = [4.9, -33.5], vis = true;
    if (a === 'mandou') vis = false;
    else if (a === 'ajudou' && st >= 3) pos = [6.3, -77];
    else if (a === 'deixou') { if (st < 3) vis = false; else pos = st >= 4 ? [.9, -88.9] : [3.5, -91.2]; }
    acero.visible = vis; acero.position.set(pos[0], 0, pos[1]); acHit.position.set(pos[0], .7, pos[1]); acC.x = pos[0]; acC.z = pos[1]; acC.r = vis ? .3 : 0;
    marcao.position.set(...(st >= 4 ? [4.3, 0, -77.4] : [2.9, 0, 2.5])); marcC.x = marcao.position.x; marcC.z = marcao.position.z;
    zz.visible = st >= 4 && U.bat === 'venceu';
    for (const k in OBJS) { const o = OBJS[k], v = st >= 1 && !U.obj[k]; o.g.visible = v; o.h.visible = v; }
  }
  for (const g of [marcao, fungu, acero, zz, px]) g.userData.semGorro = true;   // dreamcore: ninguém de gorro de Natal
  atores();

  /* ---------- progresso ---------- */
  const nObj = () => (U.obj.cad ? 1 : 0) + (U.obj.esc ? 1 : 0) + (U.obj.cai ? 1 : 0);
  function setSt(n) { U.st = n; atores(); E.save({ pos: curPos() }); }
  let busy = false, retomou = !((U.st === 1 && U.obj.cad && U.obj.esc && U.obj.cai) || (U.st === 2 && U.mk >= NMK));   // false: o save parou entre duas etapas
  const lock = async fn => { if (busy || S.dlg) return; busy = true; try { await fn(); } catch (e) { console.error('upperflags', e); } finally { busy = false; } };
  async function acha(k) {
    if (U.st < 1 || U.obj[k]) return;
    const o = OBJS[k]; U.obj[k] = 1; o.g.visible = false; o.h.visible = false; E.unInteract(o.hit);
    E.sfx && E.sfx.chime && E.sfx.chime(); E.toast('Objeto de cuidado<small>' + o.nome + ' · ' + nObj() + '/3</small>'); E.say(o.fala, 4.5);
    if (nObj() >= 3) {
      await new Promise(r => E.later(2.2, r));
      await E.conversa([['VOCÊ', '(Cadarço, escova e caixa. Os três.)'], ['VOCÊ', '(Agora as marcas. Se é que elas existem.)']]);
      E.whistle(.05, { pan: -.3 }); E.later(1.2, () => E.say('(Alguém assobiou, de longe. Duas notas: uma sobe, a outra desce.)', 4));
      setSt(2); mkT = 3;
    } else E.save({ pos: curPos() });
  }
  function fimMarcas() {
    PX.vis = false; px.visible = false; MK.forEach(o => o.hit.visible = false);
    E.later(1, async () => {
      await E.conversa([['VOCÊ', '(Limpa. Impecável. É estranho como isso me dá medo.)'], ['VOCÊ', '(O santuário deve estar logo ali, no fim da calçada.)']]);
      setSt(3); E.toast('A calçada está limpa<small>siga até o santuário</small>');
    });
  }

  /* ---------- conversas ---------- */
  async function promessa() {
    const i = await E.choice('Prometer ao Marcão que vai guardar os tênis sem tocar?', ['Prometo. Sem tocar.', 'Não prometo nada.'], 1, 25);
    if (i === 0) {
      U.prom = 1; E.decide('upper_promessa', 2, 'upper');
      await E.conversa([['MARCÃO DA CALÇARIA', 'Palavra de descendente pesa mais que concreto. Prossegui, meus descendentes.', '#ffe9a8']]);
    } else {
      U.prom = 0; E.decide('upper_promessa', -1, 'upper');
      await E.conversa([['MARCÃO DA CALÇARIA', 'Honesto. Isso eu respeito. Mas vou observar.', '#ffe9a8'], ['VOCÊ', '(Ele não piscou. Acho que ele nunca pisca.)']]);
    }
  }
  async function falaMarcao() {
    const st = U.st;
    if (st === 0) {
      await E.conversa([
        ['MARCÃO DA CALÇARIA', 'Pare, caminhante. Os pés primeiro: estão limpos? Ótimo. A calçada agradece.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'Eu sou o Marcão da Calçaria. Ancestral dos descendentes, guardião desta calçada e porteiro de ninguém.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'No fim dela repousam as uper fléguis. Tênis sagrados. Ninguém ousa tocar.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'Há três objetos de cuidado espalhados pelo campo: um cadarço abençoado, uma escova de cerdas e a caixa original. Traga-os.', '#ffe9a8'],
        ['MARCÃO DA CALÇARIA', 'E há marcas. Garras. Alguém passa por aqui sem fazer barulho, mas fazendo marca.', '#ffe9a8'],
      ]);
      await promessa(); ver('marcao'); setSt(1);
    } else if (st === 1) {
      await E.conversa([['MARCÃO DA CALÇARIA', 'Cadarço, escova, caixa. A calçada não se limpa sozinha, e eu não saio daqui.', '#ffe9a8'], ['VOCÊ', '(Ele não sai daqui. Anotado.)']]);
    } else if (st === 2) {
      await E.conversa([['MARCÃO DA CALÇARIA', 'As marcas, caminhante. Só a escova resolve. Esfregue com respeito.', '#ffe9a8'], ['MARCÃO DA CALÇARIA', 'E não corra atrás de quem assobia. Ele é feito para você correr.', '#ffe9a8']]);
    } else if (st === 3) {
      await E.conversa([['MARCÃO DA CALÇARIA', 'A calçada está limpa. Vá ao santuário. A vigília é curta, mas o olhar é longo.', '#ffe9a8']]);
      E.say('(Ele aponta o santuário com a vassoura. A Upper Flégui espera por uma prova de força, não de olhar.)', 4);
    } else {
      await E.conversa([['MARCÃO DA CALÇARIA', 'Eu nunca olho para os tênis. É o que mantém a calçada limpa. Decida, descendente.', '#ffe9a8']]);
    }
  }
  async function falaAcero() {
    const a = U.acero;
    if (!a) {
      await E.conversa([
        ['ACEROLITO DESCALÇO', 'Que isso? Uma calçada tão limpa que eu nem ousei pisar. Fiquei aqui na grama, descalço.', '#ffd23a'],
        ['ACEROLITO DESCALÇO', 'Meu par foi embora sozinho. Andou, andou e sumiu pelo campo. Tênis tem dessas.', '#ffd23a'],
        ['ACEROLITO DESCALÇO', 'Lá no fim tem um par brilhando. Eu só queria encostar. Um dedinho. Só pra saber se é macio.', '#ffd23a'],
        ['ACEROLITO DESCALÇO', 'O senhor de barba disse que ninguém ousa. Eu sou ninguém. Então eu posso, né?', '#ffd23a', { anim: 'pulo' }],
      ]);
      const i = await E.choice('O Acerolito Descalço quer encostar nos tênis sagrados.', ['Dar a ele outro par, da vitrine', 'Mandar embora', 'Deixar encostar nos tênis'], 0, 25);
      if (i === 0) {
        U.acero = 'ajudou'; E.decide('upper_acerolito', 1, 'upper');
        await E.conversa([
          ['VOCÊ', '(Numa vitrine perto daqui tem um par velho, do tamanho dele. Pego emprestado do abandono.)'],
          ['ACEROLITO DESCALÇO', 'Que isso? É um par! Pra mim? Ele é meio murcho. Eu amei.', '#ffd23a', { anim: 'pulo', ico: '!' }],
          ['ACEROLITO DESCALÇO', 'Vou andar atrás de você, bem longe, bem na grama. Obrigado!', '#ffd23a'],
        ]);
      } else if (i === 1) {
        U.acero = 'mandou'; E.decide('upper_acerolito', -1, 'upper');
        await E.conversa([
          ['VOCÊ', 'Não dá. Vai pra casa.'],
          ['ACEROLITO DESCALÇO', 'Que isso? Tá bom. Eu vou. Mas descalço eu volto.', '#ffd23a', { anim: 'treme' }],
        ]);
      } else {
        U.acero = 'deixou'; E.decide('upper_acerolito', -2, 'upper');
        await E.conversa([
          ['VOCÊ', 'Só um dedinho. Mas depressa.'],
          ['ACEROLITO DESCALÇO', 'Que isso?! Maravilha! Corro na frente. Eu aviso se for macio.', '#ffd23a', { anim: 'pulo', ico: '!' }],
        ]);
      }
      atores(); E.save({ pos: curPos() });
    } else if (a === 'ajudou') {
      await E.conversa([['ACEROLITO DESCALÇO', 'Que isso? Meus pés estão vestidos! De longe os tênis brilham mais bonito. Os meus são murchos, mas são meus.', '#ffd23a']]);
    } else if (a === 'deixou') {
      await E.conversa([['ACEROLITO DESCALÇO', 'Estou na frente. Não conta pra Ela.', '#ffd23a']]);
    }
  }
  const fechada = () => U.st >= 5 || U.bat === 'fugiu';   // depois do desfecho/fuga a Upper Flégui não conversa nem luta de novo
  async function falaFungu() {
    if (fechada()) return;
    if (U.bat === 'venceu') { E.say('(Ela dorme. Deixe dormir.)', 2.5); return; }
    if (U.st < 3) {
      await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Ainda tem calçada suja lá atrás. Volte quando estiver limpa. Eu sou orgulhosa, não louca.', '#9fd8ff']]);
      return;
    }
    if (!U.intro) {
      await E.conversa([
        ['FUNGURURURURURUSUSUSUUP', 'PARE. Não chegue mais perto sem se apresentar. Eu sou Fungurururururusususuup, a Upper Flégui. Guardiã. Dona. Conhecida.', '#9fd8ff', { anim: 'susto', ico: '!' }],
        ['VOCÊ', 'Fungurururu... o quê?'],
        ['FUNGURURURURURUSUSUSUUP', 'Fungurururururusususuup. Três vezes seguidas e eu viro lenda. Mas ninguém tem coragem.', '#9fd8ff'],
        ['FUNGURURURURURUSUSUSUUP', 'Estes tênis são meus. Quer dizer: são de quem atravessou sem olhar para trás. Quer dizer: são meus.', '#9fd8ff'],
        ['FUNGURURURURURUSUSUSUUP', 'O Assobiador vem de noite. Ele se alimenta de susto e de atenção. Dê a atenção certa e ele passa fome.', '#9fd8ff'],
      ]);
      U.intro = 1; ver('fungu'); E.save({ pos: curPos() });
      E.say('(Ela cruza os braços e ergue o queixo. Quer ver força de verdade, não conversa. Meu passarinho já está no meu ombro.)', 5);
    }
    for (;;) {
      const i = await E.choice('A Upper Flégui espera.', ['Desafiar a Upper Flégui (batalha)', 'Perguntar sobre os tênis', 'Chamar pelo nome: Fungurururururusususuup', 'Agora não'], 3, 30);
      if (i === 0) {
        await comecaBatalha(); return;
      } else if (i === 1) {
        await E.conversa([
          ['FUNGURURURURURUSUSUSUUP', 'Foram costurados na noite do primeiro assobio. Uma noite inteira de caminhada sem olhar para trás. Eu só segurei.', '#9fd8ff'],
          ['VOCÊ', 'Por que o Assobiador quer os tênis?'],
          ['FUNGURURURURURUSUSUSUUP', 'Ele não consegue andar sem deixar marca. Inveja quem passa e não deixa rastro. Cada marca dele é um recado: eu estive aqui.', '#9fd8ff'],
          ['FUNGURURURURURUSUSUSUUP', 'Ninguém responde. Por isso ele volta.', '#9fd8ff'],
        ]);
      } else if (i === 2) {
        const n = ++U.fungu; E.save({ pos: curPos() });
        if (U.egg) await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Já ouvi o suficiente por hoje. Eu me emocionei. Meu nariz está em recuperação.', '#9fd8ff']]);
        else if (n === 1) await E.conversa([['VOCÊ', 'Fungurururururusususuup.'], ['FUNGURURURURURUSUSUSUUP', 'Uma. Eu gostei. Continue.', '#9fd8ff', { anim: 'pulo' }]]);
        else if (n === 2) await E.conversa([['VOCÊ', 'Fungurururururusususuup!'], ['FUNGURURURURURUSUSUSUUP', 'Duas. Meu nariz coçou. Isso nunca falha. Mais uma, se for capaz.', '#9fd8ff', { anim: 'treme' }]]);
        else { await E.conversa([['VOCÊ', 'FUNGURURURURURUSUSUSUUP!'], ['FUNGURURURURURUSUSUSUUP', 'TRÊS! ELE DISSE TRÊS! Eu viro lenda! Chovam caixas!', '#9fd8ff', { anim: 'susto', ico: '!' }]]); U.egg = 1; ovo(); E.save({ pos: curPos() }); await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Foi sem querer querendo. Não conta pra ninguém. Conta pra todo mundo.', '#9fd8ff']]); }
      } else return;
    }
  }

  /* easter egg: chuva de caixas de sapato e postes rosa */
  const chuva = []; let eggT = 0;
  function ovo() {
    eggT = 12; E.glitchText('SUUUUP!', .8); E.sfx && E.sfx.chime && E.sfx.chime();
    [523, 659, 784, 1047, 1319].forEach((f, i) => E.tone(f, .5, .06, 'triangle', null, i * .12));
    const g = new THREE.BoxGeometry(.56, .3, .38);
    for (let i = 0; i < 20; i++) { const m = new THREE.Mesh(g, lam({ color: new THREE.Color(CAIXA_C[i % CAIXA_C.length]) })); m.position.set(PC.x + (rnd() - .5) * 11, 9 + rnd() * 14, PC.z + (rnd() - .5) * 9); m.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); E.add(m); chuva.push({ m, v: 0, t: 0, pouso: false }); }
  }

  /* ---------- a batalha por turnos (v1.1): o passarinho de dicas contra a Upper Flégui ---------- */
  // Um canvas 426×240 (PS1/VHS) entra em #wrap antes do #hud: o menu é o E.choice de sempre (teclado 1-5, toque e controle) e fica por cima.
  // Tudo anda a partir do L.update (a pausa congela a luta). As regras são as funções puras do topo do arquivo (turno/escolheUpper).
  const W = 426, H = 240, BP = { x: 112, y: 172 }, UP = { x: 330, y: 108 };
  const B = { on: false, s: null, tw: [], parts: [], t: 0, menu: '' };
  const clamp01 = k => Math.max(0, Math.min(1, k)), ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, lerp = (a, b, k) => a + (b - a) * k;
  const tween = (d, fn) => new Promise(r => B.tw.push({ t: 0, d, fn, r }));
  const espera = d => tween(d, null);
  const part = o => { const p = Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 1, tipo: 'faisca', c: '#fff', s: 2, txt: '', rot: 0, vr: 0 }, o); p.max = p.life; B.parts.push(p); return p; };
  const NOME_P = 'O passarinho', NOME_U = 'A Upper Flégui';
  const sfx = {
    msg: () => E.tone(880, .03, .018, 'square'),
    bicada: () => { E.noiseHit(.07, .22, 2600, null, 'highpass'); E.tone(420, .12, .06, 'square', null, 0, 0, 160); },
    assobio: () => { E.whistle && E.whistle(.06, { pitch: 1.3 }); E.tone(900, .4, .04, 'sine', null, 0, 0, 1500); E.tone(1200, .35, .03, 'sine', null, .15, 0, 1800); },
    sobe: () => E.tone(260, .28, .05, 'triangle', null, 0, 0, 900),
    desce: () => { E.tone(1100, .22, .07, 'sawtooth', null, 0, 0, 120); E.noiseHit(.2, .1, 1500, null, 'bandpass'); },
    impacto: f => { E.noiseHit(.22, .3 * f, 700); E.tone(120, .22, .1 * f, 'square', null, 0, 0, 50); },
    erra: () => E.noiseHit(.22, .12, 1800, null, 'bandpass'),
    arrepio: () => [523, 659, 784, 1047].forEach((f, i) => E.tone(f, .25, .04, 'triangle', null, i * .07)),
    cura: () => { E.sfx && E.sfx.chime && E.sfx.chime(); E.tone(660, .18, .04, 'triangle', null, 0, 0, 990); },
    tenis: () => { E.noiseHit(.35, .12, 1200, null, 'bandpass'); E.tone(300, .35, .04, 'sawtooth', null, 0, 0, 700); },
    caixa: () => { E.noiseHit(.12, .22, 500); E.tone(150, .1, .06, 'square', null, 0, 0, 90); },
    grito: () => { E.tone(220, .7, .07, 'sawtooth', null, 0, 0, 880); E.tone(223, .7, .05, 'square', null, 0, 0, 890); E.noiseHit(.6, .16, 2000, null, 'bandpass'); },
    orgulho: () => [196, 247, 294, 392].forEach((f, i) => E.tone(f, .3, .05, 'triangle', null, i * .09)),
    forte: () => { E.tone(70, .9, .1, 'sawtooth', null, 0, 0, 40); E.noiseHit(.7, .18, 300); },
    alerta: () => { E.tone(440, .12, .05, 'square'); E.tone(330, .2, .05, 'square', null, .14); },
    furia: () => { E.tone(130, .8, .08, 'sawtooth', null, 0, 0, 520); E.noiseHit(.5, .2, 900, null, 'bandpass'); },
    vitoria: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => E.tone(f, i === 5 ? .7 : .2, .06, 'square', null, i * .15)),
    derrota: () => [392, 330, 262, 196].forEach((f, i) => E.tone(f, .35, .06, 'triangle', null, i * .22)),
    fuga: () => { for (let i = 0; i < 8; i++) L.events.push({ at: L.t + i * .09, fn: () => E.noiseHit(.05, .14, 600 + (i % 2) * 150, null, 'bandpass') }); },
    entra: () => [330, 392, 494, 659, 784].forEach((f, i) => E.tone(f, .16, .05, 'square', null, i * .08)),
  };
  /* ---- cenário (desenhado uma vez) ---- */
  function fundo() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const sky = g.createLinearGradient(0, 0, 0, 124); sky.addColorStop(0, '#120c2a'); sky.addColorStop(.55, '#4a2c6a'); sky.addColorStop(1, '#c4688a');
    g.fillStyle = sky; g.fillRect(0, 0, W, 124);
    for (let i = 0; i < 80; i++) { g.fillStyle = '#e8e0ff'; g.globalAlpha = .35 + (i % 4) * .15; g.fillRect((i * 97 + 13) % W, (i * 53) % 96, 1, 1); } g.globalAlpha = 1;
    g.fillStyle = '#e8ecff'; g.beginPath(); g.arc(58, 36, 13, 0, 7); g.fill(); g.fillStyle = '#c4cbea'; g.fillRect(52, 31, 4, 3); g.fillRect(61, 40, 3, 3);
    g.fillStyle = '#2a1a42';   // silhueta de altares de caixas no horizonte
    for (const [x, n] of [[20, 3], [96, 4], [150, 2], [276, 3], [352, 4], [404, 2]]) for (let r = 0; r < n; r++) for (let k = 0; k < n - r; k++) g.fillRect(x + (k - (n - r) / 2) * 11 + 6, 118 - (r + 1) * 6, 10, 5);
    g.fillRect(0, 121, W, 5);
    const ch = g.createLinearGradient(0, 124, 0, H); ch.addColorStop(0, '#c07c9c'); ch.addColorStop(1, '#6a4068'); g.fillStyle = ch; g.fillRect(0, 124, W, H - 124);
    g.fillStyle = '#ece6e8'; g.beginPath(); g.moveTo(203, 124); g.lineTo(223, 124); g.lineTo(392, H); g.lineTo(34, H); g.fill();   // a calçada, em perspectiva
    g.strokeStyle = 'rgba(90,70,100,.4)'; g.lineWidth = 1;
    for (let i = 1; i < 8; i++) { const y = 124 + Math.pow(i / 8, 1.8) * (H - 124); g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(213 + i * 4, 124); g.lineTo(213 + i * 52, H); g.stroke(); }
    g.fillStyle = 'rgba(40,24,50,.55)'; g.fillRect(0, 124, 203, 1); g.fillRect(223, 124, W - 223, 1);
    for (const [x, y, s] of [[176, 128, 1], [250, 128, 1], [150, 138, 1.4], [276, 138, 1.4]]) { g.fillStyle = '#3c3a4c'; g.fillRect(x, y - 16 * s, 1.5 * s, 16 * s); g.fillStyle = '#ffe9b0'; g.fillRect(x - 1 * s, y - 19 * s, 4 * s, 3 * s); g.globalAlpha = .25; g.fillRect(x - 4 * s, y - 22 * s, 10 * s, 9 * s); g.globalAlpha = 1; }
    return c;
  }
  function vinheta() {
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const r = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .62); r.addColorStop(0, 'rgba(0,0,0,0)'); r.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = r; g.fillRect(0, 0, W, H);
    return c;
  }
  /* ---- desenho ---- */
  const elipse = (g, x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  const plat = (g, x, y, rx, ry) => { elipse(g, x, y + 3, rx, ry, '#8a6a88'); elipse(g, x, y, rx, ry, '#f4eff0'); elipse(g, x, y, rx - 5, ry - 2, '#e0d8dc'); };
  const caixaHud = (g, x, y, w, h, c) => { g.fillStyle = 'rgba(10,8,20,.88)'; g.fillRect(x, y, w, h); g.strokeStyle = c; g.lineWidth = 1; g.strokeRect(x + .5, y + .5, w - 1, h - 1); };
  const barra = (g, x, y, w, k) => { g.fillStyle = '#2a2433'; g.fillRect(x, y, w, 7); g.fillStyle = k > .5 ? '#5ad46a' : k > .25 ? '#e8c43a' : '#e8483a'; g.fillRect(x, y, Math.round(w * clamp01(k)), 7); g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x, y, Math.round(w * clamp01(k)), 2); g.strokeStyle = '#000'; g.strokeRect(x - .5, y - .5, w + 1, 8); };
  const chip = (g, x, y, t, c) => { g.font = '11px VT323, monospace'; const w = Math.ceil(g.measureText(t).width) + 6; g.fillStyle = c; g.fillRect(x, y, w, 10); g.fillStyle = '#10081a'; g.fillText(t, x + 3, y + 8); return w + 2; };
  function desenha() {
    const g = B.g, s = B.s; g.imageSmoothingEnabled = false;
    const sk = B.shake > 0 ? Math.min(1, B.shake * 3) * 6 * E.calma() : 0, sx = Math.round((Math.random() - .5) * sk), sy = Math.round((Math.random() - .5) * sk);
    g.save(); g.translate(sx, sy); g.drawImage(B.bg, 0, 0);
    if (s && s.furia) { g.fillStyle = 'rgba(200,30,60,.16)'; g.fillRect(0, 0, W, 124); }
    plat(g, BP.x, BP.y + 3, 78, 11); plat(g, UP.x, UP.y + 2, 62, 9);
    if (B.faixa > 0) { const k = B.faixa; g.fillStyle = 'rgba(255,255,255,.85)'; g.beginPath(); g.moveTo(UP.x - 14, UP.y); g.lineTo(UP.x + 14, UP.y); g.lineTo(lerp(UP.x, BP.x, k) + 40, lerp(UP.y, BP.y, k)); g.lineTo(lerp(UP.x, BP.x, k) - 40, lerp(UP.y, BP.y, k)); g.fill(); }
    // Upper Flégui
    const ci = B.ci;
    if (ci && ci.img.complete && ci.img.naturalWidth) {
      const hh = 86 * B.us * (1 + .015 * Math.sin(B.t * 3)), ww = hh * ci.aspect, blink = B.uf > 0 && Math.floor(B.t * 24) % 2;
      g.save(); g.globalAlpha = B.uvis * (blink ? .25 : 1); g.drawImage(ci.img, Math.round(UP.x + B.ux - ww / 2), Math.round(UP.y + B.uy - hh + 5), Math.round(ww), Math.round(hh)); g.restore();
      if (B.tell) { g.fillStyle = 'rgba(255,60,60,' + (.12 + .1 * Math.sin(B.t * 12)) + ')'; g.fillRect(UP.x - 60, UP.y - 96, 120, 100); }
    }
    // passarinho
    { const bg = B.bc.getContext('2d'); desenhaPassaro(bg, E.passaro ? E.passaro.atual() : { c: ['#ffd94a', '#f2a81d', '#e8762a', '#222222', '#fff0aa'] }, Math.floor(B.t * 5) % 2);
      const blink = B.bf > 0 && Math.floor(B.t * 24) % 2;
      g.save(); g.translate(Math.round(BP.x + B.bx), Math.round(BP.y + B.by - 27 + Math.sin(B.t * 4) * 2)); g.rotate(B.brot); g.scale((B.bflip ? -1 : 1) * B.bs, B.bs); g.globalAlpha = B.bvis * (blink ? .25 : 1);
      g.drawImage(B.bc, -40, -40, 80, 80); g.restore(); }
    // partículas
    for (const p of B.parts) {
      const a = clamp01(p.life / p.max); g.save(); g.globalAlpha = p.tipo === 'caixa' || p.tipo === 'tenis' || p.tipo === 'goiaba' ? 1 : Math.min(1, a * 1.6);
      if (p.tipo === 'faisca') { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
      else if (p.tipo === 'num' || p.tipo === 'txt') { g.font = (p.tipo === 'num' ? 22 : 15) + 'px VT323, monospace'; g.textAlign = 'center'; g.lineWidth = 3; g.strokeStyle = '#000'; g.strokeText(p.txt, p.x, p.y); g.fillStyle = p.c; g.fillText(p.txt, p.x, p.y); }
      else if (p.tipo === 'nota') { g.fillStyle = p.c; g.fillRect(Math.round(p.x), Math.round(p.y), 5, 4); g.fillRect(Math.round(p.x) + 4, Math.round(p.y) - 8, 1, 10); g.fillRect(Math.round(p.x) + 4, Math.round(p.y) - 8, 4, 2); }
      else if (p.tipo === 'pena') { g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = p.c; g.fillRect(-1, -4, 3, 8); }
      else if (p.tipo === 'caixa') { g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#c8b090'; g.fillRect(-9, -6, 18, 12); g.fillStyle = '#e8dcc0'; g.fillRect(-10, -7, 20, 3); g.fillStyle = '#c8302c'; g.fillRect(-9, 0, 18, 2); }
      else if (p.tipo === 'tenis') { g.translate(p.x, p.y); g.rotate(p.rot); g.fillStyle = '#f4f0e8'; g.fillRect(-9, -4, 18, 8); g.fillStyle = '#c8302c'; g.fillRect(4, -4, 5, 8); g.fillStyle = '#3a8ad8'; g.fillRect(-9, 2, 18, 2); g.fillStyle = '#222'; g.fillRect(-9, 4, 18, 2); }
      else if (p.tipo === 'goiaba') { g.fillStyle = '#e8708a'; g.beginPath(); g.arc(p.x, p.y, 6, 0, 7); g.fill(); g.fillStyle = '#7ad47a'; g.fillRect(p.x - 1, p.y - 8, 3, 3); }
      else if (p.tipo === 'anel') { g.strokeStyle = p.c; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, (1 - a) * p.s, 0, 7); g.stroke(); }
      else if (p.tipo === 'estrela') { g.fillStyle = p.c; g.fillRect(Math.round(p.x) - 3, Math.round(p.y), 7, 1); g.fillRect(Math.round(p.x), Math.round(p.y) - 3, 1, 7); }
      g.restore();
    }
    if (B.big && B.big.t > 0) { g.font = '40px VT323, monospace'; g.textAlign = 'center'; g.lineWidth = 4; g.strokeStyle = '#000'; const o = (Math.random() - .5) * 6; g.strokeText(B.big.txt, W / 2 + o, 100); g.fillStyle = '#ff5a7a'; g.fillText(B.big.txt, W / 2 + o - 2, 100); g.fillStyle = 'rgba(40,220,255,.8)'; g.fillText(B.big.txt, W / 2 + o + 2, 100); }
    g.restore();
    // painéis de vida
    if (s) {
      g.textAlign = 'left'; g.lineWidth = 1;
      caixaHud(g, 6, 4, 176, 32, '#ff9ab0'); g.font = '15px VT323, monospace'; g.fillStyle = '#ffd0dc'; g.fillText('UPPER FLÉGUI', 12, 16); g.font = '11px VT323, monospace'; g.fillStyle = '#ffe9a8'; g.fillText('PV', 12, 31); barra(g, 28, 25, 148, B.hp[1] / s.uhpMax);
      let cx = 8; if (s.furia) cx += chip(g, cx, 38, 'FÚRIA', '#ff6a7a'); if (s.u.desfoca) cx += chip(g, cx, 38, 'DESFOCADA', '#cfe8ff'); if (s.u.firme) cx += chip(g, cx, 38, 'FIRME', '#e8c43a');
      caixaHud(g, 6, 52, 176, 44, '#ffe9a8'); g.font = '15px VT323, monospace'; g.fillStyle = '#fff6d8'; g.fillText('SEU PASSARINHO', 12, 64); g.font = '11px VT323, monospace'; g.fillStyle = '#ffe9a8'; g.fillText('PV', 12, 79); barra(g, 28, 73, 148, B.hp[0] / s.hpMax);
      g.fillStyle = '#fff6d8'; g.fillText(Math.round(B.hp[0]) + '/' + s.hpMax, 12, 91); g.fillStyle = '#ff9ab0'; g.fillText('GOIABAS', 100, 91); g.fillStyle = '#fff6d8'; g.fillText(String(s.goi), 146, 91);
      cx = 8; if (s.p.guarda) cx += chip(g, cx, 98, 'GUARDA', '#9fd8ff'); if (s.p.assusta) cx += chip(g, cx, 98, 'ASSUSTADO', '#c8a0ff'); if (s.p.foco) cx += chip(g, cx, 98, 'FOCO', '#e8c43a');
      if (B.dica) { g.textAlign = 'center'; g.font = '12px VT323, monospace'; g.fillStyle = '#ffd94a'; g.fillText('VAI USAR', UP.x, 9); g.font = '15px VT323, monospace'; g.fillStyle = '#fff6d8'; g.fillText(B.dica, UP.x, 20); g.textAlign = 'left'; }
      if (B.tell) { g.textAlign = 'center'; g.font = '26px VT323, monospace'; g.fillStyle = Math.floor(B.t * 6) % 2 ? '#ff5a5a' : '#ffe9a8'; g.fillText('!!', UP.x + 52, 40); g.textAlign = 'left'; }
    }
    g.drawImage(B.vig, 0, 0);
    if (B.glitch > 0) for (let i = 0; i < 3; i++) { const y = Math.floor(Math.random() * (H - 16)), h = 4 + Math.floor(Math.random() * 12), dx = Math.round((Math.random() - .5) * 18); g.drawImage(B.cv, 0, y, W, h, dx, y, W, h); }
    else if (Math.floor(B.t * 1.3) % 9 === 8 && (B.t * 1.3) % 1 < .12) { const y = Math.floor((B.t * 97) % (H - 6)); g.drawImage(B.cv, 0, y, W, 3, 3, y, W, 3); }   // fita gasta: faixa que escorrega de vez em quando
    if (B.wipe > 0) { g.fillStyle = '#000'; for (let i = 0; i < 12; i++) g.fillRect(0, i * 20, W, Math.ceil(20 * clamp01(B.wipe * 1.3 - (i % 2 ? .15 : 0)))); }
  }
  function batalhaTick(dt) {
    if (!B.on) return;
    B.t += dt;
    for (const t of B.tw.slice()) { t.t += dt; if (t.fn) t.fn(clamp01(t.t / t.d)); if (t.t >= t.d) { B.tw.splice(B.tw.indexOf(t), 1); t.r(); } }
    for (const p of B.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.rot += p.vr * dt; p.life -= dt; }
    B.parts = B.parts.filter(p => p.life > 0);
    B.shake -= dt; B.bf -= dt; B.uf -= dt; B.glitch -= dt; if (B.big) B.big.t -= dt;
    for (let i = 0; i < 2; i++) { const d = B.hpT[i] - B.hp[i]; B.hp[i] += Math.sign(d) * Math.min(Math.abs(d), dt * 45); }
    desenha();
  }
  /* ---- montagem e saída ---- */
  function entra() {
    const root = document.createElement('div'); root.id = 'batalhaUF';
    root.innerHTML = `<style>
      #batalhaUF{position:absolute;inset:0;background:#000;overflow:hidden}
      #batalhaUF canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;object-fit:contain}
      #batalhaUF canvas.fora{object-fit:cover;filter:blur(1.6vmin) brightness(.45);transform:scale(1.06)}   /* v1.7.2: em tela que não é 16:9 o cenário continua, desfocado, em volta da luta */
      #batalhaUF::after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.2) 0 1px,transparent 1px 3px)}
      #batalhaUF .msg{position:absolute;left:max(1.4%,env(safe-area-inset-left));bottom:max(2.4%,env(safe-area-inset-bottom));width:60%;height:21%;box-sizing:border-box;padding:.4em .9em;background:rgba(10,8,20,.9);border:.5vmin solid #ffe9a8;color:#fff6d8;font:4vmin/1.1 'VT323',monospace;display:flex;align-items:center;text-shadow:1px 1px #000}
      body.touch #batalhaUF .msg{width:min(43%,calc(100% - min(56%,380px) - 28px - env(safe-area-inset-left) - env(safe-area-inset-right)))}
      body.batalhaUF #prompt,body.batalhaUF #cross,body.batalhaUF #hkey,body.batalhaUF #obj,body.batalhaUF #objFx,body.batalhaUF #sub,body.batalhaUF #toast,body.batalhaUF #tl,body.batalhaUF #bl,body.batalhaUF #saved{display:none!important}
      body.batalhaUF #choice{left:auto;right:1.4%;bottom:2.4%;transform:none;min-width:0;width:35%;box-sizing:border-box;font-size:3.1vmin;padding:.3em .7em .5em}
      body.batalhaUF #choice .opt small{display:block;font-size:.72em;color:#b8b0c8;line-height:1;margin-bottom:.2em}
      body.batalhaUF #touch>*:not(#tchoice){display:none!important}
      body.batalhaUF #tchoice{left:auto;right:calc(8px + env(safe-area-inset-right));transform:none;bottom:calc(8px + env(safe-area-inset-bottom));width:min(56%,380px);display:grid;grid-template-columns:1fr 1fr;gap:6px;padding:6px 8px}
      body.batalhaUF #tchoice.hidden{display:none}
      body.batalhaUF #tchoice .q{grid-column:1/-1;font-size:17px}
      body.batalhaUF #tchoice .bar{grid-column:1/-1}
      body.batalhaUF #tchoice button{font-size:18px!important;padding:6px 4px!important;line-height:1;display:flex!important;flex-direction:column;align-items:center;justify-content:center}
      body.batalhaUF #tchoice button small{display:block;font-size:.62em;opacity:.8;margin-top:2px}
    </style><canvas class="fora" width="${W}" height="${H}"></canvas><canvas width="${W}" height="${H}"></canvas><div class="msg"><span></span></div>`;
    const hudEl = document.getElementById('hud'); hudEl.parentNode.insertBefore(root, hudEl);
    document.body.classList.add('batalhaUF');
    Object.assign(B, { on: true, root, cv: root.querySelector('canvas:not(.fora)'), msgEl: root.querySelector('.msg span'), tw: [], parts: [], t: 0, shake: 0, bf: 0, uf: 0, glitch: 0, wipe: 1, bx: 0, by: 0, ux: 0, uy: 0, bs: 1, us: 1, bvis: 1, uvis: 1, bflip: 0, brot: 0, faixa: 0, big: null, tell: false, dica: '', dicaPend: '', ci: E.clubImg('uperFleguis') });
    B.g = B.cv.getContext('2d'); B.bg = fundo(); root.querySelector('.fora').getContext('2d').drawImage(B.bg, 0, 0); B.vig = vinheta(); B.bc = document.createElement('canvas'); B.bc.width = B.bc.height = 16;
    B.hp = [B.s.hp, B.s.uhp]; B.hpT = [B.s.hp, B.s.uhp];
    try { document.fonts && document.fonts.load('16px VT323'); } catch (e) {}
    L.speed = 0; E.soltarTeclas && E.soltarTeclas();   // (não soltar o mouse: perder o pointer lock pausa o jogo)
    E.tema && E.tema('manto-sagrado-do-clubex', .32);   // v1.2.0: tema da batalha em loop
    desenha();
  }
  function sai() {
    if (!B.root) return;
    E.temaFim && E.temaFim();   // volta a música da fase
    B.on = false; B.tw = []; B.parts = [];   // quem estava esperando um tween fica parado de vez (saiu da fase no meio da luta)
    B.root.remove(); B.root = null; document.body.classList.remove('batalhaUF'); L.speed = 3;
    if (S.choosing) { S.choosing = null; ['choice', 'tchoice'].forEach(i => document.getElementById(i).classList.add('hidden')); }
  }
  const msg = async (t, hold = 1.1) => { B.msgEl.textContent = t; sfx.msg(); await espera(hold); };
  const setHp = snap => { if (snap) { B.hpT[0] = snap[0]; B.hpT[1] = snap[1]; } };
  const alvo = q => q === 'u' ? { x: UP.x + B.ux, y: UP.y - 46 } : { x: BP.x + B.bx, y: BP.y - 40 };
  function faiscas(x, y, n, cs) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 40 + Math.random() * 110; part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, g: 220, life: .35 + Math.random() * .3, c: cs[i % cs.length], s: 2 + (i % 2) }); } }
  function acerto(q, h, forte) {   // o golpe chegou: tremida, número, ou "ERROU"
    const a = alvo(q);
    if (!h.ok) { part({ tipo: 'txt', txt: 'ERROU', x: a.x, y: a.y - 30, vy: -22, life: .9, c: '#cfe8ff' }); sfx.erra(); setHp(h.snap); return; }
    if (q === 'u') B.uf = .6; else B.bf = .6;
    B.shake = forte ? .5 : .28; sfx.impacto(forte ? 1.7 : 1); faiscas(a.x, a.y, forte ? 18 : 10, ['#fff', '#ffe9a8', '#ff9ab0']);
    part({ tipo: 'num', txt: '-' + h.v, x: a.x, y: a.y - 24, vy: -30, life: 1.1, c: q === 'u' ? '#ffe9a8' : '#ff6a6a' }); setHp(h.snap);
  }
  /* ---- os golpes (animações) ---- */
  async function golpeP(ev) {
    const h = ev.hits[0], dx = UP.x - BP.x - 60;
    if (ev.id === 'bicada') {
      sfx.bicada(); await tween(.17, k => { B.bx = dx * ease(k); B.by = -22 * Math.sin(k * Math.PI); }); acerto('u', h);
      await tween(.22, k => { B.bx = dx * (1 - ease(k)); B.by = 0; });
    } else if (ev.id === 'assobio') {
      sfx.assobio(); const a = { x: BP.x + 36, y: BP.y - 56 };
      for (let i = 0; i < 4; i++) { const n = part({ tipo: 'nota', x: a.x, y: a.y, life: 99, c: ['#ffe9a8', '#9fd8ff', '#ff9ab0', '#c8ffd0'][i] }); tween(.7, k => { n.x = lerp(a.x, UP.x - 10, k) + 0; n.y = lerp(a.y, UP.y - 50, k) + Math.sin(k * 14 + i) * 9; if (k >= 1) n.life = 0; }); await espera(.14); }
      await espera(.6); acerto('u', h);
      if (h.ok) for (let i = 0; i < 4; i++) part({ tipo: 'estrela', x: UP.x - 20 + i * 14, y: UP.y - 96 + (i % 2) * 5, vy: -6, life: 1.6, c: '#cfe8ff' });
    } else if (ev.id === 'mergulho') {
      sfx.sobe(); await tween(.3, k => { B.bx = -14 * ease(k); B.by = -64 * ease(k); }); await espera(.12); sfx.desce();
      const x1 = h.ok ? dx : dx + 70;
      await tween(.2, k => { B.bx = lerp(-14, x1, k * k); B.by = lerp(-64, h.ok ? -10 : 24, k * k); B.brot = k * .5; });
      acerto('u', h, true); B.brot = 0;
      if (h.ok) await tween(.3, k => { B.bx = lerp(x1, 0, ease(k)); B.by = lerp(-10, 0, ease(k)); });
      else { await tween(.4, k => { B.bx = lerp(x1, 0, ease(k)); B.by = lerp(24, 0, ease(k)); B.brot = Math.sin(k * 12) * .5 * (1 - k); }); B.brot = 0; }
    } else if (ev.id === 'arrepio') {
      sfx.arrepio(); const c = alvo('p');
      for (let i = 0; i < 16; i++) part({ tipo: 'pena', x: c.x, y: c.y, vx: Math.cos(i * .4) * (30 + i * 4), vy: Math.sin(i * .4) * 40 - 20, g: 60, life: .9, c: i % 2 ? '#ffd94a' : '#fff0aa', rot: i, vr: 4 });
      part({ tipo: 'anel', x: c.x, y: c.y, life: .7, c: '#9fd8ff', s: 60 });
      await tween(.5, k => { B.bs = 1 + .22 * Math.sin(k * Math.PI); });
    }
  }
  async function golpeU(ev) {
    const hs = ev.hits;
    if (ev.id === 'chute') {
      await tween(.22, k => { B.ux = 14 * Math.sin(k * Math.PI); B.uy = -8 * Math.sin(k * Math.PI); });
      sfx.tenis(); const s0 = { x: UP.x - 20, y: UP.y - 40 }, ph = part({ tipo: 'tenis', x: s0.x, y: s0.y, life: 99 }), b = alvo('p');
      await tween(.45, k => { ph.x = lerp(s0.x, b.x, k); ph.y = lerp(s0.y, b.y, k) - Math.sin(k * Math.PI) * 38; ph.rot = k * 9; }); ph.life = 0; acerto('p', hs[0]);
      if (hs[0].ok) await tween(.2, k => { B.bx = -26 * Math.sin(k * Math.PI); });
    } else if (ev.id === 'caixas') {
      await tween(.25, k => { B.uy = -10 * Math.sin(k * Math.PI); });
      for (const h of hs) {
        const b = alvo('p'), x = b.x + (h.ok ? (Math.random() - .5) * 20 : (Math.random() < .5 ? -1 : 1) * (50 + Math.random() * 14)), c = part({ tipo: 'caixa', x, y: -12, life: 99, rot: Math.random() * 2 });
        await tween(.3, k => { c.y = lerp(-12, b.y + 8, k * k); c.rot += .15; });
        sfx.caixa(); c.life = .25; c.vy = 0; acerto('p', h); await espera(.12);
      }
    } else if (ev.id === 'grito') {
      sfx.grito(); B.glitch = .7; B.big = { txt: 'FUNGURURU!', t: .9 };
      for (let i = 0; i < 3; i++) part({ tipo: 'anel', x: UP.x, y: UP.y - 50, life: .8 + i * .1, c: '#ff9ab0', s: 150 - i * 30 });
      await tween(.6, k => { B.us = 1 + .18 * Math.sin(k * Math.PI); B.bx = -10 * Math.sin(k * 20) * (1 - k); }); B.bx = 0; B.us = 1; acerto('p', hs[0]);
    } else if (ev.id === 'orgulho') {
      sfx.orgulho(); const c = { x: UP.x, y: UP.y - 50 };
      for (let i = 0; i < 14; i++) part({ x: c.x + (Math.random() - .5) * 60, y: c.y + 20, vy: -30 - Math.random() * 30, life: .9, c: i % 2 ? '#7ad47a' : '#e8ffd0', s: 3 });
      await tween(.7, k => { B.us = 1 + .16 * Math.sin(k * Math.PI); });
    } else if (ev.id === 'calcada') {
      sfx.forte(); await tween(.5, k => { B.uy = -12 * ease(k); B.us = 1 + .1 * k; });
      B.glitch = .5; B.shake = .4; for (let i = 0; i < 14; i++) { const c = part({ tipo: 'caixa', x: 20 + Math.random() * (W - 40), y: -10 - Math.random() * 60, life: 99, rot: Math.random() * 3 }); tween(.5 + Math.random() * .3, k => { c.y = lerp(c.y, 190, k * .08 + k * k * .3); c.rot += .1; if (k >= 1) c.life = .2; }); }
      await tween(.5, k => { B.faixa = k; }); B.faixa = 0; acerto('p', hs[0], true);
      await tween(.35, k => { B.uy = lerp(-12, 0, k); B.us = lerp(1.1, 1, k); B.bx = -34 * Math.sin(k * Math.PI); });
    }
    B.ux = B.uy = 0; B.us = 1;
  }
  const MSG_EF = { desfoca: 'A Upper Flégui perdeu o foco! O próximo golpe dela pode errar.', assusta: 'O passarinho ficou assustado! O próximo golpe dele pode errar.', guarda: 'As penas se arrepiaram! O próximo golpe dela dói metade.', firme: 'A Upper Flégui estufou o peito! O próximo golpe dela dói menos.', foco: 'O passarinho ficou concentrado! O próximo golpe não erra e vem mais forte.' };
  /* toca os eventos de um turno, na ordem; devolve 'venceu' | 'perdeu' | null */
  async function toca(evs) {
    let fim = null;
    for (const ev of evs) {
      if (ev.k === 'usa') {
        if (ev.quem === 'u') { B.dica = ''; B.tell = false; }
        await msg((ev.quem === 'p' ? NOME_P : NOME_U) + ' usou ' + ev.nome + '!', .9);
        await (ev.quem === 'p' ? golpeP(ev) : golpeU(ev));
        if (ev.quem === 'p' && ev.id === 'mergulho' && !ev.hits[0].ok) await msg('O mergulho errou o alvo!', .8);
        else if (ev.quem === 'u' && ev.hits.some(h => h.meia)) await msg('O arrepio amorteceu o golpe!', .9);
        else if (ev.quem === 'u' && ev.hits.every(h => !h.ok)) await msg('O passarinho se esquivou!', .8);
        else await espera(.25);
        if (ev.quem === 'u') { B.dica = B.dicaPend; B.dicaPend = ''; }
      } else if (ev.k === 'cura') {
        const a = alvo(ev.quem); sfx.cura(); setHp(ev.snap);
        part({ tipo: 'num', txt: '+' + ev.v, x: a.x, y: a.y - 24, vy: -26, life: 1.1, c: '#7ad47a' }); faiscas(a.x, a.y, 8, ['#7ad47a', '#e8ffd0']); await espera(.5);
      } else if (ev.k === 'efeito') { sfx.alerta(); await msg(MSG_EF[ev.tipo], 1.3); }
      else if (ev.k === 'recuo') { B.bf = .6; B.shake = .25; sfx.impacto(.8); setHp(ev.snap); part({ tipo: 'num', txt: '-' + ev.v, x: BP.x, y: BP.y - 60, vy: -30, life: 1, c: '#ff6a6a' }); await msg('O passarinho se machucou na queda!', 1); }
      else if (ev.k === 'goiaba') {
        await msg('O passarinho mastiga uma goiaba!', .8); const a = alvo('p'), g0 = part({ tipo: 'goiaba', x: a.x + 80, y: a.y - 70, life: 99 });
        await tween(.45, k => { g0.x = lerp(a.x + 80, a.x + 20, k); g0.y = lerp(a.y - 70, a.y - 30, k) - Math.sin(k * Math.PI) * 30; }); g0.life = 0;
        sfx.cura(); setHp(ev.snap); part({ tipo: 'num', txt: '+' + ev.v, x: a.x, y: a.y - 24, vy: -26, life: 1.1, c: '#7ad47a' }); await espera(.5);
      } else if (ev.k === 'dica') {
        sfx.alerta(); B.dicaPend = ev.nome; const a = alvo('p'); part({ tipo: 'txt', txt: '?', x: a.x + 10, y: a.y - 50, vy: -20, life: 1, c: '#ffd94a' });
        await tween(.4, k => { B.by = -14 * Math.sin(k * Math.PI); }); await msg('O passarinho cochicha: no próximo turno ela vai usar ' + ev.nome + '!', 1.6);
      } else if (ev.k === 'furia') { sfx.furia(); B.glitch = .8; B.shake = .5; B.big = { txt: 'FÚRIA!', t: .9 }; await msg('A Upper Flégui ficou FURIOSA! Os golpes dela agora doem mais.', 1.5); }
      else if (ev.k === 'fim') fim = ev.res;
    }
    return fim;
  }
  /* ---- menus (E.choice: teclado 1-5, toque e controle). O padrão é sempre uma opção segura; tempo longo ---- */
  async function menu(s) {
    for (;;) {
      B.tell = s.intent.forte && !B.dica; B.menu = 'main';
      B.msgEl.textContent = B.tell ? 'A Upper Flégui junta todas as caixas da calçada... cuidado!' : 'O que o passarinho vai fazer?';
      if (B.tell) sfx.alerta();
      const i = await E.choice('O que fazer?', ['ATACAR', 'ITEM · DICA', 'FUGIR'], 0, 120);
      sfx.msg();
      if (i === 0) {
        B.menu = 'golpe';
        const j = await E.choice('Qual golpe?', [...GOLPES.map(g => g.nome + '<small>' + g.info + '</small>'), '‹ VOLTAR'], 0, 120);
        if (j < GOLPES.length) return { tipo: 'golpe', id: GOLPES[j].id };
      } else if (i === 1) {
        B.menu = 'item';
        const j = await E.choice('Item ou dica?', ['GOIABA<small>cura ' + BAT.cura + ' · restam ' + s.goi + '</small>', 'DICA<small>revela o golpe dela · seu próximo golpe não erra e vem mais forte</small>', '‹ VOLTAR'], 2, 120);
        if (j === 0) { if (s.goi > 0 && s.hp < s.hpMax) return { tipo: 'goiaba' }; B.msgEl.textContent = s.goi > 0 ? 'O passarinho já está com a vida cheia.' : 'Acabaram as goiabas.'; await espera(1); }
        else if (j === 1) { if (B.dica) { B.msgEl.textContent = 'Você já sabe o que ela vai fazer.'; await espera(1); } else return { tipo: 'dica' }; }
      } else {
        B.menu = 'fugir';
        const j = await E.choice('Fugir mesmo? A Upper Flégui não esquece.', ['FUGIR MESMO', '‹ VOLTAR'], 1, 120);
        if (j === 0) return { tipo: 'fugir' };
      }
    }
  }
  async function ciclo() {
    const s = B.s;
    for (;;) {
      const op = await menu(s);
      if (op.tipo === 'fugir') return 'fugiu';
      const fim = await toca(turno(s, op, Math.random));
      if (fim) return fim;
    }
  }
  async function comecaBatalha() {
    if (B.on || fechada()) return;
    if (U.st < 4) setSt(4);
    U.bat = '';
    for (let re = U.bats > 0; ; re = true) {
      U.bats++; E.save({ pos: { x: PC.x, z: PC.z + 2, yaw: 0 } });
      B.s = novoEstado({ ajuda: Math.min(2, U.bats - 1) * 8 }); B.s.intent = escolheUpper(B.s, Math.random);
      entra(); sfx.entra();
      await tween(.7, k => { B.wipe = 1 - k; });
      await msg(re ? 'A Upper Flégui deixa você respirar, e a luta recomeça. Seu passarinho está com mais fôlego.' : 'A Upper Flégui planta os pés na calçada. “Quem quer meus tênis prova a força. Aqui. Agora.”', 2.4);
      if (!re) await msg('O passarinho de dicas pula do seu ombro e abre as asas. A batalha começou!', 1.8);
      const r = await ciclo();
      if (r === 'venceu') return vitoria();
      if (r === 'fugiu') return fuga();
      // perdeu: ela deixa você tentar de novo, com mais fôlego a cada derrota
      sfx.derrota(); await tween(.8, k => { B.brot = k * 1.4; B.by = 20 * k; B.bvis = 1 - k * .3; });
      await msg('O passarinho não aguenta mais. Cai de lado, de asas abertas.', 1.8);
      await tween(.6, k => { B.wipe = k; }); sai();
      await new Promise(r => E.later(.5, r));
      E.say('(Não foi desta vez. Ela cruza os braços e espera. “De novo. Eu não tenho pressa.”)', 4);
      await new Promise(r => E.later(2.5, r));
    }
  }
  async function vitoria() {
    const s = B.s; sfx.vitoria(); B.us = 1;
    await tween(.8, k => { B.uy = 10 * k; B.uvis = 1 - k * .2; B.us = 1 - .08 * k; });
    await msg('A Upper Flégui cai sentada na calçada, sem fôlego.', 1.6);
    await msg('“Está bem. Força você tem. E cuidou da minha calçada. Eu confio em você.”', 2.6);
    U.bat = 'venceu'; U.bhp = Math.round(s.hp / s.hpMax * 100); U.bt = s.turno; E.decide('upper_batalha', 2, 'upper'); atores(); E.save({ pos: { x: PC.x, z: PC.z + 2, yaw: 0 } });
    await tween(.7, k => { B.wipe = k; }); sai();
    await new Promise(r => E.later(.6, r));
    E.toast('Upper Flégui derrotada<small>' + (U.bhp >= 60 ? 'vitória limpa' : 'por pouco') + ' · turnos: ' + U.bt + '</small>'); if (E.sfx && E.sfx.chime) E.sfx.chime();
    await new Promise(r => E.later(1.6, r));
    await E.conversa([['FUNGURURURURURUSUSUSUUP', 'Agora me deixe descansar os olhos um minutinho. UM. Se alguém encostar nos tênis, eu sinto. Eu sinto tudo. (bocejo)', '#9fd8ff']]);
    if (U.acero === 'deixou') await E.conversa([['ACEROLITO DESCALÇO', 'Que isso?! É macio! É macio demais!', '#ffd23a', { anim: 'pulo', ico: '!' }], ['VOCÊ', '(A Upper Flégui não acordou. Ronca pelo nariz.)']]);
    else await E.conversa([['VOCÊ', '(Ela ronca pelo nariz. A calçada inteira está em silêncio, e os tênis brilham sozinhos.)']]);
    E.say('(Ninguém está olhando. Os tênis estão ao alcance.)', 4); E.toast('Os tênis estão ao alcance<small>ninguém está olhando</small>');
  }
  async function fuga() {
    await msg('Você dá meia-volta e corre calçada afora, com o passarinho agarrado no ombro!', 1.4);
    sfx.fuga(); B.bflip = 1; await tween(.9, k => { B.bx = -330 * k * k; B.by = -Math.abs(Math.sin(k * 18)) * 8; if (Math.random() < .5) part({ x: BP.x + B.bx + 30, y: BP.y, vx: 40, vy: -20, g: 60, life: .4, c: '#e0d8dc', s: 3 }); });
    await tween(.6, k => { B.wipe = k; });
    U.bat = 'fugiu'; U.bhp = Math.round(B.s.hp / B.s.hpMax * 100); U.bt = B.s.turno; E.decide('upper_batalha', -1, 'upper');
    fechaFase();   // a fase já vale como terminada (CONTINUAR segue para a sala das portas), mesmo se fechar o jogo durante as falas
    sai();
    await new Promise(r => E.later(.6, r));
    E.say('(Lá atrás, a Upper Flégui grita: “Corre! É isso que você sabe fazer!” O eco demora a acabar.)', 4.5);
    await new Promise(r => E.later(4.6, r));
    E.say('(O Marcão não diz nada. A calçada anota. Ela anota tudo.)', 4);
    await new Promise(r => E.later(3.6, r));
    E.goTo('salabranca');
  }
  // a saída da fase (a mesma para os dois desfechos): marca a porta, solta a página do diário (final C) e segue para a sala branca
  function fechaFase() {
    U.st = 5; (S.flags.portas = S.flags.portas || {}).upperflags = 1;
    S.clues.diario = true; E.save();   // v1.1: sem passar pelo navio, a página solta chega por aqui (mantém o final C possível)
  }
  function encerra() { fechaFase(); E.goTo('salabranca'); }

  /* ---------- o fim: calçar, tocar ou devolver ---------- */
  async function tenis() {
    if (U.st !== 4 || U.bat !== 'venceu') return;
    const i = await E.choice('Os tênis estão ao alcance. Ninguém está olhando.', ['Calçar as uper fléguis', 'Encostar só um dedo', 'Devolver à caixa original'], 2, 30);
    if (i === 2) {
      U.fim = 'dev'; E.decide('upper_devolveu', 2, 'upper');
      await E.conversa([['VOCÊ', '(Eu abro a caixa original, ajeito o papel de seda e deito os tênis dentro. Amarro o cadarço abençoado em volta, num laço.)']]);
      shoes.visible = false; shoeHalo.visible = false; shoeLight.intensity = .6; E.sfx && E.sfx.chime && E.sfx.chime();
      await E.conversa([
        ['FUNGURURURURURUSUSUSUUP', 'Hm? Eu estava só descansando os olhos. Os tênis... estão na caixa?', '#9fd8ff', { anim: 'susto' }],
        ['FUNGURURURURURUSUSUSUUP', 'Você devolveu. Nunca ninguém devolveu. Meu nariz está arrepiado de orgulho. E de ciúme, um pouquinho.', '#9fd8ff', { anim: 'pulo', ico: '!' }],
      ]);
      if (U.acero === 'ajudou') await E.conversa([['ACEROLITO DESCALÇO', 'Que isso? De longe eles brilham mais bonito. Os meus são murchos, mas são meus.', '#ffd23a']]);
      if (U.prom) await E.conversa([['MARCÃO DA CALÇARIA', 'Palavra cumprida. Isso pesa mais que concreto. Prossegui, meus descendentes.', '#ffe9a8']]);
      else await E.conversa([['MARCÃO DA CALÇARIA', 'Não jurou e cumpriu. A calçada anota quem jura e quem faz. Gosta mais de quem faz.', '#ffe9a8']]);
      E.voice('n_upperflags_fim_a', 'A calçada ficou limpa. Os tênis voltaram a dormir.', 'nar');
    } else {
      U.fim = 'toc';
      if (U.prom) E.quebra('upper_promessa', -2); else E.decide('upper_tocou', -2, 'upper');
      if (i === 0) await E.conversa([['VOCÊ', '(Só um instante. Só pra saber o tamanho. Eu calço um pé... e eles cabem. Cabem como se eu já tivesse atravessado a calçada.)']]);
      else await E.conversa([['VOCÊ', '(Só um dedo. Só pra saber se é macio. É macio. É macio demais.)']]);
      shoeHalo.material.color.setHex(0xff9ab0); shoeLight.color.setHex(0xff8aa0); E.noiseHit(.8, .2, 300); E.scare && E.scare(.5, .3);
      E.whistle(.05, { pan: .4 }); E.later(1, () => E.whistle(.03, { pan: -.4, pitch: 1.1 }));
      await E.conversa([
        ['FUNGURURURURURUSUSUSUUP', 'O QUÊ?! Eu fechei o olho UM instante! Eu sou orgulhosa, ciumenta e agora estou furiosa!', '#9fd8ff', { anim: 'susto', ico: '!' }],
        ['FUNGURURURURURUSUSUSUUP', 'Você tocou! Os meus tênis têm a sua marca agora. A calçada inteira vai saber.', '#9fd8ff', { anim: 'treme' }],
      ]);
      if (U.prom) await E.conversa([['MARCÃO DA CALÇARIA', 'Você prometeu. A palavra de um descendente é concreto fresco: depois que seca, fica. Eu não vou esquecer.', '#ffe9a8']]);
      else await E.conversa([['MARCÃO DA CALÇARIA', 'Não prometeu, é verdade. Mas a calçada é mais velha que as promessas.', '#ffe9a8']]);
      E.voice('n_upperflags_fim_b', 'A calçada continua branca. Mas agora tem uma marca que ninguém pediu.', 'nar');
    }
    U.st = 5; (S.flags.portas = S.flags.portas || {}).upperflags = 1; E.save();
    await new Promise(r => E.later(4, r));
    encerra();
  }

  /* ---------- som: vento, zumbido grave e passos que não são seus ---------- */
  L.ambience = bus => {
    E.loopNoise('lowpass', 420, 0, .014, bus); E.loopNoise('highpass', 5000, 0, .0025, bus);
    const ac = E.ac(), o = ac.createOscillator(); o.type = 'sine'; o.frequency.value = 55; const gg = E.gain(.012, bus); o.connect(gg); o.start();
    const o2 = ac.createOscillator(); o2.type = 'sine'; o2.frequency.value = 82.5; const g2 = E.gain(.006, bus); o2.connect(g2); o2.start();
    const lf = ac.createOscillator(); lf.frequency.value = .07; const lg = ac.createGain(); lg.gain.value = .006; lf.connect(lg); lg.connect(gg.gain); lf.start();
  };
  let stepT = 25, pingT = 18;

  L.enter = () => {
    ver('upperflags', true);
    E.later(1, () => E.voice('n_upperflags_inicio', 'Uma calçada branca no meio do campo. Ninguém caminha nela, e ela continua limpa.', 'nar'));
    E.later(6, () => E.toast('A Calçada Sagrada<small>' + (U.st ? 'continuando de onde parou' : 'fale com o Marcão') + ' · [H] dica</small>'));
    if (U.st >= 4 && U.bat === 'venceu') E.later(2, () => E.say('(Os tênis estão ao alcance. Ninguém está olhando.)', 4));
    // save antigo parado na vigília vencida (st 4, sem U.bat): a escolha dos tênis agora vem depois da batalha, então a Upper Flégui acorda e cobra a luta
    if (U.st === 4 && !U.bat) { U.intro = 1; E.later(2.5, () => E.say('(A Upper Flégui abre um olho. “Ainda não acabou. Prove a força.”)', 3.5)); }
  };
  L.exit = () => { sai(); L.red = 0; };

  /* ---------- laço ---------- */
  L.update = dt => {
    const t = L.t, p = pp();
    // entardecer -> noite
    const alvoN = U.st >= 4 ? 1 : Math.min(1, [.08, .26, .46, .7, 1, 1][U.st] + .2 * Math.max(0, Math.min(1, (12 - p.z) / 90)));
    night += (alvoN - night) * Math.min(1, dt * .35);
    tmpC.lerpColors(C_DUSK, C_NIGHT, night); E.scene.background.copy(tmpC); E.scene.fog.color.copy(tmpC);
    dome.material.color.setRGB(1 - .84 * night, 1 - .86 * night, 1 - .66 * night);
    hemi.intensity = 2.3 - 1.25 * night; hemi.color.setRGB(1 - .45 * night, .84 - .3 * night, .86 - .05 * night); sunL.intensity = 1.1 * (1 - night);
    sun.material.opacity = Math.max(0, .85 - night * 1.15); moon.material.opacity = Math.max(0, (night - .5) * 1.5); stars.material.opacity = Math.max(0, (night - .4) * 1.4);
    const em = .1 + .2 * night; pavM.emissive.setRGB(em, em, em * 1.2); pavM2.emissive.copy(pavM.emissive);
    // brilhos
    const eggK = eggT > 0 ? 1 : 0; if (eggT > 0) eggT -= dt;
    shoeHalo.scale.setScalar(shoeHalo.userData.s * (1 + .08 * Math.sin(t * 1.6))); shoes.position.y = .55 + .03 * Math.sin(t * 1.4); shoes.rotation.y = t * .5;
    VELAS.forEach(v => { const k = 1 + .15 * Math.sin(t * 5 + v.ph) + .1 * Math.sin(t * 9 + v.ph * 2); v.fl.scale.setScalar(k); v.h.material.opacity = .55 + .1 * k * .5; });
    for (const k in OBJS) { const o = OBJS[k]; if (o.g.visible) { o.g.position.y = o.y + .03 * Math.sin(t * 2 + o.x); o.g.rotation.y = t * .6; o.h.scale.setScalar(o.h.userData.s * (1 + .1 * Math.sin(t * 2.4))); } }
    LAMPS.forEach(l => { l.h.material.color.setHex(eggK ? 0xff9ad0 : 0xffd890); if (eggK && l.on) l.bulb.material.color.setHex(0xff9ad0); else if (!eggK && l.on) l.bulb.material.color.setHex(0xffe9b0); });
    shoeHalo.material.opacity = shoeHalo.userData.op;
    // chuva de caixas
    for (let i = chuva.length - 1; i >= 0; i--) { const c = chuva[i]; if (!c.pouso) { c.v += 9.8 * dt; c.m.position.y -= c.v * dt; if (c.m.position.y <= .15) { c.m.position.y = .15; c.pouso = true; E.noiseHit(.08, .05, 300); } } else { c.t += dt; if (c.t > 25) { c.m.scale.multiplyScalar(1 - dt * 1.5); if (c.m.scale.x < .05) { c.m.parent.remove(c.m); chuva.splice(i, 1); } } } }
    // Passarex e as marcas
    if (U.st === 2) {
      mkT -= dt; if (mkT <= 0 && abertas().length < 3 && mkIdx < NMK) { const fz = -22 - mkIdx * 8; if (Math.abs(p.z - fz) > 7) { spawnMark(); mkT = CFG.mkGap; } else mkT = 2; }
      if (!PX.vis) { PX.cd -= dt; const fz = Math.max(-70, frontZ()); if (PX.cd <= 0 && Math.abs(p.z - fz) > 17) { PX.vis = true; px.visible = true; px.position.set(PX.side * 5.5, 0, fz); if (!PX.falou) { PX.falou = true; E.say('(Lá longe, uma silhueta de pé no campo. Ela some quando eu chego perto.)', 4.5); } } }
      else if (Math.hypot(px.position.x - p.x, px.position.z - p.z) < 13) { PX.vis = false; px.visible = false; PX.cd = 5 + rnd() * 4; PX.side = -PX.side; E.whistle(.03, { pan: E.pan(px.position) }); }
      if (PX.vis) { PX.whi -= dt; if (PX.whi <= 0) { PX.whi = 18 + rnd() * 8; E.whistle(.03, { pan: E.pan(px.position) }); } }
      mkMoveT -= dt; if (mkMoveT <= 0) { mkMoveT = 13 + rnd() * 5; const a = abertas().filter(o => !o.fade && Math.abs(o.z - p.z) > 6 && !E.looking(tmpV.set(o.x, .1, o.z), .86)); if (a.length) { const o = a[(rnd() * a.length) | 0]; putMark(o, (rnd() - .5) * 1.9, Math.max(-66, Math.min(-20, o.z + (rnd() < .5 ? -1 : 1) * (4 + rnd() * 5)))); E.whistle(.02, { pan: E.pan(o.m.position) }); } }
      lampT -= dt; if (lampT <= 0) { lampT = 22 + rnd() * 6; const fz = px.visible ? px.position.z : frontZ(); const c = LAMPS.filter(l => l.on && l.z < -14 && l.z > -72).sort((a, b) => Math.abs(a.z - fz) - Math.abs(b.z - fz))[0]; if (c) { c.on = false; lampOnLook(c, false); E.noiseHit(.15, .06, 900); if (!lampDica) { lampDica = true; E.later(1, () => E.say('(Um poste apagou sozinho. Dá para acender de novo.)', 4)); } } }
    } else if (PX.vis && U.st !== 2) { PX.vis = false; px.visible = false; }
    LAMPS.forEach(l => { if (!l.on && l.bulb.material.color.getHex() !== 0x3a3340) lampOnLook(l, false); else if (l.on && !l.h.visible) lampOnLook(l, true); });
    for (const o of MK) if (o.fade) { o.fade += dt * 1.3; o.m.material.opacity = Math.max(0, 1 - o.fade); if (o.fade >= 1) { o.fade = 0; o.clean = true; o.m.visible = false; o.on = false; E.unInteract(o.hit); U.mk++; E.toast('Marca limpa<small>' + U.mk + '/' + NMK + '</small>'); E.save({ pos: curPos() }); if (U.mk === 1) E.say('(A marca sai fácil. É isso que me incomoda.)', 4); if (U.mk >= NMK) { LAMPS.forEach(l => { l.on = true; }); fimMarcas(); } } }
    // retomada: o save pode ter parado entre o último item e a conversa que abre a etapa seguinte
    if (!busy && !S.dlg && !retomou && L.t > 3 && ((U.st === 1 && nObj() >= 3) || (U.st === 2 && U.mk >= NMK))) { retomou = true; if (U.st === 1) { setSt(2); mkT = 3; } else fimMarcas(); }
    // gatilhos do caminho
    if (U.st < 3 && p.z < Z_MURO + 1.2 && L.t > (L.muroT || 0)) { L.muroT = L.t + 9; E.say('(Não está certo chegar ao santuário com a calçada ainda suja.)', 3.5); }
    if (U.st === 3 && !U.intro && p.z < -72 && !busy && !S.dlg) lock(falaFungu);
    // sons
    stepT -= dt; if (stepT <= 0) { stepT = 35 + rnd() * 25; for (let i = 0; i < 4; i++) L.events.push({ at: L.t + i * .46, fn: () => E.noiseHit(.07, .05, 520 + (i % 2) * 90, null, 'bandpass') }); }
    pingT -= dt; if (pingT <= 0) { pingT = 28 + rnd() * 20; E.tone(1900, 1.4, .012, 'sine'); }
    batalhaTick(dt);
    if (U.st === 4 && !U.bat && !B.on && !busy && !S.dlg && L.t > 4 && p.z < -60 && U.intro) lock(comecaBatalha);   // retomada: o save parou no meio da luta
  };

  /* ---------- guia, missão e moedas ---------- */
  E.moedas([[-10, null, -4], [10.5, null, -22], [-12.5, null, -47], [11, null, -68]]);
  L.objetivoProg = () => U.st === 1 ? [nObj(), 3] : U.st === 2 ? [U.mk, NMK] : null;
  L.objetivo = () => {
    const st = U.st;
    if (st === 0) return 'Fale com o Marcão da Calçaria, perto do começo da calçada.';
    if (st === 1) return 'Ache os três objetos de cuidado espalhados pelo campo: cadarço, escova e caixa (' + nObj() + '/3).';
    if (st === 2) return 'Limpe as marcas de garra do Passarex na calçada (' + U.mk + '/' + NMK + ').';
    if (st === 3) return 'Siga a calçada até o santuário e fale com a Upper Flégui.';
    if (!U.bat) return B.on ? 'Derrote a Upper Flégui: Atacar, Item ou Dica, e só Fugir se for preciso.' : 'Prove sua força à Upper Flégui na batalha.';
    return 'Os tênis estão ao alcance, e ninguém está olhando. Decida.';
  };
  L.hint = () => {
    const st = U.st, p = pp();
    if (st === 0) return { text: 'Um homem de barba branca guarda o começo da calçada. Fale com ele.', target: new THREE.Vector3(2.9, 1.2, 2.5) };
    if (st === 1) { const f = Object.keys(OBJS).filter(k => !U.obj[k]).map(k => OBJS[k]).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0]; return { text: 'Cadarço, escova e caixa estão fora da calçada, perto de vitrines e altares de caixas de sapato.', target: f ? new THREE.Vector3(f.x, 1, f.z) : null }; }
    if (st === 2) { const a = abertas().sort((x, y) => Math.hypot(x.x - p.x, x.z - p.z) - Math.hypot(y.x - p.x, y.z - p.z))[0]; return { text: 'Use a escova nas marcas de garra. Elas mudam de lugar quando você não está olhando.', target: a ? new THREE.Vector3(a.x, .3, a.z) : null }; }
    if (st === 3) return { text: 'Siga a calçada até o fim. A Upper Flégui espera, e quer ver força.', target: new THREE.Vector3(-2.3, 1.2, -86.2) };
    if (!U.bat) return { text: 'Na batalha, o Mergulho dói mais, mas pode errar. Quando ela juntar as caixas, use o Arrepio.', target: new THREE.Vector3(-2.3, 1.2, -86.2) };
    return { text: 'Decida o que fazer com os tênis.', target: SHOE.clone() };
  };
  L.debug = { CFG, U, B, MK, OBJS, LAMPS, falaMarcao, falaFungu, falaAcero, comecaBatalha, tenis, setSt, esfrega, acha, atores, ovo, turno, escolheUpper, GOLPES, UPPER, BAT };
}
