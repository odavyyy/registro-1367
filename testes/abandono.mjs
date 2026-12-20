// Largar o resgate do Serjão: aviso duplo, luta, Pássaro das Esferas fechado e final B obrigatório. E as páginas novas do diário.   uso: node abandono.mjs [centro] [esferas] [diario] [bicho]
import { abre } from './apoio.mjs'; import { conversa, usa } from './piloto.mjs';
const quais = process.argv.slice(2).length ? process.argv.slice(2) : ['centro', 'esferas', 'diario', 'bicho']; let falhas = 0;
const Q1 = { st: 1, found: { praca: 1, pobresa: 1, if: 1 }, plano: 1, doces: 1, azedas: 1, armas: 1, sjLevado: 1, mata: 2 }, tut = { basico: 1, centro: 1 }, tela = { width: 800, height: 450 };
const T = {
  async centro(diz) {
    const j = await abre({ q: 'debug', tela, meta: { tut }, save: { fase: 'centro', flags: { centro: Q1, cenas: { centro: 1 }, t: 1, dec: { a: { v: 3 }, b: { v: 3 } } } } }); await j.continua(); await j.page.waitForTimeout(1500); await conversa(j, () => !G.state.cine && !G.state.dlg, { max: 15000 });
    const vai = async () => { await j.jogo(() => G.player.pos.set(0, 0, 12)); await j.page.waitForTimeout(300); await j.jogo(() => G.player.pos.set(0, 0, 5)); await j.page.waitForTimeout(300); };
    diz(await j.jogo(() => G.E.calculaFinal()) === 'A', 'antes: caminhava para o final A'); await vai(); diz(await j.jogo(() => !!G.state.dlg), 'chegar ao centro sem salvar o Serjão puxa a decisão'); await j.foto('ab-1');
    await conversa(j, () => !G.state.dlg && !G.state.choosing, { escolhas: [0] }); diz(await j.jogo(() => !G.state.flags.centro.abandonou && G.state.flags.centro.st === 1), 'dá pra voltar atrás e nada muda');
    await vai(); await conversa(j, () => !!G.state.flags.centro.abandonou && !G.state.dlg, { escolhas: [1, 1] }); await j.foto('ab-2'); diz(await j.jogo(() => G.E.calculaFinal()) === 'B' && !(await j.jogo(() => G.E.podeVoltarNoTempo())), 'abandonou: final B e sem volta no tempo'); await j.page.waitForTimeout(3500); diz(await j.jogo(() => G.L.debug.C.lutando), 'e a luta começa'); await j.foto('ab-3');
    diz(await j.jogo(() => JSON.parse(localStorage.getItem('registro1367-save-1')).flags.centro.abandonou) === 1, 'fica no save'); return j;
  },
  async esferas(diz) {
    const j = await abre({ q: 'debug', tela, meta: { tut }, save: { fase: 'floresta', flags: { centro: { ...Q1, st: 3, abandonou: 1 }, t: 1 } } }); await j.continua(); await j.page.waitForTimeout(1500); await conversa(j, () => !G.state.cine && !G.state.dlg, { max: 9000 }); await j.jogo(() => G.player.pos.set(3.4, 0, -4.2)); await usa(j, [3.4, .8, -6]); await j.page.waitForTimeout(300); diz(await j.jogo(() => !!G.state.dlg), 'o Pássaro das Esferas responde'); await j.foto('ab-4'); await conversa(j, () => !G.state.dlg); diz(await j.jogo(() => !G.state.flags.centro.tempo), 'a missão do tempo não abre'); return j;
  },
  async diario(diz) {
    const flags = { centro: { ...Q1, mata: 6, boneRos: 'ficou' }, t: 1, portas: { bicho: 1, upperflags: 1 }, bichoF: { pistas: { a: 1, b: 1 }, contou: 'escondeu' }, upper: { st: 5, prom: 1, fim: 'dev' }, pizzaria: { everton: 1, pao: 1 }, aulas: { vitor: 1, edy: 1 } };
    const j = await abre({ q: 'debug', tela, meta: { tut, diario: { on: true, vistos: {}, lidos: {} } }, save: { fase: 'floresta', flags, clues: { recorte: 1, diario: 1, colorir: 1 }, noticed: 3 } }); await j.continua(); await j.page.waitForTimeout(2500);
    const r = await j.jogo(() => { const D = G.E.diario, novos = ['upperflags', 'fungu', 'marcao', 'bicho', 'ximi', 'requisitos', 'vitor', 'edy', 'manuel', 'escola', 'pizzaria', 'plantao', 'pistas', 'notado'], auto = ['pistas', 'notado'].every(i => G.E.META.diario.vistos[i]); return { auto, faltam: novos.filter(i => !D.REGISTROS.some(r => r.id === i)), vazias: (D.REGISTROS.forEach(r => D.ver(r.id, true)), D.REGISTROS.filter(r => !D.texto(r).length).map(r => r.id)), rep: D.REGISTROS.length - new Set(D.REGISTROS.map(r => r.id)).size, n: D.REGISTROS.length }; });
    diz(r.auto, 'pistas e "ele me notou" entram sozinhas'); diz(!r.faltam.length && !r.vazias.length && !r.rep, `${r.n} páginas, nenhuma vazia ou repetida ${r.faltam} ${r.vazias}`); await j.page.keyboard.press('KeyJ'); await j.page.waitForTimeout(500); await j.foto('ab-5'); await j.jogo(() => document.querySelector('#invP .grid3').scrollTop = 99999); await j.page.waitForTimeout(200); await j.foto('ab-6'); return j;
  },
  async bicho(diz) {
    const j = await abre({ q: 'debug', tela, meta: { tut }, save: { fase: 'brinquedo', flags: { t: 1, portas: { bicho: 1 }, bichoF: { contou: 'escondeu', pistas: {} } } } }); await j.continua(); await j.page.waitForTimeout(1500); await conversa(j, () => !G.state.cine && !G.state.dlg, { max: 9000 }); await j.jogo(() => G.player.pos.set(7.6, 0, 1.4)); await usa(j, [9.4, 1, 1.4]); await j.page.waitForTimeout(400); diz(await j.jogo(() => !!G.state.dlg), 'o Bicho que Sabe fala na sala de brincar'); await j.foto('ab-7'); await conversa(j, () => !G.state.dlg); return j;
  },
};
for (const n of quais) { const diz = (ok, t) => { if (!ok) falhas++; console.log((ok ? 'ok     ' : 'FALHA  ') + n + ': ' + t); }; let j; try { j = await T[n](diz); } catch (e) { diz(false, e.stack.split('\n').slice(0, 3).join(' ')); } if (j) { diz(!j.erros.length, 'sem erros no console ' + [...new Set(j.erros)].slice(0, 3).join(' | ')); await j.fecha(); } }
console.log(falhas ? falhas + ' falha(s)' : 'tudo ok'); process.exit(falhas ? 1 : 0);
