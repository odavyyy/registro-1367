// O SEU BONECO EM 3D (v1.6.0): o mesmo modelo da tela QUEM É VOCÊ?, agora com juntas de verdade, andando pelo mundo.
//   criaBoneco(THREE, C, L, mat)      → rig do personagem montado no criador (C = corpo, L = roupa)
//   criaFigurinha(THREE, frente, costas, texFrom) → a figurinha 2D de quem é do elenco (v1.7.0: o corpo 3D é só do personagem que você cria)
//   rig = { g, nos, pose(dt, estado), poe(estado), fim() } · o modelo olha para +z, sola em y = 0, uns 2 m de altura
//   estado = { v, corre, fase, ar: 'sobe'|'desce'|null, pousou, mont: { kind, marcha, fase, v }, gesto: { nome, k }, fala, t }
// As poses são números com nome (ver NEUTRA): cada estado diz onde quer chegar e o rig vai suavemente até lá, então toda troca de animação já sai emendada.
export const ESCALA = .66;   // v1.7.0: a altura no mundo (a figurinha antiga tinha 1,3 m até o cabelo; o modelo tem 2)
const PI = Math.PI, S = Math.sin, C_ = Math.cos, mx = Math.max, lim = (v, a, b) => mx(a, Math.min(b, v));
// y: altura do quadril · t: tronco · c: cabeça · p/k/a: coxa, joelho e abertura (0 = direita, 1 = esquerda) · b/e/z: ombro, cotovelo e abertura do braço · w: capa, asas e mochila
export const NEUTRA = { y: 0, qx: 0, tx: 0, ty: 0, tz: 0, cx: 0, cy: 0, cz: 0, p0: 0, k0: 0, a0: 0, p1: 0, k1: 0, a1: 0, b0: 0, e0: -.12, z0: .12, b1: 0, e1: -.12, z1: .12, w: 0 };

// luz própria: a cor nunca some no escuro (como as figurinhas) e nunca estoura perto de um poste, mas o volume aparece
export function matVivo(THREE, snapU) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  m.customProgramCacheKey = () => 'vivo' + (snapU ? 1 : 0);
  m.onBeforeCompile = sh => {
    if (snapU) { sh.uniforms.uSnap = snapU; sh.vertexShader = 'uniform vec2 uSnap;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvec4 sp = gl_Position; sp.xy = floor(sp.xy / sp.w * uSnap + .5) / uSnap * sp.w; gl_Position = sp;'); }
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', 'float vivo = .5 + .42 * clamp(dot(normal, normalize(vec3(-.25, .8, .55))), 0., 1.);\noutgoingLight = min(max(outgoingLight * .8, diffuseColor.rgb * vivo), diffuseColor.rgb * 1.12);\n#include <opaque_fragment>');
  };
  return m;
}

let GEO = null;
const geos = THREE => GEO || (GEO = { c: new THREE.BoxGeometry(1, 1, 1), e: new THREE.IcosahedronGeometry(1, 1), k: new THREE.ConeGeometry(1, 1, 10), t: new THREE.CylinderGeometry(1, 1, 1, 12), r: new THREE.TorusGeometry(1, .16, 6, 20) });
// junta as peças de uma parte do corpo numa malha só (um desenho por junta, em vez de um por peça)
function funde(THREE, lista) {
  const pos = [], nor = [], col = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), c = new THREE.Color();
  for (const [geo, cor, o] of lista) {
    o.updateMatrix(); n3.getNormalMatrix(o.matrix); c.set(cor); const g = geo.index ? geo.toNonIndexed() : geo, P = g.attributes.position, N = g.attributes.normal;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(o.matrix); pos.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); nor.push(v.x, v.y, v.z); col.push(c.r, c.g, c.b); }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); return g;
}

const sombra = (hex, k = .78) => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
// o rosto (v1.11.0): cada modelo muda olhos, sobrancelhas e boca. K = peça presa na cabeça
function rosto(K, C, menina) {
  const F = C.face || 'padrao', ol = C.olhos || '#17121a', escuro = ol === '#17121a', pre = '#17121a', boca = '#7a3a34', pelo = C.estilo === 'careca' && C.cabelo === '#e8e4dc' ? '#c8c4bc' : sombra(C.cabelo, .85), abre = { sono: .4, bravo: .8, espanto: 1.25, animado: 1.12 }[F] || 1;
  for (const s of [-1, 1]) {
    const x = s * .11;
    if (F === 'animado') { K('c', pre, x - .022, 1.705, .283, .025, .07, .03).rotation.z = -.5; K('c', pre, x + .022, 1.705, .283, .025, .07, .03).rotation.z = .5; }
    else if (F === 'espanto') { K('e', '#ffffff', x, 1.71, .255, .058, .066, .035); K('c', escuro ? pre : ol, x, 1.71, .292, .035, .04, .012); }
    else { K('c', pre, x, 1.7 - (1 - abre) * .02, .28, .055, .07 * abre, .03); if (!escuro) K('c', ol, x, 1.695 - (1 - abre) * .02, .293, .034, .042 * abre, .012); if (F !== 'sono') K('c', '#ffffff', x + .012, 1.716, .299, .014, .014, .008); }
    if (F === 'sono') K('c', sombra(C.pele, .84), x, 1.722, .283, .075, .03, .03);
    if (F === 'serio' || F === 'bravo') K('c', pelo, x, 1.785, .272, .1, .022, .03).rotation.z = s * (F === 'bravo' ? .42 : .05);
    if (F === 'espanto') K('c', pelo, x, 1.83, .25, .09, .02, .03).rotation.z = -s * .2;
    if (F === 'sorriso' || F === 'sardas' || F === 'corado' || F === 'cicatriz') K('c', pelo, x, 1.79, .268, .085, .018, .03).rotation.z = -s * .12;
    if (F === 'cilios') { K('c', pre, x, 1.742, .29, .08, .016, .02); K('c', pre, x + s * .045, 1.752, .28, .03, .014, .02).rotation.z = s * .6; }
    if (F === 'corado') K('e', '#f08a90', s * .18, 1.6, .222, .055, .04, .02); else if (menina && F !== 'bravo') K('c', '#e88aa8', s * .17, 1.6, .26, .07, .03, .03);
    if (F === 'sardas') for (const [a, b] of [[.14, 1.625], [.185, 1.64], [.165, 1.6]]) K('c', sombra(C.pele, .68), s * a, b, .272 - a * .16, .014, .014, .016);
  }
  if (F === 'cicatriz') { K('c', '#c86a62', .15, 1.7, .268, .016, .2, .03).rotation.z = .25; for (const y of [1.66, 1.75]) K('c', '#c86a62', .15 - (y - 1.7) * .25, y, .272, .05, .012, .03); }
  if (F === 'sorriso' || F === 'animado') { K('c', '#5a1a1c', 0, 1.553, .272, .16, .055, .025); K('c', '#ffffff', 0, 1.567, .28, .14, .022, .02); if (F === 'animado') K('c', '#e8707a', 0, 1.537, .281, .08, .018, .02); }
  else if (F === 'espanto') K('e', '#5a1a1c', 0, 1.54, .262, .04, .05, .03);
  else if (F === 'bravo') { K('c', boca, 0, 1.55, .278, .13, .022, .02); for (const s of [-1, 1]) K('c', boca, s * .068, 1.54, .272, .025, .02, .02).rotation.z = -s * .6; }
  else if (F === 'serio') K('c', boca, 0, 1.55, .278, .1, .018, .02);
  else if (F === 'sardas' || F === 'corado') { K('c', boca, 0, 1.545, .278, .09, .02, .02); for (const s of [-1, 1]) K('c', boca, s * .052, 1.556, .274, .025, .02, .02); }
  else K('c', boca, 0, 1.55, .278, .11, .025, .02);
  const B = C.barba, cb = pelo;
  if (B === 'bigode' || B === 'barba' || B === 'barbona' || B === 'cavanhaque') for (const s of [-1, 1]) K('c', cb, s * .048, 1.588, .286, .1, .034, .03).rotation.z = -s * .22;
  if (B === 'cavanhaque') { K('c', cb, 0, 1.475, .245, .1, .08, .05); for (const s of [-1, 1]) K('c', cb, s * .075, 1.53, .262, .022, .09, .03); }
  if (B === 'barba' || B === 'barbona') { K('e', cb, 0, 1.505, .06, .262, .13, .232); for (const s of [-1, 1]) K('c', cb, s * .262, 1.62, .06, .05, .2, .13); }
  if (B === 'barbona') { K('k', cb, 0, 1.32, .17, .17, .34, .11).rotation.x = PI; }
}
// os penteados (v1.11.0: mais nove). no = junta nova, p = peça solta em qualquer junta
function cabelo(K, no, cab, p, h, e) {
  if (e === 'careca') return; const lado = f => { for (const s of [-1, 1]) f(s); }, topo = () => { K('e', h, 0, 1.85, -.045, .325, .21, .32); };
  if (e === 'raspado') { K('e', h, 0, 1.8, -.035, .309, .215, .3); return; }
  if (e === 'black') { K('e', h, 0, 1.87, -.07, .42, .34, .37); return; }
  if (e === 'moicano') { for (let i = 0; i < 5; i++) K('c', h, 0, 2.02 - Math.abs(i - 2) * .05, .18 - i * .1, .09, .17, .11); return; }
  if (e === 'cacheado') { topo(); for (let i = 0; i < 26; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / 26), y = 2.03 - r * r * .36, z = S(a) * r * .3 - .05; if (z > .2 && y < 1.82) continue; K('e', i % 3 ? h : sombra(h, .82), C_(a) * r * .33, y, z, .098); } return; }
  if (e === 'dreads') { topo(); for (let i = 0; i < 13; i++) { const a = PI * (.96 + i / 12 * 1.08), x = C_(a) * .3, z = S(a) * .27 - .02, c = i % 2 ? h : sombra(h, .8); K('c', c, x, 1.6 - (i % 3) * .035, z, .062, .56, .062); K('c', '#c8a040', x, 1.4 - (i % 3) * .035, z, .07, .03, .07); } K('c', h, 0, 1.9, .2, .42, .07, .12); return; }
  topo();
  if (e === 'franja') { K('c', h, 0, 1.845, .245, .5, .13, .09); lado(s => K('c', h, s * .29, 1.72, .06, .07, .26, .2)); return; }
  if (e === 'topete') { K('e', h, .02, 2.04, .13, .2, .13, .17); K('e', h, .07, 2.1, .2, .12, .09, .11); lado(s => K('c', sombra(h, .8), s * .285, 1.76, -.02, .05, .16, .3)); return; }
  if (e === 'chanel') { K('c', h, 0, 1.86, .23, .48, .11, .09); K('c', h, 0, 1.63, -.2, .58, .42, .18); lado(s => { K('c', h, s * .3, 1.63, .02, .09, .42, .34); K('c', h, s * .28, 1.45, .12, .09, .07, .14); }); return; }
  K('c', h, 0, 1.88, .2, .44, .09, .12);
  if (e === 'comprido') { K('c', h, 0, 1.52, -.22, .56, .66, .16); lado(s => K('c', h, s * .29, 1.62, -.02, .1, .42, .22)); }
  if (e === 'coque') K('e', h, 0, 2.07, -.12, .16);
  if (e === 'rabo') { K('t', '#c8302c', 0, 1.9, -.33, .07, .06, .07).rotation.x = .9; K('e', h, 0, 1.86, -.4, .1, .12, .1); K('k', h, 0, 1.58, -.44, .11, .56, .09).rotation.x = PI + .12; }
  if (e === 'chiquinhas') lado(s => { K('e', '#ffd23a', s * .32, 1.86, -.06, .05); K('e', h, s * .4, 1.8, -.06, .11, .13, .1); K('k', h, s * .43, 1.58, -.05, .1, .36, .09).rotation.set(PI, 0, -s * .14); });
  if (e === 'trancas') lado(s => { for (let i = 0; i < 6; i++) K('e', i % 2 ? h : sombra(h, .84), s * (.27 + (i > 1 ? .02 : 0)), 1.66 - i * .095, -.02 + i * .032, .066 - i * .003, .06, .062); K('e', '#e8508a', s * .29, 1.1, .165, .038); K('e', h, s * .29, 1.045, .17, .035, .05, .035); });
}

const QUAD = .74, OMBRO = 1.27, NUCA = 1.4;
export function criaBoneco(THREE, C, L, mat) {
  const G = geos(THREE), g = new THREE.Group(), no = (pai, x, y, z) => { const n = new THREE.Group(); n.position.set(x, y, z); n.userData.l = []; pai.add(n); return n; };
  const quad = no(g, 0, QUAD, 0), tronco = no(quad, 0, 0, 0), cab = no(tronco, 0, NUCA - QUAD, 0), cst = no(tronco, 0, 1.3 - QUAD, -.17), pernas = [], bracos = [], extras = [];
  // p: a mesma chamada do boneco antigo, em coordenadas do corpo inteiro; o "onde" desconta a posição da junta
  const p = (onde, dy, geo, cor, x, y, z, sx, sy = sx, sz = sx, dz = 0) => { const o = new THREE.Object3D(); o.position.set(x, y - dy, z - dz); o.scale.set(sx, sy, sz); onde.userData.l.push([G[geo], cor, o]); return o; };
  const T = (...a) => p(tronco, QUAD, ...a), K = (...a) => p(cab, NUCA, ...a), B = (geo, cor, x, y, z, sx, sy = sx, sz = sx) => p(cst, 1.3, geo, cor, x, y, z, sx, sy, sz, -.17);
  const menina = C.genero === 'menina', R = L.roupa || 'camiseta', BX = L.baixo || 'calca', PT = C.porte === 'magro' ? .9 : C.porte === 'forte' ? 1.14 : 1, tw = (menina ? .46 : .52) * PT;
  // quanto da perna e do braço é pano, e de que cor
  const cima = { jeans: '#4a6a94', couro: '#241e22', terno: '#22222c', manto: '#1b1030', capitao: '#6a1a2a', avental: '#f0ece0' }[R] || C.camisa, baixo = { rasgado: '#5a7aa4', clubex: '#1b1030' }[BX] || (R === 'macacao' ? C.camisa : C.calca);
  const longa = ['manga', 'moletom', 'xadrez', 'jeans', 'couro', 'terno', 'capitao', 'avental'].includes(R), semManga = R === 'regata' || R === 'vestido' || R === 'macacao', curta = (BX === 'bermuda' || BX === 'saia' || BX === 'clubex' || R === 'vestido') && R !== 'macacao';
  for (const s of [-1, 1]) {
    const coxa = no(quad, s * .13 * (PT > 1 ? 1.06 : 1), 0, 0), can = no(coxa, 0, -.3, 0), q = (n, dy, ...a) => p(n, dy, ...a), saia = BX === 'saia' || R === 'vestido', g_ = BX === 'moletom' ? 1.1 : BX === 'cargo' ? 1.14 : 1;
    q(coxa, 0, 'c', saia ? C.pele : baixo, 0, -.16, 0, .2 * PT * g_, .32, .22 * g_); q(can, -.3, 'c', curta ? C.pele : baixo, 0, -.44, 0, (curta ? .15 : .19) * g_, .32, (curta ? .17 : .21) * g_);
    if (curta && !saia) q(coxa, 0, 'c', baixo, 0, -.27, 0, .23 * PT, .12, .25);
    if (BX === 'clubex' && R !== 'macacao') q(coxa, 0, 'c', '#ffd23a', s * .112 * PT, -.17, 0, .012, .3, .06);
    if (BX === 'cargo' && !curta) { q(coxa, 0, 'c', sombra(baixo), s * .125 * PT, -.24, .01, .03, .13, .15); q(coxa, 0, 'c', sombra(baixo, .6), s * .13 * PT, -.185, .01, .035, .025, .16); }
    if (BX === 'rasgado' && !curta) { q(can, -.3, 'c', C.pele, 0, -.36, .1, .12, .05, .02); q(can, -.3, 'c', C.pele, s * .02, -.45, .1, .09, .035, .02); q(coxa, 0, 'c', C.pele, -s * .02, -.17, .104, .1, .035, .02); }
    if (BX === 'moletom' && !curta) q(can, -.3, 'c', '#d8d4c8', 0, -.585, 0, .2, .04, .22);
    const pe = L.pe;
    if (pe === 'botas') q(can, -.3, 'c', '#5a3a22', 0, -.57, .03, .23, .28, .3);
    else if (pe === 'descalco' || pe === 'chinelo') { q(can, -.3, 'c', C.pele, 0, -.65, .05, .17, .09, .29); if (pe === 'chinelo') { q(can, -.3, 'c', '#2a7ad8', 0, -.71, .05, .22, .035, .34); q(can, -.3, 'c', '#f0ece0', 0, -.61, .1, .18, .03, .06); } }
    else if (pe === 'cano') { q(can, -.3, 'c', '#c8302c', 0, -.6, .02, .22, .2, .26); q(can, -.3, 'c', '#c8302c', 0, -.65, .1, .22, .11, .24); q(can, -.3, 'c', '#f4f0e4', 0, -.71, .05, .24, .04, .35); q(can, -.3, 'c', '#f4f0e4', 0, -.655, .215, .2, .08, .03); q(can, -.3, 'e', '#f4f0e4', s * .112, -.57, .02, .035, .05, .05); }
    else if (pe === 'social') { q(can, -.3, 'c', '#1c1418', 0, -.66, .06, .2, .1, .35); q(can, -.3, 'c', '#4a3a3a', 0, -.625, .2, .12, .03, .05); q(can, -.3, 'c', '#0c0a0c', 0, -.71, .05, .21, .03, .36); }
    else { q(can, -.3, 'c', pe === 'fleguis' ? '#f4f4f4' : '#3a2a2a', 0, -.65, .05, .23, .13, .33); if (pe === 'fleguis') q(can, -.3, 'c', '#e8c84a', 0, -.7, .05, .24, .04, .34); }
    pernas.push({ coxa, can });
    const br = no(tronco, s * (tw / 2 + .08), OMBRO - QUAD, 0), ante = no(br, 0, -.25, 0), bw = PT > 1 ? 1.14 : PT < 1 ? .92 : 1, gr = R === 'moletom' || R === 'couro' ? 1.12 : 1;
    q(br, 0, 'c', semManga ? C.pele : cima, 0, -.12, 0, (semManga ? .115 : .14) * bw * gr, .26, (semManga ? .13 : .16) * bw * gr); q(ante, -.25, 'c', longa ? cima : C.pele, 0, -.38, 0, (longa ? .13 : .11) * bw * gr, .28, (longa ? .14 : .12) * bw * gr); q(ante, -.25, 'e', C.pele, 0, -.55, 0, .075);
    if (R === 'manto') { q(br, 0, 'c', '#ffd23a', 0, -.235, 0, .148 * bw, .035, .168 * bw); q(br, 0, 'c', '#ffd23a', s * .071 * bw, -.1, 0, .01, .2, .05); }
    if (R === 'moletom') q(ante, -.25, 'c', '#d8d4c8', 0, -.495, 0, .15 * bw, .04, .16 * bw);
    if (R === 'capitao' || R === 'terno') q(ante, -.25, 'c', R === 'terno' ? '#f0ece0' : '#e8c84a', 0, -.505, 0, .14 * bw, .03, .15 * bw);
    if (R === 'capitao') { q(br, 0, 'c', '#e8c84a', 0, .025, 0, .19, .04, .2); }
    if (R === 'xadrez') for (const y of [-.06, -.18]) q(br, 0, 'c', '#1c1a22', 0, y, 0, .146 * bw, .025, .166 * bw);
    bracos.push({ br, ante, s });
  }
  // o tronco
  T('c', R === 'macacao' ? '#f0ece0' : cima, 0, 1.04, 0, tw, .6, .3);
  if (R === 'vestido') { T('k', C.camisa, 0, .72, 0, .42 * PT, .56, .33); T('c', '#ffffff', 0, .86, 0, tw + .02, .05, .32); }
  else if (R === 'macacao') { T('c', C.camisa, 0, .78, 0, tw + .02, .16, .32); T('c', C.camisa, 0, .98, .152, tw * .68, .32, .02); for (const s of [-1, 1]) { T('c', C.camisa, s * tw * .29, 1.19, 0, .06, .32, .325); T('e', '#ffd23a', s * tw * .29, 1.12, .17, .025); } }
  else if (BX === 'saia') T('k', C.calca, 0, .73, 0, .38 * PT, .4, .3);
  else if (menina) T('k', baixo, 0, .73, 0, .36 * PT, .34, .27); else T('c', baixo, 0, .76, 0, tw - .05, .1, .28);
  if (R === 'moletom') { T('c', cima, 0, .8, 0, tw + .03, .12, .32); T('t', cima, 0, 1.36, -.07, .19, .1, .17); T('c', sombra(cima), 0, .92, .155, tw * .56, .15, .02); for (const s of [-1, 1]) T('c', '#f0ece0', s * .06, 1.24, .156, .014, .16, .014); }
  if (R === 'polo') { T('t', '#f0ece0', 0, 1.345, .01, .13, .05, .13); T('c', '#f0ece0', 0, 1.26, .152, .05, .13, .012); }
  if (R === 'xadrez') { for (const y of [.82, .98, 1.14, 1.28]) T('c', '#1c1a22', 0, y, 0, tw + .008, .03, .308); for (const x of [-.36, -.12, .12, .36]) T('c', '#1c1a22', x * tw, 1.04, 0, .03, .602, .308); T('c', '#f0ece0', 0, 1.04, .156, .025, .58, .01); }
  if (R === 'jeans' || R === 'couro') { const c2 = R === 'jeans' ? '#6a8ab4' : '#3a3238', bot = R === 'jeans' ? '#c8a050' : '#b8bcc4'; T('c', R === 'jeans' ? '#f0ece0' : '#c8302c', 0, 1.06, .148, .13, .56, .02); for (const s of [-1, 1]) { T('c', c2, s * .1, 1.26, .16, .1, .13, .025).rotation.z = s * .35; T('c', c2, s * tw * .32, 1.05, .154, .11, .1, .014); T('e', bot, s * .085, .95, .165, .016); T('e', bot, s * .085, 1.1, .165, .016); } T('c', c2, 0, .765, 0, tw + .025, .07, .32); }
  if (R === 'terno') { T('c', '#f4f0e4', 0, 1.2, .148, .13, .3, .02); for (const s of [-1, 1]) T('c', '#32323e', s * .085, 1.2, .16, .075, .3, .02).rotation.z = -s * .24; T('c', '#c8302c', 0, 1.17, .162, .045, .26, .012); T('c', '#8a1a20', 0, 1.3, .164, .05, .04, .014); for (const y of [.94, 1.02]) T('e', '#0c0c10', .03, y, .156, .014); T('c', '#f4f0e4', tw * .3, 1.2, .156, .07, .03, .012); }
  if (R === 'capitao') { for (const s of [-1, 1]) { T('c', '#e8c84a', s * .09, 1.06, .155, .022, .54, .012); for (const y of [.88, 1.02, 1.16]) T('e', '#fff2a0', s * .15, y, .16, .018); } T('c', '#f4f0e4', 0, 1.27, .16, .14, .16, .03); T('c', '#3a2418', 0, .84, 0, tw + .02, .07, .32); T('c', '#e8c84a', 0, .84, .165, .09, .08, .012); }
  if (R === 'avental') { T('c', '#a8242a', 0, .95, .155, tw * .86, .56, .02); T('c', '#a8242a', 0, 1.24, .155, tw * .5, .12, .02); T('c', '#a8242a', 0, .64, .15, tw * .86, .16, .03); T('c', '#7a141a', 0, .9, .168, tw * .5, .14, .012); T('c', '#e8d8b8', 0, 1.06, .168, .16, .05, .01); }
  const pano = (w, h, x, y, z, ry, W, H, f) => { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; f(cv.getContext('2d')); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.NearestFilter; const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: .3 })); m.position.set(x, y - QUAD, z); m.rotation.y = ry; tronco.add(m); extras.push(m); return m; };
  if (R === 'manto') {   // o Manto Sagrado do Clubex: listras de ouro na noite, o escudo no peito e a 67 nas costas
    const faixa = g => { g.fillStyle = '#1b1030'; g.fillRect(0, 0, 104, 120); for (let x = 4; x < 104; x += 24) { g.fillStyle = '#2c1a4c'; g.fillRect(x, 0, 12, 120); g.fillStyle = '#ffd23a'; g.fillRect(x + 12, 0, 1, 120); } g.fillStyle = '#ffd23a'; g.fillRect(0, 112, 104, 3); };
    const num = (g, t, x, y, tam, borda) => { g.font = `bold ${tam}px monospace`; g.textAlign = 'center'; g.lineWidth = borda; g.strokeStyle = '#1b1030'; g.strokeText(t, x, y); g.fillStyle = '#ffd23a'; g.fillText(t, x, y); };
    pano(tw, .6, 0, 1.04, .1515, 0, 104, 120, g => { faixa(g); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(36, 0); g.lineTo(52, 20); g.lineTo(68, 0); g.lineTo(62, 0); g.lineTo(52, 13); g.lineTo(42, 0); g.fill(); g.fillStyle = C.pele; g.beginPath(); g.moveTo(42, 0); g.lineTo(52, 13); g.lineTo(62, 0); g.fill();
      g.fillStyle = '#fff2b0'; g.beginPath(); g.moveTo(62, 24); g.lineTo(92, 24); g.lineTo(92, 42); g.quadraticCurveTo(90, 55, 77, 61); g.quadraticCurveTo(64, 55, 62, 42); g.fill(); g.fillStyle = '#1b1030'; g.beginPath(); g.moveTo(65, 27); g.lineTo(89, 27); g.lineTo(89, 42); g.quadraticCurveTo(87, 52, 77, 57); g.quadraticCurveTo(67, 52, 65, 42); g.fill(); g.fillStyle = '#ffd23a'; g.font = 'bold 15px monospace'; g.textAlign = 'center'; g.fillText('67', 77, 45); g.fillRect(70, 49, 14, 1.5); g.beginPath(); for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + k * 1.2566 * 2; g.lineTo(77 + C_(a) * 5, 17 + S(a) * 5); } g.fill();
      num(g, 'CLUBEX', 52, 86, 21, 5); });
    pano(tw, .6, 0, 1.04, -.1515, PI, 104, 120, g => { faixa(g); num(g, 'CLUBEX', 52, 26, 19, 5); num(g, '67', 52, 92, 66, 8); });
    T('t', '#ffd23a', 0, 1.343, 0, .125, .035, .125); for (const s of [-1, 1]) T('c', '#ffd23a', s * tw / 2, 1.04, 0, .012, .6, .05);
  } else if (!L.roupa || ['camiseta', 'regata', 'manga', 'moletom'].includes(R)) {
    const zf = R === 'moletom' ? .157 : .156;
    if (L.estampa === 'listras') for (const y of [.9, 1.05, 1.2]) T('c', '#ffffff', 0, y, 0, tw + .01, .05, .31);
    if (L.estampa === 'sete' || L.estampa === 'aura') pano(.38, .19, 0, 1.08, zf, 0, 64, 32, x => { x.fillStyle = '#241726'; x.fillRect(0, 0, 64, 32); x.fillStyle = '#ffd23a'; x.font = 'bold 22px monospace'; x.textAlign = 'center'; x.fillText(L.estampa === 'sete' ? '67' : 'AURA', 32, 24); });
    const ES = { estrela: g => { g.fillStyle = '#ffd23a'; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * PI / 5, r = k % 2 ? 6 : 14; g.lineTo(16 + C_(a) * r, 17 + S(a) * r); } g.fill(); }, coracao: g => { g.fillStyle = '#e8304a'; g.beginPath(); g.arc(10, 12, 7, 0, 7); g.arc(22, 12, 7, 0, 7); g.fill(); g.beginPath(); g.moveTo(3.5, 15); g.lineTo(16, 30); g.lineTo(28.5, 15); g.fill(); g.fillStyle = '#ffb0c0'; g.fillRect(7, 9, 3, 3); }, raio: g => { g.fillStyle = '#17121a'; g.beginPath(); g.moveTo(20, 0); g.lineTo(5, 19); g.lineTo(14, 19); g.lineTo(9, 32); g.lineTo(28, 11); g.lineTo(18, 11); g.fill(); g.fillStyle = '#ffd23a'; g.beginPath(); g.moveTo(19, 3); g.lineTo(8, 17.5); g.lineTo(16.5, 17.5); g.lineTo(13, 27); g.lineTo(25, 12.5); g.lineTo(16, 12.5); g.fill(); }, fita: g => { g.fillStyle = '#17121a'; g.fillRect(1, 7, 30, 19); g.fillStyle = '#e6dcc0'; g.fillRect(4, 9, 24, 6); g.fillStyle = '#c8302c'; g.fillRect(4, 9, 24, 2); g.fillStyle = '#c8c8c8'; g.fillRect(7, 18, 6, 5); g.fillRect(19, 18, 6, 5); }, fiufiu: g => { g.fillStyle = '#6a4a38'; g.beginPath(); g.ellipse(14, 19, 8, 11, 0, 0, 7); g.fill(); g.fillStyle = '#d8b088'; g.beginPath(); g.ellipse(14, 13, 5, 5, 0, 0, 7); g.fill(); g.fillStyle = '#17121a'; g.fillRect(11, 12, 2, 2); g.fillRect(15, 12, 2, 2); g.fillRect(12, 16, 4, 1); g.fillStyle = '#17121a'; for (const [x, y] of [[24, 6], [28, 11]]) { g.fillRect(x, y, 1.5, 7); g.beginPath(); g.arc(x - 1, y + 7, 2, 0, 7); g.fill(); } } }[L.estampa];
    if (ES) pano(.27, .27, 0, 1.08, zf, 0, 32, 32, ES);
  }
  T('t', C.pele, 0, 1.38, 0, .08, .12, .08);
  K('e', C.pele, 0, 1.68, 0, .3, .31, .29);
  rosto(K, C, menina);
  const h = C.cabelo, E_ = C.estilo; cabelo(K, no, cab, p, h, E_);
  const c = L.chapeu, alto = E_ === 'black' ? .12 : E_ === 'cacheado' || E_ === 'topete' || E_ === 'dreads' ? .05 : 0;
  if (c === 'bone' || c === 'dourado') { const cor = c === 'bone' ? '#c8302c' : '#d8a020'; K('t', cor, 0, 1.96 + alto, 0, .31, .15, .31); K('c', cor, 0, 1.91 + alto, .33, .34, .04, .24); if (c === 'dourado') K('c', '#fff2a0', 0, 1.97 + alto, .31, .14, .07, .02); }
  if (c === 'rosengo') { K('t', '#e4a53b', 0, 1.97 + alto, 0, .315, .17, .315); K('e', '#d5922e', 0, 2.05 + alto, 0, .3, .13, .3); K('t', '#c18b35', 0, 1.9 + alto, 0, .325, .05, .325); K('c', '#e4a53b', 0, 1.9 + alto, .36, .4, .04, .3); K('e', '#ffd24a', 0, 2 + alto, .31, .06, .06, .02); K('e', '#c18b35', 0, 2.18 + alto, 0, .04); }   // o boné do Rosengo, emprestado
  if (c === 'gorro') { K('t', '#ffffff', 0, 1.92 + alto, 0, .32, .09, .32); K('k', '#d0201a', .05, 2.15 + alto, 0, .27, .4, .27).rotation.z = -.25; K('e', '#ffffff', .11, 2.35 + alto, 0, .085); }
  if (c === 'cartola') { K('t', '#17151c', 0, 1.95 + alto, 0, .33, .04, .33); K('t', '#17151c', 0, 2.15 + alto, 0, .2, .38, .2); K('t', '#c8202c', 0, 2.02 + alto, 0, .205, .07, .205); }
  if (c === 'aureola') K('r', '#ffe97a', 0, 2.22 + alto, 0, .25).rotation.x = PI / 2;
  if (c === 'ferro') { K('t', '#5a626c', 0, 1.99 + alto, 0, .25, .13, .25); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; K('k', i % 2 ? '#8a94a0' : '#3a4048', C_(a) * .21, 2.13 + alto, S(a) * .21, .045, i % 2 ? .2 : .12, .045); } K('k', '#c8302c', 0, 2.02 + alto, .25, .06, .06, .03); }
  if (c === 'coroa') { K('t', '#f4c828', 0, 1.99 + alto, 0, .24, .12, .24); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; K('k', '#f4c828', C_(a) * .2, 2.12 + alto, S(a) * .2, .05, .14, .05); } }
  if (c === 'mago') { K('t', '#3a2a8a', 0, 1.94 + alto, 0, .44, .03, .44); K('k', '#3a2a8a', 0, 2.24 + alto, 0, .27, .6, .27); K('e', '#ffe97a', 0, 2.14 + alto, .22, .05); }
  if (c === 'pato') { K('e', '#f4c828', 0, 2.07 + alto, 0, .19, .13, .22); K('e', '#f4c828', 0, 2.25 + alto, .1, .11); K('c', '#e8701c', 0, 2.22 + alto, .23, .09, .04, .09); for (const s of [-1, 1]) K('c', '#111111', s * .05, 2.29 + alto, .19, .025); }
  if (c === 'touca') { K('e', '#3a6a9a', 0, 1.9 + alto, -.02, .335, .27, .33); K('t', '#2a4a70', 0, 1.88 + alto, 0, .34, .1, .335); K('e', '#f0ece0', 0, 2.2 + alto, -.02, .08); }
  if (c === 'bandana') { K('e', '#c8302c', 0, 1.88 + alto, -.02, .33, .2, .325); K('t', '#c8302c', 0, 1.86 + alto, 0, .325, .06, .32); K('c', '#8a1a1c', .02, 1.8 + alto, -.34, .1, .2, .05).rotation.z = .3; for (const [x, z] of [[-.16, .27], [0, .31], [.16, .27]]) K('e', '#ffffff', x, 1.88 + alto, z, .022); }
  if (c === 'laco') { for (const s of [-1, 1]) K('k', '#e8508a', .17 + s * .09, 2.02 + alto, .1, .085, .15, .06).rotation.z = s * 1.57; K('e', '#c8306a', .17, 2.02 + alto, .1, .045); }
  if (c === 'palha') { K('t', '#d8b050', 0, 1.93 + alto, 0, .56, .03, .56); K('t', '#e0bc60', 0, 2.04 + alto, 0, .29, .2, .29); K('t', '#c8302c', 0, 1.98 + alto, 0, .296, .06, .296); K('t', '#c8a040', 0, 1.915 + alto, 0, .5, .01, .5); }
  if (c === 'fone') { for (let i = 0; i <= 8; i++) { const a = PI * i / 8; K('c', '#22222a', C_(a) * .325, 1.72 + S(a) * (.36 + alto), 0, .14, .035, .07).rotation.z = a + PI / 2; } for (const s of [-1, 1]) { K('t', '#22222a', s * .32, 1.7, 0, .12, .09, .12).rotation.z = PI / 2; K('t', '#ff6f5e', s * .365, 1.7, 0, .08, .02, .08).rotation.z = PI / 2; } }
  if (c === 'gato') { for (const s of [-1, 1]) { K('k', C.cabelo, s * .17, 2.09 + alto, 0, .1, .2, .07).rotation.z = -s * .22; K('k', '#f0a8c0', s * .172, 2.075 + alto, .035, .06, .13, .05).rotation.z = -s * .22; } K('t', '#22222a', 0, 1.97 + alto, 0, .24, .025, .24); }
  if (L.rosto === 'redondo') { for (const s of [-1, 1]) K('r', '#c8a040', s * .115, 1.7, .3, .085); K('c', '#c8a040', 0, 1.71, .31, .05, .015, .015); }
  if (L.rosto === 'mascara') { K('e', '#dfe8f0', 0, 1.585, .055, .27, .13, .26); for (const s of [-1, 1]) K('c', '#dfe8f0', s * .27, 1.66, .06, .02, .02, .22); }
  if (L.rosto === 'tresd') { K('c', '#f4f0e4', 0, 1.71, .3, .42, .14, .02); K('c', '#d82a3a', -.11, 1.705, .312, .14, .085, .01); K('c', '#2a8ad8', .11, 1.705, .312, .14, .085, .01); for (const s of [-1, 1]) K('c', '#f4f0e4', s * .22, 1.72, .17, .02, .04, .26); }
  if (L.rosto === 'monoculo') { K('r', '#ffd23a', .115, 1.7, .305, .085); for (let i = 0; i < 4; i++) K('e', '#ffd23a', .2 + i * .012, 1.62 - i * .06, .27 - i * .02, .014); }
  if (L.rosto === 'oculos' || L.rosto === 'escuros') { for (const s of [-1, 1]) { if (L.rosto === 'escuros') K('c', '#101014', s * .12, 1.7, .31, .17, .11, .02); else K('r', '#222222', s * .12, 1.7, .31, .075); } K('c', '#222222', 0, 1.72, .31, .08, .02, .02); }
  if (L.rosto === 'tapaolho') { K('c', '#101014', -.11, 1.7, .31, .14, .12, .02); K('c', '#101014', 0, 1.8, .29, .56, .025, .02); }
  if (L.rosto === 'focinho') { K('t', '#f06ac4', 0, 1.61, .32, .1, .08, .1).rotation.x = PI / 2; for (const s of [-1, 1]) K('c', '#7a2a5a', s * .035, 1.61, .37, .025, .05, .02); }
  if (L.pescoco === 'cachecol') { T('t', '#2a8a5a', 0, 1.38, 0, .17, .11, .17); T('c', '#2a8a5a', .13, 1.18, .17, .13, .36, .05); }
  if (L.pescoco === 'lenco') { T('t', '#c8302c', 0, 1.36, 0, .165, .07, .165); T('k', '#c8302c', 0, 1.23, .15, .13, .22, .04).rotation.x = PI; for (const x of [-.05, .05]) T('e', '#ffffff', x, 1.27, .175, .014); }
  if (L.pescoco === 'gravata') { T('c', '#2a3a8a', 0, 1.3, .17, .07, .06, .035); T('c', '#2a3a8a', 0, 1.13, .17, .07, .28, .02); T('k', '#2a3a8a', 0, .97, .17, .05, .07, .012).rotation.x = PI; for (const y of [1.06, 1.17]) T('c', '#ffd23a', 0, y, .176, .072, .02, .018); }
  if (L.pescoco === 'borboleta') { for (const s of [-1, 1]) T('k', '#17121a', s * .065, 1.31, .17, .06, .12, .035).rotation.z = s * 1.57; T('e', '#c8302c', 0, 1.31, .18, .028); }
  if (L.pescoco === 'corrente') { T('r', '#ffd23a', 0, 1.27, .17, .13, .13, .1); T('c', '#ffd23a', 0, 1.12, .18, .1, .1, .04); }
  if (L.pescoco === 'medalha') { for (const s of [-1, 1]) T('c', '#2a5ad8', s * .05, 1.24, .165, .035, .22, .02).rotation.z = s * .4; T('t', '#e8e8f0', 0, 1.1, .18, .08, .03, .08).rotation.x = PI / 2; }
  if (L.costas === 'mochila') { B('c', '#3a6a9a', 0, 1.05, -.27, .4, .46, .22); B('c', '#2a4a70', 0, .96, -.4, .28, .2, .06); }
  if (L.costas === 'violao') { const r = .5; for (const [y, w, hh] of [[.86, .2, .19], [1.1, .15, .15]]) B('e', '#b8743a', (y - 1) * -.5, y, -.27, w, hh, .06); B('t', '#2a1a12', -.02, .98, -.325, .055, .02, .055).rotation.x = PI / 2; const m = B('c', '#4a2c1a', -.27, 1.5, -.27, .055, .6, .04); m.rotation.z = r; B('c', '#2a1a12', -.42, 1.78, -.27, .09, .14, .045).rotation.z = r; }
  if (L.costas === 'espetao') { const r = -.62, d = (k, cor, sx, sy) => { const m = B('c', cor, S(-r) * k, 1.12 + C_(r) * k, -.26, sx, sy, sx); m.rotation.z = r; }; d(0, '#b8bcc4', .035, 1.65); d(-.72, '#6a4428', .07, .24); for (let i = 0; i < 5; i++) d(-.3 + i * .23, ['#8a4a22', '#7ac84a', '#a85a2a', '#d8302c', '#8a4a22'][i], .15, .17); }
  if (L.costas === 'bandeira') { B('t', '#c8a040', .14, 1.42, -.24, .02, 1.7, .02); B('e', '#ffd23a', .14, 2.3, -.24, .045); }
  if (L.costas === 'capa') B('c', '#b8202c', 0, .88, -.23, .62, .94, .04).rotation.x = .12;
  if (L.costas === 'goiaba') { B('e', '#8ac048', 0, 1.05, -.42, .3); B('c', '#5a3a22', 0, 1.37, -.42, .04, .12, .04); }
  const asas = L.costas === 'asas' ? [-1, 1].map(s => { const a = no(cst, 0, 0, 0); for (let i = 0; i < 4; i++) p(a, 1.3, 'c', i % 2 ? '#8a7a70' : '#a89888', s * (.35 + i * .14), 1.2 - i * .07, -.2, .16, .52 - i * .07, .04, -.17).rotation.z = s * (.5 + i * .12); return { a, s }; }) : null;
  if (L.costas === 'bandeira') { const m = pano(.72, .46, .52, 2.02, -.24, 0, 72, 46, g => { g.fillStyle = '#1b1030'; g.fillRect(0, 0, 72, 46); g.fillStyle = '#ffd23a'; g.fillRect(0, 0, 72, 3); g.fillRect(0, 43, 72, 3); g.font = 'bold 13px monospace'; g.textAlign = 'center'; g.fillText('CLUBEX', 36, 18); g.font = 'bold 20px monospace'; g.fillText('67', 36, 38); }); m.material.side = THREE.DoubleSide; }
  const malhas = []; g.traverse(n => { if (n.userData.l && n.userData.l.length) malhas.push(n); });
  for (const n of malhas) { const m = new THREE.Mesh(funde(THREE, n.userData.l), mat); m.name = 'corpo'; n.add(m); } g.traverse(n => { delete n.userData.l; });
  return rig(THREE, g, { quad, tronco, cab, cst, pernas, bracos, asas, balanca: L.costas === 'capa' ? .75 : .12 }, extras);
}

// v1.7.0: quem é do elenco (Acerolito, Serjão, Mago...) é a FIGURINHA de sempre, de frente ou de costas para a câmera, com o passinho de sempre.
// Mesma interface do rig 3D, para o mundo, o Clubex e as batalhas usarem sem perguntar qual dos dois é. frente e costas: canvas de 96x128
export function criaFigurinha(THREE, frente, costas, texFrom) {
  const g = new THREE.Group(), tF = texFrom(frente), tC = texFrom(costas), mat = new THREE.MeshBasicMaterial({ map: tF, transparent: true, alphaTest: .5, side: THREE.DoubleSide }), m = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.6), mat); g.add(m);
  const A = Object.assign({}, NEUTRA), o = new THREE.Object3D(), pm = new THREE.Vector3(), pc = new THREE.Vector3(), f = new THREE.Vector3(), esc = new THREE.Vector3(), q = new THREE.Quaternion(); let tilt = 0, sobe = 0, sy = 1;
  m.onBeforeRender = (r, cena, cam) => {   // gira só a figurinha, na hora de desenhar: a direção do corpo continua sendo a do grupo
    g.matrixWorld.decompose(pm, q, esc); pc.setFromMatrixPosition(cam.matrixWorld); f.set(0, 0, 1).applyQuaternion(q); const dx = pc.x - pm.x, dz = pc.z - pm.z;
    mat.map = f.x * dx + f.z * dz >= 0 ? tF : tC; const deitado = Math.abs(f.y) > .7;
    if (deitado) { mat.map = tF; o.position.set(0, .8, 0); o.quaternion.identity(); o.scale.set(1, 1, 1); o.updateMatrix(); m.matrixWorld.multiplyMatrices(g.matrixWorld, o.matrix); return; }   // no supino, deitado no banco
    o.position.set(pm.x, pm.y + (.8 * sy + sobe) * esc.y, pm.z); o.rotation.set(0, Math.atan2(dx, dz), 0); o.rotateZ(tilt); o.scale.set(esc.x, esc.y * sy, esc.z); o.updateMatrix(); m.matrixWorld.copy(o.matrix);
  };
  m.frustumCulled = false;
  function poe(e) {
    const v = Math.abs(e.v || 0), k = 1 + (e.corre || 0) * .8, a = (e.fase || 0) * 1.65, s = Math.sin(a), t = e.t || 0; Object.assign(A, alvo(e)); tilt = 0; sobe = 0; sy = 1;
    if (e.mont) { const and = e.mont.v > .3; tilt = and ? Math.sin((e.mont.fase || 0) * PI * 2) * .05 : 0; }
    else if (e.ar) { sy = 1.05; tilt = e.ar === 'desce' ? Math.sin(t * 16) * .06 : 0; }
    else if (v > .15) { tilt = s * .09 * k; sobe = Math.abs(s) * .07 * k; sy = 1 - Math.abs(Math.cos(a)) * .03 * k; }
    else sy = 1 + Math.sin(t * 2.1) * .006;
    if (e.pousou > 0) sy *= 1 - .1 * e.pousou; if (e.gesto) tilt += Math.sin(Math.min(1, e.gesto.k) * PI) * .1;
  }
  return { g, plano: true, A, nos: { quad: g, tronco: g, cab: null, cst: null, pernas: [], bracos: [] }, poe, pose: (dt, e) => poe(e), forca: p => { Object.assign(A, NEUTRA, p); tilt = sobe = 0; sy = 1 + (p.y || 0) * .9; }, fim() { g.removeFromParent(); m.geometry.dispose(); mat.dispose(); tF.dispose(); tC.dispose(); } };
}

/* ---------------- as poses ---------------- */
export function alvo(e) {
  const t = e.t || 0, P = Object.assign({}, NEUTRA), v = Math.abs(e.v || 0), f = (e.fase || 0) * (e.v < 0 ? -1 : 1);
  const resp = S(t * 2.1);
  if (e.mont) return montado(P, e, t);
  if (e.ar) {
    if (e.ar === 'sobe') Object.assign(P, { p0: -1.05, k0: 1.35, p1: -.15, k1: .75, b0: -2.5, z0: .3, e0: -.35, b1: -1.7, z1: .5, e1: -.5, tx: -.06, cx: -.15, w: .15 });
    else Object.assign(P, { p0: -.55, k0: .7, p1: .25, k1: .5, b0: -.5 + S(t * 17) * .3, z0: 1.75 + S(t * 19) * .25, e0: -.3, b1: -.5 + C_(t * 17) * .3, z1: 1.75 + C_(t * 19) * .25, e1: -.3, tx: .12, cx: .22, w: .9 });
    if (e.dash) Object.assign(P, DASH);
  } else if (e.dash) Object.assign(P, DASH);
  else if (v > .15) {
    const r = lim(e.corre ?? 0, 0, 1), am = .5 + r * .5, q = S(f), q1 = -q, sw = mx(0, C_(f)), sw1 = mx(0, -C_(f));
    P.p0 = -q * am - r * .18; P.p1 = -q1 * am - r * .18; P.k0 = .1 + sw * (.75 + r * .95) + r * .12; P.k1 = .1 + sw1 * (.75 + r * .95) + r * .12;
    P.b0 = q * (.5 + r * .55); P.b1 = q1 * (.5 + r * .55); P.e0 = -.3 - r * 1.25; P.e1 = P.e0; P.z0 = P.z1 = .12 + r * .1;
    P.y = Math.abs(C_(f)) * (.025 + r * .075) - .02 - r * .03; P.tx = .04 + r * .2; P.ty = q * (.1 + r * .14); P.tz = C_(f) * .035; P.cy = -P.ty * .8; P.cx = -P.tx * .55; P.w = .1 + r * .65 + S(f * 2) * .06;
  } else {   // parado: respira, troca o peso de perna e de vez em quando faz alguma coisa
    const ps = S(t * .5) * .5; P.y = -.012 + resp * .008; P.tx = resp * .012; P.tz = ps * .045; P.cz = -ps * .05; P.a0 = .03; P.a1 = .03; P.b0 = resp * .03; P.b1 = -resp * .03; P.z0 = P.z1 = .13 + resp * .02; P.k0 = mx(0, ps) * .16; P.p0 = -P.k0 * .5; P.k1 = mx(0, -ps) * .16; P.p1 = -P.k1 * .5; P.w = resp * .03;
    const ciclo = Math.floor(t / 9), u = t % 9, m = ciclo % 4, j = (a, b) => u < a || u > b ? 0 : S((u - a) / (b - a) * PI);
    if (m === 0) { P.cy = j(4, 5.6) * .75 - j(5.8, 7.6) * .75; P.ty = P.cy * .22; }                                                     // olha em volta
    else if (m === 1) { const k = lim(j(4.5, 7) * 2, 0, 1); P.b0 = -2.55 * k; P.e0 = -.12 - 1.75 * k; P.z0 = .13 + .5 * k; P.cz += .16 * k; P.b0 += S(t * 16) * .1 * k; }   // coça a cabeça
    else if (m === 2) { const k = j(4.5, 6.8); P.b0 -= 2.9 * k; P.b1 -= 2.9 * k; P.z0 += .3 * k; P.z1 += .3 * k; P.tx -= .16 * k; P.cx -= .3 * k; P.y += .03 * k; }                       // espreguiça
    else { const k = lim(j(4.2, 7.4) * 3, 0, 1); P.p1 = -.12 * k; P.k1 = .1 * k + mx(0, S(t * 11)) * .18 * k; P.z0 += .55 * k; P.b0 += .3 * k; P.e0 -= 1.35 * k; P.cy = -.2 * k; }   // mão na cintura, batendo o pé
    if (e.fala) { P.b0 = -.55 + S(t * 3.1) * .3; P.e0 = -1.1 + S(t * 4.3) * .35; P.z0 = .22; P.cx = S(t * 5.2) * .06; P.cy = S(t * 1.3) * .1; }
  }
  if (e.pousou > 0) { const k = e.pousou; P.y -= .17 * k; P.p0 -= .75 * k; P.p1 -= .75 * k; P.k0 += 1.35 * k; P.k1 += 1.35 * k; P.tx += .25 * k; P.z0 += .5 * k; P.z1 += .5 * k; }
  gesto(P, e, t); return P;
}
const DASH = { p0: .75, k0: .5, p1: -1, k1: .35, tx: .62, cx: -.45, b0: 1.1, e0: -.3, b1: 1.1, e1: -.3, z0: .3, z1: .3, y: -.06, w: 1.3 };
function gesto(P, e, t) {
  if (e.mira !== undefined) { P.b0 = -PI / 2 - e.mira + (e.tx || 0); P.e0 = -.05; P.z0 = .02; P.b0 -= P.tx; if (!e.mont) { P.b1 = -PI / 2 - e.mira + .25 - P.tx; P.e1 = -.75; P.z1 = -.3; } P.cx = lim(-e.mira * .5, -.6, .6); }
  if (e.livro !== undefined) { const k = lim(e.livro, 0, 1), a = S(k * PI); P.b0 = -1.02 - .2 * a; P.b1 = -1.02; P.e0 = -.62 - .5 * a; P.e1 = -.62; P.z0 = -.16 + .75 * a; P.z1 = -.16; P.cx = .34; P.tx = .13 + .06 * a; P.ty = .16 * a; }   // v1.19.0: diante do livro: a esquerda segura, a direita leva a capa
  if (e.porta !== undefined) { const f = e.porta; P.b0 = P.b1 = -1.42 + S(e.t * 23) * .05 * f; P.e0 = P.e1 = -.42; P.z0 = P.z1 = -.2; P.tx = .34 + .16 * f; P.cx = -.18; P.p0 = .62; P.k0 = .12; P.p1 = -.72; P.k1 = .95; P.y = -.12 - .04 * f; P.cz = S(e.t * 9) * .05 * f; }   // v1.19.0: segurando a maçaneta com as duas mãos, o corpo inteiro contra a porta
  const G = e.gesto; if (!G) return; const k = lim(S(lim(G.k, 0, 1) * PI) * 1.6, 0, 1);
  if (G.nome === 'pega') { P.b0 += (-1.45 - P.b0) * k; P.e0 += (-.15 - P.e0) * k; P.tx += .16 * k; P.ty += .25 * k; }
  else if (G.nome === 'chama') { P.b0 += (-1.9 - P.b0) * k; P.e0 += (-2.05 - P.e0) * k; P.z0 += (-.25 - P.z0) * k; P.cx -= .16 * k; }
  else if (G.nome === 'come') { const m = S(t * 14) * .12; P.b0 = -1.35 + m; P.e0 = -2 + m; P.z0 = -.22; P.cx = .1 + S(t * 14) * .06; }
  else if (G.nome === 'carinho') { P.tx += .62 * k; P.cx += .1 * k; P.p0 -= .8 * k; P.p1 -= .8 * k; P.k0 += 1.3 * k; P.k1 += 1.3 * k; P.y -= .24 * k; P.b0 += (-1.25 + S(t * 11) * .2 - P.b0) * k; P.e0 += (-.2 - P.e0) * k; }
  // v1.9.0: os golpes da masmorra. u vai de 0 a 1 rápido no começo (o corpo chega antes do fim do golpe)
  else if (G.nome === 'corta' || G.nome === 'corta2') { const u = 1 - (1 - lim(G.k * 1.35, 0, 1)) ** 2, s = G.nome === 'corta' ? 1 : -1; P.b0 = -1.45; P.e0 = -.1; P.z0 = s * (1.25 - 2.3 * u); P.ty = s * (-.55 + 1.15 * u); P.tx += .14; P.p0 -= .35 * k; P.p1 += .3 * k; }
  else if (G.nome === 'estoca') { const u = lim(G.k * 2.6, 0, 1) * (1 - lim((G.k - .6) * 2.5, 0, 1)); P.b0 = -1.5; P.e0 = -1.7 * (1 - u); P.z0 = .05; P.ty = -.5 + .95 * u; P.tx += .2 * u; P.p0 -= .5 * u; P.p1 += .45 * u; }
  else if (G.nome === 'marreta') { const u = lim((G.k - .3) * 3.2, 0, 1); P.b0 = P.b1 = -3 + 2.2 * u; P.z0 = P.z1 = -.12; P.e0 = P.e1 = -.25; P.tx += -.22 + .62 * u; P.y -= .1 * u; P.k0 += .35 * u; P.k1 += .35 * u; }
  else if (G.nome === 'atira') { P.b0 = -1.5 - .22 * k; P.e0 = -.05; P.z0 = .02; P.b1 = -1.2; P.e1 = -.8; P.z1 = -.3; }
  else if (G.nome === 'rola') { P.y = -.18; P.tx = 1; P.cx = .5; P.p0 = P.p1 = -1.9; P.k0 = P.k1 = 2.2; P.b0 = P.b1 = -1.4; P.e0 = P.e1 = -1.5; }
  else if (G.nome === 'susto') { P.b0 -= 2.1 * k; P.b1 -= 2.1 * k; P.z0 += .5 * k; P.z1 += .5 * k; P.tx -= .2 * k; P.y += .06 * k; }
}
// em cima do cachorro: cada um tem o seu jeito de ser montado
function montado(P, e, t) {
  const m = e.mont, g = m.v > .3 ? m.marcha || 0 : -1, f = m.fase || 0, q = S(f * 2 * PI), q2 = S(f * 2 * PI - .9);
  if (m.kind === 'patinete') {   // de lado no patinete, uma mão em cada punho
    Object.assign(P, { ty: .22, cy: -.2, p0: .22, k0: .18, p1: -.28, k1: .22, b0: -1.05, b1: -1.05, z0: .02, z1: .02, e0: -.35, e1: -.35, tx: m.v > .3 ? .16 : .03, tz: S(t * 2) * .02, w: m.v > .3 ? .9 : .05 }); gesto(P, { gesto: e.gesto }, t); return P;
  }
  Object.assign(P, { p0: -1.12, p1: -1.12, k0: 1.05, k1: 1.05, a0: .58, a1: .58, b0: -.95, b1: -.95, e0: -.5, e1: -.5, z0: -.04, z1: -.04, tx: .1 });
  if (g < 0) {   // parado em cima
    P.tx = S(t * 2.1) * .015; P.cy = S(t * .6) * .45;
    if (m.kind === 'orelha') { P.b0 = P.b1 = -.75; P.z0 = P.z1 = .35; P.e0 = P.e1 = -.25; }                                             // segura as orelhonas, uma em cada mão
    else if (m.kind === 'ted') { P.b0 = .1; P.z0 = .75; P.e0 = -1.75; P.tx -= .06; P.cx = -.12; }                                                    // mão na cintura, pose de lenda
    else { const k = .5 + .5 * S(t * .8); P.b0 = -1.15 + S(t * 9) * .16 * k; P.e0 = -.18; P.tx += .2 * k; P.cx = .25 * k; }                               // cafuné no pescoço da Marivalda
  } else if (g === 0) { P.y = q * .02; P.tz = S(f * PI * 2) * .05; P.tx = .07 + q * .03; P.cx = -.04; P.k0 += q * .06; P.k1 -= q * .06; if (m.kind === 'orelha') { P.z0 = P.z1 = .3; P.b0 = P.b1 = -.85 + q * .06; } }
  else if (g === 1) {   // trote: sobe e desce no ritmo
    P.y = .05 + Math.abs(q) * .075; P.tx = .2; P.cx = -.12; P.b0 = -1.05 + q2 * .1; P.b1 = -1.05 + q2 * .1; P.k0 = P.k1 = 1.15 + Math.abs(q) * .12; P.w = .4;
    if (m.kind === 'ted') { P.b0 = -2.7 + S(t * 7) * .25; P.z0 = .35; P.e0 = -.35; P.tx = .02; }                                                     // rodeio: uma mão no alto
    if (m.kind === 'orelha') { P.z0 = P.z1 = .38 + Math.abs(q2) * .15; }
  } else {   // galope: fora do assento, deitado para a frente
    P.y = .1 + q * .06; P.tx = .58 - q2 * .1; P.cx = -.46; P.p0 = P.p1 = -1.45; P.k0 = P.k1 = 1.5; P.b0 = P.b1 = -1.4 + q2 * .14; P.e0 = P.e1 = -.75; P.w = 1.15 + q * .12;
    if (m.kind === 'ted') { P.tx = .28; P.cx = -.24; P.b0 = -2.85 + S(t * 9) * .3; P.z0 = .4; P.e0 = -.3; }
    if (m.kind === 'orelha') { P.z0 = P.z1 = .8 + q2 * .25; P.b0 = P.b1 = -1.1; P.e0 = P.e1 = -.2; P.tx = .42; }                                        // orelhas abertas feito asa
  }
  gesto(P, { gesto: e.gesto }, t); return P;
}

function rig(THREE, g, N, extras) {
  const A = Object.assign({}, NEUTRA), base = QUAD;
  function aplica() {
    N.quad.position.y = base + A.y; N.quad.rotation.x = A.qx; N.tronco.rotation.set(A.tx , A.ty , A.tz);
    N.pernas.forEach((p, i) => { const s = i ? 1 : -1; p.coxa.rotation.set(A['p' + i] , 0, s * A['a' + i]); if (p.can) p.can.rotation.x = A['k' + i]; });
    N.bracos.forEach((b, i) => { b.br.rotation.set(A['b' + i], 0, b.s * A['z' + i]); b.ante.rotation.x = A['e' + i]; });
    if (N.cab) N.cab.rotation.set(A.cx, A.cy, A.cz); if (N.cst) N.cst.rotation.x = mx(-.1, A.w) * N.balanca; if (N.asas) for (const w of N.asas) w.a.rotation.y = w.s * (.15 + A.w * .5);
  }
  aplica();
  return {
    g, nos: N, A,
    poe(e) { Object.assign(A, alvo(e)); aplica(); },
    pose(dt, e) { const P = alvo(e), k = 1 - Math.exp(-dt * (e.gesto && /^(corta|estoca|marreta|atira|rola)/.test(e.gesto.nome) ? 38 : e.dash || e.pousou > 0 ? 24 : e.mont ? 15 : 13)); for (const c in A) A[c] += (P[c] - A[c]) * k; aplica(); },
    forca(o) { Object.assign(A, NEUTRA, o); aplica(); },
    fim() { g.removeFromParent(); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); for (const m of extras) { m.material.map && m.material.map.dispose(); m.material.dispose(); } },
  };
}
