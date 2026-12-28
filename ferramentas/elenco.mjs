// Elenco da dublagem: de onde vem a voz de cada personagem.
//   ref:    falas já gravadas no jogo que servem de amostra (quem já tinha voz continua com a mesma)
//   perfil: perfil do VoiceStudio (só os dois professores, que autorizaram)
//   cria:   voz sintética desenhada no VoiceStudio ("instruct" + semente); a amostra fica em ferramentas/vozes/
// Regra do projeto: nenhuma voz nova imita pessoa real. Só os professores são clonados, com autorização deles.
export const ELENCO = {
  'ÁRVORE': { ref: ['f_1de94109'] }, 'NARRADOR': { ref: ['n_intro'] }, 'PASSAREX': { ref: ['p_vai_pra_casa', 'p_ninguem_vem'] },
  'SERJÃO': { ref: ['f_5dcb5770'] }, 'MAGO': { ref: ['f_350c335e'] }, 'MACACO': { ref: ['f_0b0bf506'] }, 'EL ROSENGO': { ref: ['f_866ff2da'] },
  'PÁSSARO DAS ESFERAS': { ref: ['f_1e41fced'] }, 'PÁSSARO COCÔ': { ref: ['f_4b02063c'] }, 'HOMEM-DISTINTO': { ref: ['f_02db315b'] },
  'PADRE': { ref: ['f_a522f8ae', 'f_d3703638'] }, 'COLOMBO': { ref: ['f_e629e413'] }, 'TONHO': { ref: ['f_da28cc20', 't_terra'] }, 'DOURADEX': { ref: ['d_direita', 'd_eu_falei'] },
  'RATABRUMGA': { ref: ['f_f60b1c60', 'f_ce65253a'] }, 'ACEROLITO ANCIÃO': { ref: ['f_6236717b'] }, 'ACEROLITO VIGIA': { ref: ['f_24872086'] }, 'ACEROLITO PESCADOR': { ref: ['f_d409f895'] },
  'PROF. VICTOR HUGO': { perfil: '32c8d238' }, 'PROF. EDY': { perfil: '7139dff6' },
  'BICHO QUE SABE': { cria: 'male, middle-aged, low pitch', seed: 41, amostra: 'Eu sei muito. Eu sei demasiado. Consultei os autos, e os autos me consultaram de volta.' },
  'EL LARENJO': { cria: 'male, young adult, high pitch', seed: 52, amostra: 'El Larenjo é primo do El Rosengo. Primo favorito, segundo El Larenjo. É festa!' },
  'MARCÃO DA CALÇARIA': { cria: 'male, elderly, very low pitch', seed: 63, vel: .92, amostra: 'Esta calçada é mais velha do que a rua. Prossegui, meus descendentes, com os pés limpos.' },
  'FUNGURURURURURUSUSUSUUP': { cria: 'female, young adult, very high pitch', seed: 74, vel: 1.05, amostra: 'Eu sou a guardiã destes tênis. Orgulhosa, sim. Louca, não. Não chegue mais perto!' },
  'DONA CIDA': { cria: 'female, elderly, moderate pitch', seed: 85, vel: .95, amostra: 'Meu bem, você viu o meu terço por aí? Era da minha avó. Que Deus te acompanhe.' },
  'DONA ACEROLINDA': { cria: 'female, middle-aged, high pitch', seed: 96, amostra: 'Entra, entra! Limpa o pé. O bolo de acerola acabou de sair do forno, está quentinho.' },
  'MESTRE ACEROLIUS': { cria: 'male, elderly, moderate pitch', seed: 107, vel: .95, amostra: 'Todo aluno meu sabe os quatro requisitos de cor. Sente-se, por favor, e abra o caderno.' },
  'SEU CEROLDO': { cria: 'male, elderly, high pitch', seed: 118, amostra: 'Este medidor de aura é de mil novecentos e setenta. Quebrou três vezes, sempre de emoção.' },
  'CEROLINO': { cria: 'male, teenager, moderate pitch', seed: 129, amostra: 'Ninguém encosta nos meus gibis! Eles estão em ordem alfabética, e depois por cheiro.' },
  'HOMEM-CEROLITOS': { igual: 'CEROLINO', semitom: -2.5 },   // é o Cerolino fazendo voz de herói (não conte)
  'MANUEL DA PADEIRA': { cria: 'male, middle-aged, moderate pitch, portuguese accent', seed: 130, amostra: 'Ora pois, entre, que a massa está no ponto. O forno era da padeira, e a padeira mandava.' },
  'ACEROLITO': { cria: 'child, high pitch', seed: 141, amostra: 'Que isso? Você viu aquilo? Eu vi! Não vi. Mas eu ouvi, e foi enorme!' },
  'ACEROLITO DESCALÇO': { cria: 'child, very high pitch', seed: 152, amostra: 'Eu perdi o meu tênis na calçada. Só um. O outro eu nunca tive.' },
  'ZEZÉ': { cria: 'male, child, high pitch', seed: 163, vel: 1.05, amostra: 'Duvido você me pegar! Ninguém nunca me pegou, porque eu sou muito rápido!' },
  'ACEROLITINHO': { igual: 'ACEROLITO DESCALÇO', semitom: 1.5 }, 'ACEROLITO DA PRAÇA': { igual: 'ACEROLITO ANCIÃO', semitom: -1 },
  'PORTEIRO ACEROLITO': { cria: 'male, young adult, low pitch', seed: 174, amostra: 'Alto lá! Ninguém passa sem dizer a senha. Se bem que a senha está escrita na placa.' },
  'ACEROLITO DETETIVE': { cria: 'male, middle-aged, low pitch', seed: 185, vel: .97, amostra: 'O caso é sério. Uma teia na janela, migalhas no chão, e todo mundo com cara de inocente.' },
  'DJ CEROLITO': { cria: 'male, young adult, moderate pitch', seed: 196, vel: 1.05, amostra: 'Solta o som! Hoje a batida é da boa, e quem errar o passo dança de novo!' },
  'MC ACEROLETE': { cria: 'female, young adult, moderate pitch', seed: 207, vel: 1.05, amostra: 'Chega mais, que a rima está pronta! Eu rimo acerola com vitrola e ninguém reclama.' },
  'PESCADOR DO BREJO': { cria: 'male, elderly, low pitch', seed: 218, vel: .93, amostra: 'Fala baixo, que o sapo escuta. Faz quarenta anos que eu pesco neste brejo, e nunca pesquei.' },
  'POLICIAL': { ref: ['po_cafe', 'po_soro'] },
  // v1.7.2: os moradores do sonho da fita
  'PADEIRA': { cria: 'female, middle-aged, moderate pitch', seed: 229, amostra: 'Bom dia, bom dia! O pão saiu agora mesmo do forno, e já perguntou por você.' },
  'COSTUREIRA': { cria: 'female, elderly, low pitch', seed: 240, vel: .95, amostra: 'Segura esta ponta da linha, por favor. A rua ficou torta, vou ter que desmanchar.' },
  'MORADOR DO TETO': { cria: 'male, young adult, moderate pitch', seed: 251, amostra: 'Aqui em cima a gente toma café olhando pra baixo. Ou é o contrário, nunca lembro.' },
  'LAVRADOR': { cria: 'male, middle-aged, low pitch', seed: 262, vel: .95, amostra: 'A terra daqui é boa, mas é distraída. A gente planta milho e colhe segunda-feira.' },
  'DAMA DO VÉU': { cria: 'female, middle-aged, low pitch', seed: 273, vel: .92, amostra: 'Boa noite, querido. Eu guardei um lugar para você, na festa que ainda não aconteceu.' },
  'BARDO': { cria: 'male, young adult, high pitch', seed: 284, amostra: 'Escutem todos esta canção! Ela é comprida, bonita, e eu esqueci como termina.' },
  'GUARDA DA RUA': { cria: 'male, middle-aged, very low pitch', seed: 295, amostra: 'Atenção, cidadão! Nesta rua ninguém corre, ninguém grita e ninguém acorda.' },
  'FERREIRO': { cria: 'male, middle-aged, very low pitch', seed: 306, vel: .95, amostra: 'O ferro conversa com quem tem paciência. Bate devagar, que ele conta tudo.' },
  'BOBO DA CORTE': { cria: 'male, teenager, high pitch', seed: 317, vel: 1.08, amostra: 'Senhoras e senhores, meninos e barris! Quem quer voar levanta a mão, ou o pé!' },
  'VIGIA DO SOL': { cria: 'male, elderly, low pitch', seed: 328, vel: .9, amostra: 'Fale devagar, meu filho. O sol tem o sono leve, e o dia ainda não está pronto.' },
  'MERCADOR': { cria: 'male, middle-aged, high pitch', seed: 339, vel: 1.05, amostra: 'Chega mais, freguês! Tenho sombra comprida, sombra curta e sombra de árvore famosa!' },
  'VIGIA DA TORRE': { cria: 'male, young adult, very low pitch', seed: 350, amostra: 'Daqui de cima eu vejo tudo. Menos a torre, que fica bem embaixo do meu pé.' },
  'MONGE': { cria: 'male, elderly, very low pitch', seed: 361, vel: .88, amostra: 'O silêncio também faz barulho, meu amigo. Basta sentar perto dele e esperar.' },
  'PESCADOR DE LUA': { cria: 'male, elderly, moderate pitch', seed: 372, vel: .95, amostra: 'Hoje a lua está arisca. Joguei a linha três vezes, e ela só deu risada.' },
  'DAMA DA MARÉ': { cria: 'female, young adult, low pitch', seed: 383, vel: .93, amostra: 'A água sobe quando alguém sente saudade. Hoje ela já passou do meu tornozelo.' },
  'REI DE PAPELÃO': { cria: 'male, elderly, high pitch', seed: 394, amostra: 'Eu sou o rei! Fui coroado numa caixa de sapato, com muita pompa e pouca cola!' },
  'ESCUDEIRO': { cria: 'male, teenager, moderate pitch', seed: 405, vel: 1.03, amostra: 'Eu carrego o escudo, a espada e o lanche. O lanche é a parte mais importante.' },
  'JARDINEIRA': { cria: 'female, young adult, moderate pitch', seed: 416, vel: .97, amostra: 'As flores daqui abrem quando alguém boceja. Por isso o jardim está tão bonito.' },
  'GALINHA': { cria: 'female, elderly, very high pitch', seed: 427, vel: 1.05, amostra: 'Com licença, eu estou trabalhando. Quem não pagou o pedágio, volte para a fila.' },
  // v1.8.0: a Vila do Precipício. Vozes sintéticas feitas fora do VoiceStudio (ferramentas/voz-vila.py); a amostra em ferramentas/vozes/ é a mesma voz, para regravar por aqui
  'SIGMA SIGMA BOY': { cria: 'male, middle-aged, very low pitch', seed: 438, vel: .93, amostra: 'Sigma bem-vindo. Sigma eu sou o Sigma Sigma Boy. Sigma ontem eu segurei a lua com um dedo.' },
  'SIGMA JÚNIOR': { igual: 'SIGMA SIGMA BOY', semitom: 17 },
  'BATATA': { cria: 'male, child, moderate pitch', seed: 449, amostra: 'Achei que era o meu pai voltando. Nunca é. Eu sou uma batata, ele é um feiticeiro.' },
  'OURIÇO': { cria: 'male, young adult, very high pitch', seed: 460, vel: 1.08, amostra: 'Cara nova! Senta que eu conto tudo. Fala baixo, que ele está logo ali.' },
  'JERUALDO': { cria: 'male, middle-aged, low pitch', seed: 471, vel: .96, amostra: 'Aproxime-se, inseto. Contemple Jerualdo! O maior inimigo que o Mago já teve!' },
  'GOBLIN DOS IMPOSTOS': { cria: 'male, elderly, high pitch', seed: 482, amostra: 'Alto lá! Taxa de descida, três goiabas. Taxa de subida, três goiabas.' },
  'GRIZELDA': { cria: 'female, middle-aged, high pitch', seed: 493, vel: 1.05, amostra: 'Peruca! Olha a peruca! Cacheada, lisa, com franja e com opinião!' },
  'PINGO': { cria: 'child, very high pitch', seed: 504, amostra: 'Eu nasci careca! Aí todo mundo ficou igual a mim! Foi o melhor dia da minha vida!' },
  'GUARDA GORGULHO': { cria: 'male, middle-aged, low pitch', seed: 515, amostra: 'Prisão da Vila do Precipício. Capacidade, dois presos. Lotação, um abacaxi.' },
  'NABUCO': { cria: 'male, elderly, very low pitch', seed: 526, vel: .95, amostra: 'Bem-vindo à botica do Nabuco. Tenho remédio para tudo, menos para dor nos olhos.' },
  'FUNGA': { cria: 'female, elderly, moderate pitch', seed: 537, vel: .94, amostra: 'Goiaba doce, goiaba azeda! Quer uma? Eu sou um cogumelo, meu bem. Nunca tive cabelo.' },
  'ESQUELÊNCIO': { cria: 'male, elderly, moderate pitch', seed: 548, vel: .95, amostra: 'Todo mundo ficou careca e entrou em pânico. Eu recebi parabéns pela tranquilidade.' },
};
// o mesmo personagem com outro nome na tela
export const APELIDOS = { 'O BICHO QUE SABE': 'BICHO QUE SABE', 'MAGNIFIC CEROLITOS-MAN': 'HOMEM-CEROLITOS', 'SERJÃO DOS ESPETOS': 'SERJÃO', 'RÁDIO CLUBEX FM': 'DJ CEROLITO', 'UPER FLÉGUIS': 'FUNGURURURURURUSUSUSUUP' };
// Sem voz DE PROPÓSITO. O auditor lista, mas não cobra.
export const SILENCIO = [
  [/^NARRAÇÃO$/, 'a história dos Acerolitos (lenda.js) fica sem voz (decisão do Davy, v1.15.0)'],
  [/^VOC[ÊE]$/, 'o protagonista não fala em voz alta (decisão do Davy)'],
  [/^(PLACA|CARTAZ|MONUMENTO|MEMORIAL|BOLETIM|PERGUNTA|RESPOSTA|O NAVIRAIENSE|ARQUIVO DO CLUBEX|FOLHA)/, 'texto escrito: o jogador lê'],
  [/^(ORELHA|TED|MARIVALDA|TUCTUC|CACHORRO)$/, 'cachorros: latido é efeito sonoro, não fala'],
  [/^(LUIS|GUSTAVO|DAVYY)$/, 'pessoas reais da turma: sem autorização de voz, ficam só na legenda'],
  [/^(MACARO\?|PERSONAGENS E CRIAÇÃO|FINAL [A-D] ·|W A S D|A {1,2}D|JOYSTICK|PULA|DASH|TROCA|ESPECIAL|ESPAÇO|CLIQUE|SHIFT|SÉPIA|VIVO|GELADO|JÁ TINHA GENTE|FUI BUSCAR)/, 'texto de interface, não é fala'],
  [/^▒/, 'cidade corrompida do final B: ninguém consegue falar'],
  [/^(BEM-VINDO|JÁ VAI\?|NÃO OLHE)$/, 'placa do sonho: texto escrito, o jogador lê'],
  [/^\?\?\?$/, 'o ser da bolha tem o som dele (sintetizado no jogo)'],
];
const UN = ['zero', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'], DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'], CE = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
export const extenso = n => n < 20 ? UN[n] : n < 100 ? DZ[n / 10 | 0] + (n % 10 ? ' e ' + UN[n % 10] : '') : n === 100 ? 'cem' : n < 1000 ? CE[n / 100 | 0] + (n % 100 ? ' e ' + extenso(n % 100) : '') : (n < 2000 ? 'mil' : extenso(n / 1000 | 0) + ' mil') + (n % 1000 ? (n % 1000 < 100 || n % 100 === 0 ? ' e ' : ' ') + extenso(n % 1000) : '');
const fem = n => extenso(n).replace(/dois$/, 'duas').replace(/um$/, 'uma');
// o que a voz lê (o texto da tela não muda)
export function paraVoz(t) {
  t = t.replace(/\b(\d+) vezes, e levantar (\d+)\b/, (m, a, b) => `${fem(+a)} vezes, e levantar ${fem(+b)}`).replace(/^(E não foi uma vez só\. Foram) (\d+)\.$/, (m, a, n) => `${a} ${fem(+n)}.`);   // 'vezes' é feminino
  t = t.replace(/\b(\d{1,2}) (pessoas|visitas|testemunhas|vezes)\b/g, (m, n, x) => fem(+n) + ' ' + x);
  return t.replace(/mi(?:-i){4,}-?/g, 'miiiiiiii').replace(/^EY-E! E-E! EY EY Ê!$/, 'Êi, ê! Ê, ê! Êi, êi, ê!').replace(/([^\s.,!?:;…])\n/g, '$1, ').replace(/U[ÊE]N/g, 'uêin').replace(/[Ss]qui[k]+/gi, 'skuík').replace(/\([^)]*\)/g, ' ').replace(/\*[^*]*\*/g, ' ').replace(/<[^>]+>/g, ' ').replace(/[“”"¡¿]/g, '').replace(/\[Q\]/g, 'quê').replace(/IFMS/g, 'ífe eme ésse').replace(/\bIF\b/g, 'ífe').replace(/\bTV\b/g, 'tevê').replace(/\bQG\b/g, 'quartel-general').replace(/([Nn]ota(?: é)?) (A\+|[SABC])(?=[.,])/g, (m, n, l) => n + ' ' + { S: 'ésse', 'A+': 'á mais', A: 'á', B: 'bê', C: 'cê' }[l]).replace(/\bDJ\b/g, 'didjei').replace(/\bMC\b/g, 'ême cê')
    .replace(/Cerolitos-Man/gi, 'Cerolitos Mén').replace(/(\d+)%/g, '$1 por cento').replace(/\b(\d{1,4})\b/g, (m, n) => extenso(+n)).replace(/Fungurururururusususuup/gi, 'Fungururu sussuúp').replace(/uper fléguis/gi, 'úper fléguis').replace(/upper flégui/gi, 'úper flégui')
    .replace(/^Ah\. Ah, é\? É\?$/, "Ah... Ah, é? É?").replace(/o assobio não/g, "o assobío não")
    .replace(/XIMILIXIRULICIMII/gi, 'ximili xirulicimí').replace(/V, i, t, o, r/gi, 'vê, i, tê, ó, erre')
    .replace(/[A-ZÀ-Ú]{2,}(?:-[A-ZÀ-Ú]+)*/g, m => m.toLowerCase()).replace(/^\s*\.\.\.\s*/, '').replace(/\s*—\s*/g, ', ').replace(/\s+/g, ' ').replace(/\s+([,.!?])/g, '$1').replace(/!\./g, '!').replace(/achou um de/, 'achou uma de').replace(/achou dois de/, 'achou duas de').trim().replace(/^./, c => c.toUpperCase());
}
export const motivoSilencio = f => { for (const [re, m] of SILENCIO) if (re.test(f.quem)) return m; if (f.dinamica) return 'tem nome de jogador ou número que só existe na hora'; if (!/[a-zà-ú]{2}/i.test(paraVoz(f.txt))) return 'só descrição de cena, sem fala'; if (/^(PASSAREX|GALINHA)$/.test(f.quem) && /^(f-)?(fiu ?)+[.!]*$/i.test(paraVoz(f.txt).trim())) return 'o assobio do Passarex é o som original'; return null; };
export const vozDe = f => f.pedestal ? 'NARRADOR' : APELIDOS[f.quem] || f.quem;
