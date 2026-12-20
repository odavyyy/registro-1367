// OS FINAIS A e B (v1.0). Cada um tem a sua casa, a sua Naviraí e a sua música.
//   A · Fita Ejetada    : sair da TV, vencer o puxão, chegar ao sofá e ejetar a fita. Os personagens se materializam. Lá fora, o centro está livre.
//   B · Conexão Perdida : a mesma sala, com a fita sendo comida. Ele chega. Lá fora, pedaços corrompidos de tudo que você viu.
//                         O Homem-Distinto é o único inteiro, e a passagem dele leva pro fim da fita (fita.js), nunca pro Clubex.
// O C continua em arquivo.js e o D em ilha.js + realidade.js.
//   casaFinal(E, L, ctx, F)   chamado por casa.js quando S.flags.final é A ou B
//   centroFinal(E, L, ctx, F) chamado no fim do build de centro.js quando S.flags.centro.fim existe
import { modeloPassarex } from '../passarex.js';

const COR = { SERJAO: '#ffb070', RO: '#ff8fb1', AC: '#ffd23a', MAGO: '#c8a0ff', MAC: '#e8b070', PE: '#9fd8ff', BQ: '#9fe3aa', MARCAO: '#d8c8a0', HD: '#ffe9a8', VH: '#a8d890', ED: '#9fc4f0', MN: '#f0c890', LJ: '#ffa94a' };
const abandonou = S => !!((S.flags.centro || {}).abandonou);

/* ================================================================ A CASA ================================================================ */
export function casaFinal(E, L, ctx, F) {
  const { THREE } = E, S = E.state, { C, tape, fig, tvCtx, tvTex, tvLight, lampLight, shade, vcrDisp, door, drawStatic, drawTV, bus } = ctx;
  const A = F === 'A';
  L.interactables.length = 0; L.triggers.length = 0; L.debug.final = F; L.semAssombro = true;
  tape.visible = false; fig.visible = false; C.lampOn = true;
  L.spawn = { x: 0, z: -2.05, yaw: Math.PI, pitch: -.04 }; L.speed = 1.5;   // você acabou de sair de dentro da TV
  L.clock = () => A ? '00:04' : '--:--';
  const R = { t: 0, n: 0, mode: 'play', puxa: 0, ejetou: false, aberta: false, tent: 0, fita: 100, luz: 1, foi: false, gente: [], px: null, ang: 0 };
  L.debug.R = R; E.add(new THREE.HemisphereLight(0xffd8b0, 0x4a3a34, A ? 1 : .6));
  const gv = vcrDisp.userData.ctx, vcrTxt = t => { gv.fillStyle = '#111'; gv.fillRect(0, 0, 48, 12); gv.fillStyle = A ? '#3f6' : '#f43'; gv.font = '10px monospace'; gv.fillText(t, 4, 10); vcrDisp.needsUpdate = true; };
  const ej = E.add(new THREE.Mesh(tape.geometry, tape.material)); ej.position.set(.62, .55, -2.72); ej.visible = false;

  // alguém saindo da fita: um bloco de estática que vira gente (ou gente que vira estática, no B)
  const chuva = E.canvasTex(32, 48, g => { for (let k = 0; k < 420; k++) { const v = (Math.random() * 255) | 0; g.fillStyle = `rgb(${v},${v},${v + 20})`; g.fillRect((Math.random() * 32) | 0, (Math.random() * 48) | 0, 2, 1); } });
  function entra(nome, alt, x, z, ja) {
    const g = E.add(E.club(nome === 'rosengo' ? E.rosengo() : nome, alt)); g.position.set(x, 0, z); g.visible = !!ja;
    const s = E.add(new THREE.Mesh(new THREE.PlaneGeometry(alt * .5, alt), E.basic({ map: chuva, transparent: true, opacity: .9, side: THREE.DoubleSide }))); s.position.set(x, alt / 2, z); s.visible = !ja; L.billboards.push(s);
    const o = { nome, g, s, alt, t: ja ? 9 : 0, some: 0 }; R.gente.push(o);
    if (!ja) { E.noiseHit(.5, .22, 3000, null, 'highpass'); E.tone(220, .6, .05, 'sawtooth', null, 0, 0, 660); L.glitchT = .45; } return o;
  }
  const some = o => { if (!o || o.some) return; o.some = .01; o.s.visible = true; E.noiseHit(.9, .26, 2200, null, 'highpass'); E.tone(520, 1, .05, 'sawtooth', null, 0, 0, 60); L.glitchT = .6; };
  const abre = () => { R.aberta = true; E.sfx.creak(); E.later(.4, () => E.noiseHit(.8, .1, 300)); };
  E.interact(E.hitbox(1.3, 2.2, .5, 1.8, 1.1, 2.9), { label: () => R.aberta && !S.dlg ? '[E] Sair de casa' : '', act: () => { if (!R.aberta || R.foi) return; R.foi = true; const Q = S.flags.centro = S.flags.centro || { st: 3, found: {} }; Q.fim = F; E.sfx.creak(); E.goTo('centro'); } });
  const sofa = E.hitbox(2.1, .9, 1, 0, .55, 1.05);
  E.interact(sofa, { label: () => R.ejetou || S.dlg || S.cine ? '' : R.tent ? '[E] Apertar EJECT de novo' : '[E] Pegar o controle no sofá e ejetar a fita', act: () => ejeta() });

  async function ejeta() {
    if (R.ejetou || R.ocup) return; R.ocup = true; E.sfx.click();
    if (A) {
      R.ejetou = true; R.puxa = 0; R.mode = 'stop'; vcrTxt('EJECT'); ej.visible = true; E.noiseHit(.15, .3, 700); E.tone(90, .4, .15, 'square', null, .1); E.osd('■ STOP', 'OUT. 25 1997 · NAVIRAÍ — MS');
      R.gente.forEach(o => { o.t = 9; }); L.glitchT = .8;
      E.later(1.2, () => E.voice('n_final_a', 'Fita ejetada. Nenhuma outra gravação foi encontrada na casa.', 'nar'));
      E.later(7, () => E.whistle(.05, { pan: .8 }));
      E.later(8.4, () => E.conversa([['EL ROSENGO', 'Esse assobio veio de fora. El Rosengo conhece esse assobio.', COR.RO], ['MAGO', 'E não parece com raiva. Vá ver, viajante. A porta já sabe que é você.', COR.MAGO]]).then(() => { abre(); E.toast('A porta abriu<small>saia de casa</small>'); }));
      return;
    }
    // B: o botão não obedece. Cada tentativa custa alguém
    R.tent++; vcrTxt(['ERRO', 'ERRO 13', 'ERR 1367'][R.tent - 1] || 'ERRO'); E.tone(70, .5, .16, 'square'); E.noiseHit(.4, .2, 900); R.fita = [100, 64, 31, 0][R.tent];
    const viva = R.gente.filter(o => !o.some); some(viva[0]); if (R.tent > 1) some(viva[1]);
    if (R.tent === 1) { E.later(1.4, async () => { await E.conversa([['MAGO', 'Não adianta, viajante. Ele chegou antes no fim da fita.', COR.MAGO]]); R.ocup = false; }); return; }
    if (R.tent === 2) { R.luz = .25; E.later(1.6, () => { E.say('(O videocassete está mastigando a fita. Dá pra ouvir.)', 4); R.ocup = false; }); return; }
    R.ejetou = true; R.gente.forEach(some); R.luz = 0; R.mode = 'fim';
    E.later(2.2, () => { E.whistle(.12, { pitch: .8 }); });
    E.later(3.8, () => {   // ele está entre você e a porta
      R.px = modeloPassarex(E, 2.5); const p = E.player.pos, dx = 1.8 - p.x, dz = 2.6 - p.z, l = Math.hypot(dx, dz) || 1, k = Math.min(1.5, l * .6); R.px.position.set(p.x + dx / l * k, 0, p.z + dz / l * k);
      L.glitchT = 1; E.noiseHit(.5, .2, 2500, null, 'highpass'); L.speed = 0;
    });
    E.later(4.6, () => E.voice('p_achei_casa', 'Achei a sua casa.', 'tv'));
    E.later(8, () => { E.scare(1.1, .6); E.later(.5, () => { if (R.px) { R.px.removeFromParent(); R.px = null; } }); });
    E.later(9.6, () => E.voice('n_final_b', 'Conexão perdida. O morador nunca foi localizado.', 'nar'));
    E.later(14.5, () => { L.speed = 1.5; abre(); E.say('(A porta abriu. Lá fora não tem rua. Tem pedaços de rua.)', 5); });
  }

  L.enter = async () => {
    if (A) {
      E.osd('▶ PLAY', 'OUT. 25 1997 · NAVIRAÍ — MS'); E.musicaCala && E.musicaCala('tv', true);
      E.later(.8, () => E.say('(Eu saí. Eu saí da TV. Mas a fita ainda está rodando.)', 4));
      E.later(3.2, () => { R.puxa = .5; E.toast('Chegue ao sofá e ejete a fita<small>a TV está puxando de volta</small>'); });
      const vem = [[4.6, 'acerolito', 1.05, 1.9, -1.1, ['ACEROLITO', 'Que isso? Cadê a praça? Que lugar é esse com sofá?', COR.AC]], [9.5, 'serjao', 1.75, -2.1, -.4, ['SERJÃO', 'Ué. Isso aqui é uma sala. Alguém tem tomada pra churrasqueira?', COR.SERJAO]],
        [14.5, 'mago', 1.8, 2.2, .3, ['MAGO', 'A fita não aguenta mais segurar a gente. Ejete, viajante. Antes que ele também saia.', COR.MAGO]], [20, 'rosengo', 1.7, -2, 2, ['EL ROSENGO', '¡EL ROSENGO! Bonito sofá. Agora tira essa fita daí!', COR.RO]]];
      for (const [t, n, alt, x, z, fala] of vem) E.later(t, () => { if (!R.ejetou) R.puxa += .13; entra(n, alt, x, z); R.n++; if (!R.ejetou) E.later(.7, () => E.say(fala[0] + ': ' + fala[1], 4.5, 'npc')); });
      E.later(12, () => { if (!R.ejetou) { E.whistle(.07, { pitch: .9 }); E.later(1.2, () => E.say('(O assobio vem de dentro da TV. E está mais perto.)', 3.5)); } });
    } else {
      E.osd('<span class="rec">● REC</span>', 'OUT. 25 1997 · NAVIRAÍ — MS'); E.musicaCala && E.musicaCala('tv', true); R.mode = 'static';
      for (const [n, alt, x, z] of [['acerolito', 1.05, 1.8, -1], ...(abandonou(S) ? [] : [['serjao', 1.75, -2.1, -.4]]), ['rosengo', 1.7, 2.3, .4], ['mago', 1.8, -2.1, 2]]) entra(n, alt, x, z, true);
      E.later(.8, () => E.say('(Eu saí da TV. Eles também. Mas tem alguma coisa comendo a fita.)', 4.5));
      E.later(5.5, async () => {
        await E.conversa(abandonou(S) ? [['ACEROLITO', 'Que isso? Por que eu não tô sentindo a minha mão?', COR.AC, { anim: 'treme' }], ['ACEROLITO', 'O Serjão não saiu da fita. Ninguém foi buscar o Serjão.', COR.AC]]
          : [['ACEROLITO', 'Que isso? Por que eu não tô sentindo a minha mão?', COR.AC, { anim: 'treme' }], ['SERJÃO', 'Ejeta! Ejeta isso logo, que eu tô sumindo pelos pés!', COR.SERJAO, { anim: 'treme' }]]);
        R.puxa = .35; E.toast('Ejete a fita<small>o controle está no sofá</small>');
      });
    }
  };
  L.hint = () => R.aberta ? { text: 'A porta da sala está aberta. Saia.', target: new THREE.Vector3(1.8, 1.1, 2.8) } : { text: 'O controle está no sofá. Vá até lá e ejete a fita.', target: new THREE.Vector3(0, .8, .9) };
  L.objetivo = () => R.aberta ? 'Saia de casa.' : R.ejetou ? 'Espere.' : 'Chegue ao sofá e ejete a fita.';
  const tela = (a, b) => { const g = tvCtx; g.fillStyle = '#1d2c8c'; g.fillRect(0, 0, 160, 120); g.fillStyle = '#e8e8ff'; g.font = '12px monospace'; g.textAlign = 'left'; g.fillText(a, 10, 20); g.fillText(b, 30, 66); };
  L.update = dt => {
    R.t += dt; const p = E.player.pos, b = bus();
    if (R.mode === 'play') { C.tapeIn = true; drawTV(20 + (R.t % 6), L.t); } else if (R.mode === 'stop') tela('■ STOP', '⏏ EJECT');
    else { drawStatic(tvCtx); const g = tvCtx; g.textAlign = 'left'; if (Math.floor(L.t * 1.5) % 2 === 0) { g.fillStyle = 'rgba(0,0,0,.65)'; g.fillRect(0, 46, 160, 30); g.fillStyle = '#ff4040'; g.font = '11px monospace'; g.fillText('CONEXÃO PERDIDA', 26, 60); g.fillText(`FITA ${String(Math.round(R.fita)).padStart(3, '0')}%`, 50, 73); } }
    tvTex.needsUpdate = true; tvLight.intensity = (1.6 + Math.random() * .9) * (R.mode === 'stop' ? .6 : 1); tvLight.color.setHex(A ? 0x9fb4ff : 0xff9a8a);
    // o puxão da TV: só enquanto a fita roda. Andar vence, ficar parado volta
    const forca = R.ejetou || S.dlg || S.noteOpen ? 0 : Math.min(.55, R.puxa); L.pull = Math.min(.3, forca * .5);
    if (forca) { const nz = p.z - forca * dt; if (!E.blocked(p.x, nz)) p.z = nz; }
    const on = R.luz >= 1 || (R.luz > 0 && Math.random() < .5); lampLight.intensity = on ? 9 * (A && R.ejetou ? 1.4 : 1) : 0; shade.material.color.setHex(on ? 0xffd9a0 : 0x2a2420);
    if (b.tv) b.tv.gain.value = .6; if (b.chia) b.chia.gain.value = R.mode === 'play' ? .02 : R.mode === 'stop' ? 0 : .14; if (b.zum) b.zum.gain.value = R.mode === 'stop' ? 0 : .03;
    if (R.mode === 'stop') ej.position.z = Math.min(-2.42, ej.position.z + dt * .12);
    if (R.aberta && R.ang < 1.5) { R.ang = Math.min(1.5, R.ang + dt * .9); door.rotation.y = -R.ang; door.position.x = 2.25 - Math.cos(R.ang) * .45; door.position.z = 2.98 + Math.sin(R.ang) * .45; }
    for (const o of R.gente) {
      o.t += dt;
      if (o.some) { o.some += dt; const k = o.some / 1.6; o.g.visible = k < .7 && Math.random() > k; o.s.material.opacity = Math.max(0, .9 - k * .6); o.s.scale.set(1 + k, Math.max(.01, 1 - k), 1); o.s.position.y = o.alt / 2 * (1 - k); if (k >= 1) { o.s.visible = o.g.visible = false; } }
      else if (o.t < 1.4) { o.g.visible = Math.random() < o.t / 1.2; o.s.material.opacity = .9 * (1 - o.t / 1.4); o.s.scale.x = 1 + Math.random() * .3; } else { o.g.visible = !(F === 'B' && Math.random() < .03 + R.tent * .05); o.s.visible = false; }
    }
    if (R.px) R.px.userData.treme(.04);
    if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .6 : F === 'B' ? .06 + R.tent * .05 : 0; L.red = F === 'B' && R.ejetou ? .25 : 0;
  };
}

/* ================================================================ O CENTRO ================================================================ */
export function centroFinal(E, L, ctx, F) {
  const { THREE } = E, S = E.state, { Q, C } = ctx;
  L.triggers.length = 0; L.events.length = 0; L.semAssombro = true; L.objetivoProg = null; L.musicaFim = F;
  L.interactables = L.interactables.filter(o => { const it = o.userData.it; return F === 'A' && it && !it.npc; });
  const livre = (x, z) => { for (let r = 0; r < 4; r += .5) for (let a = 0; a < 6.28; a += .7) { const nx = x + Math.cos(a) * r, nz = z + Math.sin(a) * r; if (!E.blocked(nx, nz) && Math.hypot(nx, nz) < 17.5) return [nx, nz]; } return [x, z]; };
  const R = C.fim = { F, hd: null, portal: false, cena: false, gente: [], falou: 0, t: 0 };
  const passa = criaPassagem(E, L, F === 'A' ? 0xffd23a : 0xff3a2a);
  const hd = E.add(E.club('homemDistinto', 1.95)); { const [x, z] = livre(3.4, 3.4); hd.position.set(x, 0, z); E.circle(x, z, .4); } R.hd = hd;
  const fimAbre = () => { R.portal = true; passa.visible = true; E.sfx.chime && E.sfx.chime(); L.glitchT = .6; };
  // o coreto ocupa o meio: a passagem fica na frente dele, ao sul
  E.interact(E.hitbox(2.4, 3, 1.6, 0, 1.5, 5.2), { label: () => R.portal && !S.dlg && !S.cine ? (F === 'A' ? '[E] Entrar no Clubex' : '[E] Atravessar') : '', act: () => { if (!R.portal || R.foi || S.dlg || S.cine) return; R.foi = true; E.save(); E.later(.6, () => E.goTo(F === 'A' ? 'portoes' : 'fita')); } });
  E.interact(E.hitbox(1.1, 2, 1.1, hd.position.x, 1, hd.position.z), { npc: 'homemDistinto', label: () => S.dlg || S.cine ? '' : '[E] Homem-Distinto', act: () => falaHD() });
  const H = t => ['HOMEM-DISTINTO', t, COR.HD];
  async function falaHD() {
    if (S.dlg || S.cine || R.cena) return;
    if (R.portal) return E.conversa([H(F === 'A' ? 'Pode se despedir com calma. Eu já sei que você vai demorar.' : 'Vá. Ficar aqui é só demorar mais.')]);
    R.cena = true;
    await E.cena(async c => {
      const p = hd.position; c.corta({ x: p.x + 2.6, y: 2, z: p.z + 3.4 }, { x: p.x, y: 1.5, z: p.z }); await c.camera({ x: p.x + 1.2, y: 1.75, z: p.z + 2.4 }, { x: p.x, y: 1.6, z: p.z }, 2);
      await E.conversa(F === 'A' ? [H('Eu sei. Você ejetou a fita.'), H('Tudo o que estava preso nela saiu junto. Inclusive eles. Naviraí vai ter que se acostumar.'), H('Eu só guardo os portões. Quem abriu foi você.')]
        : [H('Eu sei. Você esperava encontrar alguém que ainda falasse.'), H('Eles estavam na fita, e a fita está sendo consumida. É simples assim. E é horrível.'),
          H(abandonou(S) ? 'Você deixou o Serjão naquela árvore. Eu não digo isso para machucar. Digo porque alguém precisa lembrar.' : 'Ele te notou vezes demais. Cada olhar seu ensinou a ele o caminho da sua casa.'),
          H('Eu fui o primeiro a atravessar, e quem atravessa não pertence mais ao registro. Por isso eu continuo inteiro.'), H('Os Portões do Clubex estão fechados para esta fita. Esta passagem não leva até lá. Leva até o fim.')]);
      fimAbre(); await c.camera({ x: 3.4, y: 2.6, z: 11.5 }, { x: 0, y: 1.6, z: 5.2 }, 1.8); await c.espera(.8);
    });
    if (!R.portal) fimAbre();
    R.cena = false; S.flags.fimHD = 1; E.save(); E.toast(F === 'A' ? 'Os Portões do Clubex<small>a passagem está no meio da praça</small>' : 'O fim da fita<small>atravesse a passagem</small>');
  }
  if (S.flags.fimHD) { R.portal = true; passa.visible = true; }
  L.missaoNome = () => F === 'A' ? 'NAVIRAÍ LIVRE' : 'CONEXÃO PERDIDA';
  L.objetivo = () => R.portal ? 'Atravesse a passagem no meio da praça.' : F === 'A' ? 'Ande pela praça. O Homem-Distinto está esperando.' : 'Procure alguém que ainda esteja inteiro.';
  L.hint = () => ({ text: L.objetivo(), target: R.portal ? new THREE.Vector3(0, 1.3, 5.2) : hd.position.clone().setY(1.3) });
  L.debug = Object.assign(L.debug || {}, { R, falaHD, hd });
  (F === 'A' ? livreDeVerdade : corrompida)(E, L, { Q, C, R, livre, S });
  const u0 = L.update; L.update = dt => { R.t += dt; u0 && u0(dt); R.tick && R.tick(dt); passa.userData.tick(L.t); };
  E.atualizaMusica && E.later(.1, () => E.atualizaMusica());
}

function criaPassagem(E, L, cor) {
  const { THREE } = E, g = new THREE.Group(); g.position.set(0, 0, 5.2); g.visible = false; E.add(g);
  const m = new THREE.MeshBasicMaterial({ color: cor, fog: false }), b = new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: .4, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
  const anel = new THREE.Mesh(new THREE.TorusGeometry(1.4, .12, 8, 28), m); anel.position.y = 1.65; g.add(anel); const mi = new THREE.Mesh(new THREE.CircleGeometry(1.32, 24), b); mi.position.y = 1.65; g.add(mi);
  const ch = new THREE.Mesh(new THREE.CircleGeometry(2, 24), b.clone()); ch.rotation.x = -Math.PI / 2; ch.position.y = .09; g.add(ch);
  g.userData.tick = t => { if (!g.visible) return; anel.rotation.z = t * .6; mi.material.opacity = .36 + Math.sin(t * 3) * .12; };
  return g;
}

/* ---------- A: o centro liberado ---------- */
function livreDeVerdade(E, L, { Q, C, R, livre, S }) {
  const { THREE } = E, P = S.flags.portas || {}, aulas = S.flags.aulas || {}, piz = S.flags.pizzaria || {}, rel = q => E.relacao(q);
  E.osd('▶ PLAY', 'NAVIRAÍ · 25 DE OUTUBRO DE 1997'); L.clock = () => '05:58';
  // bandeirinhas e balões: a cidade descobriu que estava livre de madrugada
  const cores = [0xe8483a, 0xf2c83a, 0x3aa8e8, 0x5ac85a, 0xe87ab8];
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-.14, 0, 0, .14, 0, 0, 0, -.32, 0], 3)); tri.setIndex([0, 1, 2]);
  const mats = cores.map(c => new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
  for (let k = 0; k < 8; k++) { const a0 = k / 8 * Math.PI * 2 + Math.PI / 8, a1 = a0 + Math.PI / 4, r = 11.8; for (let i = 0; i < 12; i++) { const t = (i + .5) / 12, x = (Math.sin(a0) * (1 - t) + Math.sin(a1) * t) * r, z = (Math.cos(a0) * (1 - t) + Math.cos(a1) * t) * r, m = E.add(new THREE.Mesh(tri, mats[(k + i) % 5])); m.position.set(x, 4.1 - Math.sin(t * Math.PI) * .7, z); m.rotation.y = (a0 + a1) / 2; } }
  const bal = []; for (let k = 0; k < 14; k++) { const b = E.add(new THREE.Mesh(new THREE.SphereGeometry(.26, 8, 7), mats[k % 5])); b.userData = { x: (Math.random() - .5) * 26, z: (Math.random() - .5) * 26, y: 2 + Math.random() * 9, v: .25 + Math.random() * .3 }; bal.push(b); }
  const bem = E.saldoMoral().total, bone = Q.mata === 6 && Q.boneRos === 'ficou';
  // [desenho, nome, cor, altura, x, z, falas...] — só entra quem você conheceu, e cada um fala do que você fez
  const G = [
    ['serjao', 'SERJÃO', COR.SERJAO, 1.8, -8, 5.5, 'Espeto de graça pra cidade inteira! Só hoje. Amanhã a regra volta.', Q.mata >= 6 ? 'Você foi me buscar dentro de uma árvore, rapaz. Uma árvore. Isso eu não esqueço.' : 'Eu sonhei com uma árvore. Acordei com cheiro de brasa. Melhor assim.'],
    ['rosengo', 'EL ROSENGO', COR.RO, 1.75, -4.5, 9, bone ? 'El Rosengo continua sem boné. O vento da liberdade bate direto na cabeça.' : 'O boné voltou, o fone voltou, El Rosengo voltou. ¡EL ROSENGO!', bone ? 'Fica bem em você. El Rosengo queria que não ficasse.' : 'Hoje a música não é sobre o peso de existir. É sobre o alívio.'],
    ['acerolito', 'ACEROLITO', COR.AC, 1.05, 7, 7.5, 'Que isso? Está amanhecendo! Ninguém avisou que amanhecia!', 'A gente saiu da televisão e ninguém quis voltar. Que isso, né?'],
    ['macaco', 'MACACO', COR.MAC, 1.3, 10, 2, 'Chefe! As máquinas de goiaba voltaram a ser só goiaba. Melhor projeto que eu já desmontei.', 'Se precisar de plateia, me chama. Se precisar de paz, me chama também.'],
    ['mago', 'MAGO', COR.MAGO, 1.85, 8.5, -6, bem >= 5 ? 'As esferas mostravam quatro fins para esta fita. Você escolheu o que tinha gente dentro.' : 'Você chegou aqui por um triz, viajante. As esferas suaram.', 'Não existe cura contra lembrança. Ainda bem.'],
    ['passaroEsferas', 'PÁSSARO DAS ESFERAS', COR.PE, 1.4, 11.5, -2.5, 'Hoje ninguém pediu nada. Concedido.'],
    P.upperflags && ['uperFleguis', 'MARCÃO DA CALÇARIA', COR.MARCAO, 1.85, -10.5, -3, rel('upper') > 0 ? 'A Calçada Sagrada chegou até aqui. Limpa. Eu conferi pedra por pedra. Prossegui, meu descendente.' : 'A calçada perdoa. Os tênis, não sei. Pise devagar hoje.'],
    P.bicho && ['bicho', 'BICHO QUE SABE', COR.BQ, 1.8, -7.5, -7, rel('bicho') > 0 ? 'Perguntaram o que vem agora. Eu respondi: não sei. E a pessoa me agradeceu. QUE NADA, eu quase chorei.' : 'Eu sei exatamente o que vem agora. QUE NADA. Não sei. Você já tinha percebido, né?'],
    ['larenjo', 'EL LARENJO', COR.LJ, 1.75, 3, 11.5, '¡EL LARENJO! É festa? É festa! El Larenjo já estava de chapéu!'],
    aulas.vitor && ['fig:drawVitor', 'PROF. VITOR HUGO', COR.VH, 1.84, 12.5, 6, rel('vitor') >= 0 ? 'Vinte e cinco de outubro de 1997. Anote a data. Desta vez eu estava presente.' : 'Um menino me entrevistou sobre a fita. Assinou a matéria como Professor Everton. É VITOR!'],
    aulas.edy && ['fig:drawEdy', 'PROF. EDY', COR.ED, 1.86, 13.5, 8, 'Comprei um pastel agora há pouco. Estava inteiro. Inteiro! Ele devolveu as pontinhas.'],
    piz.oi && ['fig:drawManuel', 'MANUEL DA PADEIRA', COR.MN, 1.8, 10, 11, 'Pão quente para toda a gente! E deixei uma côdea na chaminé. Nunca se sabe, não é verdade?'],
  ].filter(Boolean);
  for (const [des, nome, cor, alt, x0, z0, ...falas] of G) {
    const [x, z] = livre(x0, z0), g = E.add(des.startsWith('fig:') ? E.figura(des.slice(4), alt) : E.club(des === 'rosengo' ? E.rosengo() : des, alt)); g.position.set(x, 0, z); E.circle(x, z, .34); let n = 0; R.gente.push(g);
    E.interact(E.hitbox(1, Math.max(1.5, alt), 1, x, alt / 2, z), { npc: nome, label: () => S.dlg || S.cine ? '' : '[E] ' + nome.charAt(0) + nome.slice(1).toLowerCase(), act: async () => { if (S.dlg || S.cine) return; await E.conversa([[nome, falas[n++ % falas.length], cor]]); R.falou++; } });
  }
  // ele também saiu. Está no alto da catedral, olhando, sem raiva nenhuma. Quando você encara, ele vai embora
  const px = E.add(E.sticker(2.6, { sil: true, eyes: true, s: .16, fog: false })); px.position.set(C.cathTop.x, C.cathTop.y + .2, C.cathTop.z); let pt = 6, adeus = 0; const alvo = px.position.clone(); alvo.y += 1.4;
  R.tick = dt => {
    for (const b of bal) { const u = b.userData; u.y += u.v * dt; if (u.y > 18) u.y = 1; b.position.set(u.x + Math.sin(R.t * .5 + u.z) * .5, u.y, u.z); }
    for (const g of R.gente) { g.userData.anim && g.userData.anim(L.t); g.position.y = Math.abs(Math.sin(L.t * 2.4 + g.position.x)) * .05; }
    if (!px.visible) return; pt -= dt; if (pt <= 0) { pt = 9 + Math.random() * 6; E.whistle(.045, { pan: E.pan(px.position) }); }
    if (E.looking(alvo, .985)) adeus += dt; if (adeus > 2.4) { px.visible = false; E.whistle(.08, { pan: E.pan(px.position) }); E.later(1.2, () => E.say('(Ele foi embora. O último assobio pareceu um tchau.)', 4.5)); }
  };
  L.enter = () => {
    if (S.flags.fimChegou) return; S.flags.fimChegou = 1;
    E.cena(async c => { c.titulo('NAVIRAÍ · DEPOIS DA FITA'); c.corta({ x: -10, y: 26, z: 40 }, { x: 0, y: 3, z: 0 }); await c.camera({ x: 9, y: 9, z: 24 }, { x: 0, y: 2, z: 4 }, 4.5); await c.camera({ x: 0, y: 1.8, z: 17.5 }, { x: 0, y: 1.6, z: 8 }, 2.4); })
      .then(() => { E.say('(Amanheceu. Amanheceu de verdade.)', 4); E.later(5, () => E.toast('A praça está livre<small>converse com todo mundo · o Homem-Distinto espera</small>')); });
  };
}

/* ---------- B: Naviraí corrompida ---------- */
const bin = s => [...s].map(c => c.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
export const CORROMPIDAS = [bin('FIU'), bin('AJUDA'), bin('1367'), bin('CORRE'), '▓▒░ S█RJÃ0 ░▒▓ ' + bin('EU'), '¿¿¿ ' + bin('QUEM') + ' ???', bin('VOLTA') + ' ▒▒▒'];
function corrompida(E, L, { Q, C, R, livre, S }) {
  const { THREE } = E, rnd = E.rnd;
  E.osd('<span class="rec">● REC</span>', 'N▒V1R4Í · ??/??/19█7'); L.clock = () => ['--:--', '13:67', '00:00', '44:04'][(L.t * .7 | 0) % 4];
  // prédios por cima de prédios: cópias da própria praça, tortas e atravessadas
  const grandes = L.group.children.filter(o => o.isGroup && o.children[0] && o.children[0].isMesh && o.children[0].geometry.type === 'BoxGeometry' && o.position.length() > 15);
  for (const [i, o] of grandes.slice(0, 5).entries()) for (let k = 0; k < 2; k++) { const c = o.clone(); c.position.x *= .96 + k * .12; c.position.z *= .96 + k * .12; c.position.y = 3.5 + k * 5 + i * .7; c.rotation.set((rnd() - .5) * .7, o.rotation.y + (rnd() - .5) * .9, (rnd() - .5) * 1.1); E.add(c); }
  // pedaços de onde você passou: parede amarela, casinha, mastro do navio, tronco da árvore, TV
  const lam = E.lam, box = (w, h, d, c, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = E.add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'number' ? lam({ color: c }) : c)); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
  const amarelo = lam({ map: E.canvasTex(32, 32, g => { g.fillStyle = '#d4c77e'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#b5a75e'; for (let y = 0; y < 32; y += 8) for (let x = 0; x < 32; x += 8) g.fillRect(x + 2, y + 3, 3, 2); }, [3, 2]) });
  box(6, 3, .2, amarelo, -13.5, 1.4, 6, 0, .9, .12); box(4, 3, .2, amarelo, -14.5, 5.6, 2, .3, .4, .5); box(5, .12, 5, amarelo, 9, 8, -9, .4, .3, .6);
  box(.4, 15, .4, 0x5a3a22, 13, 6, 9, .25, 0, -.35); box(5, 3.4, .06, 0xefe4c8, 11.2, 8.5, 9, .2, .3, -.35);   // mastro e vela
  box(3, 2.2, 2.6, 0xf6c1d6, 4, 11, -12, .6, .5, 2.6); const tel = E.add(new THREE.Mesh(new THREE.ConeGeometry(2.4, 1.8, 4), lam({ color: 0x8fc8ff }))); tel.position.set(4.6, 9.2, -12.4); tel.rotation.set(3.4, .5, .4);   // a casinha de ponta-cabeça
  const tronco = E.add(new THREE.Mesh(new THREE.CylinderGeometry(.9, 1.6, 13, 7), lam({ color: 0x2a1c18 }))); tronco.position.set(-9, 5, -11); tronco.rotation.z = .4;
  const est = E.canvasTex(32, 24, g => { for (let k = 0; k < 380; k++) { const v = (Math.random() * 255) | 0; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect((Math.random() * 32) | 0, (Math.random() * 24) | 0, 2, 1); } }); const telas = [];
  for (let k = 0; k < 9; k++) { const a = k * .72, r = 9 + (k % 3) * 2.6, x = Math.sin(a) * r, z = Math.cos(a) * r, y = 2.8 + (k % 4) * 1.3; box(1, .8, .7, 0x2a2824, x, y, z, rnd() - .5, a, rnd() - .5); const t = E.add(new THREE.Mesh(new THREE.PlaneGeometry(.8, .6), E.basic({ map: est, side: THREE.DoubleSide, fog: false }))); t.position.set(x * .95, y, z * .95); L.billboards.push(t); telas.push(t); }
  // gente que ainda falta apagar: alguns já com o rosto dele
  const pc = E.passarexCanvas(.14, {}), PE = window.PX_EYE, rc = document.createElement('canvas'); rc.width = 48; rc.height = 48; { const lx = pc.ox + PE.lx * pc.s, rx = pc.ox + PE.rx * pc.s, y = pc.oy + PE.y * pc.s, w = (rx - lx) * 2.6; const g = rc.getContext('2d'); g.beginPath(); g.arc(24, 24, 23, 0, 7); g.clip(); g.drawImage(pc.canvas, (lx + rx) / 2 - w / 2, y - w * .42, w, w, 0, 0, 48, 48); }
  const rosto = E.texFrom(rc), falta = abandonou(S);
  const G = [['acerolito', 1.05, 7, 8, 1], ['rosengo', 1.75, -7, 7, 0], ['macaco', 1.3, 10, -1, 1], ['mago', 1.85, -10, -2, 0], ...(falta ? [] : [['serjao', 1.8, -3.5, 11, 1]]), ['uperFleguis', 1.8, 6, -8, 0], ['bicho', 1.8, -5.5, -8, 1], ['acerolito', 1.05, 1.5, 13, 0], ['larenjo', 1.75, 12, 5, 0]];
  for (const [i, [n, alt, x0, z0, px]] of G.entries()) {
    const [x, z] = livre(x0, z0), g = E.add(E.club(n === 'rosengo' ? E.rosengo() : n, alt)); g.position.set(x, 0, z);
    if (px) { const f = new THREE.Mesh(new THREE.PlaneGeometry(alt * .36, alt * .36), E.basic({ map: rosto, transparent: true, alphaTest: .4, side: THREE.DoubleSide })); f.position.set(0, alt * .8, .04); g.add(f); }
    g.userData.ph = rnd() * 9; R.gente.push(g);
    E.interact(E.hitbox(1, alt, 1, x, alt / 2, z), { npc: 'corrompido', label: () => S.dlg || S.cine || !g.visible ? '' : '[E] ' + ['01101111', '▒▒▒▒▒', '¿?¿?', '█ █ █'][i % 4], act: async () => {
      if (S.dlg || S.cine) return; L.glitchT = .5; for (let k = 0; k < 9; k++) E.tone(120 + ((i * 97 + k * 53) % 9) * 90, .07, .05, 'square', null, k * .085);
      await E.conversa([['▒▒▒▒▒', CORROMPIDAS[i % CORROMPIDAS.length], '#ff6f5e', { anim: 'treme' }]]); R.falou++; if (i % 3 === 0) { g.visible = false; E.noiseHit(.6, .2, 2400, null, 'highpass'); }
    } });
  }
  // texturas trocadas: de tempos em tempos uma superfície pega a imagem de outra. Na saída, tudo volta (as texturas são compartilhadas)
  const gente = new Set([C.fim.hd, ...R.gente]), ms = [], dono = o => { for (let p = o; p; p = p.parent) if (gente.has(p)) return true; return false; }; L.group.traverse(o => { const m = o.material; if (dono(o)) return; if (m && !Array.isArray(m) && m.map && !ms.some(q => q[0] === m)) ms.push([m, m.map]); }); let tt = 1.5, whis = 5;
  const troca = () => { for (let k = 0; k < 4; k++) { const a = ms[(Math.random() * ms.length) | 0], b = ms[(Math.random() * ms.length) | 0]; if (!a || !b) return; a[0].map = Math.random() < .35 ? a[1] : b[1]; a[0].needsUpdate = true; } };
  for (let k = 0; k < 5; k++) troca();
  const ex = L.exit; L.exit = () => { for (const [m, t] of ms) m.map = t; ex && ex(); };
  R.tick = dt => {
    tt -= dt; if (tt <= 0) { tt = 2 + Math.random() * 3.5; troca(); if (Math.random() < .4) { L.glitchT = .35; E.noiseHit(.25, .12, 3000, null, 'highpass'); } }
    whis -= dt; if (whis <= 0) { whis = 11 + Math.random() * 10; E.whistle(.05, { pan: Math.random() * 2 - 1, pitch: .55 + Math.random() * .3 }); }
    for (const g of R.gente) { const k = Math.sin(L.t * 3 + g.userData.ph); g.scale.x = k > .93 ? 1.6 : k < -.95 ? .3 : 1; g.position.y = k > .97 ? .5 : 0; }
    for (const t of telas) t.material.color.setScalar(.6 + Math.random() * .4);
    if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .7 : .12; L.red = .1 + Math.sin(L.t * .6) * .05;
  };
  L.enter = () => { E.later(.8, () => E.say('(Isso é Naviraí? Isso era Naviraí.)', 4)); E.later(6, () => E.toast('Conexão perdida<small>procure alguém que ainda esteja inteiro</small>')); };
}
