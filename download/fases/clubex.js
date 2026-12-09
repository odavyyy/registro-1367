// CLUBEX · o hub multiplayer (v2.14). Uma fase só, grande: praça no meio e as atividades em volta.
// Parkour (3 percursos), Pega-pega, Esconde-esconde, Piso Instável, Batalha de Goiabas, Sinuca e o Arquivo (fases antigas).
// A lógica das partidas é do anfitrião da sala (E.net.isHost()); os outros só obedecem e mostram. Veja net.js.
import { abrirSinuca } from '../sinuca.js';

const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
const DIFS = [{ n: 'Fácil', c: 0x4ad08a }, { n: 'Médio', c: 0xe8c040 }, { n: 'Difícil', c: 0xe0503c }];
const TIPOS = [   // goiabas da batalha
  { id: 'doce', n: 'Goiaba doce', ico: '🍈', dano: 1, vel: 15, cd: .45, cor: 0x8ac048, raio: .45, info: 'rápida' },
  { id: 'azeda', n: 'Goiaba azeda', ico: '🟢', dano: 0, vel: 12, cd: .8, cor: 0xc8e040, raio: .6, info: 'deixa lento por 2,5s' },
  { id: 'dourada', n: 'Goiaba dourada', ico: '🟡', dano: 2, vel: 24, cd: 2.4, cor: 0xffd23a, raio: .4, info: 'dano dobro, recarrega devagar' },
  { id: 'explosiva', n: 'Goiaba explosiva', ico: '💥', dano: 1, vel: 10, cd: 3, cor: 0xff6a3a, raio: .5, info: 'explode em área (2,8m)', area: 2.8 },
];

export function build(E, L) {
  const { THREE } = E, S = E.state, NET = E.net, lam = E.lam, basic = E.basic, player = E.player;
  const me = NET.me;
  E.scene.background = new THREE.Color(0x120a26);
  E.scene.fog = new THREE.FogExp2(0x1a0f36, .0085);
  E.camera.far = 260;
  L.floor = 'stone'; L.speed = 3.1; L.eye = 1.62; L.reach = 2.6; L.semAssombro = true;
  L.spawn = { x: 0, z: 7, yaw: 0, pitch: .02 };
  L.clock = () => 'CLUBEX';
  E.osd('▶ CLUBEX', 'Hub multiplayer');
  const T = () => NET.now();

  /* ============ luz, céu ============ */
  E.add(new THREE.HemisphereLight(0xb9a4ff, 0x2a1840, 1.05));
  const sol = E.add(new THREE.DirectionalLight(0xffd8f0, .8)); sol.position.set(-30, 50, 20);
  const ceuT = E.canvasTex(256, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#07041a'); gr.addColorStop(.6, '#2a1250'); gr.addColorStop(1, '#6a2a6a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = mulberry(5); for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${.3 + r() * .7})`; g.fillRect(r() * w, r() * h * .8, 1 + (r() > .9), 1); }
  });
  const dome = E.add(new THREE.Mesh(new THREE.SphereGeometry(240, 16, 10), new THREE.MeshBasicMaterial({ map: ceuT, side: THREE.BackSide, fog: false, depthWrite: false })));
  dome.renderOrder = -2;
  const lua = E.add(new THREE.Mesh(new THREE.CircleGeometry(14, 24), new THREE.MeshBasicMaterial({ color: 0xffe9b0, fog: false, depthWrite: false }))); lua.position.set(-80, 90, -170); lua.lookAt(0, 0, 0);

  /* ============ plataformas (chão, percursos, pisos) + física vertical ============ */
  const PL = [], SOL = [];
  const v = L.vert = { y: 0, vy: 0, g: true, on: null };
  function plat(o) {
    o.th = o.th ?? .6; o.x0 = o.x; o.z0 = o.z; o.dx = o.dz = 0; o.ativa = true; o.drop = 0;
    const geo = o.k === 'c' ? new THREE.CylinderGeometry(o.r, o.r, o.th, 28) : new THREE.BoxGeometry(o.w, o.th, o.d);
    const m = new THREE.Mesh(geo, o.mat || lam({ color: o.cor ?? 0x3a2a68 })); m.position.set(o.x, o.top - o.th / 2, o.z); L.group.add(m); o.mesh = m; L.occluders.push(m);
    PL.push(o); if (o.solid) SOL.push(o); return o;
  }
  const dentro = (o, x, z) => o.k === 'c' ? Math.hypot(x - o.x, z - o.z) <= o.r : Math.abs(x - o.x) <= o.w / 2 && Math.abs(z - o.z) <= o.d / 2;
  function suporte(x, z, y) {
    let best = -1e9, qual = null;
    for (const o of PL) { if (!o.ativa || o.solid || o.top > y + .62 || o.top <= best) continue; if (dentro(o, x, z)) { best = o.top; qual = o; } }
    return { top: best, o: qual };
  }
  L.ground = (x, z) => { const r = suporte(x, z, 99); return r.top > -1e8 ? r.top : 0; };
  function movePlat(t) {
    for (const o of PL) {
      if (o.mov) { const a = Math.sin((t / o.mov.per + o.mov.ph) * 6.2832) * o.mov.amp, nx = o.x0 + (o.mov.eixo === 'x' ? a : 0), nz = o.z0 + (o.mov.eixo === 'z' ? a : 0); o.dx = nx - o.x; o.dz = nz - o.z; o.x = nx; o.z = nz; o.mesh.position.x = nx; o.mesh.position.z = nz; }
      if (o.blink) { const c = o.blink.on + o.blink.off, k = ((t + o.blink.ph) % c + c) % c, on = k < o.blink.on; o.ativa = on; o.mesh.visible = on || k > o.blink.on + o.blink.off - .5 && Math.floor(t * 12) % 2 === 0; if (!on && k < o.blink.on + .01) o.mesh.visible = false; o.mesh.material.opacity = 1; }
      if (o.tile) tileTick(o, t);
    }
  }
  L.walkable = (x, z) => {
    for (const o of SOL) if (dentro(o, x, z) && o.top > v.y + .6 && o.top - o.th < v.y + 1.8) return false;
    return mundoOk(x, z);
  };
  const REGIOES = [   // onde dá pra andar (o resto é vazio ou parede invisível)
    (x, z) => Math.hypot(x, z) < 19,
    (x, z) => Math.abs(x) < 46 && z < -14 && z > -270,                  // parkour
    (x, z) => Math.abs(z) < 3.4 && x > 14 && x < 36,                    // caminho leste
    (x, z) => Math.hypot(x - 52, z) < 17.5,                             // arena de goiabas
    (x, z) => Math.abs(z) < 3.4 && x < -14 && x > -34,                  // caminho oeste
    (x, z) => Math.hypot(x + 54, z) < 22,                               // piso instável
    (x, z) => Math.abs(x) < 3.4 && z > 14 && z < 34,                    // caminho sul
    (x, z) => Math.hypot(x, z - 54) < 21,                               // pátio
  ];
  const mundoOk = (x, z) => REGIOES.some(f => f(x, z));

  /* ============ praça ============ */
  const pisoT = E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#2a1c4e'; g.fillRect(0, 0, w, h); g.fillStyle = '#34246a'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); g.strokeStyle = '#5a3aa8'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [14, 14]);
  plat({ k: 'c', x: 0, z: 0, r: 19, top: 0, th: 1.2, mat: lam({ map: pisoT }) });
  const neon = (cor, r, y) => { const m = E.add(new THREE.Mesh(new THREE.RingGeometry(r, r + .35, 48), basic({ color: cor, side: THREE.DoubleSide }))); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
  neon(0xff5ad0, 9, .02); neon(0x5ad8ff, 17.4, .02); neon(0xffd94a, 5.5, .02);
  const palco = E.add(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4, .5, 24), lam({ color: 0x5a2a8a }))); palco.position.y = .25;
  const letreiro = E.add(new THREE.Mesh(new THREE.PlaneGeometry(9, 2.6), basic({ transparent: true, side: THREE.DoubleSide, map: E.canvasTex(256, 74, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'bold 64px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff3ad0'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.fillText('CLUBEX', w / 2, h / 2 + 2); }) }))); letreiro.position.set(0, 4.6, 0);
  L.billboards.push(letreiro);
  const goiabaG = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lam({ color: 0x8ac048, flatShading: true }))); goiabaG.position.set(0, 2.2, 0);
  E.circle(0, 0, 3.8);
  for (let i = 0; i < 14; i++) {   // postes de luz
    const a = i / 14 * 6.2832, x = Math.cos(a) * 17.6, z = Math.sin(a) * 17.6;
    if (Math.abs(x) < 4 && z < 0 || Math.abs(z) < 4 && Math.abs(x) > 12 || Math.abs(x) < 4 && z > 0) continue;
    const p = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 3.2, 6), lam({ color: 0x3a3a5a }))); p.position.set(x, 1.6, z);
    const b = E.add(new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6), basic({ color: [0xffd94a, 0xff8ad8, 0x8ae8ff][i % 3] }))); b.position.set(x, 3.4, z); E.circle(x, z, .25);
  }
  const placa = (txt, x, z, ry, cor = '#ffd94a', w = 5.2) => {
    const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(w, w * .3), basic({ transparent: true, side: THREE.DoubleSide, map: E.canvasTex(256, 76, (g, ww, hh) => { g.fillStyle = 'rgba(14,8,30,.88)'; g.fillRect(0, 0, ww, hh); g.strokeStyle = cor; g.lineWidth = 4; g.strokeRect(3, 3, ww - 6, hh - 6); g.fillStyle = cor; g.font = '34px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ls = txt.split('\n'); ls.forEach((l, i) => g.fillText(l, ww / 2, hh / 2 + (i - (ls.length - 1) / 2) * 30, ww - 14)); }) })));
    m.position.set(x, 2.6, z); m.rotation.y = ry; return m;
  };
  const pilar = (x, z, h = 2.6) => { const m = E.add(new THREE.Mesh(new THREE.BoxGeometry(.3, h, .3), lam({ color: 0x4a3a7a }))); m.position.set(x, h / 2, z); };
  function portao(x, z, txt, cor, ry, acao, rotulo) {
    pilar(x - 2.4, z); pilar(x + 2.4, z); placa(txt, x, z, ry, cor);
    const hb = E.hitbox(5, 2.6, 1.4, x, 1.3, z); E.interact(hb, { label: () => rotulo(), act: acao });
    return hb;
  }

  /* ============ percursos de parkour ============ */
  const CURSOS = [];
  function gerarCurso(id, x0, z0, n, dif, seed) {
    const r = mulberry(seed), cor = DIFS[dif].c, mat = lam({ color: cor, flatShading: true });
    const sz = [4.2, 3.2, 2.5][dif], gMin = [1.5, 2.2, 2.9][dif], gMax = [2.2, 3.0, 3.5][dif], beam = [1.8, 1.3, 1], cps = [{ x: x0, y: 0, z: z0 }];
    let z = z0, y = 0, x = x0;
    const gap = () => gMin + r() * (gMax - gMin);
    plat({ x: x0, z: z0, w: 9, d: 9, top: 0, th: 1, cor: 0x2e2060 });
    z -= 4.5;
    const caixa = (cx, cz, w, d, top, o = {}) => plat(Object.assign({ x: cx, z: cz, w, d, top, mat, th: .7 }, o));
    const tipos = dif === 0 ? ['reta', 'reta', 'viga', 'escada', 'zig'] : dif === 1 ? ['reta', 'viga', 'movel', 'pisca', 'zig', 'mola', 'escada'] : ['reta', 'viga', 'movel', 'pisca', 'zig', 'mola', 'movel', 'pisca'];
    for (let i = 0; i < n; i++) {
      const t = tipos[r() * tipos.length | 0];
      if (t === 'reta') { for (let k = 0; k < 3; k++) { const g = gap(); z -= g + sz / 2; x = Math.max(x0 - 8, Math.min(x0 + 8, x + (r() - .5) * 2 * [1.5, 3, 4][dif])); y = Math.max(0, Math.min(6, y + (r() < .4 ? (r() > .5 ? .7 : -.5) : 0))); caixa(x, z, sz, sz, y); z -= sz / 2; } }
      else if (t === 'viga') { const g = gap(); const len = 8 + r() * 4; z -= g + len / 2; caixa(x, z, beam[dif], len, y, { th: .4 }); z -= len / 2; }
      else if (t === 'escada') { for (let k = 0; k < 4; k++) { z -= 1.9 + sz / 2; y += .7; caixa(x, z, sz, 2.4, y); z -= sz / 2 - .5; } }
      else if (t === 'zig') { for (let k = 0; k < 4; k++) { const g = gap() * .8; z -= g + 1.2; x = x0 + (k % 2 ? 3.4 : -3.4) * (dif + 1) / 2; caixa(x, z, 2.4, 2.4, y); z -= 1.2; } x = x0; }
      else if (t === 'movel') {
        const g = gap() * .6; z -= g + 1.5; caixa(x0, z, 3, 3, y); z -= 1.5;
        const per = [5, 4, 3.2][dif], amp = [3, 3.4, 3.8][dif]; z -= 3.6; const mp = caixa(x0, z, 3.2, 3.2, y, { mov: { eixo: 'x', amp, per, ph: r() }, cor: 0xff8ad8 }); mp.mesh.material = lam({ color: 0xff8ad8 }); z -= 3.6;
        z -= 1.5; caixa(x0, z, 3.4, 3, y); z -= 1.5; x = x0;
      } else if (t === 'pisca') { for (let k = 0; k < 4; k++) { const g = gap() * .7; z -= g + 1.6; const b = caixa(x0 + (r() - .5) * 3, z, 3.2, 3.2, y, { blink: { on: [2.4, 1.8, 1.3][dif], off: [1, 1.4, 1.7][dif], ph: k * .9 } }); b.mesh.material = lam({ color: 0x8ae0ff, transparent: true }); z -= 1.6; } x = x0; }
      else if (t === 'mola') { z -= 2.4; caixa(x0, z, 3, 3, y); z -= 1.5; const m = caixa(x0, z - 1.6, 2, 2, y, { th: .5, mola: 12.5 }); m.mesh.material = lam({ color: 0xffd94a }); z -= 2.6; y += 2.2; z -= 5.6; caixa(x0, z, sz + 1, sz + 1, y); z -= (sz + 1) / 2; x = x0; }
      if (i % 4 === 3 && i < n - 1) {   // checkpoint
        z -= gap() + 3; const c = caixa(x0, z, 6, 6, y, { th: 1 }); c.mesh.material = lam({ color: 0xffffff }); const f = E.add(new THREE.Mesh(new THREE.BoxGeometry(.2, 3, .2), lam({ color: 0xdddddd }))); f.position.set(x0 + 2.4, y + 1.5, z); const b = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.5, .9), basic({ color: cor, side: THREE.DoubleSide }))); b.position.set(x0 + 3.2, y + 2.6, z);
        cps.push({ x: x0, y, z }); z -= 3;
      }
    }
    z -= gap() + 5; const fim = caixa(x0, z, 10, 10, y, { th: 1 }); fim.mesh.material = lam({ color: 0xffd23a });
    for (const s of [-1, 1]) { const p = E.add(new THREE.Mesh(new THREE.BoxGeometry(.5, 6, .5), lam({ color: 0xffd23a }))); p.position.set(x0 + s * 4, y + 3, z); }
    const arco = E.add(new THREE.Mesh(new THREE.BoxGeometry(8.5, .6, .6), lam({ color: 0xffd23a }))); arco.position.set(x0, y + 6, z);
    placa('CHEGADA', x0, z, 0, '#ffd94a', 6).position.y = y + 4.4;
    const c = { id, dif, x0, z0, cps, fim: { x: x0, y, z }, minY: -14, n };
    CURSOS.push(c); return c;
  }
  const PONTOS = [-8, 0, 8];
  gerarCurso(0, -28, -30, 8, 0, 101); gerarCurso(1, 0, -30, 10, 1, 202); gerarCurso(2, 28, -30, 12, 2, 303);
  // a ligação da praça até as três pistas (plataformas largas)
  plat({ x: -28, z: -22, w: 9, d: 6, top: 0, th: 1, cor: 0x2e2060 }); plat({ x: 0, z: -22, w: 9, d: 6, top: 0, th: 1, cor: 0x2e2060 }); plat({ x: 28, z: -22, w: 9, d: 6, top: 0, th: 1, cor: 0x2e2060 });
  plat({ x: -14, z: -19.5, w: 28.6, d: 4, top: 0, th: 1, cor: 0x2e2060 }); plat({ x: 14, z: -19.5, w: 28.6, d: 4, top: 0, th: 1, cor: 0x2e2060 });
  // segredo: goiaba dourada num cantinho difícil de alcançar
  { const sx = -39, sz = -60, sy = 7; plat({ x: sx, z: sz, w: 2.4, d: 2.4, top: sy, cor: 0xffd23a, th: .5 });
    plat({ x: -36, z: -52, w: 2.4, d: 2.4, top: 3.6, cor: 0xffd23a, th: .5 }); plat({ x: -39, z: -56, w: 2.2, d: 2.2, top: 5.4, cor: 0xffd23a, th: .5 });
    const gd = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 1), basic({ color: 0xffe066 }))); gd.position.set(sx, sy + 1, sz);
    L.secreto = { m: gd, x: sx, y: sy, z: sz }; }

  /* ============ arena da Batalha de Goiabas ============ */
  const ARENA = { x: 52, z: 0, r: 15.5 };
  plat({ k: 'c', x: ARENA.x, z: ARENA.z, r: 17, top: 0, th: 1.2, mat: lam({ color: 0x4a2a5a }) });
  { const m = E.add(new THREE.Mesh(new THREE.TorusGeometry(15.6, .35, 6, 40), basic({ color: 0xff5a8a }))); m.rotation.x = Math.PI / 2; m.position.set(ARENA.x, .25, ARENA.z); }
  const cobertura = [];
  for (const [dx, dz] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [4.6, 4.6], [-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6]]) {
    if (!dx && !dz) { E.circle(ARENA.x, ARENA.z, 1.3); cobertura.push({ x: ARENA.x, z: ARENA.z, r: 1.3 }); const c = E.add(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 3, 8), lam({ color: 0x7a3a8a }))); c.position.set(ARENA.x, 1.5, ARENA.z); continue; }
    const c = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.9, 1, 2.2, 7), lam({ color: 0x5a3a9a, flatShading: true }))); c.position.set(ARENA.x + dx, 1.1, ARENA.z + dz); E.circle(ARENA.x + dx, ARENA.z + dz, .95); cobertura.push({ x: ARENA.x + dx, z: ARENA.z + dz, r: .95 });
  }
  const SPAWNS_PVP = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832 + .3; return { x: ARENA.x + Math.cos(a) * 12.5, z: ARENA.z + Math.sin(a) * 12.5, yaw: Math.atan2(-Math.cos(a), Math.sin(a)) + 0 }; });

  /* ============ piso instável ============ */
  const PISO = { x: -54, z: 0, n: 7, s: 3.3 };
  const tiles = [];
  for (let i = 0; i < PISO.n; i++) for (let j = 0; j < PISO.n; j++) {
    const x = PISO.x + (i - 3) * PISO.s, z = PISO.z + (j - 3) * PISO.s;
    const t = plat({ x, z, w: PISO.s - .12, d: PISO.s - .12, top: .5, th: .5, mat: lam({ color: (i + j) % 2 ? 0x4ab0e8 : 0x8a6ae8, transparent: true }), tile: true }); t.idx = tiles.length; tiles.push(t);
  }
  const pads = [[-3 - 3.4 * 0 + 0, 0]].length && [
    { x: PISO.x + 4 * PISO.s + 1, z: PISO.z, w: 4, d: 7 }, { x: PISO.x - 4 * PISO.s - 1, z: PISO.z, w: 4, d: 7 }, { x: PISO.x, z: PISO.z + 4 * PISO.s + 1, w: 7, d: 4 }, { x: PISO.x, z: PISO.z - 4 * PISO.s - 1, w: 7, d: 4 },
  ].map(p => plat({ x: p.x, z: p.z, w: p.w, d: p.d, top: 0, th: 1, cor: 0x2e2060 }));
  plat({ x: -30, z: 0, w: 22, d: 6, top: 0, th: 1, cor: 0x2e2060 });
  plat({ x: -22, z: 0, w: 18, d: 6, top: 0, th: 1, cor: 0x2e2060 });
  plat({ x: -41, z: 0, w: 8, d: 6, top: 0, th: 1, cor: 0x2e2060 });
  plat({ x: 27, z: 0, w: 22, d: 6, top: 0, th: 1, cor: 0x2e2060 });
  function tileTick(o, t) {
    const G = games.piso;
    if (!G) { if (o.sujo) { reseta(o); o.sujo = false; } return; }
    if (G.fim) return;
    const dt = t - G.t0 - G.tf[o.idx];
    if (dt < -1.4) { if (o.sujo) { reseta(o); o.sujo = false; } return; }
    o.sujo = true;
    if (dt < 0) { o.mesh.position.x = o.x0 + Math.sin(t * 60) * .06; o.mesh.material.color.setHex(0xff5a4a); return; }
    o.ativa = false; o.mesh.position.y = o.top - o.th / 2 - dt * dt * 14; o.mesh.rotation.x = dt * .8; o.mesh.material.opacity = Math.max(0, 1 - dt * .6); o.mesh.visible = dt < 1.8;
  }
  function reseta(o) { o.ativa = true; o.mesh.visible = true; o.mesh.position.set(o.x0, o.top - o.th / 2, o.z0); o.mesh.rotation.x = 0; o.mesh.material.opacity = 1; o.mesh.material.color.setHex((Math.floor((o.x0 - PISO.x) / PISO.s + 3) + Math.floor((o.z0 - PISO.z) / PISO.s + 3)) % 2 ? 0x4ab0e8 : 0x8a6ae8); }

  /* ============ pátio (pega-pega e esconde-esconde) ============ */
  const PATIO = { x: 0, z: 54, r: 19.5 };
  plat({ k: 'c', x: PATIO.x, z: PATIO.z, r: 21, top: 0, th: 1.2, mat: lam({ color: 0x2e5a3a }) });
  plat({ x: 0, z: 24, w: 7, d: 20, top: 0, th: 1, cor: 0x2e2060 });
  { const r = mulberry(9);
    const paredes = [[-8, -6, 8, 1.2], [8, -8, 1.2, 8], [-3, 0, 1.2, 9], [10, 4, 7, 1.2], [-12, 6, 1.2, 8], [3, 10, 8, 1.2], [-6, 12, 6, 1.2], [14, -2, 1.2, 6], [-14, -6, 5, 1.2], [0, -12, 8, 1.2], [6, 0, 1.2, 5], [-10, 14, 5, 1.2]];
    for (const [dx, dz, w, d] of paredes) { const o = plat({ x: PATIO.x + dx, z: PATIO.z + dz, w, d, top: 3.6, th: 3.6, cor: 0x4a8a5a, solid: true }); o.mesh.material = lam({ color: 0x3a7a4a, flatShading: true }); }
    for (let i = 0; i < 8; i++) { const a = r() * 6.28, d = 4 + r() * 13, x = PATIO.x + Math.cos(a) * d, z = PATIO.z + Math.sin(a) * d, b = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1.1, 1), lam({ color: 0x2a9a3a, flatShading: true }))); b.position.set(x, .8, z); b.scale.y = 1.2; E.circle(x, z, 1.1); }
  }

  /* ============ sinuca, arquivo, quiosque ============ */
  const mesaPos = { x: -12, z: 13 };
  { const g = new THREE.Group(); g.position.set(mesaPos.x, 0, mesaPos.z); E.add(g);
    const b = new THREE.Mesh(new THREE.BoxGeometry(5, .35, 2.8), lam({ color: 0x5a3a22 })); b.position.y = 1; g.add(b);
    const f = new THREE.Mesh(new THREE.BoxGeometry(4.5, .1, 2.3), lam({ color: 0x1a8a4a })); f.position.y = 1.2; g.add(f);
    for (const [x, z] of [[-2.2, -1.1], [2.2, -1.1], [-2.2, 1.1], [2.2, 1.1]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.3, 1, .3), lam({ color: 0x3a2412 })); p.position.set(x, .5, z); g.add(p); }
    for (let i = 0; i < 6; i++) { const bo = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), basic({ color: [0xffd94a, 0xff4a4a, 0x4a8aff, 0xffffff, 0x222222, 0xff8a2a][i] })); bo.position.set(-.6 + (i % 3) * .3, 1.35, -.3 + (i / 3 | 0) * .3); g.add(bo); }
    E.solid(mesaPos.x - 2.6, mesaPos.x + 2.6, mesaPos.z - 1.5, mesaPos.z + 1.5);
    E.interact(E.hitbox(5.4, 1.6, 3.2, mesaPos.x, .9, mesaPos.z), { label: () => '[E] Mesa de sinuca (8-ball)', act: () => abrirSinuca(E, NET) });
    placa('SINUCA\n8-BALL', mesaPos.x, mesaPos.z - 2.6, 0, '#8affd0', 3.4).position.y = 3; }
  { const x = 12, z = 13, h = E.hitbox(3, 3, 3, x, 1.5, z);
    const arco = E.add(new THREE.Mesh(new THREE.TorusGeometry(1.8, .28, 8, 24, Math.PI), basic({ color: 0xc8a0ff }))); arco.position.set(x, 0, z); arco.rotation.y = 0;
    const vort = E.add(new THREE.Mesh(new THREE.CircleGeometry(1.5, 20), basic({ color: 0x6a3ad8, transparent: true, opacity: .7, side: THREE.DoubleSide }))); vort.position.set(x, 1.7, z); L.vortice = vort;
    placa('ARQUIVO\nfases antigas', x, z - 2.4, 0, '#c8a0ff', 3.6).position.y = 4.2;
    E.interact(h, { label: () => '[E] Arquivo: visitar as fases que você já jogou', act: () => abreArquivo() }); }
  // quiosque: sino, patinho, banco
  { const x = 14, z = -11; const sino = E.add(new THREE.Mesh(new THREE.ConeGeometry(.5, .8, 10), lam({ color: 0xffd23a }))); sino.position.set(x, 1.9, z); const pe = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.08, .1, 1.5, 6), lam({ color: 0x6a4a2a }))); pe.position.set(x, .75, z); E.circle(x, z, .5);
    E.interact(E.hitbox(1.6, 2.4, 1.6, x, 1.4, z), { label: () => '[E] Tocar o sino (todos ouvem)', act: () => { NET.say('sino', {}); sinoFaz(); } });
    const px = 11.5, pz = -13; const pato = E.add(new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), lam({ color: 0xf4c828 }))); pato.position.set(px, .5, pz); pato.scale.set(1, .8, 1.2); const bico = E.add(new THREE.Mesh(new THREE.BoxGeometry(.3, .12, .25), lam({ color: 0xe8701c }))); bico.position.set(px, .55, pz + .55); E.circle(px, pz, .55);
    E.interact(E.hitbox(1.4, 1.4, 1.4, px, .7, pz), { label: () => '[E] Apertar o patinho', act: () => { NET.say('pato', {}); patoFaz(me); } });
    const bx = -14, bz = -11; const banco = E.add(new THREE.Mesh(new THREE.BoxGeometry(2.4, .5, .9), lam({ color: 0x8a5a2a }))); banco.position.set(bx, .45, bz);
    E.interact(E.hitbox(2.6, 1.2, 1.4, bx, .6, bz), { label: () => '[E] Sentar no banco', act: () => NET.emote('sentar') });
    placa('QUIOSQUE', 12.8, -9, 0, '#ffd94a', 3).position.y = 3.2; }
  function sinoFaz() { try { for (let i = 0; i < 3; i++) E.tone(1046 - i * 120, .9, .05, 'triangle', null, i * .22); } catch (e) {} NET.msg('🔔 Ding dong!'); }
  function patoFaz(quem) { try { E.tone(520, .09, .06, 'square'); E.tone(380, .12, .06, 'square', null, .09); } catch (e) {} }
  NET.on('sino', () => sinoFaz()); NET.on('pato', () => patoFaz());

  /* ============ portões das atividades ============ */
  const joga = (g, cfg) => NET.toHost('g.join', { g, cfg });
  const rotJog = (nome, g) => () => { const l = lob(); return l && l.g === g && l.ids.includes(me.id) ? `Esperando começar... (${l.ids.length} na fila)` : `[E] ${nome}`; };
  const GATE_Z = -15.4;
  for (let c = 0; c < 3; c++) portao(PONTOS[c], GATE_Z, `PARKOUR ${DIFS[c].n.toUpperCase()}\ncorrida valendo`, '#' + DIFS[c].c.toString(16).padStart(6, '0'), 0, () => joga('race', { c }), rotJog('Entrar na corrida · ' + DIFS[c].n, 'race'));
  portao(0, 9, 'MURAL\ncódigo e amigos', '#ffd94a', Math.PI, () => E.abrirMural({ dentro: true }), () => '[E] Mural: seu código, entrar na sala de um amigo, convidar');
  portao(-4, 16, 'PEGA-PEGA\n2+ jogadores', '#ff8f6a', Math.PI, () => joga('pega', {}), rotJog('Pega-pega', 'pega'));
  portao(4, 16, 'ESCONDE-ESCONDE\n2+ jogadores', '#9fe3aa', Math.PI, () => joga('esconde', {}), rotJog('Esconde-esconde', 'esconde'));
  portao(-16, -4.5, 'PISO INSTÁVEL\nsobreviva!', '#7fd4ff', Math.PI / 2, () => joga('piso', {}), rotJog('Piso Instável', 'piso'));
  portao(16, -4.5, 'GOIABAS\ntodos contra todos', '#ff5a8a', -Math.PI / 2, () => joga('pvp', { modo: 'dm' }), rotJog('Batalha de Goiabas · todos contra todos', 'pvp'));
  portao(16, 4.5, 'GOIABAS\nem times', '#ffb04a', -Math.PI / 2, () => joga('pvp', { modo: 'time' }), rotJog('Batalha de Goiabas · em times', 'pvp'));

  /* ============ lobby e partidas ============ */
  const lobEst = { l: null };
  const lob = () => lobEst.l;
  const MIN = { race: 1, pega: 2, esconde: 2, piso: 1, pvp: 2 };
  const NOMES = { race: 'Corrida de Parkour', pega: 'Pega-pega', esconde: 'Esconde-esconde', piso: 'Piso Instável', pvp: 'Batalha de Goiabas' };
  let jogoAtual = null;            // { g, ... } a partida em que EU estou
  const games = {};                // estado de cada jogo (nesta máquina)
  let hostJogo = null;             // só no anfitrião: a partida em andamento
  let hostLob = null;
  NET.on('g.join', (d, from) => {   // anfitrião
    if (!NET.isHost() || !d || !MIN[d.g]) return;
    if (hostJogo) { NET.say('g.no', { a: from, why: `${NOMES[hostJogo.g]} em andamento. Quer assistir? Use 👥 › 👁` }); if (from === me.id) NET.msg(`${NOMES[hostJogo.g]} em andamento`, 'espere acabar ou assista pelo 👥'); return; }
    if (!hostLob) { hostLob = { g: d.g, cfg: d.cfg || {}, ids: [], fim: T() + 12 }; }
    if (hostLob.g !== d.g) { const w = 'Já tem uma fila de ' + NOMES[hostLob.g]; if (from === me.id) NET.msg(w); else NET.say('g.no', { a: from, why: w }); return; }
    if (!hostLob.ids.includes(from)) hostLob.ids.push(from);
    NET.say('g.lob', hostLob); lobEst.l = hostLob;
  });
  NET.on('g.lob', d => { lobEst.l = d; if (d && d.ids && d.ids.length && !jogoAtual) NET.msg(`Fila: ${NOMES[d.g]}`, `começa em ${Math.max(0, d.fim - T()) | 0}s · vá até o portão e aperte E`); });
  NET.on('g.no', d => { if (d && d.a === me.id) NET.msg(d.why); });
  NET.on('g.cancel', d => { lobEst.l = null; NET.msg('Partida cancelada', d && d.why || ''); });
  NET.on('g.go', go => {
    lobEst.l = null; if (jogoAtual) return;
    const Gm = JOGOS[go.g]; if (!Gm) return;
    if (!go.ids.includes(me.id)) { NET.msg(`${NOMES[go.g]} começou`, 'assista pelo 👥 › 👁'); return; }
    jogoAtual = { g: go.g, go, t0: go.t0 }; games[go.g] = Gm.ini(go) || games[go.g];
  });
  NET.on('g.end', fim => {
    const J = jogoAtual; lobEst.l = null; hostJogo = null;
    if (J && JOGOS[J.g]) { JOGOS[J.g].fim && JOGOS[J.g].fim(fim); if (J.g !== 'piso') delete games[J.g]; }
    NET.marcas.clear(); jogoAtual = null; mostraRank(fim);
    NET.pExtra.pr = undefined; NET.pExtra.z2 = undefined; NET.botoes(true, false);
    E.later(7, () => { if (!jogoAtual && L.id === 'clubex') { tp(0, 0, 8); NET.hud(null); } });
    reseta_ud();
  });
  function reseta_ud() { L.speed = 3.1; v.y = Math.max(v.y, 0); }
  function mostraRank(f) {
    if (!f || !f.rank) return;
    const meu = f.rank.findIndex(r => r.id === me.id);
    const medalha = ['🥇', '🥈', '🥉'];
    NET.hud(`${NOMES[f.g]} · ${f.msg || 'fim!'}`, f.rank.slice(0, 8).map((r, i) => `${medalha[i] || (i + 1) + 'º'} ${r.n}  ${r.txt || ''}`).join('\n'));
    setTimeout(() => { if (!jogoAtual) NET.hud(null); }, 9000);
    if (meu >= 0) { const g = f.g; NET.stats(g + '.jogos', 1); if (meu === 0 && f.rank.length > 1) NET.stats(g + '.vitorias', 1); NET.stats('fichas', Math.max(1, 4 - meu) + (f.rank.length > 1 && meu === 0 ? 2 : 0)); }
    NET.sfx('festa');
  }
  const tp = (x, y, z, yaw) => { player.pos.set(x, 0, z); v.y = y; v.vy = 0; v.g = true; if (yaw !== undefined) player.yaw = yaw; player.camY = y + L.eye; };
  const euId = () => me.id;
  const jogadoresDe = ids => ids.map(id => NET.players.get(id)).filter(Boolean);
  const nome = id => (NET.players.get(id) || {}).n || id;
  function hostFim(g, rank, msg) { if (!hostJogo) return; hostJogo = null; NET.say('g.end', { g, rank, msg }); NET.dispatchLocal('g.end', { g, rank, msg }); }

  const JOGOS = {};

  /* ---- corrida de parkour ---- */
  JOGOS.race = {
    ini(go) {
      const c = CURSOS[go.cfg.c], i = go.ids.indexOf(me.id), G = { c, t0: go.t0, cp: 0, fim: false, ult: 0, prog: 0 };
      const pos = { x: c.x0 + (i - (go.ids.length - 1) / 2) * 1.6, z: c.z0 };
      tp(pos.x, 0, pos.z, 0); G.pos = pos; G.cur = c.id; run = { c, t0: go.t0, cp: 0, corrida: true };
      NET.botoes(true, false); return G;
    },
    fim(f) { run = null; },
  };
  let run = null;   // meu percurso atual (corrida ou treino livre)
  function runTick(dt) {
    const j = jogoAtual && jogoAtual.g === 'race' ? games.race : null, ag = T();
    // treino livre: começa a contar quando você passa da linha de saída
    if (!run) {
      for (const c of CURSOS) if (Math.abs(player.pos.x - c.x0) < 6 && player.pos.z < c.z0 - 5 && player.pos.z > c.z0 - 9 && v.y < 1) { run = { c, t0: ag, cp: 0, corrida: false }; NET.msg(`Treino · ${DIFS[c.dif].n}`, 'checkpoints salvam; cair volta pro último'); break; }
    }
    if (!run) return;
    const c = run.c;
    if (j && ag < j.t0) { player.pos.x = j.pos.x; player.pos.z = j.pos.z; v.y = 0; v.vy = 0; NET.hud(`${Math.ceil(j.t0 - ag)}`, `${DIFS[c.dif].n} · prepare-se`); return; }
    const t = ag - run.t0;
    // checkpoints
    for (let i = run.cp + 1; i < c.cps.length; i++) { const k = c.cps[i]; if (Math.hypot(player.pos.x - k.x, player.pos.z - k.z) < 3.6 && Math.abs(v.y - k.y) < 1.5 && v.g) { run.cp = i; NET.msg(`✔ Checkpoint ${i}/${c.cps.length - 1}`); NET.sfx('oi'); } }
    // queda
    if (v.y < -12) { const k = c.cps[run.cp]; tp(k.x, k.y, k.z); run.quedas = (run.quedas || 0) + 1; NET.sfx('em'); }
    // chegada
    if (!run.fim && Math.hypot(player.pos.x - c.fim.x, player.pos.z - c.fim.z) < 4.5 && Math.abs(v.y - c.fim.y) < 1.5) {
      run.fim = true; const tt = Math.round(t * 100) / 100, rec = NET.dados.stats['race' + c.dif + '.melhor'];
      NET.stats('race' + c.dif + '.melhor', tt, 'min'); NET.stats('race.chegadas', 1);
      NET.msg(`🏁 ${tt.toFixed(2)}s` + (!rec || tt < rec ? ' · NOVO RECORDE!' : ` · recorde ${rec.toFixed(2)}s`), DIFS[c.dif].n);
      if (run.corrida) NET.toHost('race.fin', { t: tt, q: run.quedas || 0 }); else { NET.sfx('festa'); setTimeout(() => { if (run && run.fim && !run.corrida) run = null; }, 4000); }
    }
    const prog = -(player.pos.z - c.z0) + (run.fim ? 1e3 : 0); NET.pExtra.pr = Math.round(prog * 10) / 10;
    // placar ao vivo
    let linhas = '';
    if (run.corrida && jogoAtual) {
      const todos = jogadoresDe(jogoAtual.go.ids).map(p => ({ n: p.n, pr: p.eu ? NET.pExtra.pr : p.pr || 0, fin: p.fin })).sort((a, b) => b.pr - a.pr);
      linhas = todos.map((p, i) => `${i + 1}º ${p.n}${p.pr > 900 ? ' 🏁' : ''}`).join('\n');
    } else linhas = `recorde: ${(NET.dados.stats['race' + c.dif + '.melhor'] || 0) ? NET.dados.stats['race' + c.dif + '.melhor'].toFixed(2) + 's' : '—'}`;
    NET.hud(`${run.fim ? '🏁 ' : ''}${t.toFixed(2)}s`, `${DIFS[c.dif].n} · cp ${run.cp}/${c.cps.length - 1}${run.quedas ? ' · quedas ' + run.quedas : ''}\n${linhas}`);
    if (!run.corrida && !run.fim && player.pos.z > c.z0 + 4) { run = null; NET.hud(null); }   // voltou pra praça
  }
  NET.on('race.fin', (d, from) => {   // anfitrião
    if (!NET.isHost() || !hostJogo || hostJogo.g !== 'race') return;
    const H = hostJogo; if (H.res.find(r => r.id === from)) return;
    H.res.push({ id: from, n: nome(from), t: +d.t || 99, txt: (+d.t).toFixed(2) + 's' }); const p = NET.players.get(from); if (p) p.fin = true;
    if (H.res.length >= H.ids.length) hostFim('race', H.res, 'todos chegaram');
    else if (H.res.length === 1) H.limite = T() + 40;
  });

  /* ---- pega-pega e esconde-esconde ---- */
  const pegaDur = 60, escondeEsp = 12, escondeDur = 80;
  JOGOS.pega = {
    ini(go) { NET.marcas.clear(); return spawnPatio(go); },
    fim() { NET.marcas.clear(); },
  };
  JOGOS.esconde = {
    ini(go) { NET.marcas.clear(); const G = spawnPatio(go); G.found = {}; return G; },
    fim() { NET.marcas.clear(); blind(false); },
  };
  function spawnPatio(go) {
    for (let i = 0; i < 30; i++) { const a = Math.random() * 6.28, r = 3 + Math.random() * 14, x = PATIO.x + Math.cos(a) * r, z = PATIO.z + Math.sin(a) * r; if (L.walkable(x, z) && !L.circles.some(c => Math.hypot(x - c.x, z - c.z) < c.r + .6)) { tp(x, 0, z, 0); break; } }
    return { t0: go.t0, px: player.pos.x, pz: player.pos.z };
  }
  NET.on('tag.it', d => { const G = jogoAtual && games[jogoAtual.g]; if (!G) return; G.it = d.it; G.seeker = d.it; NET.marcas.clear(); NET.marcas.set(d.it, '🔥'); if (d.it === me.id) NET.msg('🔥 Você é o PEGADOR!', 'toque em alguém'); else if (d.from === me.id) NET.msg('Pegou!'); });
  NET.on('esc.go', d => { const G = games.esconde; if (!G || !jogoAtual || jogoAtual.g !== 'esconde') return; G.seeker = d.seeker; G.t1 = d.t1; G.t0h = d.t0; NET.marcas.set(d.seeker, '🔦'); if (d.seeker === me.id) { NET.msg('🔦 Você procura!', 'de olhos fechados por ' + escondeEsp + 's'); } else NET.msg('Esconda-se!', `${nome(d.seeker)} procura em ${escondeEsp}s`); });
  NET.on('esc.found', d => { const G = games.esconde; if (!G || !jogoAtual || jogoAtual.g !== 'esconde') return; G.found[d.id] = d.t; NET.marcas.set(d.id, '👻'); if (d.id === me.id) NET.msg('👻 Te acharam!', 'agora você é fantasma'); });
  const blindEl = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:#000;z-index:33;display:none;pointer-events:none;color:#ffe9a8;font:34px VT323,monospace;align-items:center;justify-content:center;text-align:center'; document.body.appendChild(d); return d; })();
  const blind = (on, txt) => { blindEl.style.display = on ? 'flex' : 'none'; if (txt) blindEl.textContent = txt; };
  function tagTick(dt) {
    const J = jogoAtual; if (!J || (J.g !== 'pega' && J.g !== 'esconde')) return;
    const G = games[J.g], ag = T(); if (!G) return;
    if (ag < J.t0) { NET.hud(`${Math.ceil(J.t0 - ag)}`, NOMES[J.g]); player.pos.x = G.px; player.pos.z = G.pz; return; }
    if (J.g === 'pega') {
      const resta = pegaDur - (ag - J.t0); NET.hud(`${Math.max(0, resta).toFixed(0)}s`, G.it === me.id ? '🔥 VOCÊ ESTÁ PEGANDO! Encoste em alguém' : G.it ? `Fuja de ${nome(G.it)}!` : 'sorteando pegador...');
      NET.pExtra.pr = undefined;
    } else {
      if (!G.t1) { NET.hud('', 'sorteando quem procura...'); return; }
      const hiding = ag < G.t1;
      if (G.seeker === me.id) { player.pos.x = G.sx ?? (G.sx = player.pos.x); player.pos.z = G.sz ?? (G.sz = player.pos.z); blind(hiding, hiding ? `Contando... ${Math.ceil(G.t1 - ag)}` : ''); }
      else blind(false);
      const fnd = Object.keys(G.found).length;
      NET.hud(hiding ? `${Math.ceil(G.t1 - ag)}s` : `${Math.max(0, escondeDur - (ag - G.t1)).toFixed(0)}s`, hiding ? (G.seeker === me.id ? 'olhos fechados...' : 'ESCONDA-SE!') : `Achados ${fnd}/${J.go.ids.length - 1}${G.found[me.id] ? ' · você virou fantasma 👻' : ''}`);
    }
  }
  function hostTagTick(dt) {
    const H = hostJogo; if (!H || (H.g !== 'pega' && H.g !== 'esconde')) return; const ag = T(); if (ag < H.t0) return;
    const ids = H.ids.filter(id => NET.players.has(id));
    if (H.g === 'pega') {
      if (!H.it) { H.it = ids[Math.random() * ids.length | 0]; H.tempo = {}; H.ult = ag; H.cd = 0; NET.say('tag.it', { it: H.it }); NET.dispatchLocal('tag.it', { it: H.it }); }
      H.tempo[H.it] = (H.tempo[H.it] || 0) + dt;
      const a = NET.pos(H.it); if (a && ag - H.cd > 2) for (const id of ids) { if (id === H.it) continue; const b = NET.pos(id); if (b && Math.hypot(a.x - b.x, a.z - b.z) < 1.5 && Math.abs((a.y || 0) - (b.y || 0)) < 2) { H.cd = ag; const d = { it: id, from: H.it }; H.it = id; NET.say('tag.it', d); NET.dispatchLocal('tag.it', d); break; } }
      if (ag - H.t0 > pegaDur) { const rank = ids.map(id => ({ id, n: nome(id), t: H.tempo[id] || 0, txt: (H.tempo[id] || 0).toFixed(1) + 's pegando' })).sort((x, y) => x.t - y.t); hostFim('pega', rank, 'menos tempo pegando vence'); }
    } else {
      if (!H.seeker) { H.seeker = ids[Math.random() * ids.length | 0]; H.t1 = ag + escondeEsp; H.found = {}; const d = { seeker: H.seeker, t1: H.t1, t0: H.t0 }; NET.say('esc.go', d); NET.dispatchLocal('esc.go', d); }
      if (ag > H.t1) {
        const a = NET.pos(H.seeker); if (a) for (const id of ids) { if (id === H.seeker || H.found[id]) continue; const b = NET.pos(id); if (b && Math.hypot(a.x - b.x, a.z - b.z) < 2.2 && Math.abs((a.y || 0) - (b.y || 0)) < 2) { H.found[id] = ag - H.t1; const d = { id, t: H.found[id] }; NET.say('esc.found', d); NET.dispatchLocal('esc.found', d); } }
        const faltam = ids.filter(id => id !== H.seeker && !H.found[id]).length;
        if (!faltam || ag - H.t1 > escondeDur) {
          const rank = ids.filter(id => id !== H.seeker).map(id => ({ id, n: nome(id), t: H.found[id] ?? 999, txt: H.found[id] ? 'achado em ' + H.found[id].toFixed(0) + 's' : 'não foi achado!' })).sort((x, y) => y.t - x.t);
          if (!faltam) rank.push({ id: H.seeker, n: nome(H.seeker), txt: '🔦 achou todos' }), rank.unshift(rank.pop()); else rank.push({ id: H.seeker, n: nome(H.seeker), txt: '🔦 procurou' });
          hostFim('esconde', rank, faltam ? 'quem se escondeu melhor vence' : 'o caçador achou todo mundo!');
        }
      }
    }
  }

  /* ---- piso instável ---- */
  JOGOS.piso = {
    ini(go) {
      const ord = Array.from({ length: 49 }, (_, i) => i), r = mulberry(go.seed || 7);
      for (let i = ord.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [ord[i], ord[j]] = [ord[j], ord[i]]; }
      const tf = []; ord.forEach((ti, k) => { tf[ti] = 4 + k * .95 + (k > 30 ? -k * .08 : 0); });
      const G = { t0: go.t0, tf, fim: false, out: false }; games.piso = G;
      const i = go.ids.indexOf(me.id), a = i / Math.max(1, go.ids.length) * 6.28; tp(PISO.x + Math.cos(a) * 3.3 * 2, .5, PISO.z + Math.sin(a) * 3.3 * 2, 0);
      return G;
    },
    fim() { const G = games.piso; if (G) G.fim = true; setTimeout(() => { games.piso = null; }, 600); },
  };
  function pisoTick() {
    const J = jogoAtual; if (!J || J.g !== 'piso') return; const G = games.piso, ag = T(); if (!G) return;
    if (ag < G.t0) { NET.hud(`${Math.ceil(G.t0 - ag)}`, 'fique de pé!'); v.y = Math.max(v.y, .5); return; }
    const t = ag - G.t0;
    if (!G.out && v.y < -2.5) { G.out = true; NET.toHost('piso.out', { t: Math.round(t * 10) / 10 }); NET.msg('Você caiu! 😵', `sobreviveu ${t.toFixed(1)}s`); NET.marcas.set(me.id, '👻'); }
    if (G.out && v.y < -9) { tp(PISO.x + 4 * PISO.s + 1, 0, PISO.z, Math.PI / 2); }
    const vivos = jogadoresDe(J.go.ids).filter(p => !(p.eu ? G.out : p.piso)).length;
    NET.hud(`${t.toFixed(1)}s`, G.out ? 'fora! assistindo os outros' : `de pé: ${vivos}/${J.go.ids.length}`);
  }
  NET.on('piso.out', (d, from) => {
    const p = NET.players.get(from); if (p) p.piso = d.t; if (from !== me.id) NET.marcas.set(from, '👻');
    const H = hostJogo; if (!NET.isHost() || !H || H.g !== 'piso') return; H.out[from] = d.t;
    const vivos = H.ids.filter(id => H.out[id] === undefined && NET.players.has(id));
    if (H.ids.length > 1 ? vivos.length <= 1 : !vivos.length) { const rank = H.ids.map(id => ({ id, n: nome(id), t: H.out[id] ?? (T() - H.t0), txt: H.out[id] !== undefined ? H.out[id].toFixed(1) + 's' : '🏆 último de pé' })).sort((a, b) => b.t - a.t); hostFim('piso', rank, 'último de pé vence'); }
  });

  /* ---- batalha de goiabas ---- */
  const proj = [];
  const pvp = { hp: 3, tipo: 0, cd: 0, inv: 0, lento: 0, morto: 0, kills: 0 };
  const pvpMeshes = new THREE.Group(); L.group.add(pvpMeshes);
  JOGOS.pvp = {
    ini(go) {
      const i = go.ids.indexOf(me.id), s = SPAWNS_PVP[i % SPAWNS_PVP.length]; tp(s.x, 0, s.z, s.yaw);
      Object.assign(pvp, { hp: 3, cd: 0, inv: 2, lento: 0, morto: 0, kills: 0 }); proj.length = 0;
      const time = go.cfg.modo === 'time' ? go.ids.indexOf(me.id) % 2 : -1; pvp.time = time; pvp.sc = {}; pvp.times = go.cfg.modo === 'time' ? { 0: 0, 1: 0 } : null;
      NET.botoes(true, true, '🍈'); return { t0: go.t0, modo: go.cfg.modo };
    },
    fim() { for (const p of proj) pvpMeshes.remove(p.m); proj.length = 0; NET.botoes(true, false); L.speed = 3.1; },
  };
  const timeDe = id => jogoAtual ? jogoAtual.go.ids.indexOf(id) % 2 : -1;
  function atira() {
    const J = jogoAtual; if (!J || J.g !== 'pvp' || pvp.morto > 0 || pvp.cd > 0 || T() < J.t0) return;
    const tp_ = TIPOS[pvp.tipo], dir = new THREE.Vector3(); E.dirOlhar ? E.dirOlhar(dir) : E.camera.getWorldDirection(dir);
    const o = { x: player.pos.x, y: v.y + 1.35, z: player.pos.z, dx: dir.x, dy: dir.y, dz: dir.z, t: pvp.tipo, id: me.id };
    disparo(o); NET.say('pvp.tiro', o); pvp.cd = tp_.cd; NET.sfx('em');
  }
  function disparo(o) {
    const ty = TIPOS[o.t]; if (!ty) return;
    const m = new THREE.Mesh(new THREE.SphereGeometry(ty.raio * .6, 8, 6), basic({ color: ty.cor })); m.position.set(o.x, o.y, o.z); pvpMeshes.add(m);
    const l = Math.hypot(o.dx, o.dy, o.dz) || 1; proj.push({ x: o.x, y: o.y, z: o.z, vx: o.dx / l * ty.vel, vy: (ty.area ? o.dy / l * ty.vel + 4 : o.dy / l * ty.vel), vz: o.dz / l * ty.vel, t: o.t, id: o.id, m, vida: 3 });
  }
  NET.on('pvp.tiro', o => { if (jogoAtual && jogoAtual.g === 'pvp') disparo(o); });
  function boom(x, y, z, cor, r) { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), basic({ color: cor, transparent: true, opacity: .55 })); m.position.set(x, y, z); pvpMeshes.add(m); proj.push({ fx: m, vida: .35, x, y, z, vx: 0, vy: 0, vz: 0, t: -1 }); }
  function atingido(p, dano, lento) {
    if (pvp.inv > 0 || pvp.morto > 0) return;
    const ty = TIPOS[p.t];
    if (jogoAtual.go.cfg.modo === 'time' && timeDe(p.id) === timeDe(me.id)) return;
    if (lento) pvp.lento = 2.5;
    if (!dano) { NET.msg('🟢 Gosma azeda!', 'você ficou lento'); return; }
    pvp.hp -= dano; pvp.inv = .6; NET.sfx('foto'); flashVermelho();
    if (pvp.hp <= 0) { pvp.morto = 2.6; pvp.hp = 0; NET.toHost('pvp.kill', { by: p.id }); NET.marcas.set(me.id, '💀'); NET.say('pvp.morri', {}); }
  }
  NET.on('pvp.morri', (d, from) => { NET.marcas.set(from, '💀'); setTimeout(() => NET.marcas.delete(from), 2500); });
  const vermelho = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:radial-gradient(transparent 40%,rgba(255,0,40,.55));z-index:32;opacity:0;pointer-events:none;transition:opacity .35s'; document.body.appendChild(d); return d; })();
  const flashVermelho = () => { vermelho.style.transition = 'none'; vermelho.style.opacity = 1; void vermelho.offsetWidth; vermelho.style.transition = 'opacity .5s'; vermelho.style.opacity = 0; };
  function pvpTick(dt) {
    const J = jogoAtual; if (!J || J.g !== 'pvp') { for (const p of proj) pvpMeshes.remove(p.m || p.fx); proj.length = 0; return; }
    const ag = T(); if (ag < J.t0) { NET.hud(`${Math.ceil(J.t0 - ag)}`, 'Batalha de Goiabas'); return; }
    pvp.cd -= dt; pvp.inv -= dt; if (pvp.lento > 0) { pvp.lento -= dt; L.speed = 1.6; } else L.speed = 3.1;
    if (pvp.morto > 0) { pvp.morto -= dt; if (pvp.morto <= 0) { const s = SPAWNS_PVP[Math.random() * SPAWNS_PVP.length | 0]; tp(s.x, 0, s.z, s.yaw); pvp.hp = 3; pvp.inv = 2; NET.marcas.delete(me.id); } }
    for (let i = proj.length - 1; i >= 0; i--) {
      const p = proj[i]; p.vida -= dt;
      if (p.fx) { p.fx.scale.multiplyScalar(1 + dt * 4); p.fx.material.opacity = Math.max(0, p.vida * 1.5); if (p.vida <= 0) { pvpMeshes.remove(p.fx); proj.splice(i, 1); } continue; }
      const ty = TIPOS[p.t]; if (ty.area) p.vy -= 12 * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.m.position.set(p.x, p.y, p.z);
      let fim = p.vida <= 0 || p.y < .1 || Math.hypot(p.x - ARENA.x, p.z - ARENA.z) > ARENA.r + 1;
      for (const c of cobertura) if (!fim && Math.hypot(p.x - c.x, p.z - c.z) < c.r && p.y < 2.6) fim = true;
      let acertou = false;
      if (p.id !== me.id && pvp.morto <= 0) { const d = Math.hypot(p.x - player.pos.x, p.z - player.pos.z); if (d < (ty.area && fim ? ty.area : .75) && Math.abs(p.y - (v.y + 1)) < (ty.area ? 2.4 : 1.1)) { acertou = true; } }
      if (acertou || (fim && ty.area)) {
        if (ty.area) { boom(p.x, Math.max(p.y, .3), p.z, ty.cor, ty.area * .5); if (p.id !== me.id && Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < ty.area && pvp.morto <= 0) atingido(p, ty.dano, false); }
        else atingido(p, ty.dano, ty.id === 'azeda');
        if (ty.id === 'azeda' && !acertou) { }
        fim = true;
      }
      if (fim) { pvpMeshes.remove(p.m); proj.splice(i, 1); }
    }
    const modo = J.go.cfg.modo, placar = pvp.sc || {};
    NET.hud(`${Math.max(0, (J.go.cfg.dur || 120) - (ag - J.t0)).toFixed(0)}s`, `${'♥'.repeat(Math.max(0, pvp.hp))}${'♡'.repeat(Math.max(0, 3 - pvp.hp))}  ${TIPOS[pvp.tipo].ico} ${TIPOS[pvp.tipo].n}${pvp.cd > 0 ? ' · recarregando' : ''}\n` + (modo === 'time' && pvp.times ? `Time 🍈 ${pvp.times[0] || 0} × ${pvp.times[1] || 0} Time 🍑 ${' (você: ' + (pvp.time ? '🍑' : '🍈') + ')'}` : jogadoresDe(J.go.ids).map(p => `${p.n} ${placar[p.id] || 0}`).join(' · ')) + (pvp.morto > 0 ? '\n💀 reaparecendo...' : '') + '\nQ troca de goiaba · F/clique atira');
  }
  NET.on('pvp.kill', (d, from) => {   // anfitrião
    const H = hostJogo; if (!NET.isHost() || !H || H.g !== 'pvp') return;
    H.sc[d.by] = (H.sc[d.by] || 0) + 1; H.morr[from] = (H.morr[from] || 0) + 1;
    if (H.cfg.modo === 'time') { const t = H.ids.indexOf(d.by) % 2; H.times[t] = (H.times[t] || 0) + 1; }
    const msg = { sc: H.sc, times: H.cfg.modo === 'time' ? H.times : null, by: d.by, v: from }; NET.say('pvp.sc', msg); NET.dispatchLocal('pvp.sc', msg);
    const alvo = H.cfg.modo === 'time' ? 8 : 5;
    const venc = H.cfg.modo === 'time' ? (H.times[0] >= alvo ? 0 : H.times[1] >= alvo ? 1 : -1) : (H.sc[d.by] >= alvo ? 1 : -1);
    if (venc >= 0) pvpFim(H);
  });
  NET.on('pvp.sc', d => { pvp.sc = d.sc; if (d.times) pvp.times = d.times; if (d.by === me.id) { NET.msg('🍈 Você acertou ' + nome(d.v) + '!'); NET.stats('pvp.abates', 1); } });
  function pvpFim(H) {
    const rank = H.ids.map(id => ({ id, n: nome(id), t: H.sc[id] || 0, txt: `${H.sc[id] || 0} abates · ${H.morr[id] || 0} quedas` })).sort((a, b) => b.t - a.t);
    if (H.cfg.modo === 'time') { const t0 = H.times[0] || 0, t1 = H.times[1] || 0; hostFim('pvp', rank.sort((a, b) => ((H.ids.indexOf(b.id) % 2 === (t1 > t0 ? 1 : 0)) - (H.ids.indexOf(a.id) % 2 === (t1 > t0 ? 1 : 0))) || b.t - a.t), t0 === t1 ? 'empate' : `time ${t1 > t0 ? '🍑' : '🍈'} venceu (${Math.max(t0, t1)} × ${Math.min(t0, t1)})`); }
    else hostFim('pvp', rank, 'mais abates vence');
  }

  /* ---- anfitrião: abre lobbies, começa e termina partidas ---- */
  let hostT = 0, eventoT = 0;
  function hostTick(dt) {
    if (!NET.isHost()) return;
    const ag = T();
    if (hostLob && ag >= hostLob.fim) {
      const l = hostLob; hostLob = null; lobEst.l = null; const ids = l.ids.filter(id => NET.players.has(id));
      if (ids.length < MIN[l.g]) { NET.say('g.cancel', { why: `precisa de ${MIN[l.g]}+ jogadores` }); NET.msg('Partida cancelada', `precisa de ${MIN[l.g]}+ jogadores`); }
      else {
        const go = { g: l.g, cfg: Object.assign({}, l.cfg, l.g === 'pvp' ? { dur: 120 } : {}), ids, t0: ag + 4, seed: Math.random() * 1e6 | 0 };
        hostJogo = { g: l.g, cfg: go.cfg, ids, t0: go.t0, res: [], out: {}, sc: {}, morr: {}, times: { 0: 0, 1: 0 } };
        NET.say('g.go', go); NET.dispatchLocal('g.go', go);
      }
    }
    const H = hostJogo; if (!H) { eventoT -= dt; if (eventoT <= 0) { eventoT = 100 + Math.random() * 80; if (NET.players.size >= 1) chuvaHost(); } return; }
    // sai da sala = sai da partida
    H.ids = H.ids.filter(id => NET.players.has(id));
    if (!H.ids.length) { hostJogo = null; return; }
    if (H.g === 'race') { if (H.limite && ag > H.limite && H.res.length) hostFim('race', H.res, 'tempo esgotado'); else if (ag - H.t0 > 240) hostFim('race', H.res, 'tempo esgotado'); }
    else if (H.g === 'piso') { if (ag - H.t0 > 70) { const rank = H.ids.map(id => ({ id, n: nome(id), t: H.out[id] ?? 999, txt: H.out[id] !== undefined ? H.out[id].toFixed(1) + 's' : '🏆 último de pé' })).sort((a, b) => b.t - a.t); hostFim('piso', rank, 'tempo!'); } }
    else if (H.g === 'pvp') { if (ag - H.t0 > H.cfg.dur) pvpFim(H); }
    hostTagTick(dt);
  }
  NET.on('leave', (pl) => { if (!NET.isHost() || !hostJogo) return; });

  /* ---- chuva de goiabas (evento aleatório) ---- */
  let chuva = null;
  function chuvaHost() { const d = { seed: Math.random() * 1e6 | 0, t0: T() + 2 }; NET.say('chuva', d); chuvaIni(d); }
  NET.on('chuva', chuvaIni);
  function chuvaIni(d) {
    if (L.id !== 'clubex') return;
    if (chuva) for (const g of chuva.gs) L.group.remove(g.m);
    const r = mulberry(d.seed), gs = [];
    for (let i = 0; i < 14; i++) { const a = r() * 6.28, rr = 3 + r() * 13, m = new THREE.Mesh(new THREE.IcosahedronGeometry(.32, 1), basic({ color: i % 5 === 0 ? 0xffd23a : 0x8ac048 })); m.position.set(Math.cos(a) * rr, 9 + r() * 6, Math.sin(a) * rr); L.group.add(m); gs.push({ m, i, x: m.position.x, z: m.position.z, vy: 0, ok: true, ouro: i % 5 === 0 }); }
    chuva = { gs, t0: d.t0, fim: d.t0 + 22 }; NET.msg('🍈 Chuva de goiabas na praça!', 'pegue as goiabas (as douradas valem mais)');
  }
  NET.on('chuva.pega', (d, from) => { if (!NET.isHost() || !chuva) return; const g = chuva.gs[d.i]; if (!g || !g.ok) return; g.ok = false; NET.say('chuva.ok', { i: d.i, id: from }); NET.dispatchLocal('chuva.ok', { i: d.i, id: from }); });
  NET.on('chuva.ok', d => { if (!chuva) return; const g = chuva.gs[d.i]; if (!g) return; g.ok = false; L.group.remove(g.m); if (d.id === me.id) { const n = g.ouro ? 3 : 1; NET.stats('fichas', n); NET.msg(`🍈 +${n} ficha${n > 1 ? 's' : ''}`); NET.sfx('oi'); } });
  function chuvaTick(dt) {
    if (!chuva) return; const ag = T();
    for (const g of chuva.gs) { if (!g.ok || ag < chuva.t0) continue; g.m.position.y = Math.max(.5, g.m.position.y - (g.m.position.y > .55 ? 5 * dt : 0)); g.m.rotation.y += dt * 2;
      if (!g.pedido && Math.hypot(g.m.position.x - player.pos.x, g.m.position.z - player.pos.z) < 1.3 && Math.abs(g.m.position.y - v.y) < 2.2 && player.pos.length() < 19) { g.pedido = true; NET.toHost('chuva.pega', { i: g.i }); } }
    if (ag > chuva.fim) { for (const g of chuva.gs) L.group.remove(g.m); chuva = null; }
  }

  /* ============ arquivo: fases antigas ============ */
  const arq = (() => { const d = document.createElement('div'); d.className = 'cxUI cxP off'; d.style.zIndex = 40; document.body.appendChild(d); d.addEventListener('mousedown', e => e.stopPropagation()); d.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); return d; })();
  function abreArquivo() {
    const lista = E.clubexFases ? E.clubexFases() : [];
    arq.innerHTML = `<h2>Arquivo do Clubex <button class="x" data-x="1">✕</button></h2><p>Escolha uma fase que você já jogou e passeie por ela. <b>Não é cooperativo</b>: não conta pra campanha e não mexe no seu save. Seus amigos recebem o convite pra ir junto.</p>
      <div class="grade">${lista.map(f => `<button data-f="${f.id}"><b>🗺️</b><small>${f.nome}</small></button>`).join('') || '<p>Nenhuma fase liberada ainda. Jogue a campanha (ou use o código 1367).</p>'}</div>`;
    arq.classList.remove('off'); try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  }
  arq.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.x) { arq.classList.add('off'); E.lockPtr && E.lockPtr(); return; } if (b.dataset.f) { arq.classList.add('off'); NET.say('fase.chama', { f: b.dataset.f, n: E.nomeFase(b.dataset.f) }); E.clubexVai(b.dataset.f); } });
  NET.on('fase.chama', (d, from) => {
    if (!d || typeof d.f !== 'string' || !E.nomeFase) return;
    const ok = (E.clubexFases ? E.clubexFases() : []).some(f => f.id === d.f); if (!ok) { NET.msg(`${nome(from)} foi para ${String(d.n).slice(0, 40)}`, 'você ainda não liberou essa fase'); return; }
    const c = document.createElement('div'); c.className = 'cxConv'; c.innerHTML = '<span></span><button>IR JUNTO</button><button class="nao">×</button>'; c.firstChild.textContent = `${nome(from)} foi para: ${E.nomeFase(d.f)}`;
    c.children[1].onclick = () => { c.remove(); E.clubexVai(d.f); }; c.children[2].onclick = () => c.remove(); document.body.appendChild(c); setTimeout(() => c.remove(), 25000);
  });

  /* ============ entrada de teclado e laço ============ */
  let pulo = 0;
  const key = e => {
    if (NET.teclando() || S.paused || !S.started) return;
    if (e.code === 'Space') { e.preventDefault(); pulo = .14; }
    if (e.code === 'KeyF' && !NET.spectate) atira();
  };
  addEventListener('keydown', key);
  const clique = e => { if (e.button === 0 && jogoAtual && jogoAtual.g === 'pvp') atira(); };
  addEventListener('mousedown', clique);
  L.onCap = () => { if (jogoAtual && jogoAtual.g === 'pvp') { pvp.tipo = (pvp.tipo + 1) % TIPOS.length; NET.msg(`${TIPOS[pvp.tipo].ico} ${TIPOS[pvp.tipo].n}`, TIPOS[pvp.tipo].info); } };
  NET.onJump(() => { pulo = .14; }); NET.onAct(() => atira());
  L.exit = () => { removeEventListener('keydown', key); removeEventListener('mousedown', clique); blind(false); NET.marcas.clear(); NET.hud(null); NET.botoes(false, false); arq.remove(); blindEl.remove(); vermelho.remove(); NET.off('g.join'); for (const k of ['g.lob', 'g.no', 'g.cancel', 'g.go', 'g.end', 'tag.it', 'esc.go', 'esc.found', 'piso.out', 'pvp.tiro', 'pvp.morri', 'pvp.kill', 'pvp.sc', 'race.fin', 'chuva', 'chuva.pega', 'chuva.ok', 'fase.chama', 'sino', 'pato']) NET.off(k); };
  NET.registraHost = () => {};

  const G_ = 20, JUMP = 7.4;
  L.update = dt => {
    const t = T();
    movePlat(t);
    goiabaG.rotation.y += dt * .8; goiabaG.position.y = 2.2 + Math.sin(L.t * 1.6) * .2; if (L.vortice) L.vortice.rotation.z += dt * 2;
    // física vertical: pulo, queda, plataformas móveis
    if (v.on && v.g && v.on.ativa) { player.pos.x += v.on.dx; player.pos.z += v.on.dz; }
    pulo -= dt;
    const s = suporte(player.pos.x, player.pos.z, v.y);
    if (v.g && pulo > 0 && !(jogoAtual && jogoAtual.g === 'esconde' && games.esconde && games.esconde.seeker === me.id && T() < (games.esconde.t1 || 0))) { v.vy = JUMP; v.g = false; pulo = 0; }
    if (v.g && s.top < v.y - .06) v.g = false;   // saiu da beirada
    if (!v.g) {
      v.vy -= G_ * dt; v.y += v.vy * dt;
      if (v.vy <= 0 && s.top > -1e8 && v.y <= s.top) {
        v.y = s.top; v.g = true; v.vy = 0; v.on = s.o;
        if (s.o && s.o.mola) { v.vy = s.o.mola; v.g = false; NET.sfx('foto'); }
      } else if (v.y < -60) v.y = -60;
    } else { v.y = s.top > -1e8 ? s.top : v.y; v.on = s.o; if (s.top < -1e8) v.g = false; }
    // o que fazer ao cair no vazio fora de partida
    if (v.y < -16 && !jogoAtual && !run) tp(0, 0, 8, 0);
    if (L.secreto && L.secreto.m.visible) { L.secreto.m.rotation.y += dt * 3; if (Math.hypot(player.pos.x - L.secreto.x, player.pos.z - L.secreto.z) < 1.6 && Math.abs(v.y - L.secreto.y) < 1.8) { L.secreto.m.visible = false; NET.stats('fichas', 10); NET.stats('segredos', 1); NET.msg('🟡 GOIABA DOURADA SECRETA!', '+10 fichas do Clubex'); NET.sfx('festa'); } }
    runTick(dt); tagTick(dt); pisoTick(); pvpTick(dt); chuvaTick(dt);
    hostT -= dt; if (hostT <= 0) { hostT = .1; hostTick(.1); }
    // fila
    const l = lob(); if (l && !jogoAtual && !run) { const m = Math.max(0, l.fim - t); NET.hud(`${NOMES[l.g]}`, `começa em ${m | 0}s · ${l.ids.length} na fila`); } else if (!l && !jogoAtual && !run && !L.hudFixo) { /* hud limpo */ }
  };
  L.enter = () => {
    E.later(.3, () => NET.ativar());
    E.later(1.2, () => E.toast('CLUBEX<small>Enter: chat · X: emotes · M: sala e amigos · Espaço: pular · mural na praça: código e amigos</small>'));
    E.later(.5, () => NET.botoes(true, false));
  };
  L.hint = () => ({ text: 'Portões em volta da praça: parkour (norte), goiabas (leste), piso (oeste), pega e esconde (sul).', target: new THREE.Vector3(0, 1.2, -15) });
  L.debug = { games, JOGOS, CURSOS, PL, hostTick, tp, suporte, get hostJogo() { return hostJogo; }, get hostLob() { return hostLob; } };
  NET.tick = dt => {};
}

/* ============ explorar fases antigas (sem campanha, sem save, sem sustos) ============ */
export function explorarFase(E, L) {
  L.triggers.length = 0; L.events.length = 0; L.interactables.length = 0;
  L.onCap = L.onCall = L.onSwap = L.onGear = null; L.hint = null; L.semAssombro = true; L.pull = 0; L.red = 0; L.glitch = 0;
  L.clock = () => 'EXPLORAR'; E.osd('▶ EXPLORAR', 'sem campanha · só passeio');
  L.enter = () => { E.later(.4, () => E.toast('Exploração livre<small>Aperte V p/ trocar a câmera · 🏠 volta pro Clubex</small>')); mostraVolta(E, true); };
  const ex = L.exit; L.exit = () => { ex && ex(); mostraVolta(E, false); };
}
let voltaEl = null;
export function mostraVolta(E, on) {
  if (!voltaEl) { voltaEl = document.createElement('button'); voltaEl.textContent = '🏠 Voltar ao Clubex'; voltaEl.style.cssText = "position:fixed;z-index:36;left:50%;top:10px;transform:translateX(-50%);font:22px VT323,monospace;color:#f4efdc;background:rgba(18,14,34,.9);border:2px solid #ffd94a;border-radius:10px;padding:6px 14px;cursor:pointer"; document.body.appendChild(voltaEl); voltaEl.addEventListener('click', e => { e.stopPropagation(); E.goTo('clubex'); }); voltaEl.addEventListener('mousedown', e => e.stopPropagation()); voltaEl.addEventListener('touchstart', e => e.stopPropagation(), { passive: true }); }
  voltaEl.style.display = on ? '' : 'none';
}
