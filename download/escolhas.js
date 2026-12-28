// Escolhas e consequências (v1.0). Uma decisão vale UMA vez por campanha: repetir a conversa não soma nada.
// Tudo mora em S.flags.dec, então sobrevive a salvar, carregar e voltar de fase, e some junto com a campanha.
//
//   E.decide('upper_prometeu', 2, 'upper')  → anota a decisão (valor de -3 a 3) e a relação com 'upper'; true se era nova
//   E.decidiu('upper_prometeu')             → o valor anotado, ou undefined
//   E.quebra('upper_prometeu', -2)          → troca o valor de uma decisão já tomada (promessa não cumprida)
//   E.relacao('upper')                      → soma das decisões com aquele personagem
//   E.saldoMoral()                          → { total, partes } (o que o final leva em conta)
//   E.piorRota() / E.culpas()               → o Julgamento do Homem-Distinto: se abre, e o que ele tem para dizer (v1.17.0)
//   E.calculaFinal()                        → 'A' | 'B' | 'C'  (o D é secreto e tem o caminho dele, em ilha.js)
import { lembra } from './fases/juizo-falas.js';
export const LIMITE_MORTES_ARVORE = 15;

export function pistasDe(S) { return ['recorte', 'diario', 'colorir'].filter(k => S.clues && S.clues[k]).length; }

// puro, sem motor: dá pra testar fora do navegador
export function avalia(S) {
  const F = S.flags || {}, Q = F.centro || {}, partes = [];
  const soma = (nome, v) => { if (v) partes.push([nome, v]); };
  // o conjunto das conversas pesa, mas tem teto: nenhuma resposta sozinha decide o final
  const dec = Object.values(F.dec || {}).reduce((s, d) => s + (d.v || 0), 0);
  soma('decisões', Math.max(-6, Math.min(6, dec)));
  const n = S.noticed || 0; if (n > 1) soma('percepções do Passarex', -(n - 1) * 1.5);
  if ((F.mortesArvore || 0) > LIMITE_MORTES_ARVORE) soma('mortes na árvore', -3);
  if (Q.mata === 6 && Q.boneRos === 'ficou') soma('boné do Rosengo não devolvido', -2);
  const D = F.dec || {}; if (D.cida_promessa && !D.cida_terco) soma('promessa à Dona Cida não cumprida', -2);
  if (pistasDe(S) === 3) soma('todas as pistas', 1);
  if ((S.penas || 0) >= 3) soma('todas as penas', 1);
  return { total: partes.reduce((s, p) => s + p[1], 0), partes };
}
export function decideFinal(S) {
  const Q = (S.flags || {}).centro || {};
  if (Q.abandonou) return 'B';                                                        // largou o Serjão na árvore: sem volta
  if (pistasDe(S) === 3 && (S.penas || 0) >= 3 && (S.noticed || 0) <= 1) return 'C';   // o requisito secreto original continua valendo
  const t = avalia(S).total;
  return t >= 3 ? 'A' : t <= -3 ? 'B' : 'C';
}
// o final secreto (1491) fica fora do alcance de quem abandonou o resgate
export const podeVoltarNoTempo = S => !(((S.flags || {}).centro || {}).abandonou);

/* ---------- v1.17.0: a pior rota e o Julgamento (fases/juizo.js) ----------
   Só entra aqui o que ACONTECEU nesta campanha (S.flags). O que nunca foi começado não conta.
   As contas respeitam o que o jogo permite no mesmo save:
   · navio, upperflags e bicho se excluem (S.flags.rotaSala): só se cobra o pior desfecho da rota jogada;
   · quem larga o Serjão na árvore não chega à cena de devolver o boné: se já estava com ele, o boné ficou do mesmo jeito (mata 2 a 4);
   · a missão da Dona Cida e as da Vila do Precipício valem uma vez para todos os saves: quem já fez tudo em outra campanha não tem o que abandonar nesta. */
export const VILA_FAVORES = ['pat', 'ped', 'fof', 'col', 'per'];
export function culpas(S) {
  const F = S.flags || {}, Q = F.centro || {}, D = F.dec || {}, M = F.missoes || {}, U = F.upper || {}, r = F.rotaSala, l = [], tem = id => !!D[id];
  if (Q.abandonou) l.push('serjao');
  if (Q.boneRos === 'ficou' || (Q.abandonou && Q.mata >= 2 && Q.boneRos !== 'devolvido')) l.push('bone');
  if (tem('cida_promessa') && !tem('cida_terco')) l.push('cida');
  if ((!r || r === 'navio') && (F.douradexIgnorou || tem('dour_ignorou'))) l.push('douradex');
  if (!r || r === 'upperflags') { if (tem('upper_tocou') || (D.upper_promessa || {}).x) l.push((D.upper_promessa || {}).x ? 'upper_jura' : 'upper'); else if (U.bat === 'fugiu') l.push('upper_fuga'); if (U.acero === 'mandou') l.push('descalco'); }
  if (!r || r === 'bicho') { if (tem('bicho_batalha')) l.push('bicho'); if (tem('bicho_escondeu')) l.push('bicho_mentira'); }
  for (const id of VILA_FAVORES) if (M[id] === 'ini') l.push('vila_' + id);
  return l;
}
// a pior combinação que cabe num save: final B, o pior desfecho da rota da sala, alguém largado para trás (o Serjão ou o boné do Rosengo) e uma promessa abandonada
export function piorRota(S, META = {}) {
  const F = S.flags || {}, l = culpas(S), tem = id => l.includes(id), M = F.missoes || {}; if ((F.final || decideFinal(S)) !== 'B' || F.piadoTodos) return false;
  if (!['douradex', 'upper', 'upper_jura', 'upper_fuga', 'bicho'].some(tem) || !(tem('serjao') || tem('bone'))) return false;
  if (tem('cida') || l.some(k => k.startsWith('vila_'))) return true;
  // veterano: não sobrou promessa nenhuma para quebrar. Aí só serve o pior de todos: largar o Serjão com o boné no bolso, sem ter ajudado ninguém nesta campanha
  const q = (META.vilarejo || {}).q || {}, sobrou = VILA_FAVORES.some(k => (q[k] || 0) < 9) || !((META.terco || {}).st), ajudou = Object.values(M).includes('fim') || !!(F.dec || {}).cida_terco;
  return !sobrou && !ajudou && tem('serjao') && tem('bone');
}

export function instalarEscolhas(E) {
  const S = E.state, dec = () => (S.flags.dec = S.flags.dec || {});
  const lim = v => Math.max(-3, Math.min(3, +v || 0));
  E.decide = (id, valor, quem) => {
    const d = dec(); if (d[id]) return false;
    d[id] = { v: lim(valor), q: quem || '' }; E.salvaFlags && E.salvaFlags(); return true;
  };
  E.quebra = (id, valor) => { const d = dec(); if (!d[id] || d[id].x) return false; d[id].v = lim(valor); d[id].x = 1; E.salvaFlags && E.salvaFlags(); return true; };
  E.decidiu = id => (dec()[id] || {}).v;
  E.relacao = quem => Object.values(dec()).reduce((s, d) => s + (d.q === quem ? d.v : 0), 0);
  E.saldoMoral = () => avalia(S);
  E.calculaFinal = () => decideFinal(S);
  E.podeVoltarNoTempo = () => podeVoltarNoTempo(S);
  E.piorRota = () => piorRota(S, E.META || {});
  E.culpas = () => culpas(S);
  // v1.17.0: a fita foi reescrita, menos ele. Na primeira conversa com o Homem-Distinto depois do Juízo, seja onde for, ele conta que lembra (META.juizo não é apagado com o save); depois, uma frase por campanha
  const conversa = E.conversa; E.conversa = async (linhas, ...r) => {
    const M = E.META && E.META.juizo, i = M && E.L && E.L.id !== 'juizo' && Array.isArray(linhas) ? linhas.findIndex(l => l && l[0] === 'HOMEM-DISTINTO') : -1; if (i < 0 || S.flags.distintoLembrou) return conversa(linhas, ...r);
    const breve = !!M.lembrou, cor = linhas[i][2], novas = lembra(M, breve); S.flags.distintoLembrou = 1; E.salvaFlags && E.salvaFlags(); if (breve) M.ditas = (M.ditas || 0) + 1; else M.lembrou = 1; E.salvarMeta();
    const v = await conversa([...linhas.slice(0, i), ...novas.map(l => l[0] === 'HOMEM-DISTINTO' ? [l[0], l[1], cor || l[2], l[3]] : l), ...linhas.slice(i)], ...r); if (!breve && E.conquista) E.conquista('juizo'); return v;
  };
}
