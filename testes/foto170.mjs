// fotos com relógio virtual: só desenha o quadro pedido (para máquinas sem placa de vídeo)
import { jogo } from './relogio.mjs';
export async function comFoto(o) {
  const j = await jogo(o); await j.jogo(() => { const r = G.E.render.renderer; window.__rr = r.render; });
  j.shot = async n => { await j.jogo(() => { const { renderer: r, scene, camera, rt, postScene, postCam } = G.E.render, v = r.render; r.render = window.__rr; r.shadowMap.needsUpdate = true; for (let i = 0; i < 2; i++) { r.setRenderTarget(rt); r.render(scene, camera); r.setRenderTarget(null); r.render(postScene, postCam); } r.render = v; }); return j.foto(n); };
  return j;
}
