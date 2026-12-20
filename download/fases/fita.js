// FINAL B, o fim da fita (v1.0). Um vazio preto e uma tira de fita magnética. Atrás de você ela queima; dos lados, quem estava gravado se apaga.
// No fim, o carretel. Daqui não se chega ao Clubex: só aos créditos.
import { modeloPassarex } from '../passarex.js';
import { terminaCampanha } from '../fim.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, { basic } = E, falta = !!((S.flags.centro || {}).abandonou), P = S.flags.portas || {};
  E.scene.background = new THREE.Color(0x020103); E.scene.fog = new THREE.FogExp2(0x020103, .045); E.camera.far = 90;
  L.floor = 'carpet'; L.speed = 1.7; L.eye = 1.6; L.semAssombro = true; L.clock = () => '--:--'; E.osd('<span class="rec">● REC</span>', 'FITA 000%');
  const FIM = -74, eixo = z => Math.sin(z * .11) * 2.6 + Math.sin(z * .043 + 1) * 2, LARG = 1.5;
  eixo.zero = eixo(0); const cx = z => eixo(z) - eixo.zero;
  L.walkable = (x, z) => z < 2 && z > FIM && Math.abs(x - cx(z)) < LARG; L.spawn = { x: 0, z: 0, yaw: 0 };
  // a tira: marrom, brilhante, com as linhas da gravação correndo
  const tex = E.canvasTex(32, 64, g => { g.fillStyle = '#2a1812'; g.fillRect(0, 0, 32, 64); g.fillStyle = '#4a2c20'; g.fillRect(2, 0, 28, 64); for (let y = 0; y < 64; y += 4) { g.fillStyle = `rgba(230,170,130,${.08 + ((y * 7) % 13) / 60})`; g.fillRect(3, y, 26, 2); } g.fillStyle = '#b08a70'; g.fillRect(4, 0, 1, 64); g.fillRect(27, 0, 1, 64); }, [1, 1]);
  const N = 150, tiras = []; const tm = basic({ map: tex, side: THREE.DoubleSide });
  for (let k = 0; k < N; k++) { const z0 = 2 - k * .52, z1 = z0 - .53, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([cx(z0) - LARG - .3, 0, z0, cx(z0) + LARG + .3, 0, z0, cx(z1) - LARG - .3, 0, z1, cx(z1) + LARG + .3, 0, z1], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, k * .2, 1, k * .2, 0, (k + 1) * .2, 1, (k + 1) * .2], 2)); g.setIndex([0, 1, 2, 1, 3, 2]); const m = E.add(new THREE.Mesh(g, tm)); m.userData.z = z0; tiras.push(m); }
  // o carretel, no fim
  const car = E.add(new THREE.Group()); car.position.set(cx(FIM), 3.2, FIM - 3.4); { const a = basic({ color: 0xd8d0c4, fog: false }), b = basic({ color: 0x1a100c, fog: false }); const t = new THREE.Mesh(new THREE.TorusGeometry(3, .28, 8, 36), a); car.add(t); const d = new THREE.Mesh(new THREE.CircleGeometry(2.8, 30), b); d.position.z = -.05; car.add(d); const c = new THREE.Mesh(new THREE.TorusGeometry(.7, .2, 6, 18), a); car.add(c); for (let k = 0; k < 3; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(.3, 2, .12), a); r.rotation.z = k * Math.PI * 2 / 3; r.position.set(-Math.sin(r.rotation.z) * 1.7, Math.cos(r.rotation.z) * 1.7, 0); car.add(r); } }
  const brasaT = E.canvasTex(16, 16, g => { const r = g.createRadialGradient(8, 8, 0, 8, 8, 8); r.addColorStop(0, '#fff2b0'); r.addColorStop(.4, '#ff8a2a'); r.addColorStop(1, 'rgba(160,20,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 16, 16); });
  const brasas = []; for (let k = 0; k < 26; k++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brasaT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); s.userData = { x: (Math.random() - .5) * 3.6, v: .6 + Math.random() * 1.4, t: Math.random() }; E.add(s); brasas.push(s); }
  const fogo = E.add(new THREE.PointLight(0xff6a2a, 18, 16, 1.4)); E.add(new THREE.AmbientLight(0x6a6070, 1.4));
  // quem estava gravado: aparece quando você chega, diz uma coisa só e se apaga
  const G = [['acerolito', 1.05, 'ACEROLITO', '#ffd23a', 'Que isso? Não, sério. O que era isso?'], ['rosengo', 1.75, 'EL ROSENGO', '#ff8fb1', 'El Rosengo. El... como era mesmo?'],
    P.bicho && ['bicho', 1.8, 'BICHO QUE SABE', '#9fe3aa', 'Não sei. Pela última vez: eu não sei.'], ['mago', 1.85, 'MAGO', '#c8a0ff', 'As esferas ficaram todas pretas, viajante.'],
    P.upperflags && ['uperFleguis', 1.8, 'MARCÃO DA CALÇARIA', '#d8c8a0', 'Prossegui. Mesmo sem calçada.'], ['serjao', 1.8, 'SERJÃO', '#ffb070', falta ? 'Eu esperei na árvore. A brasa apagou.' : 'Fiquei olhando a brasa até o fim. Alguém tinha que olhar.']].filter(Boolean);
  const ap = G.map(([n, alt, quem, cor, txt], i) => { const z = -9 - i * (54 / G.length), lado = i % 2 ? 1 : -1, g = E.add(E.club(n === 'rosengo' ? E.rosengo() : n, alt)); g.position.set(cx(z) + lado * 2.7, 0, z); g.visible = false; return { g, z, quem, cor, txt, t: -1 }; });
  const px = modeloPassarex(E, 2.7); px.visible = false;
  const R = { queima: 5, pct: 100, fim: false, t: 0, passo: 0 };
  async function fim() {
    R.fim = true; L.speed = 0; E.perigo && E.perigo(null); E.noiseHit(2.4, .3, 900); E.tone(200, 2.6, .12, 'sawtooth', null, 0, 0, 30); L.glitchT = 3;
    E.later(1.6, () => { const p = E.player.pos, y = E.player.yaw; px.position.set(p.x - Math.sin(y) * 2.2, 0, p.z - Math.cos(y) * 2.2); px.visible = true; E.whistle(.16, { pitch: .75 }); });
    E.later(3.4, () => { E.scare(1.3, .7); px.visible = false; tiras.forEach(m => { m.visible = false; }); car.visible = false; });
    E.later(5.4, () => E.voice('n_fita_fim', 'Fita destruída. Não existem cópias. Se alguém perguntar, este registro nunca aconteceu.', 'nar'));
    E.later(12.5, () => terminaCampanha(E, 'B', { texto: falta ? 'Você deixou o Serjão para trás. A fita não deixou ninguém para a frente.' : 'Ninguém atravessou os Portões do Clubex.' }));
  }
  let ruido = null; L.ambience = bus => { ruido = E.loopNoise('bandpass', 1500, .7, .03, bus); E.loopNoise('lowpass', 120, 0, .12, bus); };
  L.enter = () => { E.later(1, () => E.say('(Estou andando em cima da própria fita.)', 3.5)); E.later(5, () => E.say('(Não dá pra voltar. Atrás de mim já queimou.)', 3.5)); };
  L.hint = () => ({ text: 'Siga a fita até o carretel.', target: car.position.clone() }); L.objetivo = () => 'Siga até o fim da fita.';
  L.update = dt => {
    const p = E.player.pos; R.t += dt; tex.offset.y += dt * .5; car.rotation.z -= dt * (R.fim ? 6 : .8);
    if (!R.fim) {   // a brasa vem no seu passo: nunca te alcança, mas nunca deixa voltar
      const alvo = p.z + 3.4; if (alvo < R.queima) R.queima = alvo; R.queima = Math.max(p.z + .9, R.queima - dt * .35);
      R.pct = Math.max(0, Math.min(100, (p.z - FIM) / -FIM * 100)); E.osd('<span class="rec">● REC</span>', `FITA ${String(Math.round(R.pct)).padStart(3, '0')}%`);
      const w = L.walkable; if (!R.w) { R.w = w; L.walkable = (x, z) => z < R.queima - .3 && R.w(x, z); }
      if (p.z < FIM + 2) fim();
    }
    for (const m of tiras) m.visible = !R.apagou && m.userData.z < R.queima && !(R.fim && R.t % .2 < .1 && Math.random() < .5);
    const qx = cx(R.queima); fogo.position.set(qx, .6, R.queima); fogo.intensity = R.fim ? 0 : 14 + Math.random() * 8;
    for (const s of brasas) { const u = s.userData; u.t += dt * u.v; if (u.t > 1) { u.t = 0; u.x = (Math.random() - .5) * 3.6; } s.visible = !R.fim; s.position.set(qx + u.x, u.t * 1.8, R.queima + (Math.random() - .5) * .2); s.scale.setScalar(.32 * (1 - u.t) + .05); s.material.opacity = 1 - u.t; }
    for (const a of ap) {
      if (a.t < 0) { if (p.z < a.z + 6.5) { a.t = 0; E.noiseHit(.4, .14, 2600, null, 'highpass'); E.say(a.quem + ': ' + a.txt, 4.2, 'npc'); } continue; }
      a.t += dt; a.g.visible = a.t < 5 && Math.random() < (a.t < .5 ? a.t * 2 : a.t > 3 ? (5 - a.t) / 2.4 : 1); if (a.t > 3) a.g.position.y += dt * .5;
    }
    if (px.visible) px.userData.treme(.06);
    if (ruido) ruido.gain.value = .03 + (1 - R.pct / 100) * .06;
    if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .8 : .08 + (1 - R.pct / 100) * .2; L.red = (1 - R.pct / 100) * .25;
  };
  L.debug = { R, ap, cx, FIM, fim };
}
