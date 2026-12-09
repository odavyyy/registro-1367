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
  E.scene.background = new THREE.Color(0xf6e2c8);
  E.scene.fog = new THREE.FogExp2(0xfbeedc, .0042);
  E.camera.far = 260;
  L.floor = 'stone'; L.speed = 3.1; L.eye = 1.62; L.reach = 2.6; L.semAssombro = true;
  L.spawn = { x: 0, z: 7, yaw: 0, pitch: .02 };
  L.clock = () => 'CLUBEX';
  E.osd('▶ CLUBEX', 'Hub multiplayer');
  const T = () => NET.now();

  /* ============ luz, céu ============ */
  { const nM = lam({ color: 0xffffff, emissive: 0x555555 }), r = mulberry(11);
    for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = 24 + r() * 140; const n = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(3 + r() * 6, 0), nM)); n.position.set(Math.cos(a) * d, -9 - r() * 8, Math.sin(a) * d - 60); n.scale.y = .55; } }
  E.add(new THREE.HemisphereLight(0xfff6e0, 0xc8b8e0, 1.45));
  const sol = E.add(new THREE.DirectionalLight(0xfff0c8, 1.1)); sol.position.set(-30, 50, 20);
  const ceuT = E.canvasTex(8, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#8ab8f0'); gr.addColorStop(.45, '#f6d8e8'); gr.addColorStop(.55, '#fff0d8'); gr.addColorStop(1, '#fffaf0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const dome = E.add(new THREE.Mesh(new THREE.SphereGeometry(240, 16, 10), new THREE.MeshBasicMaterial({ map: ceuT, side: THREE.BackSide, fog: false, depthWrite: false })));
  dome.renderOrder = -2;
  const lua = E.add(new THREE.Mesh(new THREE.CircleGeometry(16, 24), new THREE.MeshBasicMaterial({ color: 0xfff2c0, fog: false, depthWrite: false }))); lua.position.set(-80, 90, -170); lua.lookAt(0, 0, 0);

  /* ============ plataformas (chão, percursos, pisos) + física vertical ============ */
  const PL = [], SOL = [];
  const v = L.vert = { y: 0, vy: 0, g: true, on: null };
  function plat(o) {
    o.th = o.th ?? .6; o.x0 = o.x; o.z0 = o.z; o.dx = o.dz = 0; o.ativa = true; o.drop = 0;
    const geo = o.k === 'c' ? new THREE.CylinderGeometry(o.r, o.r, o.th, 28) : new THREE.BoxGeometry(o.w, o.th, o.d);
    const m = new THREE.Mesh(geo, o.mat || lam({ color: o.cor ?? 0xf0e4cc })); o.zf = (PL.length % 7) * .006; m.position.set(o.x, o.top - o.th / 2 - o.zf, o.z); L.group.add(m); o.mesh = m; if (m.material) { m.material.polygonOffset = true; m.material.polygonOffsetFactor = 1; m.material.polygonOffsetUnits = 1 + PL.length % 5; } L.occluders.push(m);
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
    (x, z) => z < -24 && z > -305 && ((x > -41.5 && x < -22) || (x > -8 && x < 7) || (x > 20 && x < 36.5)),   // corredores dos 3 percursos
    (x, z) => z < -15 && z > -21.6 && Math.abs(x) < 28.6,               // passarela da praça até os percursos
    (x, z) => z < -19 && z > -34.5 && [-28, 0, 28].some(cx => Math.abs(x - cx) < 4.5),   // plataformas de largada
    (x, z) => Math.abs(z) < 3.4 && x > 14 && x < 36,                    // caminho leste
    (x, z) => Math.hypot(x - 52, z) < 16.8,                             // arena de goiabas
    (x, z) => Math.abs(z) < 3.4 && x < -14 && x > -34,                  // caminho oeste
    (x, z) => Math.abs(x + 54) < 11.7 && Math.abs(z) < 11.7,                // piso instável (só onde tem chão)
    (x, z) => (Math.abs(x + 39.7) < 2.75 || Math.abs(x + 68.3) < 2.75) && Math.abs(z) < 3.5,
    (x, z) => Math.abs(x + 54) < 3.5 && Math.abs(z) < 17,
    (x, z) => Math.abs(x) < 3.4 && z > 14 && z < 34,                    // caminho sul
    (x, z) => Math.hypot(x, z - 54) < 20.5,                               // pátio
  ];
  const mundoOk = (x, z) => REGIOES.some(f => f(x, z));

  /* ============ praça ============ */
  const pisoT = E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#fff2d8'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6e6c4'; g.fillRect(0, 0, 32, 32); g.fillRect(32, 32, 32, 32); g.strokeStyle = '#e8c870'; g.lineWidth = 2; g.strokeRect(0, 0, w, h); }, [14, 14]);
  plat({ k: 'c', x: 0, z: 0, r: 19, top: 0, th: 1.2, mat: lam({ map: pisoT }) });
  plat({ x: 0, z: -16.5, w: 57.2, d: 3, top: 0, th: 1.2, mat: lam({ map: pisoT }) });   // fecha o vão entre a praça e a passarela dos percursos
  // parquinho da praça: cama elástica nos cantos (pule em cima!)
  for (const [px, pz, cor] of [[11, 11, 0xff5a8a], [-11, 11, 0x4ad0ff], [11, -11, 0xffd94a], [-11, -11, 0x7dff8a]]) {
    const t = plat({ k: 'c', x: px, z: pz, r: 1.9, top: .3, th: .5, mola: 11.5, mat: lam({ color: cor, flatShading: true }) });
    const aro = E.add(new THREE.Mesh(new THREE.TorusGeometry(1.9, .16, 6, 20), lam({ color: 0xe8b830 }))); aro.rotation.x = Math.PI / 2; aro.position.set(px, .32, pz);
  }
  const neon = (cor, r, y) => { const m = E.add(new THREE.Mesh(new THREE.RingGeometry(r, r + .35, 48), basic({ color: cor, side: THREE.DoubleSide }))); m.rotation.x = -Math.PI / 2; m.position.y = y; return m; };
  neon(0xff5ad0, 9, .02); neon(0x5ad8ff, 17.4, .02); neon(0xffd94a, 5.5, .02);
  const palco = E.add(new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4, .5, 24), lam({ color: 0xf8e8c0 }))); palco.position.y = .25;
  const letreiro = E.add(new THREE.Mesh(new THREE.PlaneGeometry(9, 2.6), basic({ transparent: true, side: THREE.DoubleSide, map: E.canvasTex(256, 74, (g, w, h) => { g.clearRect(0, 0, w, h); g.font = 'bold 64px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff3ad0'; g.shadowBlur = 14; g.fillStyle = '#fff'; g.fillText('CLUBEX', w / 2, h / 2 + 2); }) }))); letreiro.position.set(0, 4.6, 0);
  L.billboards.push(letreiro);
  const goiabaG = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), lam({ color: 0x8ac048, flatShading: true }))); goiabaG.position.set(0, 2.2, 0);
  E.circle(0, 0, 3.8);
  for (let i = 0; i < 14; i++) {   // postes de luz
    const a = i / 14 * 6.2832, x = Math.cos(a) * 17.6, z = Math.sin(a) * 17.6;
    if (Math.abs(x) < 4 && z < 0 || Math.abs(z) < 4 && Math.abs(x) > 12 || Math.abs(x) < 4 && z > 0) continue;
    const p = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.1, .14, 3.2, 6), lam({ color: 0xe8dcc0 }))); p.position.set(x, 1.6, z);
    const b = E.add(new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6), basic({ color: [0xffd94a, 0xff8ad8, 0x8ae8ff][i % 3] }))); b.position.set(x, 3.4, z); E.circle(x, z, .25);
  }
  const placa = (txt, x, z, ry, cor = '#ffd94a', w = 5.2) => {
    const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(w, w * .3), basic({ transparent: true, side: THREE.DoubleSide, map: E.canvasTex(256, 76, (g, ww, hh) => { g.fillStyle = 'rgba(14,8,30,.88)'; g.fillRect(0, 0, ww, hh); g.strokeStyle = cor; g.lineWidth = 4; g.strokeRect(3, 3, ww - 6, hh - 6); g.fillStyle = cor; g.font = '34px VT323, monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; const ls = txt.split('\n'); ls.forEach((l, i) => g.fillText(l, ww / 2, hh / 2 + (i - (ls.length - 1) / 2) * 30, ww - 14)); }) })));
    m.position.set(x, 2.6, z); m.rotation.y = ry; return m;
  };
  const pilar = (x, z, h = 3.4) => { const m = E.add(new THREE.Mesh(new THREE.BoxGeometry(.5, h, .5), lam({ color: 0xfff2e0 }))); m.position.set(x, h / 2, z); const b = E.add(new THREE.Mesh(new THREE.SphereGeometry(.38, 8, 6), lam({ color: 0xe8b830 }))); b.position.set(x, h + .2, z); };
  function portao(x, z, txt, cor, ry, acao, rotulo) {
    pilar(x - 2.9, z); pilar(x + 2.9, z); placa(txt, x, z, ry, cor);
    { const vg = E.add(new THREE.Mesh(new THREE.BoxGeometry(5.8, .3, .5), lam({ color: 0xe8b830 }))); vg.position.set(x, 3.45, z); vg.rotation.y = ry === 0 || ry === Math.PI ? 0 : Math.PI / 2; }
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
    plat({ x: x0, z: z0, w: 9, d: 9, top: 0, th: 1, cor: 0xe8dcc0 });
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
  plat({ x: -28, z: -22, w: 9, d: 6, top: 0, th: 1, cor: 0xe8dcc0 }); plat({ x: 0, z: -22, w: 9, d: 6, top: 0, th: 1, cor: 0xe8dcc0 }); plat({ x: 28, z: -22, w: 9, d: 6, top: 0, th: 1, cor: 0xe8dcc0 });
  plat({ x: -14, z: -19.5, w: 28.6, d: 4, top: 0, th: 1, cor: 0xe8dcc0 }); plat({ x: 14, z: -19.5, w: 28.6, d: 4, top: 0, th: 1, cor: 0xe8dcc0 });
  // segredo: goiaba dourada num cantinho difícil de alcançar
  { const sx = -39, sz = -60, sy = 7; plat({ x: sx, z: sz, w: 2.4, d: 2.4, top: sy, cor: 0xffd23a, th: .5 });
    plat({ x: -36, z: -52, w: 2.4, d: 2.4, top: 3.6, cor: 0xffd23a, th: .5 }); plat({ x: -39, z: -56, w: 2.2, d: 2.2, top: 5.4, cor: 0xffd23a, th: .5 });
    const gd = E.add(new THREE.Mesh(new THREE.IcosahedronGeometry(.45, 1), basic({ color: 0xffe066 }))); gd.position.set(sx, sy + 1, sz);
    L.secreto = { m: gd, x: sx, y: sy, z: sz }; }

  /* ============ arena da Batalha de Goiabas ============ */
  const ARENA = { x: 52, z: 0, r: 15.5 };
  plat({ k: 'c', x: ARENA.x, z: ARENA.z, r: 17, top: 0, th: 1.2, mat: lam({ map: pisoT }) });
  { const m = E.add(new THREE.Mesh(new THREE.TorusGeometry(15.6, .35, 6, 40), basic({ color: 0xff5a8a }))); m.rotation.x = Math.PI / 2; m.position.set(ARENA.x, .25, ARENA.z); }
  const cobertura = [];
  for (const [dx, dz] of [[0, 0], [7, 0], [-7, 0], [0, 7], [0, -7], [4.6, 4.6], [-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6]]) {
    if (!dx && !dz) { E.circle(ARENA.x, ARENA.z, 1.3); cobertura.push({ x: ARENA.x, z: ARENA.z, r: 1.3 }); const c = E.add(new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 3, 8), lam({ color: 0xf0c8f0 }))); c.position.set(ARENA.x, 1.5, ARENA.z); continue; }
    const c = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.9, 1, 2.2, 7), lam({ color: 0xcfc0f4, flatShading: true }))); c.position.set(ARENA.x + dx, 1.1, ARENA.z + dz); E.circle(ARENA.x + dx, ARENA.z + dz, .95); cobertura.push({ x: ARENA.x + dx, z: ARENA.z + dz, r: .95 });
  }
  const SPAWNS_PVP = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * 6.2832 + .3; return { x: ARENA.x + Math.cos(a) * 12.5, z: ARENA.z + Math.sin(a) * 12.5, yaw: Math.atan2(-Math.cos(a), Math.sin(a)) + 0 }; });

  /* ============ piso instável ============ */
  const PISO = { x: -54, z: 0, n: 7, s: 3.3 };
  const tiles = [];
  for (let i = 0; i < PISO.n; i++) for (let j = 0; j < PISO.n; j++) {
    const x = PISO.x + (i - 3) * PISO.s, z = PISO.z + (j - 3) * PISO.s;
    const t = plat({ x, z, w: PISO.s - .03, d: PISO.s - .03, top: .5, th: .5, mat: lam({ color: (i + j) % 2 ? 0x4ab0e8 : 0x8a6ae8, transparent: true }), tile: true }); t.idx = tiles.length; tiles.push(t);
  }
  const pads = [[-3 - 3.4 * 0 + 0, 0]].length && [
    { x: PISO.x + 14.3, z: PISO.z, w: 5.5, d: 7 }, { x: PISO.x - 14.3, z: PISO.z, w: 5.5, d: 7 }, { x: PISO.x, z: PISO.z + 14.3, w: 7, d: 5.5 }, { x: PISO.x, z: PISO.z - 14.3, w: 7, d: 5.5 },
  ].map(p => plat({ x: p.x, z: p.z, w: p.w, d: p.d, top: 0, th: 1, cor: 0xe8dcc0 }));
  plat({ x: -30, z: 0, w: 22, d: 6, top: 0, th: 1, cor: 0xe8dcc0 });
  plat({ x: -22, z: 0, w: 18, d: 6, top: 0, th: 1, cor: 0xe8dcc0 });
  plat({ x: -41, z: 0, w: 8, d: 6, top: 0, th: 1, cor: 0xe8dcc0 });
  plat({ x: 27, z: 0, w: 22, d: 6, top: 0, th: 1, cor: 0xe8dcc0 });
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
  plat({ k: 'c', x: PATIO.x, z: PATIO.z, r: 21, top: 0, th: 1.2, mat: lam({ color: 0xa8dc9a }) });
  plat({ x: 0, z: 24, w: 7, d: 20, top: 0, th: 1, cor: 0xe8dcc0 });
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
  const joga = (g, cfg) => { const m = MENU.find(x => x.g === g && (!cfg || cfg.modo === undefined || cfg.modo === (x.cfg || {}).modo)); abreVoto(m && m.k); };
  const rotJog = (nome, g) => () => { const l = lob(); return l ? `[E] Votar · começa em ${Math.max(0, l.fim - T()) | 0}s` : `[E] ${nome}: abrir votação`; };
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
  const MENU = [
    { k: 'race0', g: 'race', cfg: { c: 0 }, ico: '🏁', n: 'Corrida Maluca · Fácil', d: 'Parkour com checkpoints. O primeiro a cruzar a linha vence.', min: 1 },
    { k: 'race1', g: 'race', cfg: { c: 1 }, ico: '🏁', n: 'Corrida Maluca · Médio', d: 'Plataformas que piscam e vigas finas.', min: 1 },
    { k: 'race2', g: 'race', cfg: { c: 2 }, ico: '🏁', n: 'Corrida Maluca · Difícil', d: 'Só pra quem não tem medo de cair.', min: 1 },
    { k: 'pvp_dm', g: 'pvp', cfg: { modo: 'dm' }, ico: '🍈', n: 'Batalha de Goiabas', d: 'Todos contra todos. 3 vidas, 4 tipos de goiaba. 5 abates vencem.', min: 2 },
    { k: 'pvp_time', g: 'pvp', cfg: { modo: 'time' }, ico: '🍈', n: 'Goiabas em Times', d: 'Vermelhos × azuis. Primeiro time a 8 abates.', min: 2 },
    { k: 'piso', g: 'piso', cfg: {}, ico: '🧊', n: 'Piso da Morte', d: 'O chão cai, um pedaço por vez. Último de pé vence.', min: 1 },
    { k: 'chuva', g: 'chuva', cfg: {}, ico: '☄️', n: 'Chuva de Goiabas', d: 'Goiabas caem do céu. Olhe a sombra e saia da frente!', min: 1 },
    { k: 'rei', g: 'rei', cfg: {}, ico: '👑', n: 'Rei da Plataforma', d: 'Fique no círculo dourado (ele muda de lugar). Mais pontos vence.', min: 1 },
    { k: 'bomba', g: 'bomba', cfg: {}, ico: '💣', n: 'Goiaba Explosiva', d: 'Quem tem a bomba encosta em alguém pra passar. Quem segurar quando explodir sai.', min: 2 },
    { k: 'pega', g: 'pega', cfg: {}, ico: '🔥', n: 'Pega-pega', d: 'Quem passa menos tempo pegando vence.', min: 2 },
    { k: 'esconde', g: 'esconde', cfg: {}, ico: '🔦', n: 'Caça ao Passarex', d: 'Um caçador procura os escondidos pelo pátio.', min: 2 },
  ];
  const MIN = Object.fromEntries(MENU.map(m => [m.g, m.min]));
  const NOMES = { race: 'Corrida Maluca', pega: 'Pega-pega', esconde: 'Caça ao Passarex', piso: 'Piso da Morte', pvp: 'Batalha de Goiabas', chuva: 'Chuva de Goiabas', rei: 'Rei da Plataforma', bomba: 'Goiaba Explosiva' };
  let jogoAtual = null;            // { g, ... } a partida em que EU estou
  const games = {};                // estado de cada jogo (nesta máquina)
  let hostJogo = null;             // só no anfitrião: a partida em andamento
  let hostLob = null;              // só no anfitrião: { votos: {id: chave}, fim }
  NET.on('g.join', (d, from) => {   // anfitrião: recebe um voto
    if (!NET.isHost() || !d) return;
    const m = MENU.find(x => x.k === d.k); if (!m) return;
    if (hostJogo) { NET.say('g.no', { a: from, why: `${NOMES[hostJogo.g]} em andamento. Espere acabar.` }); if (from === me.id) NET.msg(`${NOMES[hostJogo.g]} em andamento`, 'espere acabar'); return; }
    if (!hostLob) hostLob = { votos: {}, fim: T() + 15 };
    hostLob.votos[from] = m.k;
    const todos = [...NET.players.values()].filter(p => p.f === 'clubex');
    if (todos.length > 0 && todos.every(p => hostLob.votos[p.id])) hostLob.fim = Math.min(hostLob.fim, T() + 3);
    lobPublica();
  });
  function lobPublica() { if (!hostLob) return; const d = { votos: hostLob.votos, fim: hostLob.fim }; lobEst.l = d; NET.say('g.lob', d); atualizaVoto(); }
  NET.on('g.lob', d => { const nova = !lobEst.l; lobEst.l = d; atualizaVoto(); if (nova && d && !jogoAtual && !votoAberto()) NET.msg('🗳 Votação aberta', `começa em ${Math.max(0, d.fim - T()) | 0}s · botão 🎮 ou tecla J`); });
  NET.on('g.no', d => { if (d && d.a === me.id) NET.msg(d.why); });
  NET.on('g.cancel', d => { lobEst.l = null; atualizaVoto(); NET.msg('Partida cancelada', d && d.why || ''); });
  NET.on('g.go', go => {
    lobEst.l = null; fechaVoto(); if (jogoAtual) return;
    const Gm = JOGOS[go.g]; if (!Gm) return;
    if (!go.ids.includes(me.id)) { NET.msg(`${NOMES[go.g]} começou`, 'espere acabar para jogar a próxima'); return; }
    jogoAtual = { g: go.g, go, t0: go.t0 }; games[go.g] = Gm.ini(go) || games[go.g]; atualizaVoto();
  });

  /* ---- painel de votação (dentro do lobby) ---- */
  const votoCss = document.createElement('style'); votoCss.textContent = `
    #cxVoto{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(4,2,10,.72);font-family:'VT323',monospace;color:#fff}
    #cxVoto.on{display:flex}
    #cxVoto .box{width:min(560px,94vw);max-height:92vh;overflow:auto;background:#120d22;border:3px solid #5a4aa8;border-radius:14px;padding:12px;box-shadow:0 0 40px #000}
    #cxVoto h2{margin:0 0 2px;font-size:clamp(26px,5vmin,36px);color:#ffd94a;letter-spacing:.05em}
    #cxVoto .sub{font-size:clamp(16px,3vmin,20px);color:#b9b0e0;margin-bottom:8px}
    #cxVoto button.op{display:flex;width:100%;gap:10px;align-items:center;text-align:left;margin:5px 0;padding:8px 10px;min-height:48px;background:#1d1636;border:2px solid #3d3468;border-radius:10px;color:#fff;font:inherit;font-size:clamp(18px,3.2vmin,24px);cursor:pointer;transition:transform .08s,background .12s,border-color .12s}
    #cxVoto button.op:hover,#cxVoto button.op:focus{background:#2a2050;border-color:#7a66d8;outline:0}
    #cxVoto button.op:active{transform:scale(.98)}
    #cxVoto button.op.meu{border-color:#ffd94a;background:#2c2540}
    #cxVoto .op .t{flex:1}#cxVoto .op small{display:block;font-size:.68em;color:#a89fd0;line-height:1.1}
    #cxVoto .op .n{min-width:34px;text-align:center;font-size:1.3em;color:#ffd94a}
    #cxVoto .fx{display:flex;gap:8px;margin-top:8px}
    #cxVoto .fx button{flex:1;min-height:46px;font:inherit;font-size:22px;background:#3a2a6a;color:#fff;border:2px solid #7a66d8;border-radius:10px;cursor:pointer}
    #cxVotoBtn{position:fixed;right:calc(10px + env(safe-area-inset-right));top:calc(112px + env(safe-area-inset-top));z-index:34;display:none;min-width:46px;min-height:46px;border-radius:12px;border:2px solid #7a66d8;background:rgba(20,14,40,.8);color:#fff;font-size:24px;cursor:pointer}
    body.touch #cxVotoBtn{top:calc(64px + env(safe-area-inset-top));right:calc(10px + 3 * 52px + 8px + env(safe-area-inset-right));min-width:46px;min-height:46px}#cxVotoBtn.on{display:block}#cxVotoBtn.pulsa{animation:cxp 1s infinite alternate}@keyframes cxp{to{box-shadow:0 0 14px #ffd94a;border-color:#ffd94a}}
  `; document.head.appendChild(votoCss);
  const votoEl = document.createElement('div'); votoEl.id = 'cxVoto'; document.body.appendChild(votoEl);
  const votoBtn = document.createElement('button'); votoBtn.id = 'cxVotoBtn'; votoBtn.textContent = '🎮'; votoBtn.title = 'Escolher atividade (J)'; document.body.appendChild(votoBtn);
  const votoAberto = () => votoEl.classList.contains('on');
  function abreVoto(k) {
    if (jogoAtual) return;
    if (k) NET.toHost('g.join', { k });
    if (E.destrava) E.destrava(); NET.cursor && NET.cursor(true, true);
    votoEl.classList.add('on'); atualizaVoto();
  }
  function fechaVoto() { votoEl.classList.remove('on'); }
  function atualizaVoto() {
    const l = lob(), votos = (l && l.votos) || {}, tally = {}; for (const k of Object.values(votos)) tally[k] = (tally[k] || 0) + 1;
    votoBtn.classList.toggle('on', !jogoAtual && !resEl.classList.contains('on')); votoBtn.classList.toggle('pulsa', !!l);
    if (!votoAberto()) return;
    const resta = l ? Math.max(0, l.fim - T()) | 0 : 0, qtd = [...NET.players.values()].filter(p => p.f === 'clubex').length || 1;
    votoEl.innerHTML = `<div class="box"><h2>🎮 ESCOLHA A ATIVIDADE</h2><div class="sub">${l ? `Votação: começa em ${resta}s · ${Object.keys(votos).length}/${qtd} votaram` : 'Toque numa atividade para votar. Começa 15s depois do 1º voto.'}</div>` +
      MENU.map(m => `<button class="op${votos[me.id] === m.k ? ' meu' : ''}" data-k="${m.k}"><span>${m.ico}</span><span class="t">${m.n}<small>${m.d}${m.min > 1 ? ' · ' + m.min + '+ jogadores' : ''}</small></span><span class="n">${tally[m.k] || ''}</span></button>`).join('') +
      `<div class="fx"><button data-x="1">VOLTAR AO JOGO</button></div></div>`;
    votoEl.querySelectorAll('button.op').forEach(b => b.onclick = () => { NET.toHost('g.join', { k: b.dataset.k }); NET.sfx('oi'); });
    votoEl.querySelector('[data-x]').onclick = () => { fechaVoto(); NET.cursor && NET.cursor(false); };
  }
  votoBtn.onclick = () => abreVoto();
  const votoInt = setInterval(() => atualizaVoto(), 600);
  NET.on('g.end', fim => {
    const J = jogoAtual; lobEst.l = null; hostJogo = null;
    if (J && JOGOS[J.g]) { JOGOS[J.g].fim && JOGOS[J.g].fim(fim); if (J.g !== 'piso') delete games[J.g]; }
    NET.marcas.clear(); jogoAtual = null; mostraRank(fim); atualizaVoto();
    NET.pExtra.pr = undefined; NET.pExtra.z2 = undefined; NET.botoes(true, false);
    E.later(7, () => { if (!jogoAtual && L.id === 'clubex') { tp(0, 0, 8); NET.hud(null); } });
    reseta_ud();
  });
  function reseta_ud() { L.speed = 3.1; v.y = Math.max(v.y, 0); }
  const TITULOS = [[1, 'Novato do Clubex'], [3, 'Goiaba Brava'], [6, 'Rei da Praça'], [12, 'Lenda do Clubex']];
  const resCss = document.createElement('style'); resCss.textContent = `
    #cxRes{position:fixed;inset:0;z-index:58;display:none;align-items:center;justify-content:center;background:rgba(4,2,10,.78);font-family:'VT323',monospace;color:#fff;animation:cxIn .35s}
    #cxRes.on{display:flex}@keyframes cxIn{from{opacity:0;transform:scale(1.06)}to{opacity:1;transform:none}}
    #cxRes .box{width:min(520px,94vw);max-height:94vh;overflow:auto;background:#120d22;border:3px solid #ffd94a;border-radius:14px;padding:12px;text-align:center}
    #cxRes h2{margin:0;font-size:clamp(28px,6vmin,40px);color:#ffd94a}#cxRes .msg{color:#b9b0e0;font-size:clamp(16px,3vmin,22px)}
    #cxRes .pod{display:flex;align-items:flex-end;justify-content:center;gap:8px;margin:10px 0;min-height:120px}
    #cxRes .pod div{flex:1;max-width:140px;border-radius:8px 8px 0 0;padding:4px;font-size:clamp(16px,3vmin,22px);animation:cxUp .6s both}
    @keyframes cxUp{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}
    #cxRes .p1{background:#c9a21a;height:110px;animation-delay:.35s}#cxRes .p2{background:#8a93a6;height:80px;animation-delay:.15s}#cxRes .p3{background:#a0643a;height:60px;animation-delay:.05s}
    #cxRes .pod b{display:block;font-size:1.6em;line-height:1}
    #cxRes .lin{display:flex;justify-content:space-between;padding:2px 8px;font-size:clamp(16px,3vmin,21px);text-align:left}#cxRes .lin.eu{color:#ffd94a;background:#2a2050;border-radius:6px}
    #cxRes .rec{margin-top:8px;padding:6px;background:#1d1636;border-radius:10px;font-size:clamp(17px,3.2vmin,23px)}
    #cxRes button{margin-top:8px;width:100%;min-height:48px;font:inherit;font-size:24px;background:#3a2a6a;color:#fff;border:2px solid #7a66d8;border-radius:10px;cursor:pointer}
  `; document.head.appendChild(resCss);
  const resEl = document.createElement('div'); resEl.id = 'cxRes'; document.body.appendChild(resEl);
  let resT = 0;
  function fechaRes() { resEl.classList.remove('on'); clearTimeout(resT); NET.cursor && NET.cursor(false); }
  function mostraRank(f) {
    if (!f || !f.rank) return;
    const meu = f.rank.findIndex(r => r.id === me.id), medalha = ['🥇', '🥈', '🥉'];
    let fichas = 0, tit = '';
    if (meu >= 0) {
      const g = f.g; NET.stats(g + '.jogos', 1); const venceu = meu === 0 && f.rank.length > 1; if (venceu) NET.stats(g + '.vitorias', 1);
      fichas = Math.max(1, 4 - meu) + (venceu ? 2 : 0); NET.stats('fichas', fichas);
      if (venceu) { const tot = Object.keys(NET.dados.stats).filter(k => k.endsWith('.vitorias')).reduce((s, k) => s + NET.dados.stats[k], 0); const t = TITULOS.find(x => x[0] === tot); if (t) { tit = t[1]; NET.stats('titulo.' + t[0], 1); } }
    }
    const ord = [1, 0, 2].filter(i => f.rank[i]);
    resEl.innerHTML = `<div class="box"><h2>${NOMES[f.g] || 'Fim!'}</h2><div class="msg">${f.msg || ''}</div>
      <div class="pod">${ord.map(i => `<div class="p${i + 1}"><b>${medalha[i]}</b>${(f.rank[i].n || '').slice(0, 10)}<br><small>${f.rank[i].txt || ''}</small></div>`).join('')}</div>
      ${f.rank.slice(3, 8).map((r, i) => `<div class="lin"><span>${i + 4}º ${r.n}</span><span>${r.txt || ''}</span></div>`).join('')}
      ${meu >= 0 ? `<div class="rec">${meu === 0 ? '🏆 Você venceu!' : `Você ficou em ${meu + 1}º`} · +${fichas} fichas${tit ? `<br>✨ Novo título: ${tit}` : ''}</div>` : ''}
      <button>VOLTAR PRA PRAÇA</button></div>`;
    resEl.classList.add('on'); NET.cursor && NET.cursor(true, true); NET.hud(null);
    resEl.querySelector('button').onclick = fechaRes; clearTimeout(resT); resT = setTimeout(fechaRes, 14000);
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
  const pvpCss = document.createElement('style'); pvpCss.textContent = `
    #cxPvp{position:fixed;inset:0;pointer-events:none;z-index:33;font-family:'VT323',monospace;color:#fff;text-shadow:0 0 4px #000,0 0 2px #000}
    #cxPvp.off{display:none}
    #cxPvp .vida{position:absolute;left:calc(14px + env(safe-area-inset-left));bottom:calc(14px + env(safe-area-inset-bottom));font-size:clamp(34px,7vmin,56px);letter-spacing:.06em;color:#ff4a62;line-height:1}
    #cxPvp .vida small{display:block;font-size:.34em;color:#ffe9a8;letter-spacing:.02em}
    #cxPvp .vida i{font-style:normal;color:#4a2a3a}
    #cxPvp .lista{position:absolute;right:calc(10px + env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));min-width:150px;background:rgba(8,6,16,.55);border:2px solid #3d3468;border-radius:10px;padding:5px 8px;font-size:clamp(15px,2.4vmin,20px)}
    #cxPvp .lista div{display:flex;gap:8px;justify-content:space-between;line-height:1.15}
    #cxPvp .lista .eu{color:#ffd94a}#cxPvp .lista .morto{opacity:.45}
    #cxPvp .arma{position:absolute;left:50%;bottom:calc(14px + env(safe-area-inset-bottom));transform:translateX(-50%);font-size:clamp(18px,3vmin,26px);background:rgba(8,6,16,.55);border:2px solid #3d3468;border-radius:10px;padding:2px 12px}
    #cxPvp .mira{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;border:2px solid rgba(255,255,255,.75);border-radius:50%}
    #cxPvp .acerto{position:absolute;left:50%;top:50%;font-size:46px;color:#ff4a62;transform:translate(-50%,-50%) scale(1.6);opacity:0;transition:transform .25s,opacity .25s}
    #cxPvp .acerto.on{opacity:1;transform:translate(-50%,-50%) scale(1)}
    #cxPvp .quem{position:absolute;left:50%;top:calc(66px + env(safe-area-inset-top));transform:translateX(-50%);max-width:40vw;text-align:center;font-size:clamp(18px,3vmin,26px);color:#ffe9a8}
  `; document.head.appendChild(pvpCss);
  const hudP = document.createElement('div'); hudP.id = 'cxPvp'; hudP.className = 'off'; hudP.innerHTML = '<div class="mira"></div><div class="acerto">✕</div><div class="quem"></div><div class="lista"></div><div class="vida"></div><div class="arma"></div>'; document.body.appendChild(hudP);
  const hpDe = {};   // vida dos outros jogadores (cada um avisa a sua)
  function pvpHudPinta(J, ag) {
    hudP.classList.remove('off');
    const hp = Math.max(0, pvp.hp), tp_ = TIPOS[pvp.tipo], placar = pvp.sc || {}, ids = J.go.ids;
    hudP.querySelector('.vida').innerHTML = '♥'.repeat(hp) + '<i>' + '♥'.repeat(Math.max(0, 3 - hp)) + '</i><small>' + (pvp.morto > 0 ? `reaparece em ${Math.ceil(pvp.morto)}s` : pvp.inv > 0 ? 'protegido' : 'sua vida') + '</small>';
    hudP.querySelector('.arma').textContent = `${tp_.ico} ${tp_.n}${pvp.cd > 0 ? ' · recarregando' : ''}`;
    const ord = ids.slice().sort((a, b) => (placar[b] || 0) - (placar[a] || 0));
    hudP.querySelector('.lista').innerHTML = ord.map(id => { const h = id === me.id ? hp : (hpDe[id] ?? 3), eu = id === me.id; return `<div class="${eu ? 'eu' : ''}${h <= 0 ? ' morto' : ''}"><span>${(nome(id) || '').slice(0, 12)}${J.go.cfg.modo === 'time' ? (J.go.ids.indexOf(id) % 2 ? ' 🔵' : ' 🔴') : ''}</span><span>${'♥'.repeat(Math.max(0, h))} ${placar[id] || 0}⚔</span></div>`; }).join('');
    hudP.querySelector('.quem').textContent = J.go.cfg.modo === 'time' && pvp.times ? `🔴 ${pvp.times[0] || 0}  ×  ${pvp.times[1] || 0} 🔵 · primeiro a 8` : 'primeiro a 5 abates · ou mais abates no fim';
  }
  const pvpHudFora = () => hudP.classList.add('off');
  function particulas(x, y, z, cor, n = 14, vel = 4) {
    for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(.12, .12, .12), basic({ color: cor, transparent: true })); m.position.set(x, y, z); pvpMeshes.add(m); const a = Math.random() * 6.28, b = (Math.random() - .3) * 3; proj.push({ fx2: m, vida: .55, x, y, z, vx: Math.cos(a) * vel * Math.random(), vy: 2 + b * vel * .3, vz: Math.sin(a) * vel * Math.random(), t: -1 }); }
  }
  const somHit = k => { try { if (!E.tone) return; if (k === 'dano') { E.tone(160, .18, .09, 'sawtooth'); E.tone(90, .25, .09, 'square', null, .05); } else if (k === 'acerto') { E.tone(900, .06, .06, 'square'); E.tone(1400, .1, .06, 'square', null, .05); } else if (k === 'morte') { for (let i = 0; i < 4; i++) E.tone(420 - i * 90, .16, .07, 'sawtooth', null, i * .09); } else if (k === 'boom') { E.tone(70, .4, .12, 'sawtooth'); E.tone(45, .5, .1, 'square', null, .05); } } catch (e) {} };
  JOGOS.pvp = {
    ini(go) {
      const i = go.ids.indexOf(me.id), s = SPAWNS_PVP[i % SPAWNS_PVP.length]; tp(s.x, 0, s.z, s.yaw);
      Object.assign(pvp, { hp: 3, cd: 0, inv: 2, lento: 0, morto: 0, kills: 0 }); proj.length = 0; for (const k in hpDe) delete hpDe[k];
      const time = go.cfg.modo === 'time' ? go.ids.indexOf(me.id) % 2 : -1; pvp.time = time; pvp.sc = {}; pvp.times = go.cfg.modo === 'time' ? { 0: 0, 1: 0 } : null;
      NET.botoes(true, true, '🍈'); return { t0: go.t0, modo: go.cfg.modo };
    },
    fim() { for (const p of proj) pvpMeshes.remove(p.m || p.fx || p.fx2); proj.length = 0; NET.botoes(true, false); L.speed = 3.1; pvpHudFora(); NET.hud(null); },
  };
  const timeDe = id => jogoAtual ? jogoAtual.go.ids.indexOf(id) % 2 : -1;
  function atira() {
    const J = jogoAtual; if (J && J.g === 'rei') return reiPush();
    if (!J || J.g !== 'pvp' || pvp.morto > 0 || pvp.cd > 0 || T() < J.t0) return;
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
  function boom(x, y, z, cor, r) { somHit('boom'); particulas(x, y, z, cor, 22, 6); const m = new THREE.Mesh(new THREE.SphereGeometry(r, 10, 8), basic({ color: cor, transparent: true, opacity: .55 })); m.position.set(x, y, z); pvpMeshes.add(m); proj.push({ fx: m, vida: .35, x, y, z, vx: 0, vy: 0, vz: 0, t: -1 }); }
  function atingido(p, dano, lento) {
    if (pvp.inv > 0 || pvp.morto > 0) return;
    const ty = TIPOS[p.t];
    if (jogoAtual.go.cfg.modo === 'time' && timeDe(p.id) === timeDe(me.id)) return;
    if (lento) pvp.lento = 2.5;
    if (!dano) { NET.msg('🟢 Gosma azeda!', 'você ficou lento'); return; }
    pvp.hp -= dano; pvp.inv = .6; somHit('dano'); flashVermelho(); particulas(player.pos.x, v.y + 1.1, player.pos.z, ty.cor, 18, 5); NET.say('pvp.hp', { hp: Math.max(0, pvp.hp), x: player.pos.x, y: v.y, z: player.pos.z, c: ty.cor }); try { document.body.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-8px,4px)' }, { transform: 'translate(7px,-5px)' }, { transform: 'translate(0,0)' }], { duration: 220 }); } catch (e) {}
    if (pvp.hp <= 0) { pvp.morto = 2.6; pvp.hp = 0; somHit('morte'); NET.toHost('pvp.kill', { by: p.id }); NET.marcas.set(me.id, '💀'); NET.say('pvp.morri', {}); }
  }
  NET.on('pvp.hp', (d, from) => {   // alguém levou dano: todo mundo vê o estouro de partículas nele
    if (!jogoAtual || jogoAtual.g !== 'pvp' || from === me.id) return; hpDe[from] = d.hp; const pl = NET.players.get(from);
    particulas(+d.x || (pl && pl.x) || 0, (+d.y || 0) + 1.1, +d.z || (pl && pl.z) || 0, +d.c || 0xff6a3a, 16, 5); somHit('acerto');
  });
  NET.on('pvp.morri', (d, from) => { NET.marcas.set(from, '💀'); setTimeout(() => NET.marcas.delete(from), 2500); });
  const vermelho = (() => { const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;background:radial-gradient(transparent 40%,rgba(255,0,40,.55));z-index:32;opacity:0;pointer-events:none;transition:opacity .35s'; document.body.appendChild(d); return d; })();
  const flashVermelho = () => { vermelho.style.transition = 'none'; vermelho.style.opacity = 1; void vermelho.offsetWidth; vermelho.style.transition = 'opacity .5s'; vermelho.style.opacity = 0; };
  function pvpTick(dt) {
    const J = jogoAtual; if (!J || J.g !== 'pvp') { for (const p of proj) pvpMeshes.remove(p.m || p.fx || p.fx2); proj.length = 0; pvpHudFora(); return; }
    const ag = T(); if (ag < J.t0) { NET.hud(`${Math.ceil(J.t0 - ag)}`, 'Batalha de Goiabas'); return; }
    pvp.cd -= dt; pvp.inv -= dt; if (pvp.lento > 0) { pvp.lento -= dt; L.speed = 1.6; } else L.speed = 3.1;
    if (pvp.morto > 0) { pvp.morto -= dt; if (pvp.morto <= 0) { const s = SPAWNS_PVP[Math.random() * SPAWNS_PVP.length | 0]; tp(s.x, 0, s.z, s.yaw); pvp.hp = 3; pvp.inv = 2; NET.marcas.delete(me.id); NET.say('pvp.hp', { hp: 3, x: s.x, y: 0, z: s.z, c: 0xffffff }); } }
    for (let i = proj.length - 1; i >= 0; i--) {
      const p = proj[i]; p.vida -= dt;
      if (p.fx2) { p.vy -= 9 * dt; p.x += p.vx * dt; p.y = Math.max(.05, p.y + p.vy * dt); p.z += p.vz * dt; p.fx2.position.set(p.x, p.y, p.z); p.fx2.material.opacity = Math.max(0, p.vida * 2); if (p.vida <= 0) { pvpMeshes.remove(p.fx2); proj.splice(i, 1); } continue; }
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
    NET.hud(`${Math.max(0, (J.go.cfg.dur || 120) - (ag - J.t0)).toFixed(0)}s`, ''); pvpHudPinta(J, ag);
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
  NET.on('pvp.sc', d => { pvp.sc = d.sc; if (d.times) pvp.times = d.times; if (d.by === me.id) { NET.msg('🍈 Você eliminou ' + nome(d.v) + '!'); NET.stats('pvp.abates', 1); somHit('acerto'); const a = hudP.querySelector('.acerto'); a.classList.add('on'); setTimeout(() => a.classList.remove('on'), 350); } });
  function pvpFim(H) {
    const rank = H.ids.map(id => ({ id, n: nome(id), t: H.sc[id] || 0, txt: `${H.sc[id] || 0} abates · ${H.morr[id] || 0} quedas` })).sort((a, b) => b.t - a.t);
    if (H.cfg.modo === 'time') { const t0 = H.times[0] || 0, t1 = H.times[1] || 0; hostFim('pvp', rank.sort((a, b) => ((H.ids.indexOf(b.id) % 2 === (t1 > t0 ? 1 : 0)) - (H.ids.indexOf(a.id) % 2 === (t1 > t0 ? 1 : 0))) || b.t - a.t), t0 === t1 ? 'empate' : `time ${t1 > t0 ? '🍑' : '🍈'} venceu (${Math.max(t0, t1)} × ${Math.min(t0, t1)})`); }
    else hostFim('pvp', rank, 'mais abates vence');
  }

  /* ---- anfitrião: abre lobbies, começa e termina partidas ---- */

  /* ============ novos minigames: Chuva de Goiabas · Rei da Plataforma · Goiaba Explosiva ============ */
  const jM = new THREE.Group(); L.group.add(jM);
  const limpaJ = () => { while (jM.children.length) jM.remove(jM.children[0]); };
  const ARENA_J = { x: 0, z: 0, r: 16 };
  const ficaNoCentro = (a = 0) => { const k = Math.random() * 6.28, d = 3 + Math.random() * 6; tp(ARENA_J.x + Math.cos(k) * d, 0, ARENA_J.z + Math.sin(k) * d, a); };
  const goiabaMat = () => basic({ color: 0xff7a9a });

  // ---- Chuva de Goiabas: sobreviva (2 vidas). Tudo calculado igual em todas as máquinas pela semente.
  JOGOS.chuva = {
    ini(go) {
      const r = mulberry(go.seed || 3), drops = []; let t = 3;
      for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * (ARENA_J.r - 1.5); drops.push({ t, x: ARENA_J.x + Math.cos(a) * d, z: ARENA_J.z + Math.sin(a) * d, r: 1.5 + r() * .8, hit: false, m: null, s: null }); t += Math.max(.32, .95 - i * .012); }
      const G = { t0: go.t0, drops, vidas: 2, out: false, inv: 0, fim: false }; games.chuva = G; ficaNoCentro(); return G;
    },
    fim() { limpaJ(); NET.hud(null); games.chuva = null; },
  };
  function cjTick(dt) {
    const J = jogoAtual; if (!J || J.g !== 'chuva') return; const G = games.chuva, ag = T(); if (!G) return;
    if (ag < G.t0) { NET.hud(`${Math.ceil(G.t0 - ag)}`, 'goiabas vão cair! olhe as sombras'); return; }
    const t = ag - G.t0; G.inv -= dt;
    for (const d of G.drops) {
      const warn = d.t - 1.1; if (t < warn || t > d.t + .5) { if (d.m && t > d.t + .5) { jM.remove(d.m); jM.remove(d.s); d.m = d.s = null; } continue; }
      if (!d.s) { d.s = new THREE.Mesh(new THREE.CircleGeometry(d.r, 20), basic({ color: 0x000000, transparent: true, opacity: .1, depthWrite: false })); d.s.rotation.x = -Math.PI / 2; d.s.position.set(d.x, .06, d.z); jM.add(d.s); d.m = new THREE.Mesh(new THREE.SphereGeometry(.7, 10, 8), goiabaMat()); jM.add(d.m); }
      const q = Math.min(1, (t - warn) / 1.1); d.s.material.opacity = .15 + q * .5; d.s.material.color.setHex(q > .7 ? 0xff2a3a : 0x000000);
      d.m.position.set(d.x, t < d.t ? 16 - (16 - .7) * Math.pow(Math.max(0, (t - (d.t - .6)) / .6), 2) : .7, d.z); if (t < d.t - .6) d.m.position.y = 16;
      if (!d.hit && t >= d.t && t < d.t + .12) {
        d.hit = true; particulas(d.x, .5, d.z, 0xff5a7a, 14, 4); somHit('boom');
        if (!G.out && G.inv <= 0 && Math.hypot(player.pos.x - d.x, player.pos.z - d.z) < d.r && v.y < 1.2) {
          G.vidas--; G.inv = 1; somHit('dano'); flashVermelho(); NET.msg(G.vidas > 0 ? `💥 Levou! ${G.vidas} vida` : 'Eliminado! 😵');
          if (G.vidas <= 0) { G.out = true; NET.marcas.set(me.id, '👻'); NET.toHost('cj.out', { t: Math.round(t * 10) / 10 }); tp(ARENA_J.x + ARENA_J.r + 3, 0, 0); }
        }
      }
    }
    const vivos = jogadoresDe(J.go.ids).filter(p => !(p.eu ? G.out : p.cjOut)).length;
    NET.hud(`${t.toFixed(1)}s`, `${G.out ? 'eliminado' : '♥'.repeat(Math.max(0, G.vidas)) + ' vidas'} · de pé: ${vivos}/${J.go.ids.length}`);
    if (G.out && Math.hypot(player.pos.x, player.pos.z) < ARENA_J.r + 1) tp(ARENA_J.x + ARENA_J.r + 3, 0, 0);
  }
  NET.on('cj.out', (d, from) => {
    const p = NET.players.get(from); if (p) p.cjOut = d.t; if (from !== me.id) NET.marcas.set(from, '👻');
    const H = hostJogo; if (!NET.isHost() || !H || H.g !== 'chuva') return; H.out[from] = d.t;
    const vivos = H.ids.filter(id => H.out[id] === undefined);
    if (H.ids.length > 1 ? vivos.length <= 1 : !vivos.length) chuvaFecha(H);
  });
  function chuvaFecha(H) { const agT = T() - H.t0, rank = H.ids.map(id => ({ id, n: nome(id), t: H.out[id] ?? 999, txt: H.out[id] !== undefined ? H.out[id].toFixed(1) + 's' : '🏆 sobreviveu' })).sort((a, b) => b.t - a.t); hostFim('chuva', rank, agT > 80 ? 'sobreviveram à chuva!' : 'último de pé vence'); }

  // ---- Rei da Plataforma: fique no círculo dourado; F / clique empurra quem estiver perto.
  const REI_LUG = [[0, 0], [8, 6], [-8, 5], [6, -8], [-7, -7], [0, 10], [-10, 0], [10, -1]];
  JOGOS.rei = {
    ini(go) {
      const G = { t0: go.t0, pts: 0, ult: 0, zona: null, push: { x: 0, z: 0 }, cd: 0, fim: false }; games.rei = G;
      const m = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.2, .12, 28), basic({ color: 0xffd94a, transparent: true, opacity: .55 })); m.position.y = .12; jM.add(m); G.zona = m; ficaNoCentro(); NET.botoes(true, true, '💥'); return G;
    },
    fim() { limpaJ(); NET.hud(null); games.rei = null; },
  };
  const zonaRei = t => { const k = Math.floor(Math.max(0, t) / 9); const p = REI_LUG[(k * 5 + 3) % REI_LUG.length]; return { x: ARENA_J.x + p[0], z: ARENA_J.z + p[1], k }; };
  function reiTick(dt) {
    const J = jogoAtual; if (!J || J.g !== 'rei') return; const G = games.rei, ag = T(); if (!G) return;
    if (ag < G.t0) { NET.hud(`${Math.ceil(G.t0 - ag)}`, 'fique no círculo dourado · F empurra'); const z0 = zonaRei(0); G.zona.position.set(z0.x, .12, z0.z); return; }
    const t = ag - G.t0, z = zonaRei(t), dur = 60; G.cd -= dt;
    const prox = 9 - (t % 9); G.zona.position.set(z.x, .12, z.z); G.zona.material.opacity = prox < 1.5 ? .25 + .3 * Math.sin(t * 20) ** 2 : .55;
    // empurrão recebido (desliza e perde força)
    if (Math.abs(G.push.x) + Math.abs(G.push.z) > .05) { const s = suporte(player.pos.x + G.push.x * dt, player.pos.z + G.push.z * dt, v.y); if (s.top > v.y - 1) { player.pos.x += G.push.x * dt; player.pos.z += G.push.z * dt; } G.push.x *= 1 - 4 * dt; G.push.z *= 1 - 4 * dt; }
    const dentro = Math.hypot(player.pos.x - z.x, player.pos.z - z.z) < 3.2 && v.y < 1.8;
    if (dentro && ag - G.ult >= 1) { G.ult = ag; G.pts++; NET.toHost('rei.p', { n: 1 }); NET.sfx('oi'); }
    NET.hud(`${Math.max(0, dur - t).toFixed(0)}s`, `${dentro ? '👑 ponto!' : 'vá pro círculo!'} · você: ${G.pts}\n` + jogadoresDe(J.go.ids).map(p => ({ n: p.n, s: p.eu ? G.pts : (p.reiPts || 0) })).sort((a, b) => b.s - a.s).slice(0, 5).map((p, i) => `${i + 1}º ${p.n} ${p.s}`).join('\n'));
    if (v.y < -10) { tp(ARENA_J.x, 0, ARENA_J.z + 6); G.pts = Math.max(0, G.pts - 1); NET.msg('Caiu! -1 ponto'); }
  }
  function reiPush() {
    const G = games.rei; if (!G || G.cd > 0 || T() < G.t0) return; G.cd = .8; NET.sfx('em');
    const yaw = player.yaw, fx = -Math.sin(yaw), fz = -Math.cos(yaw); let alvo = null, md = 2.8;
    for (const p of jogadoresDe(jogoAtual.go.ids)) { if (p.eu) continue; const dx = p.x - player.pos.x, dz = p.z - player.pos.z, d = Math.hypot(dx, dz); if (d < md) { md = d; alvo = { id: p.id, dx: dx / (d || 1), dz: dz / (d || 1) }; } }
    particulas(player.pos.x + fx, v.y + 1, player.pos.z + fz, 0xffe9a8, 6, 2);
    if (alvo) { NET.say('rei.push', { a: alvo.id, dx: alvo.dx, dz: alvo.dz }); NET.msg('💥 Empurrou ' + nome(alvo.id)); }
  }
  NET.on('rei.push', d => { const G = games.rei; if (!G || d.a !== me.id) return; G.push.x = d.dx * 12; G.push.z = d.dz * 12; somHit('dano'); flashVermelho(); });
  NET.on('rei.p', (d, from) => { const pl = NET.players.get(from); if (pl) pl.reiPts = (pl.reiPts || 0) + 1; const H = hostJogo; if (!NET.isHost() || !H || H.g !== 'rei') return; H.pts[from] = (H.pts[from] || 0) + 1; });

  // ---- Goiaba Explosiva: o anfitrião decide quem está com a bomba; encostou, passou.
  JOGOS.bomba = {
    ini(go) { const G = { t0: go.t0, st: null, out: false, cd: 0 }; games.bomba = G; ficaNoCentro(); return G; },
    fim() { limpaJ(); NET.hud(null); NET.marcas.clear(); games.bomba = null; },
  };
  NET.on('bomba.st', d => {
    const G = games.bomba; if (!G) return; const velho = G.st; G.st = d;
    for (const id of d.alive) NET.marcas.delete(id); if (d.holder) NET.marcas.set(d.holder, '💣');
    if (velho && velho.holder !== d.holder && d.holder === me.id) { NET.msg('💣 Você está com a bomba!', 'encoste em alguém!'); NET.sfx('em'); }
    if (d.boom) { somHit('boom'); const pl = NET.players.get(d.boom); const px = d.boom === me.id ? player.pos.x : pl ? pl.x : 0, pz = d.boom === me.id ? player.pos.z : pl ? pl.z : 0; particulas(px, 1, pz, 0xff8a2a, 30, 7); NET.marcas.set(d.boom, '👻'); NET.msg(`💥 ${nome(d.boom)} explodiu!`); if (d.boom === me.id) { G.out = true; tp(ARENA_J.x + ARENA_J.r + 3, 0, 0); } }
  });
  function bombaTick(dt) {
    const J = jogoAtual; if (!J || J.g !== 'bomba') return; const G = games.bomba, ag = T(); if (!G) return;
    if (ag < G.t0) { NET.hud(`${Math.ceil(G.t0 - ag)}`, 'não fique com a bomba!'); return; }
    G.cd -= dt; const st = G.st; if (!st) { NET.hud('...', 'sorteando'); return; }
    const resta = Math.max(0, st.fuse - ag);
    NET.hud(`${resta.toFixed(1)}s`, st.holder === me.id ? '💣 VOCÊ TÁ COM A BOMBA! encoste em alguém' : `💣 ${nome(st.holder)} · vivos: ${st.alive.length}`);
    if (st.holder === me.id && G.cd <= 0 && !G.out) for (const p of jogadoresDe(st.alive)) { if (p.eu) continue; if (Math.hypot(p.x - player.pos.x, p.z - player.pos.z) < 1.7 && Math.abs((p.y || 0) - v.y) < 1.6) { G.cd = 1.2; NET.toHost('bomba.pass', { to: p.id }); break; } }
    if (G.out && Math.hypot(player.pos.x, player.pos.z) < ARENA_J.r + 1) tp(ARENA_J.x + ARENA_J.r + 3, 0, 0);
    if (!G.out && v.y < -10) tp(ARENA_J.x, 0, ARENA_J.z + 5);
  }
  NET.on('bomba.pass', (d, from) => {
    const H = hostJogo; if (!NET.isHost() || !H || H.g !== 'bomba' || !H.bs || H.bs.holder !== from || !H.bs.alive.includes(d.to) || T() - (H.bs.passou || 0) < .9) return;
    H.bs.holder = d.to; H.bs.passou = T(); bombaPub(H);
  });
  function bombaPub(H, boom) { const d = { holder: H.bs.holder, fuse: H.bs.fuse, alive: H.bs.alive.slice(), boom: boom || null }; NET.say('bomba.st', d); NET.dispatchLocal('bomba.st', d); }
  function bombaHost(H, ag) {
    if (ag < H.t0) return;
    H.bs = H.bs || (H.bs = null);
    H.ids = H.ids.filter(id => NET.players.has(id));
    if (!H.bs) { H.bs = { alive: H.ids.slice(), holder: null, fuse: 0, rodada: 0 }; H.bs.holder = H.bs.alive[Math.random() * H.bs.alive.length | 0]; H.bs.fuse = ag + 10 + Math.random() * 6; bombaPub(H); return; }
    const B = H.bs; B.alive = B.alive.filter(id => NET.players.has(id));
    if (B.alive.length > 1 && !B.alive.includes(B.holder)) { B.holder = B.alive[Math.random() * B.alive.length | 0]; bombaPub(H); }
    if (ag >= B.fuse) {
      const boom = B.holder; B.alive = B.alive.filter(id => id !== boom); H.out[boom] = (H.out[boom] ?? 0) || ag - H.t0; B.rodada++;
      if (B.alive.length > 1) { B.holder = B.alive[Math.random() * B.alive.length | 0]; B.fuse = ag + Math.max(5, 11 - B.rodada) + Math.random() * 4; bombaPub(H, boom); }
      else { bombaPub(H, boom); const venc = B.alive[0]; const rank = H.ids.map(id => ({ id, n: nome(id), t: id === venc ? 1e6 : H.out[id] || 0, txt: id === venc ? '🏆 sobreviveu' : 'explodiu' })).sort((a, b) => b.t - a.t); hostFim('bomba', rank, 'último com a goiaba longe da bomba!'); }
    }
  }

  let hostT = 0, eventoT = 0;
  function hostTick(dt) {
    if (!NET.isHost()) return;
    const ag = T();
    if (hostLob && ag >= hostLob.fim) {
      const l = hostLob; hostLob = null; lobEst.l = null;
      const ids = [...NET.players.values()].filter(p => p.f === 'clubex').map(p => p.id);
      const cont = {}; for (const [id, k] of Object.entries(l.votos)) if (NET.players.has(id)) cont[k] = (cont[k] || 0) + 1;
      const max = Math.max(0, ...Object.values(cont)), topo = Object.keys(cont).filter(k => cont[k] === max), m = MENU.find(x => x.k === topo[Math.random() * topo.length | 0]);
      const cancela = w => { NET.say('g.cancel', { why: w }); NET.dispatchLocal('g.cancel', { why: w }); };
      if (!m) cancela('ninguém votou');
      else if (ids.length < m.min) cancela(`${NOMES[m.g]} precisa de ${m.min}+ jogadores`);
      else {
        const go = { g: m.g, cfg: Object.assign({}, m.cfg, m.g === 'pvp' ? { dur: 120 } : {}), ids, t0: ag + 4, seed: Math.random() * 1e6 | 0, k: m.k };
        hostJogo = { g: m.g, cfg: go.cfg, ids, t0: go.t0, res: [], out: {}, sc: {}, morr: {}, times: { 0: 0, 1: 0 }, pts: {} };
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
    else if (H.g === 'chuva') { if (ag - H.t0 > 90) chuvaFecha(H); }
    else if (H.g === 'rei') { if (ag - H.t0 > 60) { const rank = H.ids.map(id => ({ id, n: nome(id), t: H.pts[id] || 0, txt: (H.pts[id] || 0) + ' pontos' })).sort((a, b) => b.t - a.t); hostFim('rei', rank, 'rei da plataforma!'); } }
    else if (H.g === 'bomba') bombaHost(H, ag);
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
    if (e.code === 'KeyF') atira();
    if (e.code === 'KeyJ' && L.id === 'clubex' && !jogoAtual) { votoAberto() ? (fechaVoto(), NET.cursor && NET.cursor(false)) : abreVoto(); }
  };
  addEventListener('keydown', key);
  const clique = e => { if (e.button === 0 && jogoAtual && (jogoAtual.g === 'pvp' || jogoAtual.g === 'rei') && !votoAberto()) atira(); };
  addEventListener('mousedown', clique);
  L.onCap = () => { if (jogoAtual && jogoAtual.g === 'pvp') { pvp.tipo = (pvp.tipo + 1) % TIPOS.length; NET.msg(`${TIPOS[pvp.tipo].ico} ${TIPOS[pvp.tipo].n}`, TIPOS[pvp.tipo].info); } };
  NET.onJump(() => { pulo = .14; }); NET.onAct(() => atira());
  L.exit = () => { removeEventListener('keydown', key); removeEventListener('mousedown', clique); blind(false); NET.marcas.clear(); NET.hud(null); NET.botoes(false, false); arq.remove(); blindEl.remove(); vermelho.remove(); clearInterval(votoInt); votoEl.remove(); votoBtn.remove(); resEl.remove(); resCss.remove(); hudP.remove(); votoCss.remove(); pvpCss.remove(); NET.off('g.join'); NET.off('pvp.hp'); for (const k of ['cj.out', 'rei.p', 'rei.push', 'bomba.st', 'bomba.pass']) NET.off(k); for (const k of ['g.lob', 'g.no', 'g.cancel', 'g.go', 'g.end', 'tag.it', 'esc.go', 'esc.found', 'piso.out', 'pvp.tiro', 'pvp.morri', 'pvp.kill', 'pvp.sc', 'race.fin', 'chuva', 'chuva.pega', 'chuva.ok', 'fase.chama', 'sino', 'pato']) NET.off(k); };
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
    } else { v.y = s.top > -1e8 ? s.top : v.y; v.on = s.o; if (s.top < -1e8) v.g = false; else if (s.o && s.o.mola && !(jogoAtual && jogoAtual.g === 'race' && false)) { v.vy = s.o.mola; v.g = false; NET.sfx('foto'); } }
    // o que fazer ao cair no vazio fora de partida
    if (v.y < -16 && !jogoAtual && !run) tp(0, 0, 8, 0);
    if (L.secreto && L.secreto.m.visible) { L.secreto.m.rotation.y += dt * 3; if (Math.hypot(player.pos.x - L.secreto.x, player.pos.z - L.secreto.z) < 1.6 && Math.abs(v.y - L.secreto.y) < 1.8) { L.secreto.m.visible = false; NET.stats('fichas', 10); NET.stats('segredos', 1); NET.msg('🟡 GOIABA DOURADA SECRETA!', '+10 fichas do Clubex'); NET.sfx('festa'); } }
    runTick(dt); tagTick(dt); pisoTick(); pvpTick(dt); chuvaTick(dt); cjTick(dt); reiTick(dt); bombaTick(dt);
    hostT -= dt; if (hostT <= 0) { hostT = .1; hostTick(.1); }
    // fila
    const l = lob(); if (l && !jogoAtual && !run) { const m = Math.max(0, l.fim - t); NET.hud('🗳 Votação', `começa em ${m | 0}s · ${Object.keys(l.votos || {}).length} votos · J abre`); } else if (!l && !jogoAtual && !run && !L.hudFixo) { /* hud limpo */ }
  };
  L.enter = () => {
    E.later(.3, () => NET.ativar());
    E.later(1.2, () => E.toast('CLUBEX<small>T ou Enter: chat · X: emotes · J: votar atividade · Tab: soltar o mouse · mural na praça: código e amigos</small>'));
    E.later(.5, () => NET.botoes(true, false));
  };
  L.hint = () => ({ text: 'Portões em volta da praça: parkour (norte), goiabas (leste), piso (oeste), pega e esconde (sul).', target: new THREE.Vector3(0, 1.2, -15) });
  L.debug = { games, JOGOS, CURSOS, PL, hostTick, tp, suporte, pvp, proj, get jogoAtual() { return jogoAtual; }, get hostJogo() { return hostJogo; }, get hostLob() { return hostLob; } };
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
