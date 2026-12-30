// v1.19.0 · a cara de PS1: cada lugar com a sua medida, o CONFORTO sem tremor, a FITA PS1 como sempre foi, e uma foto de cada fase com e sem.
//   node ps1.mjs [fase ...] [TOQUE=1]
import { abreJ, conta } from './juizo-apoio.mjs';
const { diz, sai } = conta(), T = !!process.env.TOQUE, so = process.argv.slice(2), F = ['casa', 'colinas', 'amarelas', 'sonho', 'brinquedo', 'upperflags', 'bicho', 'navio', 'salabranca', 'avenida', 'centro', 'floresta', 'matagale', 'arvore', 'escola', 'pizzaria', 'portoes', 'ilha', 'vilarejo', 'clubex'].filter(f => !so.length || so.includes(f)), visto = {};
for (const f of F) {
  const j = await abreJ({ q: `${["escola", "pizzaria", "vilarejo", "clubex"].includes(f) ? "fase" : "cap"}=${f}&debug`, tela: T ? { width: 844, height: 390 } : { width: 1280, height: 720 }, toque: T, opc: { cam: 0 } }); await j.comeca(); for (let i = 0; i < 120 && (i < 4 || await j.jogo(() => G.state.cine || G.state.trans)); i++) await j.passo(.4); await j.passo(4);
  const r = await j.jogo(() => ({ lugar: G.E.ps1.lugar, ...G.E.ps1.v, snap: G.E.snapU.value.y, am: G.E.render.rt.samples })); visto[r.lugar] = r; await j.foto((T ? 't-' : '') + 'ps-' + f); await j.jogo(() => { G.E.ps1.liga = false; G.E.grafico.aplica(); }); await j.foto((T ? 't-' : '') + 'ps-' + f + '-sem'); await j.jogo(() => { G.E.ps1.liga = true; G.E.grafico.aplica(); });
  diz(r.treme >= 0 && r.cor > 0 && Math.abs(r.snap - (r.treme ? r.treme / 2 : 4000)) < 1, `${f}: ${r.lugar} · grade ${r.treme} · entorta ${r.entorta} · degrau ${r.degrau} · cor ${r.cor} · grão ${r.grao} · suavização ${r.am}`);
  if (f === F[0]) { const c = await j.jogo(() => { G.E.OPT.calmo = true; G.E.ps1.tick(.1); const a = G.E.snapU.value.y; G.E.OPT.calmo = false; const g = G.E.OPT.grafico; G.E.OPT.grafico = 'fita'; G.E.grafico.aplica(); const b = [G.E.snapU.value.y, G.E.post.uPst.value.x, G.E.render.rt.height]; G.E.OPT.grafico = g; G.E.grafico.aplica(); return [a, ...b]; }); diz(c[0] === 4000, 'conforto: vértices parados'); diz(c[1] === 120 && c[2] === 0 && c[3] === 240, 'a fita PS1 continua igual ' + c); }
  diz(!j.erros.length, f + ' sem erros ' + j.erros.slice(0, 2)); await j.fecha();
}
if (!so.length) { diz(visto.amarelas.treme < visto.colinas.treme && visto.clubex && visto.portoes.cor < visto.arvore.cor && visto.portoes.degrau < visto.amarelas.degrau, 'terror forte, Clubex discreto'); }
sai();
