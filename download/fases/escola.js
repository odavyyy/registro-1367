// IFMS · Campus Naviraí, por dentro (v1.0, opcional). Um corredor à noite e duas salas com aula: História (Prof. Victor Hugo) e Português (Prof. Edy).
// O que está nos documentos e o que é lenda da fita ficam separados na própria aula: é o assunto dela. Textos em escola-dados.js.
import { urbano } from './urbano.js';
import { VH, ED, sala, retratos } from './escola-dados.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, { lam, basic, box } = E; E.seed(1025);
  const A = S.flags.aulas = S.flags.aulas || {};
  E.scene.background = new THREE.Color(0x07090c); E.scene.fog = new THREE.FogExp2(0x07090c, .055); E.camera.far = 60;
  L.floor = 'tile'; L.speed = 2; L.eye = 1.6; L.reach = 2.6; L.semAssombro = true; L.clock = () => '23:59';
  E.osd('▶ PLAY', 'IFMS · CAMPUS NAVIRAÍ'); retratos(E);
  // corredor ao longo de x; salas ao norte (z < -1.6). Sala 4 (História) à esquerda, sala 5 (Português) à direita
  const H = 3, XA = -12, XB = 12, SZ = -9.6, PORTA = [-6, 6];
  L.walkable = (x, z) => {
    const r = .28;
    if (x > XA + r && x < XB - r && z > -1.6 + r && z < 1.6 - r) return true;
    for (const c of PORTA) {
      if (Math.abs(x - c) < .5 && z <= -1.6 + r && z >= -1.9 - r) return true;
      if (x > c - 4.6 + r && x < c + 4.6 - r && z > SZ + r && z < -1.9 - r) return true;
    }
    return false;
  };
  L.spawn = { x: 10.6, z: 0, yaw: Math.PI / 2 };
  const dd = (s => () => (s = s * 16807 % 2147483647) / 2147483647)(91);   // sorteio próprio das texturas
  // v1.12: granilite de escola, parede com marca de mochila e tinta descascada
  const piso = E.canvasTex(128, 128, g => { g.fillStyle = '#9a9c94'; g.fillRect(0, 0, 128, 128); E.speckle(g, 128, 128, 60, ['#8e9088', '#a6a8a0']); for (let i = 0; i < 2600; i++) { g.fillStyle = ['#7c7e78', '#b4b6ae', '#5e605c', '#c8c6b8', '#8a7e70'][i % 5]; g.fillRect(dd() * 128 | 0, dd() * 128 | 0, 1 + (i % 7 === 0), 1); } g.fillStyle = '#6c6e68'; g.fillRect(0, 0, 128, 2); g.fillRect(0, 0, 2, 128); g.strokeStyle = 'rgba(40,40,36,.25)'; for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(dd() * 128, dd() * 128, 8 + dd() * 16, dd() * 6, dd() * 6 + 1); g.stroke(); } }, [14, 8]);
  const par = E.canvasTex(32, 64, g => { g.fillStyle = '#dfe2d2'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#7fae3a'; g.fillRect(0, 34, 32, 30); g.fillStyle = '#5f8a2a'; g.fillRect(0, 33, 32, 2); E.speckle(g, 32, 64, 50, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.1)']); }, [8, 1]);
  { const im = par.image, W = im.width = 192, HH = im.height = 192, g = im.getContext('2d'); g.fillStyle = '#dfe2d2'; g.fillRect(0, 0, W, HH); g.fillStyle = '#7fae3a'; g.fillRect(0, 102, W, 90); g.fillStyle = '#5f8a2a'; g.fillRect(0, 99, W, 5); g.fillStyle = '#4a5a34'; g.fillRect(0, 182, W, 10); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, 182, W, 1);
    for (let i = 0; i < 900; i++) { g.fillStyle = i % 2 ? 'rgba(0,0,0,.035)' : 'rgba(255,255,255,.06)'; g.fillRect(dd() * W, dd() * HH, 2, 1 + dd() * 2); } for (let i = 0; i < 16; i++) { g.strokeStyle = `rgba(30,34,20,${.08 + dd() * .16})`; g.lineWidth = 1 + dd(); const x = dd() * W, y = 112 + dd() * 60; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 12, y - 5 + dd() * 10, x + 14 + dd() * 24, y + dd() * 8 - 4); g.stroke(); }
    for (let i = 0; i < 6; i++) { const x = dd() * W, y = 104 + dd() * 70; g.fillStyle = '#c8cbb4'; g.beginPath(); for (let k = 0; k < 7; k++) { const a = k / 7 * 6.28, q = 1.5 + dd() * 3.4; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); } const q = g.createLinearGradient(0, 0, 0, 60); q.addColorStop(0, 'rgba(70,74,50,.28)'); q.addColorStop(1, 'rgba(70,74,50,0)'); g.fillStyle = q; g.fillRect(0, 0, W, 60); par.needsUpdate = true; }
  const pM = lam({ map: par }), teto = lam({ color: 0x8c8e88 });
  const chao = E.add(new THREE.Mesh(new THREE.PlaneGeometry(26, 14), lam({ map: piso }))); chao.rotation.x = -Math.PI / 2; chao.position.set(0, 0, -4);
  const tt = E.add(new THREE.Mesh(new THREE.PlaneGeometry(26, 14), teto)); tt.rotation.x = Math.PI / 2; tt.position.set(0, H, -4);
  box(24, H, .2, pM, 0, H / 2, 1.7); box(.2, H, 3.4, pM, XA - .1, H / 2, 0); box(.2, H, 3.4, pM, XB + .1, H / 2, 0);
  let x0 = XA;
  for (const c of [...PORTA, null]) {
    const x1 = c === null ? XB : c - .62; box(x1 - x0, H, .3, pM, (x0 + x1) / 2, H / 2, -1.75);
    if (c !== null) { box(1.24, H - 2.2, .3, pM, c, 2.2 + (H - 2.2) / 2, -1.75); x0 = c + .62; }
  }
  const luz = (x, z, on = true, i = 11) => {
    const m = box(1.5, .05, .22, basic({ color: on ? 0xf4fff0 : 0x3a3c38 }), x, H - .04, z, { occ: false });
    if (!on) return { m };
    const l = E.add(new THREE.PointLight(0xe8ffe8, i, 9, 1.4)); l.position.set(x, H - .4, z); return { m, l };
  };
  E.add(new THREE.HemisphereLight(0x9aa8a0, 0x2a2e2a, 1.1)); luz(10, 0, true, 8); luz(3, 0, false); const pisca = luz(-3, 0, true, 7); luz(-9.5, 0, false);
  // armários e cartazes do corredor
  for (let k = 0; k < 9; k++) { const x = -10.6 + k * 2.3; box(.9, 1.9, .34, lam({ color: k % 2 ? 0x4a7a3a : 0x3f6a34 }), x, .95, 1.42, { solid: true }); box(.5, .04, .02, lam({ color: 0x1c2a18 }), x, 1.5, 1.24, { occ: false }); }
  // v1.12: portas dos armários, forro de placas, canaleta, relógio parado, placa de saída, lixeira, bebedouro e mural
  { const U = urbano(E, L, {}), B = U.lote(); for (let k = 0; k < 9; k++) { const x = -10.6 + k * 2.3; for (const s of [-1, 0, 1]) { const px = x + s * .29; B.cx(.27, 1.76, .02, px, .96, 1.24, k % 2 ? '#548a42' : '#48763a').cx(.03, .16, .03, px + .09, .98, 1.22, '#c8ccc4'); for (let v = 0; v < 4; v++) B.cx(.15, .018, .01, px, 1.62 + v * .045, 1.226, '#1c2a18'); } if (k % 3 === 1) B.cx(.42, .3, .3, x + .1, 2.05, 1.42, '#9a7a4a').cx(.36, .05, .24, x + .1, 2.22, 1.42, '#e8e0c8'); }
    B.cx(23.6, .07, .07, 0, H - .16, 1.55, '#b8bab0').cx(23.6, .05, .05, 0, H - .28, 1.56, '#8a3a2a'); for (let k = 0; k < 12; k++) B.cx(.03, .015, 3.2, -11 + k * 2, H - .008, 0, '#6e706a'); for (const z of [-.8, .8]) B.cx(23.6, .015, .03, 0, H - .008, z, '#6e706a');
    B.geo(new THREE.CylinderGeometry(.17, .14, .55, 10), '#2a5a9a', new THREE.Matrix4().makeTranslation(-11.5, .28, -1.3)).geo(new THREE.CylinderGeometry(.18, .18, .04, 10), '#1c3c68', new THREE.Matrix4().makeTranslation(-11.5, .57, -1.3)); E.circle(-11.5, -1.3, .2);
    B.cx(.46, .95, .34, 11.4, .48, -1.4, '#c4c8cc').cx(.5, .06, .38, 11.4, .98, -1.4, '#e4e8ea').cx(.04, .14, .04, 11.4, 1.07, -1.5, '#8a9094').cx(.3, .1, .02, 11.4, .7, -1.22, '#3a7ab0'); E.circle(11.4, -1.4, .3); E.add(B.fim());
    const placa = (w, h, W, HH, x, y, z, ry, f, luz) => { const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), (luz ? basic : lam)({ map: E.canvasTex(W, HH, f), transparent: true, alphaTest: .3 }))); m.position.set(x, y, z); m.rotation.y = ry; return m; };
    placa(.95, .3, 76, 24, XB - .04, H - .32, 0, -Math.PI / 2, g => { g.fillStyle = '#0a5a30'; g.fillRect(0, 0, 76, 24); g.fillStyle = '#c8ffd8'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText('SAÍDA', 38, 17); }, true);
    placa(.5, .5, 40, 40, XA + .02, 2.25, 0, Math.PI / 2, g => { g.fillStyle = '#222'; g.beginPath(); g.arc(20, 20, 19, 0, 7); g.fill(); g.fillStyle = '#f2f0e4'; g.beginPath(); g.arc(20, 20, 16.5, 0, 7); g.fill(); g.fillStyle = '#222'; for (let k = 0; k < 12; k++) g.fillRect(19.4 + Math.sin(k * .5236) * 14, 19.4 - Math.cos(k * .5236) * 14, 1.6, 1.6); g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 20); g.lineTo(19, 11); g.moveTo(20, 20); g.lineTo(20, 5); g.stroke(); });
    placa(2.3, 1.05, 138, 63, 3.1, 1.62, -1.585, 0, g => { g.fillStyle = '#5a3a20'; g.fillRect(0, 0, 138, 63); g.fillStyle = '#b8864a'; g.fillRect(3, 3, 132, 57); for (let i = 0; i < 400; i++) { g.fillStyle = i % 2 ? '#a87840' : '#c89658'; g.fillRect(3 + dd() * 131, 3 + dd() * 56, 1, 1); } g.fillStyle = '#2e6a2a'; g.fillRect(3, 3, 132, 9); g.fillStyle = '#fff'; g.font = 'bold 8px monospace'; g.textAlign = 'center'; g.fillText('MURAL · 1025A', 69, 10); [[9, 17, 24, 30, '#fff8e0'], [38, 16, 20, 18, '#ffd8e0'], [39, 37, 22, 18, '#d8ecff'], [64, 18, 30, 36, '#fffef0'], [99, 16, 16, 20, '#e8ffd8'], [117, 19, 15, 15, '#ffe890'], [100, 40, 30, 15, '#ffffff']].forEach(([x, y, w, h, c], i) => { g.save(); g.translate(x + w / 2, y + h / 2); g.rotate((i % 3 - 1) * .05); g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-w / 2 + 1, -h / 2 + 1, w, h); g.fillStyle = c; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = '#5a5a66'; for (let k = 3; k < h - 3; k += 3) g.fillRect(-w / 2 + 2, -h / 2 + k, (w - 4) * (.5 + (k * 7 % 5) / 10), 1); g.fillStyle = '#d83a3a'; g.fillRect(-1, -h / 2, 2, 2); g.restore(); }); }); }
  const cartaz = (x, linhas, txt) => {
    const t = E.canvasTex(64, 48, g => { g.fillStyle = '#f3eed8'; g.fillRect(0, 0, 64, 48); g.fillStyle = '#2e6a2a'; g.fillRect(0, 0, 64, 9); g.fillStyle = '#222'; g.font = '7px monospace'; g.textAlign = 'center'; linhas.forEach((l, i) => g.fillText(l, 32, 20 + i * 9)); });
    const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.1, .82), basic({ map: t }))); m.position.set(x, 1.6, -1.58);
    E.interact(m, { label: () => S.dlg ? '' : '[E] Ler o cartaz', act: () => E.say(txt, 4.5) });
  };
  cartaz(0, ['ACHADOS E', 'PERDIDOS', '1 BONÉ'], '(Achados e perdidos: um boné, um fone e uma pena grande demais pra ser de pombo.)');
  cartaz(-9.6, ['CLUBE DE', 'RÁDIO'], '(Clube de rádio: “Se ouvir um assobio na frequência 1367, não responda.”)');
  E.cartazApoio(['PROCURA-SE', 'QUEM PAGUE', 'UM PASTEL', 'PRO CARA QUE', 'FEZ O JOGO'], 8.9, -1.58, 0);
  // saída
  box(.1, 2.3, 1.4, lam({ color: 0x2a3034 }), XB - .02, 1.15, 0, { occ: false });
  E.interact(E.hitbox(.5, 2.2, 1.6, XB - .1, 1.1, 0), { label: () => S.dlg ? '' : '[E] Voltar pra rua', act: () => { E.sfx.creak(); E.goTo('centro'); } });

  const V = { vh: null, ed: null, aula: false };
  const salas = [sala(E, L, PORTA[0], SZ, H, pM, luz, 'SALA 4 · HISTÓRIA', VH.lousa), sala(E, L, PORTA[1], SZ, H, pM, luz, 'SALA 5 · PORTUGUÊS', ED.lousa)];
  const prof = (fn, x) => { const f = E.add(E.figura(fn, 1.86, {})); f.position.set(x, 0, SZ + 1.5); E.circle(x, SZ + 1.5, .35); return f; };
  const naPizzaria = !!A.vitor;   // depois da aula ele vai buscar a pizza (fases/pizzaria.js)
  if (!naPizzaria) V.vh = prof('drawVitor', PORTA[0] - 1.6);
  V.ed = prof('drawEdy', PORTA[1] - 1.6);
  if (naPizzaria) {
    salas[0].mostra(['FUI BUSCAR A PIZZA.', 'ASS.: VICTOR (VICTOR!)']);
    E.interact(salas[0].quadro, { label: () => S.dlg ? '' : '[E] Ler a lousa', act: () => E.conversa([['PLACA', '“Fui buscar a pizza. Ass.: Victor.” Alguém escreveu Everton por cima. Alguém riscou com muita força.']]) });
  }

  async function aula(qual) {
    if (V.aula || S.dlg) return; V.aula = true;
    const D = qual === 'vitor' ? VH : ED, n = qual === 'vitor' ? 0 : 1, c = PORTA[n];
    try {
      if (A[qual]) { A[qual + 'N'] = (A[qual + 'N'] || 0) + 1; await E.conversa([[D.quem, D.depois[A[qual + 'N'] % D.depois.length], D.cor]]); return; }
      await E.cena(async k => {
        k.titulo(D.titulo);
        k.corta({ x: c + 3.2, y: 2.2, z: -3 }, { x: c - 1.6, y: 1.3, z: SZ + 1.5 }); await k.camera({ x: c + 1.4, y: 1.7, z: -4.6 }, { x: c - .6, y: 1.45, z: SZ + 1 }, 2.2);
        for (const [i, b] of D.aula.entries()) {
          if (b.lousa) salas[n].mostra(b.lousa);
          await E.conversa([[D.quem, b.t, D.cor]]);
          if (i === 3) await k.camera({ x: c - .2, y: 1.6, z: SZ + 4 }, { x: c - .7, y: 1.5, z: SZ + .6 }, 1.6);
        }
      });
      const i = await E.choice(D.pergunta, D.opcoes.map(o => o[0]), D.opcoes.length - 1, 25); A[qual + 'R'] = i;
      await E.conversa([[D.quem, D.opcoes[i][1], D.cor], ...D.fim.map(t => [D.quem, t, D.cor])]);
      A[qual] = 1; E.save(); E.diario && E.diario.ver(qual, true);
      if (qual === 'edy') E.conquista('pastel');
      else {
        E.noiseHit(.2, .1, 900); V.vh.visible = false; L.circles = L.circles.filter(o => !(o.x === PORTA[0] - 1.6 && o.z === SZ + 1.5));
        salas[0].mostra(['FUI BUSCAR A PIZZA.', 'ASS.: VICTOR (VICTOR!)']); E.toast('Aula encerrada<small>o professor foi buscar uma pizza no centro</small>');
      }
    } finally { V.aula = false; }
  }
  const fala = (c, quem, qual) => E.interact(E.hitbox(1.2, 2, 1.2, c - 1.6, 1, SZ + 1.5), { npc: qual,
    label: () => S.dlg || S.cine || V.aula || (qual === 'vitor' && A.vitor) ? '' : A[qual] ? `[E] Falar com o ${quem}` : `[E] Assistir à aula (${quem})`, act: () => { if (!(qual === 'vitor' && A.vitor)) aula(qual); } });
  if (!naPizzaria) fala(PORTA[0], 'Prof. Victor Hugo', 'vitor');
  fala(PORTA[1], 'Prof. Edy', 'edy');
  L.ambience = bus => { E.loopNoise('lowpass', 260, 0, .03, bus); const ac = E.ac(), o = ac.createOscillator(); o.frequency.value = 120; o.connect(E.gain(.006, bus)); o.start(); };
  L.enter = () => { E.later(1, () => E.say('(Meia-noite, e tem aula. Claro que tem aula.)', 4)); E.later(5, () => E.toast('IFMS Naviraí<small>duas salas acesas · opcional</small>')); };
  let pt = 3;
  L.update = dt => { V.vh && V.vh.userData.anim(L.t); V.ed.userData.anim(L.t); pt -= dt; if (pt <= 0) { pt = 2 + Math.random() * 5; pisca.l.intensity = 2; E.later(.12, () => { pisca.l.intensity = 7; }); } };
  L.hint = () => !A.vitor ? { text: 'A sala 4 está com aula de História.', target: new THREE.Vector3(PORTA[0], 1.4, -4) }
    : !A.edy ? { text: 'A sala 5 está com aula de Português.', target: new THREE.Vector3(PORTA[1], 1.4, -4) }
      : { text: 'As aulas acabaram. A saída fica no fim do corredor.', target: new THREE.Vector3(XB, 1.2, 0) };
  L.debug = { A, V, aula, PORTA, SZ };
}
