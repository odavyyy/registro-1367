// GUARDA-ROUPA (v1.11.0) · o catálogo da tela QUEM É VOCÊ?: cores, rostos, penteados e peças. O desenho de cada uma está em boneco3d.js.
// Peça nova: uma linha em ITENS e o desenho no boneco. preco = moedas · conq = conquista · como = o que fazer · prova(META) = segredo ou desafio. Sem nada disso, é grátis
export const PELES = ['#f6d6b8', '#eec29a', '#d6a072', '#b07a4e', '#8a5634', '#5e3a22', '#fbe6d6', '#432818'];
export const CABELOS = ['#1a1412', '#4a2a18', '#8a5a2a', '#d8b060', '#c8502a', '#e8e4dc', '#4a7ad8', '#d85a9a', '#4aa860', '#8a5ad8', '#7a7a82', '#d8302c'];
export const TECIDOS = ['#e8e0d0', '#c8302c', '#2a3a6a', '#2a7a4a', '#d8a020', '#7a3a6a', '#222028', '#e88aa8', '#3aa0c8', '#e8742a', '#6a4a30', '#8a94a0', '#9ad0b0', '#5a1420'];
export const OLHOS = ['#17121a', '#5a3418', '#2a6a3a', '#2a5ab8', '#7a8a98', '#8a2a9a', '#c8302c', '#d8a020'];
export const ESTILOS = [['curto', 'Curto'], ['comprido', 'Comprido'], ['franja', 'Franja'], ['topete', 'Topete'], ['chanel', 'Chanel'], ['cacheado', 'Cacheado'], ['rabo', 'Rabo de cavalo'], ['chiquinhas', 'Chiquinhas'], ['trancas', 'Tranças'], ['dreads', 'Dreads'], ['black', 'Black'], ['moicano', 'Moicano'], ['coque', 'Coque'], ['raspado', 'Raspado'], ['careca', 'Careca']];
export const ROSTOS = [['padrao', 'Tranquilo'], ['sorriso', 'Sorriso'], ['serio', 'Sério'], ['animado', 'Animado'], ['sono', 'Com sono'], ['espanto', 'Que isso?'], ['bravo', 'Bravo'], ['sardas', 'Sardas'], ['corado', 'Corado'], ['cilios', 'Cílios'], ['cicatriz', 'Cicatriz']];
export const BARBAS = [['nada', 'Nada'], ['bigode', 'Bigode'], ['cavanhaque', 'Cavanhaque'], ['barba', 'Barba'], ['barbona', 'Barbona']];
export const PORTES = [['magro', 'Magro'], ['medio', 'Médio'], ['forte', 'Forte']];

export const SLOTS = [['roupa', 'PARTE DE CIMA'], ['estampa', 'ESTAMPA'], ['baixo', 'PARTE DE BAIXO'], ['pe', 'CALÇADO'], ['chapeu', 'CABEÇA'], ['rosto', 'ÓCULOS E MÁSCARA'], ['pescoco', 'PESCOÇO'], ['costas', 'COSTAS']];
export const ITENS = [
  // parte de cima. As que têm cor: 1 usam a cor de camisa escolhida em CORES; só elas recebem estampa
  ['roupa', 'camiseta', 'Camiseta', { cor: 1 }], ['roupa', 'regata', 'Regata', { cor: 1 }], ['roupa', 'manga', 'Manga comprida', { cor: 1 }], ['roupa', 'moletom', 'Moletom', { cor: 1 }], ['roupa', 'xadrez', 'Camisa xadrez', { cor: 1 }],
  ['roupa', 'polo', 'Polo', { cor: 1, preco: 3 }], ['roupa', 'jeans', 'Jaqueta jeans', { preco: 6 }], ['roupa', 'macacao', 'Macacão', { cor: 1, preco: 7 }], ['roupa', 'vestido', 'Vestido', { cor: 1, preco: 8 }],
  ['roupa', 'couro', 'Jaqueta de couro', { preco: 11 }], ['roupa', 'terno', 'Terno distinto', { preco: 14 }], ['roupa', 'manto', 'Manto Sagrado do Clubex', { preco: 25, raro: 1, sobre: 'A camisa 67. Quem veste, honra.' }],
  ['roupa', 'capitao', 'Casaca de 1491', { conq: 'navegador', como: 'Chegue às Américas' }], ['roupa', 'avental', 'Avental do Serjão', { conq: 'espeto', como: 'Peça um espeto pro Serjão' }],
  ['estampa', 'lisa', 'Lisa'], ['estampa', 'listras', 'Listrada'], ['estampa', 'estrela', 'Estrela'], ['estampa', 'coracao', 'Coração', { preco: 2 }], ['estampa', 'raio', 'Raio', { preco: 3 }], ['estampa', 'fita', 'Fita VHS', { preco: 4 }], ['estampa', 'fiufiu', 'Fiu fiu', { preco: 6 }],
  ['estampa', 'sete', 'Camisa 67', { conq: 'segredos', como: 'Ache os 12 segredos' }], ['estampa', 'aura', 'Camisa AURA', { conq: 'moedas', como: 'Junte 40 moedas' }],
  ['baixo', 'calca', 'Calça', { cor: 1 }], ['baixo', 'bermuda', 'Bermuda', { cor: 1 }], ['baixo', 'saia', 'Saia', { cor: 1 }], ['baixo', 'moletom', 'Calça de moletom', { cor: 1 }], ['baixo', 'rasgado', 'Jeans rasgado', { preco: 5 }], ['baixo', 'cargo', 'Calça cargo', { cor: 1, preco: 6 }], ['baixo', 'clubex', 'Calção do Clubex', { preco: 9, raro: 1 }],
  ['pe', 'normal', 'Tênis comum'], ['pe', 'botas', 'Botas'], ['pe', 'chinelo', 'Chinelo'], ['pe', 'descalco', 'Descalço'], ['pe', 'cano', 'Cano alto', { preco: 5 }], ['pe', 'social', 'Sapato social', { preco: 7 }], ['pe', 'fleguis', 'Uper fléguis', { preco: 15 }],
  ['chapeu', 'nada', 'Nada'], ['chapeu', 'bone', 'Boné vermelho'], ['chapeu', 'gorro', 'Gorro de Natal'], ['chapeu', 'touca', 'Touca'], ['chapeu', 'bandana', 'Bandana'],
  ['chapeu', 'laco', 'Laço', { preco: 3 }], ['chapeu', 'cartola', 'Mini cartola', { preco: 5 }], ['chapeu', 'palha', 'Chapéu de palha', { preco: 6 }], ['chapeu', 'dourado', 'Boné Douradex', { preco: 8 }], ['chapeu', 'fone', 'Fone de ouvido', { preco: 9 }], ['chapeu', 'gato', 'Orelhas de gato', { preco: 10 }],
  ['chapeu', 'aureola', 'Auréola de aura', { conq: 'portoes', como: 'Zere o jogo' }], ['chapeu', 'coroa', 'Coroa', { conq: 'nota_s', como: 'Tire nota S na luta' }],
  ['chapeu', 'ferro', 'Coroa de ferro', { conq: 'ferro', como: 'Zere o jogo na Alma de Ferro' }],
  ['chapeu', 'mago', 'Chapéu de mago', { conq: 'final_c', como: 'Veja o final secreto' }], ['chapeu', 'pato', 'Pato de cabeça', { prova: M => M.egg && M.egg.pato, como: '??? Alguém no Plantão gosta de ser apertado' }],
  ['rosto', 'nada', 'Nada'], ['rosto', 'oculos', 'Óculos'], ['rosto', 'redondo', 'Óculos redondos', { preco: 3 }], ['rosto', 'mascara', 'Máscara', { preco: 4 }], ['rosto', 'tresd', 'Óculos 3D', { preco: 6 }], ['rosto', 'monoculo', 'Monóculo', { preco: 8 }],
  ['rosto', 'escuros', 'Óculos escuros', { conq: 'plantao', como: 'Sobreviva ao Plantão' }],
  ['rosto', 'tapaolho', 'Tapa-olho', { conq: 'navegador', como: 'Chegue às Américas' }], ['rosto', 'focinho', 'Focinho do Rosengo', { conq: 'fliperama', como: 'Recupere o boné do Rosengo' }],
  ['pescoco', 'nada', 'Nada'], ['pescoco', 'cachecol', 'Cachecol'], ['pescoco', 'lenco', 'Lenço', { preco: 3 }], ['pescoco', 'gravata', 'Gravata', { preco: 5 }], ['pescoco', 'borboleta', 'Gravata-borboleta', { preco: 5 }], ['pescoco', 'corrente', 'Corrente de ouro', { preco: 12 }],
  ['pescoco', 'medalha', 'Medalha do vigia', { prova: M => M.sobra, como: 'Vença o Plantão com 35% de bateria ou mais' }],
  ['costas', 'nada', 'Nada'], ['costas', 'mochila', 'Mochila'], ['costas', 'violao', 'Violão', { preco: 9 }], ['costas', 'capa', 'Capa vermelha', { preco: 10 }], ['costas', 'espetao', 'Espetão', { preco: 13 }], ['costas', 'bandeira', 'Bandeira do Clubex', { preco: 16, raro: 1 }],
  ['costas', 'asas', 'Asas do bando', { conq: 'final_d', como: 'Veja o final do tempo' }], ['costas', 'goiaba', 'Goiabona', { prova: M => M.egg && M.egg.giro, como: '??? Deixe o boneco bem tonto' }],
].map(([slot, id, nome, c = {}]) => {
  // a chave do que foi comprado: as peças antigas continuam com a de antes. Nome repetido em outro lugar ganha o do lugar na frente
  const antiga = ['nada', 'normal', 'lisa', 'moletom', 'clubex'].includes(id); return Object.assign({ slot, id, nome, chave: antiga ? slot + '_' + id : id }, c);
});
export const PADRAO = { roupa: 'camiseta', estampa: 'lisa', baixo: 'calca', pe: 'normal', chapeu: 'bone', rosto: 'nada', pescoco: 'nada', costas: 'nada' };
export const CORPO = { genero: 'menino', pele: PELES[1], cabelo: CABELOS[1], estilo: null, camisa: TECIDOS[0], calca: TECIDOS[2], face: 'padrao', barba: 'nada', olhos: OLHOS[0], porte: 'medio' };
export const TEM_ESTAMPA = ['camiseta', 'regata', 'manga', 'moletom'];
// a cor da manga em 1ª pessoa (mao.js, piado.js)
export const manga = (look, c) => ({ regata: c.pele, vestido: c.pele, jeans: '#4a6a94', couro: '#241e22', terno: '#22222c', manto: '#1b1030', capitao: '#6a1a2a', avental: '#f0ece0' })[look && look.roupa] || c.camisa;
