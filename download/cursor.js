// CURSOR INTEGRADO (v2.17) — PC
// Antes cada painel soltava o mouse do seu jeito; alguns faziam o jogo PAUSAR (o navegador avisa "mouse solto" e o jogo
// achava que você apertou Esc), e pra clicar em opções era preciso apertar Esc. Agora um lugar só decide:
//  · abriu qualquer tela que precisa de clique (menus, painéis do Clubex, votação, resultados, mural, sinuca, mochila...)
//    → o cursor aparece sozinho, sem pausar;
//  · fechou a última tela → a câmera volta a seguir o mouse sozinha (o clique que fechou a tela já serve de "permissão").
// O cursor é desenhado no estilo do jogo (seta pixelada creme com borda roxa).
const TELAS = ['#saveIO',
  '#fimFerro', '#menu', '#pause', '#start', '#opts', '#how', '#cred', '#fasesP', '#extrasP', '#end', '#lost',
  '.cxP', '#cxChat.aberto', '#cxVoto', '#cxDupla', '#cxRes', '#cxMural', '#sinuca', '#criaP', '#arcade', '#conqP', '#radioP:not(.bg)',
  '#invP', '#skinP', '#rolagem', '.cxConv', '#ctrlEd', '#apP',
  '.cenaPula',   // v2.21: numa cutscene o cursor aparece (sem pausar) pra dar pra clicar em PULAR (v1.0: só quando o botão está visível, depois do 1º toque)
  '#telP', '#linhaP',   // o telefone da sala (telefone.js)
  '#masP', '#masB',       // v1.9.0: as telas da masmorra
  '#livro',      // v1.19.0: o livro aberto da biblioteca
  '#colorir',    // v1.0: a página de colorir da avenida (e o controle, que usa cursor virtual nela)
];
const visivel = el => !!el && el.isConnected && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden';

export function instalarCursor(E, { state, cv, lock, toque }) {
  // seta pixelada (16×16 desenhada em SVG) com a "mão" pra botões
  const seta = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" shape-rendering="crispEdges"><path d="M2 1h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-5v1h1v1h1v2h1v2h-3v-1h-1v-2h-1v-1h-1v1h-1v1h-2z" fill="#2a1f52"/><path d="M3 3h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-4v1h1v1h1v2h1v1h-1v-1h-1v-2h-1v-1h-2v1h-1v1h-1z" fill="#f4efdc"/></svg>')}") 2 1, default`;
  const mao = `url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" shape-rendering="crispEdges"><path d="M2 1h2v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-5v1h1v1h1v2h1v2h-3v-1h-1v-2h-1v-1h-1v1h-1v1h-2z" fill="#2a1f52"/><path d="M3 3h1v1h1v1h1v1h1v1h1v1h1v1h1v1h1v1h-4v1h1v1h1v2h1v1h-1v-1h-1v-2h-1v-1h-2v1h-1v1h-1z" fill="#ffd94a"/></svg>')}") 2 1, pointer`;
  if (!toque) {
    const css = document.createElement('style');
    css.textContent = `body.cursorJogo,body.cursorJogo *{cursor:${seta}!important}
      body.cursorJogo button:not(:disabled),body.cursorJogo a,body.cursorJogo [data-k],body.cursorJogo [data-c],body.cursorJogo summary,body.cursorJogo label,body.cursorJogo input[type=range]{cursor:${mao}!important}
      body.cursorJogo input[type=text],body.cursorJogo input:not([type]){cursor:text!important}`;
    document.head.appendChild(css);
    document.body.classList.add('cursorJogo');
  }

  let porMim = false, ultimoGesto = 0;
  // um clique ou tecla é o "gesto" que o navegador exige para prender o mouse de novo
  for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, e => { if (e.isTrusted) ultimoGesto = performance.now(); }, true);   // v1.0: tecla sintética do controle não é gesto do usuário
  addEventListener('click', () => { ultimoGesto = performance.now(); setTimeout(confere, 0); }, true);

  // convite (balãozinho "IR JUNTO") não rouba o mouse no meio de uma partida com tiro
  const algumaTela = () => TELAS.some(s => (s !== '.cxConv' || !document.body.classList.contains('cxAtk')) && [...document.querySelectorAll(s)].some(visivel));
  E.telaAberta = algumaTela;
  E.telasVisiveis = () => TELAS.flatMap(s => [...document.querySelectorAll(s)]).filter(visivel);   // v1.0: o controle (gamepad.js) navega por foco nelas
  const jogando = () => state.started && !state.paused && !state.ended && !state.foto && !state.trans;

  function confere() {
    if (toque) return;
    const tela = algumaTela(), preso = document.pointerLockElement === cv;
    if (tela && preso) { E.livre = true; porMim = true; try { document.exitPointerLock(); } catch (e) {} return; }
    if (tela) { E.livre = true; porMim = true; return; }
    // nenhuma tela aberta: se fui eu que soltei, prendo de novo (só dá logo depois de um clique/tecla)
    if (!preso && porMim && E.entrada !== 'pad' && jogando() && !state.noteOpen && !state.painting && !state.dlg && !(E.net && E.net.teclando && E.net.teclando())) {
      if (performance.now() - ultimoGesto < 4000) { porMim = false; lock(); }
    }
    if (preso) porMim = false;
  }
  setInterval(confere, 150);
  // PC e celular: com um painel aberto (conquistas, rádio, mural, mochila...), o botão TELA CHEIA não fica por cima dele
  const PAINEIS = TELAS.filter(s => !['#start', '#menu', '#pause'].includes(s));
  const cssP = document.createElement('style'); cssP.textContent = 'body.painelAberto #fsBtn,body.painelAberto #appBox{display:none!important}'; document.head.appendChild(cssP);
  setInterval(() => document.body.classList.toggle('painelAberto', PAINEIS.some(s => [...document.querySelectorAll(s)].some(visivel))), 200);
  E.cursorConfere = confere;
  // o navegador soltou o mouse: se é por causa de uma tela aberta, NÃO é pausa
  E.cursorPorTela = () => algumaTela();
}
