// Navio de 1491: música do leme, Passarex no cesto do mastro, a aparição depois da chegada e, desde a v2.26, as consequências de
// ignorar o Douradex (rota obediente x rota que ignora por tempo de leme errado x 'Voltar pra Espanha').   EN=1 abre em inglês e confere a tradução.
import { abre } from './apoio.mjs';
let falhas = 0; const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + t); };
const EN = !!process.env.EN, abreNavio = async () => { const j = await abre({ q: 'cap=navio&debug', tela: { width: 960, height: 540 }, meta: { tut: { navio: 1, basico: 1 } }, ...(EN ? { locale: 'en-US' } : {}) }); await j.jogo(() => { G.state.flags.naval = 1; }); return j; }   // a batalha no mar tem o teste dela (naval.mjs);
const faltasEN = async (j, nome) => { if (!EN) return; const f = await j.jogo(() => [...window.__i18nFaltas].filter(t => !/\b(the|was|not|of)\b/.test(t) && /Douradex|Colombo|tempestade|\bmar\b|rumo|leme|navio|jacar|TUCTUC|ilha|bandeira/i.test(t) && /[à-ú]|\b(de|da|que|uma|com|pra|ele|você)\b/i.test(t))); diz(!f.length, 'inglês: sem texto sem tradução (' + nome + ') ' + JSON.stringify(f.slice(0, 5))); };
const pegaLeme = async j => {
  await j.jogo(() => { G.player.pos.set(0, 0, 7.6); G.player.yaw = 0; G.player.pitch = -.35; }); await j.page.waitForTimeout(400);
  for (let k = 0; k < 5 && !(await j.jogo(() => G.L.debug.C.helm)); k++) { await j.page.keyboard.press('KeyE'); await j.page.waitForTimeout(700); }
  return j.jogo(() => G.L.debug.C.helm);
};
const estado = j => j.jogo(() => { const C = G.L.debug.C, f = G.state.flags; return { ign: C.ign, flag: f.douradexIgnorou, dec: G.E.decidiu('dour_ignorou'), rumo: G.E.decidiu('navio_rumo'), crocs: G.L.billboards.length, storm: C.storm, errT: C.errT, D: C.D, H: C.H, T: C.T, arrived: C.arrived, night: C.night }; });
// pilota até chegar: segura A/D pra manter o rumo (o vento e os jacarés empurram o navio)
const pilota = async (j, ms) => { const t0 = Date.now(); let ult = '';
  while (Date.now() - t0 < ms && !(await j.jogo(() => G.L.debug.C.arrived))) {
    const rel = await j.jogo(() => { const C = G.L.debug.C; return Math.atan2(Math.sin(C.T - C.H), Math.cos(C.T - C.H)); }), q = rel > .15 ? 'KeyD' : rel < -.15 ? 'KeyA' : '';
    if (q !== ult) { if (ult) await j.page.keyboard.up(ult); if (q) await j.page.keyboard.down(q); ult = q; } await j.page.waitForTimeout(100); }
  if (ult) await j.page.keyboard.up(ult); };

/* ---------- rota obediente (o que sempre existiu) ---------- */
{
  const j = await abreNavio(); await j.comeca(); await j.page.waitForTimeout(2500);
  await j.jogo(() => { G.player.pos.set(0, 0, 4); G.player.yaw = 0; G.player.pitch = .98; }); await j.page.waitForTimeout(300); await j.foto('navio-mastro');
  diz(await j.jogo(() => G.E.MUS.name) !== 'proc:navio', 'fora do leme toca a trilha comum');
  diz(await pegaLeme(j), 'pegou o leme com [E]'); diz(await j.jogo(() => G.E.MUS.name) === 'proc:navio', 'no leme entra a música do mar');
  await j.page.keyboard.down('KeyD'); await j.espera(() => Math.abs(G.L.debug.C.H - G.L.debug.C.T) < .12, 9000); await j.page.keyboard.up('KeyD'); await j.page.waitForTimeout(700);
  const d0 = await j.jogo(() => G.L.debug.C.D); await j.page.waitForTimeout(1500); diz(await j.jogo(() => G.L.debug.C.D) < d0, 'no rumo certo o navio anda');
  const o = await estado(j); diz(!o.ign && !o.flag && o.dec === undefined && o.storm === 0, 'obediente: sem flag, sem decisão e sem tempestade ' + JSON.stringify(o));
  await j.jogo(() => { const C = G.L.debug.C; C.choiceDone = true; C.D = 42; });
  await j.espera(() => G.L.debug.C.arrived, 8000); diz(await j.jogo(() => G.E.MUS.name) !== 'proc:navio', 'na chegada a música do leme sai');
  diz(!(await estado(j)).flag, 'obediente: chegou sem a flag douradexIgnorou');
  for (let k = 0; k < 60 && !(await j.jogo(() => !!G.L.debug.C.sil)); k++) { await j.jogo(() => { const p = G.L.debug.praia(); if (p) p.fim(); }); await j.page.keyboard.press(await j.jogo(() => G.state.cine) ? 'KeyX' : 'KeyE'); await j.page.waitForTimeout(400); }
  const s = await j.jogo(() => { const C = G.L.debug.C; return C.sil && { vis: C.sil.visible, nota: G.state.noteOpen, cena: !!C.sil.parent }; });
  diz(s && s.vis && s.cena && !s.nota, 'a aparição existe, está visível e sem nota por cima ' + JSON.stringify(s));
  await j.jogo(() => { G.player.pos.set(0, 0, 4); G.player.yaw = 0; G.player.pitch = .98; }); await j.page.waitForTimeout(300); await j.foto('navio-aparicao');
  await faltasEN(j, 'obediente');
  await j.espera(() => G.L.id === 'salabranca', 25000).then(() => diz(true, 'passou para a Sala Branca'), () => diz(false, 'não saiu do navio'));
  diz(!j.erros.length, 'sem erros (obediente) ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha();
}

/* ---------- rota que ignora por tempo: leme errado por mais de 25 s, mesmo com o Douradex corrigindo ---------- */
{
  const j = await abreNavio(); await j.comeca(); await j.page.waitForTimeout(2500);
  await j.jogo(() => { G.L.debug.C.choiceDone = true; G.L.debug.C.T = 3.0; });   // alvo bem longe do rumo inicial: ficar parado no leme conta como erro
  diz(await pegaLeme(j), 'ignora: pegou o leme'); const n0 = (await estado(j)).crocs;
  await j.page.keyboard.down('KeyA'); await j.espera(() => G.L.debug.C.ign, 45000).then(() => diz(true, 'ignora: o leme errado por muito tempo marca "ignorou"'), () => diz(false, 'ignora: não marcou ignorou em 45 s'));
  await j.page.keyboard.up('KeyA'); await j.page.waitForTimeout(400);
  let e = await estado(j); const errT = e.errT;
  diz(e.errT > 24, 'ignora: errT passou do limiar ~25 s (' + errT.toFixed(1) + ')');
  diz(e.flag === true && e.dec === -2, 'ignora: S.flags.douradexIgnorou e decisão dour_ignorou = -2 ' + JSON.stringify({ f: e.flag, d: e.dec }));
  await j.page.waitForTimeout(6000); e = await estado(j); diz(e.storm > .15, 'ignora: a tempestade vai chegando (' + e.storm.toFixed(2) + ')');
  const nCroc = await j.jogo(() => { let n = 0; G.L.billboards.forEach(b => { if (b.children[0] && b.children[0].geometry && b.children[0].geometry.parameters && Math.abs(b.children[0].geometry.parameters.width - 2.3) < .01 && Math.abs(b.children[0].geometry.parameters.height - .96) < .01) n++; }); return n; });
  diz(nCroc === 10 && n0 > 0, 'ignora: 10 jacarés (eram 6) ' + nCroc);
  await j.jogo(() => { G.L.debug.C.D = 200; }); await j.foto('navio-tempestade');
  // a viagem continua terminável: pilota contra o vento
  await pilota(j, 70000); e = await estado(j); diz(e.arrived, 'ignora: mesmo assim o navio chega à ilha (D=' + e.D.toFixed(0) + ')');
  await j.page.waitForTimeout(500); diz(await j.jogo(() => G.state.flags.douradexIgnorou === true && G.state.flags.dec.dour_ignorou.v === -2), 'ignora: a flag e a decisão seguem gravadas em S.flags');
  const sal = await j.jogo(() => G.E.saldoMoral().total); diz(sal <= -2, 'ignora: pesa no saldo moral (' + sal + ')');
  await j.page.waitForTimeout(500); await faltasEN(j, 'ignora');
  diz(!j.erros.length, 'sem erros (ignora por tempo) ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha();
}

/* ---------- 'Voltar pra Espanha' e a flag de volta no navio (save/volta no tempo) ---------- */
{
  const j = await abreNavio(); await j.comeca(); await j.page.waitForTimeout(2500);
  await j.jogo(() => { G.L.debug.C.D = 270; });
  await j.espera(() => G.state.choosing, 12000).then(() => diz(true, 'voltar: a escolha do Colombo aparece'), () => diz(false, 'voltar: sem escolha'));
  await j.page.keyboard.press('Digit2'); await j.page.waitForTimeout(800);
  const e = await estado(j); diz(e.ign && e.flag === true && e.dec === -2 && e.rumo === -1, 'voltar: ignorou + navio_rumo -1 + dour_ignorou -2 ' + JSON.stringify({ i: e.ign, f: e.flag, d: e.dec, r: e.rumo }));
  // entrar de novo no navio com a flag já gravada (save/volta no tempo): o mar já nasce fechado, sem decidir de novo
  await j.jogo(() => G.E.goTo('navio')); await j.page.waitForTimeout(3500);
  const e2 = await j.jogo(() => G.L.id === 'navio' && { ign: G.L.debug.C.ign, n: G.L.billboards.length }); diz(e2 && e2.ign, 'voltar: ao reentrar com a flag, C.ign já vem ligado ' + JSON.stringify(e2));
  await j.page.waitForTimeout(3000); diz((await estado(j)).storm > 0, 'voltar: a tempestade já vem no mar');
  await faltasEN(j, 'voltar');
  diz(!j.erros.length, 'sem erros (voltar) ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha();
}
process.exit(falhas ? 1 : 0);
