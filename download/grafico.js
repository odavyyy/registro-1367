// Gráficos "realistas": mais resolução, grão e sujeira nas superfícies, cantos escurecidos, sombras e imagem de filme.
export const realU = { value: 1 };
export function detalhe(sh) {
  sh.uniforms.uReal = realU;
  sh.vertexShader = 'varying vec3 vRPos;\nvarying vec3 vRNor;\n' + sh.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
    vRPos = (modelMatrix * vec4(transformed, 1.)).xyz; vRNor = normalize(mat3(modelMatrix) * objectNormal);`);
  sh.fragmentShader = `uniform float uReal; varying vec3 vRPos; varying vec3 vRNor;
    float rH(vec3 p){ return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453); }
    float rN(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
      return mix(mix(mix(rH(i),rH(i+vec3(1,0,0)),f.x), mix(rH(i+vec3(0,1,0)),rH(i+vec3(1,1,0)),f.x), f.y),
                 mix(mix(rH(i+vec3(0,0,1)),rH(i+vec3(1,0,1)),f.x), mix(rH(i+vec3(0,1,1)),rH(i+vec3(1,1,1)),f.x), f.y), f.z); }
    ` + sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
    if (uReal > 0.) {
      float perto = 1. - smoothstep(6., 22., length(vViewPosition));
      float mancha = rN(vRPos*1.3) * .6 + rN(vRPos*4.1) * .4;
      float grao = rN(vRPos*19.) * .6 + rN(vRPos*47.) * .4;
      diffuseColor.rgb *= 1. + uReal * ((mancha - .5) * .26 + (grao - .5) * .22 * perto);
      if (abs(vRNor.y) < .5 && vRPos.y > -.3) diffuseColor.rgb *= mix(1., .62 + .38 * smoothstep(0., .75, vRPos.y), uReal);
    }`);
}

export function instalarGrafico(E, { renderer, rt, snapU, postU, OPT, toque }) {
  if (!toque) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = E.THREE.PCFShadowMap; }
  let luzes = [], nivel = null;
  const ligado = () => OPT.grafico !== 'fita';
  function aplica() {
    const r = ligado(); E.mip = r; realU.value = r ? 1 : 0; postU.real.value = r ? 1 : 0;
    const [w, h] = r ? (toque ? [640, 360] : [960, 540]) : [426, 240];
    if (!E.state.foto && (rt.width !== w || rt.height !== h)) rt.setSize(w, h);
    rt.texture.magFilter = rt.texture.minFilter = r ? E.THREE.LinearFilter : E.THREE.NearestFilter; rt.texture.needsUpdate = true;
    snapU.value.set(r ? 4000 : 213, r ? 4000 : 120);
    for (const l of luzes) l.castShadow = r;
  }
  // chamado depois que a fase monta: escolhe as luzes que fazem sombra e marca quem projeta e quem recebe
  function fase(L) {
    nivel = L; luzes = []; if (toque) return aplica();
    const sol = [], pontos = [], v = new E.THREE.Vector3();
    L.group.updateMatrixWorld(true);
    L.group.traverse(o => {
      if (o.isDirectionalLight) sol.push(o); else if (o.isPointLight) pontos.push(o);
      else if (o.isMesh && o.material && o.material.isMeshLambertMaterial && !o.material.transparent) {
        o.receiveShadow = true;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        o.geometry.boundingBox.getSize(v); o.getWorldScale(new E.THREE.Vector3()).toArray().forEach((s, i) => { v.setComponent(i, v.getComponent(i) * Math.abs(s)); });
        o.castShadow = Math.max(v.x, v.y, v.z) < 3.5 && !/Plane|Circle/.test(o.geometry.type);
      }
    });
    pontos.sort((a, b) => b.intensity * (b.distance || 20) - a.intensity * (a.distance || 20));
    luzes = sol.length ? [sol[0]] : pontos.slice(0, 2);
    for (const l of luzes) {
      l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -.002; l.shadow.normalBias = .03; l.shadow.radius = 3;
      if (l.isDirectionalLight) { const c = l.shadow.camera; c.left = c.bottom = -14; c.right = c.top = 14; c.near = .5; c.far = 70; c.updateProjectionMatrix(); l.userData.dir = l.position.clone().sub(l.target.position).normalize(); L.group.add(l.target); }
      else { l.shadow.mapSize.set(512, 512); l.shadow.camera.near = .15; }
    }
    aplica();
  }
  function tick(p) { const l = luzes[0]; if (l && l.isDirectionalLight && nivel) { l.target.position.set(p.x, 0, p.z); l.position.copy(l.userData.dir).multiplyScalar(30).add(l.target.position); } }
  E.grafico = { aplica, fase, tick, luzes: () => luzes };
  aplica();
}
