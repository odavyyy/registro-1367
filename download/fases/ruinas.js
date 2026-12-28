// FINAL C, o Piado Supremo (v1.4.0). A sala escura, Naviraí em ruínas, a batalha em 3D, a praça depois e o portal para a gravação do 1368.
// S.flags.piado = { st }: 0 sala escura · 1 na arena (ponto de controle antes da batalha) · 2 venceu, praça livre
// Quem ajuda: aliados.js (decisões da campanha). Modelos: piado.js. A cena anterior, no centro: despertar.js. Depois daqui: casa (final C) e arquivo.
import { amigos, ALIADOS, desenhaCida } from './aliados.js';
import { criaPiado, criaMaquina, criaArmas, blocos, vox } from './piado.js';
import { escuro } from './despertar.js';
import { criaBlaster } from './blaster.js';
import { criaJerualdo, VIDA_EXTRA } from './jerualdo3d.js';
import { tela as desenhoVila, COR as CORV } from './vilarejo-elenco.js';
export const TEMA_PIADO = 'run';   // audio/batalha/<nome>.mp3 (trocou o arquivo: mude aqui)
export const EQ = { vida: 1500, amigo: .7, cad: .15, voa: [1.2, .35], pousa: [2.2, .6], tonto: [3.2, 1.2], medidor: [16, 21], tontoT: [5.2, 4.2], pousaT: [4.4, 2.9], voaT: [2.3, 1.25], ataques: [2, 3], pena: [11, 14.5] };   // balanço: [1ª fase, 2ª fase]; dano: [bico, corpo]
const TX = 'PASSAREX', CT = '#ff6f5e';

export function build(E, L) {
  const { THREE } = E, S = E.state, F = S.flags, { lam, basic } = E, $ = id => document.getElementById(id), V3 = (x, y, z) => new THREE.Vector3(x, y, z); E.seed(1368);
  const PI = F.piado = F.piado || { st: 0 }, X0 = 300, AR = 21, P = E.player.pos; F.final = 'C';
  const R = L.debug = { onde: PI.st ? 'ruinas' : 'sala', luta: false, fogo: false, aliados: [], hp: 0, max: 0, inv: 0, tries: 0, tela: 0, chegou: 0, EQ };
  L.floor = 'wood'; L.eye = 1.62; L.reach = 3; L.semAssombro = true; L.noIdle = true; L.speed = 1.7; L.onCap = () => {}; L.clock = () => R.onde === 'sala' ? '--:--' : '13:68'; E.camera.far = 140;
  L.spawn = PI.st ? { x: 0, z: 15, yaw: 0 } : { x: X0, z: 0, yaw: 0 };
  const rnd = E.rnd, U = Math.random, tr = t => window.I18N ? I18N.T(t) : t;

  /* ================= A SALA ESCURA ================= */
  const sala = E.add(new THREE.Group()), FZ = -30;
  { const ch = new THREE.Mesh(new THREE.CircleGeometry(3.4, 24), basic({ map: E.canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(120,124,150,.17)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false })); ch.rotation.x = -Math.PI / 2; ch.position.y = .02; sala.add(ch); R.pe = ch; }   // só dá pra ver o chão onde você pisa
  const cvT = document.createElement('canvas'); cvT.width = 256; cvT.height = 144; const gT = cvT.getContext('2d'), tT = E.texFrom(cvT);
  const telao = new THREE.Mesh(new THREE.PlaneGeometry(17, 9.6), basic({ map: tT, fog: false })); telao.position.set(X0, 5.3, FZ); telao.visible = false; sala.add(telao);
  const led = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .05), basic({ color: 0xd01818, fog: false })); led.position.set(X0 + 8.2, .8, FZ + .1); sala.add(led);
  const reflexo = new THREE.Mesh(new THREE.PlaneGeometry(17, 15), basic({ map: E.canvasTex(32, 32, g => { const r = g.createLinearGradient(0, 0, 0, 32); r.addColorStop(0, 'rgba(255,190,170,.34)'); r.addColorStop(1, 'rgba(255,190,170,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); }), transparent: true, depthWrite: false, fog: false })); reflexo.rotation.x = -Math.PI / 2; reflexo.position.set(X0, .03, FZ + 7.6); reflexo.visible = false; sala.add(reflexo);
  function pintaTela() {   // o rosto dele, enorme, com a boca mexendo só enquanto fala
    const g = gT, k = R.tela, PE = window.PX_EYE, s = .33; g.fillStyle = '#140a0c'; g.fillRect(0, 0, 256, 144); g.save(); g.translate(126 + (U() - .5) * 1.6, 78 + 560 * s + Math.sin(L.t) * 1.5); g.scale(s, s); window.drawPassarex(g, 1.6, {});
    const b = E.vozAtiva() ? 8 + Math.abs(Math.sin(L.t * 12)) * 20 : 2; g.fillStyle = '#0a0203'; g.beginPath(); g.ellipse(2, PE.my + 4, 24, b, 0, 0, 7); g.fill(); g.fillStyle = '#f4e2a8'; for (const x of [PE.lx, PE.rx]) { g.beginPath(); g.arc(x + (U() - .5) * 2, PE.y + 3, 4, 0, 7); g.fill(); } g.restore();
    g.fillStyle = 'rgba(200,40,30,.16)'; g.fillRect(0, 0, 256, 144); for (let i = 0; i < 260; i++) { g.fillStyle = U() < .5 ? 'rgba(0,0,0,.4)' : 'rgba(255,220,210,.2)'; g.fillRect(U() * 256, U() * 144, 2, 1); } g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < 144; y += 3) g.fillRect(0, y, 256, 1);
    if (k < 1) { g.fillStyle = '#000'; const h = 72 * (1 - k); g.fillRect(0, 0, 256, h); g.fillRect(0, 144 - h, 256, h); g.fillStyle = '#fff'; g.fillRect(0, 71, 256, 2); } tT.needsUpdate = true;
  }

  /* ================= NAVIRAÍ EM RUÍNAS ================= */
  const rui = E.add(new THREE.Group()), B = [], C = c => { const k = .8 + rnd() * .4; return ((Math.min(255, (c >> 16 & 255) * k) | 0) << 16) | ((Math.min(255, (c >> 8 & 255) * k) | 0) << 8) | (Math.min(255, (c & 255) * k) | 0); };
  const cob = [];   // o que dá cobertura na arena: { x, z, r, h }
  { const chao = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), lam({ map: E.canvasTex(64, 64, g => { g.fillStyle = '#3c3a3e'; g.fillRect(0, 0, 64, 64); E.speckle(g, 64, 64, 900, ['#333136', '#454348', '#2c2a2f', '#4c494e']); g.strokeStyle = '#1e1c20'; g.lineWidth = 1; for (let k = 0; k < 5; k++) { let x = rnd() * 64, y = rnd() * 64; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 7; j++) g.lineTo(x += (rnd() - .5) * 18, y += (rnd() - .5) * 18); g.stroke(); } }, [22, 22]) })); chao.rotation.x = -Math.PI / 2; rui.add(chao);
    const pr = new THREE.Mesh(new THREE.CircleGeometry(AR + 1, 48), lam({ map: E.canvasTex(64, 64, g => { g.fillStyle = '#6a6468'; g.fillRect(0, 0, 64, 64); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const v = 78 + rnd() * 34 | 0; g.fillStyle = rnd() < .08 ? '#2c282c' : `rgb(${v + 8},${v},${v + 4})`; g.fillRect(x * 8 + (y % 2) * 4 - 4, y * 8, 7, 7); } }, [11, 11]) })); pr.rotation.x = -Math.PI / 2; pr.position.y = .03; rui.add(pr); }
  // prédio partido: colunas de alturas quebradas, janelas vazias, laje pendurada e o que caiu na calçada
  function predio(ang, dist, larg, alt, cor, prof = 7) {
    const cx = Math.sin(ang) * dist, cz = Math.cos(ang) * dist, ry = ang + Math.PI, cs = Math.cos(ry), sn = Math.sin(ry), põe = (x, y, z, w, h, d, c, r = [0, 0, 0]) => B.push({ x: cx + x * cs + z * sn, y, z: cz - x * sn + z * cs, w, h, d, c: C(c), r: [r[0], ry + r[1], r[2]] });
    const n = Math.round(larg / 1.6), q = rnd() * n; let y1 = alt;
    for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * 1.6, h = Math.max(1, alt - Math.max(0, 5 - Math.abs(i - q)) * (1 + rnd() * .9) - rnd() * .8); põe(x, h / 2, 0, 1.62, h, .5, cor); y1 = h; for (let a = 1.7; a < h - 1.2; a += 2.9) if (i % 2) { põe(x, a, .27, 1, 1.3, .06, 0x0c0c12); if (rnd() < .5) põe(x + .1, a - .1, .32, .08, 1.5, .05, 0x5a4a3a, [0, 0, rnd() - .5]); } if (rnd() < .75) põe(x, Math.max(.6, h * .62) / 2, -prof, 1.62, Math.max(.6, h * .62), .5, cor); }
    for (const s of [-1, 1]) { const h = alt * (.35 + rnd() * .5); põe(s * larg / 2, h / 2, -prof / 2, .5, h, prof, cor); } põe((rnd() - .5) * 3, alt * .4, -prof / 2, larg * .6, .3, prof * .8, cor, [.2 + rnd() * .3, 0, (rnd() - .5) * .5]);
    for (let i = 0; i < 9; i++) { const s = .3 + rnd() * 1; põe((rnd() - .5) * larg, s * .3, 1 + rnd() * 3, s, s * .7, s * .8, cor, [rnd(), rnd() * 3, rnd()]); }
  }
  const placa = (txt, ang, dist, y, cor, rz = 0) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.4), lam({ map: E.canvasTex(96, 24, g => { g.fillStyle = cor; g.fillRect(0, 0, 96, 24); E.speckle(g, 96, 24, 300, ['rgba(20,16,20,.6)', 'rgba(60,50,40,.5)']); g.fillStyle = '#efe8d8'; g.font = 'bold 14px monospace'; g.textAlign = 'center'; g.fillText(txt, 48, 17); g.fillStyle = '#171318'; g.beginPath(); g.moveTo(80, 0); g.lineTo(96, 0); g.lineTo(96, 15); g.lineTo(88, 8); g.fill(); }), side: THREE.DoubleSide })); m.position.set(Math.sin(ang) * dist, y, Math.cos(ang) * dist); m.rotation.set(0, ang + Math.PI, rz); rui.add(m); };
  predio(-1.57, 29, 15, 7, 0x8a4a3a); placa('POBRESA', -1.57, 28.6, 3.6, '#8a2020', .22); predio(1.57, 29, 14, 7.5, 0x8a94a8); placa('DELEGACIA', 1.57, 28.6, 4.4, '#20385a', -.12);
  predio(-.78, 33, 13, 10, 0x7a7468); predio(.8, 33, 13, 9, 0x6a7a70); placa('ACADEMIA', .8, 32.5, 3.4, '#2a2a30', .3); predio(-2.45, 34, 14, 11, 0x86705a); predio(2.5, 34, 13, 8, 0x74687e); predio(0, 42, 24, 9, 0x5a7a5a); placa('IFMS', 0, 41.5, 5, '#1a5a30', -.08);
  for (let k = 0; k < 12; k++) predio(k / 12 * 6.283 + .26, 52 + rnd() * 9, 9 + rnd() * 6, 6 + rnd() * 13, [0x5a565e, 0x665a52, 0x505862][k % 3], 5);
  // a igreja, ao norte: rachada, sem telhado de um lado, com a cruz ainda de pé
  { const z = -37, c = 0xc8c0b0; for (const [x, w, h] of [[-5, 3.4, 13], [0, 7, 9], [5, 3.4, 7.5]]) B.push({ x, y: h / 2, z, w, h, d: 4, c }); for (let i = 0; i < 5; i++) B.push({ x: 0, y: 9.4 + i * .8, z, w: 6.4 - i * 1.4, h: .8, d: 4, c: 0xb8b0a0 }); B.push({ x: 0, y: 2, z: z + 2.05, w: 2.4, h: 4, d: .1, c: 0x1a1210 }, { x: 0, y: 6.4, z: z + 2.05, w: 1.6, h: 1.6, d: .1, c: 0x2a3a5a }, { x: -5, y: 10.6, z: z + 2.05, w: 1.4, h: 2, d: .1, c: 0x14121a }, { x: -5, y: 15, z, w: .24, h: 3.4, d: .24, c: 0xe8dcb0 }, { x: -5, y: 15.6, z, w: 1.7, h: .24, d: .24, c: 0xe8dcb0 }, { x: 6.8, y: .8, z: z + 4, w: 3, h: 1.6, d: 2.4, c: 0xb8b0a0, r: [.3, .5, .4] }); }
  // cobertura: colunas do coreto, pedaços de laje, um carro virado
  for (const [a, d, w, h, p, c, r] of [[.6, 10.5, 2, 2.6, 1.4, 0xa49c94, .3], [1.9, 12, 2.6, 2.2, 1.5, 0x8a827c, -.5], [3.1, 13, 2.2, 2.8, 1.4, 0xa49c94, .1], [4.2, 11, 2.4, 2.3, 1.5, 0x8a7a6a, .9], [5.4, 12.5, 2, 2.7, 1.4, 0xa49c94, -.2]]) { const x = Math.sin(a) * d, z = Math.cos(a) * d; B.push({ x, y: h / 2 - .1, z, w, h, d: p, c, r: [.08, a + r, .06] }, { x: x + 1.1, y: .3, z: z + .9, w: .9, h: .6, d: .7, c, r: [.4, r, .3] }, { x: x - .9, y: .2, z: z - 1, w: .6, h: .5, d: .8, c, r: [.2, a, .5] }); E.circle(x, z, 1.15); cob.push({ x, z, r: 1.45, h }); }
  B.push({ x: -17.5, y: .85, z: 9, w: 3.8, h: 1.2, d: 1.8, c: 0x7a2a26, r: [0, .5, 3.0] }, { x: -17.4, y: .35, z: 9, w: 2, h: .7, d: 1.6, c: 0x15161c, r: [0, .5, 3.0] }, { x: 18, y: .7, z: -8, w: 3.8, h: 1.2, d: 1.8, c: 0x2a4a6a, r: [0, -.9, .25] }, { x: 18, y: 1.5, z: -8, w: 2, h: .7, d: 1.6, c: 0x15161c, r: [0, -.9, .25] }); E.circle(-17.5, 9, 1.7); E.circle(18, -8, 1.7); cob.push({ x: -17.5, z: 9, r: 1.8, h: 1.6 }, { x: 18, z: -8, r: 1.8, h: 1.8 });
  for (let k = 0; k < 110; k++) { const a = rnd() * 6.283, d = k < 60 ? 21.5 + rnd() * 5 : 24 + rnd() * 20, s = .3 + rnd() * (k < 60 ? 1.1 : 1.6); B.push({ x: Math.sin(a) * d, y: s * .25, z: Math.cos(a) * d, w: s * 1.3, h: s * .8, d: s, c: C([0x6a625e, 0x7a6a5a, 0x55525a][k % 3]), r: [rnd(), rnd() * 6, rnd()] }); }
  for (let k = 0; k < 7; k++) { const a = k / 7 * 6.283 + .4, x = Math.sin(a) * 23.6, z = Math.cos(a) * 23.6, t = (rnd() - .5) * .9; B.push({ x: x + Math.sin(t) * -2, y: 2.1, z, w: .16, h: 4.4, d: .16, c: 0x2c2e34, r: [0, 0, t] }); const x2 = Math.sin(a + .45) * 24.5, z2 = Math.cos(a + .45) * 24.5; B.push({ x: x2, y: 1.5, z: z2, w: .5, h: 3, d: .5, c: 0x2e221a, r: [.1, k, .1] }); for (let j = 0; j < 4; j++) B.push({ x: x2 + Math.cos(j * 1.6 + k) * .8, y: 2.6 + j * .4, z: z2 + Math.sin(j * 1.6 + k) * .8, w: 1.9, h: .16, d: .16, c: 0x2e221a, r: [0, -(j * 1.6 + k), .6] }); }
  rui.add(new THREE.Mesh(blocos(THREE, B), lam({ vertexColors: true })));
  { const ceu = new THREE.Mesh(new THREE.SphereGeometry(120, 20, 10, 0, Math.PI * 2, 0, Math.PI * .56), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, map: E.canvasTex(256, 96, g => { const r = g.createLinearGradient(0, 0, 0, 96); r.addColorStop(0, '#090b14'); r.addColorStop(.6, '#1b2032'); r.addColorStop(1, '#39394a'); g.fillStyle = r; g.fillRect(0, 0, 256, 96); for (let k = 0; k < 150; k++) { g.fillStyle = `rgba(${k % 2 ? '10,12,20' : '66,68,88'},${.05 + rnd() * .1})`; const x = rnd() * 256, y = 20 + rnd() * 70, w = 14 + rnd() * 46; for (const o of [-256, 0, 256]) g.fillRect(x + o, y, w, 2 + rnd() * 4); } }) })); rui.add(ceu); }
  const po = E.add(new THREE.Points(new THREE.BufferGeometry(), new THREE.PointsMaterial({ color: 0xa8a4b0, size: .07, transparent: true, opacity: .55, depthWrite: false }))); { const a = new Float32Array(260 * 3); for (let i = 0; i < 260; i++) { a[i * 3] = (U() - .5) * 50; a[i * 3 + 1] = U() * 14; a[i * 3 + 2] = (U() - .5) * 50; } po.geometry.setAttribute('position', new THREE.BufferAttribute(a, 3)); po.frustumCulled = false; }
  const hemi = E.add(new THREE.HemisphereLight(0x9aa6cc, 0x4a4248, 0)), lua = E.add(new THREE.DirectionalLight(0xc0ccf0, 0)); lua.position.set(14, 26, 12); const clarao = E.add(new THREE.PointLight(0xffa040, 0, 22, 1.3));
  const FOG = new THREE.FogExp2(0x1c2030, .0125);
  function lugar(o) { R.onde = o; const r = o === 'ruinas'; sala.visible = !r; rui.visible = po.visible = r; hemi.intensity = r ? 2.7 : 0; lua.intensity = r ? 2.5 : 0; E.scene.background = new THREE.Color(r ? 0x1c2030 : 0); E.scene.fog = r ? FOG : null; L.floor = r ? 'stone' : 'wood'; L.speed = r ? 3.3 : 1.7; }
  L.walkable = (x, z) => R.onde === 'sala' ? Math.abs(x - X0) < 3.2 && z < 1.5 && z > FZ + 5 : Math.hypot(x, z) < AR && !(R.portal && Math.hypot(x, z) < .6);

  /* ================= O CHEFE, A MÁQUINA E O QUE VOA ================= */
  const px = criaPiado(E, rui), maq = criaMaquina(E), ARM = criaArmas(E), b = R.b = { st: 'fora', t: 0, x: 0, y: 40, z: 0, yaw: 0, ang: 0, hp: 1, max: 1, fase: 0, med: 0, esq: 0, dx: 0, n: 0, ult: '' }; px.g.visible = false;
  const vB = V3(), vC = V3(), vH = V3(), vT = V3(), vD = V3(), vM = V3();
  const pool = (n, f) => Array.from({ length: n }, () => { const m = f(); m.visible = false; rui.add(m); return { m, on: false, v: V3(), t: 0 }; }), livre = p => p.find(o => !o.on), some = o => { o.on = false; o.m.visible = false; };
  const tiros = pool(26, () => { const s = new THREE.Sprite(ARM.goiaba.m); s.scale.setScalar(ARM.goiaba.s); return s; });
  const joga = pool(26, () => new THREE.Sprite(ARM.ouro.m));
  const matV = lam({ vertexColors: true, emissive: 0x241610 }), gPena = vox(THREE, 3, 1, 14, .085, (x, y, z, a, k, c) => a !== 1 && (c < 2 || c > 11 || (c + a) % 5 === 0) ? 0 : a === 1 ? 0xe8d8b0 : c % 4 < 2 ? 0x8a5a38 : 0x5a3826), gGalho = vox(THREE, 4, 4, 15, .11, (x, y, z, a, k, c) => (Math.abs(x) < 1 && Math.abs(y) < 1) || (c === 4 && y > 0 && x < 0) || (c === 10 && x > 0 && y < 0) ? [0x4a3220, 0x5e4028, 0x3a2618][(a + k + c) % 3] : 0);
  const inim = pool(56, () => new THREE.Mesh(gPena, matV));
  const avG = new THREE.RingGeometry(.82, 1, 28), avD = new THREE.CircleGeometry(.82, 28), avisos = pool(16, () => { const g = new THREE.Group(), a = new THREE.Mesh(avG, new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: .8, depthWrite: false, fog: false })), d = new THREE.Mesh(avD, new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: .2, depthWrite: false, fog: false })); a.rotation.x = d.rotation.x = -Math.PI / 2; g.position.y = .5; g.add(a, d); g.userData.d = d; return g; });
  const faixa = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 46), new THREE.MeshBasicMaterial({ color: 0xff4a2a, transparent: true, opacity: 0, depthWrite: false, fog: false })); faixa.rotation.order = 'YXZ'; faixa.rotation.x = -Math.PI / 2; faixa.position.y = .1; faixa.visible = false; rui.add(faixa);
  // a onda do piado: dois arcos que crescem; as duas aberturas são o lugar seguro (marcadas em verde no chão)
  const ABRE = .5, onda = { on: false, r: 0, a: 0, g: new THREE.Group(), s: new THREE.Group(), carga: 0 }; { const mo = new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false, fog: false }), ms = new THREE.MeshBasicMaterial({ color: 0x6aff9a, transparent: true, opacity: .26, depthWrite: false, fog: false, side: THREE.DoubleSide }); for (const k of [0, Math.PI]) { onda.g.add(new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 30, 1, true, k + ABRE, Math.PI - ABRE * 2), mo)); const s = new THREE.Mesh(new THREE.RingGeometry(3, AR, 14, 1, k - Math.PI / 2 - ABRE, ABRE * 2), ms); s.rotation.x = -Math.PI / 2; onda.s.add(s); } onda.g.visible = onda.s.visible = false; onda.s.position.y = .5; rui.add(onda.g, onda.s); }
  const itens = pool(2, () => { const s = new THREE.Sprite(ARM.dourada.m); s.scale.setScalar(.9); return s; });
  const faisca = pool(26, () => new THREE.Mesh(new THREE.BoxGeometry(.13, .13, .13), new THREE.MeshBasicMaterial({ color: 0xffd05a, fog: false })));
  const estoura = (p, n, c, f = 5) => { for (let i = 0; i < n; i++) { const o = livre(faisca); if (!o) return; o.on = true; o.t = .5; o.m.visible = true; o.m.material.color.setHex(c); o.m.position.copy(p); o.v.set((U() - .5) * f, U() * f * .8, (U() - .5) * f); } };

  // v1.17.0: quem soltou o Jerualdo por trás da prisão (vilarejo.js) encontra ele aqui em cima. Quem não soltou não vê diferença nenhuma
  const jer = R.jer = F.jerualdo === 'livre' ? criaJerualdo(E, R, { cabeca: px.partes.cabeca, pai: rui, P, estoura, machuca: () => machuca(), st: () => R.luta ? b.st : '' }) : null; if (jer) E.retrato.registra('JERUALDO', desenhoVila('JERUALDO'), { cor: CORV.jerualdo, recorte: { cx: .5, topo: .1, lado: 1 } });

  /* ================= OS AMIGOS ================= */
  E.retrato.registra('DONA CIDA', desenhaCida(), { cor: '#f0a8c8' });   // sempre o desenho dela: sem registro, o nome 'DONA ...' cai no Acerolito (retratos.js)
  E.retrato.apelido('UPER FLÉGUIS', 'uperFleguis', '#9fd8ff');
  const ids = R.ids = amigos(S, E.META);
  ids.forEach((id, i) => {
    const A = ALIADOS[id], g = new THREE.Group(), fig = (n, alt) => { const f = E.club(n, alt, { billboard: false }); return f; };
    let f, f2 = null; if (A.club) f = fig(A.club, A.alt); else { f = new THREE.Group(); const m = new THREE.Mesh(new THREE.PlaneGeometry(.8, 1.6), basic({ map: E.texFrom(desenhaCida()), transparent: true, alphaTest: .5, side: THREE.DoubleSide })); m.position.y = .8; f.add(m); }
    if (id === 'rosengo') { f2 = fig('rosengoSem', A.alt); f2.visible = false; }
    const gira = new THREE.Group(); gira.add(f); if (f2) gira.add(f2); g.add(gira); rui.add(g); L.billboards.push(g); g.visible = false;
    const cruz = new THREE.Mesh(vox(THREE, 5, 5, 1, .09, (x, y) => Math.abs(x) < 1 || Math.abs(y) < 1 ? 0x6aff9a : 0), basic({ vertexColors: true, fog: false })); cruz.position.y = 1.7; cruz.visible = false; g.add(cruz);
    // v1.6.0: a vida de cada amigo é um risquinho em cima da cabeça dele (antes era uma lista no canto da tela)
    const cv = document.createElement('canvas'); cv.width = 34; cv.height = 6; const vidaT = E.texFrom(cv), vida = new THREE.Sprite(new THREE.SpriteMaterial({ map: vidaT, transparent: true, opacity: .85, depthWrite: false, fog: false })); vida.scale.set(.68, .12, 1); vida.position.y = A.alt + .22; vida.visible = false; vida.renderOrder = 6; g.add(vida);
    const a = { id, A, g, gira, f, f2, cruz, vida, vidaT, vidaV: -1, hp: A.vida, cai: false, cd: 1 + i * .35, tx: 0, tz: 0, tT: 0, inv: 0, anda: 0, n: 0, arma: false }; R.aliados.push(a);
    E.interact(E.hitbox(1.5, 2.1, 1.5, 0, 1, 0, g), { npc: id, label: () => S.dlg || S.cine || !g.visible ? '' : R.luta ? (a.cai && !R.rean ? `[E] ${tr('Reanimar')} ${tr(A.quem)}` : '') : PI.st === 2 ? `[E] ${tr('Falar com')} ${tr(A.quem)}` : '', act: () => { if (S.dlg || S.cine || !g.visible) return; if (R.luta) { if (a.cai && !R.rean) { R.rean = { a, t: 0 }; E.sfx.click(); } } else if (PI.st === 2) fala(a); } });
  });
  function pintaVida(a) {
    a.vida.visible = R.luta && a.g.visible && !S.cine && !a.cai; if (!a.vida.visible) return; const bate = a.inv > 1; a.vida.material.opacity = a.hp < a.A.vida || bate ? .95 : .6; if (a.vidaV === a.hp) return; a.vidaV = a.hp;
    const c = a.vidaT.userData.ctx, k = Math.max(0, a.hp / a.A.vida); c.clearRect(0, 0, 34, 6); c.fillStyle = 'rgba(16,10,16,.75)'; c.fillRect(0, 0, 34, 6); c.fillStyle = k > .5 ? '#9fe3aa' : k > .25 ? '#ffd23a' : '#ff6a5a'; c.fillRect(1, 1, Math.max(1, Math.round(32 * k)), 4); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(1, 1, Math.max(1, Math.round(32 * k)), 1); a.vidaT.needsUpdate = true;
  }
  const poeAliado = (a, x, z) => { a.g.position.set(x, 0, z); a.tx = x; a.tz = z; };
  const formacao = () => R.aliados.forEach((a, i) => { const s = i % 2 ? 1 : -1, k = i >> 1; poeAliado(a, s * (2.6 + k * 1.75), 13.2 - k * .95); });
  async function fala(a) {
    const l = a.A.fim[Math.min(a.n, a.A.fim.length - 1)]; a.n++; const x = l.map(([q, t]) => [q, t, a.A.cor]);
    if (a.id === 'serjao' && a.n === 1 && F.douradexIgnorou) x.push(['SERJÃO', 'Faltou gente aqui hoje. Você sabe quem. E eles sabem por quê.', a.A.cor]);
    await E.conversa(x);
  }

  /* ================= HUD ================= */
  const hud = document.createElement('div'); hud.id = 'piadoHud'; hud.innerHTML = `<style>
    #piadoHud{position:absolute;inset:0;z-index:4;pointer-events:none;font-family:VT323,monospace;color:#ffe9a8;text-shadow:1px 1px 0 #000,-1px 1px 0 #000,1px -1px 0 #000;display:none}
    #piadoHud.on{display:block} body.cine #piadoHud{opacity:0}
    #piadoHud .ch{position:absolute;left:50%;top:9%;width:46%;transform:translateX(-50%);text-align:center;font-size:clamp(13px,3vmin,24px);letter-spacing:.12em;line-height:1.1}
    #piadoHud .bar{height:clamp(7px,1.9vmin,15px);background:#1a0c0c;border:2px solid #ffe9a8;margin-top:2px;position:relative} #piadoHud .bar i{position:absolute;left:0;top:0;bottom:0;width:100%;background:#d8402a} #piadoHud .bar u{position:absolute;left:50%;top:-3px;bottom:-3px;width:2px;background:#ffe9a8}
    #piadoHud .med{height:4px;background:rgba(0,0,0,.6);margin-top:3px} #piadoHud .med i{display:block;height:100%;width:0;background:#ffd23a}
    #piadoHud .av{height:1.2em;color:#ffd23a;font-size:.9em}
    #piadoHud .vd{position:absolute;left:max(2.4%,env(safe-area-inset-left));bottom:max(5%,env(safe-area-inset-bottom));font-size:clamp(20px,5vmin,40px);letter-spacing:.04em;color:#ff5a5a} #piadoHud .vd s{text-decoration:none;color:#4a3a40}
    #piadoHud .mira{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border:2px solid rgba(255,233,168,.75);border-radius:50%;box-sizing:border-box} #piadoHud .mira.ok{border-color:#ffd23a;transform:scale(.7)}
    #piadoHud .re{position:absolute;left:50%;top:60%;width:22%;transform:translateX(-50%);height:8px;background:#000;border:1px solid #6aff9a;display:none} #piadoHud .re i{display:block;height:100%;background:#6aff9a;width:0}
    body.touch #piadoHud .vd{bottom:auto;top:27%}
    #bTiro{right:112px;bottom:102px;width:88px!important;height:88px!important;border-color:#ff8fb1!important;margin-right:env(safe-area-inset-right);margin-bottom:env(safe-area-inset-bottom);touch-action:none}</style>
    <div class="ch"><span>PASSAREX, O PIADO SUPREMO</span><div class="bar"><i></i><u></u></div><div class="med"><i></i></div><div class="av"></div></div><div class="vd"></div><div class="mira"></div><div class="re"><i></i></div>`;
  $('wrap').appendChild(hud); const h = s => hud.querySelector(s), hB = h('.bar i'), hM = h('.med i'), hA = h('.av'), hV = h('.vd'), hMi = h('.mira'), hR = h('.re'), txt = (e, t) => { if (e.dataset.k !== t) { e.dataset.k = t; e.innerHTML = t; } };
  function pintaHud(dt) {
    hud.classList.toggle('on', R.luta); if (!R.luta) return; hB.style.width = Math.max(0, b.hp / b.max * 100) + '%'; hM.style.width = Math.min(100, b.med / EQ.medidor[b.fase] * 100) + '%';
    txt(hA, tr(b.st === 'tonto' ? 'ATORDOADO! TUDO NO BICO!' : b.st === 'pousa' ? 'O BICO ESTÁ ABERTO!' : b.st === 'piado' && onda.carga > 0 ? 'FIQUE NA ABERTURA VERDE!' : b.st === 'mira' ? 'SAIA DA FAIXA!' : ''));
    txt(hV, '♥'.repeat(Math.max(0, R.hp)) + '<s>' + '♥'.repeat(Math.max(0, R.max - R.hp)) + '</s>');
    R.mk = Math.max(0, (R.mk || 0) - dt); hMi.classList.toggle('ok', R.mk > 0);
    hR.style.display = R.rean ? 'block' : 'none'; if (R.rean) hR.firstElementChild.style.width = R.rean.t / 1.3 * 100 + '%';
  }

  /* ================= ENTRADA: segurar para atirar (mouse, F, gatilho do controle, botão no celular) ================= */
  const fogo = v => () => { R.fogo = v; }, onK = v => e => { if (e.code === 'KeyF') R.fogo = v; }, md = e => { if (e.button === 0) R.fogo = true; }, on = [[$('wrap'), 'mousedown', md], [window, 'mouseup', fogo(false)], [window, 'keydown', onK(true)], [window, 'keyup', onK(false)], [window, 'blur', fogo(false)]]; on.forEach(([a, e, f]) => a.addEventListener(e, f));
  let bT = null; if (E.isTouch) { bT = document.createElement('button'); bT.id = 'bTiro'; bT.setAttribute('aria-label', 'Atirar goiaba'); const c = ARM.goiaba.m.map.userData.canvas; const k = document.createElement('canvas'); k.width = k.height = 16; k.style.cssText = 'width:64%;height:64%;image-rendering:pixelated;pointer-events:none;display:block;margin:auto'; k.getContext('2d').drawImage(c, 0, 0, 16, 16); bT.appendChild(k); bT.style.display = 'none'; $('touch').appendChild(bT); bT.addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); R.fogo = true; bT.classList.add('on'); }, { passive: false }); for (const ev of ['touchend', 'touchcancel']) bT.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); R.fogo = false; bT.classList.remove('on'); }, { passive: false }); }
  const espeto = E.segurando; L.miraPose = () => R.luta ? E.player.pitch : null;   // em 3ª pessoa o boneco aponta a máquina de goiabas
  L.exit = () => { bl.sai(); hud.remove(); bT && bT.remove(); on.forEach(([a, e, f]) => a.removeEventListener(e, f)); E.temaFim && E.temaFim(false); if (R.guardou) E.segurando = espeto; if (document.getElementById('escuro') && !S.trans) escuro(false, 0); };

  const bl = R.bl = criaBlaster(E, L, R, { pai: rui, hud, vB, vC, vH, estoura, da: () => b.hp > 0 && b.st !== 'furia', acerta: d => fere(d, false, 0, true) });   // v1.7.1: o especial por cartas

  /* ================= A BATALHA ================= */
  const limpa = () => { [tiros, joga, inim, avisos, itens].forEach(p => p.forEach(some)); onda.on = false; onda.carga = 0; onda.g.visible = onda.s.visible = faixa.visible = false; R.aliados.forEach(a => { a.arma = false; if (a.f2) { a.f.visible = true; a.f2.visible = false; } }); };
  function comeca() {
    const D = E.dif(), pes = E.difId() === 'pesadelo'; R.max = R.hp = pes ? 3 : Math.max(3, 6 + D.vida) + (R.aliados.length ? 0 : 2);   // sozinho: dois corações a mais
    b.max = b.hp = R.EQ.vida * D.chefe * (pes ? 1 : 1 - Math.min(3, R.tries) * .1); if (jer) { b.max = b.hp = b.max * VIDA_EXTRA; jer.limpa(); } if (R.vidaTeste) b.max = b.hp = R.vidaTeste;
    limpa(); Object.assign(b, { st: 'voa', t: 0, y: 3, x: 0, z: -10, ang: Math.PI, fase: 0, med: 0, n: 0, esq: 1, dx: 0, cad: 1.4, ult: '', dir: 1 }); R.luta = true; bl.zera(); R.inv = 1.5; R.rean = null; R.it = 9; R.tL = 0; px.g.visible = true; R.guardou = true; E.segurando = null;
    formacao(); R.aliados.forEach(a => { a.hp = a.A.vida; a.cai = false; a.g.visible = true; a.gira.rotation.z = 0; }); P.set(0, 0, 15); E.player.yaw = 0; E.player.pitch = .12; if (bT) bT.style.display = '';
    E.perigo && E.perigo('luta'); E.tema && E.tema(TEMA_PIADO, .34).then(() => ritmo(1)); E.toast(E.isTouch && !(E.padLigado && E.padLigado()) ? 'Mire no BICO<small>segure o botão da goiaba para atirar</small>' : 'Mire no BICO<small>segure o clique ou [F] para atirar · Shift corre · [E] reanima um amigo</small>');
  }
  const ritmo = v => { try { const s = E.MUS && E.MUS.name === 'batalha/' + TEMA_PIADO && E.MUS.src; if (s && s.playbackRate) s.playbackRate.value = v; if (v > 1 && s) E.MUS.base = .44; } catch (e) {} };
  function machuca(n = 1, de) {
    if (R.inv > 0 || S.dead || !R.luta || S.cine) return; R.hp -= n; R.inv = 1.25; L.redT = .35; R.shake = .35; E.noiseHit(.25, .4, 500); E.tone(160, .25, .1, 'square', null, 0, 0, 70); R.rean = null;
    if (R.hp <= 0) { R.luta = false; R.fogo = false; R.tries++; E.temaFim && E.temaFim(false); E.setMusic(null); E.die(() => { comeca(); }); }
  }
  function machucaA(a) { if (a.cai || a.inv > 0) return; a.hp--; a.inv = 1.4; estoura(a.g.position.clone().setY(1), 4, 0xff6a5a, 3); if (a.hp <= 0) { a.cai = true; a.hp = 0; E.tone(330, .5, .07, 'triangle', null, 0, 0, 90); E.toast(`${tr(a.A.quem)} ${tr('caiu!')}<small>chegue perto e reanime</small>`); } }
  // tudo que machuca numa área passa por aqui: você e os amigos
  function area(x, z, r) { if (Math.hypot(P.x - x, P.z - z) < r) machuca(); for (const a of R.aliados) if (!a.cai && Math.hypot(a.g.position.x - x, a.g.position.z - z) < r) machucaA(a); }
  const vivos = () => R.aliados.filter(a => !a.cai);
  function alvoDele() { const v = vivos(), k = U() * (2 + v.length); if (k < 2 || !v.length) return { x: P.x, z: P.z, voce: true }; const a = v[(k - 2) | 0].g.position; return { x: a.x, z: a.z }; }
  function pena(x, z, esp = 0) { const o = livre(inim); if (!o) return; o.on = true; o.t = 4; o.tipo = 'pena'; o.m.geometry = gPena; o.m.visible = true; o.m.scale.setScalar(1); px.bico(o.m.position); o.v.set(x, 1.1, z).sub(o.m.position).normalize(); const c = Math.cos(esp), s = Math.sin(esp), vx = o.v.x * c - o.v.z * s; o.v.z = o.v.x * s + o.v.z * c; o.v.x = vx; o.v.multiplyScalar(EQ.pena[b.fase]); }
  function marca(x, z, r, t, f) { const o = livre(avisos); if (!o) return; o.on = true; o.t = o.T = t; o.r = r; o.f = f; o.m.visible = true; o.m.position.set(x, .45, z); o.m.scale.set(r, 1, r); }
  function galho(x, z) { const o = livre(inim); if (!o) return; const T = b.fase ? 1.15 : 1.4; o.on = true; o.t = T + .1; o.tipo = 'galho'; o.m.geometry = gGalho; o.m.visible = true; o.m.scale.setScalar(1.25); px.bico(o.m.position); const p = o.m.position; o.v.set((x - p.x) / T, (0.2 - p.y + 9 * T * T) / T, (z - p.z) / T); marca(x, z, 1.9, T, () => { area(x, z, 1.95); E.noiseHit(.22, .2, 420); estoura(V3(x, .4, z), 5, 0x6a4a30, 5); }); }
  const poe = (st) => { b.st = st; b.t = 0; b.k = 0; };
  function ataca() {
    const l = (b.fase ? ['penas', 'galhos', 'mira', 'piado', 'chuva'] : ['penas', 'galhos', 'mira']).filter(x => x !== b.ult), a = l[U() * l.length | 0]; b.ult = a; b.n++; poe(a);
    if (a === 'mira') { const t = alvoDele(); b.alvo = t; b.a0 = Math.atan2(t.x - b.x, t.z - b.z); faixa.visible = true; E.whistle(.09, { pitch: 1.15 }); } if (a === 'piado') { b.piX = b.x * .15; b.piZ = b.z * .15; onda.a = Math.atan2(P.x, P.z) + (U() < .5 ? 1 : -1) * (.7 + U() * .7); }
  }
  function tontear() { b.med = 0; poe('tonto'); limpaAtq(); E.noiseHit(.8, .45, 160); E.tone(520, 1.1, .1, 'square', null, 0, 0, 60); R.shake = .5; L.glitchT = .25; E.gritoOutro && E.gritoOutro(.16); }
  const limpaAtq = () => { inim.forEach(some); avisos.forEach(some); faixa.visible = false; onda.carga = 0; onda.on = false; onda.g.visible = onda.s.visible = false; };
  function fere(d, bico, forte = 1, esp) {   // acertou nele (esp: o Blaster, com dano fixo e sem devolver carta)
    if (!R.luta || b.hp <= 0) return; const e = b.st === 'tonto' ? EQ.tonto : b.st === 'pousa' ? EQ.pousa : EQ.voa; d *= esp ? 1 : e[bico ? 0 : 1]; b.hp -= d; if (forte === 1) bl.ganha(d); if (bico) { px.pisca(); if (b.st !== 'tonto') b.med += forte; }
    if (b.hp <= 0) { b.hp = 0; derrota(); return; } if (!b.fase && b.hp <= b.max * .5) { segunda(); return; } if (b.med >= EQ.medidor[b.fase] && b.st !== 'tonto') tontear();
  }
  async function segunda() {
    b.fase = 1; b.med = 0; limpaAtq(); bl.para(); tiros.forEach(some); poe('furia'); R.inv = 9;
    await E.cena(async c => { px.cabeca(vH); c.corta({ x: vH.x * .3 + P.x * .5, y: 2.2, z: vH.z * .3 + P.z * .5 }, vH); E.noiseHit(1, .3, 300); await c.espera(.7); E.scream(.4); L.glitchT = 1.2; c.treme(1.6); c.titulo('SEGUNDA FASE'); ritmo(1.12); await c.espera(1.6); });
    ritmo(1.12); L.red = 0; if (b.st === 'furia') { poe('voa'); } R.inv = 1.2; E.toast('Ele ficou furioso<small>mais rápido, mais penas, menos descanso</small>');
  }
  function anguloLivre(a, r) { return { x: Math.sin(a) * r, z: Math.cos(a) * r }; }
  function chefe(dt) {
    const f = b.fase, perto = (x, y, z, v) => { const k = Math.min(1, dt * v); b.x += (x - b.x) * k; b.y += (y - b.y) * k; b.z += (z - b.z) * k; }; b.t += dt; b.esq -= dt; b.med = Math.max(0, b.med - dt * .5); let mira = P, o = { voa: 1, freq: f ? 8 : 6, furia: !!f };
    if (b.dx) { b.ang += b.dx * dt; b.dx *= Math.max(0, 1 - dt * 3.5); if (Math.abs(b.dx) < .05) b.dx = 0; }
    const ronda = (v = 1) => { b.ang += dt * (f ? .62 : .42) * v * b.dir; const p = anguloLivre(b.ang, 11.5); perto(p.x, 2.7 + Math.sin(L.t * 1.6) * .7, p.z, 2.6); };
    switch (b.st) {
      case 'voa': ronda(); b.cad -= dt; if (b.cad <= 0) { b.cad = f ? .8 : 1.35; const t = alvoDele(); for (let i = f ? -1 : 0; i <= (f ? 1 : 0); i++) pena(t.x, t.z, i * .16); E.noiseHit(.1, .09, 3000, null, 'highpass'); }
        if (b.t > EQ.voaT[f]) { if (b.n >= EQ.ataques[f]) { b.n = 0; const p = anguloLivre(b.ang, 6); b.px = p.x; b.pz = p.z; b.dir *= U() < .5 ? -1 : 1; poe('pousa'); } else ataca(); } break;
      case 'penas': ronda(.6); o.abre = .8; if (b.t > .5 + b.k * (f ? .42 : .62) && b.k < (f ? 5 : 3)) { b.k++; const t = alvoDele(), n = f ? 3 : 2; for (let i = -n; i <= n; i++) pena(t.x, t.z, i * .19 + (b.k % 2 ? .09 : 0)); E.noiseHit(.2, .16, 2400, null, 'highpass'); } if (b.t > (f ? 2.9 : 2.7)) poe('voa'); break;
      case 'galhos': ronda(.7); o.abre = .5; if (b.t > .35 + b.k * (f ? .24 : .36) && b.k < (f ? 9 : 5)) { b.k++; const t = alvoDele(), e = b.k % 3 ? 3.4 : .6; galho(t.x + (U() - .5) * e, t.z + (U() - .5) * e); E.tone(200, .1, .05, 'square'); } if (b.t > (f ? 3.2 : 2.9)) poe('voa'); break;
      case 'mira': { if (b.t < (f ? .62 : .9)) { const t = b.alvo.voce ? P : b.alvo; if (b.t < .45) b.a0 = Math.atan2(t.x - b.x, t.z - b.z); perto(b.x, 4.4, b.z, 3); mira = { x: b.x + Math.sin(b.a0) * 9, z: b.z + Math.cos(b.a0) * 9 }; faixa.position.set(b.x + Math.sin(b.a0) * 21, .45, b.z + Math.cos(b.a0) * 21); faixa.rotation.y = b.a0; faixa.material.opacity = .2 + Math.sin(b.t * 24) * .1; o.abre = .4; }
        else { if (!b.k) { b.k = 1; E.whistle(.12, { pitch: .8 }); E.noiseHit(.8, .28, 700); b.sx = b.x; b.sz = b.z; } o.mergulha = 1; const v = (f ? 30 : 25) * dt; b.x += Math.sin(b.a0) * v; b.z += Math.cos(b.a0) * v; b.y += (-1.4 - b.y) * Math.min(1, dt * 7); mira = { x: b.x + Math.sin(b.a0) * 9, z: b.z + Math.cos(b.a0) * 9 }; faixa.material.opacity *= .9; area(b.x + Math.sin(b.a0) * 1.5, b.z + Math.cos(b.a0) * 1.5, 2.6);
          if (Math.hypot(b.x - b.sx, b.z - b.sz) > 27) { faixa.visible = false; b.ang = Math.atan2(b.x, b.z); if (f && b.n < 9 && U() < .5) { b.n = 9; b.alvo = { voce: true, x: P.x, z: P.z }; poe('mira'); faixa.visible = true; } else { if (b.n === 9) b.n = 3; poe('voa'); } } } break; }
      case 'chuva': perto(0, 6.5, 0, 2); o.abre = 1; if (b.t > .5 + b.k * .13 && b.k < 22) { b.k++; const a = U() * 6.283, d = Math.sqrt(U()) * (AR - 2), g = b.k % 4 === 0, x = g ? P.x : Math.sin(a) * d, z = g ? P.z : Math.cos(a) * d; marca(x, z, 1.35, 1.05, () => { area(x, z, 1.4); E.noiseHit(.08, .1, 1800); }); const p = livre(inim); if (p) { p.on = true; p.tipo = 'cai'; p.t = 1.05; p.m.geometry = gPena; p.m.visible = true; p.m.scale.setScalar(1.5); p.m.position.set(x, 15.2, z); p.v.set(0, -14.4, 0); } } if (b.t > 4.6) poe('voa'); break;
      case 'piado': { perto(b.piX, 2.4, b.piZ, 3); const T = 1.7; if (b.t < T) { onda.carga = 1; onda.s.visible = true; onda.s.rotation.y = onda.a; onda.s.position.set(b.x, .45, b.z); onda.s.children.forEach(m => { m.material.opacity = .22 + Math.sin(b.t * 12) * .1; }); o.abre = b.t / T; o.cab = -1.6 * b.t / T; if (Math.floor(b.t * 5) > b.k) { b.k = Math.floor(b.t * 5); E.tone(300 + b.k * 90, .16, .05, 'square'); } }
        else { if (!onda.on && b.k < 99) { b.k = 99; onda.on = true; onda.r = 1; onda.x = b.x; onda.z = b.z; onda.g.visible = true; onda.carga = 0; E.whistle(.2, { pitch: .7 }); E.noiseHit(1.2, .34, 1300, null, 'bandpass'); R.shake = .6; L.glitchT = .4; } o.abre = 1; o.cab = 1; } if (b.t > T + 2.3) poe('voa'); break; }
      case 'pousa': { const T = EQ.pousaT[f] + (R.aliados.length ? 0 : .7); perto(b.px, 0, b.pz, 3.4); o = { voa: b.t < .5 || b.t > T - .4 ? 1 : 0, freq: 8, abre: b.t > .5 ? 1 : 0, brilha: b.t > .5, cab: 1.1, furia: !!f }; if (b.t > .6 && !b.k) { b.k = 1; R.shake = .3; E.noiseHit(.5, .3, 180); } if (f && b.t > .9 + b.k * .9 && b.k < 3) { b.k++; const t = alvoDele(); for (let i = -1; i <= 1; i++) pena(t.x, t.z, i * .22); } if (Math.hypot(P.x - b.x, P.z - b.z) < 2.6) machuca(); if (b.t > T) poe('voa'); break; }
      case 'tonto': perto(b.x, 0, b.z, 5); o = { voa: 0, tonto: 1, brilha: 1, furia: !!f }; mira = null; if (b.t > EQ.tontoT[f]) { poe('voa'); estoura(V3(b.x, 1, b.z), 8, 0x6a5040, 8); area(b.x, b.z, 3.6); E.noiseHit(.4, .25, 500); } break;
      case 'furia': perto(b.x * .98, 3, b.z * .98, 2); o.abre = 1; o.freq = 13; break;
    }
    const l = Math.hypot(b.x, b.z); if (b.st !== 'mira' && l > 15) { b.x *= 15 / l; b.z *= 15 / l; }
    if (mira) { let d = Math.atan2(mira.x - b.x, mira.z - b.z) - b.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); b.yaw += d * Math.min(1, dt * (o.mergulha ? 12 : 4.5)); }
    px.g.position.set(b.x, b.y, b.z); px.g.rotation.y = b.yaw; px.pose(dt, o); px.g.updateMatrixWorld(true); px.bico(vB); px.corpo(vC); px.cabeca(vH); clarao.position.copy(vB); clarao.intensity = o.brilha ? 26 : o.abre > .5 ? 12 : 0;
  }
  // onde é perigoso agora? devolve pra onde fugir (os amigos enxergam os mesmos avisos que você)
  function foge(p) {
    for (const o of avisos) if (o.on) { const d = Math.hypot(p.x - o.m.position.x, p.z - o.m.position.z); if (d < o.r + .8) return [p.x - o.m.position.x + .01, p.z - o.m.position.z + .01]; }
    if (b.st === 'mira') { const dx = p.x - b.x, dz = p.z - b.z, s = Math.sin(b.a0), c = Math.cos(b.a0), fr = dx * s + dz * c, l = dx * c - dz * s; if (fr > -2 && Math.abs(l) < 3.4) return [c * Math.sign(l || 1), -s * Math.sign(l || 1)]; }
    if (b.st === 'piado' && (onda.carga || onda.on)) { const a = Math.atan2(p.x - b.x, p.z - b.z) - onda.a, m = Math.atan2(Math.sin(a * 2), Math.cos(a * 2)) / 2; if (Math.abs(m) > .3) { const g = Math.atan2(p.x - b.x, p.z - b.z), s = -Math.sign(m); return [Math.cos(g) * s, -Math.sin(g) * s]; } return [0, 0]; }
    const d = Math.hypot(p.x - b.x, p.z - b.z); if (b.y < 2 && d < 4.6) return [p.x - b.x + .01, p.z - b.z]; return null;
  }
  function amigosTick(dt) {
    for (const a of R.aliados) {
      const p = a.g.position, A = a.A; a.inv -= dt; pintaVida(a); a.gira.rotation.z += ((a.cai ? 1.45 : 0) - a.gira.rotation.z) * Math.min(1, dt * 7); a.gira.visible = !(a.inv > 0 && Math.floor(a.inv * 12) % 2); a.cruz.visible = a.cai && R.luta; a.cruz.position.y = 1.5 + Math.sin(L.t * 4) * .12; if (!R.luta || a.cai || S.cine) { a.gira.position.y = a.cai ? .25 : 0; continue; }
      a.tT -= dt; let fx = foge(p), v = 3.1; if (!fx) a.viu = null; else if (a.viu == null) a.viu = U() < (b.fase ? .62 : .78) ? .25 + U() * .3 : 9;   // nem todo amigo percebe o perigo a tempo
      if (fx && (a.viu -= dt) < 0) v = 4.7; else {
        if (a.tT <= 0 || Math.hypot(a.tx - p.x, a.tz - p.z) < .5) { a.tT = 2 + U() * 2.5; const g = Math.atan2(p.x - b.x, p.z - b.z) + (U() - .5) * 1.7, d = b.st === 'tonto' ? 5.5 : 8 + U() * 5; a.tx = b.x + Math.sin(g) * d; a.tz = b.z + Math.cos(g) * d; const l = Math.hypot(a.tx, a.tz); if (l > AR - 2) { a.tx *= (AR - 2) / l; a.tz *= (AR - 2) / l; } }
        fx = [a.tx - p.x, a.tz - p.z]; }
      for (const c of R.aliados) if (c !== a && !c.cai) { const dx = p.x - c.g.position.x, dz = p.z - c.g.position.z, d = Math.hypot(dx, dz); if (d < 1.3 && d > .01) { fx[0] += dx / d; fx[1] += dz / d; } }
      const l = Math.hypot(fx[0], fx[1]); if (l > .1) { const nx = p.x + fx[0] / l * v * dt, nz = p.z + fx[1] / l * v * dt; let ok = false; if (!E.blocked(nx, p.z)) { p.x = nx; ok = true; } if (!E.blocked(p.x, nz)) { p.z = nz; ok = true; } if (!ok) a.tT = 0; a.anda += dt * 11; }
      a.gira.position.y = Math.abs(Math.sin(a.anda)) * .11 + (a.id === 'larenjo' ? .25 : 0); a.gira.rotation.z += Math.sin(a.anda) * .02;
      a.cd -= dt; if (a.cd <= 0 && !a.arma && b.st !== 'furia') { a.cd = A.cad * (.85 + U() * .3); lanca(a); }
    }
  }
  function lanca(a) { const o = livre(joga); if (!o) return; const w = ARM[a.A.arma]; o.on = true; o.t = 2.2; o.a = a; o.volta = false; o.bico = b.st === 'tonto' || b.st === 'pousa' ? U() < .85 : U() < .5; o.m.material = w.m; o.m.scale.setScalar(w.s); o.m.visible = true; o.m.position.copy(a.g.position).setY(a.A.alt * .8); a.gira.rotation.z = .3; if (a.f2) { a.arma = true; a.f.visible = false; a.f2.visible = true; } E.tone(500 + a.A.vel * 12, .06, .012, 'triangle'); }
  const volta = a => { a.arma = false; if (a.f2) { a.f.visible = true; a.f2.visible = false; } };
  function atira() {   // sai do cano (ou do seu peito, em 3ª pessoa) na direção da mira; no toque e no controle a mira ajuda um pouco
    const o = livre(tiros); if (!o) return; const cam = E.camera, t3 = E.third && E.third(); if (t3) { E.dirOlhar(vD); vM.set(P.x, 1.35, P.z); } else { cam.getWorldDirection(vD); maq.boca(vM); }
    const og = t3 ? vM : cam.position; vT.copy(vB).sub(og); const dB = vT.length(), an = vT.normalize().dot(vD), aj = E.isTouch || E.entrada === 'pad' ? .975 : .9985; if (an > aj) vD.copy(vT);
    vT.copy(og).addScaledVector(vD, Math.max(6, dB)); o.on = true; o.t = 1.5; o.m.visible = true; o.m.position.copy(vM); o.v.copy(vT).sub(vM).normalize().multiplyScalar(40); maq.tiro(); E.tone(760 + U() * 120, .05, .022, 'square', null, 0, 0, 320); E.noiseHit(.05, .05, 1500);
    if (b.st === 'voa' && b.esq <= 0 && an > .985 && U() < .5) { b.esq = b.fase ? 1.3 : 2; b.dx = (U() < .5 ? -1 : 1) * 1.9; E.noiseHit(.25, .1, 900); }   // ele vê o tiro saindo e desvia
  }
  const coberto = (p) => { for (const c of cob) if (p.y < c.h && Math.hypot(p.x - c.x, p.z - c.z) < c.r) return true; return false; };
  function voam(dt) {
    for (const o of tiros) if (o.on) { const p = o.m.position; o.t -= dt; p.addScaledVector(o.v, dt); if (R.luta && p.distanceTo(vB) < 1.35) { fere(1, true); R.mk = .12; estoura(p, 3, 0xff8fb1); E.noiseHit(.05, .09, 2600, null, 'highpass'); some(o); } else if (R.luta && (p.distanceTo(vC) < 2.4 || p.distanceTo(vH) < 1.4)) { fere(1, false); estoura(p, 2, 0xe8708a); some(o); } else if (o.t <= 0 || p.y < 0 || coberto(p)) { if (p.y < .1) estoura(p, 1, 0xe8708a, 2); some(o); } }
    for (const o of joga) if (o.on) { const p = o.m.position, A = o.a.A; o.t -= dt; const al = o.volta ? vT.copy(o.a.g.position).setY(1.4) : o.bico ? vB : vC, d = vD.copy(al).sub(p), l = d.length(); p.addScaledVector(d, Math.min(1, A.vel * dt / (l || 1))); o.m.material.rotation = L.t * 11; if (l < (o.volta ? .6 : 1)) { if (o.volta) { volta(o.a); some(o); } else { if (R.luta) fere(A.dano * EQ.amigo, o.bico, .4); estoura(p, 4, parseInt(A.cor.slice(1), 16)); if (o.a.f2) { o.volta = true; o.t = 3; } else some(o); } } else if (o.t <= 0) { volta(o.a); some(o); } }
    for (const o of inim) if (o.on) { const p = o.m.position; o.t -= dt; if (o.tipo === 'galho') o.v.y -= 18 * dt; p.addScaledVector(o.v, dt); if (o.tipo === 'galho') { o.m.rotation.x += dt * 9; o.m.rotation.y += dt * 4; } else { vT.copy(p).add(o.v); o.m.lookAt(vT); if (o.tipo === 'pena') { o.m.rotateZ(L.t * 8); if (p.y < 2.1 && Math.hypot(p.x - P.x, p.z - P.z) < .62) { machuca(); some(o); continue; } let hit = false; for (const a of R.aliados) if (!a.cai && p.y < 2 && Math.hypot(p.x - a.g.position.x, p.z - a.g.position.z) < .55) { machucaA(a); hit = true; break; } if (hit || p.y < .05 || coberto(p)) { some(o); continue; } } } if (o.t <= 0) some(o); }
    for (const o of avisos) if (o.on) { o.t -= dt; const k = 1 - o.t / o.T; o.m.userData.d.scale.setScalar(Math.max(.05, k)); o.m.children[0].material.opacity = .55 + Math.sin(L.t * 20) * .3; if (o.t <= 0) { some(o); if (R.luta) o.f(); } }
    for (const o of faisca) if (o.on) { o.t -= dt; o.v.y -= 12 * dt; o.m.position.addScaledVector(o.v, dt); o.m.scale.setScalar(Math.max(.01, o.t * 2)); if (o.t <= 0) some(o); }
    if (onda.on) { const r0 = onda.r; onda.r += dt * 12.5; onda.g.position.set(onda.x, .8, onda.z); onda.g.rotation.y = onda.a; onda.g.scale.set(onda.r, 1.6 + Math.sin(L.t * 30) * .3, onda.r); onda.g.children[0].material.opacity = Math.max(.1, .8 - onda.r / 45); const bate = p => { const d = Math.hypot(p.x - onda.x, p.z - onda.z); if (d < r0 - .3 || d > onda.r + .3) return false; const a = Math.atan2(p.x - onda.x, p.z - onda.z) - onda.a, m = Math.atan2(Math.sin(a * 2), Math.cos(a * 2)) / 2; return Math.abs(m) > ABRE; }; if (bate(P)) machuca(); for (const a of R.aliados) if (!a.cai && bate(a.g.position)) machucaA(a); if (onda.r > 38) { onda.on = false; onda.g.visible = onda.s.visible = false; } }
    R.it -= dt; if (R.luta && R.it <= 0) { R.it = R.aliados.length ? 20 : 12; const o = R.hp < R.max && livre(itens); if (o) { const a = U() * 6.283, d = 4 + U() * 11; o.on = true; o.t = 12; o.m.visible = true; o.m.position.set(Math.sin(a) * d, .9, Math.cos(a) * d); if (E.blocked(o.m.position.x, o.m.position.z)) some(o); else { E.tone(990, .2, .04, 'triangle'); E.tone(1320, .3, .04, 'triangle', null, .1); } } }
    for (const o of itens) if (o.on) { o.t -= dt; o.m.position.y = .9 + Math.sin(L.t * 4) * .15; if (Math.hypot(o.m.position.x - P.x, o.m.position.z - P.z) < 1.2) { R.hp = Math.min(R.max, R.hp + 1); E.sfx.chime(); some(o); } else if (o.t <= 0) some(o); }
  }

  /* ================= AS CENAS ================= */
  const VOCE = t => ['VOCÊ', t];
  async function telaoLiga() {
    if (R.viuTela) return; R.viuTela = true;
    await E.cena(async c => {
      c.corta({ x: P.x, y: 1.6, z: P.z }, { x: X0, y: 2, z: FZ }); await c.espera(.5); led.material.color.setHex(0x30ff50); E.sfx.click(); await c.espera(.6); telao.visible = reflexo.visible = true; R.tela = .01; E.noiseHit(.6, .3, 4000, null, 'highpass'); E.tone(58, 2.4, .12, 'sawtooth'); L.glitchT = .5;
      await c.camera({ x: X0, y: 2.1, z: FZ + 15.5 }, { x: X0, y: 3.4, z: FZ }, 2.4); await c.espera(.6); c.camera({ x: X0, y: 2.6, z: FZ + 12.6 }, { x: X0, y: 3.7, z: FZ }, 24);
      await E.conversa([[TX, 'Você fez toda a sua jornada, mas não decidiu quem era você.', CT], [TX, 'Por isso, eu acordei mais cedo desta vez.', CT], [TX, 'Eu absorvi o café de Naviraí e estou forte. Muito forte.', CT, { anim: 'treme' }], [TX, 'Eu espero que você tenha feito sua oração, pois o que vem a seguir decidirá o futuro de todos.', CT, { anim: 'treme' }]]);
      L.glitchT = 1; E.noiseHit(1, .3, 2500, null, 'highpass'); await c.espera(.7); escuro(true, .25); await c.espera(.7);
    });
    escuro(true, 0); await espera(.15); PI.st = 1; lugar('ruinas'); E.osd('<span class="rec">● REC</span>', ''); P.set(0, 0, 15); E.player.yaw = 0; E.player.pitch = 0; E.player.camY = L.eye; E.save(); E.marcaCap && E.marcaCap('piado'); escuro(false, 1.4); chegada();
  }
  const espera = s => new Promise(r => E.later(s, r));
  async function chegada() {   // as ruínas, o Passarex descendo e os amigos chegando
    if (R.chegando) return; R.chegando = true; E.setMusic(null); px.g.visible = true; Object.assign(b, { st: 'cena', x: 0, y: 34, z: -4, yaw: 0 }); R.cenaPose = { voa: 1, freq: 5 }; R.desce = 0; R.aliados.forEach(a => { a.g.visible = false; }); formacao();
    await E.cena(async c => {
      c.corta({ x: 17, y: 11, z: 22 }, { x: -6, y: 4, z: -20 }); E.noiseHit(3, .08, 300); await c.camera({ x: -15, y: 8, z: 19 }, { x: 4, y: 3, z: -22 }, 4.6);
      c.corta({ x: 1.6, y: 1.5, z: 11 }, { x: 0, y: 14, z: -4 }); E.whistle(.12, { pitch: .7 }); R.desce = 1; c.camera({ x: 3.4, y: 1.5, z: 11.5 }, { x: 0, y: 6.2, z: -4 }, 2.6); await c.espera(2.5); b.y = 0; R.desce = 0; R.cenaPose = { voa: 0, abre: 1, brilha: 1 }; E.noiseHit(.9, .45, 150); c.treme(1.6); estoura(V3(0, .4, -4), 20, 0x7a7078, 11); E.scream(.3); L.glitchT = .6; c.titulo('PASSAREX · O PIADO SUPREMO'); await c.espera(2.4); c.titulo('');
      if (jer) { px.g.updateMatrixWorld(true); const q = jer.g.getWorldPosition(V3()); jer.ri(); c.corta({ x: q.x + 1.6, y: q.y - .6, z: q.z + 6.2 }, { x: q.x, y: q.y + .5, z: q.z }); c.camera({ x: q.x + .9, y: q.y + .5, z: q.z + 4.4 }, { x: q.x, y: q.y + .7, z: q.z }, 1.6); E.tone(660, .12, .06, 'square'); E.tone(880, .2, .06, 'square', null, .12); await c.espera(1.2);
        await E.conversa([['JERUALDO', 'TREMAM, PLEBEUS! Eu disse que ia subir na vida!', CORV.jerualdo, { anim: 'pulo', ico: '!' }], [TX, 'Tem... um abacaxi na minha cabeça.', CT], ['JERUALDO', 'É uma coroa! Uma coroa que já vem com coroa! Agora ande, montaria. Ataque enquanto eu jogo coisas.', CORV.jerualdo]]); }
      R.cenaPose = { voa: 0 }; R.arma = 1; c.corta({ x: 1.5, y: 1.5, z: 18.6 }, { x: 0, y: 4.2, z: -4 }); E.sfx.pick(); await c.espera(.7); await E.conversa([VOCE('Eu não vou conseguir vencer sozinho...')]);
      if (R.aliados.length) {
        c.corta({ x: 0, y: 2.4, z: 3.4 }, { x: 0, y: 1, z: 13.4 }); for (const a of R.aliados) { a.g.visible = true; estoura(a.g.position.clone().setY(1), 3, parseInt(a.A.cor.slice(1), 16), 5); E.tone(440 + U() * 300, .16, .05, 'triangle'); await c.espera(.28); }
        const fl = R.aliados.slice(0, 3); for (const a of fl) { const p = a.g.position; c.camera({ x: p.x * .7, y: 1.6, z: p.z - 3 }, { x: p.x, y: a.A.alt * .62, z: p.z }, .7); await E.conversa([[...a.A.chega, a.A.cor, { anim: 'pulo' }]]); }
        c.corta({ x: 0, y: 3.4, z: 21 }, { x: 0, y: 3.2, z: -4 }); await c.espera(1);
      } else { c.corta({ x: 0, y: 5.4, z: 20.5 }, { x: 0, y: 1, z: 6 }); await c.espera(1.4); await E.conversa([VOCE('(Ninguém veio. Então vai ser sozinho mesmo.)')]); }
    });
    R.aliados.forEach(a => { a.g.visible = true; }); if (E.L === L) { PI.viu = 1; E.save(); comeca(); }
  }
  async function derrota() {
    R.luta = false; R.fogo = false; R.rean = null; limpa(); if (bT) bT.style.display = 'none'; E.perigo && E.perigo(null); E.temaFim && E.temaFim(false); E.setMusic(null); const todos = R.aliados.length && R.aliados.every(a => !a.cai); poe('cena'); b.y = 0; b.x *= .5; b.z *= .5; R.cenaPose = { voa: 0, abre: .2, cab: .7 };
    PI.st = 2; E.marcaCap && E.marcaCap('piado'); E.save(); E.conquista('piado'); if (todos) E.conquista('piado_todos'); E.noiseHit(1.4, .4, 200); E.scream(.3); L.glitchT = .8; R.aliados.forEach(a => { a.cai = false; a.hp = a.A.vida; });
    await E.cena(async c => {
      const a = Math.atan2(P.x - b.x, P.z - b.z), s = Math.sin(a), k = Math.cos(a); b.yaw = a; c.corta({ x: b.x + s * 14 + k * 3, y: 2.2, z: b.z + k * 14 - s * 3 }, { x: b.x, y: 5, z: b.z }); c.treme(1); await c.espera(1.8); c.camera({ x: b.x + s * 11 + k * 2, y: 4.6, z: b.z + k * 11 - s * 2 }, { x: b.x + s * 1.4, y: 6.6, z: b.z + k * 1.4 }, 14); R.boca = 1;
      await E.conversa([[TX, 'Então... nem mesmo minha forma final, o Piado Supremo, foi capaz de vencer você.', CT], [TX, 'Sua determinação foi maior do que eu imaginava.', CT], [TX, 'Mas isso não muda o que aconteceu. Você ainda é o Registro 1368.', CT]]); R.boca = 0; if (jer) await E.conversa([['JERUALDO', 'Isto também fazia parte do plano. A parte ruim.', CORV.jerualdo, { anim: 'treme' }]]);
      E.whistle(.1); await c.espera(.8); R.cenaPose = { voa: 1, freq: 9 }; R.fuga = .1; E.noiseHit(1.6, .25, 600); await c.camera({ x: b.x + s * 9, y: 2, z: b.z + k * 9 }, { x: b.x - 6, y: 20, z: b.z - 26 }, 2.8); await c.espera(.5);
    });
    R.fuga = 0; px.g.visible = false; calmaria(true);
  }
  function calmaria(agora) {   // a praça depois: amigos espalhados, o portal no meio, a música triste
    b.st = 'fora'; px.g.visible = false; clarao.intensity = 0; R.arma = 0; R.portal = true; L.musicaR = true; E.osd('<span class="rec">● REC</span>', 'NAVIRAÍ — MS · REGISTRO 1368'); E.atualizaMusica(); if (R.guardou) { E.segurando = espeto; R.guardou = false; }
    R.aliados.forEach((a, i) => { const n = R.aliados.length; let an = i / n * 6.283 + .5, d = 7.5 + (i % 3) * 2.6; for (let k = 0; k < 20 && E.blocked(Math.sin(an) * d, Math.cos(an) * d); k++) an += .16; poeAliado(a, Math.sin(an) * d, Math.cos(an) * d); a.g.visible = true; a.cai = false; a.gira.visible = true; a.gira.rotation.z = 0; volta(a); E.circle(a.g.position.x, a.g.position.z, .35); });
    if (E.blocked(P.x, P.z)) P.set(0, 0, 4.2); L.speed = 2.4; const po2 = E.portal(0, 0, 0, 'REGISTRO 1368', '#9fb8ff'); po2.scale.setScalar(1.25); R.po = po2;
    E.interact(E.hitbox(2.6, 3.4, 1.4, 0, 1.7, 0), { label: () => S.dlg || S.cine ? '' : '[E] Atravessar o portal', act: () => { if (R.foi || S.dlg || S.cine) return; R.foi = true; F.final = 'C'; E.sfx.chime(); L.glitchT = .6; E.goTo('casa'); } });
    if (agora) { E.later(.6, () => E.toast('Ele fugiu<small>converse com quem veio · o portal está no centro da praça</small>')); E.later(6, () => E.say(ids.length ? '(Eles ficaram. Dá pra conversar antes de ir.)' : '(Eu venci sozinho. O silêncio também ficou.)', 4)); }
  }

  /* ================= FASE ================= */
  L.ambience = bus => { E.loopNoise('lowpass', 95, 0, .09, bus); R.vento = E.loopNoise('bandpass', 420, .6, 0, bus); };
  lugar(R.onde); if (PI.st === 2) calmaria(false);
  L.enter = () => {
    escuro(false, PI.st ? .8 : 1.6);
    if (R.onde === 'sala') { E.osd('■ STOP', ''); E.later(2.4, () => { if (!R.viuTela) E.say('(Não tem parede. Não tem teto. Só o barulho do meu passo.)', 4); }); E.later(9, () => { if (!R.viuTela) E.say('(Lá no fundo tem uma luzinha vermelha.)', 3.5); }); }
    else { E.osd('<span class="rec">● REC</span>', PI.st === 2 ? 'NAVIRAÍ — MS · REGISTRO 1368' : ''); if (PI.st === 1) { if (PI.viu) E.later(.8, () => { R.arma = 1; comeca(); }); else chegada(); } }
  };
  L.missaoNome = () => 'O PIADO SUPREMO';
  L.objetivo = () => S.cine ? null : R.onde === 'sala' ? 'Ande até o fim da sala.' : R.luta ? (vivos().length < R.aliados.length ? 'Acerte o bico e reanime quem caiu.' : 'Acerte o bico do Passarex.') : PI.st === 2 ? 'Converse com quem ficou e atravesse o portal.' : 'Prepare-se.';
  L.hint = () => R.onde === 'sala' ? { text: 'Siga a luzinha vermelha até o fim da sala.', target: V3(X0, 1.4, FZ + 6) } : R.luta ? { text: 'O bico é o ponto fraco. Espere ele pousar de bico aberto ou acerte sem parar até ele cair tonto. Acertar enche as cartas do Blaster de Goiaba.', target: vB.clone() } : PI.st < 2 ? { text: 'Ele está vindo. Mire no bico.', target: V3(0, 4, 0) } : { text: 'O portal está no centro da praça.', target: V3(0, 1.4, 0) };
  L.update = dt => {
    if (R.onde === 'sala') {
      R.pe.position.set(P.x, .02, P.z); led.visible = Math.floor(L.t * 1.2) % 2 === 0 || R.viuTela; if (!R.viuTela && P.z < FZ + 11) telaoLiga(); if (telao.visible) { R.tela = Math.min(1, R.tela + dt * 1.6); R.pt = (R.pt || 0) - dt; if (R.pt <= 0) { R.pt = .07; pintaTela(); } }
      R.som = (R.som ?? 6) - dt; if (R.som <= 0 && !R.viuTela) { R.som = 5 + U() * 6; [() => E.noiseHit(1.4, .05, 240), () => E.tone(1900, .5, .008, 'sine', null, 0, 0, 1700), () => E.whistle(.012, { pan: U() * 2 - 1, pitch: .85 })][U() * 3 | 0](); }
    } else {
      if (R.vento) R.vento.gain.value = .05 + Math.sin(L.t * .4) * .025; { const a = po.geometry.attributes.position; for (let i = 0; i < a.count; i++) { let y = a.getY(i) - dt * .5; if (y < 0) y += 14; a.setY(i, y); a.setX(i, a.getX(i) + dt * .5 * (i % 3 - .4)); if (a.getX(i) > 25) a.setX(i, -25); } a.needsUpdate = true; }
      if (b.st === 'cena') { if (R.desce) b.y += (0 - b.y) * Math.min(1, dt * 1.6); if (R.fuga) { R.fuga += dt; b.y += dt * 9 * Math.min(1.6, R.fuga); b.z -= dt * 13 * Math.min(1.4, R.fuga); b.x -= dt * 4; b.yaw += (Math.PI - b.yaw) * Math.min(1, dt * 3); } px.g.position.set(b.x, b.y, b.z); px.g.rotation.y = b.yaw; px.pose(dt, { ...R.cenaPose, fala: R.boca && E.vozAtiva() }); }
      if (R.luta && !S.dead) {
        if (!S.cine) R.tL += dt; R.inv -= dt; if (!S.cine || b.st === 'furia') chefe(dt); if (R.luta && !S.cine) { R.cdT = (R.cdT || 0) - dt; if (R.fogo && R.cdT <= 0 && !S.dlg && !(bl.on && bl.sup)) { R.cdT = EQ.cad; atira(); }
          if (R.rean) { const q = R.rean.a.g.position; R.rean.t += dt; if (Math.hypot(q.x - P.x, q.z - P.z) > 3.2) R.rean = null; else if (R.rean.t >= 1.3) { const a = R.rean.a; a.cai = false; a.hp = Math.ceil(a.A.vida * .7); a.inv = 2; R.rean = null; E.sfx.chime(); estoura(q.clone().setY(1), 6, 0x6aff9a, 4); } } }
      }
      amigosTick(dt); if (!S.dead && !S.cine) voam(dt); jer && jer.tick(S.dead || S.cine && b.st === 'furia' ? 0 : dt, R.luta && !S.dead && !S.cine); bl.tick(dt); maq.tick(dt, !!(R.arma && !S.cine && !S.dead && !(E.third && E.third()) && PI.st < 2)); pintaHud(dt);
      if (R.shake > 0) { R.shake -= dt; E.camera.position.x += (U() - .5) * R.shake * .3 * E.calma(); E.camera.position.y += (U() - .5) * R.shake * .3 * E.calma(); }
      if (R.po && !S.trans) R.po.rotation.y = Math.atan2(P.x, P.z);
    }
    if (L.redT > 0) L.redT -= dt; L.red = Math.max(0, L.redT || 0) * .9; if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .6 : 0;
  };
  Object.assign(R, { comeca, chegada, fere, px, vB, vC, foge, onda, avisos, inim, faixa, cob, telaoLiga, fala, PI, machuca });
}
