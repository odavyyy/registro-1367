// FASE 2 · As salas amarelas. Dentro da casinha não tem casinha: tem um labirinto de salas iguais.
// v1.0: maior, mais vazio e quieto. Dois salões sem nada, um corredor que estica no escuro, sem pegadas mostrando o caminho,
// e o mesmo Passarex da Árvore (passarex.js) observando de longe, espiando nas quinas e vindo atrás quando você não olha.
import { modeloPassarex } from '../passarex.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd;
  // v2.19 · TRÊS PRESETS: a cada partida nova as salas amarelas sorteiam uma das três configurações (labirinto, começo, saída e pistas próprios).
  //   0 · Corredor de giz   (o labirinto de sempre; setas de giz no chão)
  //   1 · Ala do zumbido    (começa no canto oposto; nenhuma marca: só o som da saída)
  //   2 · O rastro de luz   (outro labirinto; só as lâmpadas do caminho certo estão acesas)
  // O sorteio fica em S.flags.backrooms (o mesmo preset em todo o save). No passeio com amigos vale sempre o 0 (todo mundo no mesmo mapa).
  const PRESETS = [
    { nome: 'Corredor de giz', seed: 1367, start: [0, 9], exit: [9, 0], dica: 'Tem setas de giz no chão. Alguém passou por aqui.' },
    { nome: 'Ala do zumbido', seed: 4242, start: [9, 9], exit: [0, 0], dica: 'Nenhuma marca no chão. Só o zumbido. Ele muda quando você chega perto da porta.' },
    { nome: 'O rastro de luz', seed: 9091, start: [0, 9], exit: [4, 0], dica: 'Só algumas lâmpadas estão acesas. Elas parecem te levar a algum lugar.' },
  ];
  const BK = (() => {
    const q = new URLSearchParams(location.search).get('bk');
    let v = S.flags.backrooms;
    if (S.clubex) return 0;
    if (q !== null && q !== '' && !isNaN(+q)) v = ((+q % 3) + 3) % 3;
    else if (v === undefined) v = (S.flags.penas && S.flags.penas.length) || S.penas > 0 ? 0 : (Math.random() * 3) | 0;   // save antigo no meio da fase continua no labirinto de sempre
    S.flags.backrooms = v; return v;
  })();
  const PRE = PRESETS[BK];
  E.seed(PRE.seed);
  E.scene.background = new THREE.Color(0xb3a466);
  E.scene.fog = new THREE.FogExp2(0xa89a5c, .046);
  L.semAssombro = true;   // aqui ele tem um comportamento próprio (não o vulto genérico)
  E.camera.far = 60;
  L.floor = 'carpet'; L.speed = 1.8; L.eye = 1.6;
  E.osd('▶ PLAY', 'REGISTRO 1367 · ??/??/??');
  L.clock = t => Math.floor(t * 2) % 9 === 0 ? '--:--' : '03:33';
  const { lam, basic } = E;

  const N = 10, CS = 4.8, H = 3, half = N * CS / 2, JC = 5;   // JC: a fileira do corredor comprido
  const SALOES = [[1, 7, 3, 9], [5, 1, 8, 3]];   // [i0, j0, i1, j1]: salas enormes sem nada
  const noCorredor = (i, j) => j === JC && i >= 1 && i <= N - 2;
  L.rect = { x0: -half, x1: half, z0: -half, z1: half };
  const cx = i => -half + CS / 2 + i * CS, cz = j => -half + CS / 2 + j * CS;
  const cellOf = (x, z) => [Math.max(0, Math.min(N - 1, Math.floor((x + half) / CS))), Math.max(0, Math.min(N - 1, Math.floor((z + half) / CS)))];

  /* labirinto: DFS e depois abre paredes extras (backrooms são abertos) */
  const vW = [...Array(N - 1)].map(() => Array(N).fill(true));   // parede entre (i,j) e (i+1,j)
  const hW = [...Array(N)].map(() => Array(N - 1).fill(true));   // parede entre (i,j) e (i,j+1)
  {
    const seen = [...Array(N)].map(() => Array(N).fill(false)), st = [[0, N - 1]]; seen[0][N - 1] = true;
    for (let i = 0; i < N; i++) if (noCorredor(i, JC)) seen[i][JC] = true;   // o corredor fica fora do sorteio (paredes fechadas dos dois lados)
    while (st.length) {
      const [i, j] = st[st.length - 1];
      const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [i + a, j + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N && !seen[a][b]);
      if (!nb.length) { st.pop(); continue; }
      const [a, b] = nb[(rnd() * nb.length) | 0];
      if (a !== i) vW[Math.min(a, i)][j] = false; else hW[i][Math.min(b, j)] = false;
      seen[a][b] = true; st.push([a, b]);
    }
    for (let i = 0; i < N - 1; i++) for (let j = 0; j < N; j++) if (vW[i][j] && rnd() < .22) vW[i][j] = false;
    for (let i = 0; i < N; i++) for (let j = 0; j < N - 1; j++) if (hW[i][j] && rnd() < .22 && !noCorredor(i, j) && !noCorredor(i, j + 1)) hW[i][j] = false;
    for (let i = 0; i < N - 1; i++) vW[i][JC] = false;   // aberto de ponta a ponta
    for (const [a, b, c, d] of SALOES) for (let i = a; i <= c; i++) for (let j = b; j <= d; j++) { if (i < c) vW[i][j] = false; if (j < d) hW[i][j] = false; }
  }
  const open = (i, j, a, b) => {
    if (a < 0 || b < 0 || a >= N || b >= N) return false;
    if (a !== i) return !vW[Math.min(a, i)][j];
    return !hW[i][Math.min(b, j)];
  };
  function bfs(from) {
    const dist = [...Array(N)].map(() => Array(N).fill(-1)), prev = {};
    const q = [from]; dist[from[0]][from[1]] = 0;
    while (q.length) {
      const [i, j] = q.shift();
      for (const [a, b] of [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]]) if (open(i, j, a, b) && dist[a][b] < 0) { dist[a][b] = dist[i][j] + 1; prev[a + ',' + b] = [i, j]; q.push([a, b]); }
    }
    return { dist, prev };
  }

  /* materiais */
  const wallTex = E.canvasTex(32, 64, (g, w, h) => {
    g.fillStyle = '#d4c77e'; g.fillRect(0, 0, w, h);
    g.fillStyle = '#c1b46c';
    for (let y = -8; y < h; y += 8) for (let x = 0; x < w; x += 8) { g.fillRect(x + 1, y + (x % 16 ? 2 : 6), 2, 2); g.fillRect(x + 3, y + 4, 2, 2); g.fillRect(x + 5, y + (x % 16 ? 6 : 2), 2, 2); }
    E.speckle(g, w, h, 90, ['#c9bc74', '#ddd18a']);
    g.fillStyle = '#9a8a4c'; g.fillRect(0, h - 3, w, 3);
  }, [4, 1]);
  const carpet = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#a99559'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 400, ['#9c8850', '#b5a265', '#93804a']); }, [N * 3, N * 3]);
  const tiles = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#ddd5ae'; g.fillRect(0, 0, w, h); g.fillStyle = '#b9b08a'; g.fillRect(0, 0, w, 1); g.fillRect(0, 0, 1, h); E.speckle(g, w, h, 80, ['#cfc7a0', '#e6dfba']); }, [N * 3, N * 3]);
  const wallMat = lam({ map: wallTex });

  const floor = E.add(new THREE.Mesh(new THREE.PlaneGeometry(N * CS, N * CS), lam({ map: carpet }))); floor.rotation.x = -Math.PI / 2;
  const ceil = E.add(new THREE.Mesh(new THREE.PlaneGeometry(N * CS, N * CS), lam({ map: tiles }))); ceil.rotation.x = Math.PI / 2; ceil.position.y = H;
  E.box(N * CS + .3, H, .3, wallMat, 0, H / 2, -half - .15); E.box(N * CS + .3, H, .3, wallMat, 0, H / 2, half + .15);
  E.box(.3, H, N * CS + .3, wallMat, -half - .15, H / 2, 0); E.box(.3, H, N * CS + .3, wallMat, half + .15, H / 2, 0);
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < N; j++) if (vW[i][j]) E.box(.24, H, CS + .24, wallMat, -half + (i + 1) * CS, H / 2, cz(j), { solid: true });
  for (let i = 0; i < N; i++) for (let j = 0; j < N - 1; j++) if (hW[i][j]) E.box(CS + .24, H, .24, wallMat, cx(i), H / 2, -half + (j + 1) * CS, { solid: true });

  // lâmpadas fluorescentes
  const panelOn = basic({ color: 0xfffbe2 }), panelOff = basic({ color: 0x6f6a48 });
  const panels = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.7, 1.4), rnd() < .24 ? panelOff : panelOn));
    m.rotation.x = Math.PI / 2; m.position.set(cx(i), H - .03, cz(j)); panels.push(m);
  }
  const AMB = 1.12, HEMI = 1.2;   // mais baixo que antes: as pontas dos corredores somem
  const amb = E.add(new THREE.AmbientLight(0xfff0c0, AMB));
  const hemi = E.add(new THREE.HemisphereLight(0xfff6d6, 0x7a6a35, HEMI));

  /* início e saída */
  const start = PRE.start, exit = PRE.exit, ladoE = start[0] === 0;   // ladoE: o começo fica no lado esquerdo (parede oeste) ou direito (parede leste)
  L.spawn = { x: cx(start[0]), z: cz(start[1]) + 1, yaw: 0 };
  // a porta rosa por onde você entrou (atrás de você)
  E.box(.95, 2.05, .08, lam({ color: 0x9fcfe0 }), cx(start[0]), 1.03, half - .02);
  E.interact(E.hitbox(1, 2, .3, cx(start[0]), 1, half - .1), { label: () => '[E] Porta', act: () => { E.sfx.knob(); E.say('(Não abre. Do outro lado era a casinha.)', 3); } });
  // a saída: porta pastel com arco-íris, num mundo amarelo ela brilha
  const exitX = cx(exit[0]), exitZ = -half;
  const arch = E.canvasTex(48, 24, g => {
    ['#ff8f9f', '#ffc07a', '#fff07a', '#9fe39a', '#8fc8ff', '#c79bff'].forEach((c, k) => { g.strokeStyle = c; g.lineWidth = 3; g.beginPath(); g.arc(24, 24, 22 - k * 3, Math.PI, 0); g.stroke(); });
  });
  const archM = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.8, .9), basic({ map: arch, transparent: true, alphaTest: .5, fog: false })));
  archM.position.set(exitX, 2.35, exitZ + .17);
  const exitDoor = E.box(1, 2.05, .08, basic({ color: 0xf6c1d6, fog: false }), exitX, 1.03, exitZ + .18);
  E.box(.08, .08, .06, basic({ color: 0xf0d070, fog: false }), exitX + .32, 1.0, exitZ + .24, { occ: false });
  const exitPos = new THREE.Vector3(exitX, 1.3, exitZ + .6);
  E.interact(exitDoor, { label: () => '[E] Abrir a porta do arco-íris', act: () => { E.perigo(null); E.sfx.creak(); E.goTo('sonho'); } });

  /* o desenho de criança perto do começo */
  const draw = E.canvasTex(64, 48, g => {
    g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, 64, 48);
    g.save(); g.translate(18, 44); g.scale(.05, .05); window.drawPassarex(g, 1.6, {}); g.restore();
    g.fillStyle = '#d23c3c'; g.font = 'bold 8px monospace'; g.fillText('ACHA AS', 30, 16); g.fillText('3 PENAS', 30, 26);
    g.strokeStyle = '#4e4358'; g.lineWidth = 2; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(34 + k * 9, 40); g.lineTo(38 + k * 9, 32); g.stroke(); }
  });
  const drawing = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.8, .6), basic({ map: draw })));
  drawing.rotation.y = ladoE ? Math.PI / 2 : -Math.PI / 2; drawing.position.set(ladoE ? -half + .02 : half - .02, 1.5, cz(N - 1) - .6);
  E.interact(drawing, { label: () => '[E] Desenho', act: () => E.say('(“Acha as 3 penas”. Letra de criança.)', 3.5) });

  /* penas: escondidas nos becos sem saída */
  const { dist: dStart, prev: pStart } = bfs(start);
  /* as pistas de cada preset: o caminho certo (da entrada até a porta do arco-íris), sem rnd (não mexe nas penas) */
  const solucao = []; { let c = exit; while (c) { solucao.unshift(c); c = pStart[c[0] + ',' + c[1]]; } }
  const h2 = (a, b) => { let x = Math.sin(a * 127.1 + b * 311.7 + BK * 17.3) * 43758.5453; return x - Math.floor(x); };
  const gizTex = () => E.canvasTex(32, 32, g => { g.strokeStyle = 'rgba(255,250,240,.6)'; g.lineWidth = 3; g.lineCap = 'round'; g.beginPath(); g.moveTo(16, 28); g.lineTo(16, 6); g.moveTo(8, 14); g.lineTo(16, 5); g.lineTo(24, 14); g.stroke(); });
  // preset 2 (rastro de luz): só as lâmpadas do caminho certo ficam acesas; as outras salas quase todas no escuro
  panels.forEach(m => { if (BK === 2) { const i = Math.round((m.position.x + half - CS / 2) / CS), j = Math.round((m.position.z + half - CS / 2) / CS); if (!solucao.some(([a, b]) => a === i && b === j)) { if (h2(i, j) < .85) m.material = panelOff; } else m.material = panelOn; } m.userData.base = m.material; });
  if (BK === 0) {
    const tex = gizTex();
    for (let k = 1; k < solucao.length - 1; k += 3) {   // uma seta a cada três salas, já meio apagada
      const [i, j] = solucao[k], [a, b] = solucao[k + 1], dx = a - i, dz = b - j, yaw = Math.atan2(dx, dz);
      const d = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), basic({ map: tex, transparent: true, alphaTest: .05, depthWrite: false, fog: true })));
      d.rotation.set(-Math.PI / 2, 0, 0); d.rotation.order = 'YXZ'; d.rotation.y = yaw + Math.PI; d.position.set(cx(i) + dx * CS * .5, .025, cz(j) + dz * CS * .5);
    }
  }
  const ends = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const deg = [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => open(i, j, a, b)).length;
    if ((i !== start[0] || j !== start[1]) && (i !== exit[0] || j !== exit[1])) ends.push({ i, j, deg, d: dStart[i][j] });
  }
  ends.sort((a, b) => (a.deg - b.deg) || (b.d - a.d));
  const picks = [];
  for (const c of ends) { if (picks.every(p => Math.abs(p.i - c.i) + Math.abs(p.j - c.j) > 3)) picks.push(c); if (picks.length === 3) break; }
  const featherTex = E.canvasTex(16, 32, g => {
    g.fillStyle = '#6a5a78'; g.beginPath(); g.ellipse(8, 14, 5, 12, .15, 0, 7); g.fill();
    g.fillStyle = '#4e4358'; g.beginPath(); g.ellipse(8, 16, 3, 9, .15, 0, 7); g.fill();
    g.strokeStyle = '#efe4f0'; g.lineWidth = 1; g.beginPath(); g.moveTo(9, 2); g.lineTo(7, 31); g.stroke();
  });
  const glowTex = E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 1, 16, 16, 16); r.addColorStop(0, 'rgba(255,250,220,.9)'); r.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const feathers = picks.map((c, idx) => {
    const g = E.add(new THREE.Group()); g.position.set(cx(c.i) + (rnd() - .5) * 1.5, 1.0, cz(c.j) + (rnd() - .5) * 1.5);
    g.add(new THREE.Mesh(new THREE.PlaneGeometry(.22, .44), basic({ map: featherTex, transparent: true, alphaTest: .5, side: THREE.DoubleSide, fog: false })));
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, transparent: true, fog: false, depthWrite: false, blending: THREE.AdditiveBlending, opacity: .5 }));
    gl.scale.set(.9, .9, 1); g.add(gl);
    E.interact(g, { label: () => '[E] Pegar a pena', act: () => takeFeather(g, idx) });
    if ((S.flags.penas || []).includes(idx)) { g.visible = false; E.unInteract(g); }   // já pega num save anterior
    return g;
  });
  function takeFeather(g, idx) {
    g.visible = false; E.unInteract(g); S.penas++; E.sfx.chime();
    S.flags.penas = [...(S.flags.penas || []), idx]; E.save(); if (S.penas >= 3) E.conquista('penas');
    E.say(`(Uma pena cinza-arroxeada. ${S.penas}/3)`, 3);
    if (S.penas === 3) E.later(3.2, () => { E.say('(Três penas. Todas iguais às dele.)', 3.5); E.whistle(.05, { delay: .8 }); });
  }

  /* telefone no chão do salão */
  const phonePos = new THREE.Vector3(cx(6) + .6, 0, cz(2) + .4);
  const phone = E.add(new THREE.Group()); phone.position.copy(phonePos);
  E.box(.24, .08, .18, lam({ color: 0x8a2b26 }), 0, .04, 0, { parent: phone });
  const handset = E.box(.26, .05, .07, lam({ color: 0x8a2b26 }), 0, .11, 0, { parent: phone });
  let zumbG = null;
  const C = { ringing: false, answered: false, ringT: 0, pxI: 0, pxGone: 0, lookT: 0, counted: false, flick: 0, nextFlick: 6 };
  E.interact(phone, { label: () => C.ringing ? '[E] Atender' : 'Telefone', act: () => { if (C.ringing) answer(); } });
  E.trigger(p => Math.hypot(p.x - phonePos.x, p.z - phonePos.z) < 7, () => { C.ringing = true; });
  function answer() {
    C.ringing = false; C.answered = true; handset.position.y = .35; E.sfx.pick();
    const ph = (id, text) => E.voice(id, text, 'tv', { vol: .9 }) + .4;
    E.later(.3, () => {
      const t1 = ph('p_alo', 'Alô, amiguinho? Você tá indo muito bem.');
      E.later(t1, () => {
        const t2 = ph('p_zumbido', 'Tá ouvindo o zumbido? A saída zumbe mais alto.');
        E.later(t2, () => {
          const t3 = ph('p_nao_olha', 'Ah... e se ele aparecer no fim do corredor, não fica olhando.');
          E.later(t3, () => { handset.position.y = .11; E.noiseHit(.05, .4, 1500); E.toast('Ache a porta do arco-íris<small>penas: opcional</small>'); });
        });
      });
    });
  }

  const nbs = (i, j) => [[i + 1, j], [i - 1, j], [i, j + 1], [i, j - 1]].filter(([a, b]) => open(i, j, a, b));
  /* ele: o mesmo da Árvore. Nunca tem hora certa pra aparecer. */
  const ALT = 2.7;
  const px = modeloPassarex(E, ALT, { luz: false }); px.visible = false;
  // dá pra ver de (x0,z0) até (x1,z1) sem parede no meio?
  function ve(x0, z0, x1, z1) {
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / .35); let [i, j] = cellOf(x0, z0);
    for (let k = 1; k <= n; k++) {
      const [a, b] = cellOf(x0 + (x1 - x0) * k / n, z0 + (z1 - z0) * k / n);
      if (a === i && b === j) continue;
      if (a !== i && b !== j) { if (!(open(i, j, a, j) && open(a, j, a, b)) && !(open(i, j, i, b) && open(i, b, a, b))) return false; } else if (!open(i, j, a, b)) return false;
      i = a; j = b;
    }
    return true;
  }
  const frente = (x, z) => { const p = E.player.pos, y = E.player.yaw, d = Math.hypot(x - p.x, z - p.z) || 1; return ((x - p.x) * -Math.sin(y) + (z - p.z) * -Math.cos(y)) / d; };
  const V = { tipo: null, t: 0, espera: 16, olhou: 0, vezes: 0, passo: 0, alvo: null, ult: null, dir: null };
  V.some = (luz = true) => { if (!px.visible) return; px.visible = false; V.tipo = null; V.espera = (C.answered ? 9 : 15) + Math.random() * 19; if (luz) { C.flick = .42; E.noiseHit(.3, .1, 2600, null, 'highpass'); } };
  // candidatos: centros de sala que enxergam você, na distância pedida
  const salas = (min, max, f) => { const p = E.player.pos, o = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = cx(i), z = cz(j), d = Math.hypot(x - p.x, z - p.z); if (d >= min && d <= max && ve(p.x, p.z, x, z) && f(frente(x, z), d)) o.push([x, z]); } return o; };
  const sorteia = o => o[(Math.random() * o.length) | 0];
  V.surge = quer => {
    const p = E.player.pos, r = Math.random(), tipo = quer || (r < .34 ? 'longe' : r < .6 ? 'segue' : r < .82 ? 'espia' : 'atravessa');
    let q = null;
    if (tipo === 'longe') q = sorteia(salas(13, 34, f => f > .55));
    else if (tipo === 'segue') q = sorteia(salas(8, 16, f => f < -.1));
    else if (tipo === 'espia') {   // atrás de uma quina: ponto que você NÃO enxerga, colado num que você enxerga
      const o = []; for (const [x, z] of salas(6, 15, f => f > .2)) { const [i, j] = cellOf(x, z); for (const [a, b] of nbs(i, j)) { const bx = cx(a), bz = cz(b); if (!ve(p.x, p.z, bx, bz)) o.push([x + (bx - x) * .62, z + (bz - z) * .62, x + (bx - x) * .3, z + (bz - z) * .3, bx, bz]); } }
      q = sorteia(o);
    } else { const o = []; for (const [x, z] of salas(12, 26, f => f > .6)) { const [i, j] = cellOf(x, z), v = nbs(i, j).filter(([a, b]) => !ve(p.x, p.z, cx(a), cz(b))); if (v.length > 1) o.push([cx(v[0][0]), cz(v[0][1]), x, z, cx(v[1][0]), cz(v[1][1])]); } q = sorteia(o); }
    if (!q) return false;
    Object.assign(V, { tipo, t: 0, olhou: 0, passo: 0, vezes: V.vezes + 1, alvo: q }); px.position.set(q[0], 0, q[1]); px.visible = true;
    if (tipo !== 'segue' && Math.random() < .45) E.whistle(.035, { pan: E.pan(px.position), pitch: .85 });
    return true;
  };
  const vt = new THREE.Vector3();
  V.tick = dt => {
    const p = E.player.pos;
    if (!px.visible) { V.espera -= dt; if (V.espera <= 0 && !S.dlg && !S.noteOpen) { if (!V.surge()) V.espera = 3 + Math.random() * 4; } return; }
    V.t += dt;
    const d = Math.hypot(p.x - px.position.x, p.z - px.position.z), vendo = ve(p.x, p.z, px.position.x, px.position.z) && E.looking(vt.set(px.position.x, 1.6, px.position.z), .9);
    if (vendo) V.olhou += dt;
    if (vendo && V.tipo !== 'atravessa') { C.lookT += dt; if (C.lookT > 2.2 && !C.counted) { C.counted = true; S.noticed++; E.say('(Não fica olhando.)', 2.5); } }
    const anda = (x, z, v) => { const dx = x - px.position.x, dz = z - px.position.z, l = Math.hypot(dx, dz); if (l < .06) return true; const k = Math.min(l, v * dt); px.position.x += dx / l * k; px.position.z += dz / l * k; return false; };
    if (V.tipo === 'longe') {   // só observa. Se você chega perto, a luz falha e ele não está mais lá
      if (d < 8.5 || V.olhou > 5 || V.t > 26) V.some(true);
    } else if (V.tipo === 'segue') {   // vem pelas suas costas, no seu passo. Parou de andar? Ele também
      const mexeu = V.ult ? Math.hypot(p.x - V.ult[0], p.z - V.ult[1]) / Math.max(dt, .001) : 0; V.ult = [p.x, p.z];
      if (vendo) { px.userData.treme(.02); if (V.olhou > 1.3) { E.whistle(.07, { pan: E.pan(px.position), pitch: .8 }); V.some(true); } }
      else if (mexeu > .4 && d > 4.6) {
        const c = cellOf(px.position.x, px.position.z), pc = cellOf(p.x, p.z);
        if (c[0] === pc[0] && c[1] === pc[1]) anda(p.x, p.z, 1.5); else { const { dist } = bfs(pc), n = nbs(c[0], c[1]).sort((A, B) => dist[A[0]][A[1]] - dist[B[0]][B[1]])[0]; if (n) anda(cx(n[0]), cz(n[1]), 1.5); }
        V.passo -= dt; if (V.passo <= 0) { V.passo = .62; E.noiseHit(.12, .1 * (1 - Math.min(1, d / 18)) + .015, 190, null, 'lowpass'); }
      }
      if (V.t > 34) V.some(false);
    } else if (V.tipo === 'espia') {   // meio corpo pra fora da quina; recolhe quando percebe que foi visto
      if (V.olhou > .55 || d < 5) { V.foge = true; }
      if (V.foge) { if (anda(V.alvo[4], V.alvo[5], 3.4)) { V.foge = false; V.some(false); } } else if (V.t > .4) anda(V.alvo[2], V.alvo[3], .5);
      if (V.t > 18) { V.foge = false; V.some(false); }
    } else {   // atravessa o corredor lá longe e some do outro lado
      if (!V.meio) { if (anda(V.alvo[2], V.alvo[3], 4.2)) V.meio = true; } else if (anda(V.alvo[4], V.alvo[5], 4.2)) { V.meio = false; E.noiseHit(.2, .07, 240, null, 'lowpass'); V.some(false); }
      if (V.t > 9) { V.meio = false; V.some(false); }
    }
  };

  /* o corredor que estica: no escuro de uma piscada, ele ganha mais uma sala (as paredes são idênticas, então não dá pra perceber como) */
  const EST = { dentro: 0, vezes: 0, t: 0, disse: false };
  function estica(dt) {
    const p = E.player.pos, [i, j] = cellOf(p.x, p.z);
    if (CH.phase !== 'idle' || !noCorredor(i, j) || px.visible) { if (!noCorredor(i, j)) { EST.dentro = 0; EST.vezes = 0; } return; }
    if (!EST.dentro) { EST.dentro = 1; EST.x = p.x; EST.dir = 0; }
    const andou = p.x - EST.x; EST.t -= dt;
    if (Math.abs(andou) > CS * 2.4 && EST.vezes < 3 && EST.t <= 0) {
      const s = Math.sign(andou), ni = i - s; if (!noCorredor(ni, JC)) return;
      EST.t = 5; EST.vezes++; EST.x = p.x - s * CS; C.flick = .4;
      E.later(.06, () => { p.x -= s * CS; });
      if (EST.vezes === 2 && !EST.disse) { EST.disse = true; E.later(1.5, () => E.say('(Eu já passei por esta lâmpada.)', 3.2)); }
    }
  }

  /* o silêncio: às vezes até o zumbido para. E às vezes tem alguma coisa do outro lado da parede */
  const SIL = { t: 22 + Math.random() * 14, mudo: 0, som: 9 + Math.random() * 10 };
  function quieto(dt) {
    if (CH.phase !== 'idle') { if (zumbG) zumbG.gain.setTargetAtTime(1, E.ac().currentTime, .2); SIL.mudo = 0; return; }
    if (SIL.mudo > 0) { SIL.mudo -= dt; if (SIL.mudo <= 0 && zumbG) zumbG.gain.setTargetAtTime(1, E.ac().currentTime, .9); return; }
    SIL.t -= dt; if (SIL.t <= 0) { SIL.t = 34 + Math.random() * 30; SIL.mudo = 6 + Math.random() * 6; if (zumbG) zumbG.gain.setTargetAtTime(.02, E.ac().currentTime, .05); return; }
    SIL.som -= dt; if (SIL.som > 0) return; SIL.som = 13 + Math.random() * 20;
    const pan = Math.random() * 1.6 - .8, r = Math.random();
    if (r < .26) { for (let k = 0; k < 4 + Math.random() * 4; k++) E.later(k * .56, () => E.noiseHit(.14, .05, 170, null, 'lowpass')); }                      // passos na sala ao lado
    else if (r < .46) { E.noiseHit(.5, .11, 130, null, 'lowpass'); E.tone(54, .7, .07, 'sine', null, 0, pan, 36); }                                        // uma porta batendo longe
    else if (r < .62) E.tone(190 + Math.random() * 60, 1.6, .012, 'sawtooth', null, 0, pan, 120);                                                          // alguma coisa arrastando
    else if (r < .78) { E.tone(520, 1.1, .012, 'sine', null, 0, pan, 488); E.tone(392, 1.6, .012, 'sine', null, .9, pan, 366); }                             // uma caixinha de música sem pilha
    else if (r < .9) E.whistle(.016, { pan, pitch: .7 });
    else E.noiseHit(2.2, .022, 700, null, 'bandpass');                                                                                                  // respiração
  }

  /* a fuga: perto da saída, ele te acha e vem atrás (bem devagar) */
  const { dist: dExit } = bfs(exit);
  const PESADELO = E.difId() === 'pesadelo', VEL = PESADELO ? 1.66 : 1.45;   // Pesadelo: um pouco mais rápido (e não cansa depois de te pegar)
  const CH = { phase: 'idle', speed: VEL, t: 0, retarget: 0, target: null, cp: null, deaths: 0, beat: 0, wh: 1 };
  const chaser = modeloPassarex(E, ALT); chaser.visible = false;
  // uma sala 2-3 passos atrás de você (mais longe da saída do que você)
  function behind(cell) {
    const { dist } = bfs(cell), d0 = dExit[cell[0]][cell[1]];
    let best = null, bs = -1e9;
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const d = dist[i][j]; if (d < 2 || d > 3) continue;
      const sc = (dExit[i][j] > d0 ? 100 : 0) + dExit[i][j] + d;
      if (sc > bs) { bs = sc; best = [i, j]; }
    }
    return best || cell;
  }
  function placeChaser() {
    const p = E.player.pos, bc = behind(cellOf(p.x, p.z));
    chaser.position.set(cx(bc[0]), 0, cz(bc[1]));
  }
  E.trigger(p => { const [i, j] = cellOf(p.x, p.z); return dExit[i][j] <= 6 && dStart[i][j] >= 4; }, () => startChase());
  function startChase() {
    const p = E.player.pos;
    CH.cp = { x: p.x, z: p.z, yaw: E.player.yaw };
    E.save({ pos: CH.cp });   // checkpoint: se fechar o jogo, volta daqui
    E.perigo('perseguição'); CH.phase = 'intro'; C.flick = 1.4; amb.color.setHex(0xff8070); V.some(false); V.espera = 1e9;
    E.voice('p_achei', 'Achei você.', 'tv', { vol: 1.3 }); E.glitchText('ACHEI VOCÊ', .6);
    E.later(1.8, () => {
      placeChaser(); chaser.visible = true; CH.phase = 'run'; CH.t = 0;
      E.voice('p_corre', 'Corre, amiguinho. Corre!', 'tv', { vol: 1.2 });
      E.toast('CORRE!<small>Shift para correr · siga para a porta do arco-íris</small>');
      const h = L.hint(); if (h && h.path) E.guide(h.path);
    });
  }
  function updateChase(dt) {
    if (CH.phase === 'film') {   // só para o trailer: ele vem em linha reta até você
      const p = E.player.pos, dx = p.x - chaser.position.x, dz = p.z - chaser.position.z, d = Math.hypot(dx, dz);
      if (d > CH.stop) { chaser.position.x += dx / d * CH.filmSpeed * dt; chaser.position.z += dz / d * CH.filmSpeed * dt; }
      chaser.userData.treme(.05);
      L.glitch = (1 - Math.min(1, d / 8)) * .8;
      if (d < 4 && Math.random() < .02) { const m = panels[(Math.random() * panels.length) | 0]; m.material = m.material === panelOn ? panelOff : panelOn; }
      return;
    }
    if (CH.phase !== 'run' || S.dead) return;
    const p = E.player.pos;
    CH.t += dt; CH.retarget -= dt;
    if (CH.retarget <= 0) {
      CH.retarget = .3;
      const pc = cellOf(p.x, p.z), cc = cellOf(chaser.position.x, chaser.position.z);
      if (pc[0] === cc[0] && pc[1] === cc[1]) CH.target = null;
      else {
        const { dist } = bfs(pc);
        const n = nbs(cc[0], cc[1]).filter(([a, b]) => dist[a][b] >= 0).sort((A, B) => dist[A[0]][A[1]] - dist[B[0]][B[1]]);
        CH.target = n.length ? new THREE.Vector3(cx(n[0][0]), 0, cz(n[0][1])) : null;
      }
    }
    const tx = CH.target ? CH.target.x : p.x, tz = CH.target ? CH.target.z : p.z;
    const dx = tx - chaser.position.x, dz = tz - chaser.position.z, d = Math.hypot(dx, dz);
    if (d > .05) { const sp = Math.min(d, CH.speed * dt); chaser.position.x += dx / d * sp; chaser.position.z += dz / d * sp; }
    chaser.userData.treme(.05);
    const dp = Math.hypot(p.x - chaser.position.x, p.z - chaser.position.z);
    CH.beat -= dt; if (CH.beat <= 0) { CH.beat = .32 + Math.min(1, dp / 10) * .6; E.tone(62, .2, .06 + .3 * (1 - Math.min(1, dp / 14)), 'sine', null, 0, 0, 38); }
    CH.wh -= dt; if (CH.wh <= 0) { CH.wh = 2 + Math.random(); E.whistle(.07 * E.near(chaser.position, 4, 1), { pan: E.pan(chaser.position), pitch: .85 }); }
    L.glitch = Math.max(L.glitch || 0, (1 - Math.min(1, dp / 7)) * .75);
    if (dp < 4 && Math.random() < .02) { const m = panels[(Math.random() * panels.length) | 0]; m.material = m.material === panelOn ? panelOff : panelOn; }
    if (dp < .8) {
      CH.phase = 'dead'; CH.deaths++; chaser.visible = false;
      E.die(() => {
        const cp = CH.cp; E.player.pos.set(cp.x, 0, cp.z); E.player.yaw = cp.yaw;
        CH.speed = PESADELO ? VEL : Math.max(1.05, VEL - CH.deaths * .15);
        placeChaser(); CH.phase = 'wait';
        E.later(2.2, () => { chaser.visible = true; CH.phase = 'run'; E.voice('p_corre', 'Corre, amiguinho. Corre!', 'tv', { vol: 1.2 }); });
      });
    }
    if (CH.t > 45) {
      E.perigo(null); CH.phase = 'done'; chaser.visible = false; amb.color.setHex(0xfff0c0); L.glitch = 0;
      E.voice('p_dessa_vez', 'Dessa vez.', 'tv');
    }
  }

  /* som */
  let exitG = null, ringG = null;
  L.ambience = bus => {
    const ac = E.ac();
    const o1 = ac.createOscillator(); o1.type = 'sawtooth'; o1.frequency.value = 120;
    const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
    zumbG = E.gain(1, bus);
    const g = E.gain(.012, zumbG); o1.connect(f).connect(g); o1.start();
    const o2 = ac.createOscillator(); o2.frequency.value = 240; o2.connect(E.gain(.004, zumbG)); o2.start();
    E.loopNoise('lowpass', 220, 0, .016, zumbG);
    exitG = E.gain(0, bus);
    const o3 = ac.createOscillator(); o3.type = 'sawtooth'; o3.frequency.value = 180; const f3 = ac.createBiquadFilter(); f3.type = 'lowpass'; f3.frequency.value = 700;
    o3.connect(f3).connect(exitG); o3.start();
    ringG = E.gain(0, bus);
    const am = ac.createGain(); am.gain.value = .5; const lfo = ac.createOscillator(); lfo.type = 'square'; lfo.frequency.value = 20;
    const lg = ac.createGain(); lg.gain.value = .5; lfo.connect(lg).connect(am.gain); lfo.start();
    for (const fr of [440, 480]) { const o = ac.createOscillator(); o.frequency.value = fr; o.connect(am); o.start(); }
    am.connect(ringG);
  };

  L.enter = () => {
    E.later(5, () => E.tutorial('amarelas', 'As salas amarelas', [['Shift', 'botão correr', 'correr'], ['H', 'botão dica', 'o passarinho guia mostra a saída'], ['E', 'botão da mão', 'pegar as penas escondidas (3)'], ['não olhe', '', 'se ele aparecer no fim do corredor, não fique olhando']], 'Ache a saída: a porta com arco-íris. Perto dela, ele vai correr atrás de você.'));
    E.later(1, () => E.voice('n_amarelas', 'Nenhuma planta da casa tem esses corredores.', 'nar'));
    E.later(5, () => { E.say('(Isso não é a casinha.)', 3); E.toast('As salas amarelas<small>explore · [H] dica</small>'); });
    E.later(11, () => E.toast(PRE.nome + '<small>' + PRE.dica + '</small>'));   // v2.19: a pista do preset sorteado
  };
  const tmp = new THREE.Vector3();
  L.update = dt => {
    const p = E.player.pos;
    if (exitG) exitG.gain.value = Math.min(.05, .9 / (1 + Math.hypot(p.x - exitPos.x, p.z - exitPos.z) ** 1.3));
    if (ringG) {
      if (C.ringing) { C.ringT += dt; ringG.gain.value = (C.ringT % 4 < 1.6 ? .1 : 0) * Math.min(1, 3 / (1 + p.distanceTo(phonePos))); }
      else ringG.gain.value = 0;
    }
    if (C.ringing) phone.position.x = phonePos.x + (C.ringT % 4 < 1.6 ? (Math.random() - .5) * .008 : 0);
    // penas flutuam e giram
    feathers.forEach((g, k) => { g.position.y = 1 + Math.sin(L.t * 2 + k) * .08; g.children[0].rotation.y += dt * 1.2; });
    // piscadas das lâmpadas
    C.nextFlick -= dt;
    if (C.nextFlick <= 0) {
      C.flick = .18 + Math.random() * .25; C.nextFlick = 6 + Math.random() * 9; E.noiseHit(.15, .08, 4000, null, 'highpass');
      if (C.answered && !C.flashed && CH.phase === 'idle' && Math.random() < .5) { C.flashed = true; E.flash(); }
    }
    if (C.flick > 0) {
      C.flick -= dt; const off = Math.floor(C.flick / .2) % 2 === 0;   // no máximo ~2,5 piscadas por segundo (seguro p/ fotossensibilidade)
      amb.intensity = off ? AMB * .5 : AMB; hemi.intensity = off ? HEMI * .5 : HEMI;
      panels.forEach((m, k) => { if (k % 3 === 0) m.material = off ? panelOff : (m.userData.base || panelOn); });
      if (C.flick <= 0) { amb.intensity = AMB; hemi.intensity = HEMI; panels.forEach((m, k) => { if (k % 3 === 0) m.material = m.userData.base || panelOn; }); }
    }
    L.glitch = 0;
    updateChase(dt);
    quieto(dt); estica(dt);
    if (CH.phase === 'idle') V.tick(dt);   // durante a fuga ele está atrás de você
  };
  L.debug = { BK, solucao, CH, V, C, N, cx, cz, SALOES, JC, chaser, startChase, film(x, z, speed = 2.2, stop = 1.4) { chaser.position.set(x, 0, z); chaser.visible = true; Object.assign(CH, { phase: 'film', filmSpeed: speed, stop }); } };
  /* segredo do Clubex: um quadro onde não devia ter quadro */
  { const q = E.add(E.quadro('homemDistinto', .7, .95, '#efe6c8', 'EU SEI.')); q.position.set(ladoE ? -half + .08 : half - .08, 1.6, cz(start[1]) + 1.15); q.rotation.y = ladoE ? Math.PI / 2 : -Math.PI / 2;
    E.ovo('distinto', q, 'Quadro', () => E.say('(O Homem-Distinto, guardião dos portões. Enquanto todo mundo pergunta “que isso?”, ele já sabe.)', 4.5)); }
  E.moedas([[cx(1), null, cz(8)], [cx(3), null, cz(JC)], [cx(3), null, cz(3)], [cx(7), null, cz(1)], [cx(6), null, cz(JC)]]);
  L.hint = () => {
    const p = E.player.pos;
    if (C.ringing && p.distanceTo(phonePos) < 12) return { text: 'Atende o telefone no salão.', target: phonePos.clone().setY(.4) };
    const { prev } = bfs(cellOf(p.x, p.z));
    const path = []; let c = exit;
    while (c) { path.unshift(new THREE.Vector3(cx(c[0]), 1.4, cz(c[1]))); c = prev[c[0] + ',' + c[1]]; }
    path.push(exitPos.clone());
    const pen = S.penas < 3 ? ` (Penas: ${S.penas}/3, são opcionais.)` : '';
    return { text: 'Siga o zumbido até a porta com arco-íris.' + pen, path: path.slice(1, 7) };
  };
}
