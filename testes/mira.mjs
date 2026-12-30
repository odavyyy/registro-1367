// v1.19.0 · o tiro chega onde o retículo aponta? Nas três batalhas em 3D, nas três câmeras, de perto e de longe, no PC e no toque.
//   node mira.mjs            FOTO=1 guarda uma foto de cada batalha
import { jogo } from './relogio.mjs'; import fs from 'node:fs'; import path from 'node:path'; import { SAIDA } from './apoio.mjs';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const CASOS = [['piado', 0], ['conexao', 0], ['juizo', 1], ['juizo', 2]];
for (const toque of [false, true]) for (const [cap, forma] of CASOS) {
  const j = await jogo({ q: `cap=${cap}&debug`, toque, tela: toque ? { width: 844, height: 390 } : { width: 960, height: 540 }, opc: { cam: 1 } }); await j.comeca();
  const r = await j.jogo(async forma => {
    const E = G.E, R = G.L.debug, P = G.player, T = E.THREE, L = G.L; for (let i = 0; i < 900 && !R.luta; i++) { if (G.state.dlg) E.dlgNext(); if (i === 200 && R.comeca && !R.luta && !G.state.cine) R.comeca(); passo(3); if (i % 10 === 0) await new Promise(r => setTimeout(r, 0)); }
    if (!R.luta) return { erro: 'a luta não começou' }; passo(20); if (forma === 2) { R.b.forma = 2; R.corpo.g.visible = true; R.rosto.g.visible = false; }
    const out = { n: 0, ok: 0, pior: 0, piorBoca: 0, fora: [], cano: 0 }, ndc = v => v.clone().project(E.camera), vT = new T.Vector3();
    for (const cam of [0, 1, 2]) for (const [ang, d] of [[0, 6], [1.2, 9], [2.6, 13], [4, 17], [5.3, 8]]) for (const parte of [0, 1, 2]) {
      E.OPT.cam = cam; R.inv = 99; R.fogo = false; R.hp = R.max; R.b.hp = R.b.max = 1e6; R.b.fase = 0;
      let x = Math.sin(ang) * d, z = Math.cos(ang) * d; P.pos.set(x, 0, z); P.yaw = Math.atan2(R.b.x - x, R.b.z - z) + Math.PI; P.pitch = 0; for (let k = 0; k < 8; k++) passo(1);
      if (E.blocked(P.pos.x, P.pos.z)) continue;
      const fx = Object.assign({}, R.b); const al = R.alvosB(); if (!al.length) continue; const alvo = al[parte % al.length];
      // põe o retículo num ponto fora do centro do alvo (é aí que o erro antigo aparecia)
      const quer = new T.Vector3(); const mede = () => { const a2 = R.alvosB().find(q => q.id === alvo.id) || alvo; return quer.copy(a2.p).add(vT.set(.2, a2.h ? 1.6 : .25, 0)); };
      for (let k = 0; k < 14; k++) { mede(); const c = E.camera.position; P.yaw = Math.atan2(-(quer.x - c.x), -(quer.z - c.z)); P.pitch = Math.atan2(quer.y - c.y, Math.hypot(quer.x - c.x, quer.z - c.z)); P.bob = 0; passo(1, 1 / 60); }
      const antes = R.tirosP.filter(o => o.on).length; for (const o of R.tirosP) { o.on = false; o.m.visible = false; } R.cdT = 0; R.fogo = true; let o = null; for (let k = 0; k < 10 && !o; k++) { passo(1, 1 / 240); o = R.tirosP.find(q => q.on); } R.fogo = false; if (!o) { out.fora.push('sem tiro ' + [cam, d, alvo.id]); continue; }
      out.n++; const p = ndc(o.fim), erro = Math.hypot(p.x * E.camera.aspect, p.y); out.pior = Math.max(out.pior, erro);
      const boca = new T.Vector3(), de = o.m.position.clone().addScaledVector(o.v, -1 / 240 * 0); if (cam && E.bocaAvatar(boca)) out.cano = Math.max(out.cano, de.distanceTo(boca)); else if (cam) out.cano = 9;
      const id = o.id, ref = o.fim.clone(); let chegou = null; for (let k = 0; k < 90; k++) { const pos = o.m.position; passo(1, 1 / 60); if (!o.on) { chegou = pos.clone(); break; } }
      const certo = erro < (E.isTouch ? .12 : .06) && (o.solto || id === null || (chegou && chegou.distanceTo(o.fim) < .15)); if (certo) out.ok++; else out.fora.push([cam, d, alvo.id, id, +erro.toFixed(3), chegou && +chegou.distanceTo(o.fim).toFixed(2)].join(' '));
    }
    return out;
  }, forma);
  diz(!r.erro && r.n >= 25 && r.ok === r.n, `${cap}${forma || ''} ${toque ? 'toque' : 'pc'}: ${JSON.stringify(r)}`); diz(r.cano < .6, `sai da boca da arma (${(r.cano || 0).toFixed(2)} m depois de um quadro)`);
  if (process.env.FOTO) { await j.jogo(() => { const R = G.L.debug, E = G.E, P = G.player, c = E.camera.position; E.OPT.cam = 1; P.pos.set(0, 0, 12); for (let k = 0; k < 12; k++) { const q = R.vB; P.yaw = Math.atan2(-(q.x - E.camera.position.x), -(q.z - E.camera.position.z)); P.pitch = Math.atan2(q.y - E.camera.position.y, Math.hypot(q.x - E.camera.position.x, q.z - E.camera.position.z)); passo(1, 1 / 60); } R.fogo = true; passo(5, 1 / 60); const r = E.render.renderer, v = r.render; r.render = window.__desenha; G.step(1, .001); r.render = v; R.fogo = false; }); fs.mkdirSync(SAIDA, { recursive: true }); await j.page.screenshot({ path: path.join(SAIDA, `mira-${cap}${forma}${toque ? '-t' : ''}.png`) }); }
  diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha();
}
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
