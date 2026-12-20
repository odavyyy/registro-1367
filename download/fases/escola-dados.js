// As duas aulas do IFMS: textos, lousas e o cenário de uma sala. (Os textos são dublados: mudou aqui, gere a voz de novo.)
export const VH = { quem: 'PROF. VICTOR HUGO', cor: '#a8d890', titulo: 'HISTÓRIA · SALA 4', lousa: ['HISTÓRIA', '1491 / 1492'],
  aula: [
    { t: 'Boa noite, turma. Sentem. Hoje é a aula que a direção pediu para eu não dar. Por isso eu preparei com carinho.' },
    { t: 'Primeiro, o que os documentos provam. Em 1491, Colombo ainda estava na Espanha, tentando convencer os reis Isabel e Fernando a pagar a viagem.', lousa: ['O QUE SE SABE', '1491: ESPANHA'] },
    { t: 'O acordo só saiu em abril de 1492. No dia três de agosto ele partiu de Palos com três navios: a Niña, a Pinta e a Santa María.', lousa: ['O QUE SE SABE', '3/8/1492: PALOS', 'NIÑA PINTA', 'SANTA MARÍA'] },
    { t: 'No dia doze de outubro, Rodrigo de Triana, um marinheiro da Pinta, gritou que via terra. Era uma ilha das Bahamas. Colombo achou que tinha chegado às Índias.', lousa: ['O QUE SE SABE', '12/10/1492', 'BAHAMAS'] },
    { t: 'E ninguém descobriu nada. Milhões de pessoas já viviam neste continente, havia milhares de anos. Para elas, aquele outubro foi o começo de uma invasão. Isso é História. Anotem.', lousa: ['JÁ TINHA GENTE.', 'MILHÕES.'] },
    { t: 'Agora, a outra parte. Fechem o livro.', lousa: ['LENDA'] },
    { t: 'No acervo do instituto existe uma fita. Nela, um navio cruza o Atlântico em 1491, um ano antes. Na proa, um sujeito dourado. No mastro, um pássaro com rosto de gente, assobiando para o lado certo.', lousa: ['LENDA', 'REGISTRO 1491', 'FIU FIU'] },
    { t: 'Nenhum documento confirma isso. Nenhum. É lenda, e lenda a gente estuda como lenda: quem conta, por que conta, e o que ela tenta esconder.' },
  ],
  pergunta: 'O que a lenda de 1491 esconde?',
  opcoes: [['Que o pássaro guiou o navio.', 'Boa. Se o pássaro guiou o navio, então ele não começou como monstro. Guarde essa dúvida. Ela vale nota.'],
    ['Que alguém levou a fama no lugar dele.', 'Exato. Na lenda, o bando inteiro é apagado da história. E quem é apagado costuma voltar com raiva.'],
    ['Não sei, professor.', 'Resposta honesta. Um historiador que nunca diz não sei está inventando.']],
  fim: ['Eu não posso dizer que a fita é verdadeira. Só posso dizer que, toda vez que eu rebobino, o pássaro está olhando para mim.', 'Estão dispensados. Eu vou buscar uma pizza no centro. E desta vez com o meu nome certo no pedido.'],
  depois: ['Victor.'] };
export const ED = { quem: 'PROF. EDY', cor: '#9fc4f0', titulo: 'PORTUGUÊS · SALA 5', lousa: ['PORTUGUÊS', 'TEMA LIVRE'],
  aula: [
    { t: 'Silêncio, por gentileza. Hoje a oração subordinada vai esperar. O assunto é de segurança nacional: a pontinha do pastel.', lousa: ['A PONTINHA', 'DO PASTEL'] },
    { t: 'Vocês já receberam um pastel perfeito? Dourado, estufado, completo? Não receberam. Faltava uma pontinha. Sempre falta uma pontinha.' },
    { t: 'Dizem que é a massa que encolhe. Dizem que foi a pressa. Eu digo: sujeito oculto.', lousa: ['SUJEITO:', 'OCULTO'] },
    { t: 'Uma pontinha pesa dois gramas. Dois gramas não são nada. Ninguém faz boletim de ocorrência por dois gramas.', lousa: ['1 PONTINHA', '= 2 GRAMAS'] },
    { t: 'Mas um pastel pesa cento e vinte. A cada sessenta pontinhas, some um pastel inteiro. Acompanhem na lousa.', lousa: ['60 PONTINHAS', '= 120 GRAMAS', '= 1 PASTEL'] },
    { t: 'Numa feira grande, são três mil pastéis por domingo. Cinquenta pastéis fantasmas. Por domingo. Por feira. Multipliquem pelo Brasil.', lousa: ['3000 / 60 = 50', 'POR DOMINGO', 'POR FEIRA'] },
    { t: 'Onde está esse dinheiro? Quem declara? Quem come? O trigo sobe, a bolsa cai, o dólar treme, e ninguém olha para o canto do pastel.', lousa: ['TRIGO SOBE', 'BOLSA CAI', 'PASTEL?'] },
    { t: 'Há economias inteiras que quebraram sem saber que o problema era de massa.' },
  ],
  pergunta: 'Professor, quem fica com as pontinhas?',
  opcoes: [['O pasteleiro.', 'Óbvio demais. O pasteleiro também é vítima. Vocês já viram a cara dele no fim da feira?'],
    ['O Passarex.', 'Interessante. Alguém que leva as coisas sem deixar rastro, e assobia enquanto leva. Vou acrescentar ao relatório.'],
    ['O senhor, professor.', 'Próxima pergunta.']],
  fim: ['Para casa: comprem um pastel, meçam os quatro cantos e escrevam trinta linhas. Com introdução, desenvolvimento e desconfiança.', 'Estão dispensados. E guardem a nota fiscal.'],
  depois: ['Se o recheio vazou, não foi acidente. Foi confissão.', 'Trinta linhas. Com margem. A margem também anda sumindo.'] };

export function retratos(E) {   // os rostos das conversas
  for (const [fn, quem, cor] of [['drawVitor', 'PROF. VICTOR HUGO', VH.cor], ['drawEdy', 'PROF. EDY', ED.cor], ['drawManuel', 'MANUEL DA PADEIRA', '#f0c890']]) {
    const c = document.createElement('canvas'); c.width = 240; c.height = 330; const g = c.getContext('2d'); g.translate(120, 316); g.scale(.42, .42); window[fn](g, 1.5, {});
    E.retrato.registra(quem, c, { cor, recorte: { cx: .5, topo: 0, lado: .8 } });
  }
}
export function sala(E, L, c, SZ, H, pM, luz, nome, lousa0) {
  const { THREE } = E, { lam, basic, box } = E, mad = lam({ color: 0xb08a5a }), fer = lam({ color: 0x5a6068 });
  box(9.4, H, .2, pM, c, H / 2, SZ - .1); box(.2, H, 7.8, pM, c - 4.7, H / 2, SZ + 3.9); box(.2, H, 7.8, pM, c + 4.7, H / 2, SZ + 3.9);
  luz(c - 2, SZ + 3.6, true, 10); luz(c + 2, SZ + 3.6, false);
  const cv = document.createElement('canvas'); cv.width = 192; cv.height = 72; const tx = E.texFrom(cv), g = cv.getContext('2d');
  const mostra = ls => {
    g.fillStyle = '#1f4a34'; g.fillRect(0, 0, 192, 72); g.fillStyle = 'rgba(255,255,255,.06)'; for (let k = 0; k < 12; k++) g.fillRect((k * 37) % 180, (k * 23) % 66, 30, 2);
    g.fillStyle = '#eef4e6'; g.textAlign = 'center'; const f = Math.min(22, 60 / ls.length); g.font = `bold ${f | 0}px monospace`;
    ls.forEach((l, i) => g.fillText(l, 96, 36 + (i - (ls.length - 1) / 2) * (f + 2) + f * .35)); tx.needsUpdate = true;
  };
  mostra(lousa0);
  box(4.9, 1.95, .06, mad, c + .7, 1.75, SZ + .04, { occ: false });
  const q = E.add(new THREE.Mesh(new THREE.PlaneGeometry(4.7, 1.76), basic({ map: tx }))); q.position.set(c + .7, 1.75, SZ + .09);
  box(1.5, .76, .6, mad, c + 2.4, .38, SZ + 1.7, { solid: true });
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = c - 3.1 + i * 2.05, z = SZ + 4.2 + j * 1.5; if (Math.abs(x - c) < .7) continue;
    box(.7, .05, .5, mad, x, .72, z); box(.5, .7, .04, fer, x, .36, z - .2, { occ: false }); box(.44, .05, .42, mad, x, .45, z + .55, { occ: false }); box(.44, .5, .05, mad, x, .72, z + .78, { occ: false }); E.solid(x - .36, x + .36, z - .26, z + .8);
    if ((i * 3 + j) % 4 === 1) { const a = E.add(E.club('acerolito', .95)); a.position.set(x, .42, z + .5); }   // alguns Acerolitos matriculados
  }
  const pl = E.canvasTex(96, 14, p => { p.fillStyle = '#2e6a2a'; p.fillRect(0, 0, 96, 14); p.fillStyle = '#fff'; p.font = 'bold 8px monospace'; p.textAlign = 'center'; p.fillText(nome, 48, 10); });
  const pm = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.3, .2), basic({ map: pl }))); pm.position.set(c, 2.35, -1.58);
  return { mostra, quadro: q };
}
