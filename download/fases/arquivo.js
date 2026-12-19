// FINAL C, Registro 1368 (v1.0). Nem liberdade, nem destruição: uma fita nova. O corredor do arquivo guarda todas as gravações, e falta uma.
// Você pega a fita em branco, põe na câmera, senta e fala. Do outro lado da lente, ele aperta REC.
import { modeloPassarex } from '../passarex.js';
import { terminaCampanha } from '../fim.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, { lam, basic, box } = E; E.seed(1368);
  E.scene.background = new THREE.Color(0x050608); E.scene.fog = new THREE.FogExp2(0x050608, .045); E.camera.far = 60;
  L.floor = 'wood'; L.speed = 1.5; L.eye = 1.6; L.reach = 2.5; L.semAssombro = true; L.clock = () => '13:68'; E.osd('■ STOP', 'ARQUIVO · REGISTRO 1368');
  const Z1 = -34, W = 1.9, H = 3.2, SA = 4.2;   // corredor (0 → Z1) e, no fim, a sala da gravação
  L.walkable = (x, z) => z > Z1 ? Math.abs(x) < W - .85 && z < 1.4 : Math.abs(x) < SA - .3 && z > Z1 - 8 + .3; L.spawn = { x: 0, z: .6, yaw: 0 };
  const piso = E.canvasTex(32, 32, g => { g.fillStyle = '#26211f'; g.fillRect(0, 0, 32, 32); for (let y = 0; y < 32; y += 8) { g.fillStyle = y % 16 ? '#2e2825' : '#221d1b'; g.fillRect(0, y, 32, 7); } }, [5, 24]);
  const ch = E.add(new THREE.Mesh(new THREE.PlaneGeometry(SA * 2, 46), lam({ map: piso }))); ch.rotation.x = -Math.PI / 2; ch.position.z = -20; const te = E.add(new THREE.Mesh(new THREE.PlaneGeometry(SA * 2, 46), lam({ color: 0x141214 }))); te.rotation.x = Math.PI / 2; te.position.set(0, H, -20);
  const par = lam({ color: 0x1d1a1e }); for (const s of [-1, 1]) { box(.2, H, 36, par, s * (W + .1), H / 2, Z1 / 2 + 1); box(.2, H, 8, par, s * SA, H / 2, Z1 - 4); box(SA - W, H, .2, par, s * (W + (SA - W) / 2), H / 2, Z1); } box(W * 2 + .4, H, .2, par, 0, H / 2, 1.6); box(SA * 2, H, .2, par, 0, H / 2, Z1 - 8);
  // estantes cheias de fitas, e TVs no meio delas. Cada TV acende quando você passa, com um pedaço do que você viveu
  const lomb = E.canvasTex(64, 64, g => { g.fillStyle = '#15110f'; g.fillRect(0, 0, 64, 64); for (let y = 2; y < 64; y += 15) for (let x = 1; x < 63; x += 4) { g.fillStyle = ['#2a2a2a', '#3a2420', '#24303a', '#2c3a2a'][(x * 3 + y) % 4]; g.fillRect(x, y, 3, 12); g.fillStyle = '#c8bfa8'; g.fillRect(x, y + 4, 3, 3); } }, [5, 1]);
  const lm = lam({ map: lomb }); for (const s of [-1, 1]) box(.6, 2.5, 33, lm, s * (W - .35), 1.25, Z1 / 2 + .4, { occ: false });
  const D = S.flags.portas || {}, Q = S.flags.centro || {}, aul = S.flags.aulas || {};
  const CENAS = [['passarex', 'COLINAS'], ['passarex', 'SALAS AMARELAS'], D.upperflags && ['uperFleguis', 'CALÇADA'], D.bicho && ['bicho', 'NÃO SEI'], ['douradex', '1491'], ['serjao', 'BRASA'], ['rosengo', Q.boneRos === 'ficou' ? 'SEM BONÉ' : 'COM BONÉ'], ['macaco', 'GOIABA'], ['mago', 'ESFERAS'], (aul.vitor || aul.edy) && ['acerolito', 'AULA'], ['acerolito', 'MATAGALÉ'], ['homemDistinto', 'ELE SABE']].filter(Boolean);
  const tvs = CENAS.map(([n, cap], i) => {
    const s = i % 2 ? 1 : -1, z = -3 - i * (29 / CENAS.length), c = document.createElement('canvas'); c.width = 64; c.height = 48; const g = c.getContext('2d'), t = E.texFrom(c); g.fillStyle = '#0a0a0c'; g.fillRect(0, 0, 64, 48); t.needsUpdate = true;
    box(.7, .85, 1.05, lam({ color: 0x38342e }), s * (W - .4), 1.45, z, { occ: false }); const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.86, .66), basic({ map: t, fog: false }))); m.position.set(s * (W - .76), 1.48, z); m.rotation.y = -s * Math.PI / 2;
    return { z, g, t, s, cap, img: E.clubImg(n), on: 0, prox: 0 };
  });
  const pinta = (v, q) => { const g = v.g; g.fillStyle = q ? '#1a2234' : '#2a2436'; g.fillRect(0, 0, 64, 48); for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .16})`; g.fillRect((Math.random() * 64) | 0, (Math.random() * 48) | 0, 2, 1); } const im = v.img; if (im.img && (im.img.complete !== false)) { const h = 33, w = h * im.aspect; try { g.drawImage(im.img, 32 - w / 2 + Math.sin(L.t * 2 + v.z) * 1.5, 4, w, h); } catch (e) {} } g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 38, 64, 10); g.fillStyle = '#e8e0c8'; g.font = '8px monospace'; g.textAlign = 'center'; g.fillText(v.cap, 32, 46); v.t.needsUpdate = true; };
  const luzes = [0, 1].map(() => E.add(new THREE.PointLight(0xa8b8ff, 0, 7, 1.5)));
  E.add(new THREE.AmbientLight(0x8088a8, 2.6));

  // a sala: a fita em branco numa mesa, a câmera no tripé, a cadeira debaixo da luz
  const CZ = Z1 - 4.6, foco = E.add(new THREE.SpotLight(0xfff0d0, 160, 12, .75, .7, 1.2)); foco.position.set(0, 3.1, CZ - 1.6); foco.target.position.set(0, .4, CZ - 1.6); E.add(foco.target); { const l = E.add(new THREE.PointLight(0xffe0b0, 14, 9, 1.3)); l.position.set(-1.6, 2.6, Z1 - 2.4); }
  const mesa = lam({ color: 0x5a4030 }); box(1.1, .06, .6, mesa, -2.6, .8, Z1 - 2, { occ: false }); box(.9, .8, .5, mesa, -2.6, .4, Z1 - 2, { occ: false }); E.solid(-3.2, -2, Z1 - 2.4, Z1 - 1.6);
  const rot = E.canvasTex(64, 32, g => { g.fillStyle = '#efe7cf'; g.fillRect(0, 0, 64, 32); g.fillStyle = '#b3261e'; g.font = 'bold 16px monospace'; g.textAlign = 'center'; g.fillText('1368', 32, 22); }), pt = lam({ color: 0x151515 });
  const fita = E.add(new THREE.Mesh(new THREE.BoxGeometry(.34, .05, .2), [pt, pt, basic({ map: rot }), pt, pt, pt])); fita.position.set(-2.6, .86, Z1 - 2); fita.rotation.y = .3;
  const cam = E.add(new THREE.Group()); cam.position.set(0, 0, CZ + 1); { const k = lam({ color: 0x23232a }); for (let i = 0; i < 3; i++) { const a = i * 2.094 + Math.PI / 2, p = new THREE.Mesh(new THREE.CylinderGeometry(.02, .02, 1.35, 5), k); p.position.set(Math.cos(a) * .22, .64, Math.sin(a) * .22); p.rotation.set(-Math.sin(a) * .33, 0, Math.cos(a) * .33); cam.add(p); } const c = new THREE.Mesh(new THREE.BoxGeometry(.24, .26, .5), k); c.position.y = 1.36; cam.add(c); const l = new THREE.Mesh(new THREE.CylinderGeometry(.09, .1, .16, 12), lam({ color: 0x101018 })); l.rotation.x = Math.PI / 2; l.position.set(0, 1.36, -.32); cam.add(l); }
  const rec = E.add(new THREE.Mesh(new THREE.SphereGeometry(.03, 8, 6), basic({ color: 0x3a0a0a, fog: false }))); rec.position.set(.09, 1.52, CZ + .78); E.circle(0, CZ + 1, .4);
  const cad = lam({ color: 0x6a4a34 }); box(.5, .06, .5, cad, 0, .48, CZ - 1.6, { occ: false }); box(.5, .62, .06, cad, 0, .82, CZ - 1.88, { occ: false }); for (const [a, b] of [[-.2, -.2], [.2, -.2], [-.2, .2], [.2, .2]]) box(.05, .46, .05, cad, a, .24, CZ - 1.6 + b, { occ: false });
  const R = { fita: false, posta: false, gravando: false, voz: null }, px = modeloPassarex(E, 2.5, { luz: false }); px.visible = false;
  E.interact(E.hitbox(.7, .5, .6, -2.6, .95, Z1 - 2), { label: () => R.fita ? '' : '[E] Pegar a fita em branco', act: () => { if (R.fita) return; R.fita = true; fita.visible = false; E.sfx.click(); E.say('(A etiqueta já está escrita: 1368. A letra é minha.)', 4); } });
  E.interact(E.hitbox(.7, 1.7, .7, 0, .9, CZ + 1), { label: () => R.posta || S.dlg ? '' : R.fita ? '[E] Colocar a fita na câmera' : 'Uma câmera sem fita', act: () => { if (!R.fita || R.posta) return; R.posta = true; E.sfx.drawer(); E.osd('❚❚ PAUSE', 'REGISTRO 1368 · 00:00'); E.say('(Falta alguém na frente dela.)', 3.5); } });
  E.interact(E.hitbox(.8, 1.2, .8, 0, .6, CZ - 1.6), { label: () => R.gravando || S.dlg ? '' : R.posta ? '[E] Sentar' : 'Uma cadeira vazia', act: () => { if (R.posta && !R.gravando) grava(); } });
  async function grava() {
    R.gravando = true; L.speed = 0; E.player.pos.set(0, 0, CZ - 1.5); E.player.yaw = Math.PI; E.player.pitch = -.02; L.eye = 1.15; E.sfx.creak(); E.musicaCala && E.musicaCala('rec', true);
    await E.espera(1.6); px.position.set(0, 0, CZ + 1.9); px.visible = true; E.whistle(.07, { pitch: .9 }); L.glitchT = .5; await E.espera(2.2);
    rec.material.color.setHex(0xff2a20); E.sfx.click(); E.osd('<span class="rec">● REC</span>', 'REGISTRO 1368 · 00:01'); await E.espera(.8);
    const i = await E.choice('A luz vermelha acendeu. O que você diz?', ['O meu nome', 'Não assistam a esta fita', 'Nada. Só assobio'], 2, 30); R.voz = i; S.flags.fim1368 = i;
    if (i === 2) { E.whistle(.1); await E.espera(1.6); E.whistle(.1, { pitch: .85 }); await E.espera(1.4); } else await E.espera(1);
    const T = [['n_1368_nome', 'Registro mil trezentos e sessenta e oito. A pessoa disse o próprio nome. O som falhou bem nessa hora.'], ['n_1368_aviso', 'Registro mil trezentos e sessenta e oito. A pessoa pediu que ninguém assistisse. Você está assistindo.'], ['n_1368_fiu', 'Registro mil trezentos e sessenta e oito. A pessoa só assobiou. Alguém, atrás da câmera, respondeu.']][i];
    await E.espera(E.voice(T[0], T[1], 'nar') + 1.2); px.visible = false; L.glitchT = 1.2; E.noiseHit(1.2, .22, 2500, null, 'highpass'); await E.espera(1.4);
    terminaCampanha(E, 'C', { texto: ['O nome não ficou gravado. A voz, sim.', 'O aviso ficou gravado. Ninguém nunca obedece a um aviso desses.', 'Dois assobios na fita. Um deles não é seu.'][i] });
  }
  E.espera = E.espera || (s => new Promise(r => E.later(s, r)));
  L.ambience = bus => { E.loopNoise('lowpass', 180, 0, .05, bus); E.loopNoise('bandpass', 5200, 6, .004, bus); };
  L.enter = () => { E.later(1, () => E.say('(Um arquivo. Todas as fitas, da primeira até a 1367.)', 4)); E.later(5.5, () => E.say('(Na ponta da prateleira tem um espaço vazio.)', 3.5)); };
  L.objetivo = () => R.gravando ? 'Fale com a câmera.' : R.posta ? 'Sente na cadeira.' : R.fita ? 'Coloque a fita na câmera.' : 'Siga o corredor até a sala acesa.';
  L.hint = () => ({ text: L.objetivo(), target: R.posta ? new THREE.Vector3(0, .8, CZ - 1.6) : R.fita ? new THREE.Vector3(0, 1.3, CZ + 1) : E.player.pos.z > Z1 + 1 ? new THREE.Vector3(0, 1.3, Z1 - 1) : fita.position.clone() });
  L.update = dt => {
    const p = E.player.pos; let k = 0;
    for (const v of tvs) { const d = Math.abs(p.z - v.z); if (!v.on && d < 3.2) { v.on = 1; E.noiseHit(.18, .1, 3200, null, 'highpass'); E.tone(880, .05, .03, 'square'); } if (v.on) { v.prox -= dt; if (v.prox <= 0 && d < 14) { v.prox = .16; pinta(v, R.gravando); } if (d < 5 && k < 2) { const l = luzes[k++]; l.position.set(v.s * .6, 1.6, v.z); l.intensity = 5 + Math.random() * 2; } } }
    for (; k < 2; k++) luzes[k].intensity = 0;
    if (px.visible) px.userData.treme(.015); if (R.gravando && rec.material.color.r > .5) rec.visible = Math.floor(L.t * 1.5) % 2 === 0;
    if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .6 : 0;
  };
  L.debug = { R, grava, tvs, CZ, Z1 };
}
