// FINAL B, o fim da fita (v1.0). Um vazio preto e uma tira de fita magnética. Atrás de você ela queima; dos lados, quem estava gravado se apaga.
// No fim, o carretel. Daqui não se chega ao Clubex: só aos créditos.
// v1.17.0: na pior rota de todas (E.piorRota, em escolhas.js) você ainda apaga os arquivos ANTES de ele interromper, e a batalha seguinte não termina: S.flags.juizo = { st: 0, culpas } e o caminho vai para juizo.js.
// v1.7.0: na primeira vez a fita não termina: ele interrompe e a sequência segue em conexao.js. Só depois de vencer (S.flags.conexao.st = 2) ela acaba de queimar, e o mundo é APAGADO.
import { modeloPassarex } from '../passarex.js';
import { terminaCampanha } from '../fim.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, { basic } = E, falta = !!((S.flags.centro || {}).abandonou), P = S.flags.portas || {}, CX = S.flags.conexao || { st: 0 }, VOLTA = CX.st >= 2;
  E.scene.background = new THREE.Color(0x020103); E.scene.fog = new THREE.FogExp2(0x020103, .045); E.camera.far = 90;
  L.floor = 'carpet'; L.speed = 1.7; L.eye = 1.6; L.semAssombro = true; L.clock = () => '--:--'; E.osd('<span class="rec">● REC</span>', 'FITA 000%');
  const FIM = -74, eixo = z => Math.sin(z * .11) * 2.6 + Math.sin(z * .043 + 1) * 2, LARG = 1.5;
  eixo.zero = eixo(0); const cx = z => eixo(z) - eixo.zero;
  L.walkable = (x, z) => z < 2 && z > FIM && Math.abs(x - cx(z)) < LARG; L.spawn = VOLTA ? { x: cx(FIM + 17), z: FIM + 17, yaw: 0 } : { x: 0, z: 0, yaw: 0 }; if (VOLTA) L.semRetoma = true;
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
    P.upperflags && ['uperFleguis', 1.8, 'MARCÃO DA CALÇARIA', '#d8c8a0', 'Prossegui. Mesmo sem calçada.'], ['serjao', 1.8, 'SERJÃO', '#ffb070', falta ? 'Eu esperei na árvore. A brasa apagou.' : 'Fiquei olhando a brasa até o fim. Alguém tinha que olhar.']].filter(g => g && !VOLTA);   // depois da batalha não sobrou ninguém gravado
  const ap = G.map(([n, alt, quem, cor, txt], i) => { const z = -9 - i * (54 / G.length), lado = i % 2 ? 1 : -1, g = E.add(E.club(n === 'rosengo' ? E.rosengo() : n, alt)); g.position.set(cx(z) + lado * 2.7, 0, z); g.visible = false; return { g, z, quem, cor, txt, t: -1 }; });
  const px = modeloPassarex(E, 2.7); px.visible = false;
  const R = { queima: VOLTA ? FIM + 21 : 5, pct: 100, fim: false, t: 0, passo: 0 };
  // ele não deixa a fita acabar
  async function interrompe(l) {
    R.fim = true; R.parou = true; L.speed = 0; E.setMusic(null); E.noiseHit(1.2, .3, 700); E.tone(330, 1.6, .12, 'sawtooth', null, 0, 0, 50); L.glitchT = 1.2; E.glitchText('SINAL RETOMADO', .9);
    const p = E.player.pos; await new Promise(r => E.later(1.5, r)); px.position.set(p.x, 0, p.z - 3.2); px.visible = true; E.whistle(.16, { pitch: .7 }); L.glitchT = .6;
    await E.cena(async c => {
      c.corta({ x: p.x + .5, y: 1.6, z: p.z + .4 }, { x: p.x, y: 1.9, z: p.z - 3.2 }); await c.espera(1); c.camera({ x: p.x + .3, y: 1.7, z: p.z - .7 }, { x: p.x, y: 2.2, z: p.z - 3.2 }, 11);
      await E.conversa(l || [['PASSAREX', 'Você realmente achou que acabaria agora?', '#ff6f5e'], ['PASSAREX', 'Você destruiu este mundo... e acredita que pode simplesmente sair impune?', '#ff6f5e', { anim: 'treme' }], ['PASSAREX', 'Se é para sobrar só um, então eu vou ser tudo o que sobrou.', '#ff6f5e', { anim: 'treme' }]]);
      E.scream(.25); L.glitchT = 1; await c.espera(.7);
    });
    if (E.L !== L) return; S.flags.conexao = { st: 0 }; E.goTo('conexao');
  }
  // o mundo desta fita, arquivo por arquivo
  function apagaMundo(recusa) {
    const d = document.createElement('div'); d.id = 'apagado'; d.style.cssText = "position:absolute;inset:0;z-index:6;background:#000;font-family:VT323,monospace;color:#8a8494;font-size:clamp(15px,3.3vmin,28px);line-height:1.25;padding:8% 9%;pointer-events:none;overflow:hidden"; E.$('wrap').appendChild(d); R.tela = d;
    const LI = [['colinas', ''], ['navio_1491', ''], ['avenida', ''], ['centro_de_navirai', ''], ['matagale', ''], ['acerolitos', '67 arquivos'], ['rosengo, mago, macaco', ''], ['serjao', ''], ['passarex', 'já estava vazio'], ['voce', 'em uso']], tr = t => window.I18N ? I18N.T(t) : t; if (recusa) LI.push(...LI.splice(8, 1)), LI[9][1] = '';   // na pior rota, ele fica por último e não aceita
    LI.forEach(([n, o], i) => E.later(i * .52, () => { const l = document.createElement('div'); l.innerHTML = `> ${tr('apagando')} /${n}${o ? ` (${tr(o)})` : ''} <span style="opacity:.35">${'.'.repeat(Math.max(3, 34 - n.length - o.length))}</span> <b style="color:${recusa && i === 9 ? '#7dffb0' : '#ff5a5a'};font-weight:400">${tr(recusa && i === 9 ? 'NÃO' : 'APAGADO')}</b>`; d.appendChild(l); if (recusa && i === 9) E.whistle(.2, { pitch: .6 }); E.tone(150 - i * 8, .07, .06, 'square'); E.noiseHit(.05, .06, 1800); }));
    if (recusa) return LI.length * .52 + 1.6;
    E.later(LI.length * .52 + .7, () => { d.innerHTML = `<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center"><div style="font-size:3.2em;letter-spacing:.16em;color:#ff5a5a">${tr('MUNDO APAGADO')}</div><div>${tr('Naviraí não existe mais. Ninguém dela existe mais.')}</div><div style="opacity:.6">${tr('Esta ação não pode ser desfeita.')}</div></div>`; E.tone(48, 3.5, .18, 'sine'); E.noiseHit(1.6, .1, 200); });
    return LI.length * .52 + .7;
  }
  L.exit = () => { R.tela && R.tela.remove(); };
  // a pior rota: a fita queima inteira e os arquivos somem um por um. Só um não se deixa apagar
  function piorFim() {
    R.fim = true; L.speed = 0; E.setMusic(null); E.noiseHit(2, .3, 900); E.tone(200, 2.2, .12, 'sawtooth', null, 0, 0, 30); L.glitchT = 2;
    E.later(2.2, () => { const d = apagaMundo(true); E.later(d, () => { R.tela && R.tela.remove(); R.tela = null; S.flags.juizo = { st: 0, culpas: E.culpas() }; interrompe([['PASSAREX', 'Você apagou a fita. Apagou os arquivos. Um por um.', '#ff6f5e'], ['PASSAREX', 'Esqueceu de um.', '#ff6f5e', { anim: 'treme' }], ['PASSAREX', 'Se é para sobrar só um, então eu vou ser tudo o que sobrou.', '#ff6f5e', { anim: 'treme' }]]); }); });
  }
  async function fim() {
    if (!VOLTA) return E.piorRota && E.piorRota() ? piorFim() : interrompe();
    R.fim = true; L.speed = 0; E.perigo && E.perigo(null); E.noiseHit(2.4, .3, 900); E.tone(200, 2.6, .12, 'sawtooth', null, 0, 0, 30); L.glitchT = 3;
    E.later(2.6, () => { tiras.forEach(m => { m.visible = false; }); car.visible = false; });
    let T = 4; E.later(T, () => { apagaMundo(); }); T += 10 * .52 + .7 + 1.6;
    E.later(T, () => E.voice('n_fita_fim', 'Fita destruída. Não existem cópias. Se alguém perguntar, este registro nunca aconteceu.', 'nar'));
    E.later(T + 7.4, () => { R.tela && R.tela.remove(); terminaCampanha(E, 'B', { texto: falta ? 'Você deixou o Serjão para trás. Agora não existe nem a árvore.' : 'Não sobrou Naviraí, nem ninguém para lembrar dela.' }); });
  }
  let ruido = null; L.ambience = bus => { ruido = E.loopNoise('bandpass', 1500, .7, .03, bus); E.loopNoise('lowpass', 120, 0, .12, bus); };
  L.enter = () => { if (VOLTA) { E.later(1, () => E.say('(Eu venci. Não tem ninguém para contar.)', 3.5)); E.later(5.5, () => E.say('(Ainda falta um pedaço de fita. É só o que falta em tudo.)', 4)); return; } E.later(1, () => E.say('(Estou andando em cima da própria fita.)', 3.5)); E.later(5, () => E.say('(Não dá pra voltar. Atrás de mim já queimou.)', 3.5)); };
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
    if (R.parou) for (const m of tiras) m.visible = true; if (px.visible) px.userData.treme(.06);
    if (ruido) ruido.gain.value = .03 + (1 - R.pct / 100) * .06;
    if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .8 : .08 + (1 - R.pct / 100) * .2; L.red = (1 - R.pct / 100) * .25;
  };
  L.debug = { R, ap, cx, FIM, fim };
}
