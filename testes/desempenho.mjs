// Custo de desenhar cada fase: chamadas de desenho, triângulos, luzes e tempo por quadro.
// uso: node desempenho.mjs [fases...]   ·   Q='semnatal' acrescenta parâmetros na URL   ·   SEMSOMBRA=1 desliga as sombras
// Rode SOZINHO: o tempo por quadro muda se outro teste estiver usando a placa de vídeo (as chamadas não mudam).
import { abre } from './apoio.mjs';
// teto de chamadas por quadro (inclui as sombras). Passou disso, alguma coisa voltou a criar um objeto por lâmpada/peça.
const TETO = { casa: 420, amarelas: 160, avenida: 900, centro: 1300, floresta: 900, vilarejo: 900, matagale: 700, arvore: 650, brinquedo: 500, colinas: 500, navio: 500 };
const livre = !!(process.env.Q || process.env.SEMSOMBRA), fases = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(TETO); let ruim = 0;
const j = await abre({ q: 'cap=centro&' + (process.env.Q || 'natal'), opcoes: { qualidade: 'alta' }, meta: { zerou: 1, tut: { basico: 1, navio: 1 }, tutor: { basico: 1 }, cenas: 1 }, tela: { width: 1920, height: 1080 } });
await j.comeca(); await j.page.waitForTimeout(1200);
for (const f of fases) {
  await j.jogo(f => { G.E.cenaPular && G.E.cenaPular(); G.E.dlgFechar(); G.E.goTo(f); }, f);
  if (!await j.espera(f => G.E.faseId() === f && G.L.t > 1.2 && !G.state.trans, 15000, f).then(() => 1, () => 0)) { ruim++; console.log('FALHA', f, 'não abriu'); continue; }
  const r = await j.jogo(sem => {
    G.E.cenaPular && G.E.cenaPular();
    if (sem) G.L.group.traverse(o => { if (o.isLight) o.castShadow = false; });
    const gl = G.renderer.getContext(), px = new Uint8Array(4), I = G.renderer.info, S = G.L.spawn, ms = [];
    G.player.pos.set(S.x, 0, S.z); G.player.yaw = S.yaw || 0; G.player.pitch = 0;
    for (let i = 0; i < 50; i++) { const a = performance.now(); G.step(1, 1 / 60); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); if (i > 9) ms.push(performance.now() - a); }
    ms.sort((a, b) => a - b); I.autoReset = false; let calls = 0, tri = 0;
    for (let i = 0; i < 6; i++) { I.reset(); G.step(1, 1 / 60); calls = Math.max(calls, I.render.calls); tri = Math.max(tri, I.render.triangles); } I.autoReset = true;
    let luz = 0; G.L.group.traverse(o => { if (o.isPointLight || o.isSpotLight) luz++; });
    return { ms: ms[ms.length >> 1], p95: ms[ms.length * .95 | 0], calls, tri, luz };
  }, !!process.env.SEMSOMBRA);
  const mal = !livre && r.calls > (TETO[f] || 1200); if (mal) ruim++;
  console.log(mal ? 'FALHA' : 'ok   ', f.padEnd(10), `${r.ms.toFixed(2)} ms (p95 ${r.p95.toFixed(2)}) · ${r.calls} chamadas · ${r.tri} tri · ${r.luz} luzes`);
}
if (j.erros.length) { ruim++; console.log('FALHA', [...new Set(j.erros)].slice(0, 3).join(' | ')); }
await j.fecha(); process.exit(ruim ? 1 : 0);
