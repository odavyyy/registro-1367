import { abrirPlantao } from './plantao.js';
// FASE 6 · A sala branca. Nenhuma janela, uma mesa e um computador ligado. No PC, um joguinho:
// "Plantão no Clubex" — sobreviva de 0h às 6h vigiando os portões, as portas e as câmeras (bem fácil e curto).
export function build(E, L) {
  const { THREE } = E, S = E.state;
  E.seed(67);
  E.scene.background = new THREE.Color(0xf4f4f0);
  E.scene.fog = new THREE.FogExp2(0xf4f4f0, .045);
  L.semAssombro = true;
  L.floor = 'carpet'; L.speed = 1.6; L.eye = 1.6; L.reach = 2.2;
  E.osd('▶ PLAY', 'SALA SEM REGISTRO');
  L.clock = t => (Math.floor(t) % 4 === 0 ? '--' : '00') + ':00';
  const { lam, basic, box } = E;
  const R = 4;
  L.rect = { x0: -R, x1: R, z0: -R, z1: R };
  L.spawn = { x: 0, z: 3, yaw: 0, pitch: -.04 };
  const white = lam({ color: 0xf2f2ee }), white2 = lam({ color: 0xe6e6e2 });
  const f = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), white)); f.rotation.x = -Math.PI / 2;
  const c = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * R, 2 * R), basic({ color: 0xffffff }))); c.rotation.x = Math.PI / 2; c.position.y = 3;
  box(2 * R, 3, .2, white2, 0, 1.5, -R - .1); box(2 * R, 3, .2, white2, 0, 1.5, R + .1); box(.2, 3, 2 * R, white2, -R - .1, 1.5, 0); box(.2, 3, 2 * R, white2, R + .1, 1.5, 0);
  for (const z of [-2, 2]) box(1.6, .04, .3, basic({ color: 0xffffff }), 0, 2.97, z, { occ: false });
  E.add(new THREE.HemisphereLight(0xffffff, 0xd8d8d0, 2.6));
  // uma porta que não abre
  box(1, 2.1, .06, lam({ color: 0xffffff }), 2.4, 1.05, R - .02);
  // mesa, cadeira, computador
  const desk = lam({ color: 0xe0dcd2 });
  box(1.6, .06, .8, desk, 0, .76, -3.1); for (const [x, z] of [[-.75, -3.45], [.75, -3.45], [-.75, -2.75], [.75, -2.75]]) box(.05, .76, .05, desk, x, .38, z, { occ: false });
  E.solid(-.85, .85, -3.55, -2.65);
  box(.5, .05, .5, desk, 0, .48, -2.25, { occ: false }); box(.5, .6, .05, desk, 0, .78, -2.0, { occ: false });
  box(.55, .45, .45, lam({ color: 0xd8d0b8 }), 0, 1.03, -3.25);
  const scrC = document.createElement('canvas'); scrC.width = 96; scrC.height = 72;
  const scrT = E.texFrom(scrC), scrG = scrC.getContext('2d');
  const screen = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.44, .33), basic({ map: scrT, fog: false }))); screen.position.set(0, 1.05, -3.02);
  box(.5, .03, .18, lam({ color: 0xd0c8b0 }), 0, .8, -2.85, { occ: false });
  const glow = E.add(new THREE.PointLight(0xa0c0ff, 2, 4, 1.6)); glow.position.set(0, 1.1, -2.6);
  const C = { won: false, playing: false, tries: 0 };
  E.interact(E.hitbox(.9, .9, .3, 0, 1.2, -2.9), { label: () => C.won ? '' : '[E] Jogar no computador', act: () => { if (!C.won) openGame(); } });

  /* segredos do Clubex */
  const q = E.add(E.quadro('bicho', .7, .9, '#efe6d0', 'ELE SABE DEMASIADO')); q.position.set(-R + .02, 1.6, -1); q.rotation.y = Math.PI / 2;
  E.ovo('bicho', q, 'Quadro', () => E.say('(“O Bicho Que Sabe. Ele sabe. Ele sabe muito. Ele sabe demasiado.”)', 4));
  const nota = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.09, .09), basic({ map: E.canvasTex(16, 16, g => { g.fillStyle = '#ffe97a'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#5a4a20'; g.font = '6px monospace'; g.fillText('67', 3, 11); }) })));
  nota.position.set(.62, .795, -2.85); nota.rotation.x = -Math.PI / 2; nota.rotation.z = .3; nota.scale.setScalar(1.6);
  E.ovo('senha', nota, 'Bilhetinho', () => E.say('(Um bilhetinho colado no monitor: “senha do PC: 67”.)', 3.5));

  function drawScreen(t) {
    const g = scrG;
    g.fillStyle = '#10141e'; g.fillRect(0, 0, 96, 72);
    g.fillStyle = C.won ? '#9fe3aa' : '#ffd27a'; g.font = '8px monospace'; g.textAlign = 'center';
    if (C.won) { g.fillText('6:00 AM', 48, 34); g.font = '6px monospace'; g.fillText('PLANTÃO CONCLUÍDO', 48, 46); }
    else { g.fillText('PLANTÃO', 48, 26); g.fillText('NO CLUBEX', 48, 36); g.font = '6px monospace'; g.fillStyle = '#e8e8f0'; if (Math.floor(t * 2) % 2) g.fillText('aperte E', 48, 54); }
    g.fillStyle = 'rgba(255,255,255,.06)'; for (let y = 0; y < 72; y += 3) g.fillRect(0, y, 96, 1);
    scrT.needsUpdate = true;
  }

  /* ===================== o minijogo (em 3D, em plantao.js) ===================== */
  let jogo = null;
  function openGame() {
    if (C.playing) return;
    C.playing = true; S.painting = true; S.noteOpen = true;
    document.exitPointerLock && document.exitPointerLock();
    jogo = abrirPlantao(E, venceu => {
      jogo = null; C.playing = false; S.painting = false; S.noteOpen = false;
      if (venceu) win(); else if (!C.saindo && !S.fitaMorta) E.say('(Larguei o plantão. Dá pra voltar no computador quando quiser.)', 3);
    });
    C.cheat = () => jogo && jogo.cheat(); C.jogo = () => jogo;
  }
  function win() {
    E.conquista('plantao');
    C.won = true; S.flags.plantao = true; E.save();
    E.later(.6, () => E.say('(6 da manhã. A tela tá puxando de novo.)', 3.5));
    E.later(2, () => { C.pulling = true; });
  }

  /* som: zumbido branco */
  L.ambience = bus => { E.loopNoise('highpass', 6000, 0, .008, bus); const ac = E.ac(), o = ac.createOscillator(); o.frequency.value = 120; const gg = E.gain(.012, bus); o.connect(gg); o.start(); };
  L.enter = () => {
    E.later(1, () => E.voice('n_salabranca', 'Sala sem registro. Nenhuma janela. Um computador ligado.', 'nar'));
    E.later(6, () => E.toast('A sala branca<small>o computador está ligado · [H] dica</small>'));
  };
  const tmp = new THREE.Vector3();
  L.update = dt => {
    drawScreen(L.t);
    glow.intensity = 2 + Math.sin(L.t * 3) * .3;
    if (C.pulling) {
      L.pull = Math.min(1, (L.pull || 0) + dt * .45);
      if (L.pull >= 1 && !C.gone) { C.gone = true; E.goTo('avenida'); }
    }
  };
  L.exit = () => { if (jogo) { C.saindo = true; jogo.fechar(false); } L.pull = 0; S.painting = false; };
  E.moedas([[-2.5, null, 3]]);
  L.hint = () => C.won ? { text: 'Deixe a tela te levar.', target: null } : { text: 'Sente no computador e jogue. Cada visitante pede uma resposta: o botão ? explica.', target: screen.position.clone() };
  L.debug = { C, openGame };
}
