// REGISTRO 1367 · motor do jogo (render PS1 + VHS, jogador, interação, som, HUD, fases)
import * as THREE from 'three';
import { decorar as decorarNatal } from './natal.js';
import { instalarGamepad } from './gamepad.js';
import * as casa from './fases/casa.js';
import * as colinas from './fases/colinas.js';
import * as amarelas from './fases/amarelas.js';
import * as sonho from './fases/sonho.js';
import { montaSoma } from './soma.js';
import { abrirMural } from './mural.js';
import * as brinquedo from './fases/brinquedo.js';
import * as upperflags from './fases/upperflags.js';
import * as bicho from './fases/bicho.js';
import { posAntiga } from './fases/avenida.js';
import * as navio from './fases/navio.js';
import * as salabranca from './fases/salabranca.js';
import * as centro from './fases/centro.js';
import * as floresta from './fases/floresta.js';
import * as portoes from './fases/portoes.js';
import * as ilha from './fases/ilha.js';
import * as escola from './fases/escola.js';
import * as pizzaria from './fases/pizzaria.js';
import * as fita from './fases/fita.js';
import * as arquivo from './fases/arquivo.js';
import * as ruinas from './fases/ruinas.js';
import * as conexao from './fases/conexao.js';
import * as juizo from './fases/juizo.js';
import { instalarOtimiza } from './otimiza.js';
import { instalarSaveIO } from './saveio.js';
import { instalarCoracoes } from './coracao.js';
import * as matagale from './fases/matagale.js';
import * as vilarejo from './fases/vilarejo.js';
import * as masmorra from './fases/masmorra.js';
import * as arvore from './fases/arvore.js';
import * as clubex from './fases/clubex.js';
import { instalarNet } from './net.js';
import { mostraVolta } from './fases/clubex.js';
import { entradaPortal } from './fases/portal.js';
import { explorarFase, instalarExplorar } from './explorar.js';
import { instalarDesafio, fmt as fmtT, DIFS } from './desafio.js';
import { instalarFoto } from './foto.js';
import { instalarGrafico, detalhe } from './grafico.js';
import { criaPs1, sotaque, psPostU, PS_POST } from './ps1.js';
import { criaAtmosfera } from './atmosfera.js';
import { criaPixel } from './pixel.js';
import { criaEscuro, instalarPesadelo } from './pesadelo.js';
import { criaEspaco } from './espaco.js';
import { instalar as instalarExtras } from './extras.js';
import { instalarUI, img as pxImg } from './ui.js';
import { instalarCursor } from './cursor.js';
import { instalarCena } from './cena.js';
import { instalarDiario } from './diario.js';
import { instalarLivros } from './livros.js';
import { instalarEscolhas } from './escolhas.js';
import { instalarFerro } from './ferro.js';
import { criaMusicaProc } from './musica-proc.js';
import { criaPassos } from './passos.js';
import { instalarFolego } from './folego.js';
import { instalarIdleCam } from './idlecam.js';
import { instalarApoio } from './apoio.js';
import { instalarTelefone } from './telefone.js';

const FASES = { casa, colinas, amarelas, sonho, brinquedo, upperflags, bicho, navio, salabranca, avenida: centro /* v1.13: a avenida fica no mapa do centro (ver load) */, centro, floresta, vilarejo, masmorra, matagale, arvore, portoes, ilha, escola, pizzaria, fita, arquivo, ruinas, conexao, juizo, clubex, vilasol: sonho, estrelas: sonho, reino: sonho };
const $ = id => document.getElementById(id);
const RW = 426, RH = 240;   // medida de partida (16:9). v1.7.2: a forma da imagem segue a tela (resize, abaixo)
const params = new URLSearchParams(location.search);
const DEBUG = params.has('debug');
// v2.25: etiqueta de versão no canto da tela (pra saber qual versão está rodando)
const VERSAO = 'v1.19.0';
{ const d = document.createElement('div'); d.id = 'versao'; d.textContent = VERSAO; d.style.cssText = 'position:fixed;right:6px;bottom:2px;z-index:99999;font:11px VT323,monospace;letter-spacing:.08em;color:#ece6cf;opacity:.5;pointer-events:none;text-shadow:0 1px 0 #000'; document.body.appendChild(d); }

const E = { THREE, $, VERSAO };
const state = E.state = {
  noticed: 0, clues: {}, penas: 0, flags: {}, rota: null,
  started: false, paused: false, ended: false, noteOpen: false, choosing: null, trans: null
};
let L = null;

/* ============ render ============ */
const wrap = $('wrap');
const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(1);
wrap.prepend(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 16 / 9, .1, 90);
camera.rotation.order = 'YXZ';
E.scene = scene; E.camera = camera;
const rt = new THREE.WebGLRenderTarget(RW, RH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
rt.depthTexture = new THREE.DepthTexture(RW, RH);   // v1.3.0: a profundidade alimenta a atmosfera (atmosfera.js)

const postU = E.post = {
  tDiffuse: { value: rt.texture }, time: { value: 0 }, glitch: { value: 0 }, pull: { value: 0 },
  suga: { value: new THREE.Vector4(.5, .5, 0, .3) },   // v1.19.0: o espaço entortando em volta de um ponto da tela: centro (x, y), força, raio
  red: { value: 0 }, fade: { value: 0 }, real: { value: 1 }, res: { value: new THREE.Vector2(854, 480) }
};
const postMat = new THREE.ShaderMaterial({
  uniforms: Object.assign(postU, psPostU),
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }`,
  fragmentShader: `
    uniform sampler2D tDiffuse, tAr, tPoca, tBrilho, tFundo, tBoneco, tBonecoP; uniform float time, glitch, pull, red, fade, real, uBrilho; uniform vec2 res; uniform vec3 uFrio; varying vec2 vUv;
    ${PS_POST}
    uniform vec4 suga; uniform vec4 uBoneco;   // o personagem em pixels (pixel.js): ligado, tamanho do pixel
    uniform float uPes, uResto, uGanho, uFeixe; uniform vec3 uFeP, uFeD; uniform vec2 uFeC, uTan, uNF;   // o Pesadelo (pesadelo.js): o escuro e a lanterna
    #define VHS (mix(.85, .28, real))   // intensidade do visual de fita (1.0 = como era até a v2.8); sustos e transições não mudam
    float rnd(vec2 c){ return fract(sin(dot(c, vec2(12.9898,78.233))) * 43758.5453); }
    vec2 curve(vec2 uv){ uv = uv*2.-1.; vec2 o = abs(uv.yx)/vec2(5.5,4.5); uv += uv*o*o; return uv*.5+.5; }
    // o personagem: pixel quadrado, contorno de 1 pixel, e só onde nada do cenário está na frente
    vec4 boneco(vec2 p){
      if(uBoneco.x < .5) return vec4(0.);
      vec4 b = texture2D(tBoneco, p); float f = texture2D(tFundo, p).r + .00002;
      if(b.a > .5) return texture2D(tBonecoP, p).r <= f ? vec4(b.rgb, 1.) : vec4(0.);
      float d = 2.; vec2 o = uBoneco.yz;
      if(texture2D(tBoneco, p + vec2(o.x, 0.)).a > .5) d = min(d, texture2D(tBonecoP, p + vec2(o.x, 0.)).r);
      if(texture2D(tBoneco, p - vec2(o.x, 0.)).a > .5) d = min(d, texture2D(tBonecoP, p - vec2(o.x, 0.)).r);
      if(texture2D(tBoneco, p + vec2(0., o.y)).a > .5) d = min(d, texture2D(tBonecoP, p + vec2(0., o.y)).r);
      if(texture2D(tBoneco, p - vec2(0., o.y)).a > .5) d = min(d, texture2D(tBonecoP, p - vec2(0., o.y)).r);
      return d < 1. && d <= f ? vec4(.012, .008, .016, .78) : vec4(0.);
    }
    // o escuro do Pesadelo: x = quanto do feixe da lanterna chega neste ponto
    float feixe(vec2 p){
      if(uPes < .01) return 0.;
      float d = texture2D(tFundo, p).r, z = uNF.x*uNF.y/(uNF.y - d*(uNF.y - uNF.x)); vec3 q = vec3((p*2. - 1.)*uTan*z, -z) - uFeP; float l = length(q), c = dot(q/l, uFeD);
      return (smoothstep(uFeC.x, uFeC.y, c)*.8 + smoothstep(uFeC.y, 1., c)*.45 + .09*smoothstep(uFeC.x - .22, uFeC.y, c)) / (1. + l*l/110.) * smoothstep(48., 26., l) * uFeixe;
    }
    float LZ;
    vec3 noite(vec3 c){
      if(uPes < .01) return c;
      float m = max(c.r, max(c.g, c.b)); vec3 cinza = vec3(dot(c, vec3(.299,.587,.114)));
      vec3 e = mix(cinza, c, .55)*vec3(.74,.84,1.14)*uResto + min(c, 1.15)*vec3(1.05,.98,.84)*uGanho*LZ;
      return mix(c, mix(e, c*.85, smoothstep(1.04, 1.7, m)), uPes);   // o que tem luz própria (chama, olho) atravessa o escuro
    }
    // a cena com a atmosfera por cima (atmosfera.js); na fita é só a cena
    vec3 cena(vec2 p){
      vec4 b = boneco(p); b.rgb *= mix(1., .3 + .7*min(1., uResto*1.6), uPes);
      vec3 c = noite(texture2D(tDiffuse, p).rgb); if(real < .5) return mix(c, b.rgb, b.a);
      vec4 a = texture2D(tAr, p), w = texture2D(tPoca, p);
      c *= mix(a.a, 1., smoothstep(.5, 1.1, max(c.r, max(c.g, c.b))));   // o que brilha sozinho não ganha sombra
      c = c*(1. - w.a*.45) + (w.rgb*w.a + a.rgb + texture2D(tBrilho, p).rgb*uBrilho)*(1. - uPes*.5);
      return mix(c, b.rgb, b.a);
    }
    vec3 ombro(vec3 c){   // o que passa do branco dobra devagar em vez de cortar, e o excesso clareia a cor
      float m = max(c.r, max(c.g, c.b)); if(m <= .82) return c;
      float n = .82 + .2*(1. - exp((.82 - m)/.2)); return mix(c*n/m, vec3(n), smoothstep(1.5, 9., m)*.35);
    }
    void main(){
      vec2 uv = curve(vUv);
      if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){ gl_FragColor = vec4(0.,0.,0.,1.); return; }
      vec2 c = uv - .5; c *= 1. - pull*.55; float a = pull*pull*4.*length(c);
      c = mat2(cos(a),-sin(a),sin(a),cos(a))*c; uv = c + .5;
      if(abs(suga.z) > .001){   // sucção: em volta do ponto a imagem escorre para dentro e torce
        vec2 k = vec2(res.x/res.y, 1.), sd = (uv - suga.xy)*k; float sr = length(sd), sf = suga.z*exp(-sr*sr/(suga.w*suga.w));
        float sa = sf*1.5, on = 1. + .05*sin(sr*46. - time*13.)*min(1., abs(suga.z)); sd = mat2(cos(sa),-sin(sa),sin(sa),cos(sa))*sd*(1. + sf)*mix(1., on, exp(-sr*3.)); uv = suga.xy + sd/k;
      }
      float row = floor(uv.y*240.);
      uv.x += (rnd(vec2(row, floor(time*24.)))-.5)*(.0018*VHS + glitch*.02);
      float band = smoothstep(.0,.02, abs(fract(uv.y*.7 - time*.11) - .5) - .47);
      uv.x += band*(.006*VHS + glitch*.03);
      float ca = .0022*VHS + glitch*.008;
      vec3 col; LZ = feixe(uv);
      col.r = cena(uv + vec2(ca,0.)).r;
      col.g = cena(uv).g;
      col.b = cena(uv - vec2(ca,0.)).b;
      col += min(texture2D(tDiffuse, uv - vec2(.006,0.)).rgb, 1.)*(.12*VHS)*(1. - uPes*.8);
      col *= 1. - .1*VHS;
      if(real > .5){   // imagem de filme: um pouco mais de contraste, sombras com a cor do lugar
        col = ombro(col); col += uFrio*(1. - smoothstep(0., .12, dot(col, vec3(.299,.587,.114))));
        vec3 curva = clamp(col,0.,1.); col = mix(col, curva*curva*(3.-2.*curva), uPst.z);
        col = mix(vec3(dot(col, vec3(.299,.587,.114))), col, uPst.w)*uTom;
      }
      col *= (1. - .16*VHS) + .16*VHS*sin(gl_FragCoord.y*3.14159*.5);
      float n = rnd(uv*res + time*61.);
      col += (n-.5)*(.07*VHS*uPst.y + glitch*.25 + pull*.3);
      col += band*(.06*VHS);
      col = mix(col, vec3(.75,.04,.05)*(.6+.4*n), red);
      col = mix(col, mix(vec3(.97,.95,.93), vec3(.004,.002,.006), uPes) + (n-.5)*.08*(1. - uPes*.9), fade);
      vec2 v = vUv*(1.-vUv.yx); col *= pow(v.x*v.y*18., .28*VHS + uPes*.16);
      col = mix(col, vec3(.95), smoothstep(.82, 1., pull));
      gl_FragColor = vec4(col, 1.);
      #include <colorspace_fragment>
      if(uPst.x > 0.){ vec3 o = gl_FragColor.rgb; float b = psB4(gl_FragCoord.xy/max(1., floor(res.y/420.))); gl_FragColor.rgb = mix(o, floor(o*30. + b*.96)/30. + .004, uPst.x*(1. - smoothstep(.0, .5, max(glitch, pull)))); }   // v1.19.0: poucas cores, pontilhadas (ps1.js)
      if(real > .5) gl_FragColor.rgb += (rnd(uv*res + 7.) + rnd(uv*res + 19.) - 1.)/255.;   // pontilhado: céu e parede escura sem faixas
    }`
});
const postScene = new THREE.Scene();
const postCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
const postMesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), postMat); postScene.add(postMesh);
const atmosfera = criaAtmosfera(E, { renderer, rt, camera, postMesh, postU });
criaPixel(E, { renderer, scene, camera, rt, postMesh, postU }); criaEscuro(E, { camera, postMesh, postU });
// v1.7.2: a imagem ocupa a tela inteira, na forma que ela tiver: 4:3 (iPad), 16:10 (tablet), 16:9 (PC), 19,5:9 (iPhone), 20:9 (Samsung), dobrável...
// Tela mais larga que 16:9 mostra mais dos lados; mais quadrada mostra os mesmos lados e mais em cima e embaixo (camera.zoom: ninguém precisa mexer no camera.fov).
const FORMA = [1, 2.8], ANTIGA = [4 / 3, 4 / 3], LARGA = 2.2;   // fora disso sobra faixa preta; acima de LARGA a câmera aproxima um pouco, para a borda não esticar
function resize() {
  const F = E.OPT && E.OPT.classico ? ANTIGA : FORMA;   // v1.14.0 · modo clássico: o quadro 4:3 das primeiras versões, com as bordas pretas
  const a = Math.max(F[0], Math.min(F[1], innerWidth / Math.max(1, innerHeight))), w = Math.round(Math.min(innerWidth, innerHeight * a)), h = Math.round(Math.min(innerHeight, innerWidth / a));
  if (!w || !h) return;
  renderer.setSize(w, h);
  wrap.style.width = w + 'px'; wrap.style.height = h + 'px'; wrap.style.setProperty('--u', Math.min(w, h * 16 / 9) / 100 + 'px');   // --u: 1% da largura de um quadro 16:9 (desenhos que não podem crescer com a tela)
  postU.res.value.set(w, h);
  camera.aspect = w / h; camera.zoom = camera.aspect < 16 / 9 ? camera.aspect / (16 / 9) : Math.max(1, camera.aspect / LARGA); camera.updateProjectionMatrix();
  if (E.grafico) E.grafico.aplica();
}
addEventListener('resize', resize); resize();
// o iPhone avisa que girou antes de saber o tamanho novo: mede de novo logo depois
for (const ev of ['orientationchange', 'fullscreenchange', 'webkitfullscreenchange', 'pageshow']) addEventListener(ev, () => { setTimeout(resize, 120); setTimeout(resize, 500); });

/* ============ materiais e texturas ============ */
const snapU = E.snapU = { value: new THREE.Vector2(RW / 2, RH / 2) };
// v2.20: texturas de superfície opaca ganham mipmap (de longe suaviza em vez de "chiar") e anisotropia (chão em ângulo raso fica nítido).
// De perto continua com o pixel quadrado de sempre (magFilter Nearest). Sprites/figurinhas (transparentes) ficam como estavam, pra não criar franja nas bordas.
function suaviza(t) {
  if (!t || !t.isTexture || t.userData.mip || t.isCompressedTexture) return;
  t.userData.mip = 1;
  t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.NearestFilter;
  t.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
  t.needsUpdate = true;
}
function psx(mat) {
  if (E.mip && mat.map && !mat.transparent && !mat.alphaTest) suaviza(mat.map);
  const real = mat.isMeshLambertMaterial, plano = !!(mat.transparent || mat.alphaTest);   // figurinha e placa com recorte: a textura não entorta
  mat.customProgramCacheKey = () => (real ? 'psx-real' : 'psx') + (plano ? '-r' : '');
  mat.onBeforeCompile = sh => {
    if (real) detalhe(sh);
    sotaque(sh, real, plano);
    sh.uniforms.uSnap = snapU;
    sh.vertexShader = 'uniform vec2 uSnap;\n' + sh.vertexShader.replace('#include <project_vertex>',
      `#include <project_vertex>
       vec4 sp = gl_Position; sp.xy = floor(sp.xy / sp.w * uSnap + .5) / uSnap * sp.w; gl_Position = sp;`);
  };
  return mat;
}
E.lam = o => psx(new THREE.MeshLambertMaterial(o));
E.basic = o => psx(new THREE.MeshBasicMaterial(o));
let seed = 7;
E.seed = s => { seed = s; };
E.rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function texFrom(c, rep) {
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false;
  t.colorSpace = THREE.SRGBColorSpace;
  if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rep[0], rep[1]); }
  t.userData.canvas = c; t.userData.ctx = c.getContext('2d');
  return t;
}
E.texFrom = texFrom;
E.canvasTex = (w, h, draw, rep) => {
  // textura com letra: desenha em resolução maior (mesmo desenho, letras nítidas); o resto continua pixelado
  const k = /fillText/.test(draw.toString()) ? Math.max(1, Math.min(4, Math.floor(1024 / Math.max(w, h)))) : 1;
  const c = document.createElement('canvas'); c.width = w * k; c.height = h * k;
  const g = c.getContext('2d'); g.imageSmoothingEnabled = false; if (k > 1) g.scale(k, k); draw(g, w, h);
  return texFrom(c, rep);
};
E.speckle = (g, w, h, n, colors) => {
  for (let i = 0; i < n; i++) { g.fillStyle = colors[(E.rnd() * colors.length) | 0]; g.fillRect((E.rnd() * w) | 0, (E.rnd() * h) | 0, 1, 1); }
};

/* Passarex: o desenho da série virando figurinha */
const PXC = {};
E.passarexCanvas = (s = .16, o = {}) => {
  const key = s + '|' + !!o.sil + '|' + !!o.outline + '|' + !!window.PX_ANTIGO;
  if (PXC[key]) return PXC[key];
  const guarda = !!window.PX_OK;   // a imagem do Passarex ainda carregando: não guarda o quadro vazio
  const pw = Math.ceil(420 * s) + 40, ph = Math.ceil(780 * s) + 40, ox = pw / 2, oy = ph - 22;
  const base = document.createElement('canvas'); base.width = pw; base.height = ph;
  const b = base.getContext('2d'); b.save(); b.translate(ox, oy); b.scale(s, s);
  window.drawPassarex(b, 1.6, { sil: !!o.sil }); b.restore();
  let out = base;
  if (o.outline) {
    out = document.createElement('canvas'); out.width = pw; out.height = ph;
    const c = out.getContext('2d'), r = Math.max(2, 13 * s);
    for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2; c.drawImage(base, Math.cos(a) * r, Math.sin(a) * r); }
    c.globalCompositeOperation = 'source-in'; c.fillStyle = '#fffaf2'; c.fillRect(0, 0, pw, ph);
    c.globalCompositeOperation = 'source-over'; c.drawImage(base, 0, 0);
  }
  const r = { canvas: out, pw, ph, ox, oy, s }; if (guarda) PXC[key] = r; return r;
};
// figurinha em pé no mundo 3D, sempre virada para o jogador
E.sticker = (height, o = {}) => {
  const pc = E.passarexCanvas(o.s || .16, o);
  const w = height * pc.pw / pc.ph;
  const grp = new THREE.Group();
  const lift = height / 2 - height * (pc.ph - pc.oy) / pc.ph;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, height),
    E.basic({ map: texFrom(pc.canvas), transparent: true, alphaTest: .5, fog: o.fog ?? true }));
  m.position.y = lift; grp.add(m);
  if (o.eyes) {
    const c = document.createElement('canvas'); c.width = pc.pw; c.height = pc.ph;
    const g = c.getContext('2d'); g.fillStyle = '#f4e2a8';
    const PE = window.PX_ANTIGO && o.sil ? { lx: -22, rx: 22, y: -596 } : window.PX_EYE; for (const sx of [PE.lx, PE.rx]) { g.beginPath(); g.arc(pc.ox + sx * pc.s, pc.oy + PE.y * pc.s, 7 * pc.s + 1.2, 0, 7); g.fill(); }
    const e = new THREE.Mesh(new THREE.PlaneGeometry(w, height), E.basic({ map: texFrom(c), transparent: true, alphaTest: .3, fog: false }));
    e.position.set(0, lift, .01); grp.add(e);
  }
  grp.userData.alt = height; grp.userData.sil = !!o.sil; (L.passaros || (L.passaros = [])).push(grp);   // quem o fôlego (folego.js) procura na tela
  L.billboards.push(grp);
  return grp;
};

/* elenco do Arquivo Passarex (Douradex, Colombo, Tonho): desenho em Canvas, redesenhado de vez em quando para respirar */
E.figura = (fn, height, o = {}) => {
  const s = o.s || .13, pw = Math.ceil(470 * s) + 16, ph = Math.ceil(800 * s) + 16, ox = Math.ceil(165 * s) + 8, oy = ph - 10;
  const c = document.createElement('canvas'); c.width = pw; c.height = ph;
  const tex = texFrom(c), g = c.getContext('2d');
  const draw = t => {
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, pw, ph);
    if (o.flip) { g.translate(pw, 0); g.scale(-1, 1); }
    g.translate(ox, oy); g.scale(s, s); window[fn](g, t, o.draw || {});
    tex.needsUpdate = true;
  };
  draw(0);
  const w = height * pw / ph, grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, height), E.basic({ map: tex, transparent: true, alphaTest: .5, fog: o.fog ?? true }));
  m.position.set((o.flip ? -1 : 1) * (pw / 2 - ox) / pw * w, height / 2 - height * (ph - oy) / ph, 0); grp.add(m);
  let nextT = 0;
  grp.userData.anim = t => { if (t >= nextT) { nextT = t + .14; draw(t); } };
  L.billboards.push(grp);
  return grp;
};

/* elenco do Clubex (SVG do Davy) virando imagem: figurinhas no 3D, quadros na parede e o minijogo */
const CLUB_BOX = {
  acerolito: [-59, -215, 115, 225], bicho: [-133, -408, 224, 422], douradex: [-175, -438, 350, 452], homemDistinto: [-105, -470, 209, 484],
  macaco: [-62, -258, 159, 269], mago: [-80, -478, 270, 493], orelha: [-131, -186, 262, 203], passarex: [-183, -300, 365, 313],
  passaroEsferas: [-161, -210, 323, 223], ratabrumga: [-111, -100, 215, 113], rosengo: [-70, -401, 166, 414], larenjo: [-156, -475, 312, 488], rosengoSem: [-70, -401, 166, 414], serjao: [-100, -406, 300, 420], ted: [-89, -344, 178, 344], marivalda: [-158, -348, 316, 348],
  uperFleguis: [-132, -400, 264, 413],
};
// quem já vem pronto em pixel art: [arquivo, largura, altura] (o tamanho de verdade do PNG).
// O TED e a Marivalda são os próprios cachorros das fotos; o El Rosengo é o sprite dele, com e sem o boné, os dois na mesma moldura (a sola não pula na troca)
const CLUB_PNG = { ted: ['ted', 178, 344], marivalda: ['marivalda', 316, 348], rosengo: ['rosengo', 70, 194], rosengoSem: ['rosengo-sem-bone', 70, 194], larenjo: ['larenjo', 152, 222] };
const CLUB_IMG = {};
E.clubImg = name => {
  if (CLUB_IMG[name]) return CLUB_IMG[name];
  if (CLUB_PNG[name]) {
    const [arq, W, H] = CLUB_PNG[name], img = new Image(), r = { img, W, H, aspect: W / H, ready: null };
    r.ready = new Promise(res => { img.onload = () => res(r); img.onerror = () => res(r); }); img.src = `img/${arq}.png`;
    return (CLUB_IMG[name] = r);
  }
  if (name === 'passarex' && window.drawPassarex) {   // o Passarex é um só (design 2.7): o mesmo desenho do jogo também na skin e nos Portões
    const big = document.createElement('canvas'); big.width = 520; big.height = 860;
    const bg = big.getContext('2d'); bg.translate(260, 830); bg.scale(1.05, 1.05); window.drawPassarex(bg, 1.6, {});
    const d = bg.getImageData(0, 0, 520, 860).data; let x0 = 520, x1 = 0, y0 = 860, y1 = 0;
    for (let yy = 0; yy < 860; yy++) for (let xx = 0; xx < 520; xx++) if (d[(yy * 520 + xx) * 4 + 3] > 20) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (yy < y0) y0 = yy; if (yy > y1) y1 = yy; }
    if (x1 < x0) { x0 = 0; y0 = 0; x1 = 519; y1 = 859; }
    const c = document.createElement('canvas'); c.width = x1 - x0 + 9; c.height = y1 - y0 + 9; c.getContext('2d').drawImage(big, x0 - 4, y0 - 4, c.width, c.height, 0, 0, c.width, c.height);
    c.complete = true;
    const r = { img: c, W: c.width, H: c.height, aspect: c.width / c.height, ready: null }; r.ready = Promise.resolve(r);
    return window.PX_OK ? (CLUB_IMG[name] = r) : r;
  }
  const [x, y, w, h] = CLUB_BOX[name], H = 300, W = Math.round(H * (w + 12) / (h + 12));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - 6} ${y - 6} ${w + 12} ${h + 12}" width="${W}" height="${H}">${window.CLUBEX.DEFS}${window.CLUBEX[name]()}</svg>`;
  const img = new Image(), r = { img, W, H, aspect: W / H, ready: null };
  r.ready = new Promise(res => { img.onload = () => res(r); img.onerror = () => res(r); });
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  return (CLUB_IMG[name] = r);
};
// figurinha do elenco em pé no mundo (sola no chão), sempre virada para o jogador
E.club = (name, height, o = {}) => {
  const ci = E.clubImg(name);
  const c = document.createElement('canvas'); c.width = ci.W; c.height = ci.H;
  const tex = texFrom(c);
  ci.ready.then(() => { c.getContext('2d').drawImage(ci.img, 0, 0); if (o.dark) { const g = c.getContext('2d'); g.globalCompositeOperation = 'source-atop'; g.fillStyle = o.dark; g.fillRect(0, 0, c.width, c.height); } tex.needsUpdate = true; });
  const grp = new THREE.Group();
  const m = new THREE.Mesh(new THREE.PlaneGeometry(height * ci.aspect, height), E.basic({ map: tex, transparent: true, alphaTest: .5, fog: o.fog ?? true, side: THREE.DoubleSide }));
  m.position.y = height / 2 - height * 6 / (CLUB_BOX[name][3] + 12) * .5; grp.add(m);
  if (o.billboard !== false) L.billboards.push(grp);
  return grp;
};
// quadro na parede com um personagem do elenco
E.quadro = (name, w, h, bg = '#e9dcc0', caption = '') => {
  const c = document.createElement('canvas'); c.width = 96; c.height = Math.round(96 * h / w);
  const tex = texFrom(c), g = c.getContext('2d');
  const paint = img => {
    g.fillStyle = '#5a3a22'; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = bg; g.fillRect(6, 6, c.width - 12, c.height - 12);
    if (img) { const ih = (c.height - 12) * (caption ? .78 : .9), iw = ih * img.aspect; g.drawImage(img.img, (c.width - iw) / 2, 8 + (c.height - 12) * .02, iw, ih); }
    if (caption) { g.fillStyle = '#241726'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText(caption, c.width / 2, c.height - 10); }
    tex.needsUpdate = true;
  };
  paint(null); E.clubImg(name).ready.then(paint);
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), E.basic({ map: tex }));
};
// segredos do Clubex espalhados pelo jogo
const OVOS_TOTAL = 12;
E.OVOS_TOTAL = OVOS_TOTAL;
E.ovosAchados = () => Object.keys(state.flags.ovos || {}).length;
E.ovo = (id, obj, label, fn, lugar = L.id) => { if (E.META) { E.META.ovoLvl = E.META.ovoLvl || {}; if (E.META.ovoLvl[id] !== lugar) { E.META.ovoLvl[id] = lugar; E.salvarMeta(); } } return E.interact(obj, {
  label: () => '[E] ' + (typeof label === 'function' ? label() : label),
  act: () => {
    fn && fn();
    state.flags.ovos = state.flags.ovos || {};
    if (!state.flags.ovos[id]) {
      if (E.META) { E.META.ovos = E.META.ovos || {}; E.META.ovos[id] = 1; E.salvarMeta(); }
      state.flags.ovos[id] = true; E.sfx.chime(); if (E.ovosAchados() >= OVOS_TOTAL) E.conquista && E.conquista('segredos');
      setTimeout(() => E.toast(`Segredo do Clubex<small>${E.ovosAchados()}/${OVOS_TOTAL} achados</small>`), 600);
      E.save();
    }
  }
}); };

/* ============ construção dentro da fase atual ============ */
// figurinhas viradas para a câmera. userData.ref: a figurinha mora num grupo girado (referencial.js) e olha pela conta dele
E.viraPlacas = () => { const c = camera.position; for (const b of L.billboards) { const r = b.userData.ref; if (r) { const [x, z] = r(c); b.rotation.y = Math.atan2(x - b.position.x, z - b.position.z); } else b.rotation.y = Math.atan2(c.x - b.position.x, c.z - b.position.z); } };
E.add = obj => { L.group.add(obj); return obj; };
E.box = (w, h, d, mat, x, y, z, o = {}) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z); (o.parent || L.group).add(m);
  if (o.occ !== false) L.occluders.push(m);
  if (o.solid) E.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  return m;
};
E.solid = (x0, x1, z0, z1) => L.colliders.push({ x0, x1, z0, z1 });
E.circle = (x, z, r) => { const c = { x, z, r }; L.circles.push(c); return c; };
E.interact = (obj, it) => { obj.userData.it = it; L.interactables.push(obj); return obj; };
E.unInteract = obj => { const i = L.interactables.indexOf(obj); if (i >= 0) L.interactables.splice(i, 1); };
E.hitbox = (w, h, d, x, y, z, parent) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ visible: false }));
  m.position.set(x, y, z); (parent || L.group).add(m); return m;
};
E.trigger = (test, fn, once = true) => L.triggers.push({ test, fn, once, done: false });
E.later = (sec, fn) => L.events.push({ at: L.t + sec, fn });

/* ============ áudio (tudo sintetizado) ============ */
let AC = null, master, noiseBuf, quadroN = 0;
const espaco = criaEspaco(E, { leve: matchMedia('(pointer: coarse)').matches });
E.ac = () => AC;
function initAudio() {
  if (AC) return;
  AC = new (window.AudioContext || window.webkitAudioContext)();
  master = AC.createGain(); master.gain.value = OPT.vol; master.connect(AC.destination);
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  E.master = master;
}
const dest = d => d || (L && L.bus) || master;
E.gain = (v, d) => { const g = AC.createGain(); g.gain.value = v; g.connect(dest(d)); return g; };
E.loopNoise = (type, freq, q, vol, d) => {
  const s = AC.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq; if (q) f.Q.value = q;
  const g = AC.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(dest(d)); s.start(); return g;
};
E.noiseHit = (dur, vol, freq, d, type = 'lowpass') => {
  if (!AC) return;
  const t = AC.currentTime, s = AC.createBufferSource(); s.buffer = noiseBuf;
  const f = AC.createBiquadFilter(); f.type = type; f.frequency.value = freq;
  const g = AC.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  s.connect(f).connect(g).connect(dest(d)); s.start(t, Math.random()); s.stop(t + dur + .05);
};
E.tone = (freq, dur, vol, type = 'sine', d, delay = 0, detune = 0, freqEnd) => {
  if (!AC) return;
  const t = AC.currentTime + delay, o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t); o.detune.value = detune;
  if (freqEnd) o.frequency.exponentialRampToValueAtTime(freqEnd, t + dur);
  const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  o.connect(g).connect(dest(d)); o.start(t); o.stop(t + dur + .05);
};
// "fiu fiu" (com posição esquerda/direita opcional)
/* sons gravados pelo Davy (audio/sfx): fiu fiu, susto, música e trilha */
const SFX = {};
async function loadSfx(names) {
  await Promise.all(names.map(async n => {
    if (SFX[n]) return;
    try { const ab = await (await fetch(n.includes('/') ? `audio/${n}.mp3` : `audio/sfx/${n}.mp3`)).arrayBuffer(); SFX[n] = await AC.decodeAudioData(ab); } catch (e) {}
  }));
}
// v1.3.0: quem pergunta E.pan(posição) logo antes de tocar ganha som com direção de verdade (frente, costas, lados) e mais abafado de longe.
function naDirecao(o, out) {
  if (o.pan === undefined || o.pan !== PAN.v || PAN.q !== quadroN) return null;
  const p = AC.createPanner(); p.panningModel = 'HRTF'; p.rolloffFactor = 0; p.positionX.value = PAN.x; p.positionY.value = PAN.y; p.positionZ.value = PAN.z;
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.max(1500, 17000 * Math.exp(-PAN.d / 16)); f.connect(p).connect(out); return f;
}
function playBuf(buf, vol, o = {}) {
  let out = dest(o.dest); const dir = naDirecao(o, out);
  if (dir) out = dir;
  else if (o.pan !== undefined) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); p.connect(out); out = p; }
  const s = AC.createBufferSource(); s.buffer = buf; s.playbackRate.value = o.rate || 1;
  const g = AC.createGain(); g.gain.value = vol; s.connect(g).connect(out); s.start(AC.currentTime + (o.delay || 0));
  return s;
}
// áudio gravado avulso (ex.: "PÁSSARO!", "O Clubex me chamou"), carregado na hora
// (fica anotado em SOLTOS: se a fase trocar no meio, o som para junto)
const SOLTOS = new Set();
E.somGravado = async (n, vol = 1, o = {}) => {
  if (!AC) return; const fase = L; await loadSfx([n]); if (!SFX[n] || fase !== L) return;
  const s = playBuf(SFX[n], vol, o); SOLTOS.add(s); s.onended = () => SOLTOS.delete(s); return s;
};
// música de fundo em loop, com troca suave e abaixando quando alguém fala
// CALA: motivos pra trilha ficar muda enquanto outra música toca (TV, show, cena...). Vazio = trilha normal.
const MUS = { name: null, src: null, g: null, base: 0, proc: null, cala: new Set() };
E.falando = () => !!AC && AC.currentTime < (VOZ.until || 0);
E.musicaCala = (motivo, liga = true) => { if (liga) MUS.cala.add(motivo); else MUS.cala.delete(motivo); };
let PROC = null;
function setMusic(name, vol = .2) {
  if (!AC) return;
  if (MUS.name === name && MUS.src) { MUS.base = vol; return; }
  if (MUS.src) { const { src, g } = MUS; g.gain.setTargetAtTime(0, AC.currentTime, name === 'proc:lenda' ? .08 : L && ['clubex', 'portoes'].includes(L.id) ? .12 : .4); setTimeout(() => { try { src.stop(); } catch (e) {} try { g.disconnect(); } catch (e) {} }, 2600); }
  MUS.name = name; MUS.src = null; MUS.proc = null; MUS.base = vol;
  // v2.21: trilhas geradas na hora (musica-proc.js): nome "proc:arvore", "proc:matagale", "proc:centro"
  if (name && name.startsWith('proc:')) {
    const g = AC.createGain(); g.gain.value = 0; g.connect(master);
    PROC = PROC || criaMusicaProc(AC); const h = PROC.toca(name.slice(5), g);
    g.gain.setTargetAtTime(vol * OPT.music, AC.currentTime, 1.4);
    MUS.src = { stop: () => h.para() }; MUS.g = g; MUS.proc = h; return;
  }
  if (!name || !SFX[name]) return;
  const g = AC.createGain(); g.gain.value = 0; g.connect(master);
  const s = AC.createBufferSource(); s.buffer = SFX[name]; s.loop = true; s.connect(g); s.start();
  g.gain.setTargetAtTime(vol * OPT.music, AC.currentTime, .6);
  MUS.src = s; MUS.g = g;
}
function duckMusic() {   // abaixa a música enquanto uma voz fala
  if (!MUS.g || !AC) return;
  const talking = AC.currentTime < (VOZ.until || 0) || state.dlg;   // também abaixa durante as conversas
  MUS.g.gain.setTargetAtTime(MUS.cala.size ? 0 : MUS.base * OPT.music * (talking ? .4 : 1), AC.currentTime, .25);
}
E.setMusic = setMusic; E.MUS = MUS; E.loadSfx = loadSfx; E.sfxBuf = n => SFX[n];
// a trilha toca em loop o jogo inteiro; a floresta e os lugares do sonho têm a música dark fantasy deles
const MUSICA_FASE = { colinas: () => (L && L.lenda ? ['proc:lenda', .7] : ['trilha', .22]), masmorra: ['proc:masmorra', .6], amarelas: null /* Backrooms: só o zumbido */, portoes: null /* v1.19.0: aqui só toca o hino do Clubex (portoes.js). Sem isto a trilha padrão entrava por cima dele */, navio: () => (L && L.noTiro ? ['proc:naval', .62] : L && L.noLeme ? ['proc:navio', .6] : ['trilha', .22]), clubex: ['musica', .1], arvore: ['proc:arvore', .6], matagale: ['proc:matagale', .6], vilarejo: ['proc:vilarejo', .55], fita: null, arquivo: ['proc:registro', .55], conexao: null, juizo: null, ruinas: () => (L && L.musicaR ? ['proc:saudade', .6] : [null, 0]) /* a batalha tem tema próprio */, escola: null, pizzaria: ['proc:pizzaria', .5], centro: () => (L && L.naAvenida ? ['trilha', .22] : L && L.musicaFim ? [L.musicaFim === 'A' ? 'proc:aurora' : 'proc:ruina', .6] : L && L.musicaApoc ? ['trilha', .22] : ['proc:centro', .6]), floresta: ['fantasia', .3], sonho: ['fantasia', .3], vilasol: ['fantasia', .3], estrelas: ['fantasia', .3], reino: ['fantasia', .3] };
// v1.2.0: tema de batalha (audio/batalha/<nome>.mp3), em loop no lugar da música da fase; E.temaFim() devolve a da fase.
// Baixa só quando a batalha começa. Com a rádio ligada a música de fundo continua calada.
let TEMA = null;
// v1.7.0: no Pesadelo as trilhas de passeio dão lugar ao silêncio com alguma coisa dentro (musica-proc.js). Perseguição, leme e finais continuam com a trilha deles
const noPesadelo = m => E.pesadelo && E.pesadelo() && m[0] && ['trilha', 'fantasia', 'musica', 'proc:centro', 'proc:matagale', 'proc:pizzaria', 'proc:vilarejo'].includes(m[0]) ? ['proc:pesadelo', .62] : m;
E.tema = (nome, vol = .35) => {
  if (!AC) return Promise.resolve();
  const k = 'batalha/' + nome; TEMA = k;
  return loadSfx([k]).then(() => { if (TEMA === k && !RADIO_ON && !state.ended) setMusic(k, vol); });
};
E.temaFim = (restaura = true) => { if (!TEMA) return; TEMA = null; if (restaura) levelMusic(); };
// v1.15.0: na história dos Acerolitos (lenda.js) só toca a música dela. A rádio e o tema de batalha esperam a cena acabar
let SO_CENA = null;
E.soMusicaDaCena = on => {
  if (on) {
    if (!SO_CENA) { const a = E.radioAudio, toca = !!(a && a.getAttribute('src') && !a.paused); if (toca) a.pause(); SO_CENA = { toca, suno: RADIO_ON && !toca && $('radioEmbed').innerHTML ? radioI : -1 }; if (SO_CENA.suno >= 0) $('radioEmbed').innerHTML = ''; }
    levelMusic(); return;
  }
  const antes = SO_CENA; SO_CENA = null; if (!antes) return;
  if (RADIO_ON) { setMusic(null); if (antes.toca) { const p = E.radioAudio.play(); p && p.catch && p.catch(() => {}); } else if (antes.suno >= 0) tocarRadio(antes.suno); }
  else if (TEMA) E.tema(TEMA.slice(8));
  else levelMusic();
};
function levelMusic() {
  if ((RADIO_ON || TEMA) && !SO_CENA) return;
  const faseM = () => { const m = L && MUSICA_FASE[L.id]; return (typeof m === 'function' ? m() : m) || (m === null ? [null, 0] : ['trilha', .22]); };
  const [nome, vol] = noPesadelo(faseM());
  if (!AC) return;
  if (!nome) { setMusic(null); return; }   // fase sem música (o silêncio faz parte)
  if (nome.startsWith('proc:')) { setMusic(nome, vol); return; }   // gerada na hora: não tem arquivo pra carregar
  loadSfx([nome]).then(() => { const [agora] = noPesadelo(faseM()); if (agora === nome && !state.ended && !RADIO_ON) setMusic(nome, vol); });
}
E.radioLigada = () => RADIO_ON; E.radioPara = () => { if (RADIO_ON) pararRadio(); };
E.atualizaMusica = levelMusic;   // a fase mudou de momento (ex.: o leme do navio): reavalia a trilha

// legenda de som (só no inglês): quem não entende português acompanha o que está acontecendo. No máximo uma a cada 6 s,
// e nunca por cima de uma fala.
let capSomT = 0;
function capSom(txt) {
  if (!window.I18N || I18N.lang !== 'en' || !OPT.subs || !state.started) return;
  const agora = performance.now(); if (agora < capSomT || subT > .2) return;
  capSomT = agora + 6000; E.say(txt, 1.8, 'som');
}
E.capSom = capSom;
E.whistle = (vol, o = {}) => {
  if (!AC) return;
  if (vol >= .04) capSom('[♪ whistling: “fiu fiu” ♪]');
  if (SFX.fiufiu) { playBuf(SFX.fiufiu, Math.min(1.2, vol * 9), { ...o, rate: o.pitch ? Math.min(1.3, Math.max(.8, o.pitch)) : 1 }); return; }
  let out = dest(o.dest); const dir = naDirecao(o, out);
  if (dir) out = dir;
  else if (o.pan !== undefined) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); p.connect(out); out = p; }
  const t0 = AC.currentTime + (o.delay || 0), k = o.pitch || 1;
  [[1500, 2700, 2300], [2600, 2000, 1500]].forEach(([a, b, c], i) => {
    const t = t0 + i * .36, osc = AC.createOscillator(); osc.type = 'sine';
    osc.frequency.setValueAtTime(a * k, t); osc.frequency.linearRampToValueAtTime(b * k, t + .12); osc.frequency.linearRampToValueAtTime(c * k, t + .26);
    const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03);
    g.gain.setValueAtTime(vol, t + .2); g.gain.exponentialRampToValueAtTime(.0001, t + .3);
    osc.connect(g).connect(out); osc.start(t); osc.stop(t + .35);
  });
};
const tmpA = new THREE.Vector3(), tmpB = new THREE.Vector3(), fwd = new THREE.Vector3();
E.fwd = fwd;
const PAN = { v: null, q: -1, x: 0, y: 0, z: 0, d: 0 };
E.pan = p => {
  tmpA.copy(p).sub(camera.position); PAN.d = tmpA.length(); PAN.y = Math.max(-1, Math.min(1, tmpA.y / (PAN.d || 1)));
  tmpA.setY(0).normalize(); const c = Math.cos(player.yaw), s = Math.sin(player.yaw);
  PAN.x = tmpA.x * c - tmpA.z * s; PAN.z = tmpA.x * s + tmpA.z * c; PAN.q = quadroN; return (PAN.v = PAN.x);
};
E.near = (p, ref = 1.5, max = 1) => Math.min(max, ref / (1 + camera.position.distanceTo(p)));
const passo = criaPassos(E, { ac: () => AC, dest: () => dest() });
E.sfx = {
  click: () => E.noiseHit(.04, .35, 3500, null, 'highpass'),
  pick: () => { E.noiseHit(.05, .25, 1800); E.tone(220, .08, .05, 'square'); },
  knob: () => { E.noiseHit(.05, .4, 2000, null, 'highpass'); E.noiseHit(.12, .3, 500); },
  drawer: () => { E.noiseHit(.25, .15, 900); E.noiseHit(.06, .25, 300); },
  creak: () => { E.tone(180, .7, .05, 'sawtooth', null, 0, 0, 120); E.noiseHit(.5, .06, 700, null, 'bandpass'); },
  boing: () => E.tone(260, .25, .08, 'triangle', null, 0, 0, 520),
  chime: () => { E.tone(1320, .9, .06, 'triangle'); E.tone(1980, .7, .03, 'sine', null, .08); },
  // v1.11.0: um som por piso (passos.js). Rua molhada ganha o respingo por cima
  step: () => {
    const f = passo(), k = player.run ? 1.35 : 1;
    if (f && f !== 'tapete' && f !== 'madeira' && OPT.grafico !== 'fita' && atmosfera.clima.molhado > .4 && !(L.zonaCalma && L.zonaCalma(player.pos.x, player.pos.z))) E.noiseHit(.14 + Math.random() * .06, .024 * k, 2300 + Math.random() * 700, null, 'highpass');
  }
};

/* ============ HUD ============ */
let subT = 0, toastT = 0;
E.say = (text, dur = 3.5, cls = 'eu') => {
  if (cls === 'npc') falaSolta(text);
  const tag = { tv: '<b>PASSAREX:</b> ', dica: '<b>DICA:</b> ', nar: '<b>ARQUIVO:</b> ' }[cls] || '';
  $('sub').innerHTML = `<span class="${cls}">${tag}${text}</span>`;
  subT = dur;
};
E.toast = text => { $('toast').innerHTML = text; $('toast').classList.add('on'); toastT = 4; };
E.osd = (tl, bl) => { $('tl').innerHTML = tl; $('bl').innerHTML = bl; };
E.note = html => {
  state.noteOpen = true; $('noteBody').innerHTML = html; $('note').classList.remove('hidden');
  E.noiseHit(.2, .2, 3000, null, 'highpass');
};
function closeNote() { if (state.painting) return; state.noteOpen = false; $('note').classList.add('hidden'); }
E.choice = (q, opts, def = opts.length - 1, timeout = 8) => new Promise(res => {
  state.choosing = { res, def, t: timeout, T: timeout };
  $('choice').innerHTML = `<div class="q">${q}</div>` + opts.map((o, i) => `<div class="opt">[${i + 1}] ${o}</div>`).join('') + '<div class="bar"><i></i></div>';
  $('choice').classList.remove('hidden');
  // no celular: botões grandes por cima dos controles de toque
  const tc = $('tchoice');
  tc.innerHTML = `<div class="q">${q}</div>` + opts.map((o, i) => `<button data-i="${i}">${o}</button>`).join('') + '<div class="bar"><i></i></div>';
  tc.classList.remove('hidden');
});
function pick(i) {
  const c = state.choosing; if (!c) return;
  state.choosing = null; $('choice').classList.add('hidden'); $('tchoice').classList.add('hidden'); c.res(i);
}
$('tchoice').addEventListener('touchstart', e => {
  const b = e.target.closest('button'); if (!b) return;
  e.preventDefault(); e.stopPropagation(); pick(+b.dataset.i);
}, { passive: false });
$('tchoice').addEventListener('click', e => { const b = e.target.closest('button'); if (b) pick(+b.dataset.i); });
E.end = (html, o = {}) => {
  if (state.ended) return;
  state.ended = true;
  document.exitPointerLock && document.exitPointerLock();
  if (AC && L.bus) L.bus.gain.setTargetAtTime(0, AC.currentTime + .4, .3);
  if (o.semMusica) setMusic(null); else setTimeout(() => { if (state.ended && !RADIO_ON) setMusic('musica', .45); }, 1500);
  setTimeout(() => {
    const e = $('end'); e.innerHTML = html; e.classList.remove('hidden'); e.scrollTop = 0;
    const deNovo = () => voltarMenu();
    // na tela grande do final, só o botão reinicia (clicar em link, no tira-dúvidas ou rolar não pode reiniciar o jogo)
    e.onclick = ev => { if (ev.target.closest('[data-fim]')) return deNovo(); if (e.querySelector('.fimBox') || ev.target.closest('a, details, summary, button')) return; deNovo(); };
  }, 900);
};

/* ============ vozes (geradas no VoiceStudio: audio/voz/*.mp3) ============ */
// CANAL ÚNICO DE VOZ (v1.0): só uma fala por vez. Uma fala nova corta a anterior na hora.
// Prioridade: conversa (3) > personagem em cena (2) > narração e comentários soltos do Passarex (1).
// Uma fala de prioridade menor nunca interrompe uma maior: a narração espera a vez, o comentário solto é descartado.
const VOZ = { dur: {}, buf: {}, src: null, prio: 0, until: 0 };
const VOZ_PRIO = { npc: 2 }, PRIO_DLG = 3;
const vozAtiva = () => !!(AC && VOZ.src && AC.currentTime < VOZ.until);
function cortaVoz() {
  const s = VOZ.src; VOZ.src = null; VOZ.until = 0; VOZ.prio = 0;
  if (s) { try { s.stop(); } catch (e) {} }
}
E.cortaVoz = cortaVoz; E.vozAtiva = vozAtiva; E.VOZ = VOZ;
function tocaVoz(buf, saida, prio) {
  cortaVoz();
  const s = AC.createBufferSource(); s.buffer = buf; s.connect(saida); s.start();
  VOZ.src = s; VOZ.prio = prio; VOZ.until = AC.currentTime + buf.duration;
  return s;
}
// narrações que podem repetir (aviso de morte e finais); as outras tocam uma vez por campanha (S.flags.narr)
const NARR_REPETE = /^n_(sinal|final_)/;
async function loadVoices() {
  try { VOZ.dur = await (await fetch('audio/voz/duracoes.json', { cache: 'no-cache' })).json(); } catch (e) { return; }
  await Promise.all(Object.keys(VOZ.dur).filter(id => !id.startsWith('f_')).map(async id => {
    try { const ab = await (await fetch(`audio/voz/${id}.mp3`)).arrayBuffer(); VOZ.buf[id] = await AC.decodeAudioData(ab); } catch (e) {}
  }));
}
// voz de uma fala de diálogo: o arquivo se chama 'f_' + uma conta feita com "QUEM|texto" (a mesma do ferramentas/falas_principais.py)
const idFala = s => { let h = 5381; for (const c of s) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return 'f_' + h.toString(16).padStart(8, '0'); };
let falaVez = 0, falaSrc = null;
// v1.0: são centenas de falas. Ficam na memória só as 24 últimas usadas (cada uma decodificada pesa perto de 1 MB)
const recentes = new Map();
async function vozDe(id) {
  if (recentes.has(id)) { const b = recentes.get(id); recentes.delete(id); recentes.set(id, b); return b; }
  try { const r = await fetch(`audio/voz/${id}.mp3`); if (!r.ok) return null; const b = await AC.decodeAudioData(await r.arrayBuffer()); recentes.set(id, b); if (recentes.size > 24) recentes.delete(recentes.keys().next().value); return b; } catch (e) { return null; }
}
E.vozPrepara = (quem, txt) => { const id = idFala(`${quem}|${txt}`); if (AC && VOZ.dur[id]) vozDe(id); };   // a próxima linha da conversa já fica pronta
E.falaPara = () => { falaVez++; if (falaSrc) { if (VOZ.src === falaSrc) cortaVoz(); falaSrc = null; } };
E.falaDe = async (quem, txt) => {
  E.falaPara(); cortaVoz();   // a conversa manda: cala narração e comentários na hora, mesmo que a linha nova não tenha voz
  const id = idFala(`${quem}|${txt}`), vez = falaVez;
  if (!AC || !VOZ.dur[id]) return false;
  const buf = await vozDe(id); if (!buf) return false;
  if (vez !== falaVez) return false;   // já passou pra outra fala
  falaSrc = tocaVoz(buf, E.gain(1.15, master), PRIO_DLG);
  return true;
};
// legenda solta de personagem ('TED: Au.'): toca se houver voz e se ninguém mais importante estiver falando
function falaSolta(text) {
  const m = /^([A-ZÀ-Ú][A-ZÀ-Ú .-]{2,30}): (.+)$/s.exec(text), id = m && idFala(`${m[1]}|${m[2]}`);
  if (!m || !AC || !VOZ.dur[id] || state.dlg || (vozAtiva() && VOZ.prio >= 2)) return;
  const vez = falaVez; vozDe(id).then(b => { if (b && vez === falaVez && !state.dlg) tocaVoz(b, E.gain(1, master), 2); });
}
E.idFala = idFala; E.falaSolta = falaSolta;
E.temVoz = (quem, txt) => !!VOZ.dur[idFala(`${quem}|${txt}`)];   // a caixa de diálogo só faz o "bip" de letra em quem não tem voz gravada
// toca uma fala com legenda; o:{dest, pan, vol, prio}. Devolve a duração (as sequências usam pra marcar a próxima).
E.voice = (id, text, cls = 'tv', o = {}) => {
  const b = VOZ.buf[id], dur = b ? b.duration : (VOZ.dur[id] || Math.max(2, text.length / 14));
  const prio = o.prio ?? VOZ_PRIO[cls] ?? 1, narra = cls === 'nar' && !NARR_REPETE.test(id);
  if (narra && (state.flags.narr || {})[id]) return dur;   // já foi narrada nesta campanha
  if ((state.dlg && prio < PRIO_DLG) || (vozAtiva() && VOZ.prio > prio)) {   // alguém mais importante está falando
    const n = o.espera || 0;
    if (cls === 'nar' && n < 20) E.later(1.5, () => E.voice(id, text, cls, { ...o, espera: n + 1 }));
    return dur;
  }
  if (narra) { (state.flags.narr = state.flags.narr || {})[id] = 1; salvaFlags(); }
  E.say(text, dur + .8, cls);
  if (b && AC) {
    let out = o.dest || master;
    const g = AC.createGain(); g.gain.value = o.vol ?? 1;
    if (o.pan !== undefined) { const p = AC.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, o.pan)); p.connect(out); out = p; }
    g.connect(out); tocaVoz(b, g, prio);
  }
  return dur;
};

/* ============ sustos ============ */
// o rosto: o Passarex enorme, olhos vazios, boca aberta, tudo avermelhado
const scareCv = document.createElement('canvas'); scareCv.width = 854; scareCv.height = 480; scareCv.id = 'scareCv';
$('scare').appendChild(scareCv);
function drawScare(k = 0) {
  const g = scareCv.getContext('2d'), s = 2.5 + k * .25;
  g.fillStyle = '#000'; g.fillRect(0, 0, 854, 480);
  g.save(); g.translate(427 + (Math.random() - .5) * 20, 230 + 600 * s * 1.25); g.scale(s, s * 1.25);
  window.drawPassarex(g, 1.6, {});
  g.fillStyle = '#000';
  const PE = window.PX_EYE;
  for (const ex of [PE.lx, PE.rx]) { g.beginPath(); g.ellipse(ex, PE.y, 26, 30, 0, 0, 7); g.fill(); }
  g.fillStyle = '#f4e2a8'; for (const ex of [PE.lx, PE.rx]) { g.beginPath(); g.arc(ex + (Math.random() - .5) * 4, PE.y + 4, 2.6, 0, 7); g.fill(); }
  g.fillStyle = '#0a0203'; g.beginPath(); g.ellipse(2, PE.my + 12, 22, 40, 0, 0, 7); g.fill();
  g.restore();
  g.globalCompositeOperation = 'multiply'; g.fillStyle = '#c8241c'; g.fillRect(0, 0, 854, 480);
  g.globalCompositeOperation = 'source-over';
  const vg = g.createRadialGradient(427, 240, 150, 427, 240, 520); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.9)');
  g.fillStyle = vg; g.fillRect(0, 0, 854, 480);
  for (let i = 0; i < 1200; i++) { g.fillStyle = Math.random() < .5 ? 'rgba(0,0,0,.5)' : 'rgba(255,200,190,.25)'; g.fillRect(Math.random() * 854, Math.random() * 480, 2, 2); }
  for (let i = 0; i < 14; i++) { const y = Math.random() * 480, h = 2 + Math.random() * 10; g.drawImage(scareCv, 0, y, 854, h, (Math.random() - .5) * 60, y, 854, h); }
  g.fillStyle = 'rgba(255,255,255,.08)'; for (let y = 0; y < 480; y += 3) g.fillRect(0, y, 854, 1);
}
let scareT = 0, scareDur = 0, glitchTxtT = 0;
E.scream = (vol = .5) => {
  capSom('[scream]');
  if (!AC) return;
  if (SFX.jumpscare) { playBuf(SFX.jumpscare, Math.min(1.4, vol * 2.4), { dest: master }); E.noiseHit(.5, vol * .4, 2500, master, 'highpass'); return; }
  E.noiseHit(1.1, vol, 2500, master, 'highpass'); E.noiseHit(.6, vol * .8, 600, master);
  for (const [f, d] of [[880, 0], [932, 0], [620, 7]]) E.tone(f, 1.0, vol * .18, 'sawtooth', master, 0, d, 110);
  E.tone(55, .9, vol * .5, 'square', master);
};
// susto dos OUTROS (Ratabrumga, Acerolito, Rosengo, a luta...): o áudio gravado do Davy é só do Passarex.
// Aqui sai um "piscar" de tela ou um grito sintetizado, sorteado e com tom diferente a cada vez.
E.gritoOutro = (vol = .5) => {
  capSom('[screech]');
  if (!AC) return;
  const t = AC.currentTime, r = Math.random();
  if (r < .4) {   // piscar: dois estalos secos e um bip agudo
    E.noiseHit(.06, vol * .9, 4000, master, 'highpass'); setTimeout(() => E.noiseHit(.05, vol * .8, 3000, master, 'highpass'), 90);
    E.tone(1800 + Math.random() * 900, .12, vol * .25, 'square', master, .04); E.tone(70, .3, vol * .6, 'square', master);
    return;
  }
  // grito: serra com glissando + duas formantes de voz + ruído
  const f0 = 520 + Math.random() * 700, dur = .55 + Math.random() * .45;
  const o = AC.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f0 * .8, t); o.frequency.exponentialRampToValueAtTime(f0 * (1.1 + Math.random() * .4), t + .08); o.frequency.exponentialRampToValueAtTime(f0 * .45, t + dur);
  const lfo = AC.createOscillator(), lg = AC.createGain(); lfo.frequency.value = 7 + Math.random() * 6; lg.gain.value = f0 * .04; lfo.connect(lg).connect(o.frequency);
  const g = AC.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol * .7, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
  for (const [fq, q] of [[900 + Math.random() * 400, 6], [2400 + Math.random() * 600, 8]]) { const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = q; o.connect(bp).connect(g); }
  g.connect(master); o.start(t); lfo.start(t); o.stop(t + dur + .05); lfo.stop(t + dur + .05);
  E.noiseHit(dur * .8, vol * .35, 2200, master, 'bandpass');
};
// susto grande (rosto na tela inteira, grito, tremida)
E.scare = (dur = .9, vol = .5) => {
  if (OPT.calmo) dur = Math.max(dur, .7);   // com CONFORTO ligado o rosto aparece parado, sem piscar nem tremer
  scareT = dur; scareDur = dur; drawScare(); $('scare').classList.remove('hidden'); E.scream(vol);
};
// susto pequeno (um quadro do rosto, quase subliminar)
E.flash = () => { E.noiseHit(.25, .3, 3000, master, 'highpass'); if (OPT.calmo) return; scareT = .13; scareDur = .13; drawScare(); $('scare').classList.remove('hidden'); };
// falha de tela com texto
E.glitchText = (txt, dur = .35) => { glitchTxtT = dur; $('gtext').textContent = txt; $('gtext').classList.remove('hidden'); E.noiseHit(dur, .25, 2000, master, 'bandpass'); };
function updateScare(dt) {
  if (scareT > 0) {
    scareT -= dt;
    if (!OPT.calmo && Math.random() < .5) drawScare(1 - scareT / scareDur);
    if (!OPT.calmo) wrap.style.transform = `translate(calc(-50% + ${(Math.random() - .5) * 24}px), calc(-50% + ${(Math.random() - .5) * 24}px))`;
    if (scareT <= 0) { $('scare').classList.add('hidden'); wrap.style.transform = ''; }
  }
  if (glitchTxtT > 0) {
    glitchTxtT -= dt; $('gtext').style.transform = OPT.calmo ? '' : `translate(${(Math.random() - .5) * 14}px, ${(Math.random() - .5) * 6}px)`;
    if (glitchTxtT <= 0) $('gtext').classList.add('hidden');
  }
}
// morte: susto, tela de sinal perdido, volta do último ponto
E.die = respawn => {
  if (state.dead) return;
  state.dead = true;
  if (L.id === 'arvore' && !REPLAY) { state.flags.mortesArvore = (state.flags.mortesArvore || 0) + 1; salvaFlags(); }   // pesa no final (escolhas.js)
  if (E.derrota('pego')) { E.voice('p_peguei', 'Te peguei.', 'tv', { prio: PRIO_DLG }); E.scare(1.4, .6); return; }   // Alma de Ferro: sem volta
  E.voice('p_peguei', 'Te peguei.', 'tv', { prio: PRIO_DLG });
  E.scare(1.0, .6);
  setTimeout(() => { $('lost').classList.remove('hidden'); if (state.dead) E.voice('n_sinal', 'Sinal perdido. Retomando a fita.', 'nar', { prio: PRIO_DLG }); }, 950 + 1500);
  setTimeout(() => { respawn && respawn(); }, 2600);
  setTimeout(() => { $('lost').classList.add('hidden'); state.dead = false; }, 3600);
};

/* ============ passarinho guia (dica) ============ */
const guideTex = E.canvasTex(16, 16, g => {
  g.fillStyle = '#ffd94a'; g.fillRect(4, 6, 8, 6); g.fillRect(9, 4, 4, 4);
  g.fillStyle = '#f2a81d'; g.fillRect(2, 7, 3, 3); g.fillRect(6, 5, 3, 2);
  g.fillStyle = '#e8762a'; g.fillRect(13, 6, 2, 1);
  g.fillStyle = '#222'; g.fillRect(11, 5, 1, 1);
  g.fillStyle = 'rgba(255,240,170,.6)'; g.fillRect(5, 9, 5, 2);
});
E.guideTex = guideTex;   // a plumagem muda em passaro.js
let guide = null;
E.guide = pts => {
  if (guide) scene.remove(guide.sp);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: guideTex, fog: false, transparent: true, depthTest: false }));
  sp.scale.set(.22, .22, 1); sp.renderOrder = 10;
  camera.getWorldDirection(tmpA);
  sp.position.copy(camera.position).addScaledVector(tmpA, 1.1); sp.position.y -= .12;
  scene.add(sp);
  guide = { sp, pts: pts.map(p => p.clone()), i: 0, life: 0, fade: 0, wt: 0 };
};
function updateGuide(dt) {
  if (!guide) return;
  E.passaroTick && E.passaroTick(dt);
  const g = guide, p = g.sp.position;
  g.life += dt;
  if (g.i < g.pts.length && g.life < 20) {
    const t = g.pts[g.i]; tmpA.copy(t).sub(p); const d = tmpA.length();
    // espera um instante na sua frente, depois voa; se você ficar para trás, ele te espera
    const waiting = g.life < .8 || camera.position.distanceTo(p) > 5.5;
    if (d < .25) g.i++; else if (!waiting) p.addScaledVector(tmpA.normalize(), Math.min(d, 2.8 * dt));
  } else {
    g.fade += dt; g.sp.material.opacity = Math.max(0, 1 - g.fade / 1.2);
    if (g.fade > 1.2) { scene.remove(g.sp); guide = null; return; }
  }
  p.y += Math.sin(g.life * 14) * .004;
  g.wt -= dt; if (g.wt <= 0) { g.wt = 1.5; E.whistle(.05 * E.near(p, 2.5), { pan: E.pan(p), pitch: 1.35 }); }
}
let hintCd = 0;
function hint() {
  if (!L.hint || hintCd > 0 || !state.started || state.paused || state.ended) return;
  hintCd = 3;
  const h = L.hint(); if (!h) return;
  if (!E.dicaGasta()) return;   // no Pesadelo: 10 por fase (pesadelo.js)
  L.aoDica && L.aoDica();
  E.say(h.text, 5, 'dica');
  const pts = h.path || (h.target ? [h.target] : null);
  if (pts) E.guide(pts);
}
E.dica = () => { hintCd = 0; hint(); }; E.guiaAtual = () => guide;   // para os testes

/* ============ jogador ============ */
const player = E.player = { pos: new THREE.Vector3(), yaw: 0, pitch: 0, bob: 0, camY: 1.58 };
const R = .28;
function blocked(x, z) {
  if (L.walkable) { if (!L.walkable(x, z)) return true; }
  else { const r = L.rect; if (x < r.x0 + R || x > r.x1 - R || z < r.z0 + R || z > r.z1 - R) return true; }
  for (const c of L.colliders) if (x > c.x0 - R && x < c.x1 + R && z > c.z0 - R && z < c.z1 + R) return true;
  for (const c of L.circles) if (Math.hypot(x - c.x, z - c.z) < c.r + R) return true;
  return false;
}
E.blocked = blocked;
E.ground = (x, z) => L.ground ? L.ground(x, z) : 0;
const keys = {};
// direção pedida pelo jogador (teclado ou joystick), para fases que usam o movimento de outro jeito (o leme do navio)
E.axis = () => {
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  if (touch.stick) { f -= touch.stick.y; s += touch.stick.x; }
  return { f, s };
};
let stepT = 0;
function move(dt) {
  let f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let s = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  if (touch.stick) { f -= touch.stick.y; s += touch.stick.x; }
  let vx = -Math.sin(player.yaw) * f + Math.cos(player.yaw) * s, vz = -Math.cos(player.yaw) * f - Math.sin(player.yaw) * s;
  const l = E.montando > 0 ? 0 : Math.hypot(vx, vz);   // v1.6.0: subindo ou descendo da montaria
  if (l > .08) {
    const m = Math.min(1, l); vx /= l; vz /= l;
    const run = keys.ShiftLeft || keys.ShiftRight || touch.run;
    const sp = L.speed * E.dif().vel * (run ? 1.5 : 1) * m * dt * (1 - (L.pull || 0) * .8) * E.ritmo() * (E.embalo ? E.embalo() : 1), p = player.pos;
    if (!blocked(p.x + vx * sp, p.z)) p.x += vx * sp;
    if (!blocked(p.x, p.z + vz * sp)) p.z += vz * sp;
    player.run = !!run && !L.speedFixa;
    player.bob += dt * (run ? 13 : 8.5); stepT -= dt; if (stepT <= 0) { E.sfx.step(); stepT = (run ? .3 : .5) * (.95 + Math.random() * .1); }
  } else player.run = false;
}

/* ============ entrada ============ */
const cv = renderer.domElement;
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyE') { if (state.exerc) E.sairExerc(); else if (state.dlg) E.dlgNext(); else if (state.noteOpen) closeNote(); else doInteract(true); }
  if (e.code === 'KeyV' && state.started && !state.choosing) { e.preventDefault(); E.trocaCamera(); }
  if (e.code === 'KeyC' && state.started && !state.paused && L.onCall) L.onCall();
  if (e.code === 'KeyQ' && !e.repeat && state.started && !state.paused && !state.choosing && L.onCap) L.onCap();
  if (e.code === 'KeyT' && state.started && !state.paused && !state.choosing && L.onSwap) L.onSwap();
  if ((e.code === 'KeyI' || e.code === 'Tab') && state.started && !state.paused && !state.choosing) { e.preventDefault(); E.abrirInventario && E.abrirInventario(); }
  if (e.code === 'KeyJ' && state.started && !state.paused && !state.choosing && !state.dlg && !state.cine && E.diario && E.diario.aberto()) { e.preventDefault(); E.abrirInventario && E.abrirInventario('diario'); }   // v2.19: J abre o diário
  if (/^Digit[1-3]$/.test(e.code) && state.started && !state.choosing && L.onGear) L.onGear(+e.code.slice(-1) - 1);
  if (e.code === 'KeyH') hint();
  if (state.choosing && /^(Digit|Numpad)[1-9]$/.test(e.code)) { const n = +e.code.slice(-1) - 1; if (document.querySelectorAll("#choice .opt").length > n) pick(n); }
  if (e.code === 'Backquote') $('debug').classList.toggle('hidden');
  if (e.code === 'KeyR' && state.ended && $('end').querySelector('[data-fim]')) voltarMenu();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
E.soltarTeclas = () => { for (const k in keys) keys[k] = false; };
addEventListener('mousemove', e => {
  if ((document.pointerLockElement !== cv && !(e.buttons & 1)) || !state.started || state.noteOpen || state.ended) return;
  player.yaw -= e.movementX * .0022 * OPT.sens; player.pitch -= e.movementY * .0022 * OPT.sens;
  player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch));
});
cv.addEventListener('mousedown', e => {
  if (!state.started) return;
  if (e.button === 2 && L.especial) { if (document.pointerLockElement !== cv) lock(); return; }   // v1.7.1: o botão direito é o especial (fases/blaster.js)
  if (state.dlg) E.dlgNext(); else if (state.noteOpen) closeNote(); else doInteract();
  if (document.pointerLockElement !== cv) lock();
});
E.lockPtr = () => { if (!IS_TOUCH && !state.paused && state.started) lock(); };
function lock() { try { const p = cv.requestPointerLock && cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
let everLocked = false;
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === cv) { everLocked = true; E.livre = false; return; }
  if (E.livre || (E.cursorPorTela && E.cursorPorTela())) return;   // cursor solto de propósito (uma tela pede clique): não pausa
  if (everLocked && state.started && !state.ended && !state.painting && !state.foto) {
    if (state.noteOpen) closeNote();
    state.paused = true; $('pause').classList.remove('hidden');
  }
});
// links do Instagram não podem fechar a pausa nem reiniciar o jogo
document.addEventListener('click', e => { if (e.target.closest('.promo a')) e.stopPropagation(); }, true);
E.promo = `<div class="promo big">
  <p>Gostou? Dá uma moral pro criador:</p>
  <a class="ig" href="https://www.instagram.com/odavyyy1/" target="_blank" rel="noopener">▶ SEGUE O @odavyyy1 NO INSTAGRAM</a>
  <p class="dim">Feito por oDavyy com Claude Code · Passarex e a lore são d’<a href="https://www.instagram.com/os_bacanos67/" target="_blank" rel="noopener">Os Bacanos</a> · <a href="https://odavyyy.github.io/registro-1367/" target="_blank" rel="noopener">como foi feito</a></p>
  <p><a href="https://youtu.be/6tqPn_Aw5b8" target="_blank" rel="noopener">▶ assista o trailer no YouTube</a> · novas partes chegam em atualizações, sempre que possível</p>
</div>`;

/* ============ save (fica no navegador de quem joga) ============ */
// v1.1: três slots de campanha independentes ('registro1367-save-1..3'); 'registro1367-slot' guarda o slot ativo.
// Tudo que é permanente (meta, -fases, -finais, -clubex, -opcoes, -recordes) continua global e nunca é tocado por um slot.
const SAVE_OLD = 'registro1367-save', SAVE_PFX = 'registro1367-save-', SLOT_KEY = 'registro1367-slot', SLOT_MIG = 'registro1367-slotmig', N_SLOTS = 3;
// migração segura do save único antigo: copia pro slot 1, confere que a leitura volta igual e só então apaga a chave antiga (se falhar, a antiga fica)
(function migraSave() {
  try {
    if (localStorage.getItem(SLOT_MIG)) return;
    const velho = localStorage.getItem(SAVE_OLD);
    if (velho !== null && localStorage.getItem(SAVE_PFX + '1') === null) {
      try { localStorage.setItem(SAVE_PFX + '1', velho); } catch (e) {}
      if (localStorage.getItem(SAVE_PFX + '1') !== velho) { try { localStorage.removeItem(SAVE_PFX + '1'); } catch (e) {} return; }   // não deu: mantém a chave antiga e tenta de novo na próxima
      if (localStorage.getItem(SLOT_KEY) === null) localStorage.setItem(SLOT_KEY, '1');
      localStorage.removeItem(SAVE_OLD);
    }
    localStorage.setItem(SLOT_MIG, '1');   // feito: uma chave antiga que reapareça (build velho em cache) não ressuscita um save apagado
  } catch (e) {}
})();
let SLOT = (() => { try { const n = parseInt(localStorage.getItem(SLOT_KEY), 10); return n >= 1 && n <= N_SLOTS ? n : 1; } catch (e) { return 1; } })();
const saveKey = (n = SLOT) => SAVE_PFX + n;
function setSlot(n) { SLOT = n; try { localStorage.setItem(SLOT_KEY, String(n)); } catch (e) {} }
const NOMES = { vilarejo: 'a Vila do Precipício', masmorra: 'a masmorra da vila', escola: 'o IFMS de Naviraí', pizzaria: 'a pizzaria do Manuel', fita: 'a fita se desfazendo', conexao: 'o fim da fita', juizo: 'os portões', arquivo: 'o arquivo 1368', ruinas: 'Naviraí em ruínas', ilha: 'a ilha dos Passarex', casa: 'a sala de casa', colinas: 'as colinas', amarelas: 'as salas amarelas', sonho: 'a vila do sol que dorme', vilasol: 'a vila do sol que dorme', estrelas: 'a estrada das estrelas', reino: 'o reino adormecido', brinquedo: 'a sala de brincar', upperflags: 'a Calçada Sagrada', bicho: 'o Arquivo do Bicho que Sabe', avenida: 'a avenida de Naviraí', navio: 'o navio de 1491', salabranca: 'a sala branca', centro: 'o centro de Naviraí', floresta: 'a floresta de cogumelos', matagale: 'Matagalé', arvore: 'a árvore do Passarex', portoes: 'os Portões do Clubex' };
function readSaveN(n) {
  try { const s = JSON.parse(localStorage.getItem(saveKey(n))); return s && FASES[s.fase] ? s : null; } catch (e) { return null; }
}
function readSave() { return readSaveN(SLOT); }
let savedT = 0, resumePos = null;
E.save = (extra = {}) => {
  if (REPLAY || state.fitaMorta) return;   // repetindo uma fase (ou Alma de Ferro já perdida): não mexe no save
  try {
    localStorage.setItem(saveKey(), JSON.stringify({
      fase: E.faseId(), av: L.naAvenida ? 2 : undefined, noticed: state.noticed, clues: state.clues, penas: state.penas, flags: state.flags,
      pos: extra.pos || null, t: Date.now()
    }));
    $('saved').classList.add('on'); savedT = 2;
  } catch (e) {}
};
// grava só as flags da campanha, sem mexer no ponto de retorno (E.save() sem pos apagaria o checkpoint)
function salvaFlags() {
  if (REPLAY || !state.started || state.fitaMorta) return;
  try { const s = JSON.parse(localStorage.getItem(saveKey())); if (s) { s.flags = state.flags; localStorage.setItem(saveKey(), JSON.stringify(s)); } } catch (e) {}
}
// a avenida e o centro são o mesmo mapa (L.id 'centro'), mas continuam sendo dois lugares da campanha: save, capítulo, nome e menu usam este id
E.faseId = () => L.naAvenida ? 'avenida' : L.id;
E.salvaFlags = salvaFlags;
E.repetindo = () => REPLAY;
// v1.18.0 · SESSÃO DE CAPÍTULOS: começou pela SELEÇÃO DE CAPÍTULOS. Dá para seguir jogando até o fim, mas nada disso vira campanha: sem save, sem conquista, sem final contado.
// As missões que só se fazem uma vez na vida (Vila, terço, Acerolândia...) voltam a ser como eram, para ainda poderem ser feitas valendo. Moedas, segredos, roupas e ajustes ficam
let CAPITULOS = false; const SO_UMA_VEZ = ['vilarejo', 'terco', 'vila', 'capinha', 'capinhaVisto', 'capinhaTchau', 'outroEu', 'inv', 'invDado', 'espetoInf', 'egg', 'sobra', 'ted', 'mari', 'zerou', 'juizo', 'juizoQuedas', 'ferroQuedas', 'masmorra'];
E.sessaoCap = () => CAPITULOS && REPLAY && !state.clubex;
function abreSessao() { if (CAPITULOS) return; CAPITULOS = true; if (!E.META) return; const g = {}; for (const k of SO_UMA_VEZ) g[k] = E.META[k] === undefined ? undefined : JSON.parse(JSON.stringify(E.META[k])); E.metaGuarda = g; }
function fechaSessao() { if (!CAPITULOS) return; CAPITULOS = false; const g = E.metaGuarda; E.metaGuarda = null; if (g) { for (const k in g) if (g[k] === undefined) delete E.META[k]; else E.META[k] = g[k]; E.salvarMeta(); } $('capAviso') && $('capAviso').classList.remove('on'); }
// o aviso ao passar para a próxima fase. Não para o jogo
function avisaCapitulos() {
  let a = $('capAviso'); if (!a) { a = document.createElement('div'); a.id = 'capAviso'; const st = document.createElement('style'); st.textContent = '#capAviso{position:absolute;left:50%;bottom:max(7%,env(safe-area-inset-bottom));transform:translate(-50%,20px);width:min(84%,34em);box-sizing:border-box;padding:.6em .9em;background:rgba(13,10,22,.93);border:2px solid #9fe3dc;color:#f4efdc;font-family:VT323,monospace;font-size:clamp(14px,2.9vmin,22px);line-height:1.12;text-align:center;opacity:0;transition:opacity .4s,transform .4s;z-index:8;pointer-events:none} #capAviso.on{opacity:1;transform:translate(-50%,0)} body.touch #capAviso{bottom:auto;top:24%;width:min(56%,30em)}'; document.head.appendChild(st); $('wrap').appendChild(a); }
  a.textContent = 'Você está jogando pelo modo de seleção de capítulos. As conquistas estão desativadas nesta sessão. Para desbloqueá-las, inicie uma nova campanha pelo menu de saves.'; a.classList.add('on'); clearTimeout(avisaCapitulos.t); avisaCapitulos.t = setTimeout(() => a.classList.remove('on'), 9000);
}
E.clearSave = () => { if (REPLAY) return; try { localStorage.removeItem(saveKey()); } catch (e) {} };
let SAVE0 = params.get('fase') || params.get('cap') ? null : readSave();

/* ============ fases terminadas (dá pra repetir pelo menu) ============ */
let REPLAY = params.has('repetir');
const FASE_ORDER = ['casa', 'colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida', 'centro', 'floresta', 'matagale', 'arvore'];
const DONE_KEY = 'registro1367-fases';
const DONE = new Set((() => { try { return JSON.parse(localStorage.getItem(DONE_KEY)) || []; } catch (e) { return []; } })());
function markDone(id) {
  if (REPLAY || !FASE_ORDER.includes(id) || DONE.has(id)) return;
  DONE.add(id); try { localStorage.setItem(DONE_KEY, JSON.stringify([...DONE])); } catch (e) {}
}
if (!(params.get('fase') || params.get('cap'))) for (const SV of [1, 2, 3].map(readSaveN).filter(s => s && !s.importado)) FASE_ORDER.slice(0, Math.max(0, FASE_ORDER.indexOf({ vilasol: 'sonho', estrelas: 'sonho', reino: 'sonho', escola: 'centro', pizzaria: 'centro', vilarejo: 'floresta', masmorra: 'floresta', fita: 'arvore', juizo: 'arvore', conexao: 'arvore', arquivo: 'arvore', ruinas: 'arvore' }[SV.fase] || SV.fase))).filter(id => {
  // v1.1: as três rotas da sala de brincar se excluem; só a rota jogada conta como feita (save antigo: infere pelas portas visitadas, senão o navio)
  if (!['navio', 'upperflags', 'bicho'].includes(id)) return true;
  const f = SV.flags || {}, p = f.portas || {}, r = f.rotaSala || (f.porta === 'escada' ? 'bicho' : f.porta === 'campo' ? 'upperflags' : f.porta ? 'navio' : p.bicho ? 'bicho' : p.upperflags ? 'upperflags' : 'navio');   // v1.0 gravava flags.porta = a última porta escolhida (escada/campo = lembranças, o resto = navio)
  return id === r;
}).forEach(markDone);   // quem já tinha save não perde nada
if (DONE.has('brinquedo') || DONE.has('reino') || DONE.has('vilasol')) for (const id of ['sonho']) { DONE.add(id); try { localStorage.setItem(DONE_KEY, JSON.stringify([...DONE])); } catch (e) {} }   // fases novas: já liberadas pra quem tinha passado dali
/* ============ capítulos: dá pra voltar em qualquer um que você já alcançou (pra pegar o que faltou) ============ */
const ACHOU = { st: 1, found: { praca: 1, pobreza: 1, if: 1 } };
const CAPS = [
  { id: 'casa', nome: 'A fita', fase: 'casa' },
  { id: 'colinas', nome: 'As colinas', fase: 'colinas' },
  { id: 'amarelas', nome: 'As salas amarelas', fase: 'amarelas' },
  { id: 'sonho', nome: 'Os lugares que a fita sonha', fase: 'sonho' },
  { id: 'brinquedo', nome: 'A sala de brincar', fase: 'brinquedo' },
  { id: 'upperflags', nome: 'A Calçada Sagrada', fase: 'upperflags', opcional: true },   // v1.0: portas da sala de brincar
  { id: 'bicho', nome: 'O Bicho que Não Sabe', fase: 'bicho', opcional: true },
  { id: 'navio', nome: 'Registro 1491', fase: 'navio' },
  { id: 'salabranca', nome: 'A sala branca', fase: 'salabranca' },
  { id: 'avenida', nome: 'A avenida de Naviraí', fase: 'avenida' },
  { id: 'centro', nome: 'O centro: os três esconderijos', fase: 'centro', Q: { st: 0, found: {} } },
  { id: 'floresta', nome: 'A floresta e as goiabas', fase: 'floresta', Q: ACHOU },
  { id: 'matagale', nome: 'Matagalé: o rastro do Serjão', fase: 'matagale', Q: { ...ACHOU, st: 1, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 1 } },
  { id: 'arvore', nome: 'A árvore do Passarex', fase: 'arvore', Q: { ...ACHOU, st: 1, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 2 } },
  { id: 'luta', nome: 'A luta contra o Passarex', fase: 'centro', Q: { ...ACHOU, st: 2, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6 } },
  { id: 'apoc', nome: 'Depois da luta: o café', fase: 'centro', Q: { ...ACHOU, st: 3, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6 } },
  { id: 'portoes', nome: 'Os Portões do Clubex', fase: 'portoes', flags: { final: 'A' } },
  { id: 'volta', nome: '★ A outra Naviraí', fase: 'centro', secreto: true, Q: { ...ACHOU, st: 4, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6, alt: 1 }, flags: { final: 'D' } },   // v2.19: o final alternativo (depois do Colombo)
  { id: 'ilha', nome: '★ A ilha dos Passarex', fase: 'ilha', secreto: true },   // só aparece com o final D ou com o código
  { id: 'piado', nome: '★ O Piado Supremo', fase: 'ruinas', secreto: true, Q: { ...ACHOU, st: 3, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6 }, flags: { final: 'C', piadoTodos: 1, piado: { st: 1 } } },   // v1.4.0: a batalha do final C, com todos os amigos (só depois de chegar lá na campanha)
  { id: 'conexao', nome: '★ Conexão Perdida', fase: 'conexao', secreto: true, Q: { ...ACHOU, st: 3, plano: 1, doces: 1, azedas: 1, armas: 1, mata: 6, fim: 'B' }, flags: { final: 'B', conexao: { st: 0 } } },   // v1.7.0: a batalha do final B (só depois de chegar lá na campanha)
  { id: 'juizo', nome: '★ Juízo Final', fase: 'juizo', secreto: true, so: true, flags: { final: 'B', juizo: { st: 2, culpas: [] } } },   // v1.17.0: só a batalha, e só para quem já chegou nela. Nem o código 1367 abre
];
E.CAPS = CAPS;
let CAP0 = CAPS.find(c => c.id === params.get('cap')) || null;
E.marcaCap = id => { if (REPLAY || !E.META) return; E.META.caps = E.META.caps || {}; if (!E.META.caps[id]) { E.META.caps[id] = 1; E.salvarMeta(); } };
const finalD = () => { try { return (JSON.parse(localStorage.getItem('registro1367-finais')) || []).includes('D'); } catch (e) { return false; } };
const capLiberado = c => (E.META && E.META.caps && E.META.caps[c.id]) || (c.id === 'piado' || c.id === 'conexao' || c.so ? false : c.secreto ? finalD() : DONE.has(c.fase)) || (c.id === 'casa') || (c.id === 'sonho' && ['vilasol', 'estrelas', 'reino'].some(k => E.META && E.META.caps && E.META.caps[k]));
E.buildFases = () => buildFases();
E.nomeFase = id => NOMES[id] || id;
function buildFases() {
  const M = E.META || { coins: {}, coinTot: {}, ovos: {}, ovoLvl: {} };
  $('faseList').innerHTML = CAPS.map((c, i) => {
    if (c.secreto && !capLiberado(c)) return '';
    const ok = capLiberado(c), tot = (M.coinTot || {})[c.fase] || 0, got = Object.keys(M.coins || {}).filter(k => k.startsWith(c.fase + ':')).length;
    const ovT = Object.keys(M.ovoLvl || {}).filter(k => M.ovoLvl[k] === c.fase), ovG = ovT.filter(k => (M.ovos || {})[k]).length;
    const extra = [tot ? `🪙 ${got}/${tot}` : '', ovT.length ? `★ ${ovG}/${ovT.length}` : ''].filter(Boolean).join(' · ');
    return ok ? `<button data-c="${c.id}">Cap. ${i + 1} · ${c.nome}<small>${extra || 'jogar'}${extra ? ' · jogar' : ''}</small></button>`
      : `<button disabled>Cap. ${i + 1} · ???<small>chegue lá jogando para liberar</small></button>`;
  }).join('');
}
// troca de capítulo / volta ao menu sem perder os parâmetros que já vêm no endereço
// (o itch serve o jogo com uma chave no final do link; se ela sumir, o servidor responde 404)
function irPara(novos) {
  const c = novos.cap && CAPS.find(x => x.id === novos.cap);
  voltarMenu();
  if (!c) return;
  REPLAY = true; CAP0 = c; SAVE0 = null; abreSessao();
  if (c.Q) state.flags.centro = JSON.parse(JSON.stringify(c.Q));
  if (c.flags) Object.assign(state.flags, JSON.parse(JSON.stringify(c.flags)));
  if (!state.flags.rota) state.flags.rota = 'noite';
  load(c.fase); begin(false);
}
function voltarMenu() {
  try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
  E.sr && E.sr.sair();
  if (state.clubex) { state.clubex = false; E.net && E.net.sair(); mostraVolta(E, false); }
  state.started = false; state.paused = false; state.ended = false; state.noteOpen = false; state.painting = false;
  state.dead = false; state.trans = null; state.exerc = null; state.ultimoCap = null; state.fitaMorta = null; E.ferroLimpa();
  E.dlgFechar && E.dlgFechar();
  if (state.choosing) { state.choosing = null; $('choice').classList.add('hidden'); $('tchoice').classList.add('hidden'); }
  for (const id of ['end', 'pause', 'note', 'lost', 'loading', 'scare', 'gtext']) $(id).classList.add('hidden');
  for (const el of document.querySelectorAll('.panel')) if (el.id !== 'radioP') el.classList.add('hidden');
  $('escuro') && $('escuro').remove();   // a cortina preta do final C não pode sobrar por cima do menu
  postU.fade.value = 0; postU.pull.value = 0; postU.red.value = 0; postU.glitch.value = 0; postU.suga.value.z = 0; E.corpoCena = null;
  Object.assign(state, { noticed: 0, clues: {}, penas: 0, flags: {}, rota: null });
  fechaSessao(); REPLAY = false; CAP0 = null; starting = false; resumePos = null; touch.run = false;
  SAVE0 = readSave();
  load('casa'); if (L) L.pull = 0;
  atualizaCont();
  $('obj') && ($('obj').innerHTML = '');
  show('start'); E.somaAtualiza && E.somaAtualiza(); applyOpt();
}
E.irInicio = () => { show('start'); E.somaAtualiza && E.somaAtualiza(); };
E.voltarMenu = voltarMenu;
// v1.17.0 · O JUÍZO FINAL NO MENU. O jogo finge que desligou e volta com outro título, só duas opções e nenhum som (soma.js desenha).
// Vale para o slot ativo enquanto a campanha dele estiver em S.flags.juizo.st 2 ou 3; Sair devolve o menu de sempre, e Continuar nesse slot traz este de novo.
const noJuizo = () => { const s = readSave(); return !!(s && s.fase === 'juizo' && ((s.flags || {}).juizo || {}).st >= 2); };
E.menuJuizo = () => { if (REPLAY) { if (E.sessaoCap() && !(CAP0 && CAP0.id === 'juizo')) return E.goTo('juizo'); return voltarMenu(); }   // vindo dos capítulos não há save para o menu alterado abrir: vai direto para a batalha
  if (RADIO_ON) pararRadio(); E.juizoNoMenu = true; voltarMenu(); };
E.juizoPlay = () => { if (starting) return; E.juizoNoMenu = false; E.juizoVai = true; applyOpt(); if (!escolheSlot(SLOT, 'cont')) E.irInicio(); E.juizoVai = false; };
E.juizoSair = () => { try { window.close(); } catch (e) {} setTimeout(() => { E.juizoNoMenu = false; E.irInicio(); applyOpt(); }, 350); };   // numa aba comum o navegador não deixa fechar: aí volta o menu normal
/* ============ Clubex (v2.14): pós-game multiplayer ============ */
E.clubexLiberado = () => !!(E.META && (E.META.zerou || (E.META.conq && E.META.conq.portoes)));
E.abrirMural = o => abrirMural(E, o);
E.clubexEntrar = (codigo) => {
  if (!E.clubexLiberado()) return false;
  if (codigo) E.net.pendente = String(codigo).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
  voltarMenu();
  REPLAY = true; CAP0 = null; SAVE0 = null; state.clubex = true; if (!state.flags.rota) state.flags.rota = 'noite';
  load('clubex'); begin(false);
  return true;
};
E.clubexFases = () => CAPS.filter(c => c.id === c.fase && c.id !== 'arvore' && !c.opcional && !c.so && capLiberado(c) && FASES[c.fase]).map(c => ({ id: c.id, nome: c.nome }));
E.clubexVai = id => {
  const c = CAPS.find(x => x.id === id && x.id === x.fase); if (!c || !capLiberado(c)) return;
  state.flags = { rota: 'noite' };
  if (c.Q) state.flags.centro = JSON.parse(JSON.stringify(c.Q)); if (c.flags) Object.assign(state.flags, c.flags);
  E.goTo(id);
};
// v1.14.0: a porta da masmorra no Clubex, e a volta
E.clubexMasmorra = () => { state.flags = { rota: 'noite' }; E.goTo('masmorra'); };
E.clubexVolta = () => E.goTo('clubex');
// a bota do Macaco (fases/masmorra-bota.js). Pelo Clubex você está fora da campanha: lê e grava direto no save ativo, sem tocar em mais nada dele
E.missaoBota = {
  st() { if (!state.clubex) return (state.flags.centro || {}).bota || 0; const s = readSave(), Q = s && s.flags && s.flags.centro; return Q && Q.st === 1 && !Q.armas && Q.bota || 0; },
  grava(v) { if (!state.clubex) { (state.flags.centro = state.flags.centro || {}).bota = v; E.save(); return; } const s = readSave(); if (!s || !s.flags || !s.flags.centro) return; s.flags.centro.bota = v; try { localStorage.setItem(saveKey(), JSON.stringify(s)); } catch (e) {} },
  pega() { if (this.st() === 1) this.grava(2); },
  volta() { if (!state.clubex) return E.goTo('floresta'); const s = readSave(); if (!s) return E.goTo('clubex'); s.fase = 'floresta'; s.pos = { x: 1.6, z: -1.2, yaw: .5 }; localStorage.setItem(saveKey(), JSON.stringify(s)); voltarMenu(); begin(true); },
};
// código secreto: 1367 libera todos os capítulos, skins e roupas
$('codigoBtn').addEventListener('click', () => { $('codigoForm').classList.remove('hidden'); $('codigoBtn').classList.add('hidden'); $('codigoIn').focus(); });
$('codigoIn').addEventListener('keydown', e => e.stopPropagation());
$('codigoForm').addEventListener('submit', e => {
  e.preventDefault();
  const box = $('codigoBox'), v = $('codigoIn').value.replace(/\D/g, '');
  box.classList.remove('erro');
  if (v === '1367') {
    E.liberarTudo && E.liberarTudo();
    E.META.caps = E.META.caps || {}; for (const c of CAPS) if (!c.so) E.META.caps[c.id] = 1; E.salvarMeta();
    buildFases();
    $('codigoMsg').innerHTML = '<b style="color:#9fe3aa">✔ TUDO LIBERADO</b>: todos os capítulos, skins, roupas, conquistas e finais.';
    $('codigoIn').value = ''; E.tone && (E.tone(660, .12, .05, 'square'), E.tone(990, .2, .05, 'square', null, .12));
  } else {
    void box.offsetWidth; box.classList.add('erro');
    $('codigoMsg').textContent = 'Código errado.'; E.tone && E.tone(140, .2, .05, 'square');
  }
});
$('faseList').addEventListener('click', e => { const b = e.target.closest('[data-c]'); if (b) irPara({ cap: b.dataset.c, repetir: 1 }); });
function fimRepeticao() {
  if (state.ended) return;
  E.sr.fimCapitulo();
  state.ended = true; document.exitPointerLock && document.exitPointerLock();
  if (AC && L.bus) L.bus.gain.setTargetAtTime(0, AC.currentTime + .3, .3);
  const e = $('end');
  e.innerHTML = `<h1>■ FASE CONCLUÍDA</h1><p>${NOMES[L.id]}</p><p>Tempo: ${fmtT(state.flags.t || 0)}</p><p class="go">[ clique para voltar ao menu ]</p>`; document.body.appendChild(e);
  e.classList.remove('hidden'); e.onclick = () => { irPara({}); };
}

/* ============ rádio Clubex FM: as músicas do Suno (player deles) + as do próprio jogo (audio/radio/*.mp3) ============ */
// v1.2.0: lista.json = faixas locais (tocam num <audio preload="none">: só baixa a que alguém pede). suno.json continua como era.
let RADIO = [], RADIO_ON = false, radioI = -1;
const RADIO_SUNO = fetch('audio/radio/suno.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(l => (Array.isArray(l) ? l : []).filter(m => /^[0-9a-f-]{36}$/.test(m.id))).catch(() => []);
const RADIO_LOCAL = fetch('audio/radio/lista.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : []).then(l => (Array.isArray(l) ? l : []).filter(m => m && /^audio\/radio\/[a-z0-9-]+\.mp3$/.test(m.arquivo || '') && m.titulo)).catch(() => []);
Promise.all([RADIO_SUNO, RADIO_LOCAL]).then(([a, b]) => { RADIO = a.concat(b); });
E.radioLocal = () => RADIO_LOCAL;   // o show do El Rosengo (centro.js) usa a mesma lista
const radioVol = () => Math.min(1, OPT.vol * .85);
function radioAu() {
  if (E.radioAudio) return E.radioAudio;
  const a = E.radioAudio = new Audio(); a.preload = 'none';
  a.addEventListener('ended', () => proximaRadio());
  a.addEventListener('play', () => { $('rPlay').textContent = '⏸ PAUSAR'; });
  a.addEventListener('pause', () => { $('rPlay').textContent = '▶ TOCAR'; });
  a.addEventListener('error', () => { if (a.getAttribute('src')) $('radioInfo').textContent = 'não deu pra carregar essa música (sem internet?)'; });
  return a;
}
function paraLocal() { const a = E.radioAudio; if (!a) return; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
const mmss = n => Math.floor(n / 60) + ':' + String(Math.round(n % 60)).padStart(2, '0');
function buildRadio() {
  $('radioList').innerHTML = RADIO.length ? RADIO.map((m, i) => `<button data-r="${i}" class="${i === radioI ? 'on' : ''}">${i === radioI ? '♪ ' : ''}${m.titulo}<small> · ${m.arquivo ? (m.seg ? mmss(m.seg) : 'Clubex FM') : (m.autor || '')}</small></button>`).join('') : '<p class="dim">nenhuma música ainda</p>';
}
function proximaRadio() {
  const n = RADIO.length; if (!n) return;
  for (let k = 1; k <= n; k++) { const j = (radioI + k) % n; if (RADIO[j].arquivo) return tocarRadio(j); }
}
function tocarRadio(i) {
  E.conquista && E.conquista('radio');
  const m = RADIO[i]; if (!m) return;
  radioI = i; RADIO_ON = true; setMusic(null);
  const local = !!m.arquivo;
  $('rPlay').classList.toggle('hidden', !local); $('rNext').classList.toggle('hidden', !local);
  if (local) {
    $('radioEmbed').innerHTML = '';
    const a = radioAu(); a.src = m.arquivo; a.volume = radioVol();
    $('radioInfo').textContent = `tocando: ${m.titulo}`;
    const p = a.play(); p && p.catch && p.catch(() => { $('radioInfo').textContent = `${m.titulo} — aperte ▶ TOCAR`; });
  } else {
    paraLocal();
    $('radioEmbed').innerHTML = `<iframe src="https://suno.com/embed/${m.id}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen referrerpolicy="no-referrer-when-downgrade" title="${m.titulo}"></iframe>`;
    $('radioInfo').textContent = `tocando: ${m.titulo} · ${m.autor || ''} — aperte o play no player`;
  }
  buildRadio();
}
E.radio = () => {
  const inGame = state.started && !state.ended && !state.paused;
  if (inGame) { state.painting = true; state.noteOpen = true; document.exitPointerLock && document.exitPointerLock(); }
  buildRadio(); $('radioP').classList.remove('hidden', 'bg');
  if (radioI < 0 && RADIO.length) tocarRadio(0);
};
function fecharRadio() {
  $('radioP').classList.add(radioI >= 0 ? 'bg' : 'hidden');   // escondido mas vivo: a música continua tocando
  if (state.started && state.painting) { state.painting = false; state.noteOpen = false; if (!IS_TOUCH && !state.paused) lock(); }
}
function pararRadio() {
  $('radioEmbed').innerHTML = ''; paraLocal(); radioI = -1; RADIO_ON = false;
  $('rPlay').classList.add('hidden'); $('rNext').classList.add('hidden');
  $('radioP').classList.add('hidden'); $('radioP').classList.remove('bg');
  if (state.started && state.painting) { state.painting = false; state.noteOpen = false; if (!IS_TOUCH && !state.paused) lock(); }
  if (state.started) levelMusic(); else applyOpt();
}
$('rPlay').addEventListener('click', () => { const a = E.radioAudio; if (!a || !a.getAttribute('src')) return; if (a.paused) { const p = a.play(); p && p.catch && p.catch(() => {}); } else a.pause(); });
$('rNext').addEventListener('click', proximaRadio);
$('radioList').addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) tocarRadio(+b.dataset.r); });
$('rBack').addEventListener('click', fecharRadio);
$('rStop').addEventListener('click', pararRadio);

/* ============ menu principal, opções, pausa ============ */
const OPT_KEY = 'registro1367-opcoes';
const OPT = Object.assign({ vol: .9, music: .7, menuMusic: true, subs: true, sens: 1, qualidade: 'auto', natal: 'auto', legenda: 1, legFundo: false, balanco: true, calmo: matchMedia('(prefers-reduced-motion:reduce)').matches }, (() => { try { return JSON.parse(localStorage.getItem(OPT_KEY)) || {}; } catch (e) { return {}; } })());
E.OPT = OPT;
// v1.14.0 · o passo de todo mundo: 10% mais rápido a pé, e o Tênis do Terço (da Dona Cida) vale +15%. Clubex, masmorra e a Conexão têm percurso e luta medidos à parte: lá só o tênis conta, como antes.
const PASSO = 1.1, TENIS = 1.15, MEDIDAS = ['clubex', 'masmorra', 'conexao', 'juizo'];
const comTenis = () => !!(E.META && E.META.inv && E.META.inv.tenisTerco);
E.ritmo = () => { const L = E.L; if (L.speedFixa || L.montaria) return 1; return MEDIDAS.includes(L.id) ? (comTenis() ? 1.07 : 1) : PASSO * (comTenis() ? TENIS : 1); };
// quem persegue acompanha: a mesma distância de antes sem o tênis, e com ele uma folga pequena
E.ritmoDele = () => PASSO * (comTenis() ? 1.05 : 1);
if (OPT.classico) window.pxModelo && window.pxModelo(OPT.pxAntigo !== false);
E.modoClassico = on => { OPT.classico = !!on; if (on) OPT.grafico = 'fita'; window.pxModelo(on && OPT.pxAntigo !== false); document.body.classList.toggle('classico', !!on); E.salvarOpt(); resize(); };
document.body.classList.toggle('classico', !!OPT.classico); if (OPT.classico) resize();
if (OPT.cam === undefined) OPT.cam = OPT.third ? 1 : 0;
E.salvarOpt = () => saveOpt();
// CONFORTO: quanto das tremidas e falhas de tela passa (1 = tudo). Quem desenha tremida própria multiplica por isto
E.calma = () => OPT.calmo ? .15 : 1;
function saveOpt() { try { localStorage.setItem(OPT_KEY, JSON.stringify(OPT)); } catch (e) {} applyOpt(); }
function applyOpt() {
  if (master) master.gain.value = E.juizoNoMenu ? 0 : OPT.vol;   // v1.17.0: no menu do Juízo Final não toca nada, nem o chiado do fundo
  if (E.radioAudio) E.radioAudio.volume = radioVol();
  if (MUS.g && AC) MUS.g.gain.setTargetAtTime(MUS.cala.size ? 0 : MUS.base * OPT.music * (state.paused ? .5 : 1), AC.currentTime, .2);
  if (!state.started && AC && !RADIO_ON) { if (OPT.menuMusic && !E.juizoNoMenu) setMusic('musica', .4); else setMusic(null); }
  document.body.classList.toggle('nosubs', !OPT.subs);
  document.body.classList.toggle('calmo', !!OPT.calmo); document.body.classList.toggle('legFundo', !!OPT.legFundo);
  document.documentElement.style.setProperty('--leg', OPT.legenda);
}
function show(id) { for (const x of ['start', 'menu', 'opts', 'how', 'cred', 'fasesP', 'extrasP']) $(x).classList.toggle('hidden', x !== id); }
let optBack = 'menu';
function buildOpts() {
  const pct = v => Math.round(v * 100) + '%';
  $('optList').innerHTML = `
    <label>Volume geral <span>${pct(OPT.vol)}</span><input type="range" min="0" max="1" step=".05" value="${OPT.vol}" data-k="vol"></label>
    <label>Música <span>${OPT.music ? pct(OPT.music) : 'desligada'}</span><input type="range" min="0" max="1" step=".05" value="${OPT.music}" data-k="music"></label>
    <button class="tog" data-t="menuMusic">Música no menu: <b>${OPT.menuMusic ? 'LIGADA' : 'DESLIGADA'}</b></button>
    <button class="tog" data-t="subs">Legendas das vozes: <b>${OPT.subs ? 'LIGADAS' : 'DESLIGADAS'}</b></button>
    <label>Sensibilidade da câmera <span>${OPT.sens.toFixed(1)}x</span><input type="range" min=".4" max="2" step=".1" value="${OPT.sens}" data-k="sens"></label>
    <button class="tog" data-t="cam">Câmera: <b>${['1ª PESSOA', '3ª PESSOA (POR TRÁS)', '3ª PESSOA (DE FRENTE)'][(OPT.cam | 0) % 3]}</b> <small>(V)</small></button>
    <button class="tog" data-t="idleCam">Câmera de cinema ao ficar parado: <b>${OPT.idleCam === false ? 'DESLIGADA' : 'LIGADA'}</b></button>
    <button class="tog" data-t="tutor">Ver o tutorial de novo</button>
    <button class="tog" data-t="full">Tela cheia <small>(G)</small></button>
    <label>Controle: zona morta do analógico <span>${pct(OPT.padZona)}</span><input type="range" min="0" max=".5" step=".02" value="${OPT.padZona}" data-k="padZona"></label>
    <label>Controle: sensibilidade da câmera <span>${pct(OPT.padSens)}</span><input type="range" min=".4" max="2" step=".1" value="${OPT.padSens}" data-k="padSens"></label>
    <button class="tog" data-t="padInvY">Controle: inverter eixo Y da câmera: <b>${OPT.padInvY ? 'LIGADO' : 'DESLIGADO'}</b></button>
    <button class="tog" data-t="padVibra">Controle: vibração nos sustos: <b>${OPT.padVibra ? 'LIGADO' : 'DESLIGADO'}</b></button>
    ${IS_TOUCH ? '<button class="tog" data-t="controles">Ajustar os botões na tela</button>' : ''}
    <button class="tog" data-t="apagar">🗑 Apagar meus dados deste jogo</button>
    <button class="tog" data-t="lang" data-no-tr>🌐 Idioma / Language: <b>${window.I18N && I18N.lang === 'en' ? 'ENGLISH' : 'PORTUGUÊS'}</b></button>`;
}
$('optList').addEventListener('input', e => { const k = e.target.dataset.k; if (!k) return; OPT[k] = +e.target.value; saveOpt(); const sp = e.target.previousElementSibling; sp.textContent = k === 'sens' ? OPT.sens.toFixed(1) + 'x' : (k === 'music' && !OPT.music ? 'desligada' : Math.round(OPT[k] * 100) + '%'); });
$('optList').addEventListener('click', e => {
  const t = e.target.closest('[data-t]'); if (!t) return;
  if (t.dataset.t === 'cam') { OPT.cam = ((OPT.cam | 0) + 1) % 3; OPT.third = OPT.cam > 0; saveOpt(); buildOpts(); return; }
  if (t.dataset.t === 'idleCam') { OPT.idleCam = OPT.idleCam === false; saveOpt(); buildOpts(); return; }
  if (t.dataset.t === 'tutor') { if (state.started) { $('opts').classList.add('hidden'); resume(); E.tutorialBasico(true); } else { $('opts').classList.add('hidden'); show('how'); } return; }
  if (t.dataset.t === 'lang') { if (window.I18N) I18N.set(I18N.lang === 'en' ? 'pt' : 'en'); return; }
  if (t.dataset.t === 'apagar') {   // tudo que o jogo guarda fica no navegador: aqui a pessoa apaga tudo de uma vez (2 cliques)
    if (!t.dataset.ok) { t.dataset.ok = 1; t.textContent = 'Clique de novo para apagar save, conquistas, skins e opções'; t.style.borderColor = '#ff5d4e'; return; }
    try { Object.keys(localStorage).filter(k => k.startsWith('registro1367-')).forEach(k => localStorage.removeItem(k)); } catch (er) {}
    window.__apagando = true; location.reload(); return;
  }
  if (t.dataset.t === 'full') { E.telaCheia(); return; }
  if (t.dataset.t === 'controles') { E.editarControles(); return; }
  OPT[t.dataset.t] = !OPT[t.dataset.t]; saveOpt(); buildOpts();
});
function openOpts(from) { optBack = from; buildOpts(); if (from === 'pause') { $('pause').classList.add('hidden'); $('opts').classList.remove('hidden'); } else show('opts'); }
$('optBack').addEventListener('click', () => { if (optBack === 'pause') { $('opts').classList.add('hidden'); $('pause').classList.remove('hidden'); } else E.irInicio(); });
for (const [b, p] of [['mHow', 'how'], ['mCred', 'cred']]) $(b).addEventListener('click', () => show(p));
$('mFases').addEventListener('click', () => { buildFases(); show('fasesP'); });
$('mExtras').addEventListener('click', () => show('extrasP'));
$('mConq').addEventListener('click', () => E.abrirConquistas());
$('mSkin').addEventListener('click', () => E.abrirSkins());
$('pSkin').addEventListener('click', () => E.abrirSkins());
$('mRadio').addEventListener('click', () => E.radio());
$('pRadio').addEventListener('click', () => E.radio());
for (const b of document.querySelectorAll('.backMenu')) b.addEventListener('click', () => E.irInicio());
$('mOpt').addEventListener('click', () => openOpts('menu'));
atualizaCont();
$('mCont').addEventListener('click', () => continuarMenu());
$('mNew').addEventListener('click', () => { show('start'); E.somaSlots ? E.somaSlots('novo') : begin(false); });
// 1º clique: libera o som e abre o menu (com a música do menu)
// idioma: botões na tela inicial (o clique neles não entra no jogo)
document.querySelectorAll('#start .langs button').forEach(b => {
  if (window.I18N && b.dataset.l === I18N.lang) b.classList.add('on');
  b.addEventListener('click', e => { e.stopPropagation(); if (window.I18N && b.dataset.l !== I18N.lang) I18N.set(b.dataset.l); }, true);
});
document.querySelectorAll('#start .legal a').forEach(a => a.addEventListener('click', e => e.stopPropagation(), true));
$('start').addEventListener('click', () => {
  initAudio(); AC.resume(); applyOpt();
  loadSfx(['musica']).then(() => { if (!state.started) applyOpt(); });
  loadVoices(); loadSfx(['fiufiu', 'jumpscare', 'trilha']);   // já vai carregando o resto
});
if (params.get('fase') || CAP0) { $('start').addEventListener('click', () => begin(false), { once: true }); }
// menu principal estilo jogo de verdade (soma.js): o 1º clique em qualquer opção libera o áudio
montaSoma(E, {
  entra: aba => { initAudio(); AC.resume(); applyOpt(); show('menu'); loadSfx(['musica']).then(() => { if (!state.started) applyOpt(); }); loadVoices(); loadSfx(['fiufiu', 'jumpscare', 'trilha']); setTimeout(() => E.menuAba && E.menuAba(aba), 40); },
  continuar: () => begin(true), novo: () => begin(false),
  temSave: () => slotsInfo().some(s => !s.vazio), nomeSave: () => { const o = slotsInfo().filter(s => !s.vazio); return o.length === 1 ? o[0].nome : o.length + ' campanhas salvas'; },
  slots: slotsInfo, escolhe: escolheSlot,
});

/* ============ slots de campanha (v1.1): os cartões da tela NOVO JOGO / CONTINUAR ============ */
function slotsInfo() {
  return [1, 2, 3].map(n => {
    const sv = readSaveN(n); if (!sv) return { n, vazio: true, ativo: n === SLOT };
    return { n, vazio: false, ativo: n === SLOT, ...cartaoSave(sv) };
  });
}
function cartaoSave(sv) {   // o que aparece do save: nos cartões dos slots e na janela de importar/exportar
    const MAPA_FASE = { vilarejo: 'floresta', masmorra: 'floresta', vilasol: 'sonho', estrelas: 'sonho', reino: 'sonho', escola: 'centro', pizzaria: 'centro', fita: 'arvore', arquivo: 'arvore', conexao: 'arvore', juizo: 'arvore', ruinas: 'arvore' };
    const i = FASE_ORDER.indexOf(MAPA_FASE[sv.fase] || sv.fase), f = sv.flags || {}, c = sv.clues || {};
    return { fase: sv.fase, nome: NOMES[sv.fase] || sv.fase, cap: i >= 0 ? i + 1 : 0, total: FASE_ORDER.length, pct: i >= 0 ? Math.round((i + 1) / FASE_ORDER.length * 100) : 0,
      penas: sv.penas || 0, pistas: ['recorte', 'diario', 'colorir'].filter(k => c[k]).length, t: f.t || 0, data: sv.t || 0, ferro: !!f.ferro, dif: f.ferro ? '' : (DIFS[f.modo] || {}).nome || '' };
}
function atualizaCont() {
  const o = slotsInfo().filter(s => !s.vazio); $('mCont').classList.toggle('hidden', !o.length);
  if (o.length) $('mCont').querySelector('small').textContent = o.length === 1 ? o[0].nome : o.length + ' campanhas salvas';
}
// modo: 'cont' (continua o slot), 'novo' (slot vazio) ou 'sobrescrever' (o pedido de confirmação já foi feito na tela de slots)
function escolheSlot(n, modo, dif) {
  if (!(n >= 1 && n <= N_SLOTS) || starting) return false;
  const ocupado = !!readSaveN(n);
  if (modo === 'cont' && !ocupado) return false;
  if (modo === 'cont' && !E.juizoVai) { const a = SLOT; setSlot(n); if (noJuizo()) { E.juizoNoMenu = true; E.irInicio(); applyOpt(); return true; } setSlot(a); }
  if (modo === 'novo' && ocupado) return false;   // nunca apaga sem passar por 'sobrescrever'
  setSlot(n); SAVE0 = readSave();
  begin(modo === 'cont', dif);
  return true;
}
function continuarMenu() {
  const o = slotsInfo().filter(s => !s.vazio);
  if (o.length === 1) escolheSlot(o[0].n, 'cont');
  else if (o.length > 1) { show('start'); E.somaSlots ? E.somaSlots('cont') : begin(true); }
}
let starting = false;
async function begin(cont, dif) {   // dif: 'facil' | 'normal' | 'dificil' | 'pesadelo' | 'ferro', escolhida ao criar a campanha
  if (starting) return; starting = true;
  initAudio(); AC.resume();
  show(null); $('loading').classList.remove('hidden');
  if (!IS_TOUCH) lock();
  if (cont && SAVE0) {
    state.noticed = SAVE0.noticed || 0; state.clues = SAVE0.clues || {}; state.penas = SAVE0.penas || 0; state.flags = SAVE0.flags || {};
    resumePos = ['vilasol', 'estrelas', 'reino'].includes(SAVE0.fase) ? null : SAVE0.fase === 'avenida' && SAVE0.av !== 2 ? posAntiga(SAVE0.pos) : SAVE0.pos; load(SAVE0.fase);   // save antigo de um sonho começa o sonho novo do início
  } else if (SAVE0) { E.clearSave(); load(L.id); }
  if (!cont && !REPLAY && dif) {   // a dificuldade vale pra campanha inteira, desde o começo. Alma de Ferro é sempre no Pesadelo
    if (dif === 'ferro') state.flags.ferro = 1; state.flags.modo = dif === 'ferro' ? 'pesadelo' : DIFS[dif] ? dif : 'normal';
    if (state.flags.modo === 'pesadelo') load(L.id);   // monta a sala de novo, já de noite
  }
  await Promise.race([Promise.all([loadVoices(), loadSfx(['fiufiu', 'jumpscare']), window.PX_PRONTO]), new Promise(r => setTimeout(r, 8000))]);
  setMusic(null);
  loadSfx(['trilha', 'musica']).then(() => { if (!state.ended) levelMusic(); });   // a trilha toca em loop o jogo inteiro
  startAmb();
  $('loading').classList.add('hidden');
  if (!E.META.corpo && E.criarPersonagem && !REPLAY) await E.criarPersonagem();
  if (cont && SAVE0 && !(SAVE0.flags || {}).t) state.flags.semRecorde = true;
  state.started = true; if (!IS_TOUCH) lock();
  E.sr.sair(); E.sr.entrou(E.faseId(), !(cont && SAVE0 && SAVE0.pos));
  E.save(cont && SAVE0 && SAVE0.pos ? { pos: SAVE0.pos } : {});
  if (E.ferroConfere()) return;
  if (!REPLAY && !state.clubex) { if (E.totalMoedas() >= 40) E.conquista('moedas'); if (E.ovosAchados() >= OVOS_TOTAL) E.conquista('segredos'); }
  chega(!!(cont && SAVE0 && SAVE0.pos));
  setTimeout(() => { E.tutorialBasico && E.tutorialBasico(); E.pesadeloAviso && setTimeout(() => { if (!state.noteOpen && !state.cine && !state.dlg) E.pesadeloAviso(); }, 6000); }, 2500);
}
// pausa: continuar, opções, menu principal
function resume() { AC && AC.resume(); $('pause').classList.add('hidden'); $('opts').classList.add('hidden'); state.paused = false; applyOpt(); if (!IS_TOUCH) lock(); }
$('pCont').addEventListener('click', resume);
$('pOpt').addEventListener('click', () => openOpts('pause'));
$('pMenu').addEventListener('click', () => { E.save(); voltarMenu(); });
new MutationObserver(() => applyOpt()).observe($('pause'), { attributes: true, attributeFilter: ['class'] });
applyOpt();
$('note').addEventListener('click', () => closeNote());

/* ============ celular: joystick, arrastar para olhar, botões ============ */
const IS_TOUCH = params.has('touch') || matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
const touch = { stick: null, run: false, moveId: null, lookId: null, ox: 0, oy: 0, lx: 0, ly: 0, t0: 0, moved: 0 };
E.isTouch = IS_TOUCH;
if (IS_TOUCH) {
  document.body.classList.add('touch');
  const stickEl = $('stick'), knob = stickEl.firstElementChild, R0 = 46;
  const find = (list, id) => { for (const t of list) if (t.identifier === id) return t; return null; };
  $('tzMove').addEventListener('touchstart', e => {
    e.preventDefault(); const t = e.changedTouches[0]; if (touch.moveId !== null) return;
    touch.moveId = t.identifier; touch.ox = t.clientX; touch.oy = t.clientY; touch.stick = { x: 0, y: 0 };
    stickEl.style.display = 'block'; stickEl.style.left = t.clientX + 'px'; stickEl.style.top = t.clientY + 'px'; knob.style.transform = '';
  }, { passive: false });
  $('tzLook').addEventListener('touchstart', e => {
    e.preventDefault(); const t = e.changedTouches[0]; if (touch.lookId !== null) return;
    touch.lookId = t.identifier; touch.lx = t.clientX; touch.ly = t.clientY; touch.t0 = performance.now(); touch.moved = 0;
  }, { passive: false });
  addEventListener('touchmove', e => {
    const m = find(e.changedTouches, touch.moveId);
    if (m) {
      let dx = m.clientX - touch.ox, dy = m.clientY - touch.oy; const d = Math.hypot(dx, dy);
      if (d > R0) { dx *= R0 / d; dy *= R0 / d; }
      touch.stick = { x: dx / R0, y: dy / R0 }; knob.style.transform = `translate(${dx}px,${dy}px)`;
    }
    const k = find(e.changedTouches, touch.lookId);
    if (k && state.started && !state.noteOpen && !state.ended) {
      const dx = k.clientX - touch.lx, dy = k.clientY - touch.ly; touch.lx = k.clientX; touch.ly = k.clientY;
      touch.moved += Math.abs(dx) + Math.abs(dy);
      player.yaw -= dx * .0065 * OPT.sens; player.pitch = Math.max(-1.35, Math.min(1.35, player.pitch - dy * .0065 * OPT.sens));
    }
  }, { passive: true });
  const end = e => {
    if (find(e.changedTouches, touch.moveId)) { touch.moveId = null; touch.stick = null; stickEl.style.display = 'none'; }
    if (find(e.changedTouches, touch.lookId)) {
      touch.lookId = null;
      if (touch.moved < 12 && performance.now() - touch.t0 < 300) { if (state.dlg) E.dlgNext(); else if (state.noteOpen) closeNote(); else doInteract(); }   // toque rápido = interagir
    }
  };
  addEventListener('touchend', end); addEventListener('touchcancel', end);
  const btn = (id, fn) => $(id).addEventListener('touchstart', e => { e.preventDefault(); e.stopPropagation(); fn(); }, { passive: false });
  btn('bAct', () => { if (state.exerc) E.sairExerc(); else if (state.dlg) E.dlgNext(); else if (state.noteOpen) closeNote(); else doInteract(true); });
  btn('bHint', () => hint());
  btn('bRun', () => { touch.run = !touch.run; $('bRun').classList.toggle('on', touch.run); });
  btn('bPause', () => { state.paused = true; $('pause').classList.remove('hidden'); });
  btn('bCam', () => E.trocaCamera && E.trocaCamera());
  btn('bCap', () => L.onCap && L.onCap());
  btn('bInv', () => E.abrirInventario && E.abrirInventario());
  $('choice').addEventListener('click', e => {
    const opts = [...document.querySelectorAll('#choice .opt')], i = opts.indexOf(e.target.closest('.opt'));
    if (i >= 0) pick(i);
  });
}
function updateTouchUI() {
  if (!IS_TOUCH) return;
  const playing = state.started && !state.paused && !state.ended && !state.noteOpen && !state.dead;
  $('touch').classList.toggle('hidden', false);
  $('touch').classList.toggle('off', !playing);
  $('touch').classList.toggle('choosing', !!state.choosing);
  $('rotate').classList.toggle('hidden', innerWidth >= innerHeight);
  $('bCap').style.display = L && L.onCap && L.temBone && L.temBone() ? '' : 'none';
  if (!playing && touch.stick) { touch.stick = null; touch.moveId = null; $('stick').style.display = 'none'; }
}

/* ============ interação ============ */
const ray = new THREE.Raycaster();
const center = new THREE.Vector2(0, 0);
let target = null;
function findTarget() {
  ray.far = L.reach || 1.9;
  if (E.third && E.third()) ray.set(tmpB.set(player.pos.x, player.camY, player.pos.z), E.dirOlhar(tmpA));   // 3ª pessoa: mira de onde você olha
  else ray.setFromCamera(center, camera);
  const hits = ray.intersectObjects([...L.occluders, ...L.interactables], true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.it) o = o.parent;
    return o || null;
  }
  return null;
}
function doInteract(key) {
  if (!state.started || state.paused || state.ended || state.trans || state.cine) return;
  if (target) { if (E.gesto && target.userData.it.label()) E.gesto('pega'); target.userData.it.act(); }
  else if (key && L.onEmpty) L.onEmpty();   // apertar sem mirar em nada (ex.: descer do patinete)
}
E.temAlvo = () => !!(target && target.userData.it.label());   // tem alguma coisa pra usar na mira? (o A do controle decide entre usar e pular)
// está olhando para este ponto, sem parede no meio?
E.looking = (p, minDot = .96) => {
  tmpB.copy(p).sub(camera.position); const dist = tmpB.length(); tmpB.normalize();
  if (tmpB.dot(fwd) < minDot) return false;
  ray.far = dist; ray.set(camera.position, tmpB);
  return ray.intersectObjects(L.occluders, false).length === 0;
};

/* ============ fases ============ */
function startAmb() {
  if (!AC || !L || L.bus) return;
  L.bus = AC.createGain(); L.bus.gain.value = 0; L.bus.connect(master);
  L.bus.gain.setTargetAtTime(1, AC.currentTime, .4); espaco.liga(L, AC, master);
  L.ambience && L.ambience(L.bus);
}
const HIST = {
  casa: [12, 'O Arquivo Passarex guarda fitas de quem viu o pássaro. Esta é a de número mil trezentos e sessenta e sete.'],
  colinas: [6, 'Quem assiste a fita entra nela. Os relatos de Naviraí falam de um pássaro com rosto de gente, que só assobia.'],
  amarelas: [6, 'Sessenta e sete relatos. Todos falam de corredores amarelos, de um zumbido e de um assobio no fim.'],
  sonho: [9, 'Atrás da porta do arco-íris não tinha sala nenhuma. Os relatos chamam isto de os lugares que a fita sonha.'],
  brinquedo: [9, 'Cada porta leva a uma lembrança. Uma delas leva até ele.'],
  upperflags: [6, 'A Calçada Sagrada. Dizem que os tênis escolhem quem merece pisar nela. Ninguém ousa tocar.'],
  bicho: [6, 'O arquivo do Bicho que Sabe. Todas as respostas estão aqui. Falta uma pasta.'],
  navio: [12, 'Antes de Naviraí, antes de tudo: o pássaro já mostrava o caminho. O Douradex foi o primeiro a confiar nele.'],
  salabranca: [6, 'Entre um registro e outro, a fita grava esta sala. Ninguém sabe de quem é o computador.'],
  avenida: [13, 'Naviraí, Mato Grosso do Sul. Foi aqui que os relatos começaram. Depois que escurece, nada de área aberta.'],
  centro: [6, 'Ele se alimenta do susto. Quanto mais você olha pra ele, mais ele te nota.'],
  floresta: [2, 'A floresta do curta. O Mago e o Macaco sabem como enfrentar o pássaro.'],
  matagale: [3, 'Matagalé, em Acerolândia. Os Acerolitos moram aqui. Faz três noites que eles não dormem.'],
  arvore: [3, 'A árvore do Passarex. Ela não aparece em mapa nenhum. Quem entra, anda devagar.'],
  luta: [2, 'Para encarar o Passarex, é preciso aura. E goiabas.'],
  apoc: [16, 'Ele caiu. Mas ainda respira. Só o café de Naviraí faz o soro.'],
  portoes: [12, 'O Clubex. Uma Confraria que só abre os portões pra quem tem aura.'],
};
function capituloAtual() {
  if ((L.id === 'casa' && state.flags.final) || (L.id === 'centro' && (state.flags.centro || {}).fim) || L.id === 'conexao' || L.id === 'juizo') return null;
  if (L.naAvenida) return 'avenida';
  if (L.id === 'centro') { const st = (state.flags.centro || {}).st || 0; return (st >= 3 && (state.flags.centro || {}).alt) ? 'volta' : st >= 3 ? 'apoc' : st >= 2 ? 'luta' : 'centro'; }
  return L.id;
}
function capituloEntra() {
  if (state.clubex) return;
  const id = capituloAtual(); if (!id || state.ultimoCap === id) return;
  state.ultimoCap = id;
  const i = CAPS.findIndex(c => c.id === id); if (i < 0) return;
  setTimeout(() => E.capCard && E.capCard(i + 1, CAPS[i].nome), 300);
  const h = id === 'amarelas' && !L.salaAmarela ? null : HIST[id];   // v1.19.0: a narração dos "corredores amarelos" só vale no ambiente que é mesmo amarelo
  if (h) E.later(h[0], () => { if (!state.dlg) E.voice('n_cap_' + id, h[1], 'nar'); });
}
// libera da GPU tudo que a fase deixou. Texturas/materiais que outra fase reaproveita voltam sozinhos na próxima renderização.
function liberaFase(grupo) {
  const mats = new Set(), texs = new Set();
  grupo.traverse(o => {
    if (o.geometry) o.geometry.dispose();
    if (o.shadow && o.shadow.map) o.shadow.map.dispose();
    const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => mats.add(x));
  });
  mats.forEach(m => { for (const k in m) { const v = m[k]; if (v && v.isTexture) texs.add(v); } m.dispose(); });
  texs.forEach(t => t.dispose());
}
// esquenta a fase nova enquanto a tela ainda está preta: compila os shaders sem travar (compileAsync) e sobe as texturas aos poucos.
// A transição segura o preto até ficar pronto (ou 3 s), em vez de congelar em cima da imagem.
function aquecerFase() {
  const r = { ok: false, ate: performance.now() + 3000 }, lista = new Set();
  L.group.traverse(o => { const m = o.material; if (m) (Array.isArray(m) ? m : [m]).forEach(x => { if (x.map) lista.add(x.map); }); });
  const fila = [...lista]; let i = 0, comp = false;
  const passo = () => {
    const t0 = performance.now();
    while (i < fila.length && performance.now() - t0 < 5) { try { renderer.initTexture(fila[i]); } catch (e) {} i++; }
    if (i < fila.length) setTimeout(passo, 0); else if (comp) r.ok = true;
  };
  try { renderer.compileAsync(scene, camera).then(() => { comp = true; if (i >= fila.length) r.ok = true; }, () => { comp = true; if (i >= fila.length) r.ok = true; }); } catch (e) { comp = true; }
  passo();
  return r;
}
function load(id) {
  state.prevId = L ? L.id : null;
  { const q = state.flags.centro; if (q && q.mata === 5 && (q.st || 0) === 1) q.st = 2; }   // v1.7.0: saiu da árvore = a luta já está aberta, com ou sem o boné devolvido (vale para saves antigos)
  E.dlgFechar && E.dlgFechar();
  // nada da fase anterior continua soando: vozes, sons avulsos e músicas especiais
  E.falaPara(); cortaVoz(); SOLTOS.forEach(s => { try { s.stop(); } catch (e) {} }); SOLTOS.clear(); MUS.cala.clear();
  E.diario && E.diario.entrouFase(id);   // v2.19: cada lugar novo vira uma página do diário
  if (L && state.started && E.faseId() !== id && !state.clubex) markDone(E.faseId());
  if (FASES[id] && ['casa', 'colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida', 'floresta', 'matagale', 'arvore', 'portoes'].includes(id) && !(id === 'casa' && state.flags.final)) E.marcaCap && E.marcaCap(id);
  const naAvenida = id === 'avenida'; if (naAvenida) id = 'centro';
  if (L) {
    L.exit && L.exit(); TEMA = null;   // tema de batalha não atravessa a troca de fase (levelMusic de lá assume)
    scene.remove(L.group);
    liberaFase(L.group);   // v2.20: libera também materiais, texturas e sombras (antes só a geometria: a memória da placa de vídeo só crescia a cada fase)
    if (L.bus) { const b = L.bus; b.gain.setTargetAtTime(0, AC.currentTime, .25); setTimeout(() => b.disconnect(), 2500); }
  }
  postU.suga.value.z = 0; E.corpoCena = null;
  if (guide) { scene.remove(guide.sp); guide = null; }
  $('toast').classList.remove('on'); toastT = 0; $('sub').innerHTML = ''; subT = 0;
  L = E.L = {
    id, naAvenida, group: new THREE.Group(), colliders: [], circles: [], occluders: [], interactables: [], triggers: [],
    billboards: [], events: [], t: 0, rect: { x0: -3, x1: 3, z0: -3, z1: 3 }, eye: 1.58, speed: 1.5,
    floor: 'wood', reach: 1.9, spawn: { x: 0, z: 0, yaw: 0 }
  };
  scene.add(L.group);
  scene.fog = null; scene.background = new THREE.Color(0); camera.far = 90;
  FASES[id].build(E, L);
  if (state.clubex && id !== 'clubex' && id !== 'masmorra') explorarFase(E, L);
  if (!['clubex', 'amarelas', 'upperflags', 'bicho', 'fita', 'arquivo', 'masmorra', 'juizo'].includes(id) && !state.flags.final && !(E.pesadelo && E.pesadelo() && OPT.natal !== 'sim')) try { decorarNatal(E, L); } catch (e) { console.error('natal ' + id, e); }
  // chão em camadas (rua, calçada, caminho, tapete...) piscava: cada camada plana perto do chão ganha um "empurrão" de profundidade
  L.group.updateMatrixWorld(true);
  const up = new THREE.Vector3(), nq = new THREE.Quaternion();
  L.group.traverse(o => {
    if (!o.isMesh || !o.geometry || Array.isArray(o.material) || !/Plane|Circle|Ring/.test(o.geometry.type)) return;
    o.getWorldQuaternion(nq); up.set(0, 0, 1).applyQuaternion(nq);
    const y = o.getWorldPosition(new THREE.Vector3()).y - (L.ground ? L.ground(o.position.x, o.position.z) : 0);
    if (up.y < .95 || y > .4 || y < -.05) return;
    const lvl = 1 + Math.round(y * 50);
    const orig = o.material; o.material = orig.clone(); o.material.onBeforeCompile = orig.onBeforeCompile; o.material.customProgramCacheKey = orig.customProgramCacheKey; o.material.polygonOffset = true; o.material.polygonOffsetFactor = -lvl; o.material.polygonOffsetUnits = -lvl * 4;
  });
  camera.updateProjectionMatrix();
  if (E.pesadeloFase) try { E.pesadeloFase(L); } catch (e) { console.error('pesadelo ' + id, e); }
  E.ps1.fase(L); E.grafico && E.grafico.fase(L); E.pixel.fase(L); E.otimiza && E.otimiza.fase(L);
  if (state.started && E.sr && !state.clubex) E.sr.entrou(E.faseId(), !resumePos);
  player.pos.set(L.spawn.x, 0, L.spawn.z); player.yaw = L.spawn.yaw || 0; player.pitch = L.spawn.pitch || 0;
  if (resumePos) { if (!L.semRetoma && !blocked(resumePos.x, resumePos.z)) { player.pos.set(resumePos.x, 0, resumePos.z); player.yaw = resumePos.yaw || 0; } resumePos = null; }   // v1.5.0: mapa mudou e o lugar salvo virou parede? começa do ponto da fase
  player.camY = E.ground(player.pos.x, player.pos.z) + L.eye;
  if (AC) startAmb();
  if (state.started) { E.save(); levelMusic(); chega(); }
}
// v1.19.0: quem chega numa fase pela primeira vez na campanha (ou começa um capítulo) cai de um portal no céu (fases/portal.js). O resto da chegada espera a cena acabar
function chega(retoma) {
  const de = L, segue = () => { if (L !== de) return; L.enter && L.enter(); capituloEntra(); };
  if (retoma || !entradaPortal(E, L, E.faseId(), segue)) segue();
}
// v1.13: saiu da avenida andando e pisou na praça. Mesmo mapa, sem troca de tela: só o que a troca de fase fazia por fora
E.chegouNoCentro = () => {
  if (!state.clubex) markDone('avenida');
  if (REPLAY && CAP0 && CAP0.id === 'avenida') CAP0 = CAPS.find(c => c.id === 'centro');   // repetindo o capítulo da avenida: segue no do centro
  E.marcaCap('centro'); E.diario && E.diario.entrouFase('centro'); if (E.sr && !state.clubex) E.sr.entrou('centro', true);
  E.save(); levelMusic(); capituloEntra();
};
E.goTo = id => {
  if (REPLAY && L && !state.clubex) {
    const Q = state.flags.centro || {};
    const segue = CAP0 && ((CAP0.id === 'floresta' && id === 'centro' && (Q.st || 0) < 2) || (CAP0.id === 'floresta' && id === 'floresta') || (['floresta', 'vilarejo', 'masmorra'].includes(id) && ['floresta', 'vilarejo', 'masmorra'].includes(L.id)) || (['matagale', 'arvore'].includes(CAP0.id) && ['matagale', 'arvore'].includes(id)) || (id === L.id && !(CAP0.id === 'luta' && Q.st >= 3)) || (CAP0.id === 'apoc' && ['floresta', 'centro', 'ilha', 'ruinas'].includes(id)) || (CAP0.id === 'ilha' && id === 'portoes') || (CAP0.id === 'conexao' && id === 'fita'));
    if (!segue && (id !== L.id || CAP0)) { if (!E.sessaoCap()) { fimRepeticao(); return; } if (!state.trans) { E.sr.fimCapitulo(); avisar = true; } }   // v1.18.0: em vez de acabar ali, a sessão segue para a próxima fase
  }
  if (state.trans) { if (state.trans.swapped && L) E.later(.4, () => E.goTo(id)); return; }   // a tela ainda está abrindo: espera e vai (antes o pedido se perdia)
  state.trans = { id, t: 0, swapped: false };
  E.noiseHit(1.4, .3, 3000, master, 'highpass');
};

/* ============ laço ============ */
let last = performance.now(), gameT = 0, quadrosMenu = 0, avisar = false;
// pausado = true: menu aberto numa fase online (Clubex com amigos). O mundo segue (partida, rede, física),
// só o SEU boneco fica parado e sem atirar, como em jogo online de verdade.
function update(dt, pausado = false) {
  gameT += dt; L.t += dt; quadroN++; espaco.tick(L, player.pos);
  const tr = state.trans;
  if (tr) {
    tr.t += dt;
    postU.fade.value = tr.t < .7 ? tr.t / .7 : Math.max(0, 1 - (tr.t - .9) / .9);
    if (!tr.swapped && tr.t >= .75) { tr.swapped = true; load(tr.id); tr.prep = aquecerFase(); }
    if (tr.prep && !tr.prep.ok && performance.now() < tr.prep.ate) tr.t = Math.min(tr.t, .85);   // segura no preto até a fase nova estar pronta pra desenhar
    if (tr.t > 1.8) { state.trans = null; postU.fade.value = 0; if (avisar) { avisar = false; CAP0 = CAPS.find(c => c.id === capituloAtual()) || CAP0; avisaCapitulos(); } }
  }
  if (!pausado && !state.noteOpen && !state.dlg && !state.exerc && !state.cine && !(tr && tr.t < .9) && !state.ended && !state.dead) move(dt);
  updateScare(dt);
  duckMusic();
  const p = player.pos;
  const gy = (L.vert ? L.vert.y : E.ground(p.x, p.z)) + L.eye;
  player.camY += (gy - player.camY) * Math.min(1, dt * (L.vert ? 40 : 12));
  // correndo: a câmera balança bem mais (sobe e desce, vai de um lado pro outro, inclina) e o campo de visão abre um pouco
  const rk = player.runK = (player.runK || 0) + ((player.run ? 1 : 0) - (player.runK || 0)) * Math.min(1, dt * 6);
  const bal = OPT.balanco ? 1 : 0, lado = Math.cos(player.bob * .5) * rk * .06 * bal;
  camera.position.set(p.x + Math.cos(player.yaw) * lado, player.camY + Math.sin(player.bob) * (.022 + rk * .055) * bal, p.z - Math.sin(player.yaw) * lado);
  camera.rotation.set(player.pitch - Math.abs(Math.sin(player.bob)) * rk * .012 * bal, player.yaw, (L.roll || 0) * (L.shake > 0 ? E.calma() : 1) + Math.sin(player.bob * .5) * rk * .028 * bal);
  const fovAlvo = 62 + rk * 7 * bal; if (Math.abs(camera.fov - fovAlvo) > .05) { camera.fov = fovAlvo; camera.updateProjectionMatrix(); }
  camera.getWorldDirection(fwd);
  E.cameraTerceira && E.cameraTerceira();
  E.extrasTick && E.extrasTick(dt); E.pesadeloTick && E.pesadeloTick(dt); E.folegoTick(dt);
  E.netTick && E.netTick(dt);

  E.viraPlacas();
  for (const t of L.triggers) if (!t.done && t.test(p)) { t.fn(); if (t.once) t.done = true; }
  for (let i = L.events.length - 1; i >= 0; i--) if (L.t >= L.events[i].at) { const ev = L.events.splice(i, 1)[0]; ev.fn(); }
  // um erro numa fase não pode congelar o jogo: registra uma vez e segue desenhando
  if (MUS.proc) MUS.proc.intens(L.musicaK ? L.musicaK() : 0);   // v2.21: a camada de perseguição da trilha entra só com o volume (sem corte)
  try { L.update && L.update(dt); } catch (e) { if (!L.erroLogado) { L.erroLogado = true; console.error('fase ' + L.id, e); } }
  try { L.natal && L.natal(dt); } catch (e) { L.natal = null; console.error('natal', e); }
  if (state.cine) { E.cenaTick(dt); camera.getWorldDirection(fwd); E.viraPlacas(); }   // cutscene: a câmera é da cena (cena.js)
  else E.idleCam && E.idleCam.tick(dt);   // v2.20: câmera de cinema quando você fica parado (idlecam.js)
  updateGuide(dt);

  if (state.choosing) {
    const c = state.choosing; c.t -= dt;
    document.querySelectorAll('#choice .bar i, #tchoice .bar i').forEach(bar => { bar.style.width = Math.max(0, c.t / c.T * 100) + '%'; });
    if (c.t <= 0) pick(c.def);
  }
  if (subT > 0) { subT -= dt; if (subT <= 0) $('sub').innerHTML = ''; }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('on'); }
  if (hintCd > 0) hintCd -= dt;
  if (savedT > 0) { savedT -= dt; if (savedT <= 0) $('saved').classList.remove('on'); }
  $('tr').textContent = L.clock ? L.clock(gameT) : `23:${String(Math.min(59, 41 + Math.floor(gameT / 45))).padStart(2, '0')}`;

  target = findTarget();
  const label = target ? target.userData.it.label() : '';
  { const pr = $('prompt'), dedo = IS_TOUCH && !document.body.classList.contains('padLigado'), k = (dedo ? 't' : 'p') + label; if (pr.dataset.k !== k) { pr.dataset.k = k; pr.textContent = label.replace('[E]', dedo ? '' : '[E]').trim(); if (dedo && label.startsWith('[E]')) pr.insertAdjacentHTML('afterbegin', pxImg('mao', 22) + ' '); } }
  $('cross').classList.toggle('on', label.startsWith('[E]'));

  postU.pull.value = L.pull || 0;
  postU.red.value = L.red || 0;
  if (E.glitchCena > 0) E.glitchCena = Math.max(0, E.glitchCena - dt * 1.6);   // interferência pedida por uma cena (portal.js, casa.js): some sozinha
  postU.glitch.value = Math.max(L.glitch || 0, E.glitchCena || 0, (L.pull || 0) * .5) * E.calma();

  if (!$('debug').classList.contains('hidden'))
    $('debug').textContent = `${L.id} · notou ${state.noticed}/5 · pistas ${Object.keys(state.clues).length} · penas ${state.penas}/3 · x ${p.x.toFixed(1)} z ${p.z.toFixed(1)}`;
}
// o mundo anda se o jogo está rolando, ou se está pausado numa fase online que não pode parar (Clubex com amigos)
const rodaMundo = () => state.started && !state.ended && (!state.paused || !!(L.semPausa && L.semPausa()));
function frame(now) {
  if (!L) { last = now; requestAnimationFrame(frame); return; }   // primeira fase ainda esperando a imagem do Passarex
  const real = Math.min(1, Math.max(0, (now - last) / 1000));
  const dt = Math.min(.05, real); last = now;
  E.sr && E.sr.tick(real);
  E.grafico && E.grafico.tick(player.pos, real); E.ps1.tick(real);
  postU.time.value = now / 1000;
  updateTouchUI(); E.ferroTick(); E.padTick && E.padTick(dt);
  if (rodaMundo()) update(dt, state.paused);
  else if (!state.started) {
    camera.position.set(player.pos.x, player.camY, player.pos.z); camera.rotation.set(player.pitch, player.yaw, 0);
    camera.getWorldDirection(fwd);
    L.idle && L.idle(now / 1000);
    L.natal && L.natal(dt);
  } else E.idleFimJa && E.idleFimJa();   // pausado: a câmera de cinema não fica ligada por trás do menu
  if (state.started || !$('start').classList.contains('soma') || $('start').classList.contains('hidden') || quadrosMenu++ < 4) {   // atrás da tela inicial (opaca) só os primeiros quadros, que já preparam a primeira fase
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  }
  requestAnimationFrame(frame);
}

E.render = { renderer, scene, camera, rt, postScene, postCam, postU, atmosfera };
instalarDesafio(E, { state, OPT, nomes: NOMES, repetindo: () => REPLAY });
criaPs1(E, { OPT, snapU, rt });
instalarGrafico(E, { renderer, rt, snapU, postU, OPT, toque: IS_TOUCH, atmosfera });
instalarOtimiza(E, { renderer, scene, OPT });
instalarFoto(E, { state, player, nomes: NOMES });
instalarExtras(E);
instalarPesadelo(E, { state });
instalarEscolhas(E);
instalarFerro(E, { state, repetindo: () => REPLAY, apagaSave: () => { try { localStorage.removeItem(saveKey()); } catch (e) {} SAVE0 = null; }, voltarMenu });
instalarCena(E);
instalarLivros(E);
instalarCoracoes(E);
instalarSaveIO(E, { le: n => { const s = readSaveN(n); if (s) delete s.importado; return s; }, fases: FASES, versao: VERSAO, info: sv => cartaoSave(sv), mudou: () => { SAVE0 = readSave(); atualizaCont(); E.somaSlots && E.somaSlots('cont', true); },
  grava: (n, s) => { try { localStorage.setItem(saveKey(n), JSON.stringify({ ...s, importado: 1 })); return !!readSaveN(n); } catch (e) { return false; } } });
instalarFolego(E, { state });
instalarDiario(E);
instalarIdleCam(E, { state, player, camera, OPT, post: postU });
instalarApoio(E);
instalarNet(E, { state, player, OPT });
instalarExplorar(E);
instalarCursor(E, { state, cv, lock, toque: IS_TOUCH });
if (noJuizo() && !params.has('fase') && !params.has('cap')) E.juizoNoMenu = true;   // recarregou a página no meio do Juízo: o menu continua errado
if (E.somaAtualiza && !$('start').classList.contains('hidden')) E.somaAtualiza();   // a lista nasceu antes do progresso (META/convite) carregar
instalarUI(E, { state, OPT, temSave: () => false,   // NOVO JOGO agora passa pela tela de slots, que pede a confirmação de sobrescrever
  pausar: () => { state.paused = true; document.exitPointerLock && document.exitPointerLock(); $('pause').classList.remove('hidden'); } });
if (REPLAY && CAP0) abreSessao();
if (CAP0) { if (CAP0.Q) state.flags.centro = JSON.parse(JSON.stringify(CAP0.Q)); if (CAP0.flags) Object.assign(state.flags, JSON.parse(JSON.stringify(CAP0.flags))); if (!state.flags.rota) state.flags.rota = 'noite'; }
const startAt = CAP0 ? CAP0.fase : FASES[params.get('fase')] ? params.get('fase') : 'casa';
// a primeira fase só monta depois que a imagem do Passarex está pronta (senão as figurinhas dele ficariam vazias)
// (se a pessoa já entrou em algum lugar antes da imagem ficar pronta — Clubex, capítulo — não carrega a casa por cima)
if (window.PX_OK) load(startAt); else (window.PX_PRONTO || Promise.resolve()).then(() => { if (!L) load(startAt); });
requestAnimationFrame(frame);
if (DEBUG) $('debug').classList.remove('hidden');
instalarTelefone(E, { state, player, camera, OPT, CAPS, NOMES, FASES, resume, irPara, load,
  campanha: save => { localStorage.setItem(saveKey(), JSON.stringify(save)); voltarMenu(); return begin(true); } });
// atalhos para testes
window.G = {
  E, renderer, state, player, load, get L() { return L; },
  // avança o jogo sem depender do requestAnimationFrame (painel escondido)
  step(n = 1, dt = 1 / 30) {
    for (let i = 0; i < n; i++) if (rodaMundo()) update(dt, state.paused);
    renderer.setRenderTarget(rt); renderer.render(scene, camera);
    renderer.setRenderTarget(null); renderer.render(postScene, postCam);
  }
};
instalarGamepad(E, { state, player, keys, touch, OPT, fechaNota: closeNote });   // v1.0: controles Xbox, PlayStation e genéricos
