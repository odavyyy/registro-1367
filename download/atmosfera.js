// ATMOSFERA (v1.3.0) · a imagem dos gráficos REALISTA: ar iluminado pelas lâmpadas, sombra de contato, névoa rasteira,
// chão molhado que reflete e brilho de verdade. A FITA PS1 não passa por aqui: continua como sempre foi.
//
// Tudo roda sozinho antes do pós-processamento (onBeforeRender do quadro final, como o Reflector do three.js), então quem
// desenha com E.render.rt + E.render.postScene (modo foto, testes) ganha a mesma imagem sem mudar nada.
//
// Passos: ar (1/2 da resolução: rgb = luz no ar + névoa, a = sombra de contato) → borrão que respeita a profundidade
//         poça (1/2, só onde o chão é molhado) · brilho (5 níveis, desce e sobe)
import * as THREE from 'three';

// O clima de cada lugar. ar: quanto a lâmpada acende o ar · nevoa: névoa rasteira · cor da névoa · molhado: chão que reflete
// ao: sombra de contato · brilho/limiar: o que vaza de luz e a partir de quanto · frio: tom das sombras
const BASE = { ar: .008, nevoa: 0, corNevoa: 0x8a94b8, molhado: 0, ao: .8, brilho: .6, limiar: .65, frio: [0, 0, 0] };
const CLARO = { ar: 0, ao: .55, brilho: .22, limiar: 1.02 };   // lugares claros: o branco não pode estourar
const CLIMA = {
  casa: { ar: .003, brilho: .55, frio: [0, .0006, .003] },
  colinas: CLARO, brinquedo: CLARO, portoes: { ...CLARO, brilho: .3 }, clubex: { ...CLARO, ao: .4 }, salabranca: { ...CLARO, brilho: .3 },
  amarelas: { ar: 0, ao: .95, brilho: .35, limiar: .9 },
  sonho: { ar: .008, brilho: .4, limiar: .66, nevoa: .25, corNevoa: 0x4a3f8a },
  upperflags: { ar: .006, brilho: .6, limiar: .74, nevoa: .16, corNevoa: 0xd87aa8 },
  bicho: { ar: .0035, brilho: .6, frio: [0, .002, .001] },
  navio: { ar: 0, brilho: .35, limiar: .95, molhado: .16 },
  ilha: { ar: 0, brilho: .35, limiar: .95 },
  avenida: { ar: .0085, brilho: .6, nevoa: .34, corNevoa: 0x5a6699, molhado: .85, frio: [0, .0012, .005] },
  centro: { ar: .0045, brilho: .55, nevoa: .26, corNevoa: 0x5a6699, molhado: .6, frio: [0, .001, .004] },
  vilarejo: { ar: .005, brilho: .65, limiar: .68, nevoa: .3, corNevoa: 0x5a48a8 },
  masmorra: { ar: .006, brilho: .6, limiar: .7, nevoa: .12, corNevoa: 0x4a3a68, ao: .9 },
  floresta: { ar: .006, brilho: .7, limiar: .66, nevoa: .34, corNevoa: 0x6a4cc0 },
  matagale: { ar: 0.009, brilho: .55, nevoa: .5, corNevoa: 0x3f7a62, frio: [0, .0016, .0012] },
  arvore: { ar: 0.011, brilho: .5, nevoa: .3, corNevoa: 0x5a4030, ao: .95 },
  escola: { ar: 0.009, molhado: .22, frio: [0, .001, .003] },
  pizzaria: { ar: 0.007 }, fita: { ar: 0.01, brilho: .7 }, conexao: { ar: 0, ao: .5, brilho: .45, limiar: .8, frio: [0, .002, .003] }, ruinas: { ar: .0022, brilho: .5, limiar: .86, nevoa: .3, corNevoa: 0x4a5270, molhado: .12, frio: [0, .001, .004] }, arquivo: { ar: 0.013, nevoa: .3, corNevoa: 0x4a5a80, molhado: .3 },
};
const N_LUZ = 8;

const VS = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }';
const COMUM = `
  precision highp float; varying vec2 vUv;
  uniform sampler2D tDepth; uniform mat4 uPI, uP, uVI; uniform vec2 uPx; uniform float time;
  float ruido(vec2 p){ return fract(52.9829189 * fract(dot(floor(p), vec2(.06711056, .00583715)))); }
  float h2(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  float vn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(h2(i), h2(i+vec2(1,0)), f.x), mix(h2(i+vec2(0,1)), h2(i+vec2(1,1)), f.x), f.y); }
  vec3 pos(vec2 uv){ float d = texture2D(tDepth, uv).r; vec4 p = uPI * vec4(vec3(uv, d) * 2. - 1., 1.); return p.xyz / p.w; }
  vec3 normal(vec2 uv, vec3 p){   // do lado que tem menos degrau de profundidade: a borda dos objetos não vira risco
    vec3 r = pos(uv + vec2(uPx.x, 0.)) - p, l = p - pos(uv - vec2(uPx.x, 0.)), u = pos(uv + vec2(0., uPx.y)) - p, d = p - pos(uv - vec2(0., uPx.y));
    return normalize(cross(abs(r.z) < abs(l.z) ? r : l, abs(u.z) < abs(d.z) ? u : d));
  }`;

const FS_AR = COMUM + `
  uniform vec4 uLP[${N_LUZ}]; uniform vec3 uLC[${N_LUZ}]; uniform float uAr, uNevoa, uAo, uFar, uChao; uniform vec3 uCor;
  vec2 noPonto(vec2 uv){ return (floor(uv / uPx) + .5) * uPx; }   // meio do pixel da profundidade: sem isso a parede lisa ganha listras
  void main(){
    vec2 uv0 = noPonto(vUv + uPx * .25); vec3 p = pos(uv0); float dist = length(p); vec3 dir = p / dist; float ceu = step(uFar * .985, -p.z);
    float rnd = ruido(gl_FragCoord.xy);
    // sombra de contato: cantos, pés de móvel, batentes
    float ao = 1.;
    if (uAo > 0. && ceu < .5 && dist < 26.) {
      vec3 n = normal(uv0, p); float R = .6, soma = 0., rp = clamp(R * uP[1][1] * .5 / -p.z, .008, .16);
      for (int i = 0; i < 9; i++) {
        float a = (float(i) + rnd) * 2.39996, k = sqrt((float(i) + .5) / 9.);
        vec2 q = noPonto(uv0 + vec2(cos(a) * uPx.x / uPx.y, sin(a)) * k * rp);
        if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) continue;
        vec3 v = pos(q) - p; float vv = dot(v, v), f = max(R * R - vv, 0.) / (R * R);
        soma += f * f * max((dot(v, n) - .015 - .004 * -p.z) / (sqrt(vv) + .001), 0.);
      }
      ao = clamp(1. - soma * 5.5 / 9. * uAo, 0., 1.); ao = mix(ao, 1., smoothstep(14., 26., dist));
    }
    // luz no ar: a integral exata de uma lâmpada ao longo do raio, até bater em alguma coisa
    vec3 ar = vec3(0.); float t = min(dist, 60.);
    if (uAr > 0.) for (int i = 0; i < ${N_LUZ}; i++) {
      float raio = uLP[i].w; if (raio <= 0.) continue;
      vec3 l = uLP[i].xyz; float b = dot(dir, l), h = sqrt(max(dot(l, l) - b * b, .012));
      float s = (atan((t - b) / h) + atan(b / h)) / h, m = max(1. - h / raio, 0.);
      ar += uLC[i] * s * m * m * m;
    }
    ar *= uAr; ar = ar / (1. + max(ar.r, max(ar.g, ar.b)) * .9);   // perto da lâmpada satura sem virar branco
    // névoa rasteira: poucos passos, com a posição sorteada por pixel (o borrão junta tudo)
    if (uNevoa > 0.) {
      vec3 o = uVI[3].xyz, dw = mat3(uVI) * dir; float fim = min(dist, 24.), passo = fim / 7., d = 0.;
      for (int i = 0; i < 7; i++) {
        vec3 q = o + dw * passo * (float(i) + rnd); float alt = max(q.y - uChao, 0.);
        float n = vn(q.xz * .32 + vec2(time * .06, time * .035)) * .65 + vn(q.xz * .9 - vec2(time * .05, 0.)) * .35;
        d += exp(-alt * 2.3) * smoothstep(.28, .8, n) * passo;
      }
      ar += (uCor * .22 + ar * 1.5) * (1. - exp(-d * uNevoa * .35));
    }
    gl_FragColor = vec4(min(ar, vec3(4.)), ao);
  }`;

const FS_BORRAO = `
  precision highp float; varying vec2 vUv; uniform sampler2D tAr, tDepth; uniform vec2 uTx; uniform vec2 uNF;
  float z(vec2 uv){ float d = texture2D(tDepth, uv).r; return uNF.x * uNF.y / (uNF.y - d * (uNF.y - uNF.x)); }
  void main(){
    float z0 = z(vUv), w = 0.; vec4 s = vec4(0.);
    for (int x = -2; x < 2; x++) for (int y = -2; y < 2; y++) { vec2 q = vUv + (vec2(x, y) + .5) * uTx; float k = exp(-abs(z(q) - z0) / (.04 * z0 + .02)) + 1e-4; s += texture2D(tAr, q) * k; w += k; }
    gl_FragColor = s / w;
  }`;

const FS_POCA = COMUM + `
  uniform sampler2D tCor; uniform float uMolhado, uFar; uniform vec2 uNF;
  void main(){
    gl_FragColor = vec4(0.); vec3 p = pos(vUv); float dist = length(p);
    if (-p.z > uFar * .985 || dist > 34.) return;
    vec3 n = normal(vUv, p), nw = mat3(uVI) * n; if (nw.y < .92) return;
    vec3 w = (uVI * vec4(p, 1.)).xyz;
    float poca = smoothstep(.5, .72, vn(w.xz * .42) * .7 + vn(w.xz * 1.7) * .3), aspero = mix(.05, .006, poca);
    vec2 on = vec2(vn(w.xz * 9. + time * .25), vn(w.zx * 9. - time * .25)) - .5; float rnd = ruido(gl_FragCoord.xy);
    vec3 nn = normalize(mat3(uVI) * n + vec3(on.x, 0., on.y) * aspero * 2.);
    nn = normalize((vec4(nn, 0.) * uVI).xyz);   // mundo → câmera (a inversa de uma rotação é a transposta)
    vec3 v = p / dist, r = reflect(v, nn); if (r.z > .25) return;
    float fres = .1 + .9 * pow(1. - max(dot(-v, nn), 0.), 4.), forca = uMolhado * mix(.38, 1., poca) * fres * smoothstep(34., 20., dist);
    float t = .12 + rnd * .1, dt = .16; vec2 q = vec2(-1.); bool bateu = false;
    for (int i = 0; i < 26; i++) {
      vec3 s = p + r * t; if (s.z > -.12) break;
      vec4 c = uP * vec4(s, 1.); vec2 uv = c.xy / c.w * .5 + .5; if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) break;
      float dz = pos(uv).z - s.z;
      if (dz > 0. && dz < dt * 1.6 + .25) {
        float a = t - dt, b = t; for (int k = 0; k < 4; k++) { float m = (a + b) * .5; vec3 e = p + r * m; vec4 ce = uP * vec4(e, 1.); vec2 ue = ce.xy / ce.w * .5 + .5; if (pos(ue).z > e.z) { b = m; uv = ue; } else a = m; }
        q = uv; bateu = true; break;
      }
      t += dt; dt *= 1.19;
    }
    if (!bateu) return;
    vec2 bd = smoothstep(0., .08, q) * smoothstep(0., .08, 1. - q);
    gl_FragColor = vec4(min(texture2D(tCor, q).rgb, vec3(3.)), clamp(forca * bd.x * bd.y, 0., .9));
  }`;

const FS_DESCE = `
  precision highp float; varying vec2 vUv; uniform sampler2D tCor; uniform vec2 uTx; uniform float uLimiar;
  vec3 a(vec2 o){ vec3 c = min(texture2D(tCor, vUv + o * uTx).rgb, vec3(8.)); if (uLimiar < 0.) return c; float l = max(c.r, max(c.g, c.b)), k = clamp(l - uLimiar + .15, 0., .3); k = max(k * k / .6, l - uLimiar) / max(l, 1e-4); return c * k / (1. + l * k * .35); }
  void main(){ gl_FragColor = vec4((a(vec2(0.)) * 4. + a(vec2(-1., -1.)) + a(vec2(1., -1.)) + a(vec2(-1., 1.)) + a(vec2(1., 1.))) / 8., 1.); }`;
const FS_SOBE = `
  precision highp float; varying vec2 vUv; uniform sampler2D tCor, tMais; uniform vec2 uTx; uniform float uPeso;
  void main(){ vec2 h = uTx * .5; vec3 s = vec3(0.);
    s += texture2D(tCor, vUv + vec2(-h.x * 2., 0.)).rgb + texture2D(tCor, vUv + vec2(h.x * 2., 0.)).rgb + texture2D(tCor, vUv + vec2(0., h.y * 2.)).rgb + texture2D(tCor, vUv - vec2(0., h.y * 2.)).rgb;
    s += (texture2D(tCor, vUv + vec2(-h.x, h.y)).rgb + texture2D(tCor, vUv + h).rgb + texture2D(tCor, vUv + vec2(h.x, -h.y)).rgb + texture2D(tCor, vUv - h).rgb) * 2.;
    gl_FragColor = vec4(texture2D(tMais, vUv).rgb + s / 12. * uPeso, 1.); }`;

export function criaAtmosfera(E, { renderer, rt, camera, postMesh, postU }) {
  const vazio = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); vazio.needsUpdate = true;
  const arNulo = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); arNulo.needsUpdate = true;
  Object.assign(postU, { tAr: { value: arNulo }, tPoca: { value: vazio }, tBrilho: { value: vazio }, uBrilho: { value: 0 }, uFrio: { value: new THREE.Vector3() } });
  const alvo = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
  const ar = alvo(), arB = alvo(), poca = alvo(), pocaB = alvo(), desce = [0, 1, 2, 3, 4].map(alvo), sobe = [0, 1, 2, 3].map(alvo);
  const uCam = { tDepth: { value: null }, uPI: { value: new THREE.Matrix4() }, uP: { value: new THREE.Matrix4() }, uVI: { value: new THREE.Matrix4() }, uPx: { value: new THREE.Vector2() }, time: postU.time, uFar: { value: 90 }, uNF: { value: new THREE.Vector2(.1, 90) } };
  const luzP = Array.from({ length: N_LUZ }, () => new THREE.Vector4()), luzC = Array.from({ length: N_LUZ }, () => new THREE.Vector3());
  const mat = (fs, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  const mAr = mat(FS_AR, { ...uCam, uLP: { value: luzP }, uLC: { value: luzC }, uAr: { value: 0 }, uNevoa: { value: 0 }, uAo: { value: 0 }, uChao: { value: 0 }, uCor: { value: new THREE.Color() } });
  const mBor = mat(FS_BORRAO, { tAr: { value: null }, tDepth: uCam.tDepth, uTx: { value: new THREE.Vector2() }, uNF: uCam.uNF });
  const mPoca = mat(FS_POCA, { ...uCam, tCor: { value: null }, uMolhado: { value: 0 } });
  const mDes = mat(FS_DESCE, { tCor: { value: null }, uTx: { value: new THREE.Vector2() }, uLimiar: { value: 1 } });
  const mSob = mat(FS_SOBE, { tCor: { value: null }, tMais: { value: null }, uTx: { value: new THREE.Vector2() }, uPeso: { value: 1 } });
  const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mAr);
  quad.frustumCulled = false; cena.add(quad);
  const passa = (m, para) => { quad.material = m; renderer.setRenderTarget(para); renderer.render(cena, cam); };

  let nivel = 0, clima = BASE, luzes = [], tam = '', v = new THREE.Vector3();   // nivel: 0 desligado · 1 celular · 2 médio · 3 alto
  function tamanhos() {
    const w = rt.width, h = rt.height, k = w + 'x' + h; if (k === tam) return; tam = k;
    for (const a of [ar, arB, poca, pocaB]) a.setSize(w >> 1, h >> 1);
    desce.forEach((a, i) => a.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1)))); sobe.forEach((a, i) => a.setSize(Math.max(2, w >> (i + 1)), Math.max(2, h >> (i + 1))));
  }
  const prefere = [];
  function acendeLuzes(px) {
    prefere.length = 0;
    for (const l of luzes) {
      if (!l.visible || l.intensity <= 0) continue; let vis = true; for (let o = l.parent; o; o = o.parent) if (!o.visible) { vis = false; break; } if (!vis) continue;
      v.setFromMatrixPosition(l.matrixWorld); const d = v.distanceTo(px); if (d > 42) continue;
      prefere.push([l, d]);
    }
    prefere.sort((a, b) => a[1] - b[1]);
    const corte = prefere[N_LUZ] ? prefere[N_LUZ][1] : 42;   // quem está quase saindo da lista já vem apagando: a troca não pisca
    for (let i = 0; i < N_LUZ; i++) {
      const a = prefere[i]; if (!a) { luzP[i].w = 0; continue; }
      const [l, d] = a, f = Math.min(1, Math.max(0, (corte - d) / (corte * .25))) * Math.min(1, Math.max(0, (d - 1.6) / 2.4)) * Math.min(8, l.intensity);   // a lanterna que anda com você não acende o ar na sua cara
      v.setFromMatrixPosition(l.matrixWorld).applyMatrix4(camera.matrixWorldInverse); luzP[i].set(v.x, v.y, v.z, Math.min(l.distance || 12, 12)); luzC[i].set(l.color.r * f, l.color.g * f, l.color.b * f);
    }
  }
  function prepara() {
    if (!nivel) return;
    const antes = renderer.getRenderTarget(), auto = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false; tamanhos();
    const c = clima; uCam.tDepth.value = rt.depthTexture; uCam.uP.value.copy(camera.projectionMatrix); uCam.uPI.value.copy(camera.projectionMatrixInverse); uCam.uVI.value.copy(camera.matrixWorld);
    uCam.uPx.value.set(1 / rt.width, 1 / rt.height); uCam.uFar.value = camera.far; uCam.uNF.value.set(camera.near, camera.far);
    acendeLuzes(v.setFromMatrixPosition(camera.matrixWorld).clone());
    const U = mAr.uniforms; U.uAr.value = c.ar; U.uNevoa.value = c.nevoa; U.uAo.value = nivel > 1 ? c.ao : 0; U.uCor.value.set(c.corNevoa).multiplyScalar(.5); U.uChao.value = E.L ? E.ground(E.player.pos.x, E.player.pos.z) : 0;
    if (c.ar || c.nevoa || U.uAo.value) { passa(mAr, ar); mBor.uniforms.tAr.value = ar.texture; mBor.uniforms.uTx.value.set(1 / ar.width, 1 / ar.height); passa(mBor, arB); postU.tAr.value = arB.texture; } else postU.tAr.value = arNulo;
    if (nivel > 2 && c.molhado) { mPoca.uniforms.tCor.value = rt.texture; mPoca.uniforms.uMolhado.value = c.molhado; passa(mPoca, poca); mBor.uniforms.tAr.value = poca.texture; mBor.uniforms.uTx.value.set(1 / poca.width, 1 / poca.height); passa(mBor, pocaB); postU.tPoca.value = pocaB.texture; } else postU.tPoca.value = vazio;
    let de = rt, n = nivel > 1 ? 5 : 4;
    for (let i = 0; i < n; i++) { mDes.uniforms.tCor.value = de.texture; mDes.uniforms.uTx.value.set(1 / de.width, 1 / de.height); mDes.uniforms.uLimiar.value = i ? -1 : c.limiar; passa(mDes, desce[i]); de = desce[i]; }
    for (let i = n - 2; i >= 0; i--) { mSob.uniforms.tCor.value = de.texture; mSob.uniforms.tMais.value = desce[i].texture; mSob.uniforms.uTx.value.set(1 / de.width, 1 / de.height); mSob.uniforms.uPeso.value = .85; passa(mSob, sobe[i]); de = sobe[i]; }
    postU.tBrilho.value = sobe[0].texture; postU.uBrilho.value = c.brilho; postU.uFrio.value.fromArray(c.frio);
    renderer.shadowMap.autoUpdate = auto; renderer.setRenderTarget(antes);
  }
  postMesh.onBeforeRender = prepara;
  return {
    // chamado quando a fase monta
    fase(L) { clima = { ...BASE, ...CLIMA[L.id], ...L.clima }; luzes = []; L.group.traverse(o => { if (o.isPointLight) luzes.push(o); }); },
    nivel(n) { nivel = n; if (!n) { postU.tAr.value = arNulo; postU.tPoca.value = postU.tBrilho.value = vazio; postU.uBrilho.value = 0; postU.uFrio.value.set(0, 0, 0); } },
    get clima() { return clima; }, alvos: { ar: arB, poca: pocaB, brilho: sobe[0] },
  };
}
