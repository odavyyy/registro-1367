// Escolhas e consequências (v1.0). Uma decisão vale UMA vez por campanha: repetir a conversa não soma nada.
// Tudo mora em S.flags.dec, então sobrevive a salvar, carregar e voltar de fase, e some junto com a campanha.
//
//   E.decide('upper_prometeu', 2, 'upper')  → anota a decisão (valor de -3 a 3) e a relação com 'upper'; true se era nova
//   E.decidiu('upper_prometeu')             → o valor anotado, ou undefined
//   E.quebra('upper_prometeu', -2)          → troca o valor de uma decisão já tomada (promessa não cumprida)
//   E.relacao('upper')                      → soma das decisões com aquele personagem
//   E.saldoMoral()                          → { total, partes } (o que o final leva em conta)
//   E.calculaFinal()                        → 'A' | 'B' | 'C'  (o D é secreto e tem o caminho dele, em ilha.js)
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
}
