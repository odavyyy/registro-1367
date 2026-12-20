// Tensão das primeiras fases: dispara cada acontecimento e confere que tudo volta ao normal.   uso: node tensao.mjs [casa] [colinas] [brinquedo] [vilasol]
import { abre } from './apoio.mjs';
const quais = process.argv.slice(2).length ? process.argv.slice(2) : ['casa', 'colinas', 'brinquedo', 'vilasol']; let falhas = 0;
await Promise.all(quais.map(async id => {
  const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + id + ': ' + t); }; let j;
  try {
    j = await abre({ q: 'debug', tela: { width: 640, height: 360 }, meta: { tut: { basico: 1 } }, save: { fase: id, flags: { t: 1 } } }); await j.continua(); await j.page.waitForTimeout(9000);
    const med = () => j.jogo(() => { const l = []; let n = 0; G.L.group.traverse(o => { n++; if (o.isLight && !o.isPointLight) l.push(+o.intensity.toFixed(2)); }); return { l: l.join(), n, fog: G.E.scene.fog ? +G.E.scene.fog.density.toFixed(5) : 0 }; });
    const a = await med(); await j.jogo(() => {}); if (await j.jogo(() => !!G.state.noteOpen)) await j.page.keyboard.press('KeyE'); let k = 0, antes = 9; while (k < 14 && antes > 0) { antes = await j.jogo(() => G.E.tensaoTeste()); await j.page.waitForTimeout(2200); await j.foto(`te-${id}${k}`); k++; if (k < 4) await j.page.waitForTimeout(1200); }
    await j.page.waitForTimeout(8000); const b = await med(); diz(antes === 0, `todos os acontecimentos tocaram (sobraram ${antes})`); if (antes) console.log(id, JSON.stringify(await j.jogo(() => G.E.tensaoPorque()))); diz(a.l === b.l && a.fog === b.fog, 'luz e névoa voltaram ao normal'); diz(b.n <= a.n + 8, `nada ficou esquecido na cena (${a.n} → ${b.n})`); diz(await j.jogo(() => !G.state.dead && !G.state.ended), 'nada mata nem trava'); diz(!j.erros.length, 'sem erros ' + [...new Set(j.erros)].slice(0, 2).join(' | '));
  } catch (e) { diz(false, e.message.split('\n')[0]); } if (j) await j.fecha();
}));
console.log(falhas ? falhas + ' falha(s)' : 'tudo ok'); process.exit(falhas ? 1 : 0);
