// OS AMIGOS DO FINAL C (v1.4.0): quem aparece na praça depende da campanha inteira. Decepcionou, não vem.
//   amigos(S, META) → lista de ids. Puro, sem motor: testado em testes/regras-piado.mjs com todas as combinações.
//   ALIADOS[id]     → desenho, vida, ataque e falas de cada um
const rel = (F, q) => Object.values(F.dec || {}).reduce((s, d) => s + (d.q === q ? d.v || 0 : 0), 0);
export const ORDEM = ['serjao', 'rosengo', 'mago', 'macaco', 'douradex', 'bicho', 'upper', 'acerolito', 'larenjo', 'distinto', 'cida'];
export function amigos(S, META = {}) {
  const F = S.flags || {}, Q = F.centro || {}, D = F.dec || {}, P = F.portas || {}, r = F.rotaSala, v = id => (D[id] || {}).v;
  if (F.piadoTodos) return ORDEM.slice();   // pelo menu de capítulos: todo mundo
  const foi = (id, antigo) => r ? r === id : antigo;   // a rota da sala de brincar (antes da v1.1 dava pra passar por mais de uma)
  const vem = {
    serjao: !Q.abandonou,                                                                     // não foi largado na árvore
    rosengo: Q.boneRos ? Q.boneRos === 'devolvido' : Q.mata === 6 && !Q.abandonou,            // o boné voltou pra cabeça dele
    mago: rel(F, 'mago') >= 0, macaco: rel(F, 'macaco') >= 0,
    douradex: foi('navio', true) && !F.douradexIgnorou && !D.dour_ignorou && rel(F, 'douradex') >= 0,   // você ouviu o rumo
    bicho: foi('bicho', !!P.bicho) && !D.bicho_batalha && rel(F, 'bicho') >= 0,               // você perdoou em vez de bater
    upper: foi('upperflags', !!P.upperflags) && !D.upper_tocou && !(D.upper_promessa || {}).x && rel(F, 'upper') > 0,   // os tênis ficaram na caixa
    acerolito: !Q.abandonou && !(v('upper_acerolito') < 0),
    larenjo: !Q.abandonou && !!((META.vila || {}).larenjo),                                   // você parou pra conversar com ele
    distinto: v('vila_distinto') > 0, cida: !!D.cida_terco,
  };
  return ORDEM.filter(k => vem[k]);
}
// club: desenho do elenco · alt: altura · vida · cad: segundos entre ataques · dano · arma (desenho em piado.js) · vel do projétil
// chega: a frase de quem entra na praça · fim: as conversas depois da batalha (sempre [quem, texto]: é assim que a dublagem acha as falas)
export const ALIADOS = {
  serjao: { quem: 'SERJÃO', cor: '#ffb070', club: 'serjao', alt: 1.8, vida: 7, cad: 2.4, dano: 3, arma: 'espeto', vel: 22, chega: ['SERJÃO', 'Sozinho nada! Eu trouxe a brasa e trouxe os espetos.'],
    fim: [[['SERJÃO', 'Olha a minha praça. Não sobrou nem o carvão.'], ['SERJÃO', 'Mas eu te digo uma coisa: você me tirou daquela árvore. Hoje eu só devolvi o favor.']], [['SERJÃO', 'Quando reconstruírem isso aqui, o primeiro espeto é seu. Só se pedir.']]] },
  rosengo: { quem: 'EL ROSENGO', cor: '#ff8fb1', club: 'rosengo', alt: 1.75, vida: 5, cad: 3, dano: 3.4, arma: 'bone', vel: 19, chega: ['EL ROSENGO', '¡EL ROSENGO! O boné que você devolveu, El Rosengo vai jogar na cara dele!'],
    fim: [[['EL ROSENGO', 'O boné voltou todas as vezes. Igualzinho você.'], ['EL ROSENGO', 'El Rosengo olhou no fundo do bico dele. Lá dentro só tinha fome e um pouco de medo.']], [['EL ROSENGO', 'O show de hoje está cancelado. O de amanhã, não. ¡EL ROSENGO!']]] },
  mago: { quem: 'MAGO', cor: '#c8a0ff', club: 'mago', alt: 1.85, vida: 5, cad: 2.8, dano: 3.2, arma: 'magia', vel: 17, chega: ['MAGO', 'As esferas me mostraram esta praça, viajante. Só não mostraram quem ganha.'],
    fim: [[['MAGO', 'Ele bebeu o café, engoliu a noite e mesmo assim perdeu. Aura não se absorve, viajante.'], ['MAGO', 'Você perguntou quem era o caminho inteiro. Repare em quem veio. É uma resposta.']], [['MAGO', 'Aquele portal não leva pra casa. Leva pro que ficou gravado.']]] },
  macaco: { quem: 'MACACO', cor: '#e8b070', club: 'macaco', alt: 1.35, vida: 5, cad: 2.2, dano: 2.6, arma: 'pocao', vel: 18, chega: ['MACACO', 'Abasteci a máquina de goiaba! E sobrou poção. Sobrou MUITA poção.'],
    fim: [[['MACACO', 'Joguei a poção errada três vezes. As três funcionaram.'], ['MACACO', 'A máquina de goiaba aguentou. Eu falei que aguentava. Eu não tinha certeza.']], [['MACACO', 'Se nascer uma goiabeira no meio dessa praça, fui eu.']]] },
  douradex: { quem: 'DOURADEX', cor: '#ffd23a', club: 'douradex', alt: 1.9, vida: 6, cad: 2.6, dano: 3, arma: 'ouro', vel: 21, chega: ['DOURADEX', 'Você confiou no meu rumo em 1491. Agora eu confio no seu.'],
    fim: [[['DOURADEX', 'Gastei todo o meu ouro naquele bico. Foi o melhor negócio da minha vida.'], ['DOURADEX', 'Ele fugiu pro norte. É por ali. Mas não vá.']], [['DOURADEX', 'Tem gente que passa a viagem inteira sem ouvir o rumo. Você ouviu.']]] },
  bicho: { quem: 'BICHO QUE SABE', cor: '#9fe3aa', club: 'bicho', alt: 1.8, vida: 6, cad: 2.9, dano: 3.1, arma: 'livro', vel: 18, chega: ['BICHO QUE SABE', 'Eu sei como isto termina. QUE NADA! Não sei. Vim descobrir junto.'],
    fim: [[['BICHO QUE SABE', 'Consultei os autos. Não consta ninguém que tenha vencido o Piado Supremo. Vou ter que abrir uma ficha.'], ['BICHO QUE SABE', 'No campo do nome eu deixei em branco. Você preenche quando souber.']], [['BICHO QUE SABE', 'Você podia ter me batido naquele arquivo. Você perdoou. Isso eu anotei a caneta.']]] },
  upper: { quem: 'UPER FLÉGUIS', cor: '#9fd8ff', club: 'uperFleguis', alt: 1.85, vida: 6, cad: 2.5, dano: 3, arma: 'tenis', vel: 22, chega: ['UPER FLÉGUIS', 'Meu nariz sentiu essa ruína de longe. Hoje os tênis estão liberados. Pra jogar NELE.'],
    fim: [[['UPER FLÉGUIS', 'A calçada rachou inteira. Mas os tênis estão limpos.'], ['UPER FLÉGUIS', 'Você devolveu o que não era seu. É por isso que eu estou aqui, orgulhosa, com um pé descalço.']], [['UPER FLÉGUIS', 'O outro pé do par está no telhado. Não vou perguntar como.']]] },
  acerolito: { quem: 'ACEROLITO', cor: '#ffd23a', club: 'acerolito', alt: 1.1, vida: 4, cad: 1.8, dano: 1.8, arma: 'acerola', vel: 20, chega: ['ACEROLITO', 'Que isso? Que isso?! É ENORME! Eu ajudo mesmo assim!'],
    fim: [[['ACEROLITO', 'Que isso? A gente ganhou? A GENTE GANHOU?'], ['ACEROLITO', 'Eu fechei o olho o tempo todo. Acertei tudo.']], [['ACEROLITO', 'Vou contar em Matagalé. Ninguém vai acreditar. Eu também não acredito.']]] },
  larenjo: { quem: 'EL LARENJO', cor: '#ffa94a', club: 'larenjo', alt: 1.9, vida: 5, cad: 2.4, dano: 2.6, arma: 'confete', vel: 17, chega: ['EL LARENJO', '¡EL LARENJO! É festa? Não é festa? El Larenjo transforma em festa!'],
    fim: [[['EL LARENJO', 'El Larenjo ficou triste com a praça. Aí El Larenjo lembrou que o chapéu continua firme.'], ['EL LARENJO', 'O primo lutou bonito. El Larenjo chorou voando.']], [['EL LARENJO', 'Quando a cidade ficar de pé, a festa é aqui. Você é o primeiro convidado.']]] },
  distinto: { quem: 'HOMEM-DISTINTO', cor: '#ffe9a8', club: 'homemDistinto', alt: 1.95, vida: 6, cad: 3.2, dano: 3.6, arma: 'aura', vel: 20, chega: ['HOMEM-DISTINTO', 'Boa noite. Os quatro marcos responderam por você. Eu também respondo.'],
    fim: [[['HOMEM-DISTINTO', 'Vencer com aura é distinto. Vencer com amigos é espirituoso.'], ['HOMEM-DISTINTO', 'Os Portões ficam em outro caminho. Este aqui termina num arquivo.']], [['HOMEM-DISTINTO', 'Atravesse quando estiver pronto. Ninguém aqui vai apressar você.']]] },
  cida: { quem: 'DONA CIDA', cor: '#f0a8c8', alt: 1.6, vida: 4, cad: 3.4, dano: 3.2, arma: 'bolsa', vel: 18, chega: ['DONA CIDA', 'Você achou o meu terço, meu bem. Hoje eu rezei por você. E trouxe a bolsa.'],
    fim: [[['DONA CIDA', 'Minha Nossa Senhora, que estrago. Mas a igreja ficou de pé, viu? Ficou de pé.'], ['DONA CIDA', 'Eu nunca tinha dado uma bolsada em ninguém. Deus me perdoe. Foi ótimo.']], [['DONA CIDA', 'Vai com Deus, meu bem. E come alguma coisa, que você está pálido.']]] },
};
export function desenhaCida() {
  const cc = document.createElement('canvas'); cc.width = 48; cc.height = 96; const g = cc.getContext('2d');   // o mesmo desenho da praça (centro.js)
  g.fillStyle = '#c8607a'; g.beginPath(); g.moveTo(14, 36); g.lineTo(34, 36); g.lineTo(40, 94); g.lineTo(8, 94); g.fill();
  g.fillStyle = '#e8c0d0'; g.fillRect(12, 36, 24, 8); g.fillRect(8, 40, 6, 22); g.fillRect(34, 40, 6, 22);
  g.fillStyle = '#d8a888'; g.beginPath(); g.arc(24, 24, 9, 0, 7); g.fill(); g.fillRect(8, 58, 5, 6); g.fillRect(35, 58, 5, 6);
  g.fillStyle = '#d8d8e0'; g.beginPath(); g.arc(24, 18, 9, Math.PI, 0); g.fill(); g.beginPath(); g.arc(24, 8, 4.5, 0, 7); g.fill();
  g.fillStyle = '#1a1a1a'; g.fillRect(20, 24, 2, 2); g.fillRect(27, 24, 2, 2); g.fillStyle = '#a04a5a'; g.fillRect(22, 29, 5, 1); return cc;
}
