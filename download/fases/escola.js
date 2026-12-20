// IFMS · Campus Naviraí, por dentro (v1.0, opcional). Um corredor à noite e duas salas com aula: História (Prof. Victor Hugo) e Português (Prof. Edy).
// O que está nos documentos e o que é lenda da fita ficam separados na própria aula: é o assunto dela. Textos em escola-dados.js.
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
  const piso = E.canvasTex(32, 32, g => { g.fillStyle = '#9a9c94'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#86887f'; g.fillRect(0, 0, 32, 1); g.fillRect(0, 0, 1, 32); E.speckle(g, 32, 32, 60, ['#8e9088', '#a6a8a0']); }, [14, 8]);
  const par = E.canvasTex(32, 64, g => { g.fillStyle = '#dfe2d2'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#7fae3a'; g.fillRect(0, 34, 32, 30); g.fillStyle = '#5f8a2a'; g.fillRect(0, 33, 32, 2); E.speckle(g, 32, 64, 50, ['rgba(0,0,0,.06)', 'rgba(255,255,255,.1)']); }, [8, 1]);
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
