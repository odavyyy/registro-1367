// Textos em inglês da v1.14.1: o que ainda aparecia em português no jogo em inglês.
Object.assign(window.I18N_EN, {
  // menu
  "com os amigos, mesma sala": "with friends, same room", "tela inicial": "title screen", "volta pra tela inicial": "back to the title screen",
  "versão 1.14": "version 1.14", "A outra Naviraí": "The other Naviraí",
  // cartazes
  "FIADO NÃO.": "NO CREDIT.", "MAS SE VOCÊ": "BUT IF YOU", "QUISER PAGAR": "WANT TO BUY", "UMA FATIA PRO": "A SLICE FOR THE", "PROGRAMADOR": "PROGRAMMER",
  "PERDEU-SE": "LOST", "UM PIX.": "ONE PIX.", "SE ACHAR,": "IF FOUND,", "PODE MANDAR": "SEND IT", "PRA CÁ.": "OVER HERE.",
  "QUEM PAGUE": "SOMEONE TO BUY", "UM PASTEL": "A PASTEL", "PRO CARA QUE": "FOR THE GUY WHO", "FEZ O JOGO": "MADE THE GAME",
  // Sala Branca e Conexão
  "Sente no computador e jogue. Cada visitante pede uma resposta: o botão ? explica.": "Sit at the computer and play. Each visitor calls for a different response: the ? button explains.",
  // placas e avisos do Clubex
  "ATIRE NO PASSAREX": "SHOOT PASSAREX", "sobrevivam às ondas": "survive the waves", "ATIRE NO": "SHOOT", "PASSAREX": "PASSAREX", "MURAL": "BOARD", "código e amigos": "code and friends",
  "PISO INSTÁVEL": "UNSTABLE FLOOR", "sobreviva!": "survive!", "em times": "in teams",
  "Votar · começa em #s": "Vote · starts in #s", "começa em #s · botão 🎮 ou tecla J": "starts in #s · 🎮 button or J key", "começa em #s · # votos · J abre": "starts in #s · # votes · J opens",
  "Votação: começa em #s · #/# votaram": "Vote: starts in #s · #/# voted", "Você ficou em #º": "You placed #", "reaparece em #s": "back in #s", "ONDA # em #": "WAVE # in #",
  "+# pontos pra quem está de pé · quem caiu volta": "+# points for those still standing · the fallen return", "chegaram à onda #": "reached wave #",
  "Atire no Passarex": "Shoot Passarex", "Corrida Maluca": "Wacky Race", "Pega-pega": "Tag", "Esconde-esconde": "Hide and Seek", "Caça ao Passarex": "Passarex Hunt", "Piso da Morte": "Floor of Death", "Piso Instável": "Unstable Floor",
  "Batalha de Goiabas": "Guava Battle", "Batalha de Goiabas · em times": "Guava Battle · teams", "Batalha de Goiabas · todos contra todos": "Guava Battle · free for all", "Chuva de Goiabas": "Guava Rain", "Rei da Plataforma": "King of the Platform", "Goiaba Explosiva": "Exploding Guava",
  "espere acabar": "wait for it to end", "espere acabar para jogar a próxima": "wait for it to end to play the next one", "+# fichas": "+# tokens", "ainda sem recorde": "no record yet", "medalha de ouro · #:#": "gold medal · #:#", "medalha de prata · #:#": "silver medal · #:#", "medalha de bronze · #:#": "bronze medal · #:#",
  "a branca caiu": "the cue ball went in", "não tocou em nenhuma bola": "didn't touch any ball", "tocou na bola errada": "touched the wrong ball", "tocou na # com a mesa aberta": "touched the # on an open table",
  "ELE ACORDA EM #s": "HE WAKES UP IN #s", "ELE ACORDA EM #s · CAFÉ NA MÃO": "HE WAKES UP IN #s · COFFEE IN HAND",
  "#/# conquistas · 🪙 # moedas juntadas · segredos do Clubex #/#": "#/# achievements · 🪙 # coins collected · Clubex secrets #/#",
  "(Mais um cartaz do Cavalo Capinha. # de #.)": "(Another Cavalo Capinha poster. # of #.)",
});
// Frases com um nome no meio (jogador, sala, atividade). "*" é o pedaço que muda; na tradução, $1 entra como está e @1 entra traduzido.
window.I18N_EN_MODELOS = [
  ["* entrou na sala", "$1 joined the room"], ["* saiu da sala", "$1 left the room"], ["Você entrou na sala de *", "You joined $1's room"], ["* chamou você pro Clubex!", "$1 invited you to the Clubex!"], ["👋 * cumprimentou você", "👋 $1 waved at you"],
  ["Sala de * · código", "$1's room · code"], ["🎪 ENTRAR NA SALA *", "🎪 JOIN ROOM $1"], ["▶ ENTRAR NA SALA *", "▶ JOIN ROOM $1"], ["🟢 online · * · * na sala", "🟢 online · $1 · $2 in the room"], ["🟢 online · * na sala", "🟢 online · $1 in the room"],
  ["* em andamento. Espere acabar.", "@1 in progress. Wait for it to end."], ["* em andamento", "@1 in progress"], ["* começou", "@1 has started"], ["*: abrir votação", "@1: open a vote"], ["* · prepare-se", "@1 · get ready"], ["✨ Novo título: *", "✨ New title: @1"],
  ["* procura em *s", "$1 seeks in $2s"], ["Fuja de *!", "Run from $1!"], ["* precisa de *+ jogadores", "@1 needs $2+ players"], ["* foi para: *", "$1 went to: @2"], ["* foi para *", "$1 went to @2"],
  ["FALTA (*). Bola na mão pro outro", "FOUL (@1). Ball in hand for the other player"], ["Vez de * · *", "$1's turn · @2"], ["tocando: * — aperte o play no player", "playing: $1 — press play on the player"],
  ["⚔ A Masmorra: *. Fica embaixo da Vila do Precipício.", "⚔ The Dungeon: @1. It's under Cliffside Village."], ["⛵ Mar sem fim: *. Vença a batalha de 1491 e use a luneta ao lado do leme.", "⛵ Endless sea: @1. Win the battle of 1491 and use the spyglass next to the helm."],
  ["🔔 Torneio do Clubex: *. Três chefes seguidos, no sino dourado dos Portões do Clubex.", "🔔 Clubex Tournament: @1. Three bosses in a row, at the golden bell of the Clubex Gates."],
  ["Marca do outro lado: *", "Mark from the other side: @1"], ["* pra trocar de lado", "@1 to switch sides"], ["(O ponteiro treme e para. Na telinha: “*”)", "(The needle trembles and stops. On the little screen: “@1”)"],
];
