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

const QUAD = .74, OMBRO = 1.27, NUCA = 1.4;
export function criaBoneco(THREE, C, L, mat) {
  const G = geos(THREE), g = new THREE.Group(), no = (pai, x, y, z) => { const n = new THREE.Group(); n.position.set(x, y, z); n.userData.l = []; pai.add(n); return n; };
  const quad = no(g, 0, QUAD, 0), tronco = no(quad, 0, 0, 0), cab = no(tronco, 0, NUCA - QUAD, 0), cst = no(tronco, 0, 1.3 - QUAD, -.17), pernas = [], bracos = [], extras = [];
  // p: a mesma chamada do boneco antigo, em coordenadas do corpo inteiro; o "onde" desconta a posição da junta
  const p = (onde, dy, geo, cor, x, y, z, sx, sy = sx, sz = sx, dz = 0) => { const o = new THREE.Object3D(); o.position.set(x, y - dy, z - dz); o.scale.set(sx, sy, sz); onde.userData.l.push([G[geo], cor, o]); return o; };
  const T = (...a) => p(tronco, QUAD, ...a), K = (...a) => p(cab, NUCA, ...a), B = (geo, cor, x, y, z, sx, sy = sx, sz = sx) => p(cst, 1.3, geo, cor, x, y, z, sx, sy, sz, -.17);
  const menina = C.genero === 'menina';
  for (const s of [-1, 1]) {
    const coxa = no(quad, s * .13, 0, 0), can = no(coxa, 0, -.3, 0), q = (n, dy, ...a) => p(n, dy, ...a);
    q(coxa, 0, 'c', C.calca, 0, -.16, 0, .2, .32, .22); q(can, -.3, 'c', C.calca, 0, -.44, 0, .19, .32, .21);
    if (L.pe === 'botas') q(can, -.3, 'c', '#5a3a22', 0, -.57, .03, .23, .28, .3);
    else { q(can, -.3, 'c', L.pe === 'fleguis' ? '#f4f4f4' : '#3a2a2a', 0, -.65, .05, .23, .13, .33); if (L.pe === 'fleguis') q(can, -.3, 'c', '#e8c84a', 0, -.7, .05, .24, .04, .34); }
    pernas.push({ coxa, can });
    const br = no(tronco, s * (menina ? .31 : .34), OMBRO - QUAD, 0), ante = no(br, 0, -.25, 0);
    q(br, 0, 'c', C.camisa, 0, -.12, 0, .14, .26, .16); q(ante, -.25, 'c', C.pele, 0, -.38, 0, .11, .28, .12); q(ante, -.25, 'e', C.pele, 0, -.55, 0, .075);
    bracos.push({ br, ante, s });
  }
  T('c', C.camisa, 0, 1.04, 0, menina ? .46 : .52, .6, .3);
  if (menina) T('k', C.calca, 0, .73, 0, .36, .34, .27); else T('c', C.calca, 0, .76, 0, .47, .1, .28);
  if (L.estampa === 'listras') for (const y of [.9, 1.05, 1.2]) T('c', '#ffffff', 0, y, 0, menina ? .47 : .53, .05, .31);
  if (L.estampa === 'sete' || L.estampa === 'aura') {
    const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const x = cv.getContext('2d'); x.fillStyle = '#241726'; x.fillRect(0, 0, 64, 32); x.fillStyle = '#ffd23a'; x.font = 'bold 22px monospace'; x.textAlign = 'center'; x.fillText(L.estampa === 'sete' ? '67' : 'AURA', 32, 24);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.38, .19), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 1.08 - QUAD, .156); tronco.add(m); extras.push(m);
  }
  T('t', C.pele, 0, 1.38, 0, .08, .12, .08);
  K('e', C.pele, 0, 1.68, 0, .3, .31, .29);
  for (const s of [-1, 1]) { K('c', '#17121a', s * .11, 1.7, .28, .055, .07, .03); if (menina) K('c', '#e88aa8', s * .17, 1.6, .26, .07, .03, .03); }
  K('c', '#7a3a34', 0, 1.55, .278, .11, .025, .02);
  const h = C.cabelo, E_ = C.estilo;
  if (E_ !== 'careca') {
    if (E_ === 'black') K('e', h, 0, 1.87, -.07, .42, .34, .37);
    else if (E_ === 'moicano') for (let i = 0; i < 5; i++) K('c', h, 0, 2.02 - Math.abs(i - 2) * .05, .18 - i * .1, .09, .17, .11);
    else { K('e', h, 0, 1.85, -.045, .325, .21, .32); K('c', h, 0, 1.88, .2, .44, .09, .12); }
    if (E_ === 'comprido') { K('c', h, 0, 1.52, -.22, .56, .66, .16); for (const s of [-1, 1]) K('c', h, s * .29, 1.62, -.02, .1, .42, .22); }
    if (E_ === 'coque') K('e', h, 0, 2.07, -.12, .16);
  }
  const c = L.chapeu, alto = E_ === 'black' ? .12 : 0;
  if (c === 'bone' || c === 'dourado') { const cor = c === 'bone' ? '#c8302c' : '#d8a020'; K('t', cor, 0, 1.96 + alto, 0, .31, .15, .31); K('c', cor, 0, 1.91 + alto, .33, .34, .04, .24); if (c === 'dourado') K('c', '#fff2a0', 0, 1.97 + alto, .31, .14, .07, .02); }
  if (c === 'rosengo') { K('t', '#e4a53b', 0, 1.97 + alto, 0, .315, .17, .315); K('e', '#d5922e', 0, 2.05 + alto, 0, .3, .13, .3); K('t', '#c18b35', 0, 1.9 + alto, 0, .325, .05, .325); K('c', '#e4a53b', 0, 1.9 + alto, .36, .4, .04, .3); K('e', '#ffd24a', 0, 2 + alto, .31, .06, .06, .02); K('e', '#c18b35', 0, 2.18 + alto, 0, .04); }   // o boné do Rosengo, emprestado
  if (c === 'gorro') { K('t', '#ffffff', 0, 1.92 + alto, 0, .32, .09, .32); K('k', '#d0201a', .05, 2.15 + alto, 0, .27, .4, .27).rotation.z = -.25; K('e', '#ffffff', .11, 2.35 + alto, 0, .085); }
  if (c === 'cartola') { K('t', '#17151c', 0, 1.95 + alto, 0, .33, .04, .33); K('t', '#17151c', 0, 2.15 + alto, 0, .2, .38, .2); K('t', '#c8202c', 0, 2.02 + alto, 0, .205, .07, .205); }
  if (c === 'aureola') K('r', '#ffe97a', 0, 2.22 + alto, 0, .25).rotation.x = PI / 2;
  if (c === 'ferro') { K('t', '#5a626c', 0, 1.99 + alto, 0, .25, .13, .25); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; K('k', i % 2 ? '#8a94a0' : '#3a4048', C_(a) * .21, 2.13 + alto, S(a) * .21, .045, i % 2 ? .2 : .12, .045); } K('k', '#c8302c', 0, 2.02 + alto, .25, .06, .06, .03); }
  if (c === 'coroa') { K('t', '#f4c828', 0, 1.99 + alto, 0, .24, .12, .24); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; K('k', '#f4c828', C_(a) * .2, 2.12 + alto, S(a) * .2, .05, .14, .05); } }
  if (c === 'mago') { K('t', '#3a2a8a', 0, 1.94 + alto, 0, .44, .03, .44); K('k', '#3a2a8a', 0, 2.24 + alto, 0, .27, .6, .27); K('e', '#ffe97a', 0, 2.14 + alto, .22, .05); }
  if (c === 'pato') { K('e', '#f4c828', 0, 2.07 + alto, 0, .19, .13, .22); K('e', '#f4c828', 0, 2.25 + alto, .1, .11); K('c', '#e8701c', 0, 2.22 + alto, .23, .09, .04, .09); for (const s of [-1, 1]) K('c', '#111111', s * .05, 2.29 + alto, .19, .025); }
  if (L.rosto === 'oculos' || L.rosto === 'escuros') { for (const s of [-1, 1]) { if (L.rosto === 'escuros') K('c', '#101014', s * .12, 1.7, .31, .17, .11, .02); else K('r', '#222222', s * .12, 1.7, .31, .075); } K('c', '#222222', 0, 1.72, .31, .08, .02, .02); }
  if (L.rosto === 'tapaolho') { K('c', '#101014', -.11, 1.7, .31, .14, .12, .02); K('c', '#101014', 0, 1.8, .29, .56, .025, .02); }
  if (L.rosto === 'focinho') { K('t', '#f06ac4', 0, 1.61, .32, .1, .08, .1).rotation.x = PI / 2; for (const s of [-1, 1]) K('c', '#7a2a5a', s * .035, 1.61, .37, .025, .05, .02); }
  if (L.pescoco === 'cachecol') { T('t', '#2a8a5a', 0, 1.38, 0, .17, .11, .17); T('c', '#2a8a5a', .13, 1.18, .17, .13, .36, .05); }
  if (L.pescoco === 'corrente') { T('r', '#ffd23a', 0, 1.27, .17, .13, .13, .1); T('c', '#ffd23a', 0, 1.12, .18, .1, .1, .04); }
  if (L.pescoco === 'medalha') { for (const s of [-1, 1]) T('c', '#2a5ad8', s * .05, 1.24, .165, .035, .22, .02).rotation.z = s * .4; T('t', '#e8e8f0', 0, 1.1, .18, .08, .03, .08).rotation.x = PI / 2; }
  if (L.costas === 'mochila') { B('c', '#3a6a9a', 0, 1.05, -.27, .4, .46, .22); B('c', '#2a4a70', 0, .96, -.4, .28, .2, .06); }
  if (L.costas === 'capa') B('c', '#b8202c', 0, .88, -.23, .62, .94, .04).rotation.x = .12;
  if (L.costas === 'goiaba') { B('e', '#8ac048', 0, 1.05, -.42, .3); B('c', '#5a3a22', 0, 1.37, -.42, .04, .12, .04); }
  const asas = L.costas === 'asas' ? [-1, 1].map(s => { const a = no(cst, 0, 0, 0); for (let i = 0; i < 4; i++) p(a, 1.3, 'c', i % 2 ? '#8a7a70' : '#a89888', s * (.35 + i * .14), 1.2 - i * .07, -.2, .16, .52 - i * .07, .04, -.17).rotation.z = s * (.5 + i * .12); return { a, s }; }) : null;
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
