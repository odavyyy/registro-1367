// Gráficos "realistas": mais resolução, grão e sujeira nas superfícies, cantos escurecidos, sombras e imagem de filme.
export const realU = { value: 1 };
export function detalhe(sh) {
  sh.uniforms.uReal = realU;
  sh.vertexShader = 'varying vec3 vRPos;\nvarying vec3 vRNor;\n' + sh.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
    #ifdef USE_INSTANCING
    mat4 mInst = modelMatrix * instanceMatrix;
    #else
    mat4 mInst = modelMatrix;
    #endif
    vRPos = (mInst * vec4(transformed, 1.)).xyz; vRNor = normalize(mat3(mInst) * objectNormal);`);
  sh.fragmentShader = `uniform float uReal; varying vec3 vRPos; varying vec3 vRNor;
    float rH(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
    float rN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(mix(rH(i),rH(i+vec3(1,0,0)),f.x), mix(rH(i+vec3(0,1,0)),rH(i+vec3(1,1,0)),f.x), f.y),
                 mix(mix(rH(i+vec3(0,0,1)),rH(i+vec3(1,0,1)),f.x), mix(rH(i+vec3(0,1,1)),rH(i+vec3(1,1,1)),f.x), f.y), f.z); }
    ` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    if (uReal > 0.) {
      float perto = 1. - smoothstep(6., 22., length(vViewPosition));
      float mancha = rN(vRPos*1.3) * .6 + rN(vRPos*4.1) * .4;
      float grao = perto > 0. ? rN(vRPos*19.) * .6 + rN(vRPos*47.) * .4 : .5;   // v1.18.0: de longe o grão nem aparece, então nem é calculado
      diffuseColor.rgb *= 1. + uReal * ((mancha - .5) * .26 + (grao - .5) * .22 * perto);
      if (abs(vRNor.y) < .5 && vRPos.y > -.3) diffuseColor.rgb *= mix(1., .62 + .38 * smoothstep(0., .75, vRPos.y), uReal);
    }`);
}

// v1.3.0: níveis de qualidade dos gráficos realistas: [largura, altura, suavização de borda, atmosfera (atmosfera.js), sombras por segundo]
const PC = { alta: [1280, 720, 4, 3, 30], media: [960, 540, 0, 2, 30], leve: [640, 360, 0, 1, 15] };
const CEL = { alta: [960, 540, 0, 2, 30], media: [854, 480, 0, 2, 30], leve: [640, 360, 0, 1, 15] };
const ORDEM = ['alta', 'media', 'leve'];

// v1.7.2: as medidas acima são de um quadro 16:9; aqui viram a forma da tela. Celular e tela mais quadrada: mesma quantidade de pixels (mesmo peso). PC largo: mesma altura.
export function medida(w, h, a, area) { const f = w / h; if (Math.abs(a - f) < .02) return [w, h]; if (a > f && !area) return [Math.round(h * a / 2) * 2, h]; const nh = Math.round(Math.sqrt(w * h / a) / 2) * 2; return [Math.round(nh * a / 2) * 2, nh]; }

export function instalarGrafico(E, { renderer, rt, snapU, postU, OPT, toque, atmosfera }) {
  const { HalfFloatType, UnsignedByteType } = E.THREE, gl = renderer.getContext();
  const hdr = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));   // sem isso a imagem fica em 8 bits e sem atmosfera, como antes
  // AUTOMÁTICA: começa na melhor (celular: na leve) e desce sozinha se o jogo ficar abaixo de ~45 quadros por segundo
  const nivelQ = () => ORDEM.includes(OPT.qualidade) ? OPT.qualidade : ORDEM.includes(OPT.qAuto) ? OPT.qAuto : toque ? 'leve' : 'alta';
  const preset = () => (toque ? CEL : PC)[nivelQ()];
  if (!toque) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = E.THREE.PCFShadowMap; }
  let luzes = [], nivel = null;
  const ligado = () => OPT.grafico !== 'fita';
  function aplica() {
    const r = ligado(); E.mip = r; realU.value = r ? 1 : 0; postU.real.value = r ? 1 : 0;
    const [w0, h0, bordas0, ar] = r ? preset() : [426, 240, 0, 0], bordas = E.ps1 && E.ps1.serra() ? 0 : bordas0, [w, h] = medida(w0, h0, E.camera.aspect, toque && r), tipo = r && hdr ? HalfFloatType : UnsignedByteType;
    if (rt.samples !== bordas || rt.texture.type !== tipo) { rt.samples = bordas; rt.texture.type = tipo; rt.dispose(); }
    if (!E.state.foto && (rt.width !== w || rt.height !== h)) rt.setSize(w, h);
    atmosfera.nivel(hdr ? ar : 0);
    rt.texture.magFilter = rt.texture.minFilter = r ? E.THREE.LinearFilter : E.THREE.NearestFilter; rt.texture.needsUpdate = true;
    snapU.value.set(r ? 4000 : w / 2, r ? 4000 : h / 2); E.ps1 && E.ps1.tick(0);   // v1.19.0: o tremor dos vértices vem da tabela de cada lugar (ps1.js)
    for (const l of luzes) l.castShadow = r;
  }
  // chamado depois que a fase monta: escolhe as luzes que fazem sombra e marca quem projeta e quem recebe
  function fase(L) {
    nivel = L; luzes = []; atmosfera.fase(L); folga = 4; if (toque) return aplica();
    const sol = [], pontos = [], v = new E.THREE.Vector3();
    L.group.updateMatrixWorld(true);
    L.group.traverse(o => {
      if (o.isDirectionalLight) sol.push(o); else if (o.isPointLight) pontos.push(o);
      else if (o.isMesh && o.material && o.material.isMeshLambertMaterial && !o.material.transparent) {
        o.receiveShadow = true;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        o.geometry.boundingBox.getSize(v); o.getWorldScale(new E.THREE.Vector3()).toArray().forEach((s, i) => { v.setComponent(i, v.getComponent(i) * Math.abs(s)); });
        o.castShadow = o.userData.sombra !== undefined ? o.userData.sombra : Math.max(v.x, v.y, v.z) < 3.5 && !/Plane|Circle/.test(o.geometry.type);
      }
    });
    pontos.sort((a, b) => b.intensity * (b.distance || 20) - a.intensity * (a.distance || 20));
    luzes = sol.length ? [sol[0]] : pontos.slice(0, 2);
    for (const l of luzes) {
      l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; l.shadow.normalBias = .03; l.shadow.radius = 3;
      if (l.isDirectionalLight) { const c = l.shadow.camera; c.left = c.bottom = -14; c.right = c.top = 14; c.near = .5; c.far = 70; c.updateProjectionMatrix(); l.userData.dir = l.position.clone().sub(l.target.position).normalize(); L.group.add(l.target); }
      else { l.shadow.mapSize.set(512, 512); l.shadow.camera.near = .15; }
      l.shadow.autoUpdate = false; l.shadow.needsUpdate = true;
    }
    aplica();
  }
  // as sombras são redesenhadas a 30 por segundo, uma luz de cada vez (cada lâmpada custa 6 desenhos da fase inteira)
  let relogio = 0, vez = 0, folga = 4, soma = 0, quadros = 0;
  // mede o jogo de verdade (nunca o menu, a pausa ou os primeiros segundos da fase) em janelas de 3 s
  function mede(dt) {
    const S = E.state; if (!ligado() || ORDEM.includes(OPT.qualidade) || !S.started || S.paused || S.trans || S.cine || document.hidden || dt > .25) { soma = quadros = 0; return; }
    if (folga > 0) { folga -= dt; return; }
    soma += dt; quadros++; if (soma < 3) return;
    const media = soma / quadros; soma = quadros = 0; const i = ORDEM.indexOf(nivelQ());
    if (media > 1 / 45 && i < ORDEM.length - 1) { OPT.qAuto = ORDEM[i + 1]; E.salvarOpt(); folga = 3; aplica(); }
  }
  function tick(p, dt = 0) {
    mede(dt);
    const agora = performance.now(), espera = 1000 / preset()[4] / Math.max(1, luzes.length);
    if (luzes.length && agora - relogio > espera - 2) { relogio = agora; luzes[vez++ % luzes.length].shadow.needsUpdate = true; }
    const l = luzes[0]; if (l && l.isDirectionalLight && nivel) { l.target.position.set(p.x, 0, p.z); l.position.copy(l.userData.dir).multiplyScalar(30).add(l.target.position); }
  }
  E.grafico = { aplica, fase, tick, luzes: () => luzes, qualidade: nivelQ };
  aplica();
}
