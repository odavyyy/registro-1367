// MATAGALÉ · a vila dos Acerolitos e o Brejo das Acerolas (v2.18).
// O labirinto original continua igual; só abriu um portão no leste (casa 18,9 do MAPA) que leva:
//   1) à VILA: casas que dá pra entrar (Dona Acerolinda, Seu Ceroldo, os gêmeos DJ Cerolito e MC Acerolete,
//      Mestre Acerolius e a casa do El Rosengo, onde mora o primo El Larenjo), a fogueira, o poço dos desejos e a horta;
//   2) ao BREJO DAS ACEROLAS: pedras no lago (só as com flor aguentam), a ilha do sapo, a toca, o mirante,
//      as pedras que cantam e a gruta escondida.
// O progresso daqui fica em E.META.vila (vale pra todos os saves): acerolas douradas, segredos, atividades.
// Tudo é opcional: a história do resgate do Serjão não depende da vila.
import { terra } from './texturas.js';
import { criaInteriores } from './interiores.js';
import { criaVida } from './vida.js';
import { MATAGALE, NOVOS } from './vida-falas.js';
import { montaBiblioteca } from './biblioteca.js';
import { canvasCerolitosMan } from '../cerolitos-man.js';   // o desenho ORIGINAL do Magnific Cerolitos-Man (o mesmo dos Portões do Clubex)

export const AC = '#ffd23a';
// as regiões (mundo): o labirinto vai de x -19 a 19; a vila começa no portão leste
const ENTRADA = { x0: 17.2, x1: 27, z0: -7, z1: -5 };
const VILA = { x0: 26, x1: 55, z0: -27, z1: 12 };
const PASSA = { x0: 43.6, x1: 48.4, z0: 10, z1: 17 };
const BREJO = { x0: 36, x1: 76, z0: 15.5, z1: 46 };
const GRUTA = { x0: 75.5, x1: 86, z0: 22, z1: 31 };
const LAGO = { x: 57, z: 31, rx: 11.5, rz: 8.2 }, ILHA = { x: 60, z: 33, r: 2.5 };
const PRACA = { x: 38, z: -5 };
const em = (r, x, z, m = .3) => x > r.x0 + m && x < r.x1 - m && z > r.z0 + m && z < r.z1 - m;
const SEGREDOS = ['palito68', 'receita', 'medidor', 'fita', 'quinto', 'poco'];
const BATIDA = [0, 2, 1, 3, 2];   // a batida dos Acerolitos (os gêmeos ensinam; as pedras do brejo cantam)
const NOTAS = [262, 330, 392, 523], CORES_NOTA = [0xe84a4a, 0xf0c838, 0x4ac85a, 0x4a8ae8];

export function montaVila(E, L, ctx) {
  const { THREE, lam, basic } = E, S = E.state, { Q, occ } = ctx;
  const V = E.META.vila = Object.assign({ seg: {}, acer: {}, larenjo: 0 }, E.META.vila || {});
  V.seg = V.seg || {}; V.acer = V.acer || {};
  const salva = () => E.salvarMeta();
  // [E] em tudo daqui: a mesma trava de "falando" do Matagalé (o ponto do boné, visível nas duas dimensões)
  let falando = false;
  const livre = () => !falando && !S.dlg && !S.choosing && !S.cine;
  const ponto = (obj, label, fn, npc) => ctx.ponto(obj, () => livre() ? (typeof label === 'function' ? label() : label) : '', () => { if (!livre()) return; falando = true; Promise.resolve(fn()).finally(() => { falando = false; }); }, npc ? { npc } : {});
  const pontoI = (obj, label, fn) => ctx.ponto(obj, () => livre() ? (typeof label === 'function' ? label() : label) : '', fn);   // sem trava (portas)
  const add = o => { E.add(o); return o; };
  const caixa = (w, h, d, mat, x, y, z, solido = true) => { const m = E.box(w, h, d, mat, x, y, z, { occ: false, solid: solido }); occ.push(m); return m; };
  const quad = (w, h, tex, x, y, z, ry = 0, o = {}) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), (o.luz ? basic : lam)({ map: tex, transparent: !!o.transp, alphaTest: o.transp ? .4 : 0, side: o.dupla ? THREE.DoubleSide : THREE.FrontSide }))); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  const placa = (linhas, w = 64, h = 24, fundo = '#5a3a22', cor = '#ffe9a8') => E.canvasTex(w, h, g => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.fillStyle = cor; g.textAlign = 'center'; linhas.forEach(([t, tam], i) => { g.font = `bold ${tam || 6}px monospace`; g.fillText(t, w / 2, 8 + i * (tam || 6) * 1.25 + (h - linhas.length * (tam || 6) * 1.25) / 2); }); });
  // um Acerolito (o desenho do elenco), com um tom próprio e um nome no retrato da conversa
  const acerolito = (nome, x, z, alt = 1, tom, cor = AC) => { const a = add(E.club('acerolito', alt, tom ? { dark: tom } : {})); a.position.set(x, 0, z); a.userData.col = E.circle(x, z, .32); E.retrato.apelido(nome, 'acerolito', cor); return a; };
  const segredo = (id, txt) => {
    if (V.seg[id]) return false;
    V.seg[id] = 1; salva(); E.sfx.chime(); E.tone(988, .3, .04, 'triangle', null, .12);
    const n = SEGREDOS.filter(k => V.seg[k]).length;
    E.toast(`★ Segredo de Acerolândia<small>${txt} · ${n}/${SEGREDOS.length}</small>`);
    if (n >= SEGREDOS.length) E.conquista('acerolandia');
    return true;
  };
  const GENTE = {};   // quem mora do lado de fora e participa da vida da vila (vida.js)
  const nAcer = () => Object.keys(V.acer).length;

  /* ================= o portão leste do labirinto e o caminho ================= */
  const folhaT = ctx.folhaT, folhaM = lam({ map: folhaT });
  { // cerca viva em volta das áreas (as mesmas folhas das paredes do labirinto)
    const blocos = [];
    const linha = (x0, z0, x1, z1, gaps = []) => { const n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 2)); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n; if (gaps.some(([a, b, c, d]) => x >= a && x <= b && z >= c && z <= d)) continue; blocos.push([x, z]); } };
    linha(ENTRADA.x0 + 1, ENTRADA.z0 - 1, ENTRADA.x1, ENTRADA.z0 - 1); linha(ENTRADA.x0 + 1, ENTRADA.z1 + 1, ENTRADA.x1, ENTRADA.z1 + 1);
    linha(VILA.x0 - 1, VILA.z0 - 1, VILA.x1 + 1, VILA.z0 - 1); linha(VILA.x0 - 1, VILA.z0 - 1, VILA.x0 - 1, VILA.z1 + 1, [[-99, 99, ENTRADA.z0 - .5, ENTRADA.z1 + .5]]);
    linha(VILA.x1 + 1, VILA.z0 - 1, VILA.x1 + 1, VILA.z1 + 1); linha(VILA.x0 - 1, VILA.z1 + 1, VILA.x1 + 1, VILA.z1 + 1, [[PASSA.x0, PASSA.x1, -99, 99]]);
    linha(PASSA.x0 - 1, PASSA.z0, PASSA.x0 - 1, PASSA.z1); linha(PASSA.x1 + 1, PASSA.z0, PASSA.x1 + 1, PASSA.z1);
    linha(BREJO.x0 - 1, BREJO.z0 - 1, BREJO.x1 + 1, BREJO.z0 - 1, [[PASSA.x0 - .5, PASSA.x1 + .5, -99, 99]]); linha(BREJO.x0 - 1, BREJO.z0 - 1, BREJO.x0 - 1, BREJO.z1 + 1);
    linha(BREJO.x0 - 1, BREJO.z1 + 1, BREJO.x1 + 1, BREJO.z1 + 1); linha(BREJO.x1 + 1, BREJO.z0 - 1, BREJO.x1 + 1, BREJO.z1 + 1, [[-99, 99, GRUTA.z0 + 2, GRUTA.z1 - 2]]);
    const geo = new THREE.BoxGeometry(2.2, 3.4, 2.2), inst = new THREE.InstancedMesh(geo, folhaM, blocos.length), o = new THREE.Object3D();
    blocos.forEach(([x, z], i) => { o.position.set(x, 1.7, z); o.rotation.y = (i % 4) * Math.PI / 2; o.scale.set(1, .9 + ((i * 37) % 10) / 50, 1); o.updateMatrix(); inst.setMatrixAt(i, o.matrix); });
    inst.instanceMatrix.needsUpdate = true; inst.computeBoundingSphere(); add(inst); occ.push(inst);
    // copas por cima
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.35, 0), lam({ color: 0x1c3a20 }), Math.ceil(blocos.length / 3)); let k = 0;
    blocos.forEach(([x, z], i) => { if (i % 3) return; o.position.set(x, 3.6 + (i % 5) * .2, z); o.rotation.y = i; o.scale.setScalar(.75 + (i % 4) * .15); o.updateMatrix(); copa.setMatrixAt(k++, o.matrix); });
    copa.count = k; copa.instanceMatrix.needsUpdate = true; copa.computeBoundingSphere(); add(copa);
  }
  // chão: grama da vila e do brejo (o chão do labirinto acaba no x 29)
  { const t = E.canvasTex(96, 96, (g, w, h) => { E.speckle(g, w, h, 240, ['#2e4c24', '#4a7034', '#5a7a30', '#6a5a2a']); terra(g, w, h, { base: '#3a5a2c', manchas: ['#2e4c24', '#4a7034', '#3f6230', '#54602a'], folhas: ['#6a8a3c', '#7a6a30', '#2a4420'] }); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(30, 40);
    const c = add(new THREE.Mesh(new THREE.PlaneGeometry(64, 82), lam({ map: t }))); c.rotation.x = -Math.PI / 2; c.position.set(57, .004, 9); }
  // caminho de terra batida até a praça e dela pra cada casa
  const terraT = E.canvasTex(96, 96, (g, w, h) => { E.speckle(g, w, h, 200, ['#6a4a2e', '#8a6a44', '#5a4028', '#9a7a52']); terra(g, w, h, { base: '#7a5a3a', manchas: ['#6a4a2e', '#8a6a44', '#5e4229', '#8e6e48'], folhas: ['#9a7a52', '#5a4028'], pedra: '#8a7c6c' }); });
  const trilha = (pts, larg = 1.8) => { for (let i = 0; i < pts.length - 1; i++) { const [ax, az] = pts[i], [bx, bz] = pts[i + 1], l = Math.hypot(bx - ax, bz - az); const m = add(new THREE.Mesh(new THREE.PlaneGeometry(larg, l + larg * .6), lam({ map: terraT }))); m.rotation.set(-Math.PI / 2, 0, Math.atan2(bx - ax, bz - az)); m.position.set((ax + bx) / 2, .012 + i * .0004, (az + bz) / 2); } };
  trilha([[17, -6], [26, -6], [PRACA.x - 5, PRACA.z - .6]]);
  // o arco da vila: "Só entra quem tem aura"
  { const madeira = lam({ color: 0x5a3a22 });
    caixa(.35, 3.4, .35, madeira, 26.4, 1.7, -7.25); caixa(.35, 3.4, .35, madeira, 26.4, 1.7, -4.75);
    E.box(.4, .35, 2.9, madeira, 26.4, 3.35, -6, { occ: false });
    quad(2.6, .7, placa([['ACEROLÂNDIA', 7], ['SÓ ENTRA QUEM TEM AURA', 4]], 80, 24, '#2a1a10', '#ffd23a'), 26.2, 2.85, -6, -Math.PI / 2, { luz: true, dupla: true });
    for (const z of [-7.5, -4.5]) { const l = add(new THREE.Mesh(new THREE.SphereGeometry(.13, 6, 5), basic({ color: 0xffc860 }))); l.position.set(26.5, 3.2, z); } }

  /* ================= a vila ================= */
  // luzes: três lampiões (cada luz pesa no mapa inteiro, então são poucas e fortes)
  for (const [x, z, f] of [[PRACA.x, PRACA.z, 14], [36, -14.5, 8], [46, 8, 8]]) { const l = add(new THREE.PointLight(0xffb860, f, 16, 1.4)); l.position.set(x, 3, z); }
  // lampiões de poste (só brilho, sem luz)
  const lampM = basic({ color: 0xffd080 });
  for (const [x, z] of [[29, -7.6], [33, -3.4], [43, -7.8], [41, 1.5], [34, -12], [44, -12], [46, 4], [32, 5]]) { caixa(.1, 2.4, .1, lam({ color: 0x2a2a2e }), x, 1.2, z, false); const b = add(new THREE.Mesh(new THREE.BoxGeometry(.28, .32, .28), lampM)); b.position.set(x, 2.5, z); E.circle(x, z, .15); }
  // a praça: fogueira no meio, bancos de tronco em roda e uma acerola gigante
  const fogo = { luz: add(new THREE.PointLight(0xff8030, 9, 9, 1.5)), chamas: [] };
  { const p = PRACA; fogo.luz.position.set(p.x, 1.2, p.z);
    for (let k = 0; k < 9; k++) { const a = k / 9 * 6.28, pd = add(new THREE.Mesh(new THREE.DodecahedronGeometry(.24, 0), lam({ color: 0x5a5a60 }))); pd.position.set(p.x + Math.cos(a) * .85, .12, p.z + Math.sin(a) * .85); }
    for (let k = 0; k < 3; k++) { const c = add(new THREE.Mesh(new THREE.ConeGeometry(.32 - k * .07, .9 - k * .15, 6), basic({ color: [0xff5a1a, 0xff9a2a, 0xffe060][k], transparent: true, opacity: .9 }))); c.position.set(p.x, .45, p.z); fogo.chamas.push(c); }
    E.circle(p.x, p.z, 1);
    const tronco = lam({ color: 0x6a4428 });
    for (const a of [.4, 2.1, 3.7, 5.3]) { const b = add(new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, 1.8, 8), tronco)); b.rotation.z = Math.PI / 2; b.rotation.y = -a; b.position.set(p.x + Math.cos(a) * 3.2, .28, p.z + Math.sin(a) * 3.2); E.circle(p.x + Math.cos(a) * 3.2, p.z + Math.sin(a) * 3.2, .55); } }
  // a acerola gigante (a árvore da vila) com frutinhas
  { const x = 44, z = -5;
    caixa(.6, 3.2, .6, lam({ color: 0x5a3a22 }), x, 1.6, z); E.circle(x, z, .6);
    const copa = add(new THREE.Mesh(new THREE.IcosahedronGeometry(2.4, 1), lam({ color: 0x2f7a34 }))); copa.position.set(x, 4.2, z);
    const fr = basic({ color: 0xe8302a }); for (let k = 0; k < 26; k++) { const a = k * 2.4, y = 3 + (k % 5) * .5, r = 2.1 + (k % 3) * .2; const m = add(new THREE.Mesh(new THREE.SphereGeometry(.13, 6, 5), fr)); m.position.set(x + Math.cos(a) * r * .8, y, z + Math.sin(a) * r * .8); }
    ponto(E.hitbox(1.2, 2.4, 1.2, x, 1.2, z), 'A Acerola Mãe', () => E.conversa([['PLACA', '“ACEROLA MÃE · plantada pelo primeiro Acerolito, que era maneiro, tinha aura, era distinto e espirituoso. Os quatro. Ao mesmo tempo.”'], ['VOCÊ', '(Tem sessenta e sete frutinhas penduradas. Eu contei. Duas vezes.)']])); }

  /* ---------------- as casas por fora (redondas, de telhado de palha) e as salas por dentro ---------------- */
  const I = criaInteriores(E, L, {
    occ, ponto: pontoI,
    aoEntrar: R => { E.scene.fog = new THREE.FogExp2(0x1a120c, .03); E.scene.background = new THREE.Color(0x0a0806); L.dentro = R; R.aoEntrar && R.aoEntrar(); },
    aoSair: () => { L.dentro = null; ctx.restauraCeu(); },
  });
  const CASAS = {};
  function casa(id, x, z, o) {
    const r = o.r || 2.8, a = Math.atan2(PRACA.x - x, PRACA.z - z) + (o.gira || 0), sx = Math.sin(a), sz = Math.cos(a);
    const grp = add(new THREE.Group()); grp.position.set(x, 0, z);
    const parede = new THREE.Mesh(new THREE.CylinderGeometry(r, r, o.h || 2.6, 24), lam({ map: E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = o.cor; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 90, [o.cor2 || 'rgba(0,0,0,.15)', 'rgba(255,255,255,.12)']); }) }));
    parede.position.y = (o.h || 2.6) / 2; grp.add(parede); occ.push(parede); E.circle(x, z, r + .1);   // v2.26: parede reta (24 lados): antes ela afunilava e as facetas cortavam a porta e as janelas
    let teto;
    if (o.bone) {   // o telhado do Rosengo é um boné caramelo, com a aba virada pra porta
      teto = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: 0xe4a53b })); teto.position.y = o.h || 2.6; grp.add(teto);
      const aba = new THREE.Mesh(new THREE.CylinderGeometry(r * .9, r * .9, .12, 16, 1, false, -Math.PI / 2.6, Math.PI / 1.3), lam({ color: 0xd5922e })); aba.position.set(sx * r * .55, (o.h || 2.6) + .05, sz * r * .55); aba.rotation.y = a + Math.PI / 2; grp.add(aba);
      const bot = new THREE.Mesh(new THREE.SphereGeometry(.28, 8, 6), lam({ color: 0xc18b35 })); bot.position.y = (o.h || 2.6) + r * 1.05; grp.add(bot);
    } else if (o.cartola) {   // v2.21: o telhado da casa do Homem-Cerolitos é a cartola preta dele, com a faixa vermelha e a aranha
      const h0 = o.h || 2.6, preto = lam({ color: 0x121014 });
      const aba = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.3, r * 1.3, .12, 16), preto); aba.position.y = h0 + .06; grp.add(aba);
      teto = new THREE.Mesh(new THREE.CylinderGeometry(r * .86, r * .9, 1.9, 16), preto); teto.position.y = h0 + 1.05; grp.add(teto);
      const faixa = new THREE.Mesh(new THREE.CylinderGeometry(r * .905, r * .905, .34, 16), lam({ color: 0xd0202c })); faixa.position.y = h0 + .45; grp.add(faixa);
      const topo = new THREE.Mesh(new THREE.CylinderGeometry(r * .8, r * .86, .06, 16), preto); topo.position.y = h0 + 2.02; grp.add(topo);
    } else { teto = new THREE.Mesh(new THREE.ConeGeometry(r * 1.32, 2.2, 14), lam({ color: o.telhado || 0x8a6a2a })); teto.position.y = (o.h || 2.6) + 1.05; grp.add(teto); }
    // porta e janelas acesas viradas pra praça
    // v2.26: a porta é um batente de verdade (moldura + vão + folha que abre pra fora), colado na parede reta. Janelas e placa a r+.012 (a parede nunca passa de r)
    const bt = I.batente({ cor: o.porta || '#5a3420' }); bt.g.position.set(x + sx * r, 0, z + sz * r); bt.g.rotation.y = a; add(bt.g);
    const jm = basic({ color: 0xffc860 });
    for (const da of [-.75, .75]) { const ja = a + da, j = new THREE.Mesh(new THREE.PlaneGeometry(.55, .5), jm); j.position.set(x + Math.sin(ja) * (r + .012), 1.65, z + Math.cos(ja) * (r + .012)); j.rotation.y = ja; add(j); }
    if (o.placa) { const pl = new THREE.Mesh(new THREE.PlaneGeometry(1.3, .36), basic({ map: o.placa })); pl.position.set(x + sx * (r + .012), 2.4, z + sz * (r + .012)); pl.rotation.y = a; add(pl); }
    const sala = I.sala(id, o.sala);
    I.porta(sala, { x: x + sx * (r + .55), z: z + sz * (r + .55), yaw: a }, o.label, { pode: o.pode, trancada: o.trancada, visual: bt });
    CASAS[id] = { x, z, r, a, sala, grp, bt };
    return sala;
  }

  /* ---------- 1. a casa do El Rosengo (e o primo, El Larenjo) ---------- */
  const RO = '#ff8fb1', LJ = '#ffa94a';
  const sR = casa('rosengo', 36, -21, { r: 3.4, h: 2.8, cor: '#f06bc8', cor2: '#d84aa8', bone: true, porta: '#e0782e', label: 'Entrar na casa do El Rosengo',
    placa: placa([['¡EL ROSENGO!', 8], ['BATA ANTES (OU NÃO)', 4]], 80, 22, '#e0782e', '#ffffff'),
    sala: { w: 10, d: 8, parede: '#f7c8e0', parede2: '#f0a8d0', papel: 'bola', piso: '#8a5a3a', teto: 0x5a2a4a, luz: 0xffc8e8, forca: 12 } });
  {
    const R = sR;
    R.janela('n', -2.6, '#3a2a6a'); R.janela('n', 2.6, '#3a2a6a');
    // o quarto do Rosengo: cama rosa com coberta caramelo (cor do boné)
    R.cama(-3.6, -2.6, { lencol: 0xffd8ec, coberta: 0xe4a53b, travesseiro: 0xff8fb1, madeira: 0x8a3a6a });
    R.tapete(-1.2, .4, 3.4, 2.4, (g, w, h) => { g.fillStyle = '#f06bc8'; g.fillRect(0, 0, w, h); g.fillStyle = '#e4a53b'; g.beginPath(); g.arc(16, 18, 9, Math.PI, 0); g.fill(); g.fillRect(16, 16, 12, 3); g.fillStyle = '#fff'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.fillText('EL ROSENGO', 16, 29); });
    ponto(R.hit(1.3, .6, 2.1, -3.6, .3, -2.6), 'Olhar embaixo da cama', async () => {
      await E.conversa([['VOCÊ', '(Embaixo da cama: uma caixinha de sapato escrito “NÃO ABRIR · NEM O PRIMO”.)'], ['VOCÊ', '(Dentro, um palito de espeto sozinho, num saquinho. A etiqueta diz: “Nº 68 · reservado pro próximo espeto do Serjão”.)']]);
      segredo('palito68', 'o palito nº 68');
    });
    // a coleção de palitos do Serjão: 67 numerados num quadro na parede do norte
    const palitosT = E.canvasTex(96, 56, g => { g.fillStyle = '#2a1420'; g.fillRect(0, 0, 96, 56); g.fillStyle = '#ffd23a'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('PALITOS DO SERJÃO · 1 A 67', 48, 7);
      for (let i = 0; i < 67; i++) { const c = i % 17, r = (i / 17) | 0, x = 5 + c * 5.3, y = 11 + r * 11; g.fillStyle = '#d8b080'; g.fillRect(x, y, 1, 9); g.fillStyle = '#8a4a22'; g.fillRect(x - 1, y + 1, 3, 2); g.fillStyle = '#ffe9a8'; g.font = '3px monospace'; g.fillText(String(i + 1), x + .5, y + 10.5); } });
    const quadro = R.naParede('n', 0, 1.7, 2.6, 1.5, palitosT);
    ponto(R.hit(2.6, 1.5, .3, 0, 1.7, -3.85), 'A coleção de palitos do Serjão', () => E.conversa([
      ['VOCÊ', '(Sessenta e sete palitos de espeto, cada um numa presilha, com número e data.)'],
      ['VOCÊ', '(Nº 1: “o primeiro. Frango. Chorei.” · Nº 23: “com farofa, sem pressa”. · Nº 67: “o último antes do sequestro”.)'],
      ...(Q.mata >= 6 ? [['VOCÊ', '(Tem um bilhete novo preso no Nº 67: “O Serjão voltou. O espetinho agora é infinito. A coleção acabou. Que alegria.”)']] : [['VOCÊ', '(Embaixo, a letra do Rosengo: “TRÊS NOITES SEM SERJÃO. CHEIRANDO PALITO VAZIO.”)']]),
    ]));
    void quadro;
    // a coleção de bonés numa prateleira (um espaço vazio enquanto o boné está com você)
    const bones = [0xe4a53b, 0x4a8ae8, 0x4ac85a, 0xf0c838, 0xe84a4a, 0x8a4ae8, 0x1a1a1a, 0xffffff];
    R.caixa(3, .08, .45, lam({ color: 0x8a3a6a }), R.cx + 4.7, 1.25, R.cz - 1.4, false).rotation.y = Math.PI / 2;
    R.caixa(3, .08, .45, lam({ color: 0x8a3a6a }), R.cx + 4.7, 1.95, R.cz - 1.4, false).rotation.y = Math.PI / 2;
    const emprestado = () => Q.mata >= 2 && Q.mata < 6;
    let vaga = null;
    bones.forEach((c, i) => { const y = i < 4 ? 1.29 : 1.99, zz = R.cz - 2.6 + (i % 4) * .8;
      const g = add(new THREE.Group()); g.position.set(R.cx + 4.7, y, zz); g.rotation.y = -Math.PI / 2;
      const dom = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam({ color: c })); g.add(dom);
      const aba = new THREE.Mesh(new THREE.BoxGeometry(.26, .03, .2), lam({ color: c })); aba.position.set(0, .01, .2); g.add(aba);
      if (i === 0) vaga = g; });
    if (vaga) vaga.visible = !emprestado();
    ponto(R.hit(.5, 1.2, 3.2, 4.7, 1.6, -1.4), 'A coleção de bonés', () => E.conversa([
      ['VOCÊ', '(Oito bonés, um de cada cor. Cada um com uma etiqueta: “segunda”, “terça”, “show”, “velório (respeito)”, “chuva”, “Natal”, “aura máxima”...)'],
      emprestado() ? ['VOCÊ', '(O primeiro lugar está vazio. A etiqueta: “O BONÉ. Emprestado. Volta logo.” É o que está na minha cabeça.)'] : ['VOCÊ', '(O primeiro, o caramelo, tem uma etiqueta nova: “O BONÉ. Esteve do outro lado. Voltou.”)'],
      ['EL LARENJO', 'Ele nunca deixou El Larenjo nem encostar. El Larenjo encostou uma vez. Com o cotovelo. Foi o melhor dia.', LJ],
    ]));
    // decoração das aventuras
    const posterT = E.canvasTex(48, 64, g => { g.fillStyle = '#1a0a2a'; g.fillRect(0, 0, 48, 64); g.fillStyle = '#ff8fb1'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('¡EL ROSENGO!', 24, 10); g.fillStyle = '#ffd23a'; g.font = '5px monospace'; g.fillText('& BANDA DOS', 24, 19); g.fillText('ACEROLITOS', 24, 25); g.fillStyle = '#f06bc8'; g.beginPath(); g.ellipse(24, 42, 7, 10, 0, 0, 7); g.fill(); g.fillStyle = '#e4a53b'; g.beginPath(); g.arc(24, 33, 6, Math.PI, 0); g.fill(); g.fillStyle = '#ece6cf'; g.font = '4px monospace'; g.fillText('AO VIVO NO CORETO', 24, 58); });
    R.naParede('o', -1.6, 1.6, 1, 1.35, posterT);
    ponto(R.hit(.3, 1.4, 1, -4.85, 1.6, -1.6), 'Pôster do show', () => E.conversa([['VOCÊ', '(“¡EL ROSENGO! & BANDA DOS ACEROLITOS · AO VIVO NO CORETO DA PRAÇA”. Autografado. Por ele mesmo. Três vezes.)'], ['EL LARENJO', 'El Larenjo estava na primeira fila. Com o chapéu. Todo mundo achou que era aniversário de alguém.', LJ]]));
    // o fliperama do Pega a Ratabrumga
    { const g = add(new THREE.Group()); g.position.set(R.cx - 4.3, 0, R.cz + 1.6); g.rotation.y = Math.PI / 2;
      const cab = new THREE.Mesh(new THREE.BoxGeometry(.8, 1.7, .6), lam({ color: 0x2a2a6a })); cab.position.y = .85; g.add(cab); occ.push(cab);
      const tela = new THREE.Mesh(new THREE.PlaneGeometry(.6, .45), basic({ map: E.canvasTex(32, 24, g2 => { g2.fillStyle = '#000'; g2.fillRect(0, 0, 32, 24); g2.fillStyle = '#ffd23a'; g2.font = '4px monospace'; g2.textAlign = 'center'; g2.fillText('PEGA A', 16, 6); g2.fillText('RATABRUMGA', 16, 11); g2.fillStyle = '#9fe3aa'; g2.fillText('1º EL ROSENGO', 16, 17); g2.fillText('67.000', 16, 22); }) })); tela.position.set(0, 1.3, .31); g.add(tela);
      E.circle(R.cx - 4.3, R.cz + 1.6, .5);
      ponto(R.hit(.9, 1.7, .9, -4.3, .85, 1.6), 'Fliperama', () => E.conversa([['VOCÊ', '(Uma miniatura do fliperama da Pobresa. Recorde: EL ROSENGO, 67.000. Segundo lugar: EL LARENJO, 3.)'], ['VOCÊ', '(Tem um adesivo na lateral: “Aqui a Ratabrumga roubou o boné. Aqui a gente pegou de volta.”)']])); }
    // a foto com o Serjão
    const fotoT = () => E.canvasTex(40, 32, g => { g.fillStyle = '#f4efdc'; g.fillRect(0, 0, 40, 32); g.fillStyle = Q.mata >= 6 ? '#3a5a8a' : '#d8d0c0'; g.fillRect(3, 3, 34, 22);
      if (Q.mata >= 6) { g.fillStyle = '#f06bc8'; g.fillRect(9, 10, 8, 14); g.fillStyle = '#e4a53b'; g.fillRect(8, 8, 10, 3); g.fillStyle = '#7a4a2a'; g.fillRect(23, 9, 9, 15); g.fillStyle = '#fff'; g.fillRect(23, 15, 9, 8); g.fillStyle = '#8a4a22'; g.fillRect(17, 16, 7, 1); }
      g.fillStyle = '#2a1a14'; g.font = '4px monospace'; g.textAlign = 'center'; g.fillText(Q.mata >= 6 ? 'EU E O SERJÃO' : 'RESERVADO PRO SERJÃO', 20, 30); });
    R.naParede('o', 1.4, 1.7, .9, .72, fotoT());
    ponto(R.hit(.3, .8, 1, -4.85, 1.7, 1.4), 'Porta-retrato', () => E.conversa(Q.mata >= 6 ? [['VOCÊ', '(Uma foto nova: o Rosengo e o Serjão comendo espeto, os dois de olhos fechados.)'], ['EL LARENJO', 'El Larenjo que tirou. Saiu tremida porque El Larenjo também chorou.', LJ]] : [['VOCÊ', '(Uma moldura sem foto. Embaixo, a letra do Rosengo: “RESERVADO PRO SERJÃO”.)']]));
    // o espelho do ¡EL ROSENGO!
    R.naParede('l', 1.6, 1.5, .7, 1.2, E.canvasTex(16, 28, g => { g.fillStyle = '#d8b040'; g.fillRect(0, 0, 16, 28); g.fillStyle = '#9ac8e0'; g.fillRect(2, 2, 12, 24); g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect(4, 4, 2, 8); }), { luz: true });
    let espelhoN = 0;
    ponto(R.hit(.3, 1.3, .8, 4.85, 1.5, 1.6), 'Espelho', async () => {
      const f = [['VOCÊ', '(Um espelho com um bilhete colado: “TREINAR TODO DIA: ¡EL ROSENGO!”. Eu olho pro espelho...)'], ['VOCÊ', '¡EL ROSENGO!'], ['EL LARENJO', 'Nada mal! Falta aura. Mas falta pouca.', LJ]];
      await E.conversa(espelhoN++ ? [['VOCÊ', '¡EL ROSENGO!'], ['EL LARENJO', ['Melhorou!', 'Agora sim. Agora tem aura.', 'Calma, o vizinho vai reclamar.'][espelhoN % 3], LJ]] : f);
    });
    // o desenho do Passarex com um X, e o calendário
    R.naParede('n', 3.6, 1.9, .9, .9, E.canvasTex(24, 24, g => { g.fillStyle = '#f4efdc'; g.fillRect(0, 0, 24, 24); g.fillStyle = '#7a4a2a'; g.beginPath(); g.ellipse(12, 15, 6, 7, 0, 0, 7); g.fill(); g.fillStyle = '#c99067'; g.beginPath(); g.arc(12, 8, 4, 0, 7); g.fill(); g.strokeStyle = '#e8302a'; g.lineWidth = 2; g.beginPath(); g.moveTo(3, 3); g.lineTo(21, 21); g.moveTo(21, 3); g.lineTo(3, 21); g.stroke(); g.fillStyle = '#2a1a14'; g.font = '3px monospace'; g.textAlign = 'center'; g.fillText('NÃO PEDIR NADA PRA ELE', 12, 23); }));
    ponto(R.hit(.9, .9, .3, 3.6, 1.9, -3.85), 'Desenho na parede', () => E.conversa([['VOCÊ', '(Um desenho do Passarex com um X vermelho enorme. Embaixo: “NÃO PEDIR NADA PRA ELE. ELE NÃO CONCEDE. ELE LEVA.”)']]));
    R.naParede('l', -1.6, 1.7, .8, .9, E.canvasTex(20, 24, g => { g.fillStyle = '#fff'; g.fillRect(0, 0, 20, 24); g.fillStyle = '#e8302a'; g.fillRect(0, 0, 20, 5); g.fillStyle = '#fff'; g.font = '3px monospace'; g.textAlign = 'center'; g.fillText('DEZEMBRO', 10, 4); g.fillStyle = '#2a1a14'; for (let i = 0; i < 28; i++) g.fillRect(2 + (i % 7) * 2.6, 7 + ((i / 7) | 0) * 4, 1.6, 2); g.strokeStyle = '#e8302a'; g.lineWidth = .6; for (const i of [20, 21, 22]) { const x = 2 + (i % 7) * 2.6, y = 7 + ((i / 7) | 0) * 4; g.beginPath(); g.moveTo(x - .4, y - .4); g.lineTo(x + 2, y + 2.4); g.stroke(); } }));
    ponto(R.hit(.3, 1, .9, 4.85, 1.7, -1.6), 'Calendário', () => E.conversa([['VOCÊ', '(Um calendário com três dias riscados de vermelho. Escrito em cima: “AS TRÊS NOITES”. Do lado, uma estrelinha: “o dia que o Serjão voltou”.)']]));
    // a mesa com o troféu de fã número 1
    R.mesa(1.8, -2.4, { w: 1.6, d: .8, cor: 0x8a3a6a });
    { const tr = R.objeto(new THREE.CylinderGeometry(.12, .08, .32, 8), basic({ color: 0xffd23a }), 1.5, .98, -2.4); const bs = R.objeto(new THREE.BoxGeometry(.2, .1, .2), 0x3a2a1a, 1.5, .84, -2.4); void tr; void bs;
      for (let k = 0; k < 6; k++) R.objeto(new THREE.CylinderGeometry(.008, .008, .3, 3), 0xd8b080, 2.1 + k * .05, .85, -2.4).rotation.z = Math.PI / 2; }
    ponto(R.hit(1.6, 1, .9, 1.8, .9, -2.4), 'A mesa do Rosengo', () => E.conversa([['VOCÊ', '(Um troféu dourado: “FÃ Nº 1 DO SERJÃO · CONCURSO QUE O PRÓPRIO ROSENGO INVENTOU E O PRÓPRIO ROSENGO GANHOU”.)'], ['VOCÊ', '(Do lado, uns palitos de espeto separados por tamanho. E um caderninho: “frases pra treinar: 1. El Rosengo. 2. El Rosengo. 3. ¡El Rosengo!”)']]));
    R.planta(4, 3, 1.1); R.planta(-4.3, 3.2, .9);
    // El Larenjo: o primo laranja, de chapéu de festa e asas de anjo
    const lj = R.npc('larenjo', 1.75, 1, .8); lj.userData.semGorro = true;   // o chapéu de festa é dele: nada de gorro de Natal por cima
    E.retrato.apelido('EL LARENJO', 'larenjo', LJ);
    const larenjo = { obj: lj, t: 0 };
    R.larenjo = larenjo;
    const FALAS_LJ = [
      () => [['EL LARENJO', '¡EL LARENJO!', LJ, { anim: 'pulo' }], ['VOCÊ', 'Você é... o Rosengo? Só que laranja?'],
        ['EL LARENJO', 'Primo! El Larenjo é primo do El Rosengo. Primo de primeiro grau. Primo favorito, segundo El Larenjo.', LJ],
        ['EL LARENJO', 'O Rosengo fica lá no recanto escondido, vigiando o mato. Aqui é a casa de verdade. El Larenjo cuida enquanto ele não vem.', LJ],
        ...(Q.mata >= 2 && Q.mata < 6 ? [['EL LARENJO', 'Espera... esse é O BONÉ? Ele te emprestou O BONÉ? Nem pro primo ele empresta! Cuida bem, hein.', LJ, { anim: 'treme', ico: '!' }]] : []),
        ...(Q.mata >= 6 ? [['EL LARENJO', 'E o Serjão voltou! O Rosengo chorou de olho fechado. El Larenjo viu tudo.', LJ]] : [])],
      () => [['VOCÊ', 'E esse chapéu de festa?'],
        ['EL LARENJO', 'Presente do Rosengo! Ele chegou com o chapéu nas duas mãos, todo sério, e falou: “El Rosengo.”', LJ],
        ['EL LARENJO', 'El Larenjo entendeu tudo. Desde aquele dia, nunca mais tirou. Nem pra dormir. Nem pra tomar banho. Principalmente pra tomar banho.', LJ]],
      () => [['VOCÊ', 'Quando foi que ele te deu?'],
        ['EL LARENJO', 'Foi... hum. Numa festa. Ou depois de uma festa. Ou foi o chapéu que trouxe a festa?', LJ, { ico: '?' }],
        ['EL LARENJO', 'Faz tanto tempo que El Larenjo nem lembra quando foi. Só lembra que o elástico aperta. Mas é um aperto de carinho.', LJ]],
      () => [['VOCÊ', 'E as asas?'],
        ['EL LARENJO', 'As asas El Larenjo já tinha. O chapéu é que completou o visual. Asa sem chapéu é só pássaro. Asa com chapéu é festa.', LJ],
        ['EL LARENJO', 'Mas não conta pro Passarex. Ele acha que todo mundo que tem asa é concorrente.', LJ]],
      () => [['EL LARENJO', 'Quer saber um segredo de família?', LJ],
        ['EL LARENJO', 'O Rosengo só fala “El Rosengo” porque El Larenjo falou “El Larenjo” primeiro. Primo mais velho escolhe primeiro. Por quatro minutos.', LJ],
        ['EL LARENJO', 'Ele ficou um ano sem falar comigo. Quer dizer... falando só “El Rosengo”. Que é o que ele fala sempre. Então ninguém percebeu.', LJ]],
    ];
    const SOLTAS = ['El Larenjo e El Rosengo dividiam o mesmo berço. Um rosa, um laranja. Parecia salada de fruta.', 'Se encontrar o Rosengo, fala que o chapéu continua firme. Ele vai entender.', 'El Larenjo tentou tirar o chapéu uma vez. O chapéu não deixou.', 'Acerolândia tem muita aura. Mas laranja é a cor da aura que sobra.', 'El Larenjo viu o Homem-Distinto uma vez, de longe. Ele olhou pro chapéu de festa e acenou com a cabeça. El Larenjo nunca mais lavou aquele lado.', '¡EL LARENJO!'];
    ponto(R.hit(1, 1.8, 1, 1, .9, .8), 'El Larenjo', async () => {
      const n = V.larenjo || 0;
      if (n < FALAS_LJ.length) { await E.conversa(FALAS_LJ[n]()); V.larenjo = n + 1; salva(); if (V.larenjo === FALAS_LJ.length) E.conquista('larenjo'); return; }
      await E.conversa([['EL LARENJO', SOLTAS[(n - FALAS_LJ.length) % SOLTAS.length], LJ]]); V.larenjo = n + 1; salva();
    }, 'larenjo');
  }

  /* ---------- 2. Dona Acerolinda (bolo de acerola dourada) ---------- */
  const sA = casa('acerolinda', 48, -15, { cor: '#e8b8a0', telhado: 0x9a3a2a, label: 'Entrar na casa da Dona Acerolinda',
    placa: placa([['DONA ACEROLINDA', 6], ['BOLOS · ENCOMENDAS', 4]], 72, 20, '#9a3a2a'),
    sala: { w: 8, d: 6, parede: '#f4e0c8', parede2: '#e8c8a0', papel: 'listra', piso: '#a87a4a', luz: 0xffd8a0 } });
  {
    const R = sA;
    R.janela('n', 0, '#2a4a7a');
    // cozinha: fogão a lenha, mesa com bolo, pote da receita
    R.caixa(1.4, .9, .7, lam({ color: 0x3a3a40 }), R.cx - 2.9, .45, R.cz - 2.5);
    const chama = R.objeto(new THREE.PlaneGeometry(.5, .2), basic({ color: 0xff7a2a }), -2.9, .5, -2.14);
    R.mesa(.8, -.6, { w: 1.6, d: 1 });
    const bolo = R.objeto(new THREE.CylinderGeometry(.3, .3, .22, 12), 0xc8302a, .6, .93, -.6);
    R.objeto(new THREE.CylinderGeometry(.31, .31, .04, 12), 0xfff0e0, .6, 1.05, -.6);
    R.cadeira(.8, .3, Math.PI);
    const pote = R.objeto(new THREE.CylinderGeometry(.14, .12, .3, 8), 0x8ac8e8, 2.8, .95, -2.6);
    R.mesa(2.6, -2.5, { w: 1.4, d: .7, cor: 0x9a6a3a });
    R.estante(-3.3, .8, { rot: Math.PI / 2, w: 1.4, h: 1.6, livros: false });
    for (let k = 0; k < 6; k++) R.objeto(new THREE.CylinderGeometry(.1, .1, .2, 8), [0xe8302a, 0xf0c838, 0x9a5a2a][k % 3], -3.25, .25 + (k % 3) * .4, .3 + ((k / 3) | 0) * .7);
    const da = acerolito('DONA ACEROLINDA', R.cx - 1, R.cz - 1.6, .95, 'rgba(255,120,170,.28)', '#ff9ab8');
    void da; void chama; void pote; void bolo;
    ponto(R.hit(.8, 1.4, .8, -1, .7, -1.6), 'Dona Acerolinda', async () => {
      const n = nAcer();
      if (V.bolo) return E.conversa([['DONA ACEROLINDA', ['O bolo dourado ficou na sua mochila, viu? Não divide com o Passarex.', 'Quer outra receita? Só se pedir. Igual o Serjão.', 'Que isso? Já tá com fome de novo?', 'Uma vez mandei um bolo pros portões do Clubex. O Homem-Distinto comeu em silêncio e devolveu o prato lavado. Tá emoldurado.'][(V.boloN = (V.boloN || 0) + 1) % 4], '#ff9ab8']]);
      if (!V.boloPedido) {
        V.boloPedido = 1; salva();
        await E.conversa([
          ['DONA ACEROLINDA', 'Que isso? Visita! Entra, entra. Limpa o pé. O outro também.', '#ff9ab8'],
          ['DONA ACEROLINDA', 'Eu sou a Dona Acerolinda. Faço o bolo de acerola mais distinto de Acerolândia. É um dos quatro requisitos, sabia? Ser distinto.', '#ff9ab8'],
          ['DONA ACEROLINDA', 'Mas o bolo dourado, o especial, precisa de cinco acerolas douradas. E as minhas pernas não vão mais até o brejo.', '#ff9ab8'],
          ['DONA ACEROLINDA', 'Elas brilham no escuro. Tem no brejo, na horta, numa toca, numa ilha... e uma sempre fica perto do mirante.', '#ff9ab8'],
          ['VOCÊ', 'Eu procuro.'],
          ['DONA ACEROLINDA', 'Maneiro. Tem aura também. Pouca, mas tem.', '#ff9ab8'],
        ]);
        E.novoObjetivo && E.novoObjetivo('(opcional) Ache 5 acerolas douradas pra Dona Acerolinda');
        return;
      }
      if (n < 5) return E.conversa([['DONA ACEROLINDA', `Já achou ${n} de cinco. ${n >= 3 ? 'Tá quase! A mais difícil é a da ilha: só as pedras com flor aguentam.' : 'O brejo fica pro sul da vila, depois da passagem.'}`, '#ff9ab8']]);
      await E.conversa([['DONA ACEROLINDA', 'As cinco! Douradinhas! Agora sai da frente que a avó vai trabalhar.', '#ff9ab8', { anim: 'pulo' }]]);
      for (let k = 0; k < 6; k++) E.later(k * .25, () => E.noiseHit(.2, .08, 1800 + k * 200, null, 'bandpass'));
      await E.conversa([['VOCÊ', '(Ela mistura, bate, assopra o forno. O cheiro de acerola enche a casa inteira.)'], ['DONA ACEROLINDA', 'Bolo de Acerola Dourada. Pra quem é maneiro, tem aura, é distinto e espirituoso. Ou pelo menos tenta.', '#ff9ab8']]);
      V.bolo = 1; salva(); E.ganhaItem('boloAcerola'); E.conquista('bolo');
    }, 'acerolinda');
    ponto(R.hit(.4, .5, .4, 2.8, .95, -2.6), 'Pote azul', async () => {
      await E.conversa([['VOCÊ', '(Um pote escrito “RECEITA SECRETA”. Dentro, um papelzinho dobrado oito vezes.)'], ['VOCÊ', '(“Ingrediente secreto do bolo: pedir com educação. Funciona com tudo. Até com o Serjão.”)']]);
      segredo('receita', 'a receita secreta da Dona Acerolinda');
    });
  }

  /* ---------- 3. Seu Ceroldo (o colecionador de medidores de aura) ---------- */
  const sC = casa('ceroldo', 50, 1, { cor: '#a8b8d8', telhado: 0x3a4a7a, label: 'Entrar na casa do Seu Ceroldo',
    placa: placa([['SEU CEROLDO', 6], ['MEDIDORES DE AURA', 4]], 72, 20, '#3a4a7a'),
    sala: { w: 8, d: 6, parede: '#d8e0f0', parede2: '#b8c8e0', papel: 'tabua', piso: '#6a5a4a', luz: 0xc8e0ff } });
  {
    const R = sC;
    R.janela('n', -2, '#2a4a7a');
    // a parede de medidores (todos quebrados)
    const medT = E.canvasTex(96, 40, g => { g.fillStyle = '#1a2030'; g.fillRect(0, 0, 96, 40); for (let i = 0; i < 12; i++) { const x = 8 + (i % 6) * 15, y = 10 + ((i / 6) | 0) * 18; g.fillStyle = '#d8d0c0'; g.beginPath(); g.arc(x, y, 6, Math.PI, 0); g.fill(); g.strokeStyle = '#e8302a'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(3.3 + i) * 6, y + Math.sin(3.3 + i) * 3 - 3); g.stroke(); g.strokeStyle = '#2a1a14'; g.beginPath(); g.moveTo(x - 4, y - 5); g.lineTo(x + 2, y - 1); g.stroke(); } g.fillStyle = '#ffd23a'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.fillText('TODOS QUEBRADOS PELO TED', 48, 38); });
    R.naParede('n', 1.2, 1.6, 2.6, 1.1, medT);
    ponto(R.hit(2.6, 1.1, .3, 1.2, 1.6, -2.85), 'Parede de medidores', () => E.conversa([['VOCÊ', '(Doze medidores de aura, todos com o ponteiro torto e o vidro rachado. Cada um com uma etiqueta: “TED, terça”, “TED, de novo”, “TED, só olhou pra ele”.)'], ['SEU CEROLDO', 'A aura do TED ninguém mede. Eu sigo tentando. É o que um colecionador faz.', '#9fc8ff']]));
    R.mesa(-1.2, -.6, { w: 1.4, d: .8 });
    const medidor = R.objeto(new THREE.BoxGeometry(.5, .35, .2), 0xc8c0b0, -1.2, 1.0, -.6);
    R.objeto(new THREE.PlaneGeometry(.3, .18), basic({ color: 0xfff0c0 }), -1.2, 1.04, -.49);
    R.bau(2.6, 1.4, -Math.PI / 2, 0x4a5a7a);
    R.estante(-3.3, 1.2, { rot: Math.PI / 2, w: 1.6 });
    acerolito('SEU CEROLDO', R.cx + 1.6, R.cz - 1.2, 1.05, 'rgba(80,130,255,.25)', '#9fc8ff');
    let nMed = 0;
    ponto(R.hit(.8, 1.4, .8, 1.6, .7, -1.2), 'Seu Ceroldo', () => E.conversa(V.ceroldo ? [['SEU CEROLDO', ['Aura é igual farofa: quem tem, espalha.', 'Já quebrou o medidor de hoje? Não? Tá devendo.', 'O Passarex? Aura negativa. O ponteiro anda pra trás.', 'Já tentei medir a aura do Homem-Distinto. O ponteiro não mexeu. Ele só olhou pra mim, e o medidor pediu desculpas.'][(V.ceroldoN = (V.ceroldoN || 0) + 1) % 4], '#9fc8ff']] : (V.ceroldo = 1, salva(), [
      ['SEU CEROLDO', 'Que isso? Cuidado com a parede! Cada medidor ali é uma memória.', '#9fc8ff'],
      ['SEU CEROLDO', 'Seu Ceroldo, colecionador de medidores de aura. Aura é um dos quatro requisitos de um Acerolito. Tem que ter. Medir é outra história.', '#9fc8ff'],
      ['SEU CEROLDO', 'O último que sobrou inteiro tá na mesa. Quer medir a sua? Só aperta o botão.', '#9fc8ff']])), 'ceroldo');
    ponto(R.hit(.6, .5, .4, -1.2, 1.0, -.6), 'Medidor de aura', async () => {
      nMed++;
      if (E.META.ted && nMed >= 2) {
        L.glitchT = .4; E.noiseHit(.5, .3, 3000, null, 'highpass'); E.tone(1400, .5, .06, 'sawtooth', null, 0, 0, 120);
        medidor.rotation.z = .4;
        return E.conversa([['VOCÊ', '(O ponteiro gira, gira, gira... e o medidor estoura.)'], ['SEU CEROLDO', 'VOCÊ MONTOU NO TED. Dá pra sentir de longe! A aura dele grudou em você!', '#9fc8ff', { anim: 'treme', ico: '!' }], ['SEU CEROLDO', '...vou etiquetar esse aqui também. “TED, por tabela.”', '#9fc8ff']]);
      }
      const r = ['Aura: 67%. Maneiro. Faltou distinto.', 'Aura: 12%. O medidor pede pra você tentar de novo amanhã.', 'Aura: espirituosa. O medidor riu.', 'Aura: distinta. O ponteiro tirou o chapéu.', 'Aura: “que isso?”. Nunca vi esse resultado.'][(nMed - 1) % 5];
      E.tone(500, .1, .04, 'square'); E.tone(700, .1, .04, 'square', null, .12);
      return E.conversa([['VOCÊ', `(O ponteiro treme e para. Na telinha: “${r}”)`]]);
    });
    ponto(R.hit(1, .8, .8, 2.6, .4, 1.4), 'Baú', async () => {
      await E.conversa([['VOCÊ', '(No fundo do baú, enrolado num pano: um medidor pequenininho, inteiro. A etiqueta diz “o único que nunca quebrou”.)'], ['VOCÊ', '(Eu aponto pra mim. O ponteiro vai até o fim e fica lá: “67”.)'], ['SEU CEROLDO', '...Ninguém nunca deu 67. Fica entre nós.', '#9fc8ff']]);
      segredo('medidor', 'o medidor que nunca quebrou');
    });
  }

  /* ---------- 4. os gêmeos DJ Cerolito e MC Acerolete (a batida) ---------- */
  const sG = casa('gemeos', 37, 7.5, { cor: '#c8a8e8', telhado: 0x4a2a6a, label: 'Entrar no estúdio dos gêmeos',
    placa: placa([['ESTÚDIO ACEROLA', 6], ['DJ CEROLITO · MC ACEROLETE', 3]], 72, 20, '#4a2a6a'),
    sala: { w: 8, d: 6, parede: '#3a2a5a', parede2: '#5a3a8a', papel: 'bola', piso: '#2a2a3a', piso2: '#1a1a2a', teto: 0x1a1028, luz: 0xd8a0ff, forca: 9 } });
  const simon = { ativo: false, seq: [], i: 0, rodada: 0, pads: [], tocando: false };
  {
    const R = sG;
    // caixas de som e a mesa de DJ
    for (const s of [-1, 1]) { R.caixa(.8, 1.6, .7, lam({ color: 0x1a1a22 }), R.cx + s * 3.3, .8, R.cz - 2.4); R.objeto(new THREE.CircleGeometry(.25, 12), 0x5a5a6a, s * 3.3, 1.1, -2.04); R.objeto(new THREE.CircleGeometry(.15, 12), 0x5a5a6a, s * 3.3, .5, -2.04); }
    R.mesa(0, -2.2, { w: 2, d: .8, cor: 0x2a2a34 });
    for (const s of [-1, 1]) R.objeto(new THREE.CylinderGeometry(.22, .22, .04, 16), 0x111111, s * .5, .84, -2.2);
    // os quatro tambores coloridos (o jogo da batida)
    for (let k = 0; k < 4; k++) {
      const x = -1.8 + k * 1.2, z = .2;
      const corpo = R.objeto(new THREE.CylinderGeometry(.38, .34, .6, 12), 0x3a2a1a, x, .3, z); E.circle(R.cx + x, R.cz + z, .36); occ.push(corpo);
      const pele = R.objeto(new THREE.CircleGeometry(.36, 14), basic({ color: CORES_NOTA[k] }), x, .61, z); pele.rotation.x = -Math.PI / 2;
      simon.pads.push(pele);
      ponto(R.hit(.8, .8, .8, x, .45, z), () => simon.ativo ? ['Tambor vermelho', 'Tambor amarelo', 'Tambor verde', 'Tambor azul'][k] : 'Tambor', () => tocaPad(k, true));
    }
    const posT = E.canvasTex(48, 64, g => { g.fillStyle = '#1a0a2a'; g.fillRect(0, 0, 48, 64); g.fillStyle = '#c8a0ff'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('PORTÕES', 24, 12); g.fillText('ABERTOS', 24, 20); g.fillText('DO CLUBEX', 24, 28); g.fillStyle = '#ffd23a'; g.font = '4px monospace'; g.fillText('versão Acerolito', 24, 38); g.fillText('(remix)', 24, 44); });
    R.naParede('o', 0, 1.6, 1, 1.35, posT);
    // o toca-fitas com a fita demo
    const toca = R.objeto(new THREE.BoxGeometry(.6, .3, .3), 0x5a5a6a, 3.2, .95, 1.6); R.mesa(3.2, 1.6, { w: .9, d: .6, cor: 0x2a2a34 }); void toca;
    ponto(R.hit(.8, .6, .6, 3.2, 1, 1.6), 'Toca-fitas', async () => {
      await E.conversa([['VOCÊ', '(Um toca-fitas com uma fita escrita à mão: “DEMO · Portões Abertos do Clubex (versão Acerolito)”. Eu aperto o play...)']]);
      [523, 659, 784, 659, 523, 392, 523].forEach((f, i) => E.tone(f, .16, .04, 'square', null, i * .17));
      await E.conversa([['VOCÊ', '(...é o hino do Clubex. Só que cantado inteiro com “que isso?”. Todas as partes.)'], ['MC ACEROLETE', 'Ninguém pode ouvir isso antes do lançamento! Esquece. Esquece agora.', '#8affd0']]);
      segredo('fita', 'a fita demo dos gêmeos');
    });
    acerolito('DJ CEROLITO', R.cx - 1, R.cz - 1.5, 1, 'rgba(160,80,255,.28)', '#c8a0ff');
    acerolito('MC ACEROLETE', R.cx + 1, R.cz - 1.5, 1, 'rgba(60,220,190,.25)', '#8affd0');
    ponto(R.hit(2.8, 1.4, .8, 0, .7, -1.5), () => V.batida ? 'Os gêmeos' : 'Falar com os gêmeos', async () => {
      if (simon.ativo) return;
      if (V.batida) return E.conversa([['DJ CEROLITO', ['Lá no brejo tem umas pedras que cantam. Elas gostam da nossa batida.', 'Quer tocar de novo? Os tambores tão aí.', 'A banda do Rosengo usa a nossa batida no coreto. Sem pagar.', 'A gente tocou pro Homem-Distinto uma vez. Ele não bateu palma. Falou “eu sei”. Foi o melhor elogio da nossa carreira.'][(V.gemN = (V.gemN || 0) + 1) % 4], '#c8a0ff'], ['MC ACEROLETE', 'Que isso? Que isso! Que isso.', '#8affd0']]);
      await E.conversa([
        ['DJ CEROLITO', 'Que isso? Visita no estúdio! Eu sou o DJ Cerolito.', '#c8a0ff'],
        ['MC ACEROLETE', 'E eu sou a MC Acerolete. Gêmeos. Ela é a mais espirituosa. Eu sou a mais espirituosa também.', '#8affd0'],
        ['DJ CEROLITO', 'A gente fez a batida dos Acerolitos. Quem aprende, ganha aura. Dizem até que as pedras do brejo cantam junto.', '#c8a0ff'],
        ['MC ACEROLETE', 'A gente toca, você repete nos tambores. Pronto?', '#8affd0'],
      ]);
      const i = await E.choice('A batida dos Acerolitos', ['Pronto!', 'Agora não'], 1, 10);
      if (i === 0) comecaSimon();
    }, 'gemeos');
  }
  function tocaPad(k, jogador) {
    const p = simon.pads[k]; if (!p) return;
    E.tone(NOTAS[k], .32, .07, 'square'); E.tone(NOTAS[k] * 2, .2, .02, 'triangle');
    p.material.color.set(0xffffff); E.later(.22, () => p.material.color.set(CORES_NOTA[k]));
    if (!jogador || !simon.ativo || simon.tocando) return;
    if (k !== simon.seq[simon.i]) {
      simon.ativo = false; E.tone(110, .6, .08, 'sawtooth');
      E.later(.5, () => E.conversa([['MC ACEROLETE', 'Que isso? Errou! Fala com a gente pra tentar de novo.', '#8affd0', { anim: 'susto' }]]));
      return;
    }
    simon.i++;
    if (simon.i >= simon.seq.length) {
      simon.rodada++;
      if (simon.seq.length >= BATIDA.length) {
        simon.ativo = false;
        E.later(.6, async () => {
          await E.conversa([['DJ CEROLITO', 'ISSO! A batida inteira! Agora você tem aura de estúdio.', '#c8a0ff', { anim: 'pulo' }], ['MC ACEROLETE', 'Vermelho, verde, amarelo, azul, verde. Não esquece. As pedras do brejo não perdoam.', '#8affd0']]);
          V.batida = 1; salva(); E.conquista('batida');
        });
        return;
      }
      E.later(.8, () => rodadaSimon());
    }
  }
  function rodadaSimon() {
    simon.seq = BATIDA.slice(0, Math.min(BATIDA.length, 3 + simon.rodada)); simon.i = 0; simon.tocando = true;
    E.say(`DJ CEROLITO: Escuta... (${simon.seq.length} batidas)`, 2.2, 'npc');
    simon.seq.forEach((k, i) => E.later(.9 + i * .55, () => tocaPad(k, false)));
    E.later(.9 + simon.seq.length * .55, () => { simon.tocando = false; E.say('MC ACEROLETE: Sua vez! Bate nos tambores.', 2.5, 'npc'); });
  }
  function comecaSimon() { simon.ativo = true; simon.rodada = 0; rodadaSimon(); }

  /* ---------- 5. Mestre Acerolius (os quatro requisitos) ---------- */
  const sM = casa('acerolius', 30, -19, { cor: '#8a7a6a', telhado: 0x2a2a3a, label: 'Entrar na casa do Mestre Acerolius',
    placa: placa([['MESTRE ACEROLIUS', 6], ['AULAS DE REQUISITO', 4]], 72, 20, '#2a2a3a'),
    sala: { w: 8, d: 6, parede: '#4a3a2a', parede2: '#3a2a1a', papel: 'tabua', piso: '#5a3a22', luz: 0xffc880, forca: 8 } });
  {
    const R = sM;
    R.estante(-2.6, -2.6, { w: 2 }); R.estante(.2, -2.6, { w: 2 }); R.estante(3.3, 0, { rot: -Math.PI / 2, w: 1.8 });
    R.mesa(-1, .6, { w: 1.4, d: .8 }); R.cadeira(-1, 1.4, Math.PI);
    const quadroT = E.canvasTex(64, 40, g => { g.fillStyle = '#1e3a2a'; g.fillRect(0, 0, 64, 40); g.fillStyle = '#f4efdc'; g.font = 'bold 5px monospace'; g.textAlign = 'left'; ['OS 4 REQUISITOS:', '1. SER MANEIRO', '2. TER AURA', '3. SER DISTINTO', '4. SER ESPIRITUOSO', '5. ?????'].forEach((t, i) => g.fillText(t, 4, 7 + i * 6.3)); });
    R.naParede('o', .4, 1.6, 1.8, 1.15, quadroT);
    acerolito('MESTRE ACEROLIUS', R.cx + 1.4, R.cz - .6, 1.15, 'rgba(40,40,70,.32)', '#d8c8a0');
    ponto(R.hit(.8, 1.5, .8, 1.4, .7, -.6), 'Mestre Acerolius', async () => {
      if (V.carteirinha) {
        const j = await E.choice('Mestre Acerolius', ['Perguntar do Homem-Distinto', 'Só ouvir a aula'], 1, 20);
        if (j === 0) return E.conversa([['MESTRE ACEROLIUS', 'Ele cumpriu os quatro requisitos antes de existir prova. Eu só escrevi o que ele fez, num quadro.', '#d8c8a0'], ['MESTRE ACEROLIUS', 'Chegou primeiro aos portões do Clubex. Hoje guarda eles. Quando passa por aqui, eu largo o giz e me ajoelho. Giz cai. Respeito não.', '#d8c8a0'], ['MESTRE ACEROLIUS', 'Se quiser ler o caminho dele, procure os quatro marcos de pedra pela vila. E a cartola, no altar da praça.', '#d8c8a0']]);
        return E.conversa([['MESTRE ACEROLIUS', ['Acerolito honorário não para de estudar. Mas pode tirar uma soneca.', 'O quinto requisito? Quem sabe, sabe. Quem não sabe... também não sei.', 'Maneiro, aura, distinto, espirituoso. Repete comigo. Agora de trás pra frente.'][(V.mestreN = (V.mestreN || 0) + 1) % 3], '#d8c8a0']]);
      }
      await E.conversa([
        ['MESTRE ACEROLIUS', 'Hm. Um aluno. Sente-se. Não nessa cadeira, essa é do primeiro Acerolito.', '#d8c8a0'],
        ['MESTRE ACEROLIUS', 'Todo Acerolito cumpre quatro requisitos. Quem acertar a prova ganha a carteirinha de Acerolito honorário.', '#d8c8a0'],
      ]);
      const perguntas = [
        ['Quais são os quatro requisitos de um Acerolito?', ['Alto, forte, rico e famoso', 'Maneiro, aura, distinto e espirituoso', 'Acerola, laranja, limão e caju'], 1],
        ['Um Acerolito vê uma coisa muito estranha. O que ele diz?', ['“Que isso?”', '“Fiu fiu.”', '“El Rosengo.”'], 0],
        ['E se ninguém pedir o espeto do Serjão?', ['Ele assa mesmo assim', 'Ele cobra o dobro', 'Ele não assa. É a regra.'], 2],
      ];
      for (const [q, ops, certo] of perguntas) {
        const i = await E.choice(q, ops, 99, 20);
        if (i !== certo) return E.conversa([['MESTRE ACEROLIUS', i === 99 || i === undefined ? 'O silêncio é espirituoso. Mas não é resposta. Volte quando quiser.' : 'Hm. Não. Estude mais e volte. O quadro na parede não está ali de enfeite.', '#d8c8a0']]);
        E.tone(660, .12, .04, 'square');
      }
      await E.conversa([['MESTRE ACEROLIUS', 'Três de três. Maneiro. Aqui está: a carteirinha de Acerolito honorário.', '#d8c8a0', { anim: 'pulo' }], ['VOCÊ', '(“ACEROLITO HONORÁRIO · válida em Acerolândia e arredores · não vale como RG”.)']]);
      V.carteirinha = 1; salva(); E.ganhaItem('carteirinha'); E.conquista('requisitos');
    }, 'acerolius');
    ponto(R.hit(2, 2, .6, .2, 1, -2.6), 'Estante', async () => {
      await E.conversa([['VOCÊ', '(Livros: “Aura para iniciantes”, “O distinto e o comum”, “Que isso? — uma história oral”... e um livro sem título, mais escuro, lá no alto.)'], ['VOCÊ', '(Eu puxo o livro escuro. Na capa: “O QUINTO REQUISITO”. Todas as páginas estão em branco, menos a última.)'], ['VOCÊ', '(Na última página, a letra do primeiro Acerolito: “...ser amigo. Os outros quatro sozinhos não servem pra nada.”)'], ['MESTRE ACEROLIUS', 'Coloca de volta. Com cuidado. Isso não cai na prova.', '#d8c8a0']]);
      segredo('quinto', 'o quinto requisito');
    });
  }

  /* ---------- 6. a casa do Cerolino (v2.19): o vizinho nerd de Acerolândia e o Homem-Cerolitos ---------- */
  // O Homem-Cerolitos é uma paródia de Peter Parker e do Homem-Aranha: o herói mascarado que cuida da vila e do Clubex à noite,
  // e o Cerolino, um Acerolito nerd, fotógrafo freelancer, sempre atrasado e sem grana, que "nunca está no mesmo lugar que ele".
  // V.cerolitosMan: 1 conversou · 2 descobriu o segredo (a fantasia no baú) → conquista.
  const CE = '#c8a0ff', HC = '#ffd23a';   // v2.21: as cores do herói são o roxo e o amarelo (malha amarela e roxa, cartola preta)
  const sN = casa('cerolino', 47, -9, { r: 2.7, cor: '#6a2fb0', cor2: '#4a1f88', cartola: true, porta: '#f2c81e', label: 'Entrar na casa do Cerolino',
    placa: placa([['CEROLINO', 7], ['FOTOS · CIÊNCIAS · QUADRINHOS', 3]], 80, 22, '#f2c81e', '#2a1448'),
    sala: { w: 9, d: 6.4, parede: '#4a2a7a', parede2: '#6a3fb0', papel: 'bola', piso: '#3a2a4a', piso2: '#2a1f38', teto: 0x1a1030, luz: 0xe0c0ff, forca: 11 } });
  {
    const R = sN;
    R.janela('n', -3, '#2a1448');
    // pôsteres: a capa de um gibi do herói (com o desenho dele), a teia gigante e a tabela periódica das acerolas
    const gibi = E.canvasTex(48, 64, g => { g.fillStyle = '#6a2fb0'; g.fillRect(0, 0, 48, 64); g.fillStyle = '#f2c81e'; g.fillRect(0, 44, 48, 20); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 1; for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(24, 36); g.lineTo(i * 10, 0); g.stroke(); }
      g.drawImage(canvasCerolitosMan(), 12, 18, 24, 42);
      g.fillStyle = '#ffe9a8'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('HOMEM-', 24, 8); g.fillText('CEROLITOS', 24, 15); g.fillStyle = '#2a1448'; g.fillText('Nº 67', 24, 61); });
    const teia = E.canvasTex(48, 48, g => { g.fillStyle = '#1a0f30'; g.fillRect(0, 0, 48, 48); g.strokeStyle = '#e8e0ff'; g.lineWidth = 1; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(24, 24); g.lineTo(24 + Math.cos(a) * 24, 24 + Math.sin(a) * 24); g.stroke(); } for (const r of [6, 12, 18, 23]) { g.beginPath(); for (let i = 0; i <= 8; i++) { const a = i * Math.PI / 4, rr = r * (i % 2 ? .92 : 1); const x = 24 + Math.cos(a) * rr, y = 24 + Math.sin(a) * rr; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      g.fillStyle = '#d0202c'; g.beginPath(); g.arc(24, 24, 3.2, 0, 7); g.fill(); });
    R.naParede('n', -1.55, 1.7, 1.0, 1.0, teia);
    R.naParede('n', 0, 1.7, 1.1, 1.5, gibi);
    const tabela = E.canvasTex(64, 40, g => { g.fillStyle = '#e8e0c8'; g.fillRect(0, 0, 64, 40); for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { g.fillStyle = ['#e87a5a', '#e8c85a', '#7ac87a', '#5aa8e8'][(r + c) % 4]; g.fillRect(3 + c * 6.5, 6 + r * 8, 5.5, 7); } g.fillStyle = '#3a2a1a'; g.font = 'bold 4px monospace'; g.textAlign = 'center'; g.fillText('TABELA PERIÓDICA DAS ACEROLAS', 32, 4); });
    R.naParede('n', 3, 1.7, 1.8, 1.1, tabela);
    const quadro = E.canvasTex(64, 40, g => { g.fillStyle = '#1a3a2a'; g.fillRect(0, 0, 64, 40); g.strokeStyle = '#e8e8d8'; g.lineWidth = 1; g.font = '5px monospace'; g.fillStyle = '#e8e8d8'; g.fillText('F = m·a', 6, 12); g.fillText('E = m·c²', 6, 22); g.fillText('67 = ???', 6, 32); g.beginPath(); g.moveTo(40, 30); g.quadraticCurveTo(48, 4, 58, 30); g.stroke(); });
    R.naParede('o', 0, 1.7, 1.8, 1.1, quadro);
    R.mesa(2.6, -1.6, { w: 1.8, d: .9, cor: 0x2a2a34 });
    const tela = E.canvasTex(64, 40, g => { g.fillStyle = '#06101e'; g.fillRect(0, 0, 64, 40); g.fillStyle = '#5aff9a'; g.font = '5px monospace'; g.fillText('> radio_policia.exe', 3, 8); g.fillText('10-67 assalto na padaria', 3, 16); g.fillText('10-67 gato no telhado', 3, 24); g.fillText('> ligar_pro_clubex?_', 3, 34); });
    R.objeto(new THREE.PlaneGeometry(.8, .5), basic({ map: tela }), 2.6, 1.25, -1.9);
    R.objeto(new THREE.BoxGeometry(.9, .6, .08), 0x14141e, 2.6, 1.25, -1.95);
    R.estante(-3.6, 1.0, { rot: Math.PI / 2, w: 2, cor: 0x3a2a4a });
    R.estante(3.9, .6, { rot: -Math.PI / 2, w: 1.6, cor: 0x3a2a4a });
    R.cama(-2.8, -1.7, { rot: 0, coberta: 0x6a2fb0, lencol: 0xf2c81e });
    // a cartola de reserva, em cima da estante
    R.objeto(new THREE.CylinderGeometry(.2, .2, .26, 12), 0x121014, -3.6, 1.92, 1.0); R.objeto(new THREE.CylinderGeometry(.32, .32, .04, 12), 0x121014, -3.6, 1.78, 1.0); R.objeto(new THREE.CylinderGeometry(.205, .205, .06, 12), 0xd0202c, -3.6, 1.84, 1.0);
    R.planta(1.0, 2.4, .8);
    // bonequinhos em cima da mesa e um modelo de nave pendurado
    for (const [x, c] of [[-.35, 0x6a2fb0], [0, 0xf2c81e], [.35, 0x121014]]) R.objeto(new THREE.CylinderGeometry(.05, .07, .22, 6), c, 2.6 + x, .9, -1.4);
    R.objeto(new THREE.ConeGeometry(.2, .7, 6), 0x8a8aa0, -.6, 2.0, .4).rotation.x = Math.PI / 2;
    R.objeto(new THREE.BoxGeometry(.5, .06, .3), 0x8a8aa0, -.6, 2.0, .15);
    // o Cerolino, no computador
    acerolito('CEROLINO', R.cx + 1.2, R.cz - 1.0, 1.05, 'rgba(60,110,200,.28)', CE);
    let ntCe = 0;
    ponto(R.hit(.9, 1.5, .9, 1.2, .75, -1.0), 'Cerolino', async () => {
      if (!V.cerolitosMan) { V.cerolitosMan = 1; salva(); }
      if (V.cerolitosMan >= 2 && ntCe === 0) { ntCe++; return E.conversa([['CEROLINO', 'Olha... eu não sei o que você viu naquele baú. Mas se viu, fica entre nós. Tá? A cidade precisa dele. E o Clubex também.', CE, { anim: 'treme' }]]); }
      if (ntCe === 0) {
        ntCe++;
        await E.conversa([['CEROLINO', 'Ah! Visita! Cuidado com o bonequinho, é edição limitada. Foram três meses de mesada.', CE],
          ['CEROLINO', 'Eu sou o Cerolino. Fotógrafo freelancer, estudante de ciências e colecionador de quadrinhos. Sempre atrasado, sempre sem grana, sempre com sono.', CE],
          ['VOCÊ', '(Câmera no pescoço, um rádio da polícia chiando no monitor, e uma mancha amarela e roxa na manga. Deve ser tinta. Deve.)']]);
      }
      const i = await E.choice('O que perguntar?', ['Você é o Homem-Cerolitos?', 'Que quadrinhos são esses?', 'Só passei pra dar oi'], 2, 14);
      if (i === 0) await E.conversa([['CEROLINO', 'Eu?! Que isso! Ele é mais alto. E mais descolado. E eu nem... ah.', CE, { anim: 'pulo', ico: '!' }], ['CEROLINO', 'Eu só tiro foto dele. Sempre de longe, sempre borrada. Pergunta pro jornal.', CE], ['CEROLINO', 'E olha que coincidência: ele e eu nunca estamos no mesmo lugar ao mesmo tempo. Que azar o meu.', CE]]);
      else if (i === 1) await E.conversa([['CEROLINO', 'Os do Homem-Cerolitos, claro! Número 1: ele ganha poderes depois de ser picado por uma acerola radioativa.', CE], ['CEROLINO', 'Detalhe que o desenhista errou: acerola não pica. Eu avisei na carta de leitor. Dez cartas.', CE], ['CEROLINO', 'E o número 67 é raro, sabia? Só existe um. Tá comigo. Não, você não pode folhear.', CE]]);
      else await E.conversa([['CEROLINO', 'Oi! Se for passar, fecha a porta. A teia... digo, a corrente de ar bagunça meus papéis.', CE]]);
    }, 'cerolino');
    // o baú: a fantasia, os lançadores de teia caseiros e as fotos recortadas (o segredo)
    R.bau(-1.0, 2.3, Math.PI, 0x6a2fb0);
    ponto(R.hit(1, .8, .8, -1.0, .4, 2.3), 'Baú', async () => {
      if (V.cerolitosMan >= 2) return E.conversa([['VOCÊ', '(A malha amarela e roxa, dobradinha, com a cartola em cima. Cheira a suor de herói e a pipoca.)']]);
      await E.conversa([['VOCÊ', '(Dentro do baú: uma cartola preta com uma aranha vermelha, uma malha amarela e roxa com um Acerolito no peito e dois lançadores feitos de carretel e elástico.)'], ['VOCÊ', '(No fundo, um recorte de jornal: “HERÓI SALVA PADARIA”, e uma foto borrada. A letra miúda: “fotos: Cerolino”.)'], ['VOCÊ', '(Mas... ele disse que nunca estavam no mesmo lugar.)'],
        ['CEROLINO', 'Isso é do figurino de um amigo. Eu só guardo. Cosplay! É cosplay. Ele me empresta o espaço.', CE, { anim: 'susto', ico: '!' }]]);
      V.cerolitosMan = 2; salva(); E.conquista('cerolitosman'); E.sfx.chime();
      E.toast('★ Segredo de Acerolândia<small>a identidade do Homem-Cerolitos · fica entre nós</small>');
    });
  }
  // lá fora: o Homem-Cerolitos na ronda da vila, e o Acerolito que tenta descobrir quem ele é
  {
    // o MESMO personagem dos Portões do Clubex (o desenho original, de pé, em vez de um boneco novo)
    const cv = canvasCerolitosMan(), hAlt = 1.45;
    const heroi = new THREE.Group(), hm = new THREE.Mesh(new THREE.PlaneGeometry(hAlt * cv.width / cv.height, hAlt), basic({ map: E.texFrom(cv), transparent: true, alphaTest: .5, side: THREE.DoubleSide }));
    hm.position.y = hAlt / 2; heroi.add(hm); L.billboards.push(heroi); add(heroi); heroi.position.set(41.8, 0, -9.4); heroi.userData.col = E.circle(41.8, -9.4, .32);
    E.retrato.registra('HOMEM-CEROLITOS', cv, { cor: HC, recorte: { cx: .5, topo: 0, lado: .62 } });
    let nH = 0;
    ponto(heroi.userData.hit = E.hitbox(.9, 1.5, .9, 41.8, .7, -9.4), 'Homem-Cerolitos', async () => {
      if (!V.cerolitosMan) { V.cerolitosMan = 1; salva(); }
      const L1 = [
        [['HOMEM-CEROLITOS', 'Boa noite, cidadão! Seu amigo e vizinho Homem-Cerolitos, à disposição. Grandes poderes trazem grandes... acerolas.', HC, { anim: 'pulo' }]],
        [['HOMEM-CEROLITOS', 'A ronda de hoje: um gato no telhado, a RataBrumga solta e o Clubex quase trancado. Normal. Eu fico de vigia nos portões toda noite. O Homem-Distinto não dorme, mas ajuda.', HC]],
        [['HOMEM-CEROLITOS', 'Identidade secreta? Que isso! Eu nasci assim: com máscara. Pergunta pra qualquer Acerolito.', HC], ['VOCÊ', '(Eles tão tentando descobrir quem você é faz meses.)'], ['HOMEM-CEROLITOS', 'Eu sei. É a melhor parte. Ah, e se um deles te perguntar do Cerolino: nunca ouvi falar. Nunca estive no mesmo lugar que ele.', HC]],
        [['HOMEM-CEROLITOS', 'O segredo de um herói é ter um dia de folga. O meu é quando o jornal paga a foto. Ou seja: nunca.', HC]],
      ];
      return E.conversa(L1[nH++ % L1.length]);
    }, 'cerolitosman');
    GENTE.heroi = heroi; const det = GENTE.detetive = acerolito('ACEROLITO DETETIVE', 34.6, -2.6, 1.05, 'rgba(120,80,40,.3)', '#d8c8a0');
    let nD = 0;
    ponto(det.userData.hit = E.hitbox(.9, 1.5, .9, 34.6, .7, -2.6), 'Acerolito Detetive', () => {
      const L2 = [
        [['ACEROLITO DETETIVE', 'Psiu! Tô investigando. Quem é o Homem-Cerolitos de verdade? Faz quatro meses que a vila inteira tenta descobrir.', '#d8c8a0'], ['ACEROLITO DETETIVE', 'Lista de suspeitos: o Seu Ceroldo (muito baixo). O Mestre Acerolius (muito velho). A Dona Acerolinda (diz que não, mas quem sabe).', '#d8c8a0']],
        [['ACEROLITO DETETIVE', 'Ele salvou a padaria, o gato do Seu Ceroldo e uma fila inteira do Clubex. E nunca deixa uma digital. Só teia.', '#d8c8a0'], ['ACEROLITO DETETIVE', 'Uma pista: ele sempre aparece quando o Cerolino tá atrasado pra alguma coisa. Coincidência, né? Já descartei o Cerolino. Ele é nerd demais.', '#d8c8a0']],
        [['ACEROLITO DETETIVE', 'Se você descobrir, me conta! Eu só quero saber. Não vou contar pra ninguém. (Vou contar pra vila inteira.)', '#d8c8a0']],
        [['ACEROLITO DETETIVE', 'Tem um mistério maior que o Homem-Cerolitos: o Homem-Distinto. Primeiro Acerolito nos portões do Clubex. Eu perguntei como ele chegou.', '#d8c8a0'], ['ACEROLITO DETETIVE', 'Ele respondeu: “eu já sabia”. Passei três dias anotando isso. Ainda não entendi o que eu anotei.', '#d8c8a0']],
      ];
      return E.conversa(L2[nD++ % L2.length]);
    }, 'detetive');
    const cartaz = placa([['PROCURA-SE', 6], ['A IDENTIDADE DO', 4], ['HOMEM-CEROLITOS', 4], ['RECOMPENSA: UM BOLO', 3]], 72, 40, '#d8c8a0', '#3a2a1a');
    quad(1.3, .9, cartaz, 36.2, 1.5, -1.4, Math.PI, { dupla: true });
  }

  /* ---------- a vila por fora: porteiro, Zezé (pega-pega), poço dos desejos, horta ---------- */
  GENTE.porteiro = acerolito('PORTEIRO ACEROLITO', 27.3, -7.8, 1.05, 'rgba(255,140,40,.25)', '#ffb070');
  ponto(E.hitbox(.9, 1.5, .9, 27.3, .7, -7.8), 'Porteiro', () => E.conversa(V.porteiro ? [['PORTEIRO ACEROLITO', ['Aura confirmada. Pode circular.', 'Se vir um pássaro de rosto de gente, não deixa entrar. Ele não tem aura. Tem susto.', 'O brejo é pro sul. Cuidado com as pedras sem flor.', 'Vê o altar da cartola, ali na praça? Quando o Homem-Distinto passa, eu me ajoelho. Todo mundo se ajoelha. É o único dia em que o chão da vila é varrido.', 'O Homem-Distinto foi o primeiro Acerolito a chegar nos portões do Clubex. Eu ainda tô tentando chegar na esquina.'][(V.porteiroN = (V.porteiroN || 0) + 1) % 5], '#ffb070']] : (V.porteiro = 1, salva(), [
    ['PORTEIRO ACEROLITO', 'Alto lá! A placa é clara: só entra quem tem aura.', '#ffb070'],
    ['VOCÊ', 'E como você sabe se eu tenho?'],
    ['PORTEIRO ACEROLITO', '...Você perguntou com educação. Isso é distinto. Distinto conta como aura. Pode passar.', '#ffb070'],
    ['PORTEIRO ACEROLITO', 'Bem-vindo a Acerolândia, a vila dos Acerolitos. As casas estão abertas. Menos a do Rosengo. Quer dizer, essa também. Ele nunca tranca.', '#ffb070']])), 'porteiro');
  // o Zezé: um Acerolitinho que quer brincar de pega-pega (foge quando você chega perto)
  const zeze = { obj: acerolito('ZEZÉ', PRACA.x + 4, PRACA.z + 3, .7, 'rgba(255,230,120,.2)'), vel: 0, pegos: 0, cd: 0, fala: 0, alvo: new THREE.Vector3() };
  ponto(E.hitbox(1.4, 1.2, 1.4, 0, .5, 0, zeze.obj), () => V.zeze ? 'Zezé' : zeze.pegos ? '' : 'Zezé', async () => {
    if (V.zeze) return E.conversa([['ZEZÉ', ['De novo? Amanhã! Hoje cansei.', 'Você é o mais rápido de Acerolândia. Depois do TED.', 'Que isso? Você de novo?', 'Quando o Homem-Distinto passa, eu fico quietinho de joelho no chão. É o único jogo em que eu não corro!'][(V.zezeN = (V.zezeN || 0) + 1) % 4], AC]]);
    if (zeze.pegos) return;
    await E.conversa([['ZEZÉ', 'Que isso? Gente grande! Brinca de pega-pega? Você pega eu três vezes e ganha uma figurinha!', AC, { anim: 'pulo' }]]);
    zeze.pegos = 0; zeze.brincando = true; E.say('(Pega o Zezé três vezes. Encoste nele!)', 3);
  }, 'zeze');
  function tickZeze(dt) {
    const o = zeze.obj, p = E.player.pos, d = Math.hypot(o.position.x - p.x, o.position.z - p.z);
    o.position.y = Math.abs(Math.sin(L.t * (zeze.brincando ? 12 : 4))) * (zeze.brincando ? .15 : .05);
    if (!zeze.brincando) return;
    zeze.cd -= dt;
    if (d < .95 && zeze.cd <= 0) {
      zeze.pegos++; zeze.cd = 1.4; E.tone(880, .1, .05, 'square'); E.tone(1180, .12, .05, 'square', null, .1);
      if (zeze.pegos >= 3) { zeze.brincando = false; V.zeze = 1; salva(); E.later(.3, () => E.conversa([['ZEZÉ', 'Ah não! Você me pegou três vezes! Toma, a figurinha mais rara: o Passarex de óculos escuros.', AC], ['VOCÊ', '(Uma figurinha do Passarex de óculos escuros. Atrás: “Nº 67 de 67”.)']]).then(() => E.conquista('zeze'))); return; }
      E.say(['ZEZÉ: Que isso?! Uma!', 'ZEZÉ: Duas! Tá ficando bom!'][zeze.pegos - 1], 2, 'npc');
    }
    // foge na direção contrária, sem sair da vila, desviando das casas
    if (d < 5.5) {
      let dx = o.position.x - p.x, dz = o.position.z - p.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
      const v = 3 * dt; let nx = o.position.x + dx * v, nz = o.position.z + dz * v;
      if (!em(VILA, nx, nz, 1.2) || Object.values(CASAS).some(c => Math.hypot(nx - c.x, nz - c.z) < c.r + .6) || Math.hypot(nx - PRACA.x, nz - PRACA.z) < 1.4) {   // encurralado: escapa pro lado
        const a = Math.atan2(dx, dz) + (Math.sin(L.t * 3) > 0 ? 1.8 : -1.8); nx = o.position.x + Math.sin(a) * v; nz = o.position.z + Math.cos(a) * v;
      }
      if (em(VILA, nx, nz, 1.2) && !Object.values(CASAS).some(c => Math.hypot(nx - c.x, nz - c.z) < c.r + .6)) { o.position.x = nx; o.position.z = nz; }
    }
  }
  // o poço dos desejos (só concede se pedir)
  { const x = 31.5, z = 2.5, pedra = lam({ color: 0x6a6a72 });
    const anel = add(new THREE.Mesh(new THREE.CylinderGeometry(.9, .95, .8, 12, 1, true), pedra)); anel.position.set(x, .4, z); occ.push(anel); E.circle(x, z, 1);
    const agua = add(new THREE.Mesh(new THREE.CircleGeometry(.85, 12), basic({ color: 0x1e5a7a }))); agua.rotation.x = -Math.PI / 2; agua.position.set(x, .35, z);
    for (const s of [-1, 1]) caixa(.1, 1.6, .1, lam({ color: 0x5a3a22 }), x + s * .85, .8, z, false);
    E.box(1.9, .1, .1, lam({ color: 0x5a3a22 }), x, 1.6, z, { occ: false });
    ponto(E.hitbox(2, 1.2, 2, x, .6, z), 'Poço dos desejos', async () => {
      await E.conversa([['PLACA', '“POÇO DOS DESEJOS · concede, mas só se pedir. (Regra copiada do Pássaro das Esferas, com autorização.)”']]);
      const i = await E.choice('O poço dos desejos', ['Pedir alguma coisa', 'Só olhar a água'], 1, 10);
      if (i !== 0) return E.conversa([['VOCÊ', '(Não pedi nada. O poço também não concedeu nada. Justo.)']]);
      E.tone(1320, .6, .04, 'triangle'); E.tone(1760, .8, .03, 'sine', null, .2);
      await E.conversa([['VOCÊ', 'Eu peço... que o Serjão nunca mais seja levado.'], ['VOCÊ', '(Lá no fundo, a água brilha e aparece uma frase escrita com bolhas: “PEDIDO ANOTADO. DEPENDE DE VOCÊ.”)']]);
      segredo('poco', 'o poço que concede');
    }); }
  // a horta de acerolas (uma delas é dourada)
  { const fr = basic({ color: 0xe8302a }), folha = lam({ color: 0x2f6a30 });
    for (let k = 0; k < 8; k++) { const x = 29 + (k % 4) * 1.6, z = 6.5 + ((k / 4) | 0) * 2.2; const b = add(new THREE.Mesh(new THREE.IcosahedronGeometry(.6, 0), folha)); b.position.set(x, .55, z); E.circle(x, z, .5); for (let j = 0; j < 4; j++) { const m = add(new THREE.Mesh(new THREE.SphereGeometry(.07, 5, 4), fr)); m.position.set(x + Math.cos(j * 1.7) * .5, .5 + (j % 2) * .3, z + Math.sin(j * 1.7) * .5); } }
    quad(1.2, .4, placa([['HORTA COMUNITÁRIA', 5], ['NÃO PISAR', 4]], 64, 20), 28.2, .9, 5.3, Math.PI / 2, { dupla: true }); }

  /* ================= v2.26 · o HOMEM-DISTINTO: altar da cartola, os quatro marcos e a reverência ================= */
  // O primeiro Acerolito a chegar aos portões do Clubex; hoje, o guardião deles. Os quatro marcos contam como ele cumpriu cada requisito no caminho.
  // Progresso em S.flags.distinto = { maneiro, aura, distinto, espirituoso } (save). Ao completar: E.decide('vila_distinto', 1, 'distinto').
  const HDC = '#ff8f8f';
  E.retrato.apelido('HOMEM-DISTINTO', 'homemDistinto', HDC); E.retrato.apelido('ACEROLITO DA PRAÇA', 'acerolito', AC);
  const FD = () => (S.flags.distinto = S.flags.distinto || {});
  const nMarcos = () => ['maneiro', 'aura', 'distinto', 'espirituoso'].filter(k => FD()[k]).length;
  const pedra = lam({ color: 0x7a7a86 });
  const marco = (id, x, z, titulo, sub, falas) => {
    const yaw = Math.atan2(PRACA.x - x, PRACA.z - z), g = add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = yaw;
    const laje = new THREE.Mesh(new THREE.BoxGeometry(.95, 1.6, .24), pedra); laje.position.y = .8; g.add(laje); occ.push(laje);
    const topo = new THREE.Mesh(new THREE.BoxGeometry(1.1, .12, .34), pedra); topo.position.y = 1.66; g.add(topo);
    const ins = new THREE.Mesh(new THREE.PlaneGeometry(.8, .8), basic({ map: placa([[titulo, 6], [sub, 4], ['O PRIMEIRO ACEROLITO', 3]], 64, 64, '#4a4a56', '#ffe9a8') })); ins.position.set(0, .85, .13); g.add(ins);
    const cand = new THREE.Mesh(new THREE.SphereGeometry(.07, 6, 5), basic({ color: 0xffd060 })); cand.position.set(.38, 1.78, 0); g.add(cand);
    E.circle(x, z, .62);
    ponto(E.hitbox(1.4, 1.9, 1.4, x, .95, z), `Marco: ${titulo}`, async () => {
      const novo = !FD()[id], primeiro = novo && nMarcos() === 0;
      await E.conversa(falas());
      if (!novo) return;
      FD()[id] = 1; E.sfx.chime(); E.tone(784, .3, .04, 'triangle', null, .1);
      if (primeiro) E.diario && E.diario.ver('requisitos', true);
      E.toast(`★ Marco do Homem-Distinto<small>${titulo.toLowerCase()} · ${nMarcos()}/4</small>`);
      E.save && E.save();
      if (nMarcos() >= 4) {
        E.decide && E.decide('vila_distinto', 1, 'distinto');
        E.later(1.2, () => E.conversa([['VOCÊ', '(Os quatro marcos juntos. Maneiro, aura, distinto, espirituoso. O caminho inteiro de um Acerolito até os portões.)'], ['VOCÊ', '(No altar, a cartola parece um pouco mais reta. Deve ser coisa da minha cabeça.)']]));
      }
    });
  };
  marco('maneiro', 30.5, -10.5, 'SER MANEIRO', 'a chegada', () => [
    ['PLACA', '“PRIMEIRO MARCO · SER MANEIRO. O primeiro Acerolito chegou aos portões do Clubex sem pressa, assobiando.”'],
    ['PLACA', '“O guarda perguntou o que ele queria. Ele disse: passar. O portão achou maneiro e abriu sozinho.”'],
    ['VOCÊ', '(Maneiro é isso: chegar onde todo mundo trava e fazer parecer uma caminhada.)']]);
  marco('aura', 51, -4.5, 'TER AURA', 'a fila', () => [
    ['PLACA', '“SEGUNDO MARCO · TER AURA. Ele não falou nada. Ficou parado diante do portão por uma hora.”'],
    ['PLACA', '“Quando ele foi embora, a fila inteira tinha se endireitado sem ninguém pedir. Isso é aura.”'],
    ['VOCÊ', '(Eu fico parado uma hora e só consigo uma cãibra.)']]);
  marco('distinto', 42, 4.5, 'SER DISTINTO', 'o brejo', () => [
    ['PLACA', '“TERCEIRO MARCO · SER DISTINTO. Ele atravessou o brejo sem sujar o sapato e pediu licença ao sapo.”'],
    ['PLACA', '“O sapo pediu licença de volta. É assim que se faz.”'],
    ['VOCÊ', '(Distinto é quando até o sapo te trata por senhor.)']]);
  marco('espirituoso', 33.5, -15.5, 'SER ESPIRITUOSO', 'a deixa', () => [
    ['PLACA', '“QUARTO MARCO · SER ESPIRITUOSO. No portão, o segurança disse: só entra quem for espirituoso.”'],
    ['PLACA', '“Ele respondeu: então eu entro, porque o senhor acabou de me dar a deixa. O portão riu primeiro.”'],
    ['VOCÊ', '(Dizem que o segurança riu uma semana inteira. E depois pediu transferência.)']]);

  // o altar da cartola do primeiro Acerolito (e a reverência, opcional)
  { const x = 39, z = -12.5, preto = lam({ color: 0x121014 }), g = add(new THREE.Group()); g.position.set(x, 0, z);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.5, .3, 1.5), pedra); base.position.y = .15; g.add(base); occ.push(base);
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(.42, .55, .7, 8), pedra); ped.position.y = .65; g.add(ped);
    const aba = new THREE.Mesh(new THREE.CylinderGeometry(.46, .46, .05, 14), preto); aba.position.y = 1.025; g.add(aba);
    const copa = new THREE.Mesh(new THREE.CylinderGeometry(.27, .3, .42, 14), preto); copa.position.y = 1.26; g.add(copa);
    const fx = new THREE.Mesh(new THREE.CylinderGeometry(.305, .305, .09, 14), lam({ color: 0xd0202c })); fx.position.y = 1.12; g.add(fx);
    for (const [a, b] of [[-.62, -.62], [.62, -.62], [-.62, .62], [.62, .62]]) { const v = new THREE.Mesh(new THREE.SphereGeometry(.06, 6, 5), basic({ color: 0xffd060 })); v.position.set(a, .36, b); g.add(v); }
    E.circle(x, z, .95);
    const hdFig = add(E.club('homemDistinto', 1.95)); hdFig.visible = false; hdFig.userData.semGorro = true;
    ponto(E.hitbox(1.8, 1.6, 1.8, x, .8, z), 'Altar da cartola', async () => {
      const n = nMarcos();
      await E.conversa([
        ['PLACA', '“ALTAR DO PRIMEIRO ACEROLITO. Aqui descansa a cartola dele. Ele não a usa mais: dizem que a cartola ficou, de tão distinta.”'],
        ['VOCÊ', '(Nem uma poeira. Alguém limpa isso todo dia. De joelhos.)'],
        ['PLACA', '“Ele foi o primeiro Acerolito a chegar aos portões do Clubex. Hoje é o guardião deles. Os Acerolitos o reverenciam e se ajoelham quando ele passa.”'],
        n >= 4 ? ['PLACA', '“Os quatro marcos foram lidos. Quem lê o caminho inteiro já sabe o que ele sabia: o resto é só andar.”']
          : n === 0 ? ['PLACA', '“Quatro marcos contam como ele cumpriu cada requisito no caminho: maneiro, aura, distinto, espirituoso. Estão espalhados pela vila.”']
          : ['PLACA', '“Quatro marcos contam o caminho dele. Ainda faltam alguns, espalhados pela vila.”'],
      ]);
      const i = await E.choice('O altar da cartola', ['Esperar o Homem-Distinto passar', 'Deixar a cartola em paz'], 1, 20);
      if (i === 0) await reverencia(hdFig);
    });
  }
  // a cena curta: o Homem-Distinto atravessa a praça e os Acerolitos se ajoelham. Ele fala pouco: já sabe.
  const fieis = [];
  async function reverencia(hd) {
    const rota = [[44, -12], [40.4, -9.2], [38, -7.4], [35.4, -9.4]], fig = fieis;
    fig.forEach(a => { a.visible = true; a.scale.y = 1; a.rotation.z = 0; });   // rever a placa usa as mesmas figuras
    if (!fig.length) for (const [fx, fz] of [[41.6, -7.4], [39.8, -6.2], [36.8, -8.4], [37.4, -6.2], [40, -10.2]]) { const a = add(E.club('acerolito', 1)); a.position.set(fx, 0, fz); a.userData.semGorro = true; fig.push(a); }
    const caminha = (o, x, z, seg) => new Promise(res => { const x0 = o.position.x, z0 = o.position.z; let t = 0; (L._anims || (L._anims = [])).push(dt => { t += dt; const u = Math.min(1, t / seg); o.position.x = x0 + (x - x0) * u; o.position.z = z0 + (z - z0) * u; o.position.y = Math.abs(Math.sin(t * 5)) * .03; if (u >= 1) { o.position.y = 0; res(); return false; } return true; }); });
    const ajoelha = (o, sim) => { let t = 0; (L._anims || (L._anims = [])).push(dt => { t += dt * 2.5; const u = Math.min(1, t), k = sim ? u : 1 - u; o.scale.y = 1 - .34 * k; o.rotation.z = .18 * k; return u < 1; }); };
    await E.cena(async c => {
      c.titulo('A REVERÊNCIA');
      hd.position.set(rota[0][0], 0, rota[0][1]); hd.visible = true;
      c.corta({ x: 36.6, y: 2.4, z: -3.2 }, { x: 40.4, y: 1.1, z: -9 });
      await c.espera(1.1);
      E.tone(196, 1.2, .03, 'sine'); 
      const ida = (async () => { await caminha(hd, rota[1][0], rota[1][1], 3); await caminha(hd, rota[2][0], rota[2][1], 2.4); })();
      await c.espera(1.6); fig.forEach((a, i) => E.later(i * .25, () => ajoelha(a, true))); E.sfx.knob();
      await ida;
      await E.conversa([['ACEROLITO DA PRAÇA', 'Guardião dos portões. Primeiro de nós.', AC]]);
      await E.conversa([['HOMEM-DISTINTO', 'Eu sei.', HDC]]);
      await caminha(hd, rota[3][0], rota[3][1], 2.2);
      await E.conversa([['HOMEM-DISTINTO', 'Levantem.', HDC]]);
      fig.forEach((a, i) => E.later(i * .2, () => ajoelha(a, false)));
      await c.espera(1.2);
    });
    hd.visible = false; fig.forEach(a => { a.visible = false; });
    if (!V.reverencia) { V.reverencia = 1; salva(); }
  }

  /* ================= o Brejo das Acerolas ================= */
  // o lago (só dá pra atravessar nas pedras: as com flor aguentam, as outras afundam)
  { const t = E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#16465a'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(160,220,255,.18)'; for (let i = 0; i < 18; i++) { g.beginPath(); g.ellipse((i * 23) % 64, (i * 37) % 64, 6 + (i % 4), 2, 0, 0, 7); g.stroke(); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(4, 3);
    const lago = add(new THREE.Mesh(new THREE.CircleGeometry(1, 28), basic({ map: t }))); lago.rotation.x = -Math.PI / 2; lago.scale.set(LAGO.rx, LAGO.rz, 1); lago.position.set(LAGO.x, .03, LAGO.z); L.lagoTex = t;
    const ilha = add(new THREE.Mesh(new THREE.CylinderGeometry(ILHA.r, ILHA.r + .3, .3, 14), lam({ color: 0x4a6a2a }))); ilha.position.set(ILHA.x, .1, ILHA.z);
    quad(1.2, .45, placa([['ILHA DO SAPO', 6]], 48, 16), ILHA.x - 1.2, 1, ILHA.z + 1, .6, { dupla: true });
    // juncos e vitórias-régias em volta
    const junco = lam({ color: 0x5a8a3a });
    for (let k = 0; k < 70; k++) { const a = k / 70 * 6.28 + Math.sin(k) * .05, rr = 1 + (k % 3) * .06; const m = add(new THREE.Mesh(new THREE.ConeGeometry(.04, .9 + (k % 4) * .2, 3), junco)); m.position.set(LAGO.x + Math.cos(a) * LAGO.rx * rr, .45, LAGO.z + Math.sin(a) * LAGO.rz * rr); }
    const reg = basic({ color: 0x3a7a3a }); for (let k = 0; k < 14; k++) { const m = add(new THREE.Mesh(new THREE.CircleGeometry(.35, 8), reg)); m.rotation.x = -Math.PI / 2; m.position.set(LAGO.x - 8 + (k * 5.3) % 17, .04, LAGO.z - 5 + (k * 3.7) % 10); } }
  // as pedras: duas fileiras saindo da margem oeste até a ilha; só as com flor rosa aguentam
  const PEDRAS = [];
  { // o caminho certo faz zigue-zague; as falsas fazem uma linha reta "fácil" até a ilha (e encostam no caminho certo)
    const certas = [[46, 31], [47.05, 30.45], [48.1, 29.95], [49.15, 30.5], [50.15, 31.15], [51.15, 31.8], [52.2, 32.35], [53.3, 31.95], [54.4, 31.6], [55.5, 32.05], [56.55, 32.6], [57.6, 33]];
    const falsas = []; for (let x = 47; x < 57.5; x += 1.12) if (!certas.some(([a, b]) => Math.hypot(a - x, b - 31.05) < 1)) falsas.push([x, 31.05]);
    falsas.push([49.4, 28.9], [53.4, 33.1], [56.4, 30.9]);
    const pm = lam({ color: 0x7a7a82 }), flor = basic({ color: 0xff8fb1 }), miolo = basic({ color: 0xffd23a });
    for (const [lista, boa] of [[certas, true], [falsas, false]]) for (const [x, z] of lista) {
      const m = add(new THREE.Mesh(new THREE.CylinderGeometry(.6, .68, .22, 9), pm)); m.position.set(x, .08, z);
      if (boa) { for (let k = 0; k < 5; k++) { const f = add(new THREE.Mesh(new THREE.SphereGeometry(.06, 5, 4), flor)); f.position.set(x + .22 + Math.cos(k * 1.25) * .08, .24, z - .1 + Math.sin(k * 1.25) * .08); } const c = add(new THREE.Mesh(new THREE.SphereGeometry(.05, 5, 4), miolo)); c.position.set(x + .22, .26, z - .1); }
      PEDRAS.push({ x, z, boa, m, t: 0 });
    } }
  quad(1.6, .6, placa([['PEDRAS DO BREJO', 6], ['SÓ PISE NAS QUE TÊM FLOR', 4]], 64, 22), 45.2, 1, 28.6, Math.PI / 2 - .3, { dupla: true });
  const naAgua = (x, z) => ((x - LAGO.x) / LAGO.rx) ** 2 + ((z - LAGO.z) / LAGO.rz) ** 2 < 1;
  const naIlha = (x, z) => Math.hypot(x - ILHA.x, z - ILHA.z) < ILHA.r - .25;
  const pedraEm = (x, z) => PEDRAS.find(p => Math.hypot(x - p.x, z - p.z) < .7);
  const MARGEM = { x: 45.2, z: 31, yaw: -Math.PI / 2 };
  let afundando = null;
  function tickPedras(dt) {
    const p = E.player.pos, pd = pedraEm(p.x, p.z);
    for (const q of PEDRAS) { if (q !== afundando) q.m.position.y += (.08 - q.m.position.y) * Math.min(1, dt * 3); }
    if (!pd || pd.boa || I.dentro()) { if (afundando && afundando !== pd) afundando = null; return; }
    if (afundando !== pd) { afundando = pd; pd.t = 0; E.tone(140, .3, .04, 'sine'); }
    pd.t += dt; pd.m.position.y = .08 - pd.t * .3;
    if (pd.t > .55) {   // afundou: tchibum, volta pra margem
      afundando = null; E.noiseHit(.5, .3, 900, null, 'lowpass'); E.tone(90, .4, .06, 'sine');
      I.teleporta(MARGEM.x, MARGEM.z, MARGEM.yaw, () => E.say(['(Tchibum! Essa não tinha flor.)', '(A pedra afundou. Só as com flor aguentam.)', '(Molhado até o joelho. Volta pra margem.)'][(Math.random() * 3) | 0], 3));
    }
  }
  // as acerolas douradas (cinco)
  const ACEROLAS = [
    { id: 'ilha', x: ILHA.x + .6, z: ILHA.z - .4, txt: 'na Ilha do Sapo' },
    { id: 'toca', x: 39.2, z: 43.4, txt: 'dentro da toca', label: 'Toca de tronco', fala: '(Um tronco oco, deitado. Lá no fundo, uma luzinha dourada...)' },
    { id: 'juncos', x: 70.5, z: 17.8, txt: 'no meio dos juncos' },
    { id: 'horta', x: 33.8, z: 8.7, txt: 'na horta da vila', label: 'Um pé de acerola diferente', fala: '(Um dos pés de acerola tem uma frutinha que brilha. As outras parecem até com inveja.)' },
    { id: 'mirante', x: 74.2, z: 44.3, txt: 'atrás do mirante' },
  ];
  const ouroM = basic({ color: 0xffd23a }), haloAc = E.canvasTex(16, 16, g => { const r = g.createRadialGradient(8, 8, 0, 8, 8, 8); r.addColorStop(0, 'rgba(255,230,120,.9)'); r.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 16, 16); });
  for (const a of ACEROLAS) {
    if (V.acer[a.id]) continue;
    const g = add(new THREE.Group()); g.position.set(a.x, .55, a.z);
    g.add(new THREE.Mesh(new THREE.SphereGeometry(.13, 8, 6), ouroM));
    const h = new THREE.Mesh(new THREE.PlaneGeometry(.7, .7), new THREE.MeshBasicMaterial({ map: haloAc, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending })); g.add(h); L.billboards.push(g);
    a.obj = g;
    ponto(E.hitbox(.9, .9, .9, a.x, .5, a.z), a.label || 'Acerola dourada', async () => {
      if (V.acer[a.id]) return;
      if (a.fala) await E.conversa([['VOCÊ', a.fala]]);
      V.acer[a.id] = 1; salva(); g.visible = false; E.sfx.chime(); E.tone(1568, .4, .04, 'triangle', null, .1);
      E.toast(`🟡 Acerola dourada<small>${a.txt} · ${nAcer()}/5${nAcer() >= 5 ? ' · leve pra Dona Acerolinda' : ''}</small>`);
    });
  }
  // a toca (tronco oco deitado)
  { const t = add(new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, 3, 12, 1, true), lam({ color: 0x5a3a22, side: THREE.DoubleSide }))); t.rotation.z = Math.PI / 2; t.rotation.y = .3; t.position.set(39.6, .75, 43.6); occ.push(t); E.circle(40.6, 43.3, .8); E.circle(38.6, 43.9, .5); }
  // o pescador do brejo (irmão do pescador do riacho)
  acerolito('PESCADOR DO BREJO', 44.2, 26.8, 1, 'rgba(60,160,80,.25)', '#9fe3aa');
  { const vara = add(new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, 2.2, 4), lam({ color: 0x8a6a3a }))); vara.position.set(45, 1, 27.4); vara.rotation.z = -.9; }
  ponto(E.hitbox(.9, 1.4, .9, 44.2, .7, 26.8), 'Pescador do brejo', () => E.conversa(V.pescador ? [['PESCADOR DO BREJO', ['Shhh. Sapo tem ouvido.', 'Meu irmão pesca no riacho. Eu pesco aqui. A gente não se fala desde a briga do anzol.', 'As pedras sem flor eram do meu avô. Ele pisava em todas. Ele nadava bem.', 'Dizem que o primeiro Acerolito atravessou o brejo sem molhar o sapato. Meu avô jurou que viu. Meu avô jurava muita coisa.'][(V.pescN = (V.pescN || 0) + 1) % 4], '#9fe3aa']] : (V.pescador = 1, salva(), [
    ['PESCADOR DO BREJO', 'Shhh. Peixe do brejo é mais desconfiado que peixe do riacho.', '#9fe3aa'],
    ['PESCADOR DO BREJO', 'Tá vendo as pedras no lago? Só aguentam as que têm florzinha rosa. As outras afundam. Dizem que é pra ninguém chegar fácil na ilha.', '#9fe3aa'],
    ['PESCADOR DO BREJO', 'E lá no fundo, no leste, tem umas pedras que cantam. Ninguém sabe a música. Os gêmeos da vila dizem que sabem. Os gêmeos dizem muita coisa.', '#9fe3aa']])), 'pescador');
  // o mirante: uma torre de madeira; de lá de cima a névoa abre e dá pra ver a árvore do Passarex
  { const x = 72.5, z = 42.5, mad = lam({ color: 0x6a4428 });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) caixa(.18, 5, .18, mad, x + a * .9, 2.5, z + b * .9, false);
    E.box(2.3, .15, 2.3, mad, x, 5, z, { occ: false }); E.box(2.4, .9, .08, mad, x, 5.5, z - 1.15, { occ: false }); E.circle(x, z, 1.3);
    for (let k = 0; k < 9; k++) E.box(.9, .06, .14, mad, x, .4 + k * .55, z + 1.05, { occ: false });
    quad(1.3, .45, placa([['MIRANTE', 6]], 48, 16), x - 1.2, 1.6, z + 1.2, 0, { dupla: true });
    ponto(E.hitbox(1.6, 2, 1.6, x, 1, z + 1.2), 'Subir no mirante', () => mirante(x, z)); }
  async function mirante(x, z) {
    const fogAntes = E.scene.fog && E.scene.fog.density;
    await E.cena(async c => {
      c.titulo('MIRANTE DO MATAGALÉ');
      c.corta({ x, y: 6.2, z }, { x: x - 10, y: 5, z: z - 10 });
      if (E.scene.fog) E.scene.fog.density = .012;
      await c.camera({ x: x - 1, y: 6.6, z: z - 1 }, { x: 0, y: 6, z: -24 }, 3);
      await E.conversa([['VOCÊ', '(Lá de cima a névoa abre. Dá pra ver o labirinto inteiro, a vila com as janelas acesas...)'], ['VOCÊ', '(...e, no norte, a árvore morta. A que não balança com o vento.)']]);
      await c.camera({ x: x - 2, y: 6.4, z: z - 3 }, { x: PRACA.x, y: 1, z: PRACA.z }, 2.4);
      await c.espera(1);
    });
    if (E.scene.fog && fogAntes) E.scene.fog.density = fogAntes;
    if (!V.mirante) { V.mirante = 1; salva(); }
  }
  // as pedras que cantam (no leste) e a gruta escondida atrás da rocha
  const cantam = { seq: [], pedras: [] };
  { const base = [73.6, 24], cor = CORES_NOTA;
    for (let k = 0; k < 4; k++) {
      const x = base[0] - 1.1 + (k % 2) * 2.2, z = base[1] + (k < 2 ? 0 : 2.4) + (k % 2) * .3;
      const m = add(new THREE.Mesh(new THREE.DodecahedronGeometry(.55, 0), lam({ color: 0x6a6a72, emissive: new THREE.Color(cor[k]).multiplyScalar(.15) }))); m.position.set(x, .45, z); m.scale.y = 1.3; E.circle(x, z, .55); occ.push(m);
      cantam.pedras.push(m);
      ponto(E.hitbox(1.1, 1.2, 1.1, x, .5, z), () => V.gruta ? 'Pedra que canta' : ['Pedra vermelha', 'Pedra amarela', 'Pedra verde', 'Pedra azul'][k], () => cantaPedra(k));
    }
    quad(1.6, .6, placa([['AS PEDRAS CANTAM', 5], ['A BATIDA DE QUEM TEM AURA', 4]], 72, 22, '#2a2a3a'), 71.4, 1.1, 22.4, Math.PI / 2, { dupla: true });
  }
  const rochaG = add(new THREE.Mesh(new THREE.DodecahedronGeometry(1.9, 0), lam({ color: 0x5a5a62 }))); rochaG.position.set(76.6, 1.6, 26.6); rochaG.scale.set(.8, 1.2, 1.3); occ.push(rochaG);
  if (V.gruta) rochaG.position.set(78, 1.2, 30.6);
  function cantaPedra(k) {
    const m = cantam.pedras[k]; E.tone(NOTAS[k] / 2, .5, .08, 'triangle'); E.tone(NOTAS[k], .4, .04, 'sine'); m.scale.y = 1.5; E.later(.25, () => { m.scale.y = 1.3; });
    if (V.gruta) return;
    cantam.seq.push(k); if (cantam.seq.length > BATIDA.length) cantam.seq.shift();
    if (cantam.seq.length === BATIDA.length && cantam.seq.every((v, i) => v === BATIDA[i])) {
      V.gruta = 1; salva(); cantam.seq = [];
      E.later(.5, () => { BATIDA.forEach((n, i) => E.later(i * .3, () => E.tone(NOTAS[n], .35, .05, 'triangle'))); });
      E.later(2.2, () => { E.noiseHit(1.2, .4, 200); L.glitchT = .3; let t = 0; (L._anims || (L._anims = [])).push(dt => { t += dt; rochaG.position.set(76.6 + Math.min(1, t) * 1.4, 1.6 - Math.min(1, t) * .4, 26.6 + Math.min(1, t) * 4); rochaG.rotation.x += dt * 2; return t < 1.2; }); E.toast('A gruta abriu<small>atrás da rocha, no leste do brejo</small>'); });
    } else if (cantam.seq.length >= 3 && !V.batida && Math.random() < .3) E.say('(As pedras soam bonito, mas parecem esperar uma batida certa. Os gêmeos da vila tocam umas parecidas.)', 4);
  }
  // a gruta: cogumelos que brilham, o mural da história dos Acerolitos e o baú
  { const t = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#3a3438'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 160, ['#2a2428', '#4a4448']); }); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(5, 4);
    const ch = add(new THREE.Mesh(new THREE.PlaneGeometry(GRUTA.x1 - GRUTA.x0, GRUTA.z1 - GRUTA.z0), lam({ map: t }))); ch.rotation.x = -Math.PI / 2; ch.position.set((GRUTA.x0 + GRUTA.x1) / 2, .02, (GRUTA.z0 + GRUTA.z1) / 2);
    const pm = lam({ map: t }), gx = (GRUTA.x0 + GRUTA.x1) / 2, gz = (GRUTA.z0 + GRUTA.z1) / 2;
    caixa(GRUTA.x1 - GRUTA.x0, 3.4, .4, pm, gx, 1.7, GRUTA.z0 - .2); caixa(GRUTA.x1 - GRUTA.x0, 3.4, .4, pm, gx, 1.7, GRUTA.z1 + .2); caixa(.4, 3.4, GRUTA.z1 - GRUTA.z0, pm, GRUTA.x1 + .2, 1.7, gz);
    const teto = add(new THREE.Mesh(new THREE.PlaneGeometry(GRUTA.x1 - GRUTA.x0, GRUTA.z1 - GRUTA.z0), lam({ color: 0x1a1618 }))); teto.rotation.x = Math.PI / 2; teto.position.set(gx, 3.4, gz); occ.push(teto);   // teto: a neve de Natal não cai aqui dentro
    const cog = basic({ color: 0x6affc0 }); for (let k = 0; k < 18; k++) { const m = add(new THREE.Mesh(new THREE.SphereGeometry(.09, 5, 4), cog)); m.position.set(GRUTA.x0 + 1 + (k * 3.7) % (GRUTA.x1 - GRUTA.x0 - 2), .12, GRUTA.z0 + .5 + (k * 2.3) % (GRUTA.z1 - GRUTA.z0 - 1)); }
    const muralT = E.canvasTex(128, 48, g => { g.fillStyle = '#4a3a2a'; g.fillRect(0, 0, 128, 48); g.fillStyle = '#e8d8b0'; g.font = 'bold 6px monospace'; g.textAlign = 'center'; g.fillText('A HISTÓRIA DOS ACEROLITOS', 64, 8);
      const cena = (x, t) => { g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(x, 26, 6, 0, 7); g.fill(); g.fillStyle = '#1a1a1a'; g.fillRect(x - 5, 17, 10, 3); g.fillRect(x - 3, 12, 6, 5); g.fillStyle = '#e8d8b0'; g.font = '4px monospace'; g.fillText(t, x, 42); };
      cena(16, 'MANEIRO'); cena(48, 'AURA'); cena(80, 'DISTINTO'); cena(112, 'ESPIRITUOSO'); });
    const mural = add(new THREE.Mesh(new THREE.PlaneGeometry(5, 1.9), lam({ map: muralT }))); mural.position.set(GRUTA.x1 - .02, 1.7, gz); mural.rotation.y = -Math.PI / 2;
    ponto(E.hitbox(.4, 1.9, 5, GRUTA.x1 - .2, 1.7, gz), 'O mural', () => E.conversa([['VOCÊ', '(Uma pintura antiga, com tinta de acerola: quatro Acerolitos, cada um com um requisito.)'], ['VOCÊ', '(Num cantinho, bem pequeno, um quinto desenho: dois Acerolitos de mãos dadas. Embaixo, raspado: “SER AMIGO”.)'], ['VOCÊ', '(E, do lado, alguém riscou depois, com outra letra: “¡EL ROSENGO!”)']]));
    const lz = add(new THREE.PointLight(0x6affc0, 0, 10, 1.4)); lz.position.set(gx, 2.4, gz); L.luzGruta = lz;
  }
  // moedas novas (entram no fim da lista do Matagalé, pra não mexer nas que já foram pegas)
  const moedas = [[ILHA.x - .8, null, ILHA.z + .6], [80.5, null, 24], [82.5, null, 26.5], [80.5, null, 29], [36, null, -10]];

  /* ================= a vida da vila (v1.9.0): quem anda, quem senta na fogueira e as conversas em balão (vida.js, vida-falas.js) ================= */
  const vida = criaVida(E, L, { x0: VILA.x0, x1: VILA.x1, z0: VILA.z0, z1: VILA.z1, pode: () => !I.dentro() && onde(E.player.pos.x, E.player.pos.z) === 'vila' });
  { const X = MATAGALE, mora = (id, g, o) => vida.npc(id, { g, hit: g.userData.hit, col: g.userData.col, falas: X.solo[id] || [], reage: X.reage[id] || [], alt: 1.05, cor: AC, ...o }), tronco = a => [PRACA.x + Math.cos(a) * 3.2, PRACA.z + Math.sin(a) * 3.2, 'senta', .36];
    const novo = (id, x, z, alt, tom) => { const [nome, cor, falas] = NOVOS[id], g = GENTE[id] = acerolito(nome, x, z, alt, tom, cor); let k = 0; ponto(g.userData.hit = E.hitbox(1, 1.6, 1, x, .8, z), nome[0] + nome.slice(1).toLowerCase(), () => E.conversa(falas[k++ % falas.length].map(t => [nome, t, cor])), 'acerolito'); return g; };
    mora('heroi', GENTE.heroi, { alt: 1.45, cor: HC, vel: 1.15, pontos: [[41.8, -9.4], [46.6, -1.6, 'olha'], [35, -9.4], [30, -4.6, 'olha'], [43, 7.4]] });
    mora('detetive', GENTE.detetive, { cor: '#d8c8a0', vel: .9, pontos: [[34.6, -2.6], [40.6, -9.6, 'mexe'], [31.6, -8.8, 'olha'], [46.8, 1.8, 'mexe'], [37.4, 2.6, 'olha'], tronco(2.1)] });
    mora('porteiro', GENTE.porteiro, { tipo: 'fica', cor: '#ffb070' });
    mora('zeze', zeze.obj, { hit: null, alt: .7, vel: 1.9, semY: 1, livre: () => !zeze.brincando, pontos: [[42, -2], [36, 1.4], [49.6, -1.4], [33, -6.4], [41.4, 7.6]] });
    mora('horta', novo('horta', 30.6, 4.9, 1, 'rgba(70,190,80,.28)'), { cor: '#a8e08a', vel: .75, pontos: [[30.6, 4.9, 'mexe'], [34.6, 7.6, 'mexe'], [33.6, 1.6, 'olha'], [31.4, 10.4, 'mexe']] });
    mora('pressa', novo('pressa', 45.4, 3.2, .95, 'rgba(255,90,160,.24)'), { cor: '#ff9ac8', vel: 2.1, pontos: [[45.4, 3.2], [30, -6], [40.4, -18.6], [50.4, 6.6], [36.4, 8.6], [46.6, -12]] });
    mora('sono', novo('sono', tronco(5.3)[0], tronco(5.3)[1], 1.05, 'rgba(90,100,220,.26)'), { cor: '#b0b8ff', vel: .55, sentado: tronco(5.3), pontos: [tronco(5.3), tronco(3.7), tronco(.4), [40.6, 2.4, 'olha']] });
    vida.conversas(X.papos); }

  /* ================= a biblioteca (v1.19.0) ================= */
  const biblioteca = montaBiblioteca(E, L, { I, occ, ponto, add, caixa, quad, placa, trilha, V, salva });

  /* ================= laço ================= */
  const tick = (dt, t) => {
    for (const [i, c] of fogo.chamas.entries()) { c.scale.set(1 + Math.sin(t * 9 + i) * .08, 1 + Math.sin(t * 13 + i * 2) * .15, 1 + Math.cos(t * 8 + i) * .08); }
    fogo.luz.intensity = 8 + Math.sin(t * 11) * 1.4;
    if (L.lagoTex) L.lagoTex.offset.set(t * .01, Math.sin(t * .3) * .02);
    for (const a of ACEROLAS) if (a.obj && a.obj.visible) { a.obj.position.y = .55 + Math.sin(t * 2 + a.x) * .08; a.obj.rotation.y += dt; }
    if (L.luzGruta) L.luzGruta.intensity = V.gruta ? 6 + Math.sin(t * 2) : 0;
    if (sR.larenjo) { const o = sR.larenjo.obj; o.position.y = .12 + Math.sin(t * 2.6) * .1; }   // ele flutua um pouquinho (as asas)
    tickZeze(dt); tickPedras(dt); vida.tick(dt); biblioteca.tick(dt, t);
  };
  const anda = (x, z) => {
    if (em(ENTRADA, x, z, 0) && Math.abs(z + 6) < .7) return true;
    if (em(VILA, x, z)) return true;
    if (em(PASSA, x, z)) return true;
    if (em(BREJO, x, z)) { if (naAgua(x, z)) return !!pedraEm(x, z) || naIlha(x, z); return true; }
    if (V.gruta && (em(GRUTA, x, z) || (x > BREJO.x1 - 1 && x < GRUTA.x0 + 1 && z > 24.6 && z < 28.4))) return true;
    return I.anda(x, z);
  };
  // onde o jogador está (pra dica e pra trocar de lugar sem o boné atrapalhar)
  const onde = (x, z) => I.onde(x, z) ? 'casa' : (em(ENTRADA, x, z, -.5) || em(VILA, x, z, -.5) || em(PASSA, x, z, -.5)) ? 'vila' : (em(BREJO, x, z, -.5) || em(GRUTA, x, z, -.5)) ? 'brejo' : null;
  // dica dentro da vila: o que ainda falta fazer de opcional
  const dica = p => {
    const lugar = onde(p.x, p.z);
    if (!lugar) return null;
    const v3 = (x, z) => new THREE.Vector3(x, 1.2, z);
    if (lugar === 'casa') return { text: 'Pra sair, a porta fica atrás de você (parede de baixo).', target: v3(I.onde(p.x, p.z).cx, I.onde(p.x, p.z).z1 - .5) };
    if (ctx.rosengoEspera && ctx.rosengoEspera()) return { text: 'O El Rosengo espera na porta da casa dele, no norte da vila (o telhado é um boné). Leve o boné até ele.', target: v3(CASAS.rosengo.x + .9, CASAS.rosengo.z + 6.6) };
    if (ctx.missao && ctx.missao()) return { text: ctx.missao() + ' O labirinto fica pelo portão oeste da vila.', target: v3(18, -6) };
    if (V.boloPedido && !V.bolo) { const f = ACEROLAS.find(a => !V.acer[a.id]); if (f) return { text: `Acerola dourada: ${f.txt}. (${nAcer()}/5)`, target: v3(f.x, f.z) }; return { text: 'Leve as cinco acerolas pra Dona Acerolinda.', target: v3(CASAS.acerolinda.x, CASAS.acerolinda.z) }; }
    if (!V.larenjo) return { text: 'A casa do El Rosengo (o telhado é um boné) fica no norte da vila. Alguém mora lá.', target: v3(CASAS.rosengo.x, CASAS.rosengo.z + 3.6) };
    if (!V.biblio) return { text: 'A torre de pedra no nordeste da vila é a Biblioteca dos Acerolitos. Dá para entrar e ler.', target: v3(48.5, -20.6) };
    if (V.batida && !V.gruta) return { text: 'As pedras que cantam ficam no leste do brejo. Toque a batida dos gêmeos.', target: v3(73.6, 25) };
    return { text: 'Acerolândia: casas pra visitar, o brejo no sul e segredos escondidos. (' + SEGREDOS.filter(k => V.seg[k]).length + '/' + SEGREDOS.length + ' segredos)', target: v3(PRACA.x, PRACA.z) };
  };
  return { biblioteca, anda, tick, moedas, onde, dica, I, CASAS, V, PEDRAS, simon, cantam, ACEROLAS, zeze, mirante, vida, GENTE };
}
