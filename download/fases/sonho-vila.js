// OS MORADORES DO SONHO (v1.5.0) · Acerolitos de roupa medieval, casas que abrem, portas que dão em lugar errado
// e coisas que mudam quando você não está olhando. Tudo opcional: a fase continua sendo atravessar até o portal.
// Coordenadas de cada trecho são locais (o trilho.js põe cada um a 400 m do outro). Aqui ninguém usa L.billboards: quem gira é giraTodos.
import { criaInteriores } from './interiores.js';

export const COR = '#ffd9a0';
/* ---------------- as roupas: desenhadas por cima do Acerolito do elenco ---------------- */
const O = '#251a28', C = 82, R0 = 71;   // contorno, centro e raio da cabeça no desenho (161 x 300)
const poli = (g, pts, cor, w = 5) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = cor; g.fill(); g.strokeStyle = O; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); };
const bola = (g, x, y, r, cor, w = 4) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = cor; g.fill(); if (w) { g.strokeStyle = O; g.lineWidth = w; g.stroke(); } };
const tunica = (g, cor, cinto, barra) => { poli(g, [[36, 196], [128, 196], [142, 256], [22, 256]], cor); g.fillStyle = cinto; g.fillRect(33, 212, 98, 9); if (barra) { g.fillStyle = barra; g.fillRect(25, 245, 114, 7); } };
const avental = (g, cor) => { poli(g, [[58, 200], [112, 200], [118, 250], [52, 250]], cor, 4); };
const TRAJES = {
  bobo(g) { tunica(g, '#c83a4a', '#ffd23a'); g.fillStyle = '#3a6ac8'; g.fillRect(84, 224, 50, 28); poli(g, [[18, 84], [4, 26], [54, 58]], '#c83a4a'); poli(g, [[50, 62], [82, 4], [114, 62]], '#ffd23a'); poli(g, [[110, 58], [158, 24], [146, 86]], '#3a6ac8'); poli(g, [[16, 78], [148, 78], [146, 94], [18, 94]], '#f4ecd8', 4); bola(g, 7, 26, 7, '#ffe070'); bola(g, 82, 8, 7, '#ffe070'); bola(g, 153, 25, 7, '#ffe070'); },
  guarda(g) { tunica(g, '#8a8e9c', '#4a2a18', '#c8ccd8'); poli(g, [[14, 98], [20, 48], [82, 6], [144, 48], [150, 98]], '#a8aebc'); g.fillStyle = '#6a7080'; g.fillRect(12, 88, 140, 9); poli(g, [[74, 60], [90, 60], [88, 128], [76, 128]], '#8a90a0', 4); poli(g, [[78, 10], [82, -2], [98, 2], [90, 20]], '#c83a3a', 3); },
  monge(g) { tunica(g, '#6a4a32', '#d8c8a0'); g.beginPath(); g.arc(C, 137, R0 + 12, Math.PI * .92, Math.PI * 2.08); g.arc(C, 142, R0 - 8, Math.PI * 2.03, Math.PI * .97, true); g.closePath(); g.fillStyle = '#7a563a'; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); poli(g, [[60, 62], [82, 30], [104, 62]], '#7a563a'); },
  padeira(g) { tunica(g, '#c88a4a', '#8a5a2a'); avental(g, '#f8f2e4'); for (const [x, y, r] of [[48, 44, 22], [82, 32, 25], [116, 44, 22]]) bola(g, x, y, r, '#fff8ea'); poli(g, [[30, 54], [134, 54], [138, 84], [26, 84]], '#fff8ea'); },
  bardo(g) { tunica(g, '#3a8a5a', '#ffd23a', '#a8e0a0'); poli(g, [[8, 86], [40, 46], [128, 40], [156, 80]], '#2a6a44'); g.beginPath(); g.moveTo(120, 48); g.quadraticCurveTo(150, 4, 108, 2); g.quadraticCurveTo(126, 24, 106, 44); g.closePath(); g.fillStyle = '#ff6a5a'; g.fill(); g.strokeStyle = O; g.lineWidth = 4; g.stroke(); g.save(); g.translate(98, 214); g.rotate(-.55); g.beginPath(); g.ellipse(0, 0, 32, 23, 0, 0, 7); g.fillStyle = '#c8843a'; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); bola(g, 0, 0, 7, '#3a1a0a', 0); g.fillStyle = '#6a3a1a'; g.fillRect(26, -5, 44, 10); g.strokeRect(26, -5, 44, 10); g.restore(); },
  dama(g) { tunica(g, '#8a5ac8', '#ffe070', '#d8b8ff'); poli(g, [[44, 76], [94, -4], [122, 76]], '#b88af0'); g.fillStyle = 'rgba(255,240,255,.75)'; g.beginPath(); g.moveTo(94, 0); g.quadraticCurveTo(168, 40, 150, 170); g.quadraticCurveTo(140, 90, 98, 20); g.fill(); poli(g, [[32, 72], [132, 72], [134, 86], [30, 86]], '#ffe070', 4); },
  ferreiro(g) { tunica(g, '#5a5a66', '#2a1a10'); avental(g, '#6a3a1e'); poli(g, [[16, 92], [26, 58], [82, 42], [138, 58], [148, 92]], '#8a2a22'); poli(g, [[140, 60], [160, 44], [158, 78]], '#8a2a22', 4); g.save(); g.translate(28, 178); g.rotate(-.5); g.fillStyle = '#7a4a24'; g.fillRect(-4, -8, 8, 60); g.strokeStyle = O; g.lineWidth = 3; g.strokeRect(-4, -8, 8, 60); g.fillStyle = '#9aa0b0'; g.fillRect(-20, -28, 40, 22); g.strokeRect(-20, -28, 40, 22); g.restore(); },
  rei(g) { tunica(g, '#a83248', '#ffd23a', '#fff4e0'); poli(g, [[24, 88], [14, 30], [48, 58], [66, 14], [84, 54], [104, 14], [120, 58], [152, 30], [140, 88]], '#d8a860'); g.strokeStyle = 'rgba(90,50,20,.6)'; g.lineWidth = 2; for (let x = 34; x < 136; x += 12) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x, 84); g.stroke(); } bola(g, 66, 70, 5, '#e84a4a', 2); bola(g, 104, 70, 5, '#4a8ae8', 2); },
  campones(g) { tunica(g, '#8a7a4a', '#5a3a1a'); g.beginPath(); g.ellipse(C, 78, 78, 15, 0, 0, 7); g.fillStyle = '#e0c06a'; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); poli(g, [[42, 74], [56, 30], [108, 30], [122, 74]], '#e8cc7a'); g.fillStyle = '#a83a2a'; g.fillRect(45, 60, 74, 10); },
  touca(g) { tunica(g, '#5a7ab8', '#f4ecd8', '#a8c0e8'); avental(g, '#f4ecd8'); g.beginPath(); g.arc(C, 112, 70, Math.PI * 1.04, Math.PI * 1.96); g.closePath(); g.fillStyle = '#fff6e4'; g.fill(); g.strokeStyle = O; g.lineWidth = 5; g.stroke(); poli(g, [[10, 98], [154, 98], [150, 112], [14, 112]], '#e8dcc4', 4); },
};
// a figura vestida: plano 2D que olha pra você. Devolve o grupo (a sola fica no chão)
function veste(E, traje, alt) {
  const THREE = E.THREE, ci = E.clubImg('acerolito'), c = document.createElement('canvas'); c.width = ci.W; c.height = ci.H; const tex = E.texFrom(c);
  const pronto = ci.ready.then(() => {
    const g = c.getContext('2d'); g.drawImage(ci.img, 0, 0); g.clearRect(0, 0, ci.W, 92);   // tira a cartola e refaz o topo da cabeça
    g.save(); g.beginPath(); g.rect(0, 0, ci.W, 93); g.clip(); bola(g, C, 137, R0, '#f2c230', 7.5); g.restore();
    TRAJES[traje](g); tex.needsUpdate = true; return c;
  });
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.PlaneGeometry(alt * ci.aspect, alt), E.basic({ map: tex, transparent: true, alphaTest: .5, side: THREE.DoubleSide })); m.position.y = alt / 2 - alt * .02; g.add(m);
  g.userData.semGorro = true; g.userData.figura = m; return { g, m, pronto };
}

export function criaVila(E, L, Z) {
  const { THREE } = E, S = E.state, P = E.player, U = Math.random, V3 = THREE.Vector3;
  const N = [], W = { parado: 0, npcs: N, mudancas: 0, calmo: [] }, F = S.flags.sonhoV = S.flags.sonhoV || {};
  let falando = null;

  /* ---------------- morador ---------------- */
  // o: { nome, traje, x, z, alt, falas: [[linhas], [linhas]...], anda: [[x,z]...], faz: fn(npc, dt, t) }
  function morador(A, o) {
    const alt = o.alt || 1.25, v = veste(E, o.traje, alt), y = A.ground(o.x, o.z), n = { o, g: v.g, A, x: o.x, z: o.z, y, ph: U() * 6, i: 1, vez: 0, espera: 0, conhece: 0 };
    v.g.position.set(o.x, y, o.z); A.g.add(v.g); v.pronto.then(c => { E.retrato && E.retrato.registra(o.nome, c, { cor: COR }); });
    if (!o.anda) E.circle(o.x + A.ox, o.z, .3);   // quem caminha não trava ninguém: dá licença
    E.interact(E.hitbox(1, alt + .3, 1, 0, alt / 2, 0, v.g), { npc: 'sonho', label: () => S.dlg || W.parado > 0 ? '' : '[E] ' + (o.rotulo || 'Falar'), act: async () => {
      if (S.dlg || falando) return; falando = n; F.falou = 1; const f = o.falas[Math.min(n.vez, o.falas.length - 1)]; n.vez = n.vez + 1 < o.falas.length ? n.vez + 1 : o.volta ?? o.falas.length - 1;
      try { await E.conversa(f.map(l => typeof l === 'string' ? [o.nome, l, COR] : l)); o.depois && o.depois(n.vez); } finally { falando = null; } } });
    A.anima((dt, t) => {
      const j = A.jogador(); v.g.rotation.y = Math.atan2(j.x - v.g.position.x, j.z - v.g.position.z);
      if (W.parado > 0) { v.m.position.y = alt / 2 - alt * .02; return; }
      const d = Math.hypot(j.x - v.g.position.x, j.z - v.g.position.z);
      if (o.anda && falando !== n && d > 1.5) {
        if (n.espera > 0) n.espera -= dt; else { const q = o.anda[n.i], dx = q[0] - n.x, dz = q[1] - n.z, l = Math.hypot(dx, dz), s = (o.vel || .75) * dt; if (l < s) { n.i = (n.i + 1) % o.anda.length; n.espera = .6 + U() * 2; } else { n.x += dx / l * s; n.z += dz / l * s; } }
        const yy = A.ground(n.x, n.z); v.g.position.set(n.x, yy + (n.espera > 0 ? 0 : Math.abs(Math.sin(t * 7 + n.ph)) * .07), n.z); v.m.rotation.z = n.espera > 0 ? 0 : Math.sin(t * 7 + n.ph) * .06;
      } else if (o.anda && d < .85 && falando !== n) { n.x += (n.x - j.x) / (d || 1) * dt * 1.6; n.z += (n.z - j.z) / (d || 1) * dt * 1.6; v.g.position.set(n.x, A.ground(n.x, n.z), n.z);
      } else if (!o.faz) v.m.position.y = alt / 2 - alt * .02 + Math.max(0, Math.sin(t * 2.2 + n.ph)) * .03;
      o.faz && o.faz(n, dt, t, d);
      if (o.chama && d < 5 && !n.chamou && !S.dlg) { n.chamou = 1; E.say(o.nome + ': ' + o.chama, 3, 'npc'); }
    });
    N.push(n); return n;
  }
  // dois moradores proseando: as falas soltas aparecem na legenda quando você passa perto
  function prosa(A, a, b, linhas) { let t = 2, k = 0; A.anima(dt => { if (W.parado > 0 || S.dlg || S.cine || falando) return; const j = A.jogador(); if (Math.hypot(j.x - a.x, j.z - a.z) > 6.5) return; t -= dt; if (t > 0) return; t = 4.6; const [q, txt] = linhas[k++ % linhas.length]; E.say((q ? b : a).o.nome + ': ' + txt, 3.8, 'npc'); }); }
  const nota = (f, x, z, v = .035) => { E.pan(new V3(x, 1, z)); E.tone(f, .42, v, 'triangle'); };
  const MODA = [392, 440, 494, 587, 494, 440, 392, 330, 392, 494, 440, 392];
  const toca = (n, dt, t, d) => { n.m = (n.m ?? 0) - dt; n.g.userData.figura.rotation.z = Math.sin(t * 3.2) * .07; if (n.m <= 0) { n.m = .36; n.k = ((n.k ?? -1) + 1) % MODA.length; if (d < 15 && !S.dlg) nota(MODA[n.k], n.x + n.A.ox, n.z, .05 * (1 - d / 16)); if (d < 15) solta(n); } };
  const notas = []; function solta(n) { let m = notas.find(q => q.userData.t > 1); if (!m) { if (notas.length > 9) return; m = new THREE.Mesh(new THREE.OctahedronGeometry(.07, 0), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, fog: false })); m.userData.t = 9; n.A.g.add(m); notas.push(m); n.A.anima(dt => { const u = m.userData; if (u.t > 1) { m.visible = false; return; } u.t += dt * .7; m.visible = true; m.position.y += dt * .9; m.position.x += Math.sin(u.t * 9) * dt * .5; m.material.opacity = 1 - u.t; }); } if (m.parent !== n.A.g) return; m.userData.t = 0; m.position.set(n.x + (U() - .5) * .5, n.y + 1.3, n.z); }
  const martela = (n, dt, t, d) => { const k = (t * 1.1) % 1, m = n.g.userData.figura; m.rotation.z = k < .25 ? k * 1.1 : .28 - (k - .25) * .37; if (k < (n.ult || 0) && d < 14 && !S.dlg) { E.pan(new V3(n.x + n.A.ox, 1, n.z)); E.tone(1250, .12, .035 * (1 - d / 15), 'square', null, 0, 0, 900); } n.ult = k; };
  const varre = (n, dt, t) => { n.g.userData.figura.rotation.z = Math.sin(t * 4) * .1; };

  /* ---------------- o que muda quando você não olha ---------------- */
  // troca() roda só depois que a pessoa VIU a coisa e virou o rosto por um tempo
  function discreto(A, x, z, troca, { cd = 7, longe = 30 } = {}) {
    let visto = false, fora = 0, t = 0;
    A.anima(dt => { t += dt; const j = A.jogador(), dx = x() - j.x, dz = z() - j.z, d = Math.hypot(dx, dz), dot = (-Math.sin(P.yaw) * dx - Math.cos(P.yaw) * dz) / (d || 1);
      if (dot > .55 && d < longe) { visto = true; fora = 0; } else if (dot < .15 && d > 1.8) fora += dt; else fora = 0;
      if (visto && fora > .7 && t > cd) { visto = false; t = 0; fora = 0; troca(); W.mudancas++; } });
  }

  /* ---------------- interiores ---------------- */
  const I = criaInteriores(E, L, { x0: 300, z0: 300, ponto: (obj, label, fn) => E.interact(obj, { label: () => S.dlg ? '' : '[E] ' + label(), act: () => { if (!S.dlg) fn(); } }),
    aoEntrar: R => { W.fora = { f: E.scene.fog, b: E.scene.background }; E.scene.fog = new THREE.FogExp2(R.nevoa ?? 0x1a120c, .02); E.scene.background = new THREE.Color(R.ceu ?? 0x0a0806); R.ao && R.ao(); },
    aoSair: () => { if (W.fora) { E.scene.fog = W.fora.f; E.scene.background = W.fora.b; W.fora = null; } } });
  W.I = I;
  const naSala = (R, w, h, d, x, y, z, rot, fn) => E.interact(R.hit(w, h, d, x, y, z), { label: () => S.dlg ? '' : '[E] ' + (typeof rot === 'function' ? rot() : rot), act: () => { if (!S.dlg) fn(); } });
  const voce = t => ['VOCÊ', t];
  // um morador dentro de uma sala (o trecho "A" de mentira: chão reto, deslocamento zero)
  const Asala = A => ({ ...A, g: L.group, ox: 0, ground: () => 0, jogador: () => ({ x: P.pos.x, z: P.pos.z }) });
  function porta(A, casa, R, label, cor, o = {}) {
    const d = 1.5, ry = casa.rotation.y, x = casa.position.x + Math.sin(ry) * d + A.ox, z = casa.position.z + Math.cos(ry) * d, b = I.batente({ cor }); b.g.position.set(x + Math.sin(ry) * .05, 0, z + Math.cos(ry) * .05); b.g.rotation.y = ry; E.add(b.g);
    const l = new THREE.Mesh(new THREE.OctahedronGeometry(.13, 0), new THREE.MeshBasicMaterial({ color: 0xffe080, fog: false })); l.position.set(x + Math.sin(ry) * .35, 2.45, z + Math.cos(ry) * .35); E.add(l);
    const f = { x: x + Math.sin(ry) * .5, z: z + Math.cos(ry) * .5, yaw: ry }; W.calmo.push([f.x + Math.sin(ry), f.z + Math.cos(ry), 1.8]); if (R) I.porta(R, f, label, { visual: b, ...o }); return { ...f, b };
  }

  /* ==================================================== 1 · A VILA DO SOL ==================================================== */
  W.monta = [A => {
    const casas = (A.trecho.casas || []).slice(), perto = (x, z) => { const k = casas.reduce((m, c, i) => Math.hypot(c.position.x - x, c.position.z - z) < Math.hypot(casas[m].position.x - x, casas[m].position.z - z) ? i : m, 0); return casas.splice(k, 1)[0]; };
    const cPad = perto(-5.2, 4 - 6.4), cCos = perto(5.6, 4 - 2.4 - 6.4), cTeto = perto(-5.4, -15), cFim = perto(5.2, -30), cSol = perto(-5.2, -34);

    // a padaria: o pão sai do forno já mordido
    const pad = I.sala('padaria', { w: 7.4, d: 6, parede: '#e8c890', parede2: '#d8b070', papel: 'bola', piso: '#8a5a34' });
    porta(A, cPad, pad, 'Entrar na padaria', '#8a4a24');
    pad.caixa(2, 1.7, 1.2, E.lam({ color: 0x9a5a44 }), pad.cx - 2.3, .85, pad.cz - 2.3); const fogo = pad.objeto(new THREE.PlaneGeometry(1, .6), E.basic({ color: 0xff8a2a }), -2.3, .8, -1.68); A.anima((dt, t) => { fogo.scale.y = 1 + Math.sin(t * 11) * .12; });
    pad.mesa(1.2, -1.2, { w: 2.4, d: .9 }); const paes = [0, 1, 2, 3].map(i => { const p = pad.objeto(new THREE.SphereGeometry(.2, 8, 5), 0xd8963a, .35 + i * .55, .95, -1.2); p.scale.set(1.3, .7, .9); return p; }); pad.estante(-3.1, .6, { rot: Math.PI / 2, w: 1.6, livros: false }); pad.janela('l', -.4, '#ffb868'); pad.planta(3, 2.1);
    morador(Asala(A), { nome: 'PADEIRA', traje: 'padeira', x: pad.cx - .6, z: pad.cz - 1.7, faz: varre, falas: [
      ['Chegou cedo! Você só vinha buscar esse pão ontem.', voce('Eu nunca estive aqui.'), 'Foi o que você disse da outra vez. Com a mesma cara.'],
      ['O forno acende sozinho quando alguém lembra da avó. Hoje está quente, então alguém lembrou bastante.'],
      ['Leva um pão. Já vem mordido, pra você não precisar decidir por onde começar.']], volta: 1 });
    naSala(pad, 2.4, .7, .9, 1.2, 1, -1.2, 'Pegar um pão', () => { const p = paes.find(q => q.visible && !q.userData.sobe); if (!p) return E.say('(A mesa está vazia. Tem cheiro de pão quente mesmo assim.)', 3); p.userData.sobe = 1; E.sfx.pick(); E.tone(660, .6, .04, 'sine', null, 0, 0, 990); A.anima(dt => { if (p.position.y < 3.2) { p.position.y += dt * .8; p.rotation.y += dt * 2; } else p.visible = false; }); E.say('(O pão saiu voando devagar, como balão. Ninguém achou estranho.)', 3.5); });

    // a costureira: costura o mapa de uma cidade que não existe aqui
    const cos = I.sala('costura', { w: 7, d: 6, parede: '#c8b8e0', parede2: '#a898d0', piso: '#5a4a6a', luz: 0xe8d0ff });
    porta(A, cCos, cos, 'Entrar na casa da costureira', '#4a5a9a');
    const cama = cos.cama(-2.4, -1.6, { coberta: 0x6a5ab8 }); A.anima((dt, t) => { cama.position.y = .35 + Math.sin(t * .8) * .12; cama.rotation.z = Math.sin(t * .6) * .04; });
    cos.mesa(1.4, -1.7, { w: 2, d: .9 }); cos.naParede('n', 1.4, 1.75, 1.9, 1.15, E.canvasTex(76, 46, g => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 76, 46); g.strokeStyle = '#a83a4a'; g.lineWidth = 2; g.setLineDash([3, 2]); g.beginPath(); g.arc(38, 23, 9, 0, 7); g.stroke(); for (let a = 0; a < 6; a++) { g.beginPath(); g.moveTo(38 + Math.cos(a * 1.05) * 10, 23 + Math.sin(a * 1.05) * 10); g.lineTo(38 + Math.cos(a * 1.05) * 44, 23 + Math.sin(a * 1.05) * 30); g.stroke(); } })); cos.bau(2.8, 1.6, -Math.PI / 2, 0x5a4a8a); cos.cadeira(.2, -.7, 2.6);
    morador(Asala(A), { nome: 'COSTUREIRA', traje: 'touca', x: cos.cx + 1.4, z: cos.cz - .6, faz: varre, falas: [
      ['Fica parado, que eu estou terminando a rua da sua casa.', voce('A rua?'), 'Falta a ladeira. Você ainda não se perdeu nela.'],
      ['É uma praça redonda. Todo mundo dá a volta e chega no mesmo lugar. Eu nunca fui. Você também não. Ainda.'],
      ['Se a linha arrebentar, a cidade acaba ali. Aconteceu com a do norte.']], volta: 1 });
    naSala(cos, .9, .8, .6, 2.8, .4, 1.6, 'Abrir o baú', () => { E.sfx.creak(); E.conversa([voce('(Dentro do baú tem outro baú. Dentro dele, o barulho de alguém abrindo um baú.)')]); });

    // a casa de cabeça pra baixo: os móveis moram no teto, e o armário dá numa praia
    const teto = I.sala('avesso', { w: 7.4, d: 6.4, h: 3.2, parede: '#a8c0a0', parede2: '#8aa888', piso: '#3a2a20', teto: 0x7a5434, luz: 0xd8ffd0 });
    porta(A, cTeto, teto, 'Entrar na casa torta', '#2a6a4a');
    { const w = teto.abs(0, 0), g = new THREE.Group(); g.position.set(w.x, 3.2, w.z); g.rotation.z = Math.PI; E.add(g); const m = c => E.lam({ color: c }); const cx = (a, b, c, cor, x, y, z) => { const q = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), m(cor)); q.position.set(x, y, z); g.add(q); return q; };
      cx(1.8, .08, 1, 0x8a5a32, 1.4, .75, -.6); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) cx(.07, .75, .07, 0x8a5a32, 1.4 + a * .8, .37, -.6 + b * .4); cx(1.1, .4, 2, 0x6a3a22, -2.2, .2, -1); cx(1.06, .2, 1.9, 0xe8a0b0, -2.2, .5, -1); const v = cx(.2, .3, .2, 0x4a8ac8, 1.4, .94, -.6); A.anima((dt, t) => { v.position.y = .94 + Math.abs(Math.sin(t * 2)) * .06; });
      const chaoL = teto.objeto(new THREE.SphereGeometry(.16, 8, 6), E.basic({ color: 0xfff0c0 }), 0, .18, .2); chaoL.scale.y = 1.3; }
    morador(Asala(A), { nome: 'MORADOR DO TETO', traje: 'campones', x: teto.cx + 1.8, z: teto.cz + .4, falas: [
      ['Cuidado com o lustre. Ele nasceu no chão e tem orgulho disso.', voce('Os seus móveis estão no teto.'), 'Não. Você é que entrou de cabeça pra cima.'],
      ['O armário? Era pra guardar casaco. Aí um dia alguém pendurou o mar.']] });
    // o armário → a praia de dentro
    const praia = I.sala('praia', { w: 11, d: 9, h: 5.5, parede: '#1a2a6a', parede2: '#f8f0c0', papel: 'bola', piso: '#d8b888', piso2: '#c8a878', teto: 0x0a1040, luz: 0xc8d8ff, forca: 16, rodape: 0x1a2a6a }); praia.nevoa = 0x101a4a; praia.ceu = 0x0a1040;
    porta(A, cSol, praia, 'Entrar na casa que respira', '#3a6ac8');   // a praia sai por aqui, do outro lado da vila
    { teto.estante(-2.9, .9, { rot: Math.PI / 2, w: 1.3, h: 2.1, livros: false }); const l = teto.objeto(new THREE.PlaneGeometry(1.1, 1.8), new THREE.MeshBasicMaterial({ color: 0x4a7aff, fog: false }), -2.72, 1.05, .9); l.rotation.y = Math.PI / 2; A.anima((dt, t) => { l.material.color.setHSL(.62, .9, .5 + Math.sin(t * 1.7) * .1); }); }
    naSala(teto, .8, 2, 1.3, -2.6, 1.05, .9, 'Abrir o armário', () => { E.noiseHit(1.4, .12, 900); I.vai(praia, 0, 2.4, 0); E.later(1.4, () => E.say('(Atrás dos casacos tem uma praia. A areia está morna, como se fosse de tarde.)', 4)); });
    { praia.objeto(new THREE.CircleGeometry(.9, 22), new THREE.MeshBasicMaterial({ color: 0xfff4d0, fog: false }), 2.4, 3.6, -4.4); const mar = praia.objeto(new THREE.PlaneGeometry(11, 3.2), new THREE.MeshBasicMaterial({ color: 0x2a5ac8 }), 0, .03, -2.9); mar.rotation.x = -Math.PI / 2; const esp = praia.objeto(new THREE.PlaneGeometry(11, .14), E.basic({ color: 0xe8f4ff }), 0, .04, -1.3); esp.rotation.x = -Math.PI / 2; const q = praia.abs(0, 0); A.anima((dt, t) => { esp.position.z = q.z - 1.3 + Math.sin(t * .8) * .22; }); E.solid(q.x - 5.5, q.x + 5.5, q.z - 4.5, q.z - 1.7);
      praia.objeto(new THREE.ConeGeometry(1.1, .5, 9), 0xe84a5a, -2.6, 1.9, .4); praia.objeto(new THREE.CylinderGeometry(.03, .03, 1.9, 5), 0xf4ecd8, -2.6, .95, .4); E.circle(q.x - 2.6, q.z + .4, .15); }
    naSala(praia, 1.4, .8, 1.2, -1.6, .4, .6, 'Toalha com o seu nome', () => E.conversa([voce('(Uma toalha estendida, com o meu nome bordado. Tem a marca de alguém que acabou de levantar.)'), voce('(A marca é do meu tamanho.)')]));
    naSala(praia, 6, .8, .5, 0, .4, -1.6, 'Molhar a mão', () => { E.noiseHit(1, .1, 700); E.say('(A água está seca. Mas a minha mão saiu molhada.)', 3.2); });

    // a porta sozinha no meio do mato: dá na sala de 1997, e a saída é na outra ponta da vila
    const s97 = I.sala('casa97', { w: 6.4, d: 5.6, parede: '#d8c8a0', parede2: '#c8b488', piso: '#6a4a30', luz: 0xffc890, forca: 7 });
    const volta = porta(A, cFim, null, '', '#8a3a2a'); { const b = I.batente({ cor: '#c83a4a', zb: -.12 }); b.g.position.set(-10.4 + A.ox, 0, -9.4); b.g.rotation.y = Math.PI / 2 - .25; E.add(b.g); A.bloco(-10.9, -9.3, .35); W.calmo.push([-9.5 + A.ox, -9.5, 2.4]); I.porta(s97, { x: -9.95 + A.ox, z: -9.5, yaw: Math.PI / 2 - .25 }, 'Uma porta sem casa', { visual: b, volta, aoSair: () => { volta.b.toca(0, 1); E.later(1, () => E.say('(Entrei por uma porta no meio do mato. Saí pela porta de uma casa, do outro lado da vila.)', 4.2)); } }); }
    E.interact(E.hitbox(1.2, 2.1, .5, volta.x, 1.05, volta.z), { label: () => S.dlg ? '' : '[E] Bater na porta', act: () => { E.noiseHit(.06, .3, 500); E.later(.22, () => E.noiseHit(.06, .3, 500)); E.later(1.1, () => { E.noiseHit(.06, .2, 380); E.later(.2, () => E.noiseHit(.06, .2, 380)); }); E.later(1.6, () => E.say('(Bati duas vezes. De dentro, alguém bateu duas vezes de volta.)', 3.6)); } });
    { const cv = document.createElement('canvas'); cv.width = 32; cv.height = 24; const g = cv.getContext('2d'), tx = E.texFrom(cv); s97.caixa(1.3, .5, .6, E.lam({ color: 0x4a3020 }), s97.cx, .25, s97.cz - 2.2); s97.caixa(.95, .75, .6, E.lam({ color: 0x2a2420 }), s97.cx, .9, s97.cz - 2.25); s97.objeto(new THREE.PlaneGeometry(.72, .54), E.basic({ map: tx, fog: false }), 0, .92, -1.94); let k = 0; A.anima(dt => { k -= dt; if (k > 0 || I.dentro() !== s97) return; k = .07; for (let y = 0; y < 24; y++) for (let x = 0; x < 32; x++) { const v = U() * 200 | 0; g.fillStyle = `rgb(${v},${v},${v + 20})`; g.fillRect(x, y, 1, 1); } if (F.tv) { g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(13, 8, 6, 13); g.beginPath(); g.arc(16, 7, 3.2, 0, 7); g.fill(); } tx.needsUpdate = true; }); }
    s97.tapete(0, .3, 2.6, 1.8, g => { g.fillStyle = '#8a3a3a'; g.fillRect(0, 0, 32, 32); g.strokeStyle = '#e8c890'; g.lineWidth = 2; g.strokeRect(3, 3, 26, 26); }); s97.cadeira(0, .5, Math.PI); s97.estante(2.6, -1.2, { rot: -Math.PI / 2, w: 1.4 }); s97.janela('o', -.6, '#0a0a18');
    naSala(s97, 1.1, .9, .8, 0, .95, -2.1, 'Olhar a TV', () => { F.tv = 1; E.whistle(.03, { pitch: .8 }); E.conversa([voce('(É a sala da casa. A TV, o tapete, a cadeira. Só que a janela está pintada na parede.)'), voce('(Na tela tem alguém de costas, olhando uma TV. Eu levantei o braço. Ele também.)')]); });

    /* ---- a rua ---- */
    const a = morador(A, { nome: 'LAVRADOR', traje: 'campones', x: -3.3, z: -8.2, falas: [
      ['Plantei três relógios ali atrás. Só um pegou.', voce('E que horas ele dá?'), 'Dá abóbora.'], ['Você veio pelo caminho novo ou pelo caminho que ainda vão fazer?'], ['Se passar pela sua casa de infância, avisa que a janela ficou aberta.']], volta: 1 });
    const b = morador(A, { nome: 'DAMA DO VÉU', traje: 'dama', alt: 1.35, x: -2.5, z: -9.2, falas: [
      ['Você cresceu. Da última vez era do tamanho de uma chave.', voce('A gente se conhece?'), 'Não. Mas eu costurei o seu aniversário.'], ['Eu espero uma carruagem. Ela já passou, então deve estar chegando.'], ['Não acorde o sol antes de se despedir dele. É falta de educação.']], volta: 1 });
    prosa(A, a, b, [[0, 'Ontem choveu escada de novo.'], [1, 'Subindo ou descendo?'], [0, 'Descendo. Perdi o telhado.'], [1, 'Que pena. Era um telhado tão educado.'], [0, 'Dizem que a terça-feira se mudou.'], [1, 'Pra perto do rio. A quinta foi atrás.']]);
    morador(A, { nome: 'BARDO', traje: 'bardo', alt: 1.35, x: 3.1, z: -21.4, faz: toca, falas: [
      ['Esta música é sobre você. Ainda não sei o final, então repito o meio.'], ['Em Naviraí ela faz sucesso.', voce('Você já foi a Naviraí?'), 'Que nome bonito. Acabei de inventar?'], ['Se ouvir um assobio no refrão, não fui eu. Eu nem sei assobiar.']], volta: 1 });
    morador(A, { nome: 'GUARDA DA RUA', traje: 'guarda', alt: 1.3, x: 2, z: -11, anda: [[2, -11], [1.9, -3.2], [2.4, -16.5]], falas: [
      ['Alto lá! Pode passar.', voce('...Obrigado?'), 'Não há de quê. É que se eu não falar, a rua dorme.'], ['Vigio esta rua faz sessenta e sete noites. Todas foram hoje.'], ['Você estava aqui no incêndio. Carregou três baldes. Ah, não aconteceu ainda? Então finge que eu não falei.']], volta: 1 });
    morador(A, { nome: 'FERREIRO', traje: 'ferreiro', x: -2.9, z: -25.6, faz: martela, falas: [
      ['Estou fazendo uma chave pra uma porta que ainda está nascendo.'], ['Aquela vermelha, no meio do mato, já nasceu sem casa. Coitada. Bate nela, ela gosta.', voce('E aonde ela vai dar?'), 'Onde você já esteve sentado.'], ['Ferro bom é o que sonha com sino.']], volta: 1 });
    { const x = -2.1, z = -25.2, m = new THREE.Mesh(new THREE.BoxGeometry(.6, .5, .4), Z.solido('#3a3a46')); m.position.set(x, .3, z); A.g.add(m); A.bloco(x, z, .35); }
    morador(A, { nome: 'BOBO DA CORTE', traje: 'bobo', x: 2.5, z: 3.6, chama: 'Ei! Você! O de sempre?', rotulo: 'Falar com o Bobo', falas: [
      ['Vai andando ou vai de barril?', voce('De barril?'), 'Entra nesse aí. Ele cospe você no próximo, que cospe no outro, até o portal. É assim que a gente vai trabalhar.'], ['Os amarelos balançam: espera a mira ficar verde. Os vermelhos têm pressa e vão sozinhos.'], ['Quer passear? Desce em qualquer barril. A vila não sai do lugar. Quase nunca.'], ['Eu caí uma vez. A nuvem me devolveu com um bilhete: “tente de novo, com mais joelho”.']], volta: 1 });
    morador(A, { nome: 'VIGIA DO SOL', traje: 'monge', x: -1.9, z: -33.2, faz: (n, dt, t) => { n.g.userData.figura.rotation.z = Math.sin(t * .7) * .05; }, falas: [
      ['Fala baixo. Ele abriu um olho.', voce('O sol sempre teve rosto?'), 'Só quando alguém está olhando. Antes de você chegar era um queijo.'], ['Quando ele acordar de vez, a gente some. Não é triste. A gente também dorme bem.'], ['Você já me perguntou isso, naquela escada. Eu respondi igual.']], volta: 1 });
    // o sino: a vila inteira para e olha pra você
    { const g = new THREE.Group(); g.position.set(2.75, 0, -26.4); A.g.add(g); for (const s of [-.45, .45]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 2, .1), Z.solido('#3a2418')); p.position.set(0, 1, s); g.add(p); } const v = new THREE.Mesh(new THREE.BoxGeometry(.14, .12, 1.2), Z.solido('#3a2418')); v.position.y = 2; g.add(v); const s = new THREE.Mesh(new THREE.CylinderGeometry(.12, .3, .45, 9), Z.solido('#d8a840', { emissive: new THREE.Color('#3a2808') })); s.position.y = 1.62; g.add(s); A.bloco(2.75, -26.4, .4); let k = 0; A.anima((dt, t) => { k = Math.max(0, k - dt * .4); s.rotation.x = Math.sin(t * 9) * k; });
      A.interage(1, 2, 1.3, 2.75, 1.4, -26.4, 'Tocar o sino', () => { if (W.parado > 0) return; k = .9; W.parado = 4.4; [523, 1046, 1568].forEach((f, i) => E.tone(f, 2.6 - i * .6, .06 / (i + 1), 'sine')); E.later(1.2, () => E.say('(A vila inteira parou. Todo mundo está olhando pra mim.)', 2.8)); E.later(4.6, () => E.say('GUARDA DA RUA: Sino? Que sino?', 2.6, 'npc')); }); }
    // a galinha que não é bem uma galinha
    { const g = new THREE.Group(); g.position.set(-2.8, 0, -16.6); A.g.add(g); const c = new THREE.Mesh(new THREE.SphereGeometry(.24, 9, 7), Z.solido('#f8f0e0')); c.scale.set(1, .9, 1.25); c.position.y = .3; g.add(c); const h = new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), Z.solido('#f8f0e0')); h.position.set(0, .56, .24); g.add(h); const bi = new THREE.Mesh(new THREE.ConeGeometry(.05, .14, 5), Z.solido('#f0a030')); bi.rotation.x = Math.PI / 2; bi.position.set(0, .55, .4); g.add(bi); const cr = new THREE.Mesh(new THREE.BoxGeometry(.04, .1, .14), Z.solido('#d83a3a')); cr.position.set(0, .7, .22); g.add(cr); let v = 0, pul = 0; A.anima((dt, t) => { pul = Math.max(0, pul - dt); h.position.y = .56 - Math.max(0, Math.sin(t * 5)) * .14; g.position.y = Math.sin(Math.min(1, pul) * Math.PI) * .7; });
      A.interage(.9, .9, .9, -2.8, .4, -16.6, 'Galinha', () => { pul = 1; const r = [['Muu.', 130], ['Boa noite. Já pagou o pedágio?', 330], ['Eu era o prefeito.', 220], ['...Fiu fiu.', 880]][v++ % 4]; E.tone(r[1], .3, .06, 'square', null, 0, 0, r[1] * .8); if (v % 4 === 0) E.whistle(.05); E.conversa([['GALINHA', r[0], '#f8f0e0']]); }); }
    // o poço devolve pra cima
    A.interage(1.3, .7, 1.3, 4.4, 1.6, -18, 'Jogar uma moeda no poço', () => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, .03, 10), Z.luz('#ffd23a')); m.position.set(4.4, 1, -18); A.g.add(m); E.tone(1200, .12, .05, 'square'); let t = 0; A.anima(dt => { if (t > 6) { m.visible = false; return; } t += dt; m.position.y += dt * (1 + t * 1.6); m.rotation.x += dt * 9; }); E.later(1.4, () => E.say('(A moeda caiu pra cima. Lá no alto, alguma coisa agradeceu.)', 3.4)); });
    // uma casa que respira
    if (cSol) A.anima((dt, t) => { const k = 1 + Math.sin(t * .9) * .025; cSol.scale.set(k, 1 + Math.sin(t * .9 + .6) * .035, k); });
    // um cardume passa por cima dos telhados
    { const mt = Z.luz({ color: '#ffb87a', fog: true }), pe = [...Array(14)].map((_, i) => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.SphereGeometry(.3, 7, 5), mt), r = new THREE.Mesh(new THREE.ConeGeometry(.2, .36, 4), mt); c.scale.set(.5, .8, 1.4); r.rotation.x = Math.PI / 2; r.position.z = -.5; g.add(c, r); A.g.add(g); g.userData.k = i; return g; }); A.anima((dt, t) => pe.forEach(g => { const a = t * .16 - g.userData.k * .07, x = Math.sin(a) * 8.5, z = -17 + Math.cos(a) * 21; g.position.set(x, 9.6 + Math.sin(t * 1.3 + g.userData.k) * .5 + (g.userData.k % 3) * .6, z); g.rotation.y = Math.atan2(Math.cos(a) * 8.5, -Math.sin(a) * 21); g.rotation.z = Math.sin(t * 6 + g.userData.k) * .1; })); }
    // mudanças discretas: a carroça troca de lado, o retrato troca de dono, um espantalho chega mais perto
    { const g = new THREE.Group(), md = Z.solido('#6a4426'); const c = new THREE.Mesh(new THREE.BoxGeometry(1.1, .5, 1.7), md); c.position.y = .7; g.add(c); for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.CylinderGeometry(.4, .4, .1, 10), Z.solido('#3a2416')); r.rotation.z = Math.PI / 2; r.position.set(s * .62, .4, 0); g.add(r); } const f = [...Array(5)].map((_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(.2, 7, 5), Z.solido(['#e87a2a', '#d8543a', '#e8b03a'][i % 3])); m.position.set(-.3 + (i % 3) * .3, 1.05, -.5 + i * .25); g.add(m); return m; }); const lug = [[3.1, -8.9, .1], [-3.1, -11.9, -.2], [3.2, -34.4, .3]]; let k = 0, col = E.circle(0, 0, .8); const poe = () => { const [x, z, r] = lug[k]; g.position.set(x, 0, z); g.rotation.y = r; col.x = x + A.ox; col.z = z; f.forEach((m, i) => { m.visible = i <= 4 - k; }); }; poe(); A.g.add(g); discreto(A, () => g.position.x, () => g.position.z, () => { k = (k + 1) % 3; const [x, z] = lug[k], j = A.jogador(); if (Math.hypot(x - j.x, z - j.z) < 2.5) k = (k + 1) % 3; poe(); }, { cd: 9 }); }
    { const g = new THREE.Group(), md = Z.solido('#5a3a20'); const p = new THREE.Mesh(new THREE.CylinderGeometry(.06, .08, 1.8, 6), md); p.position.y = .9; const br = new THREE.Mesh(new THREE.BoxGeometry(1.4, .08, .08), md); br.position.y = 1.3; const cb = new THREE.Mesh(new THREE.SphereGeometry(.24, 9, 7), Z.solido('#e8c878')); cb.position.y = 1.85; const ch = new THREE.Mesh(new THREE.ConeGeometry(.42, .5, 8), Z.solido('#3a2a4a')); ch.position.y = 2.2; const ro = new THREE.Mesh(new THREE.ConeGeometry(.45, 1, 7), Z.solido('#8a4a5a')); ro.position.y = 1; g.add(p, br, cb, ch, ro); for (const s of [-1, 1]) { const o = new THREE.Mesh(new THREE.SphereGeometry(.035, 5, 4), Z.luz('#1a0a0a')); o.position.set(s * .09, 1.88, .22); g.add(o); } const lug = [[11.5, -3], [9.8, -9.5], [9.2, -16.4], [8.8, -22], [2.9, -36.2]]; let k = 0; const poe = () => { g.position.set(lug[k][0], 0, lug[k][1]); }; poe(); A.g.add(g); A.anima(() => { const j = A.jogador(); if (k) g.rotation.y = Math.atan2(j.x - g.position.x, j.z - g.position.z); }); discreto(A, () => g.position.x, () => g.position.z, () => { if (k < lug.length - 1) { k++; poe(); } }, { cd: 6 }); W.espantalho = () => k; }
  },
  /* ==================================================== 2 · A CIDADE DO GIGANTE ==================================================== */
  A => {
    morador(A, { nome: 'MERCADOR', traje: 'touca', x: 2.7, z: -9.6, chama: 'Vendo sombras! Usadas, mas de gente boa!', falas: [
      ['Esta aqui é sua. Você deixou cair na avenida.', voce('Que avenida?'), 'A dos postes acesos. Não se preocupe, você ainda não passou lá.'], ['Troco por um segredo. Já ouvi esse. Esse também.'], ['Sombra não se lava. Encolhe.']], volta: 1 });
    { const m = new THREE.Mesh(new THREE.BoxGeometry(1.5, .8, .7), Z.solido('#4a3a6a')); m.position.set(3.1, .4, -8.5); m.rotation.y = -.3; A.g.add(m); A.bloco(3.1, -8.5, .7); [0, 1, 2].forEach(i => { const s = new THREE.Mesh(new THREE.PlaneGeometry(.3, .7), new THREE.MeshBasicMaterial({ color: 0x04020c, transparent: true, opacity: .85, side: THREE.DoubleSide })); s.position.set(2.7 + i * .4, 1.35, -8.5); A.g.add(s); A.anima((dt, t) => { s.rotation.y = Math.sin(t * 1.2 + i) * .6; s.position.y = 1.35 + Math.sin(t * 2 + i) * .05; }); }); }
    morador(A, { nome: 'VIGIA DA TORRE', traje: 'guarda', alt: 1.3, x: -4.9, z: -25.4, falas: [
      ['Aquele ali atrás das casas? É o meu primo. Está de castigo.', voce('Ele é enorme.'), 'De perto é menor. Todo mundo é.'], ['Ele pisca quando mentem. Ontem não parou de piscar.'], ['Se ele perguntar a hora, diga que já foi.']], volta: 1 });
    morador(A, { nome: 'MONGE', traje: 'monge', x: -1.4, z: -15, anda: [[-1.4, -15], [.9, -4.4], [-2.1, -22]], vel: .55, falas: [
      ['Shhh. Estou contando os meus passos ao contrário. Faltam menos dois.'], ['Nós rezamos pra uma televisão, lá no alto. Ela nunca respondeu, mas uma vez chiou.', voce('Chiou como?'), 'Como quem ia dizer o seu nome.'], ['Boa viagem de volta, amigo. Quando você chegar, me avise que eu te esperei.']], volta: 1 });
    // o lampião que apaga e a placa que muda quando você não olha
    { const cv = document.createElement('canvas'); cv.width = 128; cv.height = 48; const tx = E.texFrom(cv), g = cv.getContext('2d'), T = [['BEM-VINDO', 'forasteiro'], ['BEM-VINDO', 'de volta'], ['JÁ VAI?', 'você nem sentou'], ['NÃO OLHE', 'pra trás agora']]; let k = 0; const pinta = () => { const t = T[k].map(s => window.I18N ? I18N.T(s) : s); g.fillStyle = '#c8b8e8'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#2a1a4a'; g.textAlign = 'center'; g.font = 'bold 18px monospace'; g.fillText(t[0], 64, 21); g.font = 'bold 12px monospace'; g.fillText(t[1], 64, 38); tx.needsUpdate = true; }; pinta(); const p = new THREE.Mesh(new THREE.BoxGeometry(.1, 1.3, .1), Z.solido('#141030')); p.position.set(2.45, .65, -2.6); A.g.add(p); const m = new THREE.Mesh(new THREE.PlaneGeometry(1.35, .5), Z.luz({ map: tx, side: THREE.DoubleSide })); m.position.set(2.42, 1.5, -2.55); m.rotation.y = -.35; A.g.add(m); A.bloco(2.45, -2.6, .2); discreto(A, () => 2.45, () => -2.6, () => { k = Math.min(T.length - 1, k + 1); pinta(); }, { cd: 4 }); }
    // uma escada que sobe pra lugar nenhum: bater nela toca uma escala
    { const md = Z.solido('#5a5a8a'); for (let i = 0; i < 9; i++) { const d = new THREE.Mesh(new THREE.BoxGeometry(1.1, .18, .4), md); d.position.set(-6.8 - i * .1, .25 + i * .5, -11 - i * .36); A.g.add(d); A.anima((dt, t) => { d.position.y = .25 + i * .5 + Math.sin(t * .9 + i * .5) * .06; }); } let t0 = -9; A.interage(1.6, 1.6, 1.2, -6.8, .8, -10.8, 'Uma escada que não encosta em nada', () => { if (L.t - t0 < 3) return; t0 = L.t; [262, 294, 330, 349, 392, 440, 494, 523, 587].forEach((f, i) => E.tone(f, .3, .05, 'triangle', null, i * .16)); E.later(2, () => E.say('(Os degraus tocaram sozinhos, um por um, como se alguém tivesse subido.)', 3.6)); }); }
  },
  /* ==================================================== 3 · A PRAIA DA LUA ==================================================== */
  A => {
    morador(A, { nome: 'PESCADOR DE LUA', traje: 'campones', x: -2.3, z: -12.6, faz: (n, dt, t) => { n.g.userData.figura.rotation.z = Math.sin(t * 1.3) * .05; }, falas: [
      ['Quase peguei. Ela mordeu a isca e devolveu.', voce('Você pesca a lua?'), 'O reflexo. A de cima é da prefeitura.'], ['Já pesquei o seu guarda-chuva. Você ainda não perdeu.'], ['Quando a maré baixar, dá pra ver a escola.']], volta: 1 });
    { const v = new THREE.Mesh(new THREE.CylinderGeometry(.02, .035, 2.6, 5), Z.solido('#8a6a3a')); v.position.set(-3, 1.5, -12.8); v.rotation.z = .85; A.g.add(v); }
    morador(A, { nome: 'DAMA DA MARÉ', traje: 'dama', alt: 1.35, x: 3, z: -17, anda: [[3, -17], [2.4, -29.5], [4.6, -22.4]], vel: .5, falas: [
      ['Deixei meus sapatos na água pra eles aprenderem a andar.'], ['Você tem o mesmo jeito de olhar do homem que mora na fita.', voce('Que homem?'), 'O que vai te emprestar um chapéu cor de caramelo. Ops. Era surpresa.'], ['O mar respira. Se ele prender o ar, corra. Hoje ele está calmo.']], volta: 1 });
    // pegadas que aparecem do seu lado quando você não olha
    { const mt = new THREE.MeshBasicMaterial({ color: 0x2a1c22, transparent: true, opacity: .6 }), pg = [...Array(12)].map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(.12, 8), mt); m.rotation.x = -Math.PI / 2; m.scale.y = 1.7; m.visible = false; A.g.add(m); return m; }); let k = 0, ult = null; A.anima(() => { const j = A.jogador(); if (!ult) ult = { ...j }; if (Math.hypot(j.x - ult.x, j.z - ult.z) < .8) return; const dx = j.x - ult.x, dz = j.z - ult.z, l = Math.hypot(dx, dz); ult = { ...j }; if (l > 3 || S.cine) return; const m = pg[k++ % 12], x = j.x - dz / l * 1.1 - dx / l * 2.2, z = j.z + dx / l * 1.1 - dz / l * 2.2; m.position.set(x, A.ground(x, z) + .035, z); m.rotation.z = Math.atan2(-dx, -dz); m.visible = true; }); let viu = 0; A.anima(dt => { if (viu > 1) return; const j = A.jogador(); if (pg.some(m => m.visible && Math.hypot(m.position.x - j.x, m.position.z - j.z) < 5 && (-Math.sin(P.yaw) * (m.position.x - j.x) - Math.cos(P.yaw) * (m.position.z - j.z)) > 1)) viu += dt; if (viu > 1) E.say('(Tem outra fileira de pegadas do lado das minhas.)', 3.4); }); }
    A.interage(1.2, 1, 1.2, 4.2, .6, -34.6, 'Concha enorme', () => { E.noiseHit(1.6, .09, 500); E.conversa([voce('(Encostei o ouvido. Não é o mar. É a minha sala, com a TV ligada.)')]); }); { const c = new THREE.Mesh(new THREE.ConeGeometry(.42, .9, 9), Z.solido('#e8c8d8', { emissive: new THREE.Color('#2a1a30') })); c.rotation.set(1.2, 0, .5); c.position.set(4.2, A.ground(4.2, -34.6) + .32, -34.6); A.g.add(c); A.bloco(4.2, -34.6, .4); }
  },
  /* ==================================================== 4 · O VALE DA LUA VERMELHA ==================================================== */
  A => {
    morador(A, { nome: 'REI DE PAPELÃO', traje: 'rei', alt: 1.4, x: 1.9, z: -12.4, chama: 'Ajoelhe-se! Ou sente. O chão está bom.', falas: [
      ['Eu mando em tudo que o dragão deixa. Hoje mando neste arbusto.', voce('E o castelo?'), 'Alugado. Só entro quando durmo.'], ['Você já foi rei aqui, sabia? Reinou uma tarde. Aboliu as segundas. Funcionou até segunda.'], ['A coroa molha quando chove. Por isso proibi a chuva. Ela não leu.']], volta: 1 });
    morador(A, { nome: 'ESCUDEIRO', traje: 'guarda', x: -4.6, z: -24.4, falas: [
      ['Se o dragão acordar, a gente pede desculpa. É o plano inteiro.'], ['O cavaleiro foi buscar ajuda e dormiu numa colina. Faz uns anos.', voce('Ninguém foi atrás?'), 'Eu fui. Dormi também. Estou lá até agora.']], volta: 0 });
    morador(A, { nome: 'JARDINEIRA', traje: 'padeira', x: 2.2, z: -31, anda: [[2.2, -31], [3.2, -26], [1.4, -36.6]], vel: .6, falas: [
      ['Rego as pedras à noite. De manhã elas estão do mesmo tamanho, mas mais felizes.'], ['Aquela porta no fim dá numa sala cheia de brinquedo.', voce('Como você sabe?'), 'Você me contou, quando voltou.'], ['Leva uma flor. Ela só murcha se você acreditar.']], volta: 1 });
    // estátuas que mudam de pose
    { const mt = Z.solido('#5a6488', { emissive: new THREE.Color('#0c1020') }); for (const [x, z, r] of [[-3.4, -5.2, .6], [3.3, -20.4, -.9]]) { const g = new THREE.Group(); g.position.set(x, A.ground(x, z), z); g.rotation.y = r; A.g.add(g); const cx = (a, b, c, px, py, pz) => { const m = new THREE.Mesh(new THREE.BoxGeometry(a, b, c), mt); m.position.set(px, py, pz); g.add(m); return m; }; cx(.8, .4, .8, 0, .2, 0); cx(.5, .9, .32, 0, .95, 0); const cab = new THREE.Mesh(new THREE.SphereGeometry(.22, 9, 7), mt); cab.position.y = 1.62; g.add(cab); const br = [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * .33, 1.32, 0); const m = new THREE.Mesh(new THREE.BoxGeometry(.14, .75, .16), mt); m.position.y = -.34; p.add(m); g.add(p); return p; }); A.bloco(x, z, .5); const POSE = [[0, 0, 0], [2.6, .2, .4], [-1.45, -1.45, 0], [2.5, 2.5, .9], [-1.5, 0, 'olha']]; let k = 0; discreto(A, () => x, () => z, () => { k = (k + 1) % POSE.length; const [a, b, c] = POSE[k]; br[0].rotation.set(a < 0 ? a : 0, 0, a > 0 ? -a : 0); br[1].rotation.set(b < 0 ? b : 0, 0, b > 0 ? b : 0); const j = A.jogador(); g.rotation.y = c === 'olha' ? Math.atan2(j.x - x, j.z - z) : r + c; }, { cd: 4 }); } }
  }];
  W.enche = (i, A) => W.monta[i](A);   // chamado pelo monta de cada trecho (sonho.js)
  W.tick = dt => { if (W.parado > 0) W.parado -= dt; };
  W.anda = (x, z) => I.anda(x, z);
  W.dica = () => { const R = I.onde(P.pos.x, P.pos.z); return R ? { text: 'Pra sair, a porta fica na parede de baixo da sala.', target: new V3(R.cx, 1.2, R.z1 - .5) } : null; };
  return W;
}
