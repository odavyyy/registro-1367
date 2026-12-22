// FINAL C (v1.4.0): o policial recebe o café, mas quem bebe é ele. A cena toca no centro destruído e termina no preto.
import { modeloPassarex } from '../passarex.js';
// cortina preta por cima da imagem (a transição do jogo é branca, de fita; aqui a tela tem que apagar)
export function escuro(on, seg = .6) {
  let d = document.getElementById('escuro');
  if (!on) { if (d) { d.style.transition = `opacity ${seg}s`; d.style.opacity = 0; setTimeout(() => d.remove(), seg * 1000 + 60); } return; }
  if (!d) { d = document.createElement('div'); d.id = 'escuro'; d.style.cssText = 'position:absolute;inset:0;background:#000;opacity:0;z-index:6;pointer-events:none'; document.getElementById('wrap').appendChild(d); void d.offsetWidth; }
  d.style.transition = `opacity ${seg}s`; d.style.opacity = 1;
}
export async function despertar(E, L, { police, koPx, x: PXX = -6, z: PXZ = 6.5 }) {
  const { THREE } = E, S = E.state, P0 = police.position.clone().setY(1.25), alvo = new THREE.Vector3(PXX, 2.6, PXZ), N = 90;
  const jato = E.add(new THREE.InstancedMesh(new THREE.BoxGeometry(.13, .13, .13), E.basic({ color: 0x7a4420, fog: false }), N)); jato.frustumCulled = false; jato.visible = false;
  const px = modeloPassarex(E, 3.1); px.position.set(PXX, -3.4, PXZ); px.visible = false;
  const R = { t: 0, suga: 0, cresce: 0, sobe: 0, vivo: true }, M = new THREE.Matrix4(), v = new THREE.Vector3();
  (L._anims || (L._anims = [])).push(dt => {
    if (!R.vivo) return false; R.t += dt;
    if (R.sobe) { px.visible = true; px.position.y += (0 - px.position.y) * Math.min(1, dt * 2.6); px.userData.treme(.05 + R.suga * .1); }
    if (R.cresce) { R.cresce = Math.min(1, R.cresce + dt * .6); px.scale.setScalar(1 + R.cresce * .9); L.red = .18 * R.cresce; }
    jato.visible = R.suga > 0;   // o café atravessa a praça em espiral, do copo até a boca dele
    if (jato.visible) { for (let i = 0; i < N; i++) { const k = (i / N + R.t * .75) % 1, a = k * 16 + i, r = Math.sin(k * Math.PI) * 1.1; v.lerpVectors(P0, alvo, k); v.y += Math.sin(k * Math.PI) * 2.6; M.makeRotationY(a); M.setPosition(v.x + Math.cos(a) * r * .4, v.y + Math.sin(a) * r * .5, v.z + Math.cos(a) * r); jato.setMatrixAt(i, M); } jato.instanceMatrix.needsUpdate = true; }
  });
  // de onde filmar: o centro muda com a época (árvores, enfeites, destroços), então a câmera procura o lado sem nada na frente
  const ray = new THREE.Raycaster(), vis = []; L.group.updateMatrixWorld(true); L.group.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.visible && o.material && o.material.visible !== false && o !== koPx && !px.getObjectById(o.id)) vis.push(o); });
  const livre = (dist, alt) => { let melhor = null, nota = -1; for (let k = 0; k < 24; k++) { const a = k / 24 * 6.283, cam = new THREE.Vector3(PXX + Math.sin(a) * dist, alt, PXZ + Math.cos(a) * dist); let n = 9; for (const y of [.5, 1.6, 3.2]) for (const s of [-.8, .8]) { const d = v.set(PXX + Math.cos(a) * s, y, PXZ - Math.sin(a) * s).sub(cam), l = d.length(); ray.set(cam, d.divideScalar(l)); ray.near = .05; ray.far = l - .9; const h = ray.intersectObjects(vis, false)[0]; n = Math.min(n, h ? h.distance / l : 1.5); } if (n > nota) { nota = n; melhor = cam; } } return melhor; };
  const cA = livre(6.6, 1.9), cB = livre(4.6, 1.5);
  E.musicaCala && E.musicaCala('despertar', true);
  await E.cena(async c => {
    c.corta({ x: P0.x - 3.4, y: 1.7, z: P0.z + 1.6 }, { x: P0.x, y: 1.2, z: P0.z });
    await c.espera(E.voice('po_cafe', 'POLICIAL: É o café de Naviraí? Rápido, me dá isso!', 'npc') + .4);
    E.noiseHit(1.4, .18, 180); E.tone(46, 1.8, .14, 'sine'); c.treme(.5); L.glitchT = .3; await c.espera(1);
    c.corta(cA, { x: PXX, y: 1, z: PXZ }); E.whistle(.09, { pitch: .8 }); await c.espera(1.1);
    koPx.visible = false; R.sobe = 1; E.noiseHit(.9, .3, 260); E.tone(70, 1.4, .16, 'sawtooth', null, 0, 0, 150); c.treme(.8); L.glitchT = .6; await c.espera(1.3);
    R.suga = 1; for (let k = 0; k < 9; k++) { E.noiseHit(.5, .16 + k * .012, 700 + k * 260, null, 'bandpass'); E.tone(150 + k * 45, .4, .05, 'triangle', null, 0, 0, 260 + k * 80); if (k === 1) c.camera({ x: cA.x * 1.05, y: 3.6, z: cA.z + (cA.z - PXZ) * .25 }, { x: PXX + 1, y: 2.4, z: PXZ - .3 }, 1.8); if (k === 5) { c.corta({ x: cB.x + (cB.x - PXX) * .5, y: 1.3, z: cB.z + (cB.z - PXZ) * .5 }, { x: PXX, y: 2.6, z: PXZ }); c.camera(cB, { x: PXX, y: 2.9, z: PXZ }, 2.2); }; await c.espera(.42); }
    R.suga = 0; R.cresce = .01; E.tone(40, 2.6, .24, 'square', null, 0, 0, 120); E.noiseHit(2.2, .3, 500); c.treme(1.4); await c.espera(1.5);
    E.scream(.42); L.glitchT = 1; await c.espera(.55); escuro(true, .12); await c.espera(1.2);
  });
  escuro(true, 0); R.vivo = false; L.red = 0; px.visible = false; jato.visible = false;
}
