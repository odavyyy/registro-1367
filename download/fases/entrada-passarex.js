// A ENTRADA DO PASSAREX NA PRAÇA (v1.11.0) · ele sai da torre da catedral, dá a volta na praça e desce na sua frente. A luta (boss.js) só começa quando isto termina.
// Som e imagem andam pelo mesmo relógio: a trilha da luta ("chefao") entra baixa quando ele salta e abre inteira na batida em que os pés tocam o chão;
// lutar() pede a mesma música, então ela segue sem recomeçar. Dá para pular segurando o botão, como toda cena.
export async function entradaPassarex(E, L, { C, sino }) {
  const { THREE } = E, V3 = THREE.Vector3, S = E.state, topo = C.cathTop.clone(), chao = new V3(0, 0, 5.6), voce = { x: 0, z: 11.6 };   // entre o coreto e você, na calçada do sul
  if (S.clubex) return;
  await (E.loadSfx ? Promise.race([E.loadSfx(['chefao', 'dragao_asas']), new Promise(r => setTimeout(r, 2500))]) : 0);
  if (E.L !== L) return;
  // as luzes da praça baixam enquanto ele está no ar
  const luzes = []; L.group.traverse(o => { if (o.isLight && o !== C.pxLuz) luzes.push([o, o.intensity]); }); let escuro = 0, querEscuro = 0;
  const anima = f => (L._anims || (L._anims = [])).push(f); let vivo = true;   // a lista é refeita a cada quadro: sempre pela fase
  anima(dt => { escuro += (querEscuro - escuro) * Math.min(1, dt * 1.8); for (const [l, b] of luzes) l.intensity = b * (1 - escuro * .72); return vivo; });
  const px = E.add(E.sticker(7.4, { eyes: true, s: .2, fog: false })); px.visible = false; px.userData.manso = true;
  const disco = E.canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 4, 32, 32, 32); r.addColorStop(0, 'rgba(0,0,0,.95)'); r.addColorStop(.6, 'rgba(0,0,0,.6)'); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const deita = (mat, y) => { const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat)); m.rotation.x = -Math.PI / 2; m.position.y = y; m.visible = false; return m; };
  const sombra = deita(new THREE.MeshBasicMaterial({ map: disco, transparent: true, depthWrite: false, fog: false }), .12);
  const anelT = E.canvasTex(64, 64, g => { const r = g.createRadialGradient(32, 32, 18, 32, 32, 32); r.addColorStop(0, 'rgba(255,230,190,0)'); r.addColorStop(.7, 'rgba(255,230,190,.9)'); r.addColorStop(1, 'rgba(255,230,190,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const aneis = [0, 1].map(() => deita(new THREE.MeshBasicMaterial({ map: anelT, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }), .16));
  const poT = E.canvasTex(32, 32, g => { const r = g.createRadialGradient(16, 16, 1, 16, 16, 16); r.addColorStop(0, 'rgba(210,190,160,.8)'); r.addColorStop(1, 'rgba(210,190,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 32, 32); });
  const penaT = E.canvasTex(16, 32, g => { g.fillStyle = '#6a5a78'; g.beginPath(); g.ellipse(8, 14, 5, 12, .15, 0, 7); g.fill(); g.strokeStyle = '#efe4f0'; g.beginPath(); g.moveTo(9, 2); g.lineTo(7, 31); g.stroke(); });
  const po = Array.from({ length: E.isTouch ? 16 : 28 }, (_, k) => { const m = E.add(new THREE.Sprite(new THREE.SpriteMaterial({ map: poT, transparent: true, depthWrite: false, fog: false }))); m.visible = false; m.userData = { a: k / 28 * 6.283 * (E.isTouch ? 1.75 : 1), v: 4 + (k * 7 % 5), r: k % 3 }; return m; });
  const penas = Array.from({ length: 14 }, (_, k) => { const m = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.22, .44), E.basic({ map: penaT, transparent: true, alphaTest: .4, side: THREE.DoubleSide }))); m.visible = false; m.userData = { ph: k * 1.7, x: Math.cos(k * 2.4) * (1.5 + k % 4), z: Math.sin(k * 2.4) * (1.5 + k % 4) }; return m; });
  const limpa = () => { vivo = false; for (const [l, b] of luzes) l.intensity = b; for (const m of [px, sombra, ...aneis, ...po, ...penas]) m.removeFromParent(); if (L.passaros) L.passaros = L.passaros.filter(q => q !== px); };
  const mov = (dur, f) => new Promise(res => { let t = 0; anima(dt => { t += dt; const k = Math.min(1, t / dur); f(k, t, dt); if (k >= 1) { res(); return false; } }); });
  const suave = k => k * k * (3 - 2 * k);
  const poeSombra = () => { sombra.visible = true; sombra.position.x = px.position.x; sombra.position.z = px.position.z; const h = Math.max(0, px.position.y); sombra.scale.setScalar(3.4 + h * .34); sombra.material.opacity = Math.max(.25, .85 - h * .035); };
  try {
    await E.cena(async c => {
      E.setMusic(null); E.player.pos.set(voce.x, 0, voce.z); E.player.yaw = 0; E.player.pitch = .1; querEscuro = 1;
      // 1 · você, pequeno, e a torre
      c.corta({ x: -1.9, y: .9, z: 16.2 }, { x: -3, y: 7.5, z: -20 }); sino(2, 1.1);
      await c.camera({ x: -1.5, y: 1.1, z: 14.9 }, { x: topo.x, y: topo.y - 1, z: topo.z }, 2.8);
      // 2 · ele, lá em cima, olhando para baixo
      if (C.pxBig) C.pxBig.visible = false; px.visible = true; px.position.set(topo.x, topo.y - 1.6, topo.z + .4);
      c.corta({ x: topo.x + 6.5, y: topo.y - 6, z: topo.z + 12 }, { x: topo.x, y: topo.y + 2, z: topo.z });
      E.whistle(.16, { pitch: .85 }); c.camera({ x: topo.x + 3.4, y: topo.y - 3.2, z: topo.z + 8.4 }, { x: topo.x, y: topo.y + 3.1, z: topo.z }, 2.1);
      await mov(2.1, (k, t) => { px.children.forEach(m => { m.rotation.z = Math.sin(t * 2.2) * .03; }); px.scale.set(1 + .05 * k, 1 - .1 * suave(Math.max(0, k * 2 - 1)), 1); });
      // 3 · o salto: a música começa aqui, ainda longe
      E.setMusic('chefao', .13); E.somGravado && E.somGravado('dragao_asas', .8); E.noiseHit(1.1, .3, 700, null, 'bandpass'); px.scale.set(1, 1, 1);
      const de = px.position.clone(), pv = (k, o) => { const a = -Math.PI / 2 + k * Math.PI * 2 * .98, r = 25 - 9 * Math.sin(k * Math.PI); return o.set(Math.cos(a) * r, 25 - 10 * k + 4 * Math.sin(k * Math.PI), Math.sin(a) * r); }, ini = pv(0, new V3());
      c.corta({ x: -1.3, y: 1.4, z: 14.6 }, { x: de.x, y: de.y + 3, z: de.z }); c.segue(() => px.position, { dist: 24, alt: -14, olhaY: 3, suave: .7 });
      let asa = 0, ventou = 0;
      await mov(4, (k, t, dt) => {
        const q = Math.min(1, t / .9); pv(Math.max(0, (t - .9) / 3.1), px.position); if (q < 1) px.position.lerpVectors(de, ini, suave(q)); px.children.forEach(m => { m.rotation.z = Math.sin(t * 5.4) * .16 - .2 * Math.min(1, q); }); poeSombra();
        asa -= dt; if (asa <= 0) { asa = .58; E.noiseHit(.34, .26, 420, null, 'lowpass'); E.noiseHit(.2, .08, 1500, null, 'bandpass'); }
        if (!ventou && t > 2.4) { ventou = 1; E.whistle(.13, { pan: E.pan(px.position), pitch: .9 }); }
      });
      // 4 · a descida, reta e devagar, bem na sua frente. A sombra chega antes dele
      const alto = new V3(chao.x, 19, chao.z), vinha = px.position.clone(); px.children.forEach(m => { m.rotation.z = 0; });
      c.corta({ x: -2.3, y: .5, z: 16.2 }, { x: 0, y: 13, z: chao.z }); c.camera({ x: -1.8, y: .6, z: 15.2 }, { x: 0, y: 3.4, z: chao.z }, 3.5);
      E.tone(46, 3.6, .09, 'sawtooth', null, 0, 0, 92);
      for (let k = 0; k < 4; k++) E.later(.2 + k * .8, () => { E.noiseHit(.5, .34, 300); });
      await mov(3.5, (k, t) => {
        if (k < .14) px.position.lerpVectors(vinha, alto, suave(k / .14)); else { const u = (k - .14) / .86; px.position.set(chao.x, 19 * (1 - Math.pow(u, 1.7)) * (1 - .1 * Math.sin(u * 14) * (1 - u)), chao.z); }
        px.children.forEach(m => { m.rotation.z = Math.sin(t * 3) * .06 * (1 - k); }); poeSombra();
        penas.forEach(m => { const u = m.userData, h = 15 - ((t * 2.1 + u.ph) % 9) * 1.6; m.visible = k > .2 && h > .1; m.position.set(chao.x + u.x + Math.sin(t * 1.6 + u.ph) * .5, h, chao.z + u.z); m.rotation.set(t + u.ph, t * .7, Math.sin(t * 2 + u.ph)); });
      });
      // 5 · os pés no chão: música inteira, poeira, a praça treme e a luz volta vermelha
      px.position.copy(chao); E.setMusic('chefao', .4); querEscuro = .45; c.treme(1); L.glitchT = .35;
      E.noiseHit(1, .8, 150); E.noiseHit(.5, .4, 900); E.tone(58, .9, .26, 'sine', null, 0, 0, 24); E.gritoOutro ? E.gritoOutro(.4) : E.scream && E.scream(.2);
      E.glitchText('PASSAREX', .9);
      const bate = mov(1.5, (k, t) => {
        px.scale.set(1 + .16 * Math.exp(-t * 7), 1 - .2 * Math.exp(-t * 7), 1);
        aneis.forEach((m, i) => { const u = Math.max(0, Math.min(1, (t - i * .16) / 1)); m.visible = u > 0 && u < 1; m.position.x = chao.x; m.position.z = chao.z; m.scale.setScalar(2 + u * 24); m.material.opacity = (1 - u) * .8; });
        po.forEach(m => { const u = m.userData, d = 1.2 + u.v * .42 * (1 - Math.exp(-t * 2.4)); m.visible = k < 1; m.position.set(chao.x + Math.cos(u.a) * d, .4 + u.r * .4 + t * .8, chao.z + Math.sin(u.a) * d); m.scale.setScalar(1.1 + t * 1.5); m.material.opacity = (1 - k) * .42; });
      });
      c.camera({ x: -1.7, y: .7, z: chao.z + 5.2 }, { x: 0, y: 5.4, z: chao.z }, 1.5); await bate; await c.espera(.5);
      // 6 · por cima do ombro dele: você
      px.children.forEach((m, i) => { if (i === 1) m.visible = false; else m.traverse(q => { if (q.material && q.material.color) { q.material = q.material.clone(); q.material.color.multiplyScalar(.1); } }); });   // de costas: só o vulto
      c.corta({ x: 3.4, y: 6.6, z: chao.z - 4.2 }, { x: 0, y: .9, z: voce.z }); await c.camera({ x: 2.2, y: 5.2, z: chao.z - 2.6 }, { x: 0, y: 1, z: voce.z }, 1.5);
      E.whistle(.17); await c.espera(.35);
    });
  } finally { limpa(); }
  if (E.L === L) E.setMusic('chefao', .4);
}
