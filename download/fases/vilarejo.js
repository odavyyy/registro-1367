// A VILA DO PRECIPÍCIO (v1.8.0) · a cidadezinha que se via lá embaixo, do mirante da floresta de cogumelos. Desce-se (e sobe-se) por uma escada de corda.
// Opcional: a campanha não depende daqui. Cinco missões curtas, no molde da vila dos Acerolitos; o progresso fica em E.META.vilarejo (vale pra todos os saves).
//   pat  o exame de paternidade (Batata, casa do Mago, Nabuco)      ped  as três pedrinhas do Sigma
//   fof  a fofoca que passa de boca em boca (Ouriço)                col  a colher da fuga (Jerualdo)            per  a peruca fujona (Grizelda, Esquelêncio)
// Cada missão é um número em V.q: 0 = não pediram ainda, 1..n = etapa, 9 = pronta. V.ativa = a última em que você mexeu (é a que aparece no OBJETIVO e na dica).
// Com o boné do Rosengo, o Sigma, o Batata e o Ouriço trocam de corpo (outro-lado.js).
import { kit } from './mundo.js';
import { criaInteriores } from './interiores.js';
import { criaOutroLado, moaiPapelao } from './outro-lado.js';
import { tela, telaSigma, COR, PAPO, HONRA } from './vilarejo-elenco.js';
import { cenaVilarejo } from './cenas-novas.js';
import { criaVida } from './vida.js';
import { VILAREJO } from './vida-falas.js';

const MASM = { x: 9.5, z: 15.7 };   // v1.9.0: a boca da masmorra, no fim da rua do sul
const ESCADA = { x: -20.7, z: 0 }, CASA = { x: -10.5, z: 13.6 }, CADEIA = { x: 14.5, z: 11.6 }, FIM = 9;
const MISSOES = ['pat', 'ped', 'fof', 'col', 'per'];
const NOME = { pat: 'EXAME DE PATERNIDADE', ped: 'SIGMA PEDRINHAS', fof: 'FOFOCA EXPRESSA', col: 'O PLANO INFALÍVEL', per: 'A PERUCA FUJONA' };

export function build(E, L) {
  const { THREE, lam, basic } = E, S = E.state, rnd = E.rnd, V3 = THREE.Vector3; E.seed(1403);
  const V = E.META.vilarejo = Object.assign({ q: {}, ped: {}, honra: 0, ativa: '' }, E.META.vilarejo || {}), q = id => V.q[id] || 0, salva = () => E.salvarMeta();
  const PASSEIO = !!S.clubex;   // com amigos: todo mundo conversa, ninguém pede favor
  E.scene.background = new THREE.Color(0x1a1450); E.scene.fog = new THREE.FogExp2(0x34286a, .017); E.camera.far = 90;
  L.floor = 'stone'; L.speed = 2.3; L.eye = 1.6; L.reach = 2.7; L.clock = t => (Math.floor(t * 1.3) % 5 === 0 ? '?' : '0') + '0:67';
  E.osd('▶ PLAY', 'VILA DO PRECIPÍCIO · ??:??');
  L.spawn = S.prevId === 'masmorra' ? { x: MASM.x, z: MASM.z - 3, yaw: 0 } : { x: ESCADA.x + 1.9, z: ESCADA.z, yaw: -Math.PI / 2 };
  const Z = kit(E, L), add = o => E.add(o), ruas = (x, z) => x > -20.6 && x < 19.6 && z > -15.4 && z < 18.4 && Math.hypot(x, z * 1.12) < 21.4;

  /* ================= o céu, o vale e o paredão da floresta ================= */
  const longe = add(new THREE.Group());
  longe.add(Z.ceu({ grad: [[1, '#070626'], [.55, '#1a1460'], [.25, '#3a2494'], [.07, '#7a3cb0'], [-.02, '#c25aa8'], [-.18, '#2a2470'], [-1, '#0a0a24']], nuvens: { cor: '#4a2ab4', cor2: '#c48cff', de: .47, ate: .74, escala: 2.2, torce: .9, forca: .85, alt0: .0, alt1: .62 }, estrelas: E.isTouch ? 400 : 800,
    clarao: [{ az: Math.PI / 2, el: .04, raio: .9, cor: '#ff7ab0', forca: .7 }, { az: 0, el: .02, raio: .7, cor: '#4ae0d0', forca: .35 }] }));
  Z.lua(longe, { az: Math.PI / 2 + .35, el: .33, tam: 7.5, cor: '#f2f0ff', sombra: '#8c92d8', halo: '#8a7cff' });
  Z.serra(longe, { raio: 76, base: -8, alt: 14, pico: 15, cor: '#2a2276', bruma: '#7a46ac', freq: 4.2, seed: 4 }); Z.serra(longe, { raio: 66, base: -8, alt: 10, pico: 9, cor: '#141248', bruma: '#43308c', freq: 6, seed: 9 });
  add(new THREE.HemisphereLight(0xb4a6ff, 0x2a2430, 1.75)); const luar = add(new THREE.DirectionalLight(0xa8bcff, 1)); luar.position.set(14, 16, -8);
  const terra = Z.tela(64, 64, g => { g.fillStyle = '#2c4a3a'; g.fillRect(0, 0, 64, 64); Z.manchas(g, 64, 64, 460, ['#24402f', '#365a42', '#3f5038', '#4a4468'], 1, 3); }, { nitido: true, rep: [18, 18] });
  Z.malha(L.group, new THREE.CircleGeometry(72, 40), lam({ map: terra }), 0, 0, 0).rotation.x = -Math.PI / 2;
  const pedraM = Z.solido('#3a3670', { emissive: new THREE.Color('#0e0c2a') });
  { // o paredão: a beirada do planalto da floresta, com os cogumelos lá em cima e o mirante de onde se vê a vila
    const geo = new THREE.PlaneGeometry(74, 13, 30, 6), p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), perto = Math.abs(x) < 2.4; p.setZ(i, (perto ? 0 : (Z.ruido(x * .35, y * .5, 3) - .5) * 2.6 - .7) - (y + 6.5) * .05 - Math.max(0, Math.abs(x) - 16) * -.18); } geo.computeVertexNormals();
    const par = add(new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: '#3a3670', emissive: '#0e0c2a', flatShading: true, side: THREE.DoubleSide }))); par.position.set(-21.9, 6.4, 0); par.rotation.y = Math.PI / 2; L.occluders.push(par);
    const tampo = Z.malha(L.group, new THREE.BoxGeometry(14, .6, 74), Z.solido('#1f4a3a', { emissive: new THREE.Color('#081a12') }), -29.6, 12.9, 0); void tampo;
    [[-24, -12, 2.6, '#c8302c'], [-25, -5.5, 2, '#8a3ac8'], [-24.6, 6, 2.4, '#e87a2a'], [-25.5, 12, 3, '#2a7ad8'], [-24.2, 18, 1.8, '#c83a8a'], [-26, -19, 2.8, '#2a7ad8']].forEach(([x, z, s, c]) => Z.cogumelo(L.group, x, z, s, c, '#f4ecff', 13.1));
    Z.malha(L.group, new THREE.CylinderGeometry(2.6, 1.9, 1.1, 12), pedraM, -22.4, 12.8, 0); Z.brilho(L.group, '#ffb040', 2.6, -20.6, 14.6, 1.8, .8);
    // a escada de corda
    const corda = lam({ color: 0xc8a068 }), deg = lam({ color: 0x8a5a32 }); for (const s of [-1, 1]) { const c = add(new THREE.Mesh(new THREE.CylinderGeometry(.045, .045, 13, 5), corda)); c.position.set(-20.98, 6.5, s * .42); } const im = new THREE.InstancedMesh(new THREE.BoxGeometry(.09, .07, .96), deg, 27), o = new THREE.Object3D(); for (let i = 0; i < 27; i++) { o.position.set(-20.95, .4 + i * .47, 0); o.rotation.x = Math.sin(i * 1.9) * .05; o.updateMatrix(); im.setMatrixAt(i, o.matrix); } im.computeBoundingSphere(); add(im);
  }
  // a mata em volta, um riacho e as casas de longe
  Z.pinheiros(L.group, E.isTouch ? 120 : 210, () => { const a = Z.R() * 6.283, r = 25 + Z.R() * 30, x = Math.sin(a) * r, z = Math.cos(a) * r; return x < -19 ? [44 + Z.R() * 12, 0, z] : [x, 0, z]; }, '#152a4a', 3.6);
  Z.castelo(L.group, { x: 14, y: 5, z: -58, s: 1.1, pedra: '#2a2c78', pedra2: '#3c3e98', telhado: '#171448' });
  Z.voa(Z.dragao(L.group, { s: 1, cor: '#1c6a8a', barriga: '#6ad0c0', asa: '#25488a', olho: '#c8ff6a' }), { cx: 12, cz: -44, y: 24, r: 17, vel: .2, fase: 1.4 });

  /* ================= ruas, praça e casas ================= */
  const calc = Z.pedrinhas('#2c2838', ['#6a6078', '#7a6e84', '#584e68', '#847488']);
  const RUAS = [[[-20.4, 0], [-9, -.4], [0, 0]], [[0, 0], [-6, 6], [-10.5, 10.4]], [[0, 0], [7, 5], [13, 7.6]], [[0, 0], [0, -8.2]], [[-7, -7.4], [7, -7.4]], [[0, 0], [9, -2.6], [16, -2]], [[0, 0], [2.6, 8], [4.4, 13.6]], [[3.6, 11.4], [7, 12.6], [MASM.x, MASM.z - 1.8]]];
  RUAS.forEach((r, i) => Z.estrada(L.group, r, i ? 2.1 : 2.6, calc, { y: .03 + i * .003 }));
  Z.malha(L.group, new THREE.CircleGeometry(5.2, 20), lam({ map: calc }), 0, .06, 0).rotation.x = -Math.PI / 2;
  const naRua = (x, z, m = 1.5) => Math.hypot(x, z) < 5.4 || RUAS.some(r => r.some((a, i) => { const b = r[i + 1]; if (!b) return false; const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k) < m; }));
  const casa = (x, z, o, cols) => { const c = Z.casinha(L.group, x, z, o); for (const [a, b, r] of cols) E.circle(a, b, r); return c; };
  const TOM = [['#8a76a8', '#1c6a70', '#2a9a92'], ['#9a7a62', '#7a2a5a', '#a83a72'], ['#7a8a72', '#38307a', '#5048a0'], ['#a08a6a', '#7a3a2a', '#a8583a']], T = (i, o) => ({ reboco: TOM[i][0], telha: TOM[i][1], telha2: TOM[i][2], ...o });
  casa(-13.4, -10.4, T(1, { rotY: .8, w: 3.6, h: 2.5, d: 3, torta: .08 }), [[-13.4, -10.4, 1.95]]);
  casa(-16.6, -6, T(3, { rotY: 1.2, w: 3, h: 2.2, d: 2.6, torta: -.07 }), [[-16.6, -6, 1.6]]);
  casa(12.6, -11.4, T(0, { rotY: -.7, w: 3.8, h: 2.8, d: 3, torta: -.09 }), [[12.6, -11.4, 2]]);
  casa(5.4, 16.6, T(2, { rotY: Math.PI, w: 3.6, h: 2.4, d: 2.8, torta: .06 }), [[4.6, 16.6, 1.5], [6.2, 16.6, 1.5]]);
  casa(-17.4, 8.4, T(2, { rotY: 1.9, w: 2.8, h: 2.1, d: 2.4, torta: -.1 }), [[-17.4, 8.4, 1.55]]);
  casa(18.6, -3, T(3, { rotY: -Math.PI / 2, w: 4.6, h: 3, d: 3.2, torta: .07 }), [[18.6, -4.4, 1.6], [18.6, -3, 1.6], [18.6, -1.6, 1.6]]);   // a taberna
  casa(-2.6, -15.2, T(0, { w: 3.2, h: 2.4, d: 2.6, torta: .05 }), [[-2.6, -15.2, 1.7]]); casa(23.5, 5, T(1, { rotY: -1.6, w: 3.4 }), []); casa(-7, 21, T(3, { rotY: 2.8, w: 3.4 }), []);
  Z.moinho(L.group, -13, 0, -16.6, .7);   // o mesmo que gira acima do penhasco, visto da floresta
  const placaT = (linhas, w = 96, h = 26, fundo = '#4a2e1c', cor = '#ffe9a8') => E.canvasTex(w, h, g => { g.fillStyle = fundo; g.fillRect(0, 0, w, h); g.strokeStyle = cor; g.strokeRect(1.5, 1.5, w - 3, h - 3); g.fillStyle = cor; g.textAlign = 'center'; const tot = linhas.reduce((a, l) => a + l[1] * 1.3, 0); let y = (h - tot) / 2; for (const [t, s] of linhas) { y += s * 1.3; g.font = `bold ${s}px monospace`; g.fillText(t, w / 2, y - s * .3); } });
  const quad = (w, h, tex, x, y, z, ry = 0, o = {}) => { const m = add(new THREE.Mesh(new THREE.PlaneGeometry(w, h), basic({ map: tex, transparent: !!o.transp, alphaTest: o.transp ? .4 : 0, side: o.dupla ? THREE.DoubleSide : THREE.FrontSide }))); m.position.set(x, y, z); m.rotation.y = ry; return m; };
  const mad = lam({ color: 0x6a4428 }), madE = lam({ color: 0x3e2818 }), poste = (x, z, h = 2.4) => { E.box(.1, h, .1, madE, x, h / 2, z, { occ: false }); E.circle(x, z, .12); };
  // o portal da vila, logo depois da escada
  for (const s of [-1, 1]) { E.box(.28, 3.4, .28, mad, -16.2, 1.7, s * 1.75, { occ: false }); E.circle(-16.2, s * 1.75, .2); } E.box(.3, .3, 4.1, mad, -16.2, 3.4, 0, { occ: false });
  const pv = placaT([['VILA DO PRECIPÍCIO', 9], ['HABITANTES: 52 · CABELOS: 9', 5]], 120, 30); quad(3.1, .78, pv, -16.36, 2.86, 0, -Math.PI / 2); quad(3.1, .78, pv, -16.04, 2.86, 0, Math.PI / 2);
  quad(2.6, .56, placaT([['TABERNA DO CARECA', 9]]), 16.9, 2.5, -3, -Math.PI / 2);
  // o monumento: um pente dourado
  { const pedra = lam({ color: 0x8a84a0 }), ouro = basic({ color: 0xe8b830 }); for (const [r, h, y] of [[1.3, .3, .15], [.95, .5, .55], [.7, .9, 1.25]]) { const m = add(new THREE.Mesh(new THREE.CylinderGeometry(r * .94, r, h, 8), pedra)); m.position.y = y; } E.circle(0, 0, 1.25);
    const pente = add(new THREE.Group()); pente.position.y = 2.5; const cb = (w, h, x, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .14), ouro); m.position.set(x, y, 0); pente.add(m); }; cb(1.5, .32, 0, .35); for (let i = 0; i < 9; i++) cb(.08, .7, -.68 + i * .17, -.1 - (i === 5 ? -.18 : 0)); Z.anima((dt, t) => { pente.rotation.y = t * .5; pente.position.y = 2.5 + Math.sin(t * 1.2) * .06; }); Z.brilho(L.group, '#ffd060', 3, 0, 2.5, 0, .35);
    ler(E.hitbox(2.2, 1.8, 2.2, 0, .9, 0), 'Monumento', () => [['PLACA', '“AO ÚLTIMO PENTE. Usado pela última vez na véspera do dia em que o Pássaro das Esferas apareceu. A vila não esquece. A cabeça reflete.”'], ['VOCÊ', '(Falta um dente no pente. Alguém escreveu embaixo: “fui eu, squik”.)']]); }
  // lampiões
  for (const [x, z] of [[-9, 2.4], [-4.6, -4.4], [4.8, -4.2], [5.2, 4.6], [-4.8, 4.4], [11, -4.6], [-13.4, 8.4], [8.6, 9.4], [1, 11.2]]) { poste(x, z); const b = add(new THREE.Mesh(new THREE.OctahedronGeometry(.2, 0), Z.luz('#ffd070'))); b.position.set(x, 2.6, z); Z.brilho(L.group, '#ffa030', 2.2, x, 2.6, z, .6); }
  for (const [x, y, z, f, d, c] of [[0, 3.6, 1.5, 15, 15, 0xffb860], [0, 3, -9, 13, 13, 0xffa850], [-8.5, 3.2, 9, 12, 12, 0xc89aff], [12.6, 2.8, 7.4, 11, 11, 0xff9a50]]) { const l = add(new THREE.PointLight(c, f, d, 1.4)); l.position.set(x, y, z); }
  // varal de bandeirinhas na praça e barris soltos
  { const cor = [0xc83a4a, 0xffd23a, 0x4a8ae8, 0x5ac85a], im = new THREE.InstancedMesh(new THREE.ConeGeometry(.14, .3, 3), basic({ color: 0xffffff }), 44), o = new THREE.Object3D(), c = new THREE.Color(); let n = 0; for (const [[ax, az], [bx, bz]] of [[[-4.6, -4.4], [4.8, -4.2]], [[4.8, -4.2], [5.2, 4.6]], [[5.2, 4.6], [-4.8, 4.4]], [[-4.8, 4.4], [-4.6, -4.4]]]) for (let i = 0; i < 11; i++) { const k = (i + .5) / 11; o.position.set(ax + (bx - ax) * k, 2.45 - Math.sin(k * Math.PI) * .45, az + (bz - az) * k); o.rotation.set(Math.PI, k, 0); o.updateMatrix(); im.setMatrixAt(n, o.matrix); im.setColorAt(n, c.set(cor[n++ % 4])); } im.computeBoundingSphere(); add(im); }
  for (const [x, z, s] of [[16.6, -.2, 1], [16.4, -5.6, 1], [-9.4, -10.4, .9], [9.2, -11, 1], [-15.4, 3.4, .9]]) { const b = add(new THREE.Mesh(new THREE.CylinderGeometry(.36 * s, .32 * s, .9 * s, 9), mad)); b.position.set(x, .45 * s, z); for (const y of [.2, .7]) { const a = add(new THREE.Mesh(new THREE.CylinderGeometry(.375 * s, .375 * s, .06, 9, 1, true), lam({ color: 0x2a2a30 }))); a.position.set(x, y * s, z); } E.circle(x, z, .38 * s); }
  { const livre = (x, z) => ruas(x, z) && !naRua(x, z, 1.6) && L.circles.every(c => Math.hypot(c.x - x, c.z - z) > c.r + .3) && !(x < -7 && x > -14 && z > 10.6) && !(x > 10.4 && z > 8.4); const pos = () => { for (let k = 0; k < 12; k++) { const x = -20 + Z.R() * 39, z = -15 + Z.R() * 33; if (livre(x, z)) return [x, z]; } return [0, -40]; };
    Z.capim(L.group, E.isTouch ? 260 : 520, () => { const [x, z] = pos(); return [x, 0, z]; }, ['#3a6a4a', '#4a8a5a', '#5a5a8a']); Z.flores(L.group, E.isTouch ? 110 : 220, () => { const [x, z] = pos(); return [x, .1 + Z.R() * .15, z]; }, ['#6ac8ff', '#ffa8d8', '#c89aff', '#ffe08a']); }
  Z.vagalumes(L.group, 60, [-19, 18, .4, 4, -14, 17], '#ffe8a0', .04);

  /* ================= falar, ler, usar ================= */
  let falando = false; const livre = () => !falando && !S.dlg && !S.choosing && !S.cine;
  function ponto(obj, label, fn) { return E.interact(obj, { mp: true, label: () => { if (!livre()) return ''; const t = typeof label === 'function' ? label() : label; return t ? '[E] ' + t : ''; }, act: () => { if (!livre()) return; falando = true; Promise.resolve(fn()).catch(e => console.error('vilarejo', e)).finally(() => { falando = false; }); } }); }
  function ler(obj, label, linhas) { return ponto(obj, label, () => E.conversa(linhas())); }
  const vez = {}, papo = id => E.conversa(PAPO[id][(vez[id] = (vez[id] ?? -1) + 1) % PAPO[id].length]);
  // v1.17.0: S.flags.missoes anota, na campanha, o favor que foi começado ('ini') e o que foi terminado ('fim'). Favor nunca aceito não aparece ali (escolhas.js, culpas)
  const passa = (id, n) => { const M = S.flags.missoes = S.flags.missoes || {}; M[id] = n === FIM ? 'fim' : 'ini'; E.salvaFlags && E.salvaFlags(); V.q[id] = n; V.ativa = n === FIM ? (MISSOES.find(m => q(m) > 0 && q(m) < FIM) || '') : id; salva(); };
  const quer = async (perg, sim, nao) => await E.choice(perg, [sim, nao], 1, 25) === 0;
  function conclui(id, item) { passa(id, FIM); E.sfx.chime(); E.tone(784, .5, .05, 'triangle', null, .15); if (item) E.ganhaItem(item); const n = MISSOES.filter(m => q(m) === FIM).length; E.later(item ? 3.2 : .5, () => E.toast(`★ ${NOME[id]}<small>favores da vila: ${n}/${MISSOES.length}</small>`)); if (n === MISSOES.length) { E.conquista('vilarejo'); E.later(7, () => E.say('GOBLIN DOS IMPOSTOS: Morador honorário! Passe aqui no portal!', 4, 'npc')); } }

  /* ================= os moradores ================= */
  const OL = criaOutroLado(E, L, { pode: () => I.onde(E.player.pos.x, E.player.pos.z) ? '(Aqui dentro, não. O boné precisa de céu aberto.)' : null }), G = {};
  function figura(nome, alt) { const c = tela(nome), g = add(new THREE.Group()), m = new THREE.Mesh(new THREE.PlaneGeometry(alt * 160 / 222, alt), basic({ map: E.texFrom(c), transparent: true, alphaTest: .5, side: THREE.DoubleSide })); m.position.y = alt / 2; g.add(m); g.userData.semGorro = true; g.userData.m = m; L.billboards.push(g); return g; }
  function morador3(id, nome, x, z, alt, cor, fn, o = {}) {
    const g = G[id] = figura(nome, alt); g.position.set(x, 0, z); E.retrato.registra(nome, tela(nome), { cor, recorte: { cx: .5, topo: o.topo || 0, lado: o.lado || .95 } }); if (!o.semCol) g.userData.col = E.circle(x, z, .34);
    const ph = rnd() * 6, m = g.userData.m; Z.anima((dt, t) => { m.position.y = alt / 2 + Math.max(0, Math.sin(t * 2.1 + ph)) * .035; m.rotation.z = Math.sin(t * 1.1 + ph) * .012; });
    const h = o.hit || [1.05, alt + .2, 1.05]; g.userData.hit = ponto(E.hitbox(h[0], h[1], h[2], x + (h[3] || 0), h[1] / 2, z + (h[4] || 0)), () => o.label ? o.label() : 'Falar com ' + (o.art || 'o ') + (o.apelido || nome[0] + nome.slice(1).toLowerCase()), fn); return g;
  }
  const VC = t => ['VOCÊ', t];
  const sg = (t, o) => ['SIGMA SIGMA BOY', t, COR.sigma, o], bt = (t, o) => ['BATATA', t, COR.batata, o], ou = (t, o) => ['OURIÇO', t, COR.ourico, o], je = (t, o) => ['JERUALDO', t, COR.jerualdo, o];
  const gz = (t, o) => ['GRIZELDA', t, COR.goblin, o], gg = (t, o) => ['GUARDA GORGULHO', t, COR.goblin, o], fu = (t, o) => ['FUNGA', t, COR.funga, o], es = (t, o) => ['ESQUELÊNCIO', t, COR.osso, o], nb = (t, o) => ['NABUCO', t, COR.nabuco, o];

  /* ---------- o mercado ---------- */
  const listra = (a, b) => E.canvasTex(32, 16, g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(i * 8, 0, 8, 16); } });
  function banca(x, z, a, b, nome) { E.box(2.6, .9, .8, mad, x, .45, z, { solid: true }); E.box(2.75, .07, .95, madE, x, .93, z, { occ: false }); for (const s of [-1, 1]) { E.box(.1, 2.5, .1, madE, x + s * 1.3, 1.25, z - 1.5, { occ: false }); E.box(.1, 2.3, .1, madE, x + s * 1.3, 1.15, z + .35, { occ: false }); } E.solid(x - 1.35, x + 1.35, z - 1.6, z - .4); const t = add(new THREE.Mesh(new THREE.BoxGeometry(3, .08, 2.3), lam({ map: listra(a, b) }))); t.position.set(x, 2.45, z - .55); t.rotation.x = .12; quad(1.9, .42, placaT([[nome, 9]], 96, 21), x, 2.12, z + .42); }
  banca(-6, -9, '#e85a9a', '#fff0f4', 'PERUCAS'); banca(0, -10.4, '#6a5ae8', '#e8e8ff', 'BOTICA'); banca(6, -9, '#d8484a', '#fff4d8', 'GOIABAS');
  for (const [dx, c] of [[-.9, 0xff6ab0], [-.3, 0xe8b83a], [.35, 0x5a3a22], [.95, 0x4ac8d8]]) { const p = add(new THREE.Mesh(new THREE.SphereGeometry(.13, 7, 5), lam({ color: 0xd8c8a8 }))); p.position.set(-6 + dx, 1.1, -8.9); const c2 = add(new THREE.Mesh(new THREE.IcosahedronGeometry(.19, 0), lam({ color: c }))); c2.position.set(-6 + dx, 1.2, -8.93); if (dx === .95) c2.scale.set(1, 1.5, 1); }
  [0x7aff8a, 0xc89aff, 0xff8a6a, 0x6ad8ff, 0xffe06a].forEach((c, i) => { const f = add(new THREE.Mesh(new THREE.CylinderGeometry(.05, .1, .28, 7), basic({ color: c, transparent: true, opacity: .88 }))); f.position.set(-.9 + i * .42, 1.1, -10.3); });
  { const im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.11, 0), lam({ color: 0xffffff }), 26), o = new THREE.Object3D(), c = new THREE.Color(); for (let i = 0; i < 26; i++) { const dir = i >= 13; o.position.set(6 + (dir ? .55 : -.55) + (Z.R() - .5) * .8, 1.04 + (i % 13 > 8 ? .13 : 0), -9 + (Z.R() - .5) * .5); o.updateMatrix(); im.setMatrixAt(i, o.matrix); im.setColorAt(i, c.set(dir ? 0xb8e05a : 0xf28aa8)); } im.computeBoundingSphere(); add(im); }
  const bal = [2.4, 1.9, 1.7, 0, .7];   // atrás do balcão: a mira pega o balcão inteiro
  morador3('grizelda', 'GRIZELDA', -6, -10, 1.45, COR.goblin, falaGrizelda, { semCol: 1, hit: bal, art: 'a ' });
  morador3('nabuco', 'NABUCO', 0, -11.45, 2.1, COR.nabuco, falaNabuco, { semCol: 1, hit: bal });
  morador3('funga', 'FUNGA', 6, -10, 1.55, COR.funga, falaFunga, { semCol: 1, hit: bal, art: 'a ' });

  /* ---------- a praça e a entrada ---------- */
  E.box(1.5, .75, .6, mad, -12.4, .38, -2.5, { solid: true }); quad(1.3, .4, placaT([['TAXAS', 10]], 64, 20), -12.4, .55, -2.19);
  morador3('imposto', 'GOBLIN DOS IMPOSTOS', -12.4, -3.3, 1.4, COR.goblin, () => MISSOES.every(m => q(m) === FIM) && !V.honra ? (V.honra = 1, salva(), E.conversa(HONRA)) : papo('imposto'), { hit: [1.6, 1.7, 1.9, 0, .5], apelido: 'Goblin dos Impostos', lado: 1 });
  E.box(1.9, .1, .5, mad, 4, .46, 1.9, { occ: false }); for (const s of [-1, 1]) E.box(.1, .45, .45, madE, 4 + s * .8, .22, 1.9, { occ: false }); E.solid(3.1, 4.9, 1.65, 2.15);
  morador3('osso', 'ESQUELÊNCIO', 4, 1.35, 1.75, COR.osso, falaOsso, { semCol: 1, hit: [1.5, 1.8, 1.4, 0, .3] });
  const poePeruca = () => { const m = G.osso.userData.m, c = tela('ESQUELÊNCIO DE PERUCA'); m.material.map = E.texFrom(c); m.material.needsUpdate = true; E.retrato.registra('ESQUELÊNCIO', c, { cor: COR.osso, recorte: { cx: .5, topo: 0, lado: .95 } }); }; if (q('per') === FIM) poePeruca();
  // Pingo corre em volta da praça
  morador3('pingo', 'PINGO', -3.2, 2.6, .95, COR.goblin, () => papo('pingo'), { semCol: 1 });
  { const g = G.pingo, h = g.userData.hit; let a = 2.4, para = 0; Z.anima((dt, t) => { const p = E.player.pos, d = Math.hypot(p.x - g.position.x, p.z - g.position.z); if (S.dlg || d < 2.2 || g.userData.fica) { para = 1.2; } para -= dt; if (para < 0) a += dt * .42; g.position.set(Math.cos(a) * 3.3, para < 0 ? Math.abs(Math.sin(t * 9)) * .16 : 0, Math.sin(a) * 3.3); if (Math.hypot(g.position.x - 4, g.position.z - 1.6) < 1.3 && para < 0) a += dt * .9; h.position.set(g.position.x, .6, g.position.z); }); }

  /* ---------- a casa do Mago e do Macaco ---------- */
  Z.casinha(L.group, CASA.x, CASA.z, { rotY: Math.PI, w: 5.4, h: 3.3, d: 4.2, reboco: '#9a86c0', telha: '#4a2a9a', telha2: '#6a46c8', torta: .08 }); E.solid(CASA.x - 2.7, CASA.x + 2.7, CASA.z - 2.1, CASA.z + 2.1);
  { const parede = E.box(5.4, 3.3, 4.2, new THREE.MeshBasicMaterial({ visible: false }), CASA.x, 1.65, CASA.z); void parede;
    const pano = lam({ color: 0x5a3ac8 }), cone = Z.malha(L.group, new THREE.ConeGeometry(1.15, 2.8, 9), pano, CASA.x + 1.5, 6.4, CASA.z - .2); cone.rotation.z = -.22; const aba = Z.malha(L.group, new THREE.CylinderGeometry(1.75, 1.75, .12, 12), pano, CASA.x + 1.2, 5.1, CASA.z - .2); aba.rotation.z = -.22; for (const [x, y, z] of [[.9, 6, -.95], [1.9, 5.8, -.95], [1.6, 6.9, -.6]]) Z.malha(L.group, new THREE.OctahedronGeometry(.16, 0), Z.luz('#ffd23a'), CASA.x + x, y, CASA.z + z);
    quad(3, .8, placaT([['MAGO & MACACO', 10], ['(SÓCIO!)', 6]], 112, 30, '#3a2478', '#ffd23a'), CASA.x, 2.72, CASA.z - 2.16, Math.PI); Z.cogumelo(L.group, -14.6, 12.4, 1.5, '#c83a8a'); E.circle(-14.6, 12.4, .55);
    // a caixa de correio com as contas
    poste(-8, 10.6, 1); E.box(.5, .35, .3, lam({ color: 0xc83a4a }), -8, 1.1, 10.6, { occ: false }); ler(E.hitbox(.8, 1.5, .8, -8, .8, 10.6), 'Caixa de correio', () => [['VOCÊ', '(Quarenta cobranças do Goblin dos Impostos, uma propaganda de peruca e um cartão: “Feliz dia dos pais. Do seu filho. O Batata.” Está aberto. Alguém leu mais de uma vez.)']]); }
  let W = null;
  const I = criaInteriores(E, L, { ponto: (obj, label, fn) => E.interact(obj, { mp: true, label: () => livre() ? '[E] ' + label() : '', act: () => { if (livre()) fn(); } }),
    aoEntrar: () => { W = { f: E.scene.fog, b: E.scene.background }; E.scene.fog = new THREE.FogExp2(0x140c1a, .03); E.scene.background = new THREE.Color(0x0a0810); longe.visible = false; }, aoSair: () => { if (W) { E.scene.fog = W.f; E.scene.background = W.b; W = null; } longe.visible = true; } });
  const sala = I.sala('mago', { w: 9, d: 7, parede: '#6a5a94', parede2: '#7a68a8', papel: 'bola', piso: '#7a5436', teto: 0x2a2040, luz: 0xe8c8ff, forca: 12 });
  { const b = I.batente({ cor: '#5a2a7a' }); b.g.position.set(CASA.x, 0, CASA.z - 2.12); b.g.rotation.y = Math.PI; add(b.g); I.porta(sala, { x: CASA.x, z: CASA.z - 2.6, yaw: Math.PI }, 'Entrar na casa do Mago e do Macaco', { visual: b }); }
  L.walkable = (x, z) => ruas(x, z) || I.anda(x, z);
  // por dentro
  sala.cama(-3.6, -2.2, { coberta: 0x5a3ac8, lencol: 0xe8e0ff, madeira: 0x4a2a5a }); sala.cama(3.7, -2.3, { coberta: 0xe8b83a, lencol: 0xfff4d8, madeira: 0x6a4428 }); sala.estante(-.2, -3.15, { w: 2, cor: 0x4a2a5a }); sala.mesa(-3.2, 1.3, { w: 1.7, d: .9 }); sala.bau(3.5, 1.4, -.6, 0x5a2a7a); sala.planta(1.6, -3, 1); sala.janela('o', .2, '#3a2a7a'); sala.janela('l', 0, '#3a2a7a');
  sala.tapete(0, .8, 3.2, 2.4, g => { g.fillStyle = '#3a2478'; g.fillRect(0, 0, 32, 32); g.fillStyle = '#ffd23a'; for (const [x, y] of [[6, 6], [25, 8], [8, 25], [24, 24], [16, 16]]) g.fillRect(x, y, 3, 3); g.strokeStyle = '#c89aff'; g.strokeRect(2, 2, 28, 28); });
  { const cz = E.quadro('passaroEsferas', 1, 1.3, '#2a1a3a', 'GOIABAS DOCES'); add(cz); cz.position.set(sala.cx + 2, 1.7, sala.z0 + .03); ler(sala.hit(1.1, 1.4, .3, 2, 1.7, -3.35), 'Cartaz do filme', () => [['CARTAZ', '“GOIABAS DOCES. Estrelando: o Mago, o Macaco (sócio) e um pássaro que ninguém contratou.”'], ['VOCÊ', '(No canto, a lápis: “no fim todo mundo fica careca. Cabelo de verdade. Não usamos dublê.”)']]);
    const rec = sala.naParede('o', -1.6, 1.7, .9, 1.1, E.canvasTex(36, 44, g => { g.fillStyle = '#e8dcc0'; g.fillRect(0, 0, 36, 44); g.fillStyle = '#5a2a1a'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; g.fillText('RECEITA', 18, 8); for (let i = 0; i < 6; i++) g.fillRect(5, 13 + i * 5, 26 - (i % 3) * 5, 1); })); void rec; ler(sala.hit(.4, 1.3, 1.1, -4.35, 1.7, -1.6), 'Receita na parede', () => [['VOCÊ', '(“Poção Capilar Milagrosa: água, camomila, corante verde. Preço: sessenta e sete goiabas. Se reclamarem, dizer que o cabelo é tímido.”)']]);
    ler(sala.hit(1.2, 1, 1, 3.5, .5, 1.4), 'Baú', () => [['VOCÊ', '(Um contrato de sociedade. A letra do Macaco, bem pequena, no rodapé: “sócio, sócio, sócio”. A assinatura do Mago é um desenho de goiaba.)']]);
    ler(sala.hit(1.3, 1, 2.1, -3.6, .5, -2.2), 'A cama do Mago', () => [['VOCÊ', '(Embaixo do travesseiro tem um desenho: um chapéu grande de mãos dadas com um chapéu pequeno. Está assinado “Batata”. Está gasto de tanto dobrar.)']]); }
  const escova = add(new THREE.Group()); { const c = new THREE.Mesh(new THREE.BoxGeometry(.34, .06, .12), lam({ color: 0xa83a7a })), s = new THREE.Mesh(new THREE.BoxGeometry(.2, .07, .1), lam({ color: 0xf4ecd0 })); s.position.set(.06, .06, 0); escova.add(c, s); escova.position.set(sala.cx - 3.2, .86, sala.cz + 1.3); }
  escova.visible = q('pat') < 2;
  ponto(sala.hit(1.7, .9, 1, -3.2, .8, 1.3), () => 'Mesa' + (q('pat') === 1 ? ': a escova de cabelo do Mago' : ''), async () => {
    if (q('pat') !== 1 || PASSEIO) return E.conversa([VC(escova.visible ? '(Uma escova de cabelo com um fio só. A etiqueta diz: “NÃO TOCAR. É O QUE SOBROU.”)' : '(Um bilhete no lugar da escova: “Macaco, foi você?” Embaixo, outra letra: “sócio não rouba, sócio pega emprestado”.)')]);
    escova.visible = false; passa('pat', 2); E.sfx.pick(); await E.conversa([VC('(A escova do Mago. Tem um único fio de cabelo, com um lacinho.)'), VC('(Agora é levar pro Nabuco, na botica do mercado.)')]);
  });

  /* ---------- Sigma Sigma Boy: um moai de verdade, três vezes o tamanho de todo mundo ---------- */
  const SIG = { x: -3.6, z: 12.4 }, ALT = 3.5, sigma = add(new THREE.Group()), sig = new THREE.Group(); sigma.position.set(SIG.x, 0, SIG.z); sigma.add(sig); sigma.userData.semGorro = true;
  const pedT = E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#8c949c'; g.fillRect(0, 0, w, h); E.speckle(g, w, h, 900, ['#7c848c', '#9aa2aa', '#6c747e', '#a8b0b6']); }), pedM = lam({ map: pedT, flatShading: true });
  const moai = (alt, m) => { const g = new THREE.Group(), N = 14, AN = [[0, .31, .2, .22], [.1, .31, .22, .22], [.2, .25, .23, .2], [.27, .25, .33, .2], [.36, .27, .33, .22], [.46, .27, .27, .24], [.6, .275, .25, .25], [.7, .265, .2, .25], [.745, .28, .31, .25], [.8, .275, .3, .25], [.92, .25, .23, .23], [.99, .2, .15, .18], [1, .01, .01, .01]], pos = [], uv = [], idx = [];
    AN.forEach(([y, hw, f, b]) => { for (let i = 0; i <= N; i++) { const a = i / N * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), p = v => Math.sign(v) * Math.pow(Math.abs(v), .55); pos.push(p(s) * hw * alt, y * alt, p(c) * (c > 0 ? f : b) * alt); uv.push(i / N * 3, y * 3); } });
    for (let j = 0; j < AN.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); } const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, m));
    const cx = (w, h, d, x, y, z, mt = m, rx = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w * alt, h * alt, d * alt), mt); b.position.set(x * alt, y * alt, z * alt); b.rotation.x = rx; g.add(b); return b; }, esc = basic({ color: 0x1a1a22 });
    const nz = new THREE.Mesh(new THREE.CylinderGeometry(.045 * alt, .1 * alt, .25 * alt, 4, 1), m); nz.rotation.set(-.16, Math.PI / 4, 0, 'YXZ'); nz.rotation.set(0, Math.PI / 4, 0); nz.position.set(0, .6 * alt, .29 * alt); g.add(nz); cx(.2, .05, .13, 0, .49, .3); cx(.24, .03, .06, 0, .405, .325, lam({ color: 0x767e88 })); cx(.22, .014, .07, 0, .387, .325, esc); cx(.2, .03, .06, 0, .365, .325, lam({ color: 0x767e88 }));
    for (const s of [-1, 1]) { cx(.055, .32, .12, s * .285, .58, -.01); cx(.13, .045, .02, s * .13, .69, .235, esc); } return g; };
  const corpo = moai(ALT, pedM); sig.add(corpo); E.circle(SIG.x, SIG.z, 1.05); E.retrato.registra('SIGMA SIGMA BOY', telaSigma(), { cor: COR.sigma, recorte: { cx: .5, topo: 0, lado: 1 } }); { const occ = E.box(1.7, 3.2, 1.4, new THREE.MeshBasicMaterial({ visible: false }), SIG.x, 1.6, SIG.z); void occ; }
  const orb = [0, 1, 2].map(i => Z.malha(sig, new THREE.DodecahedronGeometry(.16 + i * .04, 0), pedM, 0, 0, 0)), voo = { y: 0 };
  Z.anima((dt, t) => { const p = E.player.pos, a = Math.atan2(p.x - SIG.x, p.z - SIG.z); let d = a - sig.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); sig.rotation.y += d * Math.min(1, dt * .9); sig.position.y = voo.y; const pc = OL.dim(); orb.forEach((o, i) => { o.visible = !pc; const w = t * (.7 + i * .15) + i * 2.1; o.position.set(Math.cos(w) * 1.6, 1.4 + i * .8 + Math.sin(t + i) * .2, Math.sin(w) * 1.6); o.rotation.set(w, w * .7, 0); }); });
  ponto(E.hitbox(2.6, 3.3, 2.6, SIG.x, 1.65, SIG.z), 'Falar com o Sigma Sigma Boy', falaSigma);
  // Batata e Ouriço, um de cada lado da porta
  morador3('batata', 'BATATA', -13, 9.4, 1.05, COR.batata, falaBatata, { topo: .24, lado: .9 }); morador3('ourico', 'OURIÇO', -7, 8.4, .95, COR.ourico, falaOurico);
  OL.troca('sigma', sig, moaiPapelao(E, ALT * .94)); OL.troca('batata', G.batata, 1.25); OL.troca('ourico', G.ourico, .85);

  /* ---------- a prisão ---------- */
  const muroT = E.canvasTex(64, 64, (g, w, h) => { g.fillStyle = '#5a5670'; g.fillRect(0, 0, w, h); for (let y = 0; y < 64; y += 11) for (let x = (y / 11) % 2 ? -8 : 0; x < 64; x += 17) { g.fillStyle = ['#6a6680', '#625e78', '#726e8a'][(x + y) % 3 < 0 ? 0 : (x + y) % 3]; g.fillRect(x + 1, y + 1, 15, 9); } }), muro = lam({ map: muroT }), ferro = lam({ color: 0x4a4a56 });
  { const { x, z } = CADEIA, w = 6.8, d = 4.6, h = 3, f = z - d / 2, tras = z + d / 2; E.box(w, h, .4, muro, x, h / 2, tras); for (const s of [-1, 0, 1]) E.box(.4, h, d, muro, x + s * w / 2, h / 2, z); E.box(w + .6, .35, d + .6, muro, x, h + .15, z); for (let i = 0; i < 8; i++) E.box(.5, .45, .35, muro, x - w / 2 + .1 + i * .95, h + .55, f - .1, { occ: false }); E.box(w, .5, .3, muro, x, h - .2, f, { occ: false });
    const barras = new THREE.InstancedMesh(new THREE.CylinderGeometry(.045, .045, h - .4, 5), ferro, 16), o = new THREE.Object3D(); for (let i = 0; i < 16; i++) { const c = i < 8 ? -1 : 1; o.position.set(x + c * w / 4 + ((i % 8) - 3.5) * .37, (h - .4) / 2, f); o.updateMatrix(); barras.setMatrixAt(i, o.matrix); } barras.computeBoundingSphere(); add(barras); E.box(w, .08, .1, ferro, x, 1.5, f, { occ: false }); E.solid(x - w / 2 - .2, x + w / 2 + .2, f - .1, tras + .2);
    const palha = lam({ color: 0xc8a85a }); for (const s of [-1, 1]) { const p = add(new THREE.Mesh(new THREE.CylinderGeometry(.75, .85, .18, 8), palha)); p.position.set(x + s * 2.1, .09, z + 1.1); } const ch = add(new THREE.Mesh(new THREE.PlaneGeometry(w, d), lam({ color: 0x4a4658 }))); ch.rotation.x = -Math.PI / 2; ch.position.set(x, .05, z);
    quad(2.8, .55, placaT([['PRISÃO DA VILA', 10]], 96, 20, '#2a2838', '#ffe9a8'), x, 2.82, f - .17, Math.PI); quad(1.5, .7, E.canvasTex(64, 30, g => { g.clearRect(0, 0, 64, 30); g.strokeStyle = '#d8d4e8'; g.lineWidth = 2; for (let k = 0; k < 13; k++) { const a = 5 + k * 4.4; g.beginPath(); if (k % 5 === 4) { g.moveTo(a - 18, 20); g.lineTo(a, 6); } else { g.moveTo(a, 5); g.lineTo(a, 21); } g.stroke(); } }), x - 1.7, 1.7, tras - .22, Math.PI, { transp: true });
    for (const s of [-1, 1]) { const t = add(new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 6), Z.luz('#ff9a30'))); t.position.set(x + s * 3.7, 2.15, f - .25); E.box(.07, .6, .07, madE, x + s * 3.7, 1.75, f - .25, { occ: false }); Z.brilho(L.group, '#ff8a20', 2.4, x + s * 3.7, 2.2, f - .3, .7); Z.anima((dt, k) => { t.scale.y = 1 + Math.sin(k * 13 + s) * .18; }); } }
  const CELA = [CADEIA.x - 1.7, CADEIA.x + 1.7], frente = CADEIA.z - 2.3, buraco = add(new THREE.Mesh(new THREE.CircleGeometry(.5, 10), basic({ color: 0x0a0608 }))); buraco.rotation.x = -Math.PI / 2; buraco.position.set(CELA[0] - .8, .08, frente + 1.3); buraco.visible = q('col') === FIM;
  const fugiuJ = () => !PASSEIO && S.flags.jerualdo === 'livre';   // v1.17.0: saiu por trás (ver TÚNEL, mais abaixo). Vale só para esta campanha
  morador3('jerualdo', 'JERUALDO', CELA[q('col') === FIM ? 1 : 0], frente + .75, 1.5, COR.jerualdo, falaJerualdo, { semCol: 1, lado: 1, topo: .1, label: () => fugiuJ() ? '' : 'Falar com o Jerualdo (é um abacaxi)' }); if (fugiuJ()) { G.jerualdo.visible = false; buraco.visible = true; }
  const hj = G.jerualdo.userData.hit; hj.scale.set(2.2, 1.2, 1.3); const poeHit = () => hj.position.set(G.jerualdo.position.x, 1, frente + .15); poeHit();
  morador3('guarda', 'GUARDA GORGULHO', 9.8, 7.6, 1.5, COR.goblin, falaGuarda, { apelido: 'Guarda Gorgulho', lado: 1 });

  /* ---------- a boca da masmorra (v1.9.0): um pássaro de pedra que engole a escada. Lá dentro: masmorra.js ---------- */
  { const { x, z } = MASM, frente = z - 1.15, esc = basic({ color: 0x030208 }), cx = (w, h, d, dx, y, dz, m = muro, o = {}) => E.box(w, h, d, m, x + dx, y, z + dz, o); cx(4.2, 3.2, 1.9, 0, 1.6, .25); cx(3.2, .9, 1.7, 0, 3.6, .3); for (const s of [-1, 1]) { cx(.7, 2.7, .7, s * 1.35, 1.35, -.95); cx(.55, 1.1, 2.4, s * 2.05, .55, -1.4, muro, { occ: false }); }
    cx(2.1, 2.3, .06, 0, 1.15, -.72, esc); const bico = Z.malha(L.group, new THREE.ConeGeometry(1.55, 1.5, 4, 1), lam({ color: 0xc88a2a }), x, 2.72, frente - .15); bico.rotation.set(-Math.PI / 2, Math.PI / 4, 0); bico.scale.set(1, 1, .42); for (let i = 0; i < 5; i++) { const d = Z.malha(L.group, new THREE.ConeGeometry(.13, .38, 4), lam({ color: 0xf0ead8 }), x - .84 + i * .42, 2.2, frente - .02); d.rotation.x = Math.PI; }
    const olhos = [-1, 1].map(s => { Z.malha(L.group, new THREE.SphereGeometry(.4, 10, 8), lam({ color: 0x2a2440 }), x + s * .95, 3.45, frente + .32); return Z.malha(L.group, new THREE.SphereGeometry(.2, 8, 6), Z.luz('#ff5a3a'), x + s * .95, 3.42, frente + .02); }); Z.anima((dt, t) => { const f = t % 7 < .16 ? .1 : 1; for (const o of olhos) o.scale.y = f; }); Z.brilho(L.group, '#ff5a30', 3.4, x, 3.3, frente - .2, .55);
    for (let i = 0; i < 4; i++) cx(2, .1, .4, 0, .06 + i * .001, -1.05 - i * .42, lam({ color: 0x7a7690 - i * 0x0a0a0c }), { occ: false }); for (const s of [-1, 1]) { poste(x + s * 2.05, z - 2.6, 1.5); const t = Z.malha(L.group, new THREE.ConeGeometry(.13, .42, 6), Z.luz('#b06aff'), x + s * 2.05, 1.72, z - 2.6); Z.brilho(L.group, '#8a4aff', 2.2, x + s * 2.05, 1.75, z - 2.6, .7); Z.anima((dt, k) => { t.scale.y = 1 + Math.sin(k * 12 + s) * .2; }); }
    E.solid(x - 2.1, x + 2.1, z - .8, z + 1.2); quad(2.3, .5, placaT([['A MASMORRA', 11]], 96, 21, '#1a1024', '#ff9a6a'), x, 4.32, z - .62, Math.PI, { dupla: true });
    ponto(E.hitbox(2.2, 2.4, 1.2, x, 1.2, z - .9), 'Entrar na masmorra', async () => { E.noiseHit(.7, .16, 240); E.tone(70, 1, .08, 'sine', null, 0, 0, 38); E.goTo('masmorra'); });
    quad(1.05, .62, placaT([['ONDAS SEM FIM', 6], ['LEVE UMA ARMA', 5], ['NÃO LEVE A SÉRIO', 5]], 64, 38, '#3a2a1c'), x - 2.75, 1.25, z - 2.45, Math.PI, { dupla: true }); poste(x - 2.75, z - 2.4, 1);
    ler(E.hitbox(.9, 1.6, .5, x - 2.75, .8, z - 2.5), 'Placa', () => { const M = E.META.masmorra; return [['PLACA', '“MASMORRA MUNICIPAL. Ondas sem fim. A prefeitura não se responsabiliza. A prefeitura não desceu para ver.”'], VC(M && M.pontos ? '(Alguém entalhou o meu recorde na madeira. Dá pra ver que não gostou de entalhar.)' : '(Embaixo, a lápis: “quem desce luta. Quem luta melhora. Quem melhora desce de novo”.)')]; }); }

  /* ================= as missões ================= */
  // 1. o exame de paternidade
  async function falaBatata() {
    if (await OL.conversa('batata')) return; const s = q('pat'); if (PASSEIO || s === FIM) return s === FIM && !PASSEIO && (vez.bfim = !vez.bfim) ? E.conversa([bt('Noventa por cento batata, nove por cento Mago e um por cento Ouriço. Eu mandei emoldurar.'), bt('Ele não me fez. Mas ele me regou. UÊN... esse foi de alegria.')]) : papo('batata');
    if (s === 1) return E.conversa([bt('A escova do meu pai fica na mesa, dentro de casa. Tem um cabelo só. Cuidado com ele. É filho único também.')]);
    if (s === 2) return E.conversa([bt('Você pegou o cabelo! Leva pro Nabuco, na botica do mercado. Eu espero aqui. Suando amido.')]);
    if (s === 3) {
      await E.conversa([VC('Saiu o resultado. Noventa por cento batata, nove por cento Mago...'), bt('NOVE POR CENTO! Eu tenho pai! UÊN! Eu tenho nove por cento de um pai!', { anim: 'pulo' }), VC('...e um por cento Ouriço.'), bt('...O quê?', { anim: 'susto', ico: '!' }), ou('Squik. Eu caí no canteiro uma vez. Não quero falar sobre isso.'),
        VC('O Nabuco disse que o Mago regou você todo dia, por sessenta e sete dias. Achando que era um pé de goiaba.'), bt('Ele errou a planta. Mas não errou nenhum dia.'), bt('Toma, fiz uma cópia da certidão. Se alguém perguntar, eu sou filho de alguém.')]); return conclui('pat', 'certidao'); }
    if (!vez.b1) { vez.b1 = 1; return papo('batata'); } vez.b1 = 0;   // uma conversa, um pedido, uma conversa...
    await E.conversa([bt('Escuta. Você tem cara de quem faz favor. O Ouriço diz que eu não sou filho do Mago. Eu quero um exame.')]); if (!await quer('Ajudar o Batata a descobrir quem é o pai dele?', 'Vamos fazer esse exame', 'Agora não')) return E.conversa([bt('Tudo bem. Eu estou acostumado com gente indo buscar cogumelo.')]);
    passa('pat', 1); await E.conversa([bt('UÊN! Obrigado! Precisa de um cabelo dele. Só sobrou um, na escova, em cima da mesa. A porta está aberta. Ela sempre esteve.')]);
  }
  async function falaNabuco() {
    if (PASSEIO || q('pat') !== 2) return papo('nabuco');
    await E.conversa([VC('Preciso de um exame de paternidade. Trouxe um cabelo do Mago.'), nb('O último? Que honra. Um minuto. Vou pingar isto numa raspa de batata e olhar bem sério.')]);
    for (let k = 0; k < 7; k++) E.later(k * .22, () => { E.tone(300 + k * 90, .12, .04, 'sine'); E.noiseHit(.08, .05, 1200 + k * 200, null, 'bandpass'); });
    await E.conversa([nb('Hum. Hum! Noventa por cento batata. Nove por cento Mago. E um por cento Ouriço. Eu não faço perguntas.'), nb('Os nove por cento são da água do regador. O feiticeiro regou esse canteiro sessenta e sete dias. Ele queria uma goiabeira.'), nb('Não é sangue. É insistência. Na minha botica, isso conta.')]); passa('pat', 3); E.toast('Resultado do exame<small>conte pro Batata</small>');
  }
  // 2. as pedrinhas do Sigma
  const PEDS = [[15.4, -8.4], [-18.7, 5], [3.3, -12.6]].map(([x, z], i) => { const g = add(moai(.55, pedM)); g.position.set(x, 0, z); g.rotation.y = i * 2; Z.anima((dt, t) => { g.position.y = Math.max(0, Math.sin(t * 5 + i * 2)) * .09; });
    const o = { g, i }; ponto(E.hitbox(.9, .9, .9, x, .45, z), () => q('ped') === 1 && !V.ped[i] ? 'Pedrinha suspeita' : '', () => { V.ped[i] = 1; V.ativa = 'ped'; salva(); g.visible = false; E.sfx.pick(); const n = nPed(); E.say('SIGMA JÚNIOR: Sigma!', 2.4, 'npc'); E.toast(`Pedrinha Sigma<small>${n}/3</small>`); if (n === 3) E.later(2.2, () => E.say('(As três no bolso. Estão cochichando. Só dizem uma palavra.)', 3.6)); }); return o; });
  const nPed = () => Object.keys(V.ped).length, verPeds = () => PEDS.forEach(o => { o.g.visible = !PASSEIO && q('ped') === 1 && !V.ped[o.i]; }); verPeds();
  async function falaSigma() {
    if (await OL.conversa('sigma')) return; const s = q('ped'); if (PASSEIO || s === FIM) return papo('sigma');
    if (s === 1 && nPed() < 3) return E.conversa([sg('Sigma ainda faltam pedrinhas. Sigma uma gosta de taberna, sigma uma gosta de escada, sigma uma gosta de compras.')]);
    if (s === 1) {
      await E.conversa([VC('Achei os três. Eles não param de falar “Sigma”.'), sg('Sigma juniores! Sigma papai estava calmo. Sigma papai chorou três sigma cascalhos.'), sg('Sigma vou agradecer do jeito antigo. Sigma afaste-se.')]);
      await E.cena(async c => { c.corta({ x: SIG.x + 1.5, y: 1.5, z: SIG.z - 8.5 }, { x: SIG.x, y: 2, z: SIG.z }); const t0 = L.t; E.tone(55, 4, .14, 'sine', null, 0, 0, 160); let vivo = true; Z.anima(() => { if (!vivo) return; const k = Math.min(1, (L.t - t0) / 3); voo.y = 7 * k * k * (3 - 2 * k); }); c.camera({ x: SIG.x + 2.5, y: 1.2, z: SIG.z - 9.5 }, { x: SIG.x, y: 8.5, z: SIG.z }, 3); await c.espera(3.3); await E.conversa([sg('Sigma está vindo chuva lá do norte. Sigma era só isso.')]);
        const t1 = L.t; vivo = false; Z.anima(() => { if (voo.y <= 0) return; voo.y = Math.max(0, 7 - 9 * Math.pow(L.t - t1, 2)); if (voo.y === 0) { E.noiseHit(.9, .5, 140, null, 'lowpass'); E.tone(42, .8, .3, 'sine'); L.glitchT = .35 * (E.calma ? E.calma() : 1); } }); await c.espera(1.6); }); voo.y = 0;
      await E.conversa([sg('Sigma leve esta pedrinha. Sigma ela não faz nada. Sigma com muita confiança.')]); return conclui('ped', 'pedraSigma');
    }
    if (!vez.s1) { vez.s1 = 1; return papo('sigma'); } vez.s1 = 0;   // uma conversa, um pedido, uma conversa...
    await E.conversa([sg('Sigma preciso de ajuda. Sigma eu levito montanhas, mas sigma perdi meus três filhos.'), sg('Sigma são pedrinhas. Sigma idênticas a mim. Sigma só que cabem no sigma bolso.')]); if (!await quer('Procurar as três pedrinhas do Sigma?', 'Sigma sim', 'Sigma não')) return E.conversa([sg('Sigma respeito. Sigma um não bem dado também é sigma.')]);
    passa('ped', 1); verPeds(); await E.conversa([sg('Sigma obrigado. Sigma uma gosta de taberna, sigma uma gosta de escada, sigma uma gosta de compras.')]);
  }
  // 3. a fofoca que vai mudando
  async function falaOurico() {
    if (await OL.conversa('ourico')) return; const s = q('fof'); if (PASSEIO || s === FIM) return papo('ourico');
    if (s >= 1 && s < 4) return E.conversa([ou(s === 1 ? 'Conta pra Funga, na banca de goiaba. Ela nunca passou uma notícia errada. Ela passa várias. Squik!' : s === 2 ? 'Agora o Esquelêncio, no banco da praça! Entra por um ouvido e sai pelas costelas, squik!' : 'Falta o Guarda Gorgulho, na prisão! Corre, que fofoca esfria, squik!')]);
    if (s === 4) { await E.conversa([VC('Pronto. O guarda acha que o Mago vai atacar a toca à meia-noite e meia.'), ou('SQUIK! Virou ocorrência policial! Eu comecei com uma meia!', { anim: 'pulo' }), VC('E a verdade? O Mago usa peruca?'), ou('Não faço ideia. Eu inventei. Quem inventa de verdade é o povo, eu só dou o empurrão. Squik.'), ou('Toma, um espetinho. Veio do Serjão. Não pergunte como. Eu conto, squik.')]); return conclui('fof', 'espeto'); }
    if (!vez.o1) { vez.o1 = 1; return papo('ourico'); } vez.o1 = 0;   // uma conversa, um pedido, uma conversa...
    await E.conversa([ou('Quer ver uma coisa linda? Eu solto uma fofoca aqui, você leva de um em um, e a gente vê como ela chega. É ciência, squik.')]); if (!await quer('Levar a fofoca do Ouriço pela vila?', 'Conta logo', 'Não me meto nisso')) return E.conversa([ou('Hum, você tem princípios. Vou contar pra todo mundo, squik.')]);
    passa('fof', 1); await E.conversa([ou('Lá vai: o Mago guarda uma peruca na gaveta de meias. Decorou? Agora conta pra Funga, a cogumela da banca de goiaba. Squik!')]);
  }
  async function falaFunga() {
    if (PASSEIO || q('fof') !== 1) return papo('funga');
    await E.conversa([VC('O Mago guarda uma peruca na gaveta de meias.'), fu('O quê? O Mago aguarda uma peruca cheia de meias? Coitado! Deve ser o frio nas orelhas!'), fu('Conta pro Esquelêncio, na praça. Ele não tem orelha, mas é bom ouvinte.')]); passa('fof', 2);
  }
  async function falaOsso() {
    if (!PASSEIO && q('per') === 2) {   // a peruca acha um dono
      await E.conversa([es('Que bicho é esse no seu braço? É... é cabelo?'), VC('É da Grizelda. Ela disse que a peruca escolhe a cabeça.'), es('Ela pulou! Ela pulou na minha cabeça sozinha!', { anim: 'susto', ico: '!' })]); poePeruca(); E.sfx.chime(); E.noiseHit(.6, .08, 900, null, 'bandpass');
      await E.conversa([es('Espera. Espera. Está ventando.'), es('Seiscentos anos. Então é assim. Faz cócegas.', { anim: 'treme' }), es('Fica com o meu pente. Eu guardei esse tempo todo por teimosia. Agora eu preciso é de um laço.')]); return conclui('per', 'pente');
    }
    if (!PASSEIO && q('fof') === 2) { await E.conversa([VC('O Mago aguarda uma peruca cheia de meias.'), es('O magro ataca de touca e ceroula alheia? Que horror! E eu aqui, sem ceroula nenhuma!'), es('Avise o Guarda Gorgulho, na prisão. Isso é caso de polícia.')]); return passa('fof', 3); }
    if (!PASSEIO && q('per') === FIM && (vez.of = !vez.of)) return E.conversa([es('Hoje eu fiz uma franja. Ficou torta. Eu nunca fui tão feliz.')]);
    return papo('osso');
  }
  async function falaGuarda() {
    if (!PASSEIO && q('fof') === 3) { await E.conversa([VC('O magro ataca de touca e ceroula alheia.'), gg('O MAGO ATACA A TOCA À MEIA-NOITE E MEIA? ALERTA! TRANQUEM AS TOCAS!', { anim: 'susto', ico: '!' })]); for (let k = 0; k < 5; k++) E.later(k * .3, () => E.tone(k % 2 ? 880 : 1100, .25, .07, 'triangle')); await E.conversa([gg('Volte pra casa, cidadão! Se tiver uma toca, more em outro lugar!')]); return passa('fof', 4); }
    if (fugiuJ() && (vez.gf = !vez.gf)) return E.conversa([gg('O prisioneiro? Está lá dentro, quietinho. Faz horas que não fala. Nunca vi um abacaxi tão comportado.')]);
    if (!PASSEIO && !fugiuJ() && q('col') === FIM && (vez.gf = !vez.gf)) return E.conversa([gg('Ele cavou um túnel de uma cela até a outra cela. Eu ia tapar, mas agora ele tem dois quartos. Ficou mais humano.')]);
    return papo('guarda');
  }
  // 4. a colher da fuga
  const colher = add(new THREE.Group()); { const c = new THREE.Mesh(new THREE.CylinderGeometry(.025, .025, .5, 5), lam({ color: 0xb07a42 })), p = new THREE.Mesh(new THREE.SphereGeometry(.09, 7, 5), lam({ color: 0xb07a42 })); c.rotation.z = Math.PI / 2; p.scale.set(1.3, .5, 1); p.position.x = .3; colher.add(c, p); colher.position.set(16.5, .97, -.2); colher.rotation.y = .7; } // quem já fez o favor em outra campanha encontra a colher de novo no barril: ela só serve para o que está atrás da prisão
  const outraColher = () => !PASSEIO && q('col') === FIM && (S.flags.missoes || {}).col !== 'fim' && !S.flags.colher && !fugiuJ(), temColher = () => !PASSEIO && !fugiuJ() && (q('col') === 2 || !!S.flags.colher);
  const verColher = () => { colher.visible = q('col') < 2 || outraColher(); }; verColher();
  ponto(E.hitbox(1, 1.4, 1, 16.6, .7, -.2), () => q('col') < 2 || outraColher() ? 'Colher de pau' : '', async () => { if (outraColher()) { S.flags.colher = 1; E.salvaFlags(); verColher(); E.sfx.pick(); return E.conversa([VC('(Outra colher de pau esquecida no barril. Alguém nesta vila toma muita sopa.)')]); } if (q('col') !== 1 || PASSEIO) return E.conversa([VC('(Uma colher de pau esquecida no barril da taberna. Tem um aviso: “sopa só com colher própria”.)')]); passa('col', 2); verColher(); E.sfx.pick(); await E.conversa([VC('(A ferramenta da grande fuga: uma colher de pau, ainda com gosto de sopa.)')]); });
  /* ---------- o TÚNEL (v1.17.0, secreto): no beco ao lado da prisão tem um montinho de terra. Com a colher na mão dá para cavar pelo lado de fora ----------
     Nada aqui avisa, promete ou dá prêmio. S.flags.jerualdo = 'livre' só tem efeito no final C (ruinas.js). */
  // v1.18.0: era atrás da parede dos fundos, numa faixa que só dava para alcançar espremido entre duas casas. Agora fica no beco do lado da cela (oeste), encostado na parede da prisão
  const TUN = { x: CADEIA.x - 3.6 - .62, z: CADEIA.z + .9 }, B = (a, o) => [TUN.x - o, TUN.z - a];   // B(ao longo da parede, para fora dela) → x, z
  const tunel = add(new THREE.Group()), terraM = lam({ color: 0x5a4030 }), terraE = lam({ color: 0x46301f }), monte = new THREE.Group(), passagem = new THREE.Group(); tunel.position.set(TUN.x, 0, TUN.z); tunel.rotation.y = -Math.PI / 2; tunel.add(monte, passagem);
  for (const [x, z, a, h, m] of [[0, 0, .46, .24, terraM], [.3, .12, .28, .15, terraE], [-.28, .1, .25, .13, terraM], [.05, -.24, .24, .12, terraE]]) { const b = Z.malha(monte, new THREE.IcosahedronGeometry(1, 1), m, x, .02, z); b.scale.set(a, h, a * .85); } for (const [x, z, r] of [[.42, -.1, .6], [-.4, -.14, -.5]]) { const g = Z.malha(monte, new THREE.BoxGeometry(.26, .025, .03), madE, x, .1, z); g.rotation.set(0, r, .3); }
  { const boca = Z.malha(passagem, new THREE.CircleGeometry(.68, 16), basic({ color: 0x060306 }), 0, .075, 0); boca.rotation.x = -Math.PI / 2; const vao = Z.malha(passagem, new THREE.CircleGeometry(.62, 14, 0, Math.PI), basic({ color: 0x060306 }), 0, .05, -.72); void vao; for (let k = 0; k < 13; k++) { const a = k / 13 * Math.PI * 2, b = Z.malha(passagem, new THREE.IcosahedronGeometry(.17 + (k % 3) * .04, 0), k % 2 ? terraM : terraE, Math.sin(a) * .78, .07, Math.cos(a) * .7); b.scale.y = .7; b.rotation.y = k; } }
  const verTunel = () => { monte.visible = !fugiuJ(); passagem.visible = fugiuJ(); }; verTunel();
  ponto(E.hitbox(1.3, .9, 1.2, TUN.x, .4, TUN.z), () => PASSEIO || fugiuJ() ? '' : temColher() ? 'Cavar com a colher' : 'Um montinho de terra', async () => { if (!temColher()) return E.conversa([VC('(A terra aqui está fofa, bem encostada na parede da prisão. Com a mão não vai.)')]); await cavaTunel(); });
  async function cavaTunel() {
    const j = G.jerualdo, pe = E.player.pos, torroes = [], cp = colher.clone(true); cp.visible = true; cp.scale.setScalar(1.7); add(cp); j.visible = false; { const [x, z] = B(-1.15, .55); pe.set(x, 0, z); E.player.yaw = Math.atan2(-(TUN.x - x), -(TUN.z - z)); } const poe = (m, a, y, o) => { const [x, z] = B(a, o); m.position.set(x, y, z); }, P3 = (a, y, o) => { const [x, z] = B(a, o); return { x, y, z }; };
    const joga = (n, f = 1) => { for (let i = 0; i < n; i++) { const m = add(new THREE.Mesh(new THREE.IcosahedronGeometry(.05 + Math.random() * .08, 0), Math.random() < .5 ? terraM : terraE)); poe(m, (Math.random() - .5) * .5, .15, (Math.random() - .5) * .4); torroes.push({ m, z: (Math.random() - .5) * 2.4 * f, y: (1.8 + Math.random() * 2) * f, x: -(.2 + Math.random() * 1.6) * f, t: 0 }); } };
    let fase = 'cava', t = 0, bate = 0, pulo = 0, fuga = 0; const anda = Z.anima((dt, k) => {
      t += dt; for (const o of torroes) if (o.m.visible) { o.t += dt; o.y -= 9 * dt; o.m.position.x += o.x * dt; o.m.position.y += o.y * dt; o.m.position.z += o.z * dt; o.m.rotation.x += dt * 7; if (o.m.position.y < .04) { o.m.position.y = .04; o.x *= .3; o.z *= .3; o.y = 0; } if (o.t > 4) o.m.visible = false; }
      if (fase === 'cava') { const f = (t % .5) / .5; poe(cp, .28, .5 - Math.sin(f * Math.PI) * .36, .2); cp.rotation.set(0, .5 - Math.PI / 2, -.6 - Math.sin(f * Math.PI) * 1.1); const n = Math.floor(t / .5); if (n > bate) { bate = n; joga(5); E.noiseHit(.13, .24, 420 + (n % 3) * 170, null, 'bandpass'); const q = Math.max(.12, 1 - n * .16); monte.scale.set(1 + n * .05, q, 1 + n * .05); } }
      else if (fase === 'treme') { poe(j, Math.sin(k * 38) * .05, -1.02 + Math.abs(Math.sin(k * 9)) * .12, 0); j.rotation.z = Math.sin(k * 21) * .12; }
      else if (fase === 'pula') { pulo = Math.min(1, pulo + dt * 1.15); poe(j, pulo * 1.5, -.9 + pulo * .9 + Math.sin(pulo * Math.PI) * 2.5, pulo * 1.25); j.rotation.z = pulo * Math.PI * 4; if (pulo >= 1) { j.rotation.z = 0; j.position.y = 0; fase = 'fica'; E.noiseHit(.2, .3, 240); joga(4, .6); } }
      else if (fase === 'fica') { j.position.y = Math.abs(Math.sin(k * 7)) * .1; j.rotation.z = Math.sin(k * 7) * .05; }
      else if (fase === 'foge') { fuga += dt; j.position.z -= dt * 3.4; j.position.x -= dt * 1.5; j.position.y = Math.abs(Math.sin(k * 13)) * .42; j.rotation.z = Math.sin(k * 13) * .22; } return fase !== 'fim'; });
    void anda;
    await E.cena(async c => {
      c.corta(P3(2.6, 1.5, 2.7), P3(0, .3, 0)); c.camera(P3(1.7, 1.05, 2.1), P3(0, .2, 0), 3.2); await c.espera(3.3);
      monte.visible = false; passagem.visible = true; buraco.visible = true; cp.visible = false; joga(16, 1.5); E.noiseHit(.7, .34, 170); E.tone(70, .5, .12, 'sine', null, 0, 0, 38); c.treme(.7); fase = 'espera'; c.corta(P3(.5, 1.35, 2.2), P3(0, .1, -.1)); await c.espera(1);
      j.visible = true; fase = 'treme'; E.tone(300, .12, .05, 'square'); await E.conversa([je('Quem está cavando do lado de FORA? Isto não está em nenhuma fase do plano!', { anim: 'susto' }), je('Espere. Entalei. A coroa é larga. Puxe! Pela folhagem, não! PELA FOLHAGEM, NÃO!', { anim: 'treme' })]);
      fase = 'pula'; joga(12, 1.3); E.tone(240, .4, .1, 'square', null, 0, 0, 980); E.noiseHit(.18, .3, 1300, null, 'bandpass'); c.camera(P3(3.4, 1.5, 4.1), P3(1.2, .9, .9), .9); await c.espera(1.3);
      await E.conversa([je('Nenhuma grade deste lado. Nem daquele. Nem... EU ESTOU LIVRE! De verdade! Da outra vez foi ensaio!', { anim: 'pulo', ico: '!' }), je('Você cavou por mim, capanga. Ninguém nunca cavou por mim. Isto não é um obrigado. É um decreto.'), je('Agora ande. Nós nunca nos vimos. Eu sou só uma fruta passando.')]);
      fase = 'foge'; for (let k = 0; k < 9; k++) E.later(k * .24, () => E.tone(k % 2 ? 520 : 660, .06, .04, 'square')); c.segue(() => P3(2.4 + fuga * 1.2, 0, 1.8 + fuga * .55), { dist: 4.6, alt: 1.7, olhaY: .7 }); await c.espera(2.4);
    });
    fase = 'fim'; cp.removeFromParent(); torroes.forEach(o => { o.m.removeFromParent(); o.m.geometry.dispose(); }); torroes.length = 0; j.visible = false; j.rotation.z = 0; if (E.L !== L) return;
    S.flags.jerualdo = 'livre'; delete S.flags.colher; passa('col', FIM); verColher(); verTunel(); buraco.visible = true; await E.conversa([VC('(Tapei o túnel mais ou menos. Ninguém viu. Eu acho.)')]);
  }
  async function falaJerualdo() {
    const s = q('col'); if (PASSEIO) return papo('jerualdo');
    if (s === FIM) return (vez.jf = !vez.jf) ? E.conversa([je('Eu ESCAPEI! Desta cela, eu sou um homem livre. Naquela, eu era um prisioneiro. A diferença é a vista.')]) : papo('jerualdo');
    if (s === 1) return E.conversa([je('Uma colher, capanga! De pau, de prata, de sobremesa! A taberna está cheia delas. Vá! E ande de um jeito suspeito!')]);
    if (s === 2) {
      await E.conversa([VC('Trouxe a colher.'), je('A CHAVE DO MEU IMPÉRIO! Vire-se de costas. Um gênio não cava com plateia.')]);
      await E.cena(async c => { c.corta({ x: CADEIA.x - .4, y: 2, z: frente - 5.2 }, { x: CADEIA.x, y: 1.1, z: frente + 1 }); await c.espera(.6); const j = G.jerualdo; buraco.visible = true; for (let k = 0; k < 7; k++) E.later(k * .28, () => { E.noiseHit(.16, .22, 500 + (k % 3) * 160, null, 'bandpass'); j.position.y = -.24 * (k + 1); }); await c.espera(2.3); j.visible = false; await c.espera(1); for (let k = 0; k < 3; k++) E.later(k * .3, () => E.noiseHit(.14, .2, 420, null, 'bandpass')); await c.espera(1.1); j.position.set(CELA[1], 0, j.position.z); j.visible = true; poeHit(); E.tone(660, .2, .06, 'square'); E.tone(880, .3, .06, 'square', null, .15);
        await E.conversa([je('LIVRE! LIVRE! TREMAM, PLEBEUS! JERUALDO ESTÁ... por que tem grade aqui também?', { anim: 'pulo' }), gg('Essa é a cela do lado.'), je('...Eu sabia. É a primeira fase do plano. A segunda fase é outra colher.')]); });
      G.jerualdo.position.set(CELA[1], 0, frente + .75); G.jerualdo.visible = true; poeHit(); await E.conversa([je('Você me serviu bem. Tome este crachá. Quando eu tiver o corpo do Mago, você poderá carregar o meu casaco. Eu terei braços pra um casaco!')]); return conclui('col', 'cracha');
    }
    if (!vez.j1) { vez.j1 = 1; return papo('jerualdo'); } vez.j1 = 0;   // uma conversa, um pedido, uma conversa...
    await E.conversa([je('Psiu. Capanga. Eu tenho um plano infalível. Só me falta o equipamento.'), je('Traga-me uma colher. Com ela, cavarei a minha liberdade, a sua fortuna e, se sobrar tempo, um laguinho.')]); if (!await quer('Arrumar uma colher para o Jerualdo?', 'Qual é o tamanho do laguinho?', 'Não ajudo vilão')) return E.conversa([je('Covarde! Eu anotarei o seu nome! Assim que alguém me emprestar um lápis!')]);
    passa('col', 1); await E.conversa([je('Excelente! Na taberna, no leste da vila, sempre esquecem uma no barril. Vá, e não conte a ninguém. O guarda está ouvindo, mas ele é discreto.')]);
  }
  // 5. a peruca fujona: foge duas vezes, na terceira cansa
  const PER = [[-9.4, -5.4], [8.4, 2.6], [1.4, 13]], pel = { i: 0, t: 0, de: null }, per = add(new THREE.Group()); { const c = lam({ color: 0xe8b83a }); for (let k = 0; k < 9; k++) { const a = k * 2.4, m = new THREE.Mesh(new THREE.IcosahedronGeometry(.16, 0), c); m.position.set(Math.cos(a) * .17, .16 + (k % 3) * .07, Math.sin(a) * .17); per.add(m); } } const noLugar = () => per.position.set(PER[pel.i][0], 0, PER[pel.i][1]); noLugar();
  const hp = ponto(E.hitbox(1.1, 1, 1.1, 0, .5, 0), () => q('per') === 1 && pel.i === 2 && !pel.de ? 'Pegar a peruca (ela cansou)' : '', async () => { passa('per', 2); per.visible = false; E.sfx.pick(); await E.conversa([VC('(Peguei. É quentinha. Está ronronando.)')]); });
  Z.anima((dt, t) => {
    const on = !PASSEIO && q('per') === 1; per.visible = on; if (!on) return; const p = E.player.pos; hp.position.set(per.position.x, .5, per.position.z);
    if (pel.de) { pel.t += dt; const a = pel.de, b = PER[pel.i], k = Math.min(1, pel.t / 2.1), n = Math.abs(Math.sin(k * Math.PI * 5)); per.position.set(a[0] + (b[0] - a[0]) * k, n * .9, a[1] + (b[1] - a[1]) * k); per.rotation.y += dt * 9; if (k >= 1) { pel.de = null; noLugar(); } return; }
    per.scale.y = 1 + Math.sin(t * (pel.i === 2 ? 9 : 4)) * (pel.i === 2 ? .16 : .07);
    if (pel.i < 2 && !S.dlg && Math.hypot(p.x - per.position.x, p.z - per.position.z) < 2.7) { pel.de = PER[pel.i]; pel.i++; pel.t = 0; for (let k = 0; k < 5; k++) E.later(k * .4, () => E.tone(420 + k * 60, .14, .05, 'triangle', null, 0, 0, 760)); E.say(pel.i === 1 ? '(A peruca pulou! Foi pro lado da taberna.)' : '(De novo! Agora foi pro sul, no fim da rua.)', 3); }
  });
  async function falaGrizelda() {
    const s = q('per'); if (PASSEIO || s === FIM) return !PASSEIO && (vez.gz = !vez.gz) ? E.conversa([gz('O Esquelêncio passou aqui de cabelo solto. Chorei. Depois cobrei a hidratação.')]) : papo('grizelda');
    if (s === 1) return E.conversa([gz('A loira cacheada! Ela gosta de lugar aberto. Se ela pular, você corre. Se ela rosnar, você também corre, mas pro outro lado.')]);
    if (s === 2) return E.conversa([gz('Achou! Mas olha a carinha dela. Essa não quer vitrine. Quer uma cabeça.'), gz('Leva pro Esquelêncio, no banco da praça. Seiscentos anos careca. Fala que é por conta da casa.')]);
    if (!vez.g1) { vez.g1 = 1; return papo('grizelda'); } vez.g1 = 0;   // uma conversa, um pedido, uma conversa...
    await E.conversa([gz('Ai, freguês, uma desgraça. A minha melhor peruca fugiu. Loira, cacheada, muito geniosa.')]); if (!await quer('Ir atrás da peruca fujona?', 'Eu pego ela', 'Peruca não foge')) return E.conversa([gz('Foi o que eu disse da primeira que fugiu.')]);
    pel.i = 0; pel.de = null; noLugar(); passa('per', 1); await E.conversa([gz('Eu vi ela passar pro oeste, perto das casas. Chega devagar. Elas sentem o cheiro de pente.')]);
  }

  /* ================= a vida da vila (v1.9.0): quem anda, quem fica e as conversas em balão (vida.js, vida-falas.js) ================= */
  const vida = criaVida(E, L, { x0: -20, x1: 19, z0: -15, z1: 18, pode: () => !I.dentro() });
  { const X = VILAREJO, mora = (id, o) => vida.npc(id, { g: G[id], hit: G[id].userData.hit, col: G[id].userData.col, falas: X.solo[id] || [], reage: X.reage[id] || [], ...o }), outro = () => OL.dim();   // do outro lado do boné, os três que trocam de corpo ficam quietos
    mora('batata', { alt: 1.05, cor: COR.batata, vel: .8, quieto: outro, pontos: [[-13, 9.4], [-8.9, 8.9, 'olha'], [-14.6, 5], [-7.4, 4.6], [-4.4, 2.4, 'olha']] });
    mora('ourico', { alt: .95, cor: COR.ourico, vel: 1.25, quieto: outro, pontos: [[-7, 8.4], [-1.8, 6.2, 'olha'], [2.6, 9.4], [-3, -6.6, 'olha'], [-8, 2.9], [6.6, 3.4]] });
    mora('guarda', { alt: 1.5, cor: COR.goblin, vel: .85, pontos: [[9.8, 7.6], [12.6, 7.8, 'olha'], [7.8, 5.4], [16.4, 7.9, 'olha'], [5.8, 10.4]] });
    mora('imposto', { alt: 1.4, cor: COR.goblin, vel: 1, pontos: [[-12.4, -3.3], [-14.4, -1.4, 'olha'], [-8.6, -.9], [-3.8, -6.9, 'mexe'], [-14.6, 1.9], [3.2, -6.9, 'mexe']] });
    G.osso.position.set(4, 0, 1.9); G.osso.userData.hit.position.z = 2.1; mora('osso', { alt: 1.75, cor: COR.osso, vel: .7, col: E.circle(4, 1.9, .3), sentado: [4, 1.9, 'senta', .3], pontos: [[4, 1.9, 'senta', .3], [1.6, 4.9, 'olha'], [3.4, -5.2], [8, -3.2, 'olha']] });
    for (const [id, x, z] of [['grizelda', -6, -10], ['nabuco', 0, -11.45], ['funga', 6, -10]]) mora(id, { tipo: 'balcao', alt: id === 'nabuco' ? 2.1 : 1.5, cor: COR[id] || COR.goblin, vel: .6, presa: 1, pontos: [[x, z], [x - .75, z, 'mexe'], [x + .75, z]] });
    mora('jerualdo', { tipo: 'fica', alt: 1.5, cor: COR.jerualdo, presa: 1, col: null, semY: 1, livre: () => G.jerualdo.visible }); mora('pingo', { tipo: 'proprio', alt: .95, cor: COR.goblin, presa: 1, col: null, semY: 1 });
    vida.npc('sigma', { g: sigma, tipo: 'fica', alt: 3.4, cor: COR.sigma, semY: 1, rijo: 1, tom2: 130, quieto: outro, falas: [], reage: X.reage.sigma }); vida.conversas(X.papos); }

  /* ================= subir de volta, dicas, objetivo ================= */
  ponto(E.hitbox(.9, 2.6, 1.8, ESCADA.x - .1, 1.3, ESCADA.z), 'Subir a escada de corda até a floresta', () => { E.noiseHit(.4, .12, 900, null, 'bandpass'); E.later(.3, () => E.noiseHit(.4, .12, 700, null, 'bandpass')); E.goTo('floresta'); });
  quad(1.7, .5, placaT([['↑ FLORESTA', 10]], 80, 22), -20.2, 1.5, 1.7, Math.PI / 2 + .35, { dupla: true }); poste(-20.25, 1.72, 1.3);
  const pos = id => G[id].position.clone().setY(1.2), em = (x, z, y = 1) => new V3(x, y, z);
  const alvo = { pat: () => [0, ['Pegue a escova de cabelo do Mago: ela está na mesa, dentro da casa dele.', em(CASA.x, CASA.z - 2.6)], ['Leve o fio de cabelo ao Nabuco, na botica do mercado.', pos('nabuco')], ['Conte o resultado do exame ao Batata.', pos('batata')]][q('pat')],
    ped: () => { const p = PEDS.find(o => !V.ped[o.i]); return p ? ['Ache as três pedrinhas do Sigma: taberna, escada e mercado.', p.g.position.clone().setY(.6)] : ['Leve as três pedrinhas de volta ao Sigma Sigma Boy.', em(SIG.x, SIG.z, 2)]; },
    fof: () => [0, ['Conte a fofoca do Ouriço para a Funga, na banca de goiabas.', pos('funga')], ['Conte a fofoca ao Esquelêncio, no banco da praça.', pos('osso')], ['Conte a fofoca ao Guarda Gorgulho, na prisão.', pos('guarda')], ['Volte ao Ouriço e conte no que deu.', pos('ourico')]][q('fof')],
    col: () => [0, ['Ache uma colher para o Jerualdo no barril da taberna, no leste.', em(16.6, -.2)], ['Leve a colher ao Jerualdo, na prisão.', pos('jerualdo')]][q('col')],
    per: () => q('per') === 2 ? ['Leve a peruca ao Esquelêncio, no banco da praça.', pos('osso')] : ['Pegue a peruca fujona. Ela cansa na terceira.', per.position.clone().setY(.6)] };
  const ativa = () => !PASSEIO && V.ativa && q(V.ativa) > 0 && q(V.ativa) < FIM ? V.ativa : '';
  // v1.14.0: a bota do Macaco passa na frente dos favores da vila
  const bota = () => PASSEIO ? 0 : E.missaoBota.st(), naBota = () => bota() === 1 || bota() === 2;
  L.missaoNome = () => naBota() ? 'A BOTA DO MACACO' : ativa() ? NOME[ativa()] : ''; L.objetivo = () => naBota() ? bota() === 1 ? 'Entre na masmorra, no sul da vila, e vença o chefe da onda 5.' : 'Volte à floresta e entregue a bota ao Macaco.' : ativa() ? alvo[ativa()]()[0] : null; L.objetivoProg = () => !naBota() && ativa() === 'ped' ? [nPed(), 3] : null;
  L.hint = () => {
    if (I.dentro()) return { text: q('pat') === 1 ? 'A escova está em cima da mesa.' : 'A porta de saída fica atrás de você.', target: q('pat') === 1 ? escova.position.clone() : em(sala.saida.x, sala.saida.z) };
    if (naBota()) return bota() === 1 ? { text: 'A bota do Macaco está com o chefe da onda 5. A boca da masmorra fica no fim da rua do sul.', target: em(MASM.x, MASM.z - 1.4) } : { text: 'Você está com a bota. A escada de corda, no oeste, volta para a floresta.', target: em(ESCADA.x, ESCADA.z, 1.4) };
    if (OL.dim() && ativa()) return { text: 'Com o boné, o Sigma, o Batata e o Ouriço não lembram de favor nenhum. Tire para continuar a missão.' };
    if (ativa()) { const [t, p] = alvo[ativa()](); return { text: t, target: p }; }
    const m = MISSOES.find(k => !q(k)), QUEM = { pat: ['O Batata, na frente da casa do Mago, parece precisar de um favor. Puxe conversa.', () => pos('batata')], ped: ['O moai enorme do lado da casa do Mago tem um pedido. Puxe conversa.', () => em(SIG.x, SIG.z, 2)], fof: ['O Ouriço está louco para contar uma coisa. Puxe conversa.', () => pos('ourico')], col: ['Tem um abacaxi preso no leste da vila. Puxe conversa.', () => pos('jerualdo')], per: ['A Grizelda, na banca de perucas, perdeu alguma coisa. Puxe conversa.', () => pos('grizelda')] };
    return m ? { text: QUEM[m][0], target: QUEM[m][1]() } : { text: 'A vila é sua amiga agora. A escada de corda, no oeste, volta para a floresta.', target: em(ESCADA.x, ESCADA.z, 1.4) };
  };
  E.moedas([[-17, null, 3.6], [9.6, null, -7], [-2, null, -12.6], [16.4, null, 4.6], [1.4, null, 15.4]]);
  L.ambience = bus => { E.loopNoise('bandpass', 5000, 9, .009, bus); E.loopNoise('lowpass', 320, 0, .028, bus); };
  L.idle = () => { longe.position.set(E.camera.position.x, 0, E.camera.position.z); Z.tique(1 / 60, performance.now() / 1000); };
  L.exit = () => { vida.sai(); OL.sai(); Z.soltar(); };
  L.enter = () => { if (!PASSEIO && MISSOES.every(m => q(m) === FIM)) E.conquista('vilarejo'); const depois = () => E.later(.8, () => { E.toast('Vila do Precipício<small>converse com os moradores · [H] dica</small>'); if (E.boneComVoce()) E.later(5, () => E.say('(O boné do Rosengo está formigando. Alguém aqui reage a ele.)', 4)); }); cenaVilarejo(E, { SIG, CADEIA, CASA }).then(depois, depois); };
  L.update = dt => { longe.position.set(E.camera.position.x, 0, E.camera.position.z); Z.tique(dt, L.t); vida.tick(dt); if (L.glitchT > 0) L.glitchT -= dt; L.glitch = L.glitchT > 0 ? .3 : 0; };
  L.debug = { V, G, vida, I, OL, TUN, tunel, cavaTunel, temColher, fugiuJ, q, passa, PEDS, per, PER, pel, SIG, sala, escova, falas: { batata: falaBatata, sigma: falaSigma, ourico: falaOurico, funga: falaFunga, osso: falaOsso, guarda: falaGuarda, jerualdo: falaJerualdo, grizelda: falaGrizelda, nabuco: falaNabuco } };
}
