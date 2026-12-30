# Registro 1367 · Arquitetura do jogo

Documento técnico central do jogo do Passarex (pasta `download/`). Serve pra quem for fazer a próxima atualização não precisar investigar tudo de novo. Atualize este arquivo junto com o código.

> Última revisão: **1.19.0** (dezembro de 2026).

## 1. Visão geral

- **Motor**: three.js puro (`download/vendor/three.module.js`), JavaScript em módulos ES, sem build, sem framework. Abre direto no navegador (site, itch.io e versão de download/PWA).
- **Visual**: render em 426×240 (16:9) com pós-processamento de fita VHS / PS1 (`main.js`, shader `postMat`). Personagens são figurinhas 2D (billboards) dentro do mundo 3D; o jogador (e os outros jogadores do Clubex) é um boneco 3D com juntas quando joga com o personagem criado; quem escolhe alguém do elenco é figurinha (v1.7.0).
- **Arte**: tudo desenhado por código (canvas e SVG). Os personagens do elenco vêm de `clubex.js` (SVG), menos o TED e o El Rosengo (com e sem boné), que são PNG em `download/img/` (e o El Larenjo, v1.4.0; tabela `CLUB_PNG` em `main.js`), e de `personagens.js` (canvas, Passarex/Tonho/Colombo). Texturas são `E.canvasTex(...)`.
- **Som**: sintetizado na hora (`E.tone`, `E.noiseHit`) + poucos MP3 em `download/audio` (vozes, música, efeitos).
- **Save**: `localStorage` (veja a seção 6).
- **Multiplayer**: WebRTC (PeerJS) ou servidor Cloudflare (`servidor/`), topologia em estrela: o anfitrião repassa tudo e decide o que é disputado.

## 2. Arquivos

| Arquivo | Responsabilidade |
|---|---|
| `index.html` | HUD base, telas, overlay, controles de toque, ordem de carregamento dos scripts |
| `main.js` | O motor: render, materiais PSX, jogador e colisão, entrada, áudio, vozes, HUD básico (`E.say`, `E.toast`, `E.choice`, `E.note`), save, capítulos (`CAPS`), carregamento de fases (`load`), laço (`update`/`frame`) |
| `extras.js` | Coisas do jogo inteiro: META (conquistas, moedas, skins, inventário), câmera 3ª pessoa, quadro de OBJETIVO/missão, tutoriais, cartaz do capítulo, item na mão |
| `dialogo.js` (v2.18) | Caixa de diálogo: `E.conversa`, retrato, nome, digitação com bip, animações |
| `retratos.js` (v2.18) | Retratos em pixel art gerados a partir do desenho de cada personagem (`E.retrato`) |
| `cena.js` (v2.18) | Cutscenes: `E.cena(async c => ...)`, câmera, faixas de cinema |
| `explorar.js` (v2.18) | Passeio com amigos (fases antigas pelo Clubex): falas MP, Orelha, goiabas douradas, conteúdo só do multiplayer |
| `orelha.js` (v2.18) | O Cachorro Orelha "de bolso" pra qualquer fase do passeio |
| `net.js` | Camada multiplayer: salas, amigos, chat, emotes, posição dos outros (`E.net` / `NET`) |
| `fases/*.js` | Uma fase por arquivo, cada uma exporta `build(E, L)` |
| `fases/mundo.js` | Kit "dark fantasy" (céus, montanhas, castelos, casinhas...) usado na floresta e no sonho |
| `fases/bone.js` | Mapa em grade (`criaMapa`, `desenhaMapa`) e o boné do Rosengo (`criaBone`), usados em Matagalé e na árvore |
| `fases/serjao.js` (v2.18) | O Serjão e a churrasqueira (`montaChurrasqueira`) e o menu "só asso se pedirem" (`pedido`) |
| `fases/praca-serjao.js` (v2.18) | O Serjão na praça e a cutscene do sequestro |
| `fases/vila.js` (v2.18) | A vila dos Acerolitos, o Brejo das Acerolas e a casa do Rosengo (com o El Larenjo) |
| `fases/vilarejo.js`, `fases/vilarejo-elenco.js` (1.8) | A Vila do Precipício (embaixo do mirante da floresta): casas, prisão, cinco missões; e os desenhos e conversas soltas dos moradores |
| `fases/outro-lado.js` (1.8) | O easter egg do boné na floresta e na vila: quem troca de corpo, os desenhos toscos e as falas |
| `fases/lenda.js` (1.9) | A cutscene do primeiro encontro com o El Rosengo (colinas): 18 quadros em pixel art sépia, só com a música da cena |
| `fases/vida.js`, `fases/vida-falas.js` (1.9) | A vida das vilas: rotas, ações, reações e conversas em balão dos moradores; e as falas |
| `fases/masmorra.js`, `fases/masmorra-dados.js` (1.9) | A masmorra: sala, combate, chefes e telas; e os dados (armas, melhorias, inimigos, salas, conta das ondas) |
| `musica-proc.js` (v2.21) | Trilhas geradas na hora (`arvore`, `matagale`, `centro`): `criaMusicaProc(AC).toca(nome, saida)`. Uma fase escolhe a faixa em `MUSICA_FASE` (main.js, nome `proc:...`) e pode definir `L.musicaK()` (0..1) pra subir a camada de perseguição por volume |
| `cerolitos-man.js` (v2.21) | O desenho original do Homem-Cerolitos, usado nos Portões do Clubex, na vila e no retrato |
| `passos.js` (1.11) | O som dos passos, montado amostra por amostra: um por piso (tabela `FAZ`). `chaoEm` decide o piso: `L.chao(x, z)`, a tabela `LUGARES` ou o `L.floor` |
| `folego.js` (1.11) | Coração e respiração quando o Passarex está na tela (`E.folego`); `L.medo()` para perseguições; pesos por fase em `PESO` |
| `roupas.js` (1.11) | O catálogo do guarda-roupa: cores, rostos, penteados, peças e preços. O desenho está em `boneco3d.js`, a tela em `avatar.js` |
| `fases/amarelas-presets.js` (1.11) | Os três ambientes das salas amarelas: planta, paredes, luz e som de cada um |
| `fases/naval.js` (1.11) | A batalha no mar do navio de 1491 |
| `fases/entrada-passarex.js` (1.11) | A descida do Passarex na praça, antes da luta |
| `idlecam.js` (v2.20) | Câmera de cinema ao ficar parado (`E.idleCam`; opção `OPT.idleCam`; reaproveita `body.cine`/faixas de `cena.js`) |
| `diario.js` (v2.19) | O Diário (aba do inventário): `META.diario`, `E.diario.ver/desbloqueia`, registros por personagem/lugar/acontecimento, rabiscos procedurais |
| `fases/cenas-novas.js` (v2.19) | Cutscenes de chegada: `cenaCentro`, `cenaMatagale`, `cenaIlha` (uma vez por save em `S.flags.cenas`, nunca no passeio; todas puláveis) |
| `fases/realidade.js` (v2.19) | O final alternativo: `aplicaRealidade` reescreve o centro quando `Q.alt` (NPCs, Homem-Distinto, passagem pro Clubex, objetivo/dica) |
| `fases/interiores.js` (v2.18) | Salas internas + portas com teleporte (casas que dá pra entrar) e móveis prontos |
| `fases/arvore-extra.js` (v2.18) | Visual novo da árvore, ocos do Passarex, arco/alvo e marcas do boné |
| `fases/clubex-menus.js` (1.16) | Os menus do Clubex: votação em cartões, convite da masmorra em dupla e o controle de um painel por vez |
| `fases/clubex.js` | O hub multiplayer (praça do Clubex, minigames, Arquivo); exporta `mostraVolta` |
| `escolhas.js` (1.0) | Decisões e finais: `E.decide`, `E.quebra`, `E.calculaFinal`; `avalia` e `decideFinal` são puras (testadas em `testes/regras.mjs`) |
| `fim.js` (1.0) | O encerramento comum aos quatro finais: registra, apaga o save, créditos e resultado |
| `ferro.js` (1.0) | Alma de Ferro: `E.ferro`, `E.derrota`, `E.perigo` |
| `gamepad.js` (1.0) | Controles Xbox, PlayStation e genéricos; `E.padTick`, `E.padRotulo`; V (troca de perspectiva) = R3 ou LB+RB |
| `tensao.js` (1.0) | Acontecimentos discretos das primeiras fases, sorteados a cada partida |
| `mao.js` (1.0) | O que está na mão: espeto (segurar para comer) e o boné do Rosengo |
| `passaro.js` (1.0) | As 12 plumagens do pássaro de companhia |
| `fases/upperflags.js`, `fases/bicho.js` (1.0) | A Calçada Sagrada e o arquivo do Bicho que Sabe (portas da sala de brincar) |
| `fases/escola.js`, `escola-dados.js`, `pizzaria.js` (1.0) | IFMS e Pizzaria do Manuel (opcionais, pelo centro) |
| `fases/finais.js`, `fita.js`, `arquivo.js` (1.0) | Casa e cidade dos finais A e B, a fita em chamas (B) e o arquivo 1368 (C) |
| `fases/despertar.js`, `fases/ruinas.js`, `fases/piado.js`, `fases/aliados.js` (1.4) | A sequência do final C antes da gravação: o café absorvido, a sala escura, Naviraí em ruínas, a batalha (modelos de cubinhos em `piado.js`) e a regra pura de quem aparece (`amigos(S, META)`) |
| `boneco3d.js` (1.6) | O rig do jogador: `criaBoneco` (corpo e roupa do criador), `criaFigurinha` (skin do elenco, 2D, com a mesma interface), as poses (`alvo(estado)`) e o material `matVivo` |
| `avatar-mundo.js` (1.6) | O boneco no mundo: andar, gestos (`E.gesto`), montar e desmontar (`E.montando`), cenas, academia e os outros jogadores (`E.avatarRemoto`) |
| `pixel.js` (1.7) | O personagem em pixels: desenha o boneco 3D numa tela de 640×360 sem suavização e o shader final compõe com contorno (`E.pixel.marca`) |
| `pesadelo.js` (1.7) | O Pesadelo: o escuro e a lanterna (uniformes do shader final), limite de dicas, vultos, sons e decoração de terror por fase |
| `fases/conexao.js` (1.7) | A batalha do final B: Piado Supremo corrompido, sozinho, com a linha de código |
| `fases/juizo.js` (1.17) | O Julgamento do Homem-Distinto: portões estragados, salão do trono, "desligamento" e a fita reescrita |
| `fases/juizo-chefe.js` (1.17) | A batalha: duas formas e a última fase (`NIVELJ`, `EQJ`, `AT1`, `AT2`) |
| `fases/juizo-falas.js` (1.17) | O que ele diz: `ACUSA` (uma entrada por culpa), `discurso`, `lembra` |
| `fases/distinto3d.js` (1.17) | Modelo 3D dele: `criaMao`, `criaRosto`, `criaCorpo` |
| `mira3d.js` (1.19) | A mira única das batalhas 3D: ponto embaixo da mira, boca da arma, sons do tiro |
| `ps1.js` (1.19) | A cara de PS1, com uma medida por lugar |
| `livros.js`, `livros-dados.js`, `livros-arte.js`, `fases/biblioteca.js`, `fases/livro3d.js` (1.19) | A Biblioteca dos Acerolitos e a leitura |
| `fases/avenida-lojas.js`, `fases/lojas-kit.js`, `fases/mercado.js`, `fases/homem-caixa.js` (1.19) | As lojas abertas da avenida e o mercado |
| `fases/portal.js` (1.19) | A queda do portal na chegada das fases |
| `otimiza.js` (1.18) | O que não precisa ser desenhado: fora da câmera, atrás de parede, longe demais, sombra repetida |
| `saveio.js` (1.18) | Exportar e importar campanha: `leSave` (valida, sem DOM) e o painel `#saveIO` |
| `premios.js` (1.18) | `E.conquista`, metais, moedas, marcos e a tela de Conquistas |
| `coracao.js` (1.18) | Os corações das batalhas 2D dentro das batalhas 3D (`E.poeCoracoes`) |
| `espeto3d.js` (1.18) | Modelos dos três espetos. Quem segura é o `mao.js` |
| `policial3d.js` (1.18) | A policial na porta da delegacia |
| `fases/jerualdo3d.js` (1.17) | O Jerualdo na cabeça do Piado Supremo (só se foi solto) |
| `fases/masmorra-build.js` (1.17) | A ficha da build da masmorra |
| `montarias.js` (1.6) | Orelha, TED e Marivalda em 3D, com passo, trote e galope |
| `fases/chefes-arte.js` (1.6) | As marionetes das batalhas 2D: herói, Passarex, Colombo e RataBrumga. Só desenho, nenhuma regra |
| `vertical.js` (1.5) | Pulo e plataformas para as fases da campanha |
| `fases/arvore-desafios.js`, `fases/arvore-cavidade.js` (1.5) | Os desafios curtos da árvore e o parkour dos cogumelos |
| `fases/sonho-vila.js`, `fases/sonho-barris.js` (1.5) | Moradores, casas e barris do sonho |
| `natal.js` | Decoração de Natal automática (gorros, árvores, neve), só na época: `natalLigado(OPT)`. `?natal` força, `?semnatal` tira. A fase `arvore` não recebe enfeites |
| `atmosfera.js` (1.3) | Passes de tela do modo realista: ar iluminado e névoa, sombra de contato, reflexo no chão molhado e brilho. Ajuste por fase na tabela `CLIMA` ou em `L.clima` |
| `espaco.js` (1.3) | O eco de cada lugar (tabela `LUGAR`), ligado no `L.bus`. Voz e música ficam secas |
| `i18n.js`, `i18n-en.js` | Tradução PT→EN por dicionário (texto em português é a chave) |
| `sw.js` | Cache offline (lista de arquivos; troque o nome do `CACHE` a cada versão) |

## 3. O objeto `E` e a fase `L`

`E` é o motor (criado em `main.js`) e carrega tudo que as fases usam:

- construção: `E.add`, `E.box(w,h,d,mat,x,y,z,{solid,occ})`, `E.solid`, `E.circle`, `E.hitbox`, `E.lam`, `E.basic`, `E.canvasTex`, `E.sticker` (Passarex), `E.club(nome, altura, {dark})` (elenco), `E.figura`, `E.quadro`, `E.portal`;
- interação: `E.interact(obj, { label: () => '[E] ...', act, npc?, mp? })` (veja a seção 7), `E.trigger(teste, fn)`, `E.later(seg, fn)`;
- HUD: `E.say` (legenda), `E.toast`, `E.choice` (escolha com tempo), `E.note` (cartão), `E.conversa` (diálogo), `E.cena` (cutscene), `E.objetivoFeito` / `E.novoObjetivo` (aviso de missão);
- som: `E.tone`, `E.noiseHit`, `E.whistle` (fiu fiu), `E.somGravado`, `E.sfx.*`;
- progresso: `E.save()`, `E.META` + `E.salvarMeta()`, `E.conquista(id)`, `E.ganhaItem(id)`, `E.moedas([...])`.

`L` é a fase carregada (recriada a cada `load`). Campos que a fase define:

| Campo | Para quê |
|---|---|
| `L.walkable(x,z)` ou `L.rect` | onde dá pra andar |
| `L.spawn` | onde o jogador nasce |
| `L.update(dt)` | lógica por quadro |
| `L.enter()` / `L.exit()` | ao entrar (depois do fade) / ao sair (limpar DOM e eventos!) |
| `L.hint()` | dica do passarinho guia ([H]): `{ text, target }` ou `{ text, path }` |
| `L.objetivo()` | texto da missão (quadro de OBJETIVO); devolver `null` = sem missão agora (usa a dica) |
| `L.missaoNome`, `L.objetivoProg()` | nome da missão e progresso `[feito, total]` no quadro |
| `L.onCall/onGear/onSwap/onCap/onEmpty` | teclas C, 1-3, T, Q e "E sem mirar em nada" |
| `L.semAssombro` | desliga os sustos aleatórios do extras.js |
| `L.billboards` | figurinhas que giram pra câmera |
| `L.occluders` | o que tapa a mira e a câmera de 3ª pessoa |

## 4. Fases e história

Ordem da campanha (`CAPS` em `main.js`): casa → colinas → amarelas → sonho → brinquedo → **uma rota** (navio, `upperflags` ou `bicho`) → sala branca → avenida (mesmo mapa do centro) → **centro** (3 esconderijos) → **floresta** (goiabas, máquinas) → *sequestro do Serjão na praça* → **floresta** (o Mago conta) → **Matagalé** (rastros, boné do Rosengo) → **árvore** (labirinto, raízes vivas, salão do assobio, parkour, Ratabrumga, resgate, fuga) → Matagalé (devolver o boné) → **centro** (luta) → centro destruído (café) → casa (finais) / Portões do Clubex.

O estado da segunda metade fica em `state.flags.centro` (apelido `Q` nas fases):

| Campo | Significado |
|---|---|
| `st` | 0 achando o Passarex · 1 missão do Mago · 2 luta · 3 depois da luta |
| `plano, doces, azedas, refri, pediuRefri, armas` | missão das goiabas |
| `sjLevado` (v2.18) | a cutscene do sequestro já tocou |
| `mata` | 1 rumo a Matagalé · 2 tem o boné · 3 Ratabrumga vencida · 4 fuga · 5 saiu da árvore · 6 devolveu o boné |
| `rastros, anciao` (v1.5.0) | acontecimentos de Matagalé que já passaram; já ouviu o ancião |
| `arv` | progresso dentro da árvore: `v: 15` (mapa da v1.5.0), `p1` portão do labirinto, `p3` salão do assobio, `topo` saiu da cavidade, `cp` ponto de controle (0 a 4), `cav` ponto dentro da cavidade, `arco`, `alvo`, `marcas`, `diario` |
| `sjPraca, sjN, sjVoltaPraca` (v2.18) | conversas do Serjão na praça |

**Rota única (v1.1).** Na sala de brincar a pessoa escolhe uma porta e `S.flags.rotaSala` guarda a rota (`'navio'` | `'upperflags'` | `'bicho'`). As três terminam direto na sala branca (e dali o Plantão); as outras duas não ficam mais disponíveis na mesma campanha. As rotas foram ajustadas para durações parecidas.

**Batalhas (v1.1).**
- *Uper Fléguis* (`fases/upperflags.js`): batalha por turnos com o passarinho. `S.flags.upper.bat` = `''` | `'venceu'` (leva à escolha dos tênis) | `'fugiu'` (a fase acaba sem a escolha); `bats`, `bhp`, `bt` guardam tentativas, vida restante e turnos. Decisão `upper_batalha` ao fugir. Save antigo em `st 4` sem `bat` retoma direto na batalha.
- *Bicho que Sabe* (`fases/bicho.js`): batalha estilo Undertale com Batalhar / Falar / Perdoar; devolve `'perdao'` ou `'batalha'` (finais bom e ruim). O texto passa por `I18N.T`.

**Douradex ignorado (v1.1).** No navio, não seguir o rumo do Douradex grava `S.flags.douradexIgnorou = true` e a decisão `dour_ignorou` (-2, uma vez por campanha). Efeitos: tempestade, mais jacarés, falas de legenda (sem voz nova), página do diário e o final. A fala "É por ali, confia" foi restaurada.

Sistemas que valem em várias fases: diálogo, retratos, cutscene, objetivo/missão, inventário, moedas, conquistas, câmera 3ª pessoa, Natal, boné (Matagalé + árvore), Orelha (centro; e qualquer fase no passeio).

## 5. Como fazer (padrões do projeto)

**NPC novo**
1. Figura: `E.club('nomeDoElenco', altura, { dark: 'rgba(...)' })` (o `dark` tinge, útil pra variar Acerolitos) ou um canvas próprio.
2. Colisão: `E.circle(x, z, .32)`.
3. Conversa: `E.interact(E.hitbox(...), { npc: 'id', label: () => S.dlg ? '' : '[E] Nome', act: () => E.conversa([...]) })`.
4. Retrato: se é do elenco, coloque o nome da fala em `FALANTES` (`retratos.js`) ou use `E.retrato.apelido('NOME NA FALA', 'acerolito', '#cor')`. Se é desenho próprio: `E.retrato.registra('NOME', canvas)`.
5. Multiplayer: escreva as falas dele em `FALAS_MP` (`explorar.js`) com o mesmo `npc: 'id'`.

**Diálogo**: `await E.conversa([['MAGO', 'texto', '#cor', { anim: 'treme' | 'pulo' | 'susto', ico: '!' }], ['VOCÊ', '...']])`. Linhas com voz gravada (`audio/voz/f_*.mp3`, pelo hash de "QUEM|texto") tocam sozinhas: **não mude o texto de uma fala gravada** sem gravar de novo.

**Cutscene**: `await E.cena(async c => { c.corta(pos, alvo); await c.camera(pos, alvo, seg); c.segue(() => obj.position, {dist, alt}); await E.conversa(...); })`. O jogador fica parado; no fim a câmera volta sozinha.

**Missão com objetivo claro**: defina `L.objetivo()` (texto a partir do estado). Quando o texto muda, o jogo mostra "✔ OBJETIVO CONCLUÍDO" e "★ NOVO OBJETIVO" sozinho. Ainda dá pra chamar `E.objetivoFeito(txt)` / `E.novoObjetivo(txt)` à mão.

**Casa que dá pra entrar**: `const I = criaInteriores(E, L, { ponto, occ, aoEntrar, aoSair })`, `const sala = I.sala('id', { w, d, parede, piso })`, `I.porta(sala, { x, z, yaw }, 'Entrar ...')`, e some `I.anda(x, z)` ao `L.walkable`. A sala fica longe (x ≥ 320) e há **uma luz só** pra todas as salas (cada luz a mais pesa no mapa todo).

**Mapa em grade com boné**: `criaMapa(linhas)` + `desenhaMapa` + `criaBone`. Legenda no topo de `bone.js`. Atenção: em fases com boné, `L.interactables` e `L.occluders` são refeitos a cada troca de dimensão: use `bone.interact(obj, 'N'|'D'|'*', it)` e coloque o que estiver fora da grade em `L.occExtra`.

**Item novo**: entrada em `ITENS` e em `invLista()` (`extras.js`).
**Conquista nova**: linha em `CONQ` (`extras.js`) e `E.conquista('id')`.
**Moedas**: uma chamada `E.moedas([...])` por fase; novas moedas vão **no fim** da lista (o id é `fase:índice`).

## 6. Save e progresso

| Chave do localStorage | O quê |
|---|---|
| `registro1367-save-1` … `-3` | uma campanha por slot (v1.1): fase, `state.flags`, pistas, penas, posição (`E.save`) |
| `registro1367-slot` | o slot ativo (1 a 3) |
| `registro1367-slotmig` | marca de que a migração do save único antigo (`registro1367-save`) já rodou |
| `registro1367-meta` | o que vale pra sempre: conquistas, moedas, skins, inventário, capítulos, tutoriais, `vila` (Acerolândia, v2.18) |
| `registro1367-fases`, `registro1367-finais` | fases concluídas e finais vistos |
| `registro1367-clubex` | multiplayer: código, nome, amigos, estatísticas |

**Slots.** A tela de campanhas (NOVO JOGO / CONTINUAR) lista os três slots; começar num slot ocupado pede confirmação para sobrescrever. **Migração:** o `registro1367-save` antigo é copiado para o slot 1, relido e conferido, e só então apagado; se a cópia falhar, a chave antiga fica e tenta de novo. Com `slotmig` gravado, uma chave antiga que reapareça (build velho em cache) é ignorada. **Global (nunca tocado por um slot):** `meta`, `fases`, `finais`, `clubex`, opções e recordes, ou seja, conquistas, moedas e skins. Alma de Ferro apaga só o slot ativo.

Repetição de capítulo e passeio do Clubex rodam com `REPLAY = true`: `E.save()` não grava.

## 7. Multiplayer (Clubex) e o passeio com amigos

- `NET.say(k, d)` manda pra todos; `NET.toHost(k, d)` só pro anfitrião; `NET.on(k, fn)` recebe. O anfitrião decide o que é disputado e repassa com `NET.say` + `NET.dispatchLocal`.
- A posição de cada um vai a cada 0,1 s (`pulso`), com extras em `NET.pExtra` (`pr` corrida, `mo` montaria).
- **Passeio** (`explorar.js`): ao carregar uma fase com `state.clubex`, o `explorarFase` desliga gatilhos e eventos da campanha e:
  - `it.npc` → o NPC conversa com as falas de `FALAS_MP` (elas usam o nome de quem está junto);
  - `it.mp` → continua igual (portas, cachorros, a vila);
  - o resto fica desligado (missões, itens, sustos);
  - Orelha de bolso (`orelha.js`) fora do centro; no centro valem os cachorros de verdade (`L.caesNativos`);
  - goiabas douradas do Clubex (3 por fase, `GOIABAS`), sala dos fundos da Pobresa, coreto, caldeirão da amizade, fogueira das histórias.
  - Os eventos disputados (`xp.*`) são decididos pelo anfitrião em `instalarExplorar` (vale a sessão inteira, mesmo se o anfitrião estiver em outra fase).

## 8. Riscos e cuidados

- **Performance**: cada `PointLight` entra no shader de todos os materiais. Prefira brilho (`E.basic`) a luz, e use `InstancedMesh` pra repetição (raízes da árvore, cercas da vila).
- **Erros dentro de `L._anims`** (rodam no `extras.js`) param o laço de desenho: sempre crie a lista com `(L._anims || (L._anims = [])).push(...)`.
- **Gatilhos por posição** (`E.trigger`) valem pro mapa inteiro: limite pela região (ex.: a saída sul de Matagalé só vale dentro do labirinto, porque o brejo da vila fica no mesmo z).
- **Natal**: `natal.js` põe gorro em toda figurinha; pra um personagem com chapéu próprio, `grupo.userData.semGorro = true`.
- **Tradução**: textos novos só aparecem em inglês se estiverem no dicionário. O `i18n-en.js` é gerado por uma ferramenta local; textos da v2.18 ficam em `i18n-en-v218.js` (carregado logo depois). Falas montadas com nome de jogador (template) não traduzem por dicionário.
- **Cache offline**: ao publicar, gere a lista de `sw.js` de novo (todos os arquivos de `download/` menos o próprio `sw.js`) e troque o nome do `CACHE`.

- **Natal e desenho**: `natal.js` junta os enfeites parados numa malha só por material (`junta`). Enfeite que se mexe precisa ficar fora dela.
- **Som com direção**: `E.pan(pos)` logo antes de tocar dá direção de verdade (HRTF) ao som daquele quadro. Guardar o valor para depois cai no estéreo simples.
- **Conforto**: tremida ou falha de tela nova multiplica por `E.calma()`.

## 9. Testes

A suíte fica em `testes/` (`npm install` lá dentro; usa o Chrome instalado, sem janela). Cada arquivo roda sozinho com `node nome.mjs`:
- `fases.mjs` abre todas as fases (`TOQUE=1` como celular, `EN=1` em inglês); `memoria.mjs` passa por elas duas vezes e compara memória e quadros;
- `regras.mjs` confere a regra dos finais; `novas.mjs` e `finald.mjs` jogam os quatro finais; `abandono.mjs` o abandono do Serjão;
- `ferro.mjs` (Alma de Ferro e Pesadelo), `retoma.mjs` (saves parados no pior momento), `voz.mjs` (a dublagem tocando), `telas.mjs` (resoluções e dificuldades), `offline.mjs` (cache e caminhos), `sistemas.mjs` (boné, espeto, inventário, pássaro, montaria), `gamepad.mjs` (controle **simulado**; LB+RB = V, a troca de perspectiva, para controles sem R3), `slots.mjs` (migração, três slots independentes, sobrescrever com confirmação, meta global intacta), `multi.mjs` (dois jogadores);
- `upperflags.mjs`, `bicho.mjs`, `vila.mjs`, `plantao.mjs`, `backrooms.mjs`, `navio.mjs`, `tensao.mjs`: uma fase cada;
- `v160.mjs` cobre a v1.6.0: arena em seis formatos de tela, os 32 ataques em cada fase, um piloto que luta, o boneco 3D, as três montarias, os medidores dos amigos e o controle ligando e desligando no celular;
- `regras-piado.mjs` confere quem aparece na praça em 1536 campanhas; `piado.mjs luta` joga a batalha com vários grupos e dificuldades, e `piado.mjs rota` vai do café ao arquivo 1368 (v1.4.0);
- `desempenho.mjs` mede desenhos por quadro e tempo de cada fase, com teto por fase (rode sozinho);
- `indefinidos.mjs` acha nomes usados e nunca declarados, que só quebrariam quando a linha rodasse;
- `auditoria-audio.mjs` (toda fala tem voz ou motivo anotado), `falas.mjs` (lê as falas do código) e `ingles.mjs` (o que falta traduzir).

Os testes **nunca** prendem o mouse de verdade (`apoio.mjs` troca o pointer lock). Outras formas de testar à mão:
- abrir cada capítulo com `?cap=<id>&debug` e conferir erros no console;
- `window.G` (exposto pelo `main.js`) dá acesso a `G.E`, `G.L`, `G.state`, `G.player` pra posicionar o jogador e chamar interações;
- multiplayer sem internet: duas abas com `?fakepeer=1&amigo=CODIGO1` e `?fakepeer=1&amigo=CODIGO2`, a segunda entrando na sala da primeira.

## 10. Dublagem

- Toda fala de diálogo tem um id calculado do texto: `E.idFala('QUEM|texto')` → `audio/voz/f_xxxxxxxx.mp3`, com a duração em `duracoes.json`. **Mudou uma vírgula da fala, muda o id**: grave de novo. Vozes com nome fixo (`n_`, `p_`...) são chamadas por `E.voice`.
- `ferramentas/elenco.mjs` diz de onde vem a voz de cada personagem e o que fica sem voz de propósito. `ferramentas/dublagem.mjs` grava pelo VoiceStudio (API local), iguala o volume, transcreve o resultado e refaz o que não bate.
- Fluxo para uma fala nova: escreva no jogo → `node testes/auditoria-audio.mjs` → `node ferramentas/dublagem.mjs gera` → `node ferramentas/montar-sw.mjs`.
- Só os professores usam voz clonada, com autorização deles. Nunca clone outra pessoa sem autorização.
- Na memória ficam as vozes de nome fixo e as 24 últimas falas (cache em `vozDe`, no `main.js`).

## 11. Publicar uma versão

1. Troque `VERSAO` (main.js) e o texto de versão em `soma.js` e `index.html`.
2. `node ferramentas/montar-sw.mjs <versão>` refaz a lista e o nome do cache.
3. Rode `testes/` e atualize o log em `README.md` e `index.html`.
4. A publicação é o push na `main` (GitHub Pages). Para o itch.io, compacte o conteúdo de `download/`: todos os caminhos são relativos.

## v1.11.0 · Notas rápidas
- **Salas amarelas** (`amarelas-presets.js`): `PRESETS[n]` traz medidas (`NX`, `NZ`, `CS`, `H`), `planta(P)` (abre paredes em `vW`/`hW`, marca maciço em `vazio`) e `monta(A)` (desenha e devolve `tick`). `conecta()` garante que nenhuma sala fica presa. O centro de cada sala precisa ficar livre: o Passarex e a fuga andam de centro a centro. `mudo: 1` tira todo som do lugar; `estica` liga o corredor que ganha pedaços. Nada pode mostrar o caminho: `L.hint` não devolve `path` nem `target`. `?bk=0..2` escolhe.
- **Batalha no mar** (`naval.js`): começa sozinha quando você está no leme e `C.D < 388`; `S.flags.naval` marca que já foi. `LEVAS` são os navios e a vida de cada um. Mira = para onde a câmera olha; desvio = tempo virando o leme enquanto a bala voa (`ameaca.precisa`). Perder recomeça a leva; na Alma de Ferro é `E.derrota('naval')`.
- **Ilha a pé** (`desembarque` em `navio.js`): `PRAIA` troca `L.walkable`, `L.ground` e o piso. O fim da fase é o mesmo de antes, depois do bote.
- **Guarda-roupa**: peça nova = linha em `ITENS` (`roupas.js`) + desenho em `criaBoneco`. Clicar numa peça bloqueada só prova (`prova`); a compra é no rodapé. `META.conjuntos` guarda três visuais. Lugares novos do visual: `roupa` e `baixo`; do corpo: `face`, `barba`, `olhos`, `porte`. Quem não tem esses campos cai em `PADRAO` e `CORPO`.
- **Entrada do Passarex**: a trilha `chefao` começa na cena e `lutar()` pede a mesma, então não recomeça. Em cena com `L._anims`, empurre sempre em `L._anims` (a lista é refeita a cada quadro).
- **Fôlego**: toda figurinha de `E.sticker` entra em `L.passaros`. Para uma não assustar: `grupo.userData.manso = true`.
- **Dona Cida**: `/^DONA CIDA/` vem antes de `/^DONA /` em `FALANTES`. Pessoa nova com nome começando em DONA, SEU, VÓ ou TIO precisa do mesmo cuidado.
- **Vozes que faltam**: Mago e Macaco (floresta), Tonho e Colombo (batalha). `FFMPEG=ffmpeg node testes/auditoria-audio.mjs` lista os arquivos.
- **Testes**: `naval.mjs`, `v1110.mjs`, `backrooms.mjs [0|1|2]`. `rapido.mjs` avança o jogo sem esperar o relógio (`andaPor`, `passa`).

## v1.10.0 · Notas rápidas
- **Masmorra, dados** (`masmorra-dados.js`): `ARMAS` ganhou `rar` (0 inicial a 3 lendária), `tiro` (`goiaba`, `volta`, `bomba`, `guia`), `gesto`, `fura` e `rouba`. `sorteiaArma()` escolhe pela onda (`pesoRaro`), `atributos()` dá os números da carta. `PREMIOS` = um por chefe. `ordemChefes(U, ultima)` embaralha a tentativa inteira; os três primeiros ficam em `META.masmorra.chefes` para não repetir na próxima.
- **Recompensas** (`sorteiaCartas`, `telaMelhoria`, `trocaArma`): três cartas; no máximo uma oferta seguida sem arma; depois de um chefe vêm o prêmio dele e uma arma. Trocar zera só a variação (`m.vari`).
- **Avisos no chão** (`zona()`, `tickZonas()`): `circ`, `faixa` e `anel`, soltos do inimigo. `prepara()` desenha o aviso de cada golpe; `padrao()` escolhe o golpe do chefe. Todo golpe novo precisa passar por `prepara`.
- **Inimigos novos**: desenhos próprios em `masmorra-elenco.js`; os outros vêm do elenco tingido. `desde: 99` = só nasce de outro (esporo, metade). `MAXI` limita quantos por onda.
- **Recomeço**: tudo que é adiado usa `depois()` (guarda `R.vez` e `R.n`), nunca `E.later` direto. `zera()` limpa inimigos, zonas, tiros, números, brilho e voz.
- **O grito** usa a fala curta (`E.falaDe`) e som sintetizado. `rosengo_gajo.mp3` é a música inteira: não use como efeito.
- **Diário no inventário** (`extras.js`, `teclaDiario`): setas, Enter e Esc; o controle manda as mesmas teclas.
- **"É por ali, confia"** (`d_por_ali.mp3`): é a gravação anterior à dublagem (v2.10), restaurada na v1.1.0. Não troque.
- Testes: `masmorra2.mjs [toque|pad]` (cada arma, inimigo, chefe, troca, grito e recomeço) e `masmorra.mjs`. Em máquina lenta, `SEM_DESENHO=1 node gamepad.mjs`.

## v1.9.0 · Notas rápidas
- **Lenda dos Acerolitos** (`lenda.js`): `cenaLenda(E, alvo)`, chamada pelo `ovo` do Rosengo em `colinas.js`, uma vez por save (`S.flags.cenas.lenda`), nunca no passeio. `LENDA` = `[quem, texto, quadro, opções]`; **o texto da narração não se corrige**. Os quadros pintam em tons de cinza (`T[0..5]`) numa tela de 160×100 e `pinta()` troca por sépia e aplica a distorção (`dist`).
- **Sem narração** (v1.15.0): a cena só tem a música `proc:lenda`. O gerador de vozes ignora `NARRAÇÃO`.
- **Vida das vilas** (`vida.js`): `criaVida(E, L, limites)`, `V.npc(id, {...})`, `V.conversas(lista)`, `V.tick(dt)`, `V.sai()` no `L.exit`. O caminho sai de uma grade montada com `E.blocked` sem os próprios moradores. O círculo de colisão (`g.userData.col`) e a caixa de interação (`g.userData.hit`) acompanham. O Pingo é `tipo: 'proprio'`: a volta dele continua em `vilarejo.js` e ele só espera quando `g.userData.fica`. Balão não tem voz. Conversa nova: uma linha em `vida-falas.js`.
- **Masmorra** (`masmorra`): fase própria, ligada à `vilarejo`; no save conta como `floresta`. Não usa vida, Alma de Ferro nem save da campanha; o recorde é `META.masmorra`. Câmera: `E.idleAvatar = 1` força a 3ª pessoa, com `L.camD` e `L.camLado` (`extras.js`). `L.pad(P, B, H)` entrega o controle inteiro para a fase (`gamepad.js`). Balanço todo em `masmorra-dados.js` (`aperto(n)` é a curva). Gestos de golpe em `boneco3d.js` (`corta`, `estoca`, `marreta`, `atira`, `rola`).
- **Pesadelo**: a quantidade de decoração são as constantes `RISCOS`, `CHAO`, `VELAS` e `NV` no topo de `pesadelo.js`.
- **Testes**: `lenda.mjs [toque]`, `vida.mjs [toque]`, `masmorra.mjs [toque|pad]` (piloto automático); fotos em `foto190.mjs` e `foto190m.mjs`.

## v1.8.0 · Notas rápidas
- **Vila do Precipício** (`vilarejo`): fase própria, ligada à `floresta` pela escada de corda do mirante (`S.prevId` decide onde você nasce). Não é capítulo e não entra na campanha: no save ela conta como `floresta` (`MAPA_FASE`, `FASE_ORDER`). No passeio do Clubex a escada funciona e todos conversam, mas ninguém pede favor.
- **Missões**: `E.META.vilarejo.q` = `{ pat, ped, fof, col, per }`, de 0 (não pediram) a 9 (pronta); `V.ativa` é a que aparece no OBJETIVO e na dica (tabela `alvo`). Missão nova: id em `MISSOES`, nome em `NOME`, texto e alvo em `alvo`, quem pede em `QUEM` (dentro de `L.hint`), e `conclui(id, item)` no fim. A 1ª conversa com quem pede é solta; o pedido vem na 2ª.
- **Morador**: desenho em `DESENHO` (160 x 222) e conversas em `PAPO`, os dois em `vilarejo-elenco.js`; `morador3(id, 'NOME', x, z, altura, cor, fn)` põe no mundo, com retrato.
- **Boné nas fases sem grade**: `criaBone(..., { leve: true, aoAplicar(dim) })` não mexe em colisão, mira nem céu. `criaOutroLado` usa isso: `OL.troca(id, grupo, altura | malha)` e, no começo da conversa, `await OL.conversa(id)`. Vistos em `META.outroEu`.
- **Calçada Sagrada**: a quantidade de marcas é a constante `NMK` (`upperflags.js`). Save antigo com mais marcas limpas é ajustado ao abrir.
- **Vozes**: `ferramentas/voz-vila.py` grava sem o VoiceStudio (Kokoro e Piper; Mago, Macaco e Pássaro das Esferas convertidos para a voz que já tinham). As amostras em `ferramentas/vozes/` deixam o `dublagem.mjs refaz` usar as mesmas vozes.
- **Teste**: `node testes/vilarejo.mjs [toque]` joga tudo; `testes/foto180.mjs` tira as fotos.

## v1.7.2 · Notas rápidas
- **Forma da tela** (`resize` em `main.js`): o `#wrap` ocupa a janela inteira entre 1:1 e 2,8:1. `camera.aspect` segue a tela e `camera.zoom` guarda o campo de visão: abaixo de 16:9 os lados são os mesmos e sobra em cima e embaixo; acima de 2,2 aproxima um pouco. Ninguém mexe no `camera.fov` por causa da tela, mas quem usar `camera.fov` num shader tem que dividir por `camera.zoom` (`pesadelo.js`).
- **Resolução** (`medida` em `grafico.js`): as qualidades são medidas de um quadro 16:9; no celular a quantidade de pixels é a mesma em qualquer forma. O modo foto usa a mesma conta.
- **HUD**: a imagem vai até a borda, então o que fica a menos de 8% dela usa `max(x%, env(safe-area-inset-*))`. `var(--u)` é 1% da largura de um quadro 16:9, para desenhos que não podem crescer com a tela. As batalhas em 2D da Uper Fléguis e do Bicho continuam desenhadas em 426×240.
- **Falas**: `testes/falas.mjs` agora lê também `morador({ nome, falas, chama })`, `prosa`, `falaSerj`, `dizer` (Bicho), `pedido({ volta })`, `diz` (Plantão) e `say` (chefes). Formato novo de fala tem que entrar lá, senão o auditor não cobra. `E.falaSolta('NOME: texto')` toca a voz de uma legenda fora do `E.say`.
- **Teste**: `node testes/formas.mjs [fotos]` (14 telas, com recorte de câmera imitado).

## v1.7.1 · Notas rápidas
- **Blaster de Goiaba** (`fases/blaster.js`): `criaBlaster(E, L, R, {...})` serve `ruinas.js` e `conexao.js` (`corrupto: true` troca o visual). Balanço em `EQB`. `bl.ganha(dano)` enche as cartas; o dano do Blaster entra por `fere(..., esp)` e não devolve carta. `L.especial()` é o gancho do Y (`gamepad.js`).
- **Conexão Perdida**: duas fases. Tudo o que muda com a dificuldade está em `NIVEL` (`conexao.js`), sempre `[1ª fase, 2ª fase]`; `EQ` guarda o que é igual em todas. `junto` (dois ataques ao mesmo tempo) é zero no Fácil e no Médio.
- **Teste**: `node testes/v171.mjs` (regras, mouse, controle, toque, fases); pilotos: `DIF=normal:3 node testes/v170.mjs piloto` (`LENTO=1` para reação lenta e mira ruim) e `node testes/piado.mjs luta sozinho normal` (`SEM_BLASTER=1` compara). Fotos: `testes/foto171.mjs`.

## v1.7.0 · Notas rápidas
- **Dificuldade por campanha**: `flags.modo` (`facil`, `normal`, `dificil`, `pesadelo`), escolhida na tela `df:` do `soma.js`. `flags.ferro` sempre devolve `pesadelo` em `E.difId()`. `OPT.dif` só vale para capítulos avulsos, Clubex e saves antigos.
- **Pesadelo**: a função `noite()` do shader final (`main.js`) tira a luz da cena inteira e o feixe devolve, com a profundidade. Tabela `LUGAR` em `pesadelo.js` (luz que sobra, força da lanterna, ar livre); `L.escuro = [resto, ganho]` muda dentro da fase. Cor acima de 1,04 (`MeshBasicMaterial` com `Color(2.6, ...)`) atravessa o escuro: olhos e chamas. Dicas em `flags.dicas[fase]`, no máximo `DICAS`. Fase nova: ponha a linha em `LUGAR` e, se ela já tem perigo próprio, o id em `SEM_VULTO`. Sem enfeites de Natal, a não ser com a opção SEMPRE.
- **Boneco**: `ESCALA` (`boneco3d.js`) e `CAO` (`avatar-mundo.js`) mandam no tamanho. Grupo 3D novo que faça parte do personagem precisa de `E.pixel.marca(grupo, true)`. `L.armaAvatar()` troca a máquina de goiabas por outra coisa na mão.
- **Boné do Rosengo**: sair da árvore já deixa `Q.st = 2`. `boneRos`: `devolvido`, `pendente` (falou com ele e não devolveu) ou `ficou`, gravado só em `chamaLuta()` (`centro.js`) junto com `boneFim`. `E.bonePendente()` diz se ainda dá para devolver.
- **Final B**: `fita.js` → `interrompe()` → `conexao` (`flags.conexao.st`: 0 transformação, 1 arena, 2 venceu) → `fita.js` de novo → `apagaMundo()` → créditos. Ataque novo: função em `ATQ` com `ini` e `anda` (devolve `true` no fim), nome em `AVISO`, e sempre um aviso antes (`marca`, `faixa` ou `parede`; rosa machuca, verde é seguro). Balanço em `EQ`. Música: `ferramentas/musica-conexao.py`.
- **Teste**: `node testes/v170.mjs` (boneco, bone, dificuldade, pesadelo, ataques, piloto, rota, toque). `testes/foto170.mjs` tira fotos com relógio virtual em máquina sem placa de vídeo.
- **Vozes**: as falas novas (final B, boné e Serjão) ainda não têm voz gravada, só legenda.

## v1.6.0 · Notas rápidas
- **Batalhas 2D**: `boss.js` trabalha em unidades da arena; `medidas()` calcula `W`, `H` e `GY` pelo formato da tela (270 de altura, ou mais em tela quadrada) e reposiciona tudo se a janela mudar. O canvas tem `K_` pontos por unidade. Com botões de toque valendo (`dedo()`), o chão sobe. Nunca use 480, 270 ou 232 fixos.
- **Ataque novo**: entra na lista (`LIST`, `startCol` ou `R.start`), roda em `runAttack`/`runCol`/`R.run` até `B.atk = null`, e a pose sai de `drawPx`/`drawColombo`/`R.desenha`. Teste com `E.bossDebug.atacar('nome')` ou `testes/v160.mjs ataques`.
- **Colombo**: `tickMar` cuida da maré (`B.nivel` 0 a 2, `B.mare` em unidades), das jangadas (`plats`) e da caravela (`navio`). **Passarex**: `sopra`/`moveSom` (trajetórias) e `ilus` (ilusões). **RataBrumga**: `buracos`, `queijos` e `tabuas` em `chefe-rata.js`; `alts` é a altura de cada coluna de pedaços.
- **Boneco**: a fase só precisa de `L.montado()` (tipo da montaria), `L.montada` (figurinha de onde o cachorro sai), `L.desceuDe` e `L.marchaMont()`. `L.miraPose()` devolve a inclinação da mira para o boneco apontar a máquina. `E.avatarMesh()` continua sendo o grupo com centro a 0,8 m do chão.
- **Cachorro novo**: PNG em `CLUB_PNG`, entrada em `CAES` (`centro.js`), em `TIPO` (`montarias.js`) e no `temCao`.
- **Controle no celular**: `gamepad.js` põe `body.padLigado` enquanto houver controle; o CSS esconde o que é de toque. Botão de toque novo: ponha dentro de `#touch` ou some o id à regra. `E.aoPad(fn)` avisa a troca.

## v1.5.0 · Notas rápidas
- **Pulo**: `vertical.js` (`criaVertical`) dá física vertical a qualquer fase: plataformas redondas ou retas, `mola`, `cai`, `mov`. Pular: Espaço, A no controle (o `gamepad.js` pergunta `L.podePular()` e só manda E se houver algo na mira, `E.temAlvo()`) ou o botão PULAR (`#bPulo`).
- **Árvore**: mapa único `EXPLORA` (17 x 35). `LAB` é a primeira linha do labirinto: só dali pra baixo ele caça. `arvore-desafios.js` tem as raízes vivas (marcador `u`) e o salão do assobio (`H`); `arvore-cavidade.js` tem o parkour, longe do mapa (x = 260), com a lista `rota` em ordem de subida. Save antigo é convertido uma vez (`A.v !== 15`).
- **Matagalé**: mapa 13 x 20 deslocado (`ORIGEM`) para o portão leste continuar em (18, -6), onde a vila começa. Acontecimentos em `tickRastros`.
- **Sonho**: `sonho-vila.js` (moradores, casas, `discreto()` para o que muda sem você olhar) e `sonho-barris.js` (`ROTAS`, uma por trecho; `L.descer()` põe o jogador no ponto livre do caminho mais perto do barril). Moradores giram sozinhos, fora de `L.billboards`, porque cada trecho fica a 400 m do outro. As salas ficam em z = 300 (`criaInteriores` aceita `x0` e `z0`).
- **Plantão no controle**: `E.plantaoPad` ganhou `cams()`, `navega(dx, dy)`, `usar` e `voltar`. Os indicadores (`kbd`) seguem `E.aoEntrada`.
- **Save numa parede**: se a posição salva virou parede, `load()` usa o ponto da fase; `L.semRetoma` ignora a posição sempre.
- **Vozes**: os moradores do sonho ainda não têm voz gravada (só legenda).
- **Teste**: `node testes/v150.mjs` joga tudo isso com relógio virtual (`testes/relogio.mjs`): rápido até sem placa de vídeo.

## Final C, o Piado Supremo (v1.4.0)

- Caminho: `centro.js` `entregar()` → se `E.calculaFinal() === 'C'`, `finalC()` → `ruinas` → `casa` (final C, cena original) → `arquivo`. A e B seguem como antes.
- `S.flags.piado = { st, viu }`: 0 sala escura, 1 arena (ponto de controle; `viu` pula a cena de chegada), 2 venceu. Save parado em qualquer ponto retoma ali.
- **Amigos**: `amigos()` em `aliados.js`. Como as rotas da sala de brincar se excluem, Douradex, Bicho e Uper Fléguis nunca vêm juntos na campanha. No menu de capítulos (`piadoTodos`) vêm os 11.
- **Balanço**: tudo na constante `EQ` de `ruinas.js` ([1ª fase, 2ª fase]; dano [bico, corpo]). `node testes/piado.mjs luta` joga com um piloto que mira com erro e mostra tempo, quedas e vida.
- **Música da batalha**: constante `TEMA_PIADO` (`ruinas.js`), arquivo em `audio/batalha/`. Para trocar: ponha o MP3 lá, mude a constante e rode `montar-sw.mjs`. Depois da luta toca `proc:saudade`.
- **Vozes**: só o PASSAREX tem voz nesta sequência (feita fora do VoiceStudio, a partir de voz sintética; textos em `ferramentas/falas-piado.json`). As falas dos amigos estão prontas para `node ferramentas/dublagem.mjs gera`.

## Gráficos (v1.3.0)

- `OPT.qualidade`: `auto`, `alta`, `media` ou `leve`. Os tamanhos ficam em `PC` e `CEL` (`grafico.js`). No `auto`, a queda de nível fica salva em `OPT.qAuto`.
- Os passes da atmosfera rodam no `onBeforeRender` da malha de tela: quem desenha `E.render.postScene` já recebe tudo, sem chamar nada.
- A FITA PS1 não usa atmosfera e continua em 426×240, 8 bits.

## v2.19 · Notas rápidas
- **Final alternativo**: `ilha.js final()` grava `S.flags.centro = {st:4, alt:1, mata:6}` e vai pro `centro`; `centro.js` usa `ALT = !!Q.alt` (`APOC` fica falso) e chama `aplicaRealidade` no fim do build. A passagem do centro leva ao `portoes`. Capítulo `volta` em `CAPS`.
- **Diário**: `META.diario = {on, vistos, lidos}`; liga em `casa.js` ao puxar a TV; `E.diario.ver(id)` registra manualmente; personagens entram por `FALANTES` (envolve `E.conversa`); fatos são verificados a cada 1,5 s.
- **Backrooms**: 3 presets em `amarelas.js` (`S.flags.backrooms`, `?bk=0|1|2`; no passeio vale sempre o 0).
- **Terço**: `META.terco = {st, visitas}` (0 nada, 1 pedido, 2 achou, 3 entregue); recompensa `META.inv.tenisTerco` (+7% de velocidade, em `main.js`).
- **Cutscenes**: `cena.js` ganhou `PULAR` (X/Backspace); `ctrl.pulou`.
- Novos textos em inglês: `i18n-en-v219.js`. `sw.js`: `CACHE` = `registro1367-clubex-219`.

## v2.20 · Notas rápidas
- `main.js load()` chama `liberaFase` (dispose de geometria, materiais, texturas e sombras da fase anterior) e a transição chama `aquecerFase` (compileAsync + initTexture) segurando o branco até ficar pronto (máx. 3 s).
- `E.mip` (ligado nos gráficos "realistas"): `psx()` aplica mipmap/anisotropia em materiais opacos com `map`. Sprites transparentes ficam sem mipmap.
- `E.idleAvatar` força o boneco em quadro (1 = costas, 2 = frente) nos takes da câmera de cinema.

## v2.21 · Notas rápidas
- Diário dentro do inventário: o render do diário só ADICIONA a classe `dBox` à caixa `.grid3` (se trocar a classe, o inventário perde a caixa e para de abrir).
- `cena.js`: o botão PULAR fica no `body` (fora do `#wrap`), porque o `#touch` (z 20) cobre o `#wrap` no celular.
- A outra Naviraí (`Q.alt`): `floresta.js` e `matagale.js` têm o modo `ALT` (falas e dicas próprias, sem missões). `realidade.js` limpa os gatilhos do centro e devolve só a trilha da floresta.
- Cutscene da chegada à ilha: `cenaChegada` (cenas-novas.js), chamada por `arrive()` em navio.js. A fase `ilha` não tem mais cutscene.
- Missão do terço: `centro.js` (NPC Dona Cida, só se `!APOC && !ALT`).

## Show do El Rosengo (v2.22)

- Fica em `fases/centro.js` (bloco `SHOW`), só antes do sequestro (`Q.st < 2`, sem `Q.mata`, fora do apocalipse).
- Repertório em `SETLIST` (arquivo em `audio/sfx/`, nome, fala ao pedir). Pra pôr outra música: coloque o MP3 em `audio/sfx/`, adicione no `SETLIST`, no `ARQUIVOS` do `sw.js` (e troque o `CACHE`) e as falas novas no `i18n-en-*.js`.
- `SHOW.toca(i, desde)` troca a música e a faixa do palco; quando uma acaba, a banda puxa a próxima. Falar com o Rosengo (`E.choice`) pede uma música. É só local (não sincroniza no multiplayer).


## Músicas e temas (v1.2.0)

- **Pedidos no show** (`fases/centro.js`): `SETLIST` tem as 2 músicas da banda (`BASE`) e, para todos os jogadores (sem exigir zerar), as 19 de `audio/radio/lista.json` (`extra: true`). O menu é um `E.choice` em páginas de 5 (teclado 1-9, toque e controle) com "Mais músicas ›" e "‹ Voltar". As extras tocam por `<audio>` + `createMediaElementSource` (sem decodificar a faixa inteira) e, ao acabar, a banda volta ao repertório. A fala é curta, sem voz nova. O pedido tem `mp: true` (vale no passeio do Clubex).
- **Rádio local** (`main.js`): `lista.json` (id, arquivo, titulo, seg) + `suno.json` formam `RADIO`. Faixa local = `<audio preload="none">` em `E.radioAudio` (play/pausa `#rPlay`, `#rNext`, parar `#rStop`; ao acabar vai à próxima local); Suno continua em iframe. `RADIO_ON` cala a música de fundo e os temas. `E.radioLocal()` entrega a lista ao show.
- **Temas de batalha** (`audio/batalha/`): `E.tema(nome, vol)` toca em loop (`setMusic('batalha/<nome>')`; `loadSfx` aceita nomes com `/`) e `E.temaFim()` volta à música da fase. Uper Fléguis `manto-sagrado-do-clubex` (`entra`/`sai`), Bicho `ele-sabe` (em volta de `bat.roda()`, `L.exit` solta), Ratabrumga `uma-rata-destemida` (`boss.js`, `chefe: 'rata'`, no lugar do `chefao`). `run` toca no Piado Supremo (v1.5.0; antes era `krakens-wrath`).
- **Cache**: `ferramentas/montar-sw.mjs` deixa FORA do `sw.js` `audio/radio/*.mp3`; `lista.json`, `suno.json` e as batalhas entram. As músicas baixam sob demanda (HTTP cache do navegador; sem cache extra no SW para não crescer sem limite). Teste: `testes/musicas.mjs`.

## TUCTUC (v2.23)

- Quadro na parede direita da sala (`fases/casa.js`, arte `download/img/tuctuc-quadro.png`, texto TUCTUC desenhado no canvas).
- No navio (`fases/navio.js`): sprite `download/img/tuctuc.png` no convés (billboard) + 4 jacarés (`crocs`) que pulam e levam soco; contador `C.defended`. Arte gerada em pixel art cartoon a partir das fotos do Davy.
- v2.24: quadro movido pra z=.35 (a estante tampava), áudio `audio/sfx/tuctuc.mp3` ao falar com o TUCTUC (`E.somGravado('tuctuc')`), 6 jacarés nadando junto do casco (`bx`/`bz`), lunge a cada 2-4 s. Cuidado: o timer `c.t` dos jacarés só desce no estado `nada`.
- v2.25: etiqueta de versão (`#versao`, constante `VERSAO` no topo do `main.js`). A cada versão nova, troque `VERSAO`, o `CACHE` do `sw.js` e o log do `index.html`.

## v1.19.0 · Notas rápidas (mira, biblioteca, mercado, portais e a cara de PS1)

- **Mira** (`mira3d.js`): `criaMira(E, { cob })` acha o ponto do mundo que está embaixo da mira (alvo ou cenário) e o tiro sai do cano da arma (`E.bocaAvatar`) até ele. Toda batalha 3D usa isto; não calcule direção de tiro na fase. Som do blaster: `somBlaster`. Teste: `mira.mjs`.
- **Cara de PS1** (`ps1.js`): a tabela `PS1` tem uma linha por lugar (`treme`, `entorta`, `bloco`, `degrau`, `nevoa`, `cor`, `grao`, `contraste`, `saturacao`, `tom`, `serra`). `sotaque(sh)` entra em `E.lam` e `E.basic`; `PS_POST` entra no `postMat`. Fase com mais de um lugar define `L.ps1Lugar = () => 'id'`. HUD, diálogos, livros e miras são HTML e não passam por aqui. `OPT.calmo` zera o tremor. `E.ps1.liga = false` mostra sem. Teste: `ps1.mjs`.
- **Instâncias**: `vRPos` e `vRNor` (`grafico.js`) agora contam a `instanceMatrix`.
- **Biblioteca** (`fases/biblioteca.js`, `livros.js`, `livros-dados.js`, `livros-arte.js`, `fases/livro3d.js`): `E.abreLivro(id)` abre a leitura (`#livro`, HTML). Texto em PT e EN no próprio dado; quem quebra em páginas é o `pagina()` de `livros.js`, pela altura real da letra. Livro novo: tire o `breve: true` e escreva os blocos (`h`, `p`, `c`, figura) como nos outros; a estante e o atril já existem. Nenhum texto pode citar fita, gravação, código ou arquivo digital: quem escreve mora naquele mundo. Teste: `biblioteca.mjs`.
- **Lojas da avenida** (`fases/avenida-lojas.js`, `fases/lojas-kit.js`): salas do `interiores.js` em x ≥ 340, com luzes pelo mesmo `criaLuzes` (nenhuma luz de verdade nova). Dentro de uma loja o resto da avenida não atualiza. Tudo opcional. O módulo usa um `E` derivado: para mudar estado do motor (`corpoCena`) use o `E0`.
- **Mercado Alvorada** (`fases/mercado.js`): fases 0 (olhar), 1 (silêncio), 2 (perseguição por ondas numa grade de 40 cm), 3 (cena da porta), 4 (fechado). `S.flags.mercado = 'fim'` fecha para sempre. A música do olhar (`audio/sfx/mercado-olhar.mp3`, `ferramentas/musica-mercado.py`) liga em 8 ms e corta em 12 ms. O homem não tem fala, legenda nem rótulo: o texto da ação é só `[E]`. Teste: `mercado.mjs`.
- **O homem do caixa** (`fases/homem-caixa.js`, `ferramentas/homem-caixa.py`): rosto inventado, esculpido por contas e gravado em `img/caixa/`. Não passa pelo `ps1.js` de propósito.
- **Planos que se encostam**: ao montar a fase, o motor troca o material de planos deitados por uma cópia. Guarde a malha, não o material, se for mexer na opacidade depois.
- **Portais** (`fases/portal.js`): tabela `ENTRADAS`, uma vez por campanha (`S.flags.entradas`), nunca no passeio. Ficam sem portal: finais, juízo, ruínas, conexão, fita, arquivo, escola, pizzaria, masmorra e a praça do Clubex. Os testes pulam o portal (`window.__semEntrada`), menos o `portal.mjs`.
- **Cena da TV**: `sugado()` em `casa.js`, com o uniforme `suga` (centro, força, raio) no shader final e `E.corpoCena` mandando no boneco.
- **Música**: `portoes: null` em `MUSICA_FASE` (o hino é da própria fase). `juizo-final-2.mp3` é a segunda forma do Homem-Distinto (`ferramentas/musica-juizo-2.py`); a primeira não mudou.
- **Bicho**: `META_P = 2` pistas; `teoriza()` monta a teoria sozinha.
- **Inglês**: `i18n-en-v1190.js` (os livros têm o inglês em `livros-dados.js`).

## v1.18.0 · Notas rápidas (desempenho, saves em arquivo e sessão por capítulos)

- **Desempenho** (`otimiza.js`): roda em `scene.onBeforeRender`, zera `layers.mask` do que não aparece e devolve tudo depois do quadro. As regras do jogo nunca veem diferença, e vale para qualquer câmera. Malhas grandes são cortadas em pedaços; parede só esconde o que cabe inteiro atrás de UMA caixa opaca (conta exata, sem adivinhar). `malha.userData.semCorte = true` deixa uma peça de fora. `?semcorte` no endereço desliga tudo. Se der erro, ele se desliga sozinho.
- **Nada de `E.scene.add` em fase.** O que é da fase vai em `L.group`, que `liberaFase` remove e apaga da memória. As peças neon do Juízo ficavam na cena por causa disso. O teste `v180.mjs residuo` compara a cena com a de um jogo limpo em 14 fases.
- **Saves em arquivo** (`saveio.js`): `{ jogo, formato, versao, exportado, save }`. `leSave` também aceita o save puro. Recusa JSON quebrado, outro jogo, fase que não existe, número fora do limite, HTML escondido em texto e `__proto__`. Só o slot escolhido é gravado; `META` (moedas, roupas, inventário, conquistas) não entra no arquivo. `importado: 1` no save evita que ele libere capítulos no menu.
- **Sessão por capítulos**: `E.sessaoCap()`. `E.goTo` segue para a fase seguinte em vez de `fimRepeticao`. Não grava save nem final nem conquista. As chaves de `META` que valem uma vez só (`SO_UMA_VEZ`) usam uma cópia, e o valor de antes volta quando a sessão fecha. Moedas ficam.
- **Conquistas**: `META.conq[id]` = data; `META.premio[id]` = moedas já pagas; `META.marcos`. Conquista nova: ponha o id em `CONQ` (extras.js) e o metal em `premios.js` (sem metal = bronze).
- **Vulto na TV**: `META.juizo.tv = 1` a cada vitória; `casa.js` gasta em um quadro só, aos 13,4 s da fita, e só em campanha normal.
- **Espetos**: `E.embalo()` = 1,15 por 10 s e multiplica a velocidade em `move()`. Comer de novo recomeça os 10 s, não soma. `L.semEspeto` esconde da mão.
- **Barra de objetivo**: `cfg.obj = { x, y, e }` junto dos botões, em `ui.js`. Solta em cima de um botão, ela vai para o lugar livre mais perto. Nas batalhas 3D fica estreita para não cobrir a vida do chefe.
- **Túnel**: `TUN` (vilarejo.js) fica no beco a oeste da prisão, com 2,5 m livres.
- **Testes**: `otimiza.mjs` (compara os pixels com e sem o corte), `v180.mjs` (os dez assuntos desta versão), `jerualdo.mjs tunel`.
- **Inglês**: `i18n-en-v1180.js`.
- **Vozes** (pacote `vozes-v1.17`): 246 MP3. Falas montadas na hora têm uma gravação por caso: combinações de culpas, 1 a 20 quedas, 2 a 10 julgamentos, grupos de 2 a 8. Fora disso fica só a legenda. `testes/falas.mjs` chama `discurso()` e `lembra()` de verdade para achar os textos. `testes/vozes.mjs` toca as cenas e confere pedido, áudio e corte.
- **Última fase do Juízo**: a vida para em 22% ao começar a cena. Antes, um golpe maior que isso zerava a vida no meio dela e a luta não acabava.

## v1.17.0 · Notas rápidas (o Julgamento, a ficha da build e o túnel)

- **A pior rota** (`escolhas.js`, puro): `culpas(S)` lista o que aconteceu de ruim na campanha; `piorRota(S, META)` decide. Exige final B + o pior desfecho da rota da sala que foi jogada (navio, upperflags e bicho se excluem) + Serjão largado ou boné do Rosengo não devolvido + uma promessa começada e abandonada (Dona Cida ou Vila do Precipício). O que nunca foi começado não conta. `S.flags.missoes[id] = 'ini' | 'fim'` é gravado por `passa()` em `vilarejo.js`.
- **Veterano**: Dona Cida e a Vila valem uma vez para todos os saves. Quem já fez tudo não tem promessa para quebrar: aí o requisito vira Serjão E boné, sem ter ajudado ninguém nesta campanha.
- **Caminho**: `fita.js` (`piorFim`: apaga a fita e os arquivos) → `conexao.js` (`maoDoCeu` interrompe com 4% de dano, ou aos 32 s) → `juizo.js` st 1 → menu JUÍZO FINAL (st 2) → `juizo-chefe.js` → st 3 → `reescreve` apaga o save. `S.flags.juizo = { st, culpas, viu, trono }`.
- **Menu alterado**: `E.juizoNoMenu`, `E.menuJuizo`, `E.juizoPlay`, `E.juizoSair` em `main.js`; desenho em `soma.js` (classe `juizo`, `quadroJuizo`). Com ele aberto o volume geral fica em zero. Vale só para o slot ativo; SAIR tenta fechar a aba e, se o navegador não deixar, volta ao menu normal.
- **Ele lembra**: `META.juizo = { vezes, culpas, quedas, lembrou, data }` fica fora do save. O invólucro de `E.conversa` em `escolhas.js` põe as falas de `lembra()` antes da primeira linha do HOMEM-DISTINTO, em qualquer fase; depois, uma frase por campanha (`S.flags.distintoLembrou`).
- **Batalha**: na 1ª forma as mãos protegem o rosto (derrubar as duas = exposto, dano x2,5). Na 2ª, ele descansa depois de cada golpe (dano x2). `R.ck` = 2 depois da transformação: cair recomeça ali. Todo golpe tem aviso no chão; a cartola usa `curva()` tanto no desenho quanto no voo.
- **Capítulo `juizo`**: `so: true` = só aparece para quem já chegou nele. Nem o código 1367 libera.
- **Masmorra**: `RESPIRO` (pausa depois da onda) e `TRAVA` (cartas que ainda não aceitam clique) em `masmorra.js`. A ficha lê os números de verdade (`resumo(R)`), nada é copiado.
- **Jerualdo**: `S.flags.jerualdo = 'livre'`. Em `ruinas.js` ele só existe com essa marca: +3% de vida no chefe e, no máximo, arranhões.
- **Músicas**: `ferramentas/musica-juizo.py` gera `juizo-final.mp3` e `juizo-final-2.mp3`. São mais altas que as outras: toque com volume perto de .25.
- **Testes**: `juizo.mjs`, `jerualdo.mjs`, `masmorra-build.mjs` (apoio em `juizo-apoio.mjs`). Na masmorra, os testes esperam 26 quadros antes de clicar numa carta.
- **Inglês**: `i18n-en-v1170.js`.

## v1.16.0 · Notas rápidas (masmorra em dupla e menus do Clubex)

- **Por que cada um caía numa masmorra diferente.** A rede já sincronizava o grupo, mas a primeira tela era a das armas, e tocar numa arma começava uma partida solo. Dois solos tinham `z2` vazio e por isso se enxergavam. Agora, com gente na sala, `telaModo()` vem antes, e quem joga sozinho usa `z2 = 'so.<id>'` (ninguém o vê).
- **Pacto** (`fases/clubex-menus.js`, mensagens `du.*`): quem convida guarda o estado e publica (`du.st`, com número `n`); o outro pede (`du.ac`). `du.vai` leva os dois, e `E.pacto` vira a chave da antessala. `acabados` impede que mensagem repetida reabra um convite encerrado.
- **Antessala** (`masmorra-rede.js`): `G.chave` = `coop`, `versus` ou o id do pacto. Começa quando todos da chave estão prontos (três segundos, e só o líder dá a partida com `mas.c`).
- **Envelope.** Toda mensagem da partida leva `g` (partida) e `u` (contador): repetida ou velha é descartada. `mas.hb`, uma vez por segundo, diz sala, fase, barris quebrados e votação do líder; quem ficou para trás manda `mas.pe` e recebe a sala.
- **Porta opcional**: `G.propoe()` e `G.responde(1 | 0 | -1)`; o estado é `G.voto`, só do líder. Recusa, desistência ou 45 s: `mas.vx`, e `G.trancaPorta` exige sair de cima da porta antes de pedir de novo.
- **Competitivo** (`G.versus()`): `e.por` guarda quem deu o último golpe direto, e só ele pontua (`morreu`). Cada morte vai com hora (`mas.mo`), o líder espera 0,6 s e julga (`julga`): até `EMPATE` segundos de diferença é empate. O veredito `mas.fi` chama `acabaDuelo`.
- **Quedas**: `SUMIU` (8 s) para voltar, `AUSENTE` (8 s sem notícia, jogo em segundo plano) deixa de contar e passa a liderança (`mas.li`), `DESISTE` (20 s) encerra o competitivo.
- **Listas que crescem durante a passada.** `R.zonas = R.zonas.filter(...)` perdia o que `zona()` criava dentro do filtro, e o desenho ficava no chão para sempre. Use `passaLista('zonas' | 'tiros', fica, tira)`. Aviso de golpe cancelado sai com `cancela(e)` (já chamado por `passa(e, 'tonto')`), que avisa o grupo com `mas.zx`. Zona com `dono` guarda `did`.
- **Jogador não machuca jogador**: barril e cogumelo quebrados por outra pessoa são só enfeite na sua tela.
- **Painéis do Clubex**: tudo passa por `menus.abrePainel(node, aoFechar)` e `menus.fechaPainel()`: um por vez, solta as teclas e devolve o controle. O conteúdo é atualizado, nunca refeito em intervalo (o clique se perdia). Texto que é regravado precisa de `trad()` e `data-no-tr`.
- **Carambufa Bibilulu**: `bibilulu` em `INIMIGOS`, posto por `montaSegmento` na 2ª e na 4ª rodada de `cogu`.
- **Inglês**: `i18n-en-v1160.js`.
- **Testes** (dois Chromes separados, servidor de salas local, atraso e mensagens repetidas): `duas-telas.mjs [coop|versus|queda|marcas|bibilulu]` e `menus.mjs`. Variáveis: `LAG`, `REPETE`, `TOQUE=1`, `DESENHA=1`, `EN=1`. O apoio é `apoio-dupla.mjs`.

## v1.15.0 · Notas rápidas (inglês revisado)

- **Nomes em inglês**: o padrão está no topo de `i18n-en-v1150.js`. `testes/ingles.mjs` acusa nome antigo e chave com número escrito (a chave usa `#`).
- **Testes**: `testes/idioma.mjs` abre menus, diário, mochila, conquistas, roupas e mural nas duas línguas, procura texto cortado e usa o botão de idioma (`TOQUE=1` no celular). `EN=1 node fases.mjs` lista o que apareceu sem tradução.
- **Placas**: `testes/placas.mjs` acusa texto de placa que passa da borda em inglês. O `i18n.js` já diminui a letra da frase traduzida até caber.
- **Texto em CSS** (`content:'NOVO'`) o tradutor não vê: use `html[lang=en]`.
- **Lenda dos Acerolitos**: cada parte de `LENDA` tem `en`. Não tem mais narração: `NARRAÇÃO` está em `SILENCIO` no `elenco.mjs`. `E.soMusicaDaCena(true)` cala a música da fase e a rádio; `false` devolve.

## v1.14.1 · Notas rápidas (inglês)

- Frase com nome no meio ("Fulano entrou na sala") vai em `window.I18N_EN_MODELOS` (`i18n-en-v1141.js`): `*` é o pedaço que muda, `$1` entra como está e `@1` entra traduzido. Legenda "NOME: fala" usa a tradução da fala, sem repetir a chave com o nome.
- `testes/junta.mjs` não é teste: cola fotos de `testes/saida` numa só.

## v1.14.0 · Notas rápidas (a masmorra em módulos)

- **Quem é quem.** `masmorra.js` cuida do ciclo, da câmera e das telas; `-dados` dos números; `-biomas` das salas, perigos, barris e portas opcionais; `-golpes` dos ataques novos (`PADRAO`, `GOLPES`, `MENTE`, `VESTE`); `-elenco2` dos desenhos; `-arsenal` das armas e elementos; `-rede` do grupo; `-bota` da missão.
- **Grupo.** Quem manda é o líder do grupo (o primeiro que entrou na antessala), não o anfitrião da sala. Ele simula inimigos, ondas e portas; cada um confere na própria tela se foi atingido. Sorteio fixo da sala sai da semente comum (`rng`): nada de `Math.random` no que todos precisam ver igual. Mensagens `mas.*`.
- **Golpe novo** precisa de aviso no chão e roda só em quem manda; `zona`, `tiro`, `golpe` e `nasce` já avisam os outros.
- **Bota do Macaco.** `Q.bota`: 1 pediu, 2 está com você, 3 entregue. Lida e gravada por `E.missaoBota`, direto no slot, porque no Clubex `E.save()` não grava. Save que já tinha passado da máquina não pede a bota.
- **Velocidade.** `E.ritmo()` é o passo do jogador e `E.ritmoDele()` o dos perseguidores: mexa nos dois juntos. Clubex, conexão e masmorra ficam no passo antigo.
- **Fases calmas.** `L.poucoAssombro = true` (navio, bicho, upperflags) diminui aparições e assobios em todos os modos.
- **Modo clássico.** `OPT.classico` corta a imagem em 4:3; `OPT.pxAntigo` escolhe o desenho antigo (`window.pxModelo`), que entra na próxima fase.
- **Volta no tempo.** `VOLTA_NO_TEMPO()` em `centro.js` decide se as pistas aparecem (`E.podeVoltarNoTempo()`).
- **Testes novos**: `gerais.mjs`, `masmorra3.mjs [toque]` (ambientes, chefes, missão), `masmorra-grupo.mjs` (cooperativo) e `zbriga.mjs` (faces coladas nas Salas Amarelas).

## v1.13.0 · Notas rápidas (a avenida dentro do centro)

- **Um mapa, dois lugares.** `L.id` é sempre `'centro'`. `L.naAvenida` é verdadeiro enquanto o jogador faz a parte da avenida; `E.faseId()` devolve `'avenida'` ou `'centro'` e é o que save, capítulo, nome da fase, trilha, dicas do Pesadelo e eco usam. `E.goTo('avenida')`, `?fase=avenida` e saves com `fase: 'avenida'` caem em `load()`, que carrega o centro com `naAvenida`.
- **`fases/avenida.js`** exporta `montaAvenida(E, L, { naAvenida, hemi })`, chamada no fim do `centro.js` (só com `Q.st < 2`, sem cidade em chamas nem finais; nos outros casos é `ruaFechada()`). Ela continua escrita em coordenadas da rua, rumo a -z.
- **`fases/referencial.js`** faz a ponte: local `(x, z)` vira mundo `(z + 131, -x)`. Desenho vai num grupo girado; colisão, gatilho, moeda, dica, `looking` e `pan` são convertidos. Figurinhas ganham `userData.ref` e quem vira todas é `E.viraPlacas()`: não gire `L.billboards` na mão.
- **Luzes.** Na avenida, `E.add(PointLight)` não vai para a cena: vira ficha do `criaLuzes`, que move 10 luzes de verdade para os postes mais próximos. O número de luzes visíveis não pode mudar no caminho, senão o three.js recompila tudo no meio da rua (`testes/avenida.mjs` confere).
- **Chegada.** Pisar na praça chama `E.chegouNoCentro()` (fase feita, capítulo, diário, save, trilha) e `entraCentro()` (cena aérea e avisos).
- **Entardecer.** `anoitece(z)` mistura céu, névoa, luz e relógio conforme o quanto o jogador andou. Só avança.
- **Moedas e segredos** continuam com os ids `avenida:0..5` (`E.moedas(lista, 'avenida')`, `E.ovo(..., 'avenida')`). Lugar salvo antes da v1.13 é convertido por `posAntiga`.

## v1.12.0 · Notas rápidas

- **`relva.js`**: `relva(E, L, { n, pos(i, R), cores, alt, larg, folhas, forca, brilho, seed })` planta capim em lotes de 22 m (InstancedMesh por lote) e balança no vertex shader. `pos` devolve `[x, y, z, escala?]` ou `null`. No celular planta 45%, na qualidade leve metade.
- **`fases/urbano.js`**: `urbano(E, L, { noite, triste })` dá `estrelas(grupo)`, `horizonte(grupo, cores)`, `predio({ x, z, ry, w, h, d, nome, cor, faixa, tipo })`, `fios(pts)`, `carro(...)` e `lote()` (malha única com cor por vértice). Não cria colisão.
- **`fases/texturas.js`**: `sebe`, `casca`, `terra`, `asfalto`, `tabuas`. Sorteio próprio: não gasta o `E.rnd`. Nas fases em que a textura antiga gastava sorteios, o `E.speckle` antigo continua sendo chamado antes, para o mapa sorteado não mudar.
- **Salas amarelas**: quatro ambientes (`?bk=0..3`). O 3, "As salas de sempre", é o labirinto da v1.0 a v1.10, com a mesma semente e a mesma ordem de sorteio (sem as setas de giz). A dica (`L.hint`) voltou a devolver `path`: o cenário não aponta caminho, só o passarinho, e só quando chamado.
- **Segredo da masmorra** (`fases/masmorra-capinha.js`): as regras estão no próprio arquivo. Não anunciar em lugar nenhum do jogo nem nas notas.
- **Modos que pagam moedas**: `E.ganhaMoedas(n)` soma em `META.ganhas` (entra em `E.saldo`, não em `E.totalMoedas`, que é a coleção do mapa). Masmorra: metade das ondas, até 12. Mar sem fim (`NB.comecaSemFim`, luneta do navio, recorde em `META.mar`): até 12. Torneio (`C.torneio` em `portoes.js`, medalha em `META.torneio`): 5, 8 ou 12.
- **Testes novos**: `capinha.mjs`, `mar.mjs`, `torneio.mjs`, e `backrooms.mjs [0..3]`. `piado.mjs rota` precisa rodar **sem** `SEM_DESENHO` (sem desenho, as matrizes não atualizam e a mira erra os alvos).
