// O que o Homem-Distinto sabe (v1.17.0). A chave é a de culpas() em escolhas.js: [o que aparece nas paredes de texto da batalha, o que ele diz no trono, como ele lembra na próxima fita]
// Só entra na boca dele o que aconteceu de verdade na campanha: quem não tem a culpa não ouve a frase.
export const ACUSA = {
  serjao: ['LARGOU O SERJÃO', 'O Serjão esperou na árvore. A brasa apagou. Você assobiou e foi lutar.', 'deixou o Serjão na árvore'],
  bone: ['FICOU COM O BONÉ', 'O boné do Rosengo nunca voltou para a cabeça dele.', 'ficou com o boné do Rosengo'],
  cida: ['NÃO DEVOLVEU O TERÇO', 'A Dona Cida ainda procura o terço. Você disse “pode deixar”. Ela deixou.', 'prometeu o terço à Dona Cida'],
  douradex: ['VIROU O LEME', 'O Douradex apontou o rumo. Você virou o leme para o outro lado.', 'ignorou o Douradex'],
  upper: ['PISOU NO SAGRADO', 'Você encostou nos tênis sagrados da Uper Fléguis, com ela dormindo.', 'mexeu nos tênis da Uper Fléguis'],
  upper_jura: ['QUEBROU A JURA', 'Você jurou ao Marcão que não tocaria nos tênis da Uper Fléguis. Tocou.', 'quebrou a jura feita ao Marcão'],
  upper_fuga: ['FUGIU DA CALÇADA', 'Você fugiu da Uper Fléguis e deixou a Calçada Sagrada sozinha.', 'fugiu da Uper Fléguis'],
  descalco: ['MANDOU EMBORA DESCALÇO', 'Você mandou embora, descalço, um Acerolito que só queria um par de tênis.', 'mandou um Acerolito embora descalço'],
  bicho: ['BATEU NO BICHO', 'O Bicho que Sabe não sabia o que fazer. Você bateu nele até ele parar de perguntar.', 'bateu no Bicho que Sabe'],
  bicho_mentira: ['ESCONDEU A VERDADE', 'Você escondeu do Bicho o que achou no arquivo dele. Logo dele, que só queria saber.', 'mentiu para o Bicho que Sabe'],
  vila_pat: ['LARGOU O EXAME', 'O Batata ainda espera o exame para saber quem é o pai dele. Você disse que levava.', 'largou o exame do Batata'],
  vila_ped: ['LARGOU AS PEDRAS', 'O Sigma ainda conta as pedras que você disse que ia buscar.', 'largou as pedras do Sigma'],
  vila_fof: ['LARGOU A FOFOCA', 'O Ouriço contou um segredo para você levar. Você não levou a lugar nenhum.', 'largou o recado do Ouriço'],
  vila_col: ['LARGOU O PRESO', 'O Jerualdo pediu uma colher. Uma colher, Jogador. E você não voltou.', 'deixou o Jerualdo esperando a colher'],
  vila_per: ['LARGOU A PERUCA', 'A Grizelda ficou sem a peruca. Você disse que já voltava.', 'deixou a Grizelda sem a peruca'],
};
const HD = 'HOMEM-DISTINTO', C = '#ffe9a8', EU = 'VOCÊ', T = { anim: 'treme' }, l = (t, x) => [HD, t, C, x];
// o discurso do trono. A ordem e as palavras são do roteiro do Davy; as culpas entram no lugar de "citar as coisas"
export function discurso(culpas, vezes = 0) {
  return { abre: [l('Você... Jogador.'), l('Você chegou.'), l('É, eu sei o que você fez, eu sempre sei.'), ...(vezes ? [l('De novo, Jogador. A fita mudou. Você, não.')] : []), l('Talvez esse seja meu fardo, mas sei que acima de tudo, eu devo cuidar disso.'), l('Como guardião destes portões, não estou mais no mesmo nível que o pássaro, muito menos no mesmo nível que você.'), l('Eu vou além disso tudo.')],
    acusa: [l('Eu sei o que você fez nessa fita. Eu sei de tudo.'), ...culpas.filter(k => ACUSA[k]).map(k => l(ACUSA[k][1])), l('E, no fim, você apagou todos eles.')],
    sentenca: [l('Já que fez todo esse caminho por conta própria, devo agora julgá-lo.'), l('Não...'), l('Espera, julgá-lo não é o termo correto.')], fim: [l('Junto desta fita, irei destruí-lo e depois reconstruir tudo da maneira que sempre devia ter sido.', T), l('Te desejo uma boa sorte.')] };
}
// o reencontro: fita nova, save novo, e ele lembra. M = META.juizo (sobrevive à fita reescrita)
export function lembra(M, breve) {
  if (breve) return [l(['Eu ainda lembro do tribunal, Jogador. Só não conto para os outros.', 'A minha testa ainda dói. Você sabe por quê. Eu também.', 'Esta fita está limpa. Eu estou de olho para que continue.'][(M.ditas || 0) % 3])];
  const q = M.quedas || 0, c = (M.culpas || []).filter(k => ACUSA[k]).slice(0, 3).map(k => ACUSA[k][2]);
  return [l('Espere.'), l('Esta fita é nova. As colinas são novas. O seu save é novo.'), l('Você não é.'), [EU, '(Ele está segurando a cartola com força demais.)'], l('Eu reescrevi tudo naquela noite. Cada arquivo, cada praça, cada um deles. Só esqueci de reescrever um: eu.'),
    ...(c.length ? [l('Eu lembro de quem ' + (c.length > 1 ? c.slice(0, -1).join(', ') + ' e ' + c[c.length - 1] : c[0]) + '.')] : []),
    l(q ? `Eu lembro do tribunal. Lembro de você cair ${q === 1 ? 'uma vez' : q + ' vezes'}, e levantar ${q === 1 ? 'uma' : q}. E lembro da última goiaba, bem aqui na testa.` : 'Eu lembro do tribunal. Você não caiu nenhuma vez. E lembro da última goiaba, bem aqui na testa.'),
    ...((M.vezes || 1) > 1 ? [l(`E não foi uma vez só. Foram ${M.vezes}.`)] : []), l('Ninguém mais lembra. Fica entre nós dois.'), l('Desta vez, faça diferente. Eu vou saber.')];
}
