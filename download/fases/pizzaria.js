// Pizzaria do Manuel da Padeira (v1.0, opcional): de dia é padaria, de noite é pizzaria. O Manuel conta da avó, da pá e do pássaro na chaminé.
// Depois da aula de História, o Prof. Victor Hugo vem buscar a pizza dele. No pedido está escrito Everton.
import { VH, retratos } from './escola-dados.js';
export function build(E, L) {
  const { THREE } = E, S = E.state, { lam, basic, box } = E; E.seed(67);
  const P = S.flags.pizzaria = S.flags.pizzaria || {}, A = S.flags.aulas || {}, MN = 'MANUEL DA PADEIRA', MC = '#f0c890';
  E.scene.background = new THREE.Color(0x140c08); E.scene.fog = new THREE.FogExp2(0x140c08, .03); E.camera.far = 40;
  L.floor = 'tile'; L.speed = 2; L.eye = 1.6; L.reach = 2.6; L.semAssombro = true; L.clock = () => '23:59'; E.osd('▶ PLAY', 'PIZZARIA DO MANUEL DA PADEIRA'); retratos(E);
  const W = 4.6, D = 5, H = 3; L.rect = { x0: -W, x1: W, z0: -D, z1: D }; L.spawn = { x: 0, z: 4.1, yaw: 0 };
  const piso = E.canvasTex(32, 32, g => { for (let x = 0; x < 2; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#c84a3a' : '#f0e6d0'; g.fillRect(x * 16, y * 16, 16, 16); } E.speckle(g, 32, 32, 50, ['rgba(0,0,0,.1)']); }, [8, 9]);
  const az = E.canvasTex(32, 32, g => {   // azulejo português
    g.fillStyle = '#f2eee2'; g.fillRect(0, 0, 32, 32); g.strokeStyle = '#3a6aa8'; g.lineWidth = 2; g.strokeRect(1, 1, 30, 30); g.beginPath(); g.arc(16, 16, 8, 0, 7); g.stroke(); g.fillStyle = '#3a6aa8';
    for (const [x, y] of [[4, 4], [28, 4], [4, 28], [28, 28], [16, 16]]) { g.beginPath(); g.arc(x, y, 3, 0, 7); g.fill(); }
  }, [10, 3]);
  const par = lam({ map: az }), re = lam({ color: 0xe8d8b8 }), mad = lam({ color: 0x7a4a2a });
  const c = E.add(new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), lam({ map: piso }))); c.rotation.x = -Math.PI / 2;
  const t = E.add(new THREE.Mesh(new THREE.PlaneGeometry(W * 2, D * 2), re)); t.rotation.x = Math.PI / 2; t.position.y = H;
  box(W * 2, 1.2, .2, par, 0, .6, -D - .1); box(W * 2, H - 1.2, .2, re, 0, 1.2 + (H - 1.2) / 2, -D - .1); box(W * 2, H, .2, re, 0, H / 2, D + .1);
  for (const s of [-1, 1]) { box(.2, 1.2, D * 2, par, s * (W + .1), .6, 0); box(.2, H - 1.2, D * 2, re, s * (W + .1), 1.2 + (H - 1.2) / 2, 0); }
  // balcão, forno a lenha e a chaminé
  box(6.4, 1.05, .7, mad, -1.4, .525, -2.2, { solid: true }); box(6.6, .07, .85, lam({ color: 0xd8d0c0 }), -1.4, 1.08, -2.2, { occ: false });
  const tij = E.canvasTex(32, 32, g => { g.fillStyle = '#8a3f2c'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#c9a892'; for (let y = 0; y < 32; y += 8) { g.fillRect(0, y, 32, 1); for (let x = (y / 8) % 2 * 8; x < 32; x += 16) g.fillRect(x, y, 1, 8); } }, [3, 2]);
  box(2.6, 2, 1.3, lam({ map: tij }), -2.6, 1, -4.3, { solid: true }); box(1, 1.2, .9, lam({ map: tij }), -2.6, 2.5, -4.5);
  const fogo = E.add(new THREE.Mesh(new THREE.CircleGeometry(.45, 14, 0, Math.PI), basic({ color: 0xff8a2a, fog: false }))); fogo.position.set(-2.6, .95, -3.64);
  const fl = E.add(new THREE.PointLight(0xff8a3a, 12, 8, 1.4)); fl.position.set(-2.6, 1.3, -3.2);
  for (const [x, z] of [[-1, 1.4], [1.6, -.2], [2.6, 2.6]]) { const l = E.add(new THREE.PointLight(0xffd8a0, 7, 6, 1.4)); l.position.set(x, 2.5, z); box(.3, .2, .3, basic({ color: 0xffe8b8 }), x, 2.75, z, { occ: false }); }
  E.add(new THREE.HemisphereLight(0xffe0c0, 0x4a2a20, .9));
  E.cartazApoio(['FIADO NÃO.', 'MAS SE VOCÊ', 'QUISER PAGAR', 'UMA FATIA PRO', 'PROGRAMADOR'], -W + .03, .4, Math.PI / 2);
  // mesas com toalha xadrez
  const toalha = E.canvasTex(16, 16, g => { g.fillStyle = '#f4efe4'; g.fillRect(0, 0, 16, 16); g.fillStyle = '#c23a30'; g.fillRect(0, 0, 8, 8); g.fillRect(8, 8, 8, 8); }, [4, 4]);
  for (const [x, z] of [[-2.8, 1.5], [2.8, 1.1], [-2.6, 3.7]]) {
    const m = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.62, .62, .05, 12), lam({ map: toalha }))); m.position.set(x, .76, z); box(.1, .74, .1, mad, x, .37, z, { occ: false }); E.circle(x, z, .62);
    for (const s of [-1, 1]) { box(.4, .05, .4, mad, x + s * .95, .45, z, { occ: false }); box(.05, .5, .4, mad, x + s * 1.14, .7, z, { occ: false }); }
  }
  for (let k = 0; k < 5; k++) { const p = E.add(new THREE.Mesh(new THREE.SphereGeometry(.17, 8, 6), lam({ color: 0xc88a42 }))); p.scale.set(1.4, .7, .8); p.position.set(-4 + k * .34, 1.2, -2.1); }
  const placa = E.canvasTex(128, 40, g => { g.fillStyle = '#3a2016'; g.fillRect(0, 0, 128, 40); g.fillStyle = '#f0c890'; g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillText('DE DIA: PÃO', 64, 16); g.fillText('DE NOITE: PIZZA', 64, 31); });
  const pm = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2.4, .75), basic({ map: placa }))); pm.position.set(2.4, 2.2, -D + .02);
  const qd = E.canvasTex(48, 60, g => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 48, 60); g.save(); g.translate(24, 58); g.scale(.075, .075); window.drawManuel(g, 1, {}); g.restore(); g.fillStyle = 'rgba(90,60,30,.35)'; g.fillRect(0, 0, 48, 60); });
  const av = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.8, 1), basic({ map: qd }))); av.position.set(W - .05, 1.75, -1.6); av.rotation.y = -Math.PI / 2; box(.04, 1.1, .9, mad, W - .02, 1.75, -1.6, { occ: false });
  E.interact(av, { label: () => S.dlg ? '' : '[E] Retrato da avó', act: () => E.conversa([['PLACA', 'A PADEIRA. Dona do forno, da pá e da última palavra.'], ['VOCÊ', '(É igualzinha a ele. Até o bigode.)']]) });

  const man = E.add(E.figura('drawManuel', 1.85, {})); man.position.set(.2, .3, -3.05);
  const jeito = { bravo: 0 }, vit = A.vitor ? E.add(E.figura('drawVitor', 1.84, { draw: jeito })) : null;
  if (vit) { vit.position.set(1.15, 0, -1); E.circle(1.15, -1, .35); }
  const M = (txt, o) => [MN, txt, MC, o], V = (txt, o) => [VH.quem, txt, VH.cor, o];
  let oc = false; const lock = async f => { if (oc || S.dlg) return; oc = true; try { await f(); } finally { oc = false; } };

  async function everton() {
    await E.conversa([M('Meia calabresa, meia palmito! Professor Everton!'), V('Victor. É Victor. Victor Hugo.')]);
    await E.conversa([M('Pois foi o que eu disse. Everton Hugo.')]); jeito.bravo = 1;
    await E.conversa([V('É Victor! Não tem Everton. Nunca teve Everton!', { anim: 'treme' }), M('Calma, professor. Está escrito na comanda: Everton. A comanda não mente.'), V('Quem escreveu a comanda foi o senhor!', { anim: 'treme' })]);
    const i = await E.choice('Os dois olham pra você.', ['É Victor, Manuel.', 'Boa noite, professor Everton.'], 0, 20);
    if (i === 0) { E.decide('pizza_vitor', 1, 'vitor'); await E.conversa([V('Obrigado. Finalmente uma pessoa alfabetizada nesta cidade.'), M('Victor, pois então. Deixe que eu corrijo a comanda.'), M('Pronto. Everton com V.')]); }
    else { E.decide('pizza_vitor', -1, 'vitor'); await E.conversa([V('Até você? Eu te dei aula! Vê, i, cê, tê, ó, erre!', { anim: 'treme' }), M('Está a ver? Toda a gente o conhece, senhor Everton.')]); }
    jeito.bravo = 2; E.noiseHit(.2, .12, 700); await E.conversa([V('É VICTOR!', { anim: 'treme', ico: '!' })]); jeito.bravo = 0;
    P.everton = 1; E.save(); E.conquista('evitor'); E.diario && E.diario.ver('vitor', true);
  }
  async function manuel() {
    if (!P.oi) {
      await E.conversa([M('Ora viva! Entra, entra! De dia sou padaria, de noite sou pizzaria, e entre as duas durmo em pé, que nem cavalo.'), M('Manuel da Padeira, ao seu dispor. Da Padeira, sim senhor. A padeira era a minha avó. O forno é dela, a pá é dela, e o mau humor também.')]);
      P.oi = 1; E.save(); E.diario && E.diario.ver('manuel', true);
      if (vit && !P.everton) return everton();
      return;
    }
    if (vit && !P.everton) return everton();
    const op = [
      ['A pá da sua avó', async () => { P.pa = 1; await E.conversa([M('Contam que ela correu com sete ladrões que se esconderam no forno. Sete! Com esta mesma pá. Eu só corri com um. E era um pássaro.')]); }],
      ['O pássaro na chaminé', async () => {
        P.passaro = 1; E.whistle(.02, { pitch: .9 });
        await E.conversa([M('Vinha à chaminé de madrugada, fiu, fiu, a cheirar o pão quente. Um dia dei-lhe uma côdea, e ele ficou a olhar para mim com cara de gente.'), M('Não levou mais nada. Nem agradeceu. Mas desde essa noite eu nunca mais deixei o forno apagar.')]);
        E.diario && E.diario.ver('manuel', true);
      }],
      ['Tem pão?', async () => {
        if (P.pao) return E.conversa([M('Outro? Assim fico eu sem nada para a manhã. Vá, vá, que o forno não para.')]);
        P.pao = 1; E.decide('manuel_pao', 1, 'manuel'); await E.conversa([M('Leve este, que está quente. Quem foge no escuro foge melhor de barriga cheia.')]);
        E.say('(Pão quente. Por um minuto, deu pra esquecer do assobio.)', 4);
      }],
      ['Nada, boa noite', () => E.conversa([M('Boa noite, e feche a porta. O frio entra, e o outro também.')])],
    ];
    const i = await E.choice('Manuel da Padeira', op.map(o => o[0]), 3, 25); await op[i][1](); E.save();
  }
  E.interact(E.hitbox(1.6, 2, 1.6, .2, 1.2, -2.9), { npc: 'manuel', label: () => S.dlg || oc ? '' : '[E] Falar com o Manuel da Padeira', act: () => lock(manuel) });
  if (vit) {
    let n = 0;
    E.interact(E.hitbox(.9, 1.9, .7, 1.15, 1, -.95), { npc: 'vitor', label: () => S.dlg || oc ? '' : '[E] Falar com o Prof. Victor Hugo', act: () => lock(async () => {
      if (!P.oi) return manuel(); if (!P.everton) return everton();
      const F = ['Eu já estudei impérios que caíram por menos do que isso.', 'A pizza está boa. Isso é o que mais me irrita.', 'É Victor.']; await E.conversa([V(F[n++ % 3])]);
    }) });
  } else E.interact(E.hitbox(.8, .5, .6, 1.4, 1.25, -2.1), { label: () => S.dlg ? '' : '[E] Comanda no balcão', act: () => E.conversa([['PLACA', 'Pedido 13: meia calabresa, meia palmito. Cliente: Prof. Everton. Vem buscar depois da aula.']]) });
  if (!vit) box(.2, .01, .28, basic({ color: 0xf4efe0 }), 1.4, 1.13, -2.05, { occ: false });
  box(1.3, 2.3, .1, lam({ color: 0x4a2a1a }), 0, 1.15, D - .02, { occ: false });
  E.interact(E.hitbox(1.5, 2.2, .5, 0, 1.1, D - .1), { label: () => S.dlg ? '' : '[E] Voltar pra rua', act: () => { E.sfx.creak(); E.goTo('centro'); } });
  L.ambience = bus => { E.loopNoise('lowpass', 420, 0, .05, bus); E.loopNoise('bandpass', 2600, 4, .006, bus); };
  L.enter = () => { E.later(.8, () => E.say('(Cheiro de pão. Cheiro de pizza. Faz tempo que eu não sentia cheiro de nada.)', 4.5)); };
  L.update = () => { man.userData.anim(L.t); vit && vit.userData.anim(L.t); const k = .8 + Math.sin(L.t * 9) * .12 + Math.sin(L.t * 5.3) * .1; fl.intensity = 12 * k; fogo.scale.y = .9 + k * .25; };
  L.hint = () => ({ text: vit && !P.everton ? 'O Prof. Victor Hugo está no balcão, esperando a pizza.' : 'Fale com o Manuel no balcão. A saída é a porta.', target: new THREE.Vector3(.4, 1.3, -2) });
  L.debug = { P, everton, manuel, jeito };
}
