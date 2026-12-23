// O PERSONAGEM EM PIXELS (v1.7.0): o boneco 3D que você cria é desenhado à parte, numa tela pequena sem suavização, e volta para a cena com o
// pixel quadrado e um contorno de 1 pixel. O resto do mundo não muda e nada é borrado. A profundidade é comparada ponto a ponto: parede e poste continuam na frente dele.
//   E.pixel.marca(grupo, liga, dentro = grupo) → põe (ou tira) um grupo nessa tela
//   Roda antes do pós-processamento (postMesh.onBeforeRender), então o modo foto e os testes recebem a mesma imagem.
import * as THREE from 'three';
const CAMADA = 3;
export function criaPixel(E, { renderer, scene, camera, rt, postMesh, postU }) {
  const alvo = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType }); alvo.depthTexture = new THREE.DepthTexture(4, 4);
  Object.assign(postU, { tFundo: { value: rt.depthTexture }, tBoneco: { value: alvo.texture }, tBonecoP: { value: alvo.depthTexture }, uBoneco: { value: new THREE.Vector4(0, 1, 1, 0) } });
  const grupos = new Map(), limpa = new THREE.Color();
  const visivel = g => { for (let o = g; o; o = o.parent) { if (!o.visible) return false; if (o === scene) return true; } return false; };
  // a pilha só ganha a camada 3 (sai da câmera normal): por isso quem entra depois num grupo marcado (roupa nova, máquina na mão) precisa ser marcado de novo
  const camada = (g, on) => g.traverse(o => { if (o.isMesh) o.layers.set(on ? CAMADA : 0); });
  const antes = postMesh.onBeforeRender;
  postMesh.onBeforeRender = (...a) => { desenha(); antes && antes(...a); };
  function desenha() {
    let tem = false; for (const [g, d] of grupos) { if (visivel(g)) { tem = true; camada(d, true); } }
    postU.uBoneco.value.x = tem ? 1 : 0; if (!tem) return;
    const real = postU.real.value > .5, h = real ? 360 : rt.height, w = Math.round(h * rt.width / rt.height); if (alvo.width !== w || alvo.height !== h) alvo.setSize(w, h);
    postU.uBoneco.value.set(1, 1 / w, 1 / h, 0);
    const alvo0 = renderer.getRenderTarget(), fundo = scene.background, sombra = renderer.shadowMap.autoUpdate, alfa = renderer.getClearAlpha(), mascara = camera.layers.mask; renderer.getClearColor(limpa);
    scene.background = null; renderer.shadowMap.autoUpdate = false; renderer.setClearColor(0, 0); camera.layers.set(CAMADA);
    renderer.setRenderTarget(alvo); renderer.clear(); renderer.render(scene, camera);
    camera.layers.mask = mascara; scene.background = fundo; renderer.setClearColor(limpa, alfa); renderer.shadowMap.autoUpdate = sombra; renderer.setRenderTarget(alvo0);
  }
  E.pixel = {
    marca(g, on, dentro = g) { if (on) { grupos.set(g, dentro); camada(dentro, true); } else { const d = grupos.get(g); grupos.delete(g); if (d) camada(d, false); } },
    fase(L) { L.group.traverse(o => { if (o.isLight) o.layers.enable(CAMADA); }); },   // as luzes do lugar também iluminam o boneco
    alvo, grupos,
  };
  return E.pixel;
}
