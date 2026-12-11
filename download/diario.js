// O DIÁRIO (v2.19). Desbloqueia na primeira vez que a TV puxa o protagonista, e mora dentro do inventário (aba "DIÁRIO", tecla J).
// Registra sozinho personagens, lugares e acontecimentos que você encontra; cada página tem um desenho propositalmente mal feito
// (como se o protagonista tivesse rabiscado de memória) e um texto que MUDA conforme a história avança (a lore chega aos poucos).
//
// Como acrescentar uma página:
//   1. uma linha em REGISTROS: { id, tipo: 'pessoa' | 'lugar' | 'fato', nome, rabisco: [forma, cor, tracos], textos: [[condição, 'texto'], ...] }
//      (o 1º texto sempre aparece; os outros só quando a condição, que lê o estado, é verdadeira)
//   2. como ela é registrada: um falante em FALANTES (nome na conversa → id), uma fase em FASES, ou uma condição em FATOS.
//   E.diario.ver('id') também registra na mão. O que foi visto fica em META.diario (vale pra todos os saves).
export function instalarDiario(E) {
  const S = E.state, META = E.META;
  META.diario = META.diario || { on: false, vistos: {}, lidos: {} };
  const D = META.diario;
  const salva = () => E.salvarMeta && E.salvarMeta();
  const Q = () => S.flags.centro || {};
  const conq = id => !!(META.conq && META.conq[id]);
  const alt = () => !!Q().alt;
  const donoTerco = () => ['A Dona Cida', 'O Seu Bené, o pipoqueiro,', 'A Lurdinha, do ponto de ônibus,'][(META.terco || {}).quem] || 'Alguém da praça';

  /* ------------------------------------------------------------------ as páginas ------------------------------------------------------------------ */
  // forma de personagem: 'gente' | 'ave' | 'bicho' | 'cao' | 'rata' | 'bolha';  traços: palavras soltas que o rabisco entende
  const REGISTROS = [
    // ---------- personagens ----------
    { id: 'passarex', tipo: 'pessoa', nome: 'O Passarex', rabisco: ['ave', '#ff6f5e', 'olhosBrancos bico assobio'], textos: [
      [() => true, 'Corpo de ave, rosto de gente. Não fala. Só assobia: fiu fiu.'],
      [() => Q().st >= 1 || conq('penas'), 'Sumiu com gente de Naviraí. Setenta relatos, os olhos brancos no alto da catedral. Eu o vi nos três esconderijos.'],
      [() => Q().mata >= 5, 'Mora numa árvore morta no Matagalé, com a RataBrumga de capacho. Levou o Serjão de propósito. Queria que eu fosse atrás.'],
      [() => Q().st >= 3 || conq('nocaute'), 'Perdeu a luta na praça. Quando caiu, não parecia bravo. Parecia com medo.'],
      [() => conq('colombo'), 'Em 1491 ele era só um bando que brincava na areia. Quem ensinou eles a ter medo foi o Colombo.'],
      [() => alt(), 'Nessa Naviraí ele nunca existiu. Ou nunca foi mau. Só o Rosengo e o Homem-Distinto lembram o que ele foi.'] ] },
    { id: 'douradex', tipo: 'pessoa', nome: 'Douradex', rabisco: ['gente', '#ffd23a', 'bone coroa'], textos: [
      [() => true, 'O Rei do Ouro. Boné dourado, nome maior que o dos outros.'],
      [() => conq('navegador'), 'Foi o primeiro a confiar no pássaro, em 1491, sem resposta nenhuma. "É por ali, confia!"'],
      [() => S.flags.cenas && S.flags.cenas.navioIlha, 'Quando o navio chegou, o bando inteiro pulava na areia. Ele só disse: "Eu falei. Era por ali!" E tinha razão.'] ] },
    { id: 'colombo', tipo: 'pessoa', nome: 'Cristóvão Colombo', rabisco: ['gente', '#9fe3aa', 'chapeu barba luneta'], textos: [
      [() => true, 'Navegador de chapéu, em 1491. Anda com o Tonho e uma rede enorme.'],
      [() => conq('colombo'), 'Queria apagar os Passarex da história antes que alguém lembrasse deles. Eu impedi. A ilha continua fora do mapa.'],
      [() => alt(), 'Por causa dele a gente aprendeu a ter medo. Sem ele, o medo nem começou.'] ] },
    { id: 'tonho', tipo: 'pessoa', nome: 'Tonho', rabisco: ['gente', '#9fd8ff', 'leme'], textos: [
      [() => true, 'Marinheiro. Fica no leme e diz o que ninguém quer ouvir.'],
      [() => conq('colombo'), '"Eu falei, chefe." Foi a única pessoa da tripulação que viu que eles só estavam assobiando.'] ] },
    { id: 'homem', tipo: 'pessoa', nome: 'Homem-Distinto', rabisco: ['gente', '#ffe9a8', 'cartola bigode gravata'], textos: [
      [() => true, 'Guardião dos Portões do Clubex. Só sabe dizer: "Eu sei."'],
      [() => conq('portoes') || Q().st >= 3, 'Foi o primeiro Acerolito a chegar nos portões. Atravessou montanhas e escuridão. Quatro regras: maneiro, aura, distinto e espirituoso.'],
      [() => alt(), 'Ele é o único que lembra de tudo. Sabe que eu voltei no tempo. Eu sei que ele sabe.'] ] },
    { id: 'acerolito', tipo: 'pessoa', nome: 'Os Acerolitos', rabisco: ['gente', '#ffd23a', 'minicartola bico baixo'], textos: [
      [() => true, 'Pequenos, de mini cartola torta e bico laranja. Perguntam tudo com "Que isso?".'],
      [() => Q().mata >= 1, 'Vivem em Matagalé e em Acerolândia. Cochicham sobre o Passarex.'],
      [() => alt(), 'Alguns tiveram flashbacks quando eu passei. Piscam, olham pro céu e perguntam "Que isso?" baixinho. Não lembram. Quase.'] ] },
    { id: 'rosengo', tipo: 'pessoa', nome: 'El Rosengo', rabisco: ['gente', '#ff8fb1', 'bone verde'], textos: [
      [() => true, 'Rosado, boné Douradex, vestes verdolengas. A resposta pra tudo é o próprio nome.'],
      [() => Q().mata >= 2, 'Me emprestou o boné: ele vira o mundo do avesso. Guarda sessenta e sete palitos do Serjão, numerados.'],
      [() => Q().mata >= 6, 'Foi esperar o Serjão na porta de casa. Chorou dois segundos. Depois pediu espeto.'],
      [() => alt(), 'Na Naviraí nova ele é um dos poucos que lembram do Passarex como criatura boa. Sorriu quando falei dele.'] ] },
    { id: 'larenjo', tipo: 'pessoa', nome: 'El Larenjo', rabisco: ['gente', '#ffa94a', 'festa asas'], textos: [
      [() => true, 'O Rosengo laranja, primo dele. Chapéu de festa e asas de anjo que nunca tira.'],
      [() => conq('larenjo'), 'Contou tudo sobre a família. O chapéu foi presente do primo e ele nunca mais tirou.'] ] },
    { id: 'serjao', tipo: 'pessoa', nome: 'Serjão dos Espetos', rabisco: ['gente', '#ffb070', 'espeto grande'], textos: [
      [() => true, 'Rei da churrasqueira. Só assa se pedirem. Regra é regra.'],
      [() => Q().sjLevado, 'O Passarex desceu da catedral e levou ele no meio da brasa. Deixou palitos no chão, de propósito, pra eu seguir.'],
      [() => Q().mata >= 6, 'Voltou. Já tá ficando bom nisso. Me deu espetinhos infinitos.'] ] },
    { id: 'mago', tipo: 'pessoa', nome: 'O Mago', rabisco: ['gente', '#c8a0ff', 'chapeu barba'], textos: [
      [() => true, 'Mora na floresta de cogumelos com o Macaco e o Pássaro das Esferas.'],
      [() => Q().armas, 'Fez o plano das goiabas e ficou tremendo quando o Passarex levou o Serjão.'] ] },
    { id: 'macaco', tipo: 'pessoa', nome: 'O Macaco', rabisco: ['bicho', '#e8b070', 'rabo'], textos: [
      [() => true, 'Sócio do Mago. Monta máquinas de goiaba.'],
      [() => Q().armas, 'Montou as duas armas: a doce atira rápido, a azeda bate forte.'] ] },
    { id: 'esferas', tipo: 'pessoa', nome: 'Pássaro das Esferas', rabisco: ['ave', '#9fd8ff', 'bolas'], textos: [
      [() => true, 'Concede pedidos, mas só se você pedir.'],
      [() => conq('colombo'), 'Foi ele que abriu a máquina do tempo quando eu pedi.'] ] },
    { id: 'coco', tipo: 'pessoa', nome: 'Pássaro Cocô', rabisco: ['ave', '#7a4a24', 'cocozinho'], textos: [
      [() => true, 'Gosta de refri gelado. Entrega goiabas azedas.'] ] },
    { id: 'rata', tipo: 'pessoa', nome: 'RataBrumga', rabisco: ['rata', '#c8c8c8', 'dente'], textos: [
      [() => true, 'Rata de índole questionável.'],
      [() => Q().mata >= 3, 'Roubou o boné do Rosengo. Foi derrotada dentro da árvore do Passarex.'] ] },
    { id: 'orelha', tipo: 'pessoa', nome: 'Cachorro Orelha', rabisco: ['cao', '#e8b070', 'orelhonas'], textos: [
      [() => true, 'Escuta até pensamento. Dá pra montar nele.'],
      [() => conq('orelha'), 'Já montei. Au.'] ] },
    { id: 'ted', tipo: 'pessoa', nome: 'TED', rabisco: ['cao', '#e8b070', 'aura'], textos: [
      [() => true, 'O cachorro do Kaiky. Ser lendário. Os medidores de aura quebram perto dele.'] ] },
    { id: 'padre', tipo: 'pessoa', nome: 'O Padre', rabisco: ['gente', '#e8e0c8', 'batina cruz'], textos: [
      [() => true, 'Cuida da catedral de Naviraí. Pergunta com carinho e abençoa quem pede.'],
      [() => Q().st >= 1, 'Os bancos lotaram desde que o Passarex saiu no jornal. Todo mundo veio pedir proteção.'] ] },
    { id: 'bicho', tipo: 'pessoa', nome: 'O Bicho que Sabe', rabisco: ['bicho', '#9fe3aa', 'olhao'], textos: [
      [() => true, 'O oráculo do Clubex. "Ele sabe demasiado."'] ] },
    { id: 'marcao', tipo: 'pessoa', nome: 'Marcão da Calçaria', rabisco: ['gente', '#9fd8ff', 'tenis'], textos: [
      [() => true, 'Ancestral dos descendentes, guardião da calçada e das uper fléguis.'] ] },
    { id: 'cerolitosman', tipo: 'pessoa', nome: 'Magnific Cerolitos-Man', rabisco: ['gente', '#f2c81e', 'cartola aranha malha'], textos: [
      [() => true, 'O Homem-Cerolitos. Malha amarela e roxa, cartola preta com uma aranha vermelha e um Acerolito no peito. Grita "O CLUBEX É PRA TODOS!".'],
      [() => (META.vila || {}).cerolitosMan, 'Mora em Acerolândia, numa casa amarela e roxa com telhado de cartola. Tem um cabide só de cartolas e um espelho pra treinar pose de herói.'],
      [() => (META.vila || {}).cerolitosMan >= 2, 'O segredo: quem solta a teia é a Dona Aranha, a aranha vermelha da cartola. Ele é "o motorista". Prometi não contar. Tô contando só pro caderno.'] ] },
    // ---------- lugares ----------
    { id: 'casa', tipo: 'lugar', nome: 'A casa (1997)', rabisco: ['casa', '#e8c88a', 'tv'], textos: [
      [() => true, 'A sala onde achei a fita. A TV me puxou pra dentro.'] ] },
    { id: 'colinas', tipo: 'lugar', nome: 'As colinas', rabisco: ['colina', '#7ac878', 'sol'], textos: [
      [() => true, 'Colinas verdes demais, silêncio demais.'] ] },
    { id: 'amarelas', tipo: 'lugar', nome: 'As salas amarelas', rabisco: ['sala', '#e8d84a', 'lampada'], textos: [
      [() => true, 'Corredores iguais, cheiro de carpete molhado. Backrooms. Eu só queria achar as três penas e a saída.'] ] },
    { id: 'sonho', tipo: 'lugar', nome: 'Os lugares que a fita sonha', rabisco: ['colina', '#c8a0ff', 'lua'], textos: [
      [() => true, 'A fita sonha com vilas, estrelas e um reino. Tudo meio torto.'] ] },
    { id: 'brinquedo', tipo: 'lugar', nome: 'A sala de brincar', rabisco: ['sala', '#ff8fb1', 'bloco'], textos: [
      [() => true, 'Brinquedos grandes demais. Alguém brincou aqui e não guardou.'] ] },
    { id: 'navio', tipo: 'lugar', nome: 'Registro 1491', rabisco: ['navio', '#c89a6a', 'vela'], textos: [
      [() => true, 'Um navio em 1491. O Douradex foi o primeiro a confiar no pássaro.'] ] },
    { id: 'salabranca', tipo: 'lugar', nome: 'A sala branca', rabisco: ['sala', '#ffffff', 'porta'], textos: [
      [() => true, 'Branca, sem nada. Tem alguém me olhando mesmo assim.'] ] },
    { id: 'avenida', tipo: 'lugar', nome: 'A avenida de Naviraí', rabisco: ['rua', '#8a8a96', 'poste'], textos: [
      [() => true, 'Postes acesos e ninguém na rua. O Serjão atende ali, se pedirem.'] ] },
    { id: 'centro', tipo: 'lugar', nome: 'O centro de Naviraí', rabisco: ['praca', '#b8b0a0', 'fonte'], textos: [
      [() => true, 'A praça redonda, a catedral, a Pobresa e o IFMS.'],
      [() => Q().st >= 3, 'Foi aqui que eu enfrentei o Passarex. A cidade ficou destruída depois.'],
      [() => alt(), 'A praça voltou ao normal. E tem uma passagem pro Clubex bem no meio.'] ] },
    { id: 'igreja', tipo: 'lugar', nome: 'A catedral', rabisco: ['igreja', '#e8e0c8', 'cruz sino'], textos: [
      [() => true, 'Silêncio, bancos cheios. Todo mundo vira a cabeça quando eu entro.'] ] },
    { id: 'floresta', tipo: 'lugar', nome: 'A floresta de cogumelos', rabisco: ['floresta', '#7a5ab8', 'cogumelo'], textos: [
      [() => true, 'Cogumelos enormes. O Mago, o Macaco e o Pássaro das Esferas moram aqui.'] ] },
    { id: 'matagale', tipo: 'lugar', nome: 'Matagalé', rabisco: ['floresta', '#3a7a3a', 'labirinto'], textos: [
      [() => true, 'Labirinto de mato. Os Acerolitos moram nele.'],
      [() => Q().mata >= 5, 'No norte fica a árvore do Passarex, atrás de uma cortina de cipós.'] ] },
    { id: 'acerolandia', tipo: 'lugar', nome: 'Acerolândia', rabisco: ['casa', '#ff9ab8', 'acerola'], textos: [
      [() => true, 'A vila dos Acerolitos, pelo portão leste do labirinto. Cinco casas, fogueira, poço dos desejos e horta.'],
      [() => conq('acerolandia'), 'Seis segredos achados. "Que isso? Tudo isso?"'] ] },
    { id: 'brejo', tipo: 'lugar', nome: 'Brejo das Acerolas', rabisco: ['ilha', '#4a9a8a', 'sapo'], textos: [
      [() => true, 'Pedras que afundam, uma ilha com um sapo, uma toca e um mirante.'],
      [() => conq('gruta'), 'As pedras cantam quando tocam a batida certa. Tem uma gruta atrás.'] ] },
    { id: 'arvore', tipo: 'lugar', nome: 'A árvore do Passarex', rabisco: ['arvore', '#6a4a2a', 'olhos'], textos: [
      [() => true, 'Morta, mas não balança com o vento. Por dentro é uma casa de raízes.'],
      [() => conq('runas'), 'Quatro marcas escondidas abrem a porta de casca com o caderno dele.'] ] },
    { id: 'ilha', tipo: 'lugar', nome: 'Ilha dos Passarex', rabisco: ['ilha', '#e8cc8a', 'coqueiro'], textos: [
      [() => true, 'Uma ilha fora do mapa, em 1491. O bando brincava na areia.'] ] },
    { id: 'portoes', tipo: 'lugar', nome: 'Os Portões do Clubex', rabisco: ['portao', '#e8b830', 'nuvem'], textos: [
      [() => true, 'Acima das nuvens, com um guardião e um salão cheio de segredos.'],
      [() => conq('portoes'), 'Entrei. Ser maneiro, ter aura, ser distinto e espirituoso. Parece que eu era tudo isso.'] ] },
    { id: 'clubex', tipo: 'lugar', nome: 'O Clubex', rabisco: ['praca', '#c8a0ff', 'bandeira'], textos: [
      [() => true, 'O QG online: parkour, minigames, sinuca e amigos.'] ] },
    // ---------- acontecimentos ----------
    { id: 'tv', tipo: 'fato', nome: 'A TV me puxou', rabisco: ['tv', '#9fd8ff', 'mao'], textos: [
      [() => true, 'Coloquei a fita e a TV me puxou pra dentro. Foi aí que comecei a anotar tudo neste caderno.'] ] },
    { id: 'esconderijos', tipo: 'fato', nome: 'Os três esconderijos', rabisco: ['estrela', '#ffd23a', 'x'], textos: [
      [() => true, 'Achei o Passarex escondido na praça, na Pobresa e no IF.'] ] },
    { id: 'sequestro', tipo: 'fato', nome: 'O sequestro do Serjão', rabisco: ['estrela', '#ff6f5e', 'asas'], textos: [
      [() => true, 'O Passarex desceu da catedral e levou o Serjão no meio da brasa.'] ] },
    { id: 'bone', tipo: 'fato', nome: 'O boné do outro lado', rabisco: ['estrela', '#d8b040', 'bone'], textos: [
      [() => true, 'O boné do Rosengo troca o mundo: paredes somem, pontes aparecem e o Passarex sente cada troca.'] ] },
    { id: 'resgate', tipo: 'fato', nome: 'O resgate dentro da árvore', rabisco: ['estrela', '#6a4a2a', 'corda'], textos: [
      [() => true, 'Furtividade, portões, selos, a RataBrumga e uma fuga com o Serjão nas costas.'] ] },
    { id: 'luta', tipo: 'fato', nome: 'A luta na praça', rabisco: ['estrela', '#ff6f5e', 'goiaba'], textos: [
      [() => true, 'Goiabas contra o Passarex, no meio da praça. Ele caiu. A cidade ficou em chamas.'] ] },
    { id: 'cafe', tipo: 'fato', nome: 'O café de Naviraí', rabisco: ['estrela', '#2a3a8a', 'xicara'], textos: [
      [() => true, 'Só o café de Naviraí faz o soro. Levei da Pobresa até a delegacia a tempo.'] ] },
    { id: 'caravela', tipo: 'fato', nome: 'Chegada às Américas', rabisco: ['navio', '#c89a6a', 'terra'], textos: [
      [() => true, 'Registro 1491: terra à vista. "É por ali, confia!"'] ] },
    { id: 'volta', tipo: 'fato', nome: 'O Colombo foi vencido', rabisco: ['estrela', '#9fe3aa', 'relogio'], textos: [
      [() => true, 'Venci o Colombo em 1491. Ele nunca aprendeu a ter medo de gente. Quando acordei, estava de volta em Naviraí. Mas era outra.'] ] },
    { id: 'outra', tipo: 'fato', nome: 'A outra Naviraí', rabisco: ['estrela', '#ffe9a8', 'relogio'], textos: [
      [() => true, 'Viajar no tempo mudou a realidade. A maioria nunca ouviu falar do Passarex. Eu preciso voltar ao centro da praça: tem uma passagem pro Clubex.'] ] },
    { id: 'terco', tipo: 'fato', nome: 'O terço perdido', rabisco: ['estrela', '#c8a0ff', 'terco'], textos: [
      [() => true, () => `${donoTerco()} perdeu o terço da avó. Pediu segredo. Deve estar num canto da cidade aonde foi uma vez só.`],
      [() => (META.terco || {}).st >= 3, 'Achei e devolvi. De recompensa: um tênis que me deixa um pouquinho mais rápido.'] ] },
  ];
  const BYID = Object.fromEntries(REGISTROS.map(r => [r.id, r]));

  /* ------------------------------------------------------------------ como cada página é registrada ------------------------------------------------------------------ */
  const FALANTES = [[/^PASSAREX/, 'passarex'], [/^DOURADEX/, 'douradex'], [/^COLOMBO/, 'colombo'], [/^TONHO/, 'tonho'], [/^HOMEM-DISTINTO/, 'homem'],
    [/^ACEROLIT|^PORTEIRO|^ZEZÉ|^DONA |^SEU |^DJ |^MC |^MESTRE /, 'acerolito'], [/^EL ROSENGO|^ROSENGO/, 'rosengo'], [/^EL LARENJO|^LARENJO/, 'larenjo'],
    [/^SERJÃO/, 'serjao'], [/^MAGO$/, 'mago'], [/^MACACO/, 'macaco'], [/^PÁSSARO DAS ESFERAS|^PÁSSARO$/, 'esferas'], [/^PÁSSARO COCÔ/, 'coco'],
    [/^RATABRUMGA/, 'rata'], [/^ORELHA/, 'orelha'], [/^TED$/, 'ted'], [/^PADRE/, 'padre'], [/^BICHO QUE SABE/, 'bicho'], [/^UPER|^MARCÃO/, 'marcao'], [/^HOMEM-CEROLITOS|^MAGNIFIC CEROLITOS|^CEROLITOS-MAN/, 'cerolitosman']];
  const FASES = { casa: 'casa', colinas: 'colinas', amarelas: 'amarelas', sonho: 'sonho', vilasol: 'sonho', estrelas: 'sonho', reino: 'sonho', brinquedo: 'brinquedo', navio: 'navio', salabranca: 'salabranca',
    avenida: 'avenida', centro: 'centro', floresta: 'floresta', matagale: 'matagale', arvore: 'arvore', ilha: 'ilha', portoes: 'portoes', clubex: 'clubex' };
  const FATOS = [
    ['esconderijos', () => Q().st >= 1], ['sequestro', () => Q().sjLevado], ['bone', () => Q().mata >= 2], ['resgate', () => Q().mata >= 5], ['luta', () => Q().st >= 3 && !alt() || conq('nocaute')],
    ['cafe', () => conq('soro')], ['caravela', () => conq('navegador')], ['volta', () => conq('colombo')], ['outra', () => alt()],
    ['terco', () => (META.terco || {}).st >= 1],
    ['orelha', () => conq('orelha')], ['bicho', () => conq('segredos')],
  ];

  /* ------------------------------------------------------------------ estado ------------------------------------------------------------------ */
  const nVistos = () => REGISTROS.filter(r => D.vistos[r.id]).length;
  E.diario = {
    REGISTROS,
    aberto: () => D.on,
    // a TV puxou o protagonista pela primeira vez
    desbloqueia() {
      if (D.on) return; D.on = true; salva(); this.ver('tv', true);
      setTimeout(() => E.toast && E.toast('📓 Você achou um caderno<small>é o seu DIÁRIO · tudo o que você descobre fica anotado · aba DIÁRIO no inventário (tecla J)</small>'), 900);
    },
    ver(id, quieto) {
      const r = BYID[id]; if (!r || D.vistos[id]) return false;
      if (!D.on && id !== 'tv') return false;
      D.vistos[id] = Date.now(); salva();
      if (!quieto && E.toast) E.toast(`📓 Diário: nova página<small>${r.nome}</small>`);
      if (nVistos() >= REGISTROS.length) E.conquista && E.conquista('diario');
      return true;
    },
    total: () => REGISTROS.length, vistos: nVistos,
    texto(r) { return r.textos.filter(([c]) => { try { return c(); } catch (e) { return false; } }).map(([, t]) => typeof t === 'function' ? t() : t); },
  };
  // quem já tinha jogo antes do diário e já passou da casa: ele aparece sozinho (e as páginas dos lugares por onde já passou)
  E.diario.entrouFase = id => {
    if (!D.on && id !== 'casa' && id !== 'clubex' && S.started) { D.on = true; salva(); E.diario.ver('tv', true); }
    if (FASES[id]) E.diario.ver(FASES[id]);
  };
  // conversas: cada falante novo ganha a sua página
  const conv0 = E.conversa;
  E.conversa = linhas => {
    try { for (const l of linhas) { const q = String((Array.isArray(l) ? l[0] : l.quem) || '').toUpperCase(); for (const [re, id] of FALANTES) if (re.test(q)) { E.diario.ver(id); break; } } } catch (e) {}
    return conv0(linhas);
  };
  // acontecimentos e lugares dentro de uma fase: confere de vez em quando (barato)
  setInterval(() => {
    if (!D.on || !S.started) return;
    for (const [id, f] of FATOS) { if (D.vistos[id]) continue; try { if (f()) E.diario.ver(id); } catch (e) {} }
    const L = E.L, p = E.player && E.player.pos; if (!L || !p) return;
    try {
      if (L.vila && L.vila.onde) { const o = L.vila.onde(p.x, p.z); if (o === 'vila' || o === 'casa') E.diario.ver('acerolandia'); else if (o === 'brejo') E.diario.ver('brejo'); }
      if (L.id === 'centro' && p.x > -5.6 && p.x < 5.6 && p.z > -32.6 && p.z < -21.8) E.diario.ver('igreja');
    } catch (e) {}
  }, 1500);

  /* ------------------------------------------------------------------ rabiscos (propositalmente mal feitos) ------------------------------------------------------------------ */
  const rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  function rabisca(r, W = 120) {
    const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d'), R = rng(hash(r.id)), k = W / 120;
    const [forma, cor, tr = ''] = r.rabisco, T = new Set(tr.split(/\s+/));
    const j = (v, a = 2.6) => v + (R() - .5) * a * 2 * k;
    g.lineCap = 'round'; g.lineJoin = 'round';
    // pinta torto: a cor sai do contorno, como quem pintou com giz de cera sem prestar atenção
    const tinta = (fn, dx = 3, dy = 2) => { g.save(); g.translate(dx * k, dy * k); g.globalAlpha = .78; g.fillStyle = cor; fn(); g.fill(); g.restore(); };
    const contorno = (fn, w = 2.5) => { g.strokeStyle = '#2a2230'; g.lineWidth = w * k; fn(); g.stroke(); };
    const tremida = (pts, fecha) => { g.beginPath(); pts.forEach(([x, y], i) => { const X = j(x * k), Y = j(y * k); i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); if (fecha) g.closePath(); };
    const oval = (x, y, rx, ry) => { const pts = []; for (let a = 0; a < 6.4; a += .55) pts.push([x + Math.cos(a) * rx * (.9 + R() * .2), y + Math.sin(a) * ry * (.9 + R() * .2)]); return pts; };
    const forma2 = (pts, fecha = true) => { tinta(() => tremida(pts, fecha)); contorno(() => tremida(pts, fecha)); };
    const linha = pts => contorno(() => tremida(pts, false), 2.4);
    const olho = (x, y, rr, cheio) => { forma2(oval(x, y, rr, rr * (.8 + R() * .4))); g.fillStyle = cheio ? '#fff' : '#2a2230'; g.beginPath(); g.arc(j(x * k, 1), j(y * k, 1), rr * .55 * k, 0, 7); g.fill(); if (cheio) { g.fillStyle = '#2a2230'; g.beginPath(); g.arc(j((x + 1) * k, 1), j((y + 1) * k, 1), rr * .28 * k, 0, 7); g.fill(); } };
    const cena = {
      gente() { forma2([[44, 66], [78, 66], [84, 104], [40, 104]]); forma2(oval(60, 40, 20, 22)); linha([[44, 74], [28, 92]]); linha([[78, 74], [96, 88]]); linha([[50, 104], [48, 116]]); linha([[72, 104], [74, 116]]);
        olho(52, 38, 3.4); olho(68, 40, 4.2); linha([[52, 50], [60, 53], [70, 49]]);
        if (T.has('cartola')) { forma2([[44, 22], [76, 22], [72, 2], [48, 2]]); linha([[38, 22], [82, 22]]); }
        if (T.has('minicartola')) { forma2([[52, 22], [68, 22], [66, 10], [55, 10]]); }
        if (T.has('chapeu')) forma2([[40, 24], [80, 24], [60, 4]]);
        if (T.has('bone')) { forma2([[42, 26], [78, 26], [76, 14], [60, 10], [46, 14]]); linha([[76, 26], [96, 28]]); }
        if (T.has('coroa')) forma2([[46, 20], [50, 8], [56, 16], [60, 6], [66, 16], [72, 8], [76, 20]]);
        if (T.has('barba')) forma2([[46, 52], [74, 52], [70, 74], [60, 80], [50, 74]]);
        if (T.has('bigode')) linha([[50, 50], [60, 54], [70, 50]]);
        if (T.has('bico')) forma2([[58, 44], [74, 50], [58, 54]]);
        if (T.has('espeto')) { linha([[96, 70], [112, 24]]); forma2(oval(101, 56, 5, 7)); forma2(oval(106, 40, 5, 7)); }
        if (T.has('asas')) { linha([[44, 70], [20, 62], [30, 78]]); linha([[78, 70], [102, 62], [92, 78]]); }
        if (T.has('festa')) forma2([[50, 22], [70, 22], [60, -4]]);
        if (T.has('mascara')) { forma2(oval(60, 40, 21, 23)); olho(52, 38, 4.6, true); olho(68, 40, 4.6, true); linha([[50, 30], [60, 24], [70, 30]]); g.fillStyle = '#2a2230'; for (const [x, y] of [[40, 80], [60, 90], [78, 82]]) { g.fillRect(x * k, y * k, 4 * k, 4 * k); } }
        if (T.has('aranha')) { g.fillStyle = '#d0202c'; g.beginPath(); g.arc(j(60 * k, 1), j(12 * k, 1), 3.4 * k, 0, 7); g.fill(); linha([[52, 8], [68, 16]]); linha([[52, 16], [68, 8]]); }
        if (T.has('malha')) { linha([[44, 70], [56, 92]]); linha([[78, 70], [66, 92]]); g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(60 * k, 82 * k, 5 * k, 0, 7); g.fill(); }
        if (T.has('teia')) { linha([[60, 66], [60, 100]]); linha([[44, 78], [76, 78]]); linha([[48, 70], [72, 94]]); }
        if (T.has('nerd')) { linha([[44, 40], [76, 40]]); }
        if (T.has('tenis')) { forma2([[40, 114], [56, 114], [58, 122], [38, 122]]); forma2([[64, 114], [82, 114], [84, 122], [62, 122]]); }
        if (T.has('leme')) { forma2(oval(104, 98, 11, 11)); linha([[104, 82], [104, 114]]); linha([[88, 98], [120, 98]]); }
        if (T.has('luneta')) linha([[84, 80], [112, 70]]);
        if (T.has('batina') || T.has('cruz')) { linha([[60, 74], [60, 96]]); linha([[54, 82], [66, 82]]); }
        if (T.has('gravata')) forma2([[56, 66], [64, 66], [66, 86], [60, 92], [54, 86]]); },
      ave() { forma2(oval(60, 70, 30, 28)); forma2(oval(60, 34, 18, 18)); linha([[48, 96], [44, 116]]); linha([[72, 96], [76, 116]]); linha([[40, 70], [14, 56], [26, 82]]); linha([[80, 70], [106, 56], [94, 82]]);
        olho(52, 32, 5, T.has('olhosBrancos') || true); olho(68, 32, 5, true); forma2([[56, 40], [64, 40], [60, 54]]);
        if (T.has('assobio')) { g.fillStyle = '#2a2230'; g.font = `bold ${14 * k}px monospace`; g.fillText('fiu', 88 * k, 20 * k); }
        if (T.has('bolas')) for (const [x, y] of [[14, 20], [104, 24], [20, 100]]) forma2(oval(x, y, 8, 8)); },
      bicho() { forma2(oval(60, 76, 30, 28)); forma2(oval(60, 36, 22, 20)); olho(50, 34, 4.4); olho(70, 36, 4.4); linha([[50, 46], [60, 50], [70, 45]]); linha([[40, 100], [38, 116]]); linha([[80, 100], [84, 116]]);
        if (T.has('rabo')) linha([[88, 90], [108, 76], [112, 96], [104, 110]]); if (T.has('olhao')) olho(60, 60, 10, true); },
      cao() { forma2(oval(66, 78, 34, 20)); forma2(oval(34, 56, 18, 17)); forma2([[22, 46], [14, 78], [30, 70]]); forma2([[46, 44], [60, 72], [50, 74]]); linha([[40, 94], [40, 116]]); linha([[92, 94], [92, 116]]); linha([[98, 70], [116, 54]]);
        olho(32, 54, 3.4); g.fillStyle = '#2a2230'; g.beginPath(); g.arc(j(20 * k), j(62 * k), 3 * k, 0, 7); g.fill(); if (T.has('aura')) { for (let i = 0; i < 6; i++) linha([[60 + i * 8, 8], [58 + i * 8, 24]]); } },
      rata() { forma2(oval(64, 82, 32, 20)); forma2(oval(30, 70, 15, 13)); forma2([[24, 58], [16, 40], [34, 52]]); olho(26, 68, 3); linha([[92, 86], [118, 60], [108, 40]]); if (T.has('dente')) forma2([[18, 76], [24, 76], [21, 86]]); },
      casa() { forma2([[24, 56], [96, 56], [96, 108], [24, 108]]); forma2([[16, 58], [60, 18], [104, 58]]); forma2([[52, 80], [70, 80], [70, 108], [52, 108]]); forma2([[30, 66], [44, 66], [44, 78], [30, 78]]);
        if (T.has('tv')) { forma2([[80, 66], [92, 66], [92, 78], [80, 78]]); } if (T.has('acerola')) for (const [x, y] of [[100, 50], [108, 62], [12, 40]]) forma2(oval(x, y, 6, 6)); },
      colina() { forma2([[0, 100], [30, 56], [60, 82], [96, 44], [120, 100], [120, 120], [0, 120]]); forma2(oval(98, 20, 12, 12)); if (T.has('lua')) { g.clearRect(96 * k, 12 * k, 4 * k, 4 * k); } },
      sala() { forma2([[10, 100], [32, 40], [88, 40], [110, 100]]); linha([[32, 40], [32, 100]]); linha([[88, 40], [88, 100]]); forma2([[44, 52], [76, 52], [76, 100], [44, 100]]); if (T.has('lampada')) { linha([[60, 0], [60, 24]]); forma2(oval(60, 30, 7, 8)); } if (T.has('porta')) forma2([[54, 66], [66, 66], [66, 100], [54, 100]]); if (T.has('bloco')) { forma2([[84, 100], [104, 100], [104, 84], [84, 84]]); } },
      navio() { forma2([[14, 80], [106, 80], [92, 104], [28, 104]]); linha([[60, 80], [60, 14]]); forma2([[62, 18], [100, 64], [62, 64]]); forma2([[58, 30], [26, 66], [58, 66]]); linha([[10, 108], [30, 112], [50, 106], [70, 112], [92, 106], [112, 110]]); if (T.has('terra')) forma2(oval(106, 100, 12, 6)); },
      rua() { forma2([[40, 120], [80, 120], [70, 60], [50, 60]]); linha([[60, 116], [60, 100]]); linha([[60, 92], [60, 84]]); forma2([[100, 40], [104, 40], [104, 116], [100, 116]]); forma2(oval(102, 34, 8, 6)); },
      praca() { forma2(oval(60, 84, 48, 22)); forma2(oval(60, 84, 20, 9)); if (T.has('fonte')) { linha([[60, 80], [60, 40]]); linha([[60, 44], [44, 60]]); linha([[60, 44], [76, 60]]); } if (T.has('bandeira')) { linha([[60, 82], [60, 30]]); forma2([[60, 30], [86, 38], [60, 46]]); } },
      igreja() { forma2([[28, 56], [92, 56], [92, 112], [28, 112]]); forma2([[38, 56], [60, 16], [82, 56]]); linha([[60, 16], [60, -2]]); linha([[54, 6], [66, 6]]); forma2([[52, 82], [68, 82], [68, 112], [52, 112]]); if (T.has('sino')) forma2(oval(100, 40, 6, 7)); },
      floresta() { for (const x of [26, 60, 94]) { linha([[x, 118], [x, 70]]); forma2(oval(x, 54, 18, 22)); } if (T.has('cogumelo')) { forma2([[8, 112], [40, 112], [30, 94], [16, 94]]); } if (T.has('labirinto')) { linha([[4, 100], [40, 100], [40, 84], [80, 84]]); } },
      arvore() { forma2([[50, 118], [54, 60], [66, 60], [72, 118]]); linha([[54, 70], [24, 40]]); linha([[66, 68], [100, 36]]); linha([[60, 60], [60, 20]]); linha([[52, 118], [32, 120]]); linha([[72, 118], [96, 120]]); if (T.has('olhos')) { olho(56, 90, 3, true); olho(66, 90, 3, true); } },
      ilha() { forma2([[8, 100], [112, 100], [92, 116], [24, 116]]); forma2(oval(62, 88, 36, 12)); linha([[62, 84], [66, 38]]); linha([[66, 40], [40, 46]]); linha([[66, 40], [92, 48]]); linha([[66, 40], [58, 24]]); linha([[66, 40], [78, 26]]); if (T.has('sapo')) forma2(oval(30, 78, 8, 6)); },
      portao() { forma2(oval(20, 112, 22, 8)); forma2(oval(60, 116, 30, 8)); forma2(oval(100, 112, 24, 8)); forma2([[26, 100], [34, 30], [42, 100]]); forma2([[78, 100], [86, 30], [94, 100]]); for (const x of [44, 52, 60, 68, 76]) linha([[x, 100], [x, 40]]); linha([[26, 28], [94, 28]]); },
      tv() { forma2([[20, 30], [100, 30], [100, 92], [20, 92]]); forma2([[30, 40], [90, 40], [90, 82], [30, 82]]); linha([[40, 30], [30, 10]]); linha([[80, 30], [92, 8]]); if (T.has('mao')) { forma2([[50, 70], [58, 54], [66, 54], [74, 70], [64, 94], [54, 94]]); } },
      estrela() { const pts = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? 22 : 48; pts.push([60 + Math.cos(a) * rr, 60 + Math.sin(a) * rr]); } forma2(pts);
        g.fillStyle = '#2a2230'; g.font = `bold ${16 * k}px monospace`; g.textAlign = 'center'; g.fillText('!', 60 * k, 68 * k); if (T.has('relogio')) { forma2(oval(60, 60, 14, 14)); linha([[60, 60], [60, 50]]); linha([[60, 60], [68, 62]]); } },
    };
    (cena[forma] || cena.estrela)();
    // sublinhado e uma bolinha de caneta, porque todo caderno tem
    if (R() > .45) { g.strokeStyle = 'rgba(42,34,48,.5)'; g.lineWidth = 1.5 * k; g.beginPath(); g.moveTo(j(8 * k), j(118 * k)); g.lineTo(j(112 * k), j(117 * k)); g.stroke(); }
    return c;
  }
  E.diario.rabisco = rabisca;

  /* ------------------------------------------------------------------ a tela (dentro do inventário) ------------------------------------------------------------------ */
  const css = document.createElement('style');
  css.textContent = `
  #invP{font-family:'VT323',monospace;background:rgba(10,7,18,.94)!important}
  #invP h2{letter-spacing:.14em}
  #invP .abas{display:flex;gap:8px;justify-content:center;margin:.2em 0 .6em}
  #invP .abas button{font:inherit;font-size:1.25em;letter-spacing:.1em;color:#d8cfb0;background:#1a1430;border:3px solid #3d3468;padding:.15em .9em;cursor:pointer;image-rendering:pixelated}
  #invP .abas button.on{color:#0d0a16;background:#ffd94a;border-color:#ffd94a;box-shadow:3px 3px 0 #000}
  #invP .abas button.off{display:none}
  #invP .grid3 .c{background:#161026;border:3px solid #3d3468;box-shadow:3px 3px 0 rgba(0,0,0,.5);image-rendering:pixelated}
  #invP .grid3 .c.ok{border-color:#ffd23a}
  #invP .dTipos{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:.5em}
  #invP .dTipos button{font:inherit;color:#d8cfb0;background:#1a1430;border:2px solid #3d3468;padding:.05em .7em;cursor:pointer}
  #invP .dTipos button.on{background:#e8dcc0;color:#3a2a1a;border-color:#e8dcc0}
  #invP .dGrade{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(40vw,150px),1fr));gap:10px;padding:2px}
  #invP .dPag{position:relative;cursor:pointer;background:#e8dcc0;color:#3a2a1a;border:0;padding:8px 8px 10px;text-align:center;box-shadow:3px 4px 0 rgba(0,0,0,.55);transform:rotate(var(--r,0deg));
    background-image:repeating-linear-gradient(transparent 0 17px,rgba(80,110,160,.22) 17px 18px);font-size:1.05em;line-height:1.05}
  #invP .dPag:nth-child(3n){--r:-1.2deg}#invP .dPag:nth-child(3n+1){--r:.9deg}#invP .dPag:nth-child(3n+2){--r:-.4deg}
  #invP .dPag canvas{width:100%;aspect-ratio:1;display:block;background:transparent}
  #invP .dPag.novo::after{content:'NOVO';position:absolute;right:-4px;top:-6px;background:#c8302c;color:#fff;font-size:.8em;padding:0 .4em;transform:rotate(6deg)}
  #invP .dPag.lock{background:#2a2438;color:#7a7090;background-image:none;cursor:default}
  #invP .dPag.lock canvas{opacity:.18;filter:grayscale(1)}
  #invP .dPag.foco{outline:3px solid #ffd94a;outline-offset:2px}
  #invP .dPag small{display:block;opacity:.7;font-size:.8em}
  #invP .dFolha{max-width:760px;margin:0 auto;background:#e8dcc0;color:#3a2a1a;padding:14px 18px 18px;text-align:left;box-shadow:5px 6px 0 rgba(0,0,0,.6);transform:rotate(-.4deg);
    background-image:repeating-linear-gradient(transparent 0 25px,rgba(80,110,160,.25) 25px 26px);display:grid;grid-template-columns:min(36%,190px) 1fr;gap:6px 16px;font-size:1.35em;line-height:26px}
  #invP .dFolha .dDes{grid-row:span 2;position:relative}
  #invP .dFolha canvas.rab{width:100%;aspect-ratio:1;display:block}
  #invP .dFolha .dFig{display:none;width:70%;margin:-8% 0 0 22%;background:#fffaf0;padding:6px 6px 14px;box-shadow:2px 3px 0 rgba(0,0,0,.35);transform:rotate(3deg);position:relative}
  #invP .dFolha .dFig.on{display:block}
  #invP .dFolha .dFig::before{content:'';position:absolute;left:35%;top:-8px;width:30%;height:14px;background:rgba(255,230,140,.75);transform:rotate(-4deg)}
  #invP .dFolha .dFig canvas{width:100%;height:auto;display:block}
  #invP .dNav{grid-column:1/-1;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  #invP .dNav span{opacity:.7}
  #invP .dFolha h3{margin:0;font-size:1.3em;line-height:1.1;letter-spacing:.06em;color:#6a2a1a}
  #invP .dFolha p{margin:0 0 .35em;text-shadow:none}
  #invP .dFolha .t{color:#3a2a1a}#invP .dFolha .nv{color:#2a4a7a}
  #invP .dFolha button{font:inherit;background:#3a2a1a;color:#e8dcc0;border:0;padding:.1em .8em;cursor:pointer;line-height:1.5;min-height:34px}
  #invP .dFolha button:hover{background:#6a2a1a}
  @media (max-width:560px),(max-height:520px){#invP .dFolha{grid-template-columns:min(34%,150px) 1fr;font-size:1.1em;line-height:22px}#invP .dFolha .dDes{grid-row:auto}}`;
  document.head.appendChild(css);

  // o desenho de verdade do personagem (o mesmo do jogo), colado na página como uma figurinha
  const ARTE = { passarex: 'passarex', douradex: 'douradex', homem: 'homemDistinto', acerolito: 'acerolito', rosengo: 'rosengo', larenjo: 'larenjo', serjao: 'serjao', mago: 'mago', macaco: 'macaco',
    esferas: 'passaroEsferas', rata: 'ratabrumga', orelha: 'orelha', ted: 'ted', bicho: 'bicho', marcao: 'uperFleguis', cerolitosman: 'cerolitosMan', colombo: 'fig:drawColombo', tonho: 'fig:drawTonho', coco: 'r:PÁSSARO COCÔ', padre: 'r:PADRE' };
  function arte(r, W, H, refaz) {
    const k = ARTE[r.id]; if (!k) return null;
    const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
    const cola = (src, sw, sh, pix) => { const e = Math.min((W - 8) / sw, (H - 8) / sh); const w = sw * e, h = sh * e; g.imageSmoothingEnabled = !pix; g.drawImage(src, (W - w) / 2, H - 4 - h, w, h); };
    try {
      if (k.startsWith('fig:')) { const fn = window[k.slice(4)]; if (!fn) return null; const t = document.createElement('canvas'); t.width = 235; t.height = 400; const tg = t.getContext('2d'); tg.translate(82, 394); tg.scale(.5, .5); fn(tg, 0, {}); cola(t, 235, 400); return c; }
      if (k.startsWith('r:')) { const rt = E.retrato && E.retrato.pega(k.slice(2)); if (!rt || !rt.canvas || rt.icone) return null; cola(rt.canvas, rt.canvas.width, rt.canvas.height, true); return c; }
      if (!E.clubImg) return null;
      const ci = E.clubImg(k), img = ci && ci.img;
      if (!img || !(img.naturalWidth || img.width) || img.complete === false) { ci && ci.ready && refaz && ci.ready.then(() => { if (aberta === r.id) refaz(); }); return null; }
      cola(img, ci.W || img.width, ci.H || img.height); return c;
    } catch (e) { return null; }
  }

  // desenha o diário dentro de "box" (a grade do inventário). abre = mostra a folha de um registro
  // (v2.21: a grade do inventário NÃO troca mais de classe; antes ela virava "dBox" e a mochila parava de abrir)
  let tipoAtual = 'pessoa', aberta = null, foco = 0, refazUlt = null;
  const TIPOS = [['pessoa', 'PERSONAGENS'], ['lugar', 'LUGARES'], ['fato', 'ACONTECIMENTOS']];
  const vistosDo = tipo => REGISTROS.filter(r => r.tipo === tipo && D.vistos[r.id]);
  // vai pra página vizinha (só as já encontradas, do mesmo tipo)
  const vizinha = d => { const l = vistosDo(BYID[aberta].tipo); if (l.length < 2) return false; const i = l.findIndex(r => r.id === aberta); aberta = l[(i + d + l.length) % l.length].id; return true; };
  E.diario.render = (box, tituloEl, refaz) => {
    refazUlt = refaz;
    const n = nVistos(), tot = REGISTROS.length;
    if (tituloEl) tituloEl.textContent = aberta ? 'uma página do seu caderno' : `${n}/${tot} páginas · os desenhos são seus (e ficaram assim mesmo)`;
    box.classList.add('dBox'); box.style.display = 'block';
    if (aberta && !D.vistos[aberta]) aberta = null;
    if (aberta) {
      const r = BYID[aberta], tx = E.diario.texto(r), l = vistosDo(r.tipo), i = l.findIndex(x => x.id === r.id);
      box.innerHTML = `<div class="dFolha"><div class="dDes"><canvas class="rab" width="240" height="240"></canvas><div class="dFig"></div></div><div class="dTx"><h3>${r.nome}</h3>${tx.map((t, i) => `<p class="${i ? 'nv' : 't'}">${i ? '+ ' : ''}${t}</p>`).join('')}</div>
        <div class="dNav"><button type="button" data-n="-1">◀ ANTERIOR</button><span>${i + 1}/${l.length}</span><button type="button" data-n="1">PRÓXIMA ▶</button><button type="button" data-n="0">✕ VOLTAR</button></div></div>`;
      box.querySelector('canvas.rab').getContext('2d').drawImage(rabisca(r, 240), 0, 0);
      const fig = arte(r, 160, 200, refaz); if (fig) { box.querySelector('.dFig').appendChild(fig); box.querySelector('.dFig').classList.add('on'); }
      D.lidos[r.id] = tx.length; salva();
      box.querySelectorAll('.dNav button').forEach(b => b.onclick = e => { e.stopPropagation(); const d = +b.dataset.n; if (d) { if (vizinha(d)) E.sfx && E.sfx.click && E.sfx.click(); } else aberta = null; refaz(); });
      return;
    }
    const lista = REGISTROS.filter(r => r.tipo === tipoAtual);
    foco = Math.max(0, Math.min(foco, lista.length - 1));
    box.innerHTML = `<div class="dTipos">${TIPOS.map(([k, t]) => `<button type="button" data-k="${k}" class="${k === tipoAtual ? 'on' : ''}">${t} ${vistosDo(k).length}/${REGISTROS.filter(r => r.tipo === k).length}</button>`).join('')}</div>
      <div class="dGrade">${lista.map((r, i) => { const v = !!D.vistos[r.id], novo = v && (D.lidos[r.id] || 0) < E.diario.texto(r).length;
        return `<div class="dPag ${v ? '' : 'lock'} ${novo ? 'novo' : ''} ${i === foco ? 'foco' : ''}" data-id="${r.id}" ${v ? 'role="button" tabindex="0"' : ''}><canvas width="120" height="120"></canvas>${v ? r.nome : '???'}<small>${v ? E.diario.texto(r).length + ' anotaç' + (E.diario.texto(r).length > 1 ? 'ões' : 'ão') + ' · abrir' : 'ainda não encontrado'}</small></div>`; }).join('')}</div>`;
    box.querySelectorAll('.dPag').forEach(d => { const r = BYID[d.dataset.id]; d.querySelector('canvas').getContext('2d').drawImage(rabisca(r, 120), 0, 0);
      d.onclick = e => { e.stopPropagation(); if (!D.vistos[r.id]) return; aberta = r.id; refaz(); }; });
    box.querySelectorAll('.dTipos button').forEach(b => b.onclick = e => { e.stopPropagation(); tipoAtual = b.dataset.k; foco = 0; refaz(); });
    const f = box.querySelector('.dPag.foco'); if (f) f.scrollIntoView({ block: 'nearest' });
  };
  // teclado dentro do diário: setas/WASD andam na grade ou trocam de página; Enter/E abre; Q/R trocam de aba de tipo
  E.diario.tecla = k => {
    if (!refazUlt) return false;
    if (aberta) {
      if (/^(ArrowLeft|KeyA)$/.test(k)) { vizinha(-1); refazUlt(); return true; }
      if (/^(ArrowRight|KeyD)$/.test(k)) { vizinha(1); refazUlt(); return true; }
      if (/^(Enter|Space|KeyE|Backspace)$/.test(k)) { aberta = null; refazUlt(); return true; }
      return false;
    }
    const lista = REGISTROS.filter(r => r.tipo === tipoAtual);
    const cols = (() => { const g = document.querySelector('#invP .dGrade'); return g ? Math.max(1, getComputedStyle(g).gridTemplateColumns.split(' ').length) : 4; })();
    const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols }[k];
    if (d) { foco = Math.max(0, Math.min(lista.length - 1, foco + d)); refazUlt(); return true; }
    if (k === 'KeyQ' || k === 'KeyR') { const i = TIPOS.findIndex(t => t[0] === tipoAtual); tipoAtual = TIPOS[(i + (k === 'KeyQ' ? -1 : 1) + TIPOS.length) % TIPOS.length][0]; foco = 0; refazUlt(); return true; }
    if (/^(Enter|Space|KeyE)$/.test(k)) { const r = lista[foco]; if (r && D.vistos[r.id]) { aberta = r.id; refazUlt(); } return true; }
    return false;
  };
  E.diario.fecha = () => { aberta = null; refazUlt = null; };
  E.diario.voltar = () => { if (aberta) { aberta = null; return true; } return false; };
}
