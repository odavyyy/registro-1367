// Regras dos quatro finais, sem navegador.   node regras.mjs
import { avalia, decideFinal, podeVoltarNoTempo, LIMITE_MORTES_ARVORE } from '../download/escolhas.js';
let ruim = 0; const eh = (nome, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) ruim++; console.log((ok ? 'ok    ' : 'FALHA ') + nome + (ok ? '' : `: veio ${JSON.stringify(a)}, esperava ${JSON.stringify(b)}`)); };
const dec = (...v) => Object.fromEntries(v.map((x, i) => ['d' + i, { v: x }])), S = (o = {}) => ({ clues: {}, penas: 0, noticed: 0, flags: { dec: {}, centro: {} }, ...o }), TODAS = { recorte: 1, diario: 1, colorir: 1 };
eh('campanha vazia dá C', decideFinal(S()), 'C'); eh('save antigo sem flags não quebra', decideFinal({}), 'C');
eh('boas escolhas dão A', decideFinal(S({ flags: { dec: dec(2, 2), centro: {} } })), 'A'); eh('más escolhas dão B', decideFinal(S({ flags: { dec: dec(-2, -2), centro: {} } })), 'B');
eh('contraditórias se anulam e dão C', decideFinal(S({ flags: { dec: dec(3, -3, 2, -2), centro: {} } })), 'C'); eh('uma escolha boa sozinha não basta', decideFinal(S({ flags: { dec: dec(2), centro: {} } })), 'C');
eh('abandonar o Serjão é B, mesmo com tudo certo', decideFinal(S({ clues: TODAS, penas: 3, flags: { dec: dec(3, 3), centro: { abandonou: 1 } } })), 'B'); eh('quem abandonou não volta no tempo', podeVoltarNoTempo(S({ flags: { centro: { abandonou: 1 } } })), false); eh('quem não abandonou pode', podeVoltarNoTempo(S()), true);
eh('3 pistas, 3 penas e quase sem ser visto dá C', decideFinal(S({ clues: TODAS, penas: 3, noticed: 1, flags: { dec: dec(3, 3), centro: {} } })), 'C'); eh('3 pistas e 3 penas, mas muito visto, não dá C secreto', decideFinal(S({ clues: TODAS, penas: 3, noticed: 2, flags: { dec: dec(3, 1), centro: {} } })), 'A');
eh('o teto das decisões é 6', avalia(S({ flags: { dec: dec(3, 3, 3, 3), centro: {} } })).total, 6); eh('o piso é -6', avalia(S({ flags: { dec: dec(-3, -3, -3, -3), centro: {} } })).total, -6);
eh('o limite de mortes não pesa', avalia(S({ flags: { mortesArvore: LIMITE_MORTES_ARVORE } })).total, 0); eh('passar do limite pesa -3', avalia(S({ flags: { mortesArvore: LIMITE_MORTES_ARVORE + 1 } })).total, -3);
eh('boné não devolvido pesa -2', avalia(S({ flags: { centro: { mata: 6, boneRos: 'ficou' } } })).total, -2); eh('promessa quebrada pesa -2', avalia(S({ flags: { dec: { cida_promessa: { v: 0 } } } })).total, -2); eh('promessa cumprida não pesa', avalia(S({ flags: { dec: { cida_promessa: { v: 0 }, cida_terco: { v: 1 } } } })).total, 1);
console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
