// FASE SECRETA · A Ilha dos Passarex, 1491. Só se chega pela máquina do tempo que o Pássaro das Esferas concede
// (se você, depois da luta, em vez de buscar o café, voltar à floresta e pedir). Aqui os Passarex ainda são um
// bando tranquilo que só assobia. O Colombo acabou de chegar e quer acabar com todos. Se você vencer, ele nunca
// aprende a ter medo de gente, e ninguém aprende a ter medo dele: FINAL D · ELE NUNCA FOI MAU.
import { lutar } from './boss.js';
import { relva } from '../relva.js';
import { urbano } from './urbano.js';

export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd;
  E.seed(1491);
  const { lam, basic, box } = E;
  E.scene.background = new THREE.Color(0xf6b48a);
  E.scene.fog = new THREE.FogExp2(0xf2b08a, .012);
  E.camera.far = 220;
  L.floor = 'grass'; L.speed = 2; L.eye = 1.6; L.reach = 2.4;
  E.osd('▶ PLAY', 'ILHA DOS PASSAREX · 1491');
  L.clock = () => '17:49';
  L.semAssombro = true;   // aqui ninguém assusta ninguém
  const C = { falou: false, lutando: false, venceu: false, navioSai: 0, said: {} };
  const R = 17;
  L.walkable = (x, z) => Math.hypot(x, z * 1.15) < R - .6;
  L.spawn = { x: 0, z: 11, yaw: 0, pitch: .02 };

  /* luz de fim de tarde */
  E.add(new THREE.AmbientLight(0xffd8b8, .75));
  const sol = E.add(new THREE.DirectionalLight(0xffc890, 1.3)); sol.position.set(-20, 18, -30);

  /* céu, sol e mar */
  const dome = E.add(new THREE.Mesh(new THREE.SphereGeometry(180, 16, 10), new THREE.MeshBasicMaterial({ map: E.canvasTex(4, 64, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a6aa8'); gr.addColorStop(.45, '#f29a6a'); gr.addColorStop(.55, '#ffd08a'); gr.addColorStop(1, '#ffd08a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }), side: THREE.BackSide, fog: false, depthWrite: false })));
  dome.renderOrder = -2;
  const sun = E.add(new THREE.Mesh(new THREE.CircleGeometry(11, 20), new THREE.MeshBasicMaterial({ color: 0xffe2a0, fog: false, depthWrite: false }))); sun.position.set(-40, 14, -150); sun.lookAt(0, 0, 0); sun.renderOrder = -1;
  const seaT = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#3e7aa8'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 160, ['#356c98', '#5a92bc', '#6aa2c8']); g.fillStyle = 'rgba(255,230,200,.4)'; g.fillRect(4, 10, 6, 1); g.fillRect(20, 24, 5, 1); }, [50, 50]);
  const seaGeo = new THREE.PlaneGeometry(360, 360, 36, 36); seaGeo.rotateX(-Math.PI / 2);
  const sea = E.add(new THREE.Mesh(seaGeo, lam({ map: seaT }))); sea.position.y = -.44;   // v1.12: a onda (±.32) não sobe mais por cima da areia
  const seaBase = Float32Array.from(seaGeo.attributes.position.array);

  /* a ilha: areia, um morrinho verde no meio e coqueiros */
  const areiaT = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#e8cc8a'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 220, ['#dcbc78', '#f2d8a0', '#c8a868']); }, [10, 10]);
  const ilha = E.add(new THREE.Mesh(new THREE.CylinderGeometry(R, R + 3, 1, 28), lam({ map: areiaT }))); ilha.scale.z = 1 / 1.15; ilha.position.y = -.5;
  const morro = E.add(new THREE.Mesh(new THREE.SphereGeometry(6, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: 0x4a8a4a }))); morro.position.set(-10, -.5, 9); morro.scale.set(.72, .42, .72); E.circle(-10, 9, 3.7);   // v1.12: saiu de cima do ponto de chegada (você nascia dentro dele)
  const tronco = lam({ color: 0x8a6a4a });
  const COP = [];
  for (const [x, z, h] of [[-12, 4, 6.5], [-9, -7, 7.5], [11, 5, 6], [13, -3, 7], [6, 12, 5.5], [-6, 13, 6.2], [2, -11.5, 6.8]]) {
    const t = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.18, .3, h, 6), tronco)); t.position.set(x, h / 2, z); t.rotation.z = (rnd() - .5) * .25;
    COP.push([x, h, z, rnd() * 6]);
    E.circle(x, z, .45);
  }

  // v1.12: a ilha ganhou espuma na praia, brilho de sol na água, nuvens, ilhas ao longe, mato no morro, coqueiros com folha curva e gaivotas
  { const B = urbano(E, L, { noite: false }).lote(), M4 = (x, y, z, ry = 0, rx = 0, s = 1) => new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).scale(new THREE.Vector3(s, s, s)).setPosition(x, y, z);
    // folha de coqueiro: uma tira que sobe, dobra e cai, com as pontas picotadas
    const folhaG = () => { const p = [], N = 9, T = 3.5, eixo = u => [0, Math.sin(u * 2.5) * .62 - u * u * 1.5, u * T * (1 - u * .16)]; for (let i = 0; i < N; i++) { const a = eixo(i / N), b = eixo((i + 1) / N), w = .1 + .5 * Math.sin(Math.PI * Math.min(1, (i + .7) / N)); for (const q of [-1, 1]) p.push(a[0], a[1], a[2], b[0], b[1], b[2], q * w, a[1] - .2, a[2] + .52); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); return g; };
    COP.forEach(([x, h, z, f]) => { for (let k = 0; k < 10; k++) B.geo(folhaG(), ['#3a8a42', '#2f7a3a', '#4a9a48'][k % 3], M4(x, h, z, f + k * .628 + (k % 2) * .2, (k % 2 ? -.32 : .05))); for (let k = 0; k < 4; k++) B.geo(new THREE.SphereGeometry(.17, 6, 5), '#6a4a2a', M4(x + Math.cos(k * 1.57 + f) * .24, h - .22, z + Math.sin(k * 1.57 + f) * .24)); });
    // pedras e conchas na beira
    for (let i = 0; i < 9; i++) { const a = i * .71 + .2, r = R - .1 + (i % 3) * .5; B.geo(new THREE.DodecahedronGeometry(.5 + (i % 4) * .22, 0), ['#8a7a6a', '#9a8a78', '#7a6c60'][i % 3], M4(Math.cos(a * 1.9) * r, -.05, Math.sin(a * 1.9) * r / 1.15, i)); } for (let i = 0; i < 40; i++) { const a = i * 2.399, r = 8.5 + (i * 7.7) % 7; B.geo(i % 2 ? new THREE.ConeGeometry(.08, .07, 5) : new THREE.SphereGeometry(.07, 6, 4), ['#fff0e0', '#f0b0a0', '#e8d0b8', '#e07a5a'][i % 4], M4(Math.cos(a) * r, .03, Math.sin(a) * r / 1.15, i)); }
    const mf = lam({ vertexColors: true, side: THREE.DoubleSide }); E.add(B.fim(mf));
    relva(E, L, { n: 620, seed: 7, alt: .42, larg: .035, folhas: 5, brilho: 0x1c2410, cores: ['#5aa052', '#6cb25c', '#4a8e4a', '#84c06a'], pos: (i, Q) => { const a = Q() * 6.283, d = Math.sqrt(Q()) * 4.2, x = -10 + Math.cos(a) * d, z = 9 + Math.sin(a) * d, y = Math.sqrt(Math.max(0, 1 - d * d / 18.66)) * 2.52 - .52; return y < 0 ? null : [x, y, z, 1]; } });
    // o mar: rastro do sol e espuma que vai e volta
    const bri = E.add(new THREE.Mesh(new THREE.PlaneGeometry(34, 150), new THREE.MeshBasicMaterial({ map: E.canvasTex(64, 256, g => { for (let i = 0; i < 520; i++) { const y = rnd() * 256, m = .25 + y / 256 * .75, w = 3 + rnd() * 9 * m; g.fillStyle = `rgba(255,${214 + rnd() * 30 | 0},150,${.25 + rnd() * .55})`; g.fillRect(32 + (rnd() - .5) * 50 * (1.15 - m * .7) - w / 2, y, w, 1); } }), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }))); bri.rotation.set(-Math.PI / 2, 0, Math.atan2(40, 150)); bri.position.set(-24, -.02, -92);
    const espT = E.canvasTex(256, 16, g => { for (let x = 0; x < 256; x += 2) { const h = 5 + Math.sin(x * .15) * 2 + Math.sin(x * .05) * 2 + rnd() * 3; g.fillStyle = 'rgba(255,250,240,.9)'; g.fillRect(x, 8 - h / 2, 2, h * .55); g.fillStyle = 'rgba(255,250,240,.35)'; g.fillRect(x, 8, 2, h * .7); } }, [6, 1]), esp = [0, 1].map(i => { const g = new THREE.RingGeometry(R + .6, R + 2.2, 64, 1), P = g.attributes.position, V = g.attributes.uv; for (let k = 0; k < P.count; k++) V.setXY(k, Math.atan2(P.getY(k), P.getX(k)) / 6.2832 + .5, Math.hypot(P.getX(k), P.getY(k)) > R + 1 ? 1 : 0); const m = E.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: espT, transparent: true, depthWrite: false, side: THREE.DoubleSide }))); m.rotation.x = -Math.PI / 2; m.position.y = -.04 + i * .01; m.rotation.z = i * 2; return m; });
    // nuvens de fim de tarde e ilhas no horizonte
    const nT = E.canvasTex(96, 40, g => { for (const [x, y, r, c] of [[20, 27, 10, '#e89a86'], [36, 20, 14, '#f4b094'], [56, 24, 13, '#f0a890'], [74, 28, 9, '#e89a86'], [36, 17, 11, '#ffd8b0'], [56, 21, 9, '#ffcfa8']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); } g.clearRect(0, 33, 96, 7); }), nuv = Array.from({ length: 12 }, (_, i) => { const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(34 + (i % 4) * 9, 13 + (i % 3) * 3), new THREE.MeshBasicMaterial({ map: nT, transparent: true, alphaTest: .4, fog: false, depthWrite: false }))); m.renderOrder = -1; m.userData = { a: i * .54, h: 26 + (i * 13) % 34 }; return m; });
    for (const [x, z, w, h] of [[95, -110, 34, 14], [-120, -60, 26, 9], [70, 120, 40, 12], [-90, 100, 30, 16]]) { const m = E.add(new THREE.Mesh(new THREE.SphereGeometry(1, 12, 6, 0, 6.3, 0, 1.57), new THREE.MeshBasicMaterial({ color: 0xb8767a, fog: false }))); m.position.set(x, -1, z); m.scale.set(w, h, w * .5); m.rotation.y = x; }
    const gv = Array.from({ length: 6 }, (_, i) => { const g = E.add(new THREE.Group()), m = basic({ color: 0xfff4ea, side: THREE.DoubleSide }), as = [-1, 1].map(q => { const o = new THREE.Group(), w = new THREE.Mesh(new THREE.PlaneGeometry(.75, .24), m); w.position.x = .37; w.rotation.x = -Math.PI / 2; o.add(w); o.scale.x = q; g.add(o); return o; }); return { g, as, f: i * 1.05 }; }); let grita = 6;
    (L._anims || (L._anims = [])).push(() => { const t = L.t; esp.forEach((m, i) => { const k = 1 + Math.sin(t * .7 + i * 3.1) * .035; m.scale.set(k, k / 1.15, 1); m.material.opacity = .55 + .4 * Math.sin(t * .7 + i * 3.1 + 1.2); }); bri.material.opacity = .75 + Math.sin(t * 1.7) * .15; bri.material.map.offset.y = Math.sin(t * .4) * .01;
      for (const n of nuv) { const a = n.userData.a + t * .003; n.position.set(Math.sin(a) * 155, n.userData.h, Math.cos(a) * 155); n.lookAt(0, n.userData.h * .5, 0); } for (const b of gv) { const a = t * .22 + b.f, r = 24 + Math.sin(b.f * 3) * 7; b.g.position.set(Math.cos(a) * r, 12 + Math.sin(a * 2.3 + b.f) * 2.5, Math.sin(a) * r - 6); b.g.rotation.y = -a; const f = Math.sin(t * 7 + b.f * 4) * (Math.sin(t * .6 + b.f) > .2 ? .6 : .12); b.as.forEach(o => { o.rotation.z = o.scale.x * (.12 + f); }); }
      if (t > grita) { grita = t + 9 + Math.random() * 9; const q = Math.random() * 1.4 - .7; for (let k = 0; k < 3; k++) E.tone(1500 - k * 90, .16, .012, 'triangle', null, k * .2, q, 1050); } }); }

  /* o bando: Passarex tranquilos, de dia, brincando na areia */
  const bando = [];
  for (const [x, z, h] of [[-5, 2, 1.7], [-3.4, 4.2, 1.2], [4.6, 1.5, 1.8], [6.4, 3.8, 1.1], [-7.2, -2.5, 1.6], [7.8, -1.8, 1.7], [-1.2, 6.6, .9], [1.6, 6.2, .95]]) {
    const p = E.add(E.sticker(h, { s: .12 })); p.position.set(x, 0, z); p.userData.base = { x, z, h, ph: rnd() * 6 }; bando.push(p); E.circle(x, z, .3);
  }
  const fiuBando = () => { for (let i = 0; i < 3; i++) E.later(i * .35, () => E.whistle(.035, { pitch: 1 + i * .1 })); };
  for (const p of bando) E.interact(E.hitbox(.8, p.userData.base.h, .8, p.position.x, p.userData.base.h / 2, p.position.z), {
    label: () => C.lutando || S.dlg || (C.venceu && !C.fimFeito) ? '' : '[E] Passarex',
    act: () => { if (S.dlg || C.lutando || (C.venceu && !C.fimFeito)) return; E.whistle(.05, { pitch: 1.15 }); E.conversa([['PASSAREX', 'fiu fiu?', '#ff8fb1'], ['VOCÊ', C.venceu ? '(Ele encosta a cabeça no seu ombro. Agora ele não tem medo de nada.)' : '(Ele inclina a cabeça pro lado, curioso. Não tem nada de assustador nisso.)']]); },
  });

  /* a caravela, ancorada perto da praia, e o bote */
  const navio = new THREE.Group(); E.add(navio); navio.position.set(4, 0, -34);
  { const casco = lam({ color: 0x5a3a22 }), vela = lam({ color: 0xf2e6cc, side: THREE.DoubleSide }), cruz = basic({ color: 0xc8302c, side: THREE.DoubleSide });
    const h = new THREE.Mesh(new THREE.BoxGeometry(5, 2.4, 14), casco); h.position.y = .8; navio.add(h);
    const proa = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4, 4), casco); proa.rotation.x = Math.PI / 2; proa.rotation.y = Math.PI / 4; proa.position.set(0, .8, 9); proa.scale.y = .6; navio.add(proa);
    for (const [z, hm, w] of [[-3, 11, 5], [2.5, 13, 6]]) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(.14, .18, hm, 5), casco); m.position.set(0, hm / 2 + 1.5, z); navio.add(m);
      const v = new THREE.Mesh(new THREE.PlaneGeometry(w, w * .8), vela); v.position.set(0, hm * .62 + 1.5, z + .2); navio.add(v);
      const c1 = new THREE.Mesh(new THREE.PlaneGeometry(.5, 2), cruz); c1.position.set(0, hm * .62 + 1.5, z + .25); navio.add(c1);
      const c2 = new THREE.Mesh(new THREE.PlaneGeometry(1.6, .5), cruz); c2.position.set(0, hm * .62 + 1.9, z + .25); navio.add(c2);
    }
  }
  const bote = E.add(new THREE.Mesh(new THREE.BoxGeometry(1.6, .5, 3.4), lam({ color: 0x6a4428 }))); bote.position.set(1.5, .05, -14.5); bote.rotation.y = .3;


  /* o Colombo e o Tonho, na beira da praia, com uma rede */
  const colombo = E.add(E.figura('drawColombo', 1.8, { flip: true })); colombo.position.set(0, 0, -10.5);
  const tonho = E.add(E.figura('drawTonho', 1.72)); tonho.position.set(2.4, 0, -11.6);
  const rede = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), basic({ map: E.canvasTex(32, 24, g => { g.strokeStyle = '#c8b088'; g.lineWidth = 1; for (let i = 0; i < 32; i += 4) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 8, 24); g.stroke(); g.beginPath(); g.moveTo(i + 8, 0); g.lineTo(i, 24); g.stroke(); } }), transparent: true, side: THREE.DoubleSide }))); rede.position.set(1.4, .7, -11); rede.rotation.y = .4;
  E.circle(0, -10.5, .45); E.circle(2.4, -11.6, .45);
  const CO = '#ffb070', TO = '#9fd8ff', PX = '#ff8fb1';

  async function confronto() {
    if (C.falou) return; C.falou = true; C.lutando = true;
    await E.conversa([
      ['COLOMBO', 'Terra à vista! Uma ilha que não está em mapa nenhum.', CO],
      ['COLOMBO', 'E esses pássaros com cara de gente... isso não pode ficar aqui. Tonho, as redes!', CO],
      ['TONHO', 'Chefe... eles só tão assobiando.', TO],
      ['COLOMBO', 'Por isso mesmo. Daqui a quinhentos anos ninguém vai lembrar que eles existiram.', CO],
      ['VOCÊ', '(Então foi aqui. Foi aqui que ele aprendeu a ter medo de gente. E a gente, a ter medo dele.)'],
      ['VOCÊ', 'Ninguém vai encostar neles.'],
      ['COLOMBO', 'E quem é você? Com uma... goiaba?', CO],
    ]);
    E.glitchText('1491', .6);
    E.later(.8, () => lutar(E, { chefe: 'colombo' }).then(venceu));
  }
  async function venceu() {
    C.venceu = true; C.lutando = false;
    colombo.position.set(.6, 0, -12.5);
    E.conquista && E.conquista('colombo');
    await E.conversa([
      ['COLOMBO', 'Retirada! RETIRADA! Essa ilha não existe! Não tá no mapa! Ninguém fala dela!', CO],
      ['TONHO', 'Eu falei, chefe.', TO],
    ]);
    colombo.visible = false; tonho.visible = false; rede.visible = false; bote.visible = false;
    C.navioSai = .001; C.tFinal = L.t + 9;   // rede de segurança: se a conversa do bando for interrompida, o final vem mesmo assim
    E.later(1.2, () => fiuBando());
    E.later(2.5, () => E.conversa([
      ['PASSAREX', 'fiu fiu.', PX],
      ['VOCÊ', '(O bando inteiro assobia junto. É a coisa mais bonita que eu já ouvi.)'],
      ['VOCÊ', '(Um deles chega perto, bem devagar, e deixa uma pena dourada na minha mão.)'],
    ]).then(() => final()));
  }
  function final() {
    if (C.fimFeito) return; C.fimFeito = true;
    let got = []; try { got = JSON.parse(localStorage.getItem('registro1367-finais')) || []; } catch (e) {}
    if (!got.includes('D') && !E.sessaoCap()) got.push('D'); try { localStorage.setItem('registro1367-finais', JSON.stringify(got)); } catch (e) {}
    S.flags.final = 'D';
    // v2.19: a viagem no tempo reescreveu a realidade. Você volta pra Naviraí de 1997, mas é outra Naviraí (fases/realidade.js)
    const Qc = S.flags.centro = S.flags.centro || { found: {} }; Object.assign(Qc, { st: 4, alt: 1, mata: 6 }); E.save();
    E.note(`<small>ARQUIVO PASSAREX · REGISTRO APAGADO</small><h2>FINAL D · ELE NUNCA FOI MAU</h2>
      <p>Você voltou a 1491 e não deixou o Colombo caçar os Passarex. Ninguém teve medo deles, então eles nunca aprenderam a assustar.</p>
      <p>Em 1997, em Naviraí, ainda tem um assobio no escuro: “fiu fiu”. Mas agora ele só quer dar oi.</p>
      <p class="hand">e então, a máquina do tempo te devolveu pra casa. Mas a casa... mudou.</p>`);
    E.trigger(() => !S.noteOpen, () => { E.glitchText('↑', .6); E.later(.5, () => E.goTo('centro')); });
  }

  E.trigger(() => C.venceu && !C.fimFeito && C.tFinal && L.t > C.tFinal && !S.dlg && !S.noteOpen, () => final());
  E.trigger(p => !C.falou && Math.hypot(p.x - colombo.position.x, p.z - colombo.position.z) < 4.2, () => confronto());

  L.ambience = bus => { E.loopNoise('lowpass', 420, 0, .05, bus); E.loopNoise('bandpass', 900, .5, .012, bus); };
  L.enter = () => {
    E.glitchText('1491', .8);
    E.later(1, () => E.toast('Ilha dos Passarex<small>1491 · antes de tudo</small>'));
    E.later(2.2, () => E.say('(A máquina me jogou na areia. Tá cheio deles aqui. E eles... estão brincando.)', 4.5));
    E.later(5, () => fiuBando());
    E.later(9, () => { if (!C.falou) E.say('(Tem um navio na beira da praia. E um homem de chapéu apontando uma luneta pra eles.)', 4.5); });
  };
  L.update = dt => {
    const t = L.t;
    const a = seaGeo.attributes.position;
    for (let i = 0; i < a.count; i++) a.array[i * 3 + 1] = seaBase[i * 3 + 1] + Math.sin(seaBase[i * 3] * .08 + t * .9) * .18 + Math.cos(seaBase[i * 3 + 2] * .07 + t * .7) * .14;
    a.needsUpdate = true;
    for (const p of bando) { const b = p.userData.base; p.position.y = Math.abs(Math.sin(t * 2 + b.ph)) * (C.venceu ? .18 : .06); }
    if (C.navioSai) { C.navioSai += dt; navio.position.z = -34 - C.navioSai * C.navioSai * 1.2; navio.rotation.z = Math.sin(t) * .03; } else navio.rotation.z = Math.sin(t * .8) * .02;
    colombo.userData.anim && colombo.userData.anim(t); tonho.userData.anim && tonho.userData.anim(t);
  };
  L.hint = () => C.falou ? null : { text: 'O Colombo está na beira da praia, com uma rede. Não deixe ele chegar no bando.', target: colombo.position.clone().setY(1.2) };
  L.debug = { C, confronto, venceu, final };
}
