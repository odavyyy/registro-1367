// Quem aparece na praça do final C: todas as combinações de decisões, sem navegador.   node regras-piado.mjs
import { amigos, ORDEM, ALIADOS } from '../download/fases/aliados.js';
let ruim = 0, n = 0; const eh = (nome, ok) => { if (!ok) ruim++; console.log((ok ? 'ok    ' : 'FALHA ') + nome); };
const ROTA = { navio: 'douradex', bicho: 'bicho', upperflags: 'upper' }, D = { douradex: ['dour_ignorou', -2], bicho: ['bicho_batalha', -3], upper: ['upper_tocou', -2] }, BOM = { douradex: ['navio_rumo', 1], bicho: ['bicho_perdao', 2], upper: ['upper_devolveu', 2] }, vistos = new Set();
let certo = true; for (const rota of Object.keys(ROTA)) for (let m = 0; m < 512; m++) {
  const b = i => !!(m >> i & 1), q = ROTA[rota], dec = {}, poe = (id, v, q) => { dec[id] = { v, q }; }; poe(...(b(0) ? BOM : D)[q], q); if (b(1)) poe('vila_distinto', 1, 'distinto'); if (b(2)) poe('cida_terco', 1, 'cida'); if (b(3)) poe('m', -1, 'mago'); if (b(4)) poe('k', -1, 'macaco'); if (b(5)) poe('upper_acerolito', -1, rota === 'upperflags' ? 'x' : 'upper');
  const S = { flags: { rotaSala: rota, dec, douradexIgnorou: rota === 'navio' && !b(0), centro: { mata: 6, boneRos: b(6) ? 'devolvido' : 'ficou', abandonou: b(7) ? 1 : undefined } } }, r = amigos(S, { vila: { larenjo: b(8) ? 1 : 0 } });
  const quer = ORDEM.filter(id => ({ serjao: !b(7), rosengo: b(6), mago: !b(3), macaco: !b(4), douradex: q === 'douradex' && b(0), bicho: q === 'bicho' && b(0), upper: q === 'upper' && b(0), acerolito: !b(7) && !b(5), larenjo: !b(7) && b(8), distinto: b(1), cida: b(2) })[id]);
  n++; vistos.add(r.join()); if (r.join() !== quer.join()) { certo = false; console.log(rota, m, r.join(), '≠', quer.join()); }
}
eh(`${n} campanhas, ${vistos.size} grupos diferentes, todos como esperado`, certo); eh('ninguém também é um grupo possível', vistos.has(''));
eh('boné não devolvido: sem Rosengo', !amigos({ flags: { centro: { mata: 6, boneRos: 'ficou' } } }).includes('rosengo')); eh('save sem flags não quebra', Array.isArray(amigos({}))); eh('promessa quebrada: sem Uper Fléguis', !amigos({ flags: { rotaSala: 'upperflags', dec: { upper_promessa: { v: -2, x: 1, q: 'upper' }, a: { v: 3, q: 'upper' } } } }).includes('upper'));
eh('todo amigo tem ataque, vida e conversa', ORDEM.every(k => ALIADOS[k].arma && ALIADOS[k].vida > 0 && ALIADOS[k].fim.length > 1)); console.log(ruim ? ruim + ' falha(s)' : 'tudo certo'); process.exit(ruim ? 1 : 0);
