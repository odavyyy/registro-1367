// Rota única imposta na sala de brincar (v1.1): com rotaSala salva, só as portas da rota escolhida abrem; ninguém volta do Bicho/Calçada para escolher outra.   node rota.mjs
import fs from 'fs';
import { abre, servidor } from './apoio.mjs'; import { chromium } from 'playwright-core';
let ruim = 0; const diz = (c, t) => { console.log((c ? 'ok    ' : 'FALHA ') + t); if (!c) ruim++; };
const srv = await servidor(), nav = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--mute-audio', '--disable-renderer-backgrounding'] });
const meta = { tut: { basico: 1 }, tutor: { basico: 1 } };
const PORTAS = { navio: ['praia', 'navio', 'rua', 'quarto'], bicho: ['escada'], upperflags: ['campo'] }, TODAS = ['praia', 'navio', 'escada', 'rua', 'campo', 'quarto'];
diz(!/goTo\('brinquedo'\)/.test(fs.readFileSync(new URL('../download/fases/bicho.js', import.meta.url), 'utf8')), 'bicho.js não tem mais saída de volta para a sala de brincar');
diz(!/goTo\('brinquedo'\)/.test(fs.readFileSync(new URL('../download/fases/upperflags.js', import.meta.url), 'utf8')), 'upperflags.js não tem saída de volta para a sala de brincar');
await Promise.all([undefined, 'navio', 'bicho', 'upperflags'].map(async rota => {
  const nome = rota || 'save antigo (sem rotaSala)', flags = rota ? { rotaSala: rota, rota: 'noite' } : {};
  const j = await abre({ srv, nav, save: { fase: 'brinquedo', noticed: 0, clues: {}, penas: 0, flags }, meta }); await j.continua(); await j.espera(() => G.L.id === 'brinquedo' && G.L.debug, 12000);
  const ok = await j.jogo(() => G.L.debug.locked()), livres = TODAS.filter(d => !ok[d]), esperado = rota ? PORTAS[rota] : TODAS;
  diz(JSON.stringify(livres) === JSON.stringify(TODAS.filter(d => esperado.includes(d))), `${nome}: portas abertas = ${livres.join(',')}`);
  if (rota) {   // sai para a rota e volta pela mesma via do motor: nada destranca e rotaSala não muda
    const dest = rota; await j.jogo(d => G.E.goTo(d), dest); await j.espera(d => G.L.id === d, 15000, dest); await j.jogo(() => G.E.goTo('brinquedo')); await j.espera(() => G.L.id === 'brinquedo' && G.L.debug, 15000);
    const ok2 = await j.jogo(() => G.L.debug.locked()); diz(TODAS.filter(d => !ok2[d]).join() === TODAS.filter(d => PORTAS[rota].includes(d)).join() && await j.jogo(() => G.state.flags.rotaSala) === rota, `${nome}: depois de ir e voltar, as outras seguem trancadas e rotaSala = ${rota}`);
    const porta = PORTAS[rota][0]; await j.jogo(d => G.L.debug.open(d), porta); diz(await j.jogo(d => G.L.debug.locked()[d] === false, porta), `${nome}: a porta ${porta} da rota escolhida abre (sem soft-lock)`);
  }
  if (j.erros.length) diz(false, nome + ': ' + j.erros[0]); await j.fecha();
}));
await nav.close(); srv.fecha(); process.exit(ruim ? 1 : 0);
