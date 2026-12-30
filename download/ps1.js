// A CARA DE PS1 (v1.19.0) · vive dentro dos gráficos do jogo, não é um filtro de pixel por cima da tela. Cada lugar tem a sua medida (tabela PS1).
//   treme  · grade em que os vértices encostam, em linhas de tela: menor = mais tremor. 0 = parado
//   entorta · quanto a textura desliza sem a correção de perspectiva (o PS1 não tinha)
//   bloco  · tamanho, em metros, dos quadradinhos em que a luz é calculada (a luz "assa" na textura, como a luz por vértice)
//   degrau · a luz e a sombra caem em degraus pontilhados
//   nevoa  · a névoa da fase fecha um pouco mais onde já existe, e em faixas pontilhadas
//   cor    · cores reduzidas com pontilhado, só na imagem 3D. HUD, diálogos, livros, inventário e miras são HTML por cima: nunca passam por aqui
//   grao, contraste, saturacao, tom · a fita e o clima de cor. serra: 1 = sem suavização de borda
// Lugares de terror usam mais; a Vila, o Clubex e os lugares bonitos quase nada. CONFORTO tira o tremor e metade do grão. O modo FITA PS1 (grafico: 'fita') continua como sempre foi.
import * as THREE from 'three';
const NEUTRO = { treme: 0, entorta: 0, bloco: 0, degrau: 0, nevoa: 0, cor: 0, grao: 1, contraste: .22, saturacao: 1.14, tom: [1, 1, 1], serra: 0 };
const NOBRE = { treme: 1500, entorta: .02, bloco: .05, degrau: .12, cor: .2, grao: .7 };                                        // grandioso, limpo: só um sotaque
const ACONCHEGO = { treme: 1200, entorta: .04, bloco: .07, degrau: .2, cor: .32, grao: .8 };
const SONHO = { treme: 900, entorta: .07, bloco: .09, degrau: .3, nevoa: .1, cor: .45, grao: 1 };
const TENSO = { treme: 700, entorta: .1, bloco: .11, degrau: .42, nevoa: .25, cor: .6, grao: 1.35, contraste: .26, saturacao: 1.06, serra: 1 };
const TERROR = { treme: 540, entorta: .14, bloco: .14, degrau: .55, nevoa: .4, cor: .75, grao: 1.9, contraste: .3, saturacao: .96, serra: 1 };
const PS1 = {
  casa: { ...TENSO, tom: [1, .985, .96] }, colinas: { ...SONHO, treme: 820 }, brinquedo: SONHO, sonho: SONHO, vilasol: SONHO, estrelas: SONHO, reino: SONHO, upperflags: { ...SONHO, degrau: .38, cor: .5 }, ilha: ACONCHEGO, vilarejo: { ...ACONCHEGO, nevoa: .1 },
  clubex: { ...NOBRE, cor: .16 }, portoes: NOBRE, vila: ACONCHEGO, biblioteca: { ...ACONCHEGO, treme: 0, cor: .28 }, capela: NOBRE,
  amarelas: { ...TERROR, entorta: .17, tom: [1.02, 1, .92], saturacao: .9 }, salabranca: { ...TENSO, degrau: .34, grao: 1.5, saturacao: .85 }, bicho: { ...TERROR, nevoa: .25, tom: [.97, 1.01, .97] },
  navio: { ...TENSO, treme: 820, nevoa: .2 }, avenida: { ...TENSO, treme: 620, nevoa: .35, grao: 1.6, saturacao: 1.0 }, loja: { ...TERROR, nevoa: .1, saturacao: 1 }, mercado: { ...TERROR, treme: 460, bloco: .18, grao: 2.2, contraste: .34, saturacao: .72, tom: [.97, 1.01, .97] },
  centro: TENSO, floresta: { ...TENSO, treme: 820, degrau: .34, saturacao: 1.12 }, matagale: { ...TERROR, treme: 620, grao: 1.6 }, arvore: { ...TERROR, tom: [1.02, .99, .95] }, escola: { ...TERROR, grao: 1.7, tom: [.97, 1, 1.02] }, pizzaria: TERROR,
  masmorra: { ...TENSO, treme: 820, nevoa: .1, grao: 1 }, fita: { ...TERROR, treme: 420, entorta: .2, grao: 2.4 }, arquivo: { ...TERROR, saturacao: .9 }, ruinas: { ...TERROR, nevoa: .25 }, conexao: { ...TENSO, treme: 760, nevoa: 0, grao: 1.2 }, juizo: { ...TENSO, treme: 900, nevoa: 0, grao: 1.1, saturacao: 1.1 },
};
export const ps1U = { uPs: { value: new THREE.Vector4() }, uPsPx: { value: 1 } };
const BAYER = 'float psB2(vec2 a){ a = floor(a); return fract(a.x*.5 + a.y*a.y*.75); } float psB4(vec2 a){ return psB2(a*.5)*.25 + psB2(a); }\n';
// entra no shader de E.lam e E.basic (main.js, psx()). real = Lambert, que já tem vRPos e vRNor (grafico.js, detalhe())
export function sotaque(sh, real, plano) {
  sh.uniforms.uPs = ps1U.uPs; sh.uniforms.uPsPx = ps1U.uPsPx;
  if (!plano) sh.vertexShader = '#ifdef USE_MAP\nvarying vec3 vPsA;\n#endif\n' + sh.vertexShader.replace('#include <fog_vertex>', '#include <fog_vertex>\n#ifdef USE_MAP\nvPsA = vec3(vMapUv*gl_Position.w, gl_Position.w);\n#endif\n');
  let f = 'uniform vec4 uPs; uniform float uPsPx;\n' + BAYER + (plano ? '' : '#ifdef USE_MAP\nvarying vec3 vPsA;\n#endif\n') + sh.fragmentShader;
  if (!plano) f = f.replace('#include <map_fragment>', '#ifdef USE_MAP\nvec2 uvPs = vMapUv; if (uPs.x > 0.) uvPs += clamp((vPsA.xy/vPsA.z - vMapUv)*uPs.x, -.04, .04);\n#endif\n' + THREE.ShaderChunk.map_fragment.replace('vMapUv', 'uvPs'));
  if (real) f = f.replace('#include <lights_fragment_begin>', THREE.ShaderChunk.lights_fragment_begin.replace('vec3 geometryPosition = - vViewPosition;', `vec3 geometryPosition = - vViewPosition;
    if (uPs.y > 0.) { vec3 q = (floor(vRPos/uPs.y + .001) + .5)*uPs.y, nn = normalize(vRNor); q += nn*dot(vRPos - q, nn); geometryPosition = (viewMatrix*vec4(q, 1.)).xyz; }`))
    .replace('#include <opaque_fragment>', `if (uPs.z > 0.) { float al = max(dot(diffuseColor.rgb, vec3(.333)), .004), lz = max(dot(outgoingLight, vec3(.333))/al, .0004), dg = floor(sqrt(lz)*11. + psB4(gl_FragCoord.xy/uPsPx))/11.; outgoingLight *= mix(1., dg*dg/lz, uPs.z); }
    #include <opaque_fragment>`);
  sh.fragmentShader = f.replace('#include <fog_fragment>', THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix(', `if (uPs.z > 0.) { fogFactor = min(1., fogFactor*(1. + uPs.w*(1. - fogFactor))); fogFactor = mix(fogFactor, floor(fogFactor*18. + psB4(gl_FragCoord.xy/uPsPx))/18., uPs.z); }
      gl_FragColor.rgb = mix(`));
}
// o que o quadro final usa (main.js, postMat)
export const psPostU = { uPst: { value: new THREE.Vector4(0, 1, .22, 1.14) }, uTom: { value: new THREE.Vector3(1, 1, 1) } };
export const PS_POST = 'uniform vec4 uPst; uniform vec3 uTom;\n' + BAYER;
export function criaPs1(E, { OPT, snapU, rt }) {
  let alvo = NEUTRO, id = null, L0 = null, t = 0; const v = { ...NEUTRO, tom: [1, 1, 1] };
  const lugar = L => (L.ps1Lugar && L.ps1Lugar()) || (E.faseId ? E.faseId() : L.id), ligado = () => OPT.grafico !== 'fita', K = E.ps1 = { get lugar() { return id; }, v, liga: true, serra: () => ligado() && K.liga && !!alvo.serra };
  function escolhe(L, ja) { const i = L ? lugar(L) : null; if (i === id && !ja) return; id = i; const s = alvo.serra; alvo = { ...NEUTRO, ...(PS1[i] || PS1[L && L.id] || {}) }; if (ja) Object.assign(v, alvo, { tom: [...alvo.tom] }); if (!ja && s !== alvo.serra && E.grafico) E.grafico.aplica(); }
  K.fase = L => { L0 = L; escolhe(L, true); poe(); };
  K.tick = dt => { if (E.L !== L0) return; t -= dt; if (t <= 0) { t = .3; escolhe(L0); } const k = Math.min(1, dt * 2.2); for (const c in v) if (typeof v[c] === 'number' && c !== 'treme' && c !== 'bloco') v[c] += (alvo[c] - v[c]) * k; v.treme = alvo.treme; v.bloco = alvo.bloco; for (let i = 0; i < 3; i++) v.tom[i] += (alvo.tom[i] - v.tom[i]) * k; poe(); };
  K.poe = o => { Object.assign(v, o); poe(); };   // para os testes
  function poe() {
    const on = ligado() && K.liga, calmo = OPT.calmo ? 1 : 0, u = ps1U.uPs.value, p = psPostU.uPst.value;
    if (!on) { u.set(0, 0, 0, 0); p.set(0, 1, .22, 1.14); psPostU.uTom.value.set(1, 1, 1); if (ligado()) snapU.value.set(4000, 4000); return; }
    const pes = E.pesadelo && E.pesadelo() ? 1.12 : 1, g = v.treme && !calmo ? v.treme / pes : 0;
    snapU.value.set(g ? g * rt.width / rt.height / 2 : 4000, g ? g / 2 : 4000);
    u.set(v.entorta * (calmo ? .5 : 1), v.bloco, v.degrau, v.nevoa); ps1U.uPsPx.value = Math.max(1, Math.round(rt.height / 380));
    p.set(v.cor, v.grao * (calmo ? .5 : 1), v.contraste, v.saturacao); psPostU.uTom.value.fromArray(v.tom);
  }
  return K;
}
