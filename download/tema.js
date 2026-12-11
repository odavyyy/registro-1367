// v2.21 — "estilo jogo": todos os painéis (criar personagem, inventário, fases, rádio, opções, conquistas,
// como jogar, créditos) com a mesma cara da tela inicial (soma.js) e do menu/pausa (menu.js):
// fundo #05030c com névoa roxa, chiado de linhas, título VT323 com glitch vermelho/ciano,
// botões em maiúsculas com a barra turquesa que entra pela esquerda.
// O caderno do diário (.dBox) continua de papel: ele é um objeto do mundo, não um menu.
export function instalarTema() {
  const css = document.createElement('style');
  css.id = 'temaJogo';
  css.textContent = `
  body .overlay.panel{background:radial-gradient(ellipse at 85% 0%,#1c1036 0%,#05030c 62%);font-family:'VT323',monospace;color:#e8dfc8}
  body #radioP.panel{background:radial-gradient(ellipse at 85% 0%,#1c1036 0%,rgba(5,3,12,.98) 62%)}
  body .overlay.panel::after{content:'';position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px);z-index:5}
  body .overlay.panel h2,body #criaP h2{font-weight:400;color:#e8dfc8;letter-spacing:.08em;text-shadow:2px 0 #ff2a4a,-2px 0 #28e0e0;animation:temaGl 3.2s infinite steps(1)}
  @keyframes temaGl{0%,92%,100%{transform:none}93%{transform:translate(-5px,1px) skewX(-8deg)}95%{transform:translate(4px,-1px)}97%{transform:translate(-2px,0)}}
  body .overlay.panel h3{color:#3cc8be;letter-spacing:.1em;text-transform:uppercase}
  body .overlay.panel .dim{color:#8a7fb0;opacity:1}
  body .overlay.panel a{color:#3cc8be}
  body .overlay:not(.panel):not(#start) h1{color:#e8dfc8;text-shadow:2px 0 #ff2a4a,-2px 0 #28e0e0}

  /* botões: a lista da tela inicial */
  body .panel .back,body .panel .tog,body #faseList button,body #radioList button,body #criaP button:not(.bola),body #invP .abas button,body #extrasP .mbtns button,body #extrasP .mbtns .mlink{
    position:relative;z-index:0;font-family:'VT323',monospace;text-transform:uppercase;letter-spacing:.12em;color:#a79fbd;background:rgba(12,8,25,.55);border:1px solid #2c2450;border-radius:0;box-shadow:none;
    transition:color .12s,padding .12s,border-color .12s;-webkit-tap-highlight-color:transparent;overflow:hidden}
  body .panel .back::before,body .panel .tog::before,body #faseList button::before,body #radioList button::before,body #criaP button:not(.bola)::before,body #invP .abas button::before,body #extrasP .mbtns button::before,body #extrasP .mbtns .mlink::before{
    content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(60,200,190,.55),rgba(60,200,190,.1));transform:scaleX(0);transform-origin:left;transition:transform .16s;z-index:-1}
  body .panel .back:hover,body .panel .tog:hover,body #faseList button:hover:not(:disabled),body #radioList button:hover,body #radioList button.on,body #criaP button:not(.bola):hover,body #criaP button.sel:not(.bola),body #invP .abas button:hover,body #invP .abas button.on,body #extrasP .mbtns button:hover,body #extrasP .mbtns .mlink:hover,
  body .panel .back:focus-visible,body #faseList button:focus-visible,body #criaP button:not(.bola):focus-visible{color:#fff;background:rgba(12,8,25,.55);border-color:#3cc8be;outline:none;box-shadow:none}
  body .panel .back:hover::before,body .panel .tog:hover::before,body #faseList button:hover:not(:disabled)::before,body #radioList button:hover::before,body #radioList button.on::before,body #criaP button:not(.bola):hover::before,body #criaP button.sel:not(.bola)::before,body #invP .abas button:hover::before,body #invP .abas button.on::before,body #extrasP .mbtns button:hover::before,body #extrasP .mbtns .mlink:hover::before,
  body .panel .back:focus-visible::before,body #faseList button:focus-visible::before,body #criaP button:not(.bola):focus-visible::before{transform:scaleX(1)}
  body .panel .back{color:#8a7fb0;padding:.25em 1.4em}
  body #faseList button small,body #criaP button small{text-transform:none;letter-spacing:.04em;color:#8a7fb0}
  body #faseList button:hover small,body #criaP button.sel small{color:#cfc6e6}
  body #faseList button:disabled{opacity:.3}
  body #codigoBox .tog{border:1px dashed #3cc8be;color:#3cc8be}
  body #codigoIn{border:1px solid #3cc8be;background:#07040f;color:#e8dfc8}
  body #optList label span,body #optList .tog b{color:#3cc8be}
  body #optList input[type=range]{accent-color:#3cc8be}

  /* cartões (conquistas, mochila) */
  body .grid3:not(.dBox) .c{position:relative;background:rgba(12,8,25,.6);border:1px solid #2c2450;color:#cfc6e6;font-family:'VT323',monospace}
  body .grid3:not(.dBox) .c small{color:#8a7fb0;opacity:1}
  body .grid3:not(.dBox) .c.ok{border-color:#2c2450;box-shadow:inset 3px 0 0 #3cc8be}
  body .grid3:not(.dBox) .c.sel{border-color:#3cc8be;background:linear-gradient(90deg,rgba(60,200,190,.3),rgba(60,200,190,.05))}
  body .grid3:not(.dBox) .c.foco{outline:2px solid #3cc8be;outline-offset:2px;background:rgba(60,200,190,.12)}
  body .grid3:not(.dBox) .c:not(.lock):hover{border-color:#3cc8be;color:#fff}
  body .grid3:not(.dBox) canvas{background:#0b0718}
  body .grid3{scrollbar-width:thin;scrollbar-color:#3cc8be44 transparent}

  /* abas do inventário */
  body #invP{background:radial-gradient(ellipse at 85% 0%,rgba(28,16,54,.97) 0%,rgba(5,3,12,.97) 62%)!important}
  body #invP .abas button{font-size:1.25em;padding:.15em .9em}
  body #invP .abas button.off{display:none}

  body:has(.overlay.panel:not(.hidden)) .cenaPula{display:none!important}
  /* criar personagem */
  body #criaP{background:radial-gradient(ellipse at 85% 0%,#1c1036 0%,#05030c 62%);color:#e8dfc8}
  body #criaP .palco{background:linear-gradient(180deg,transparent,rgba(60,200,190,.06));border:1px solid #241c40}
  body #criaP .palco canvas{background:radial-gradient(ellipse 60% 8% at 50% 96%,rgba(60,200,190,.35),transparent 70%)}
  body #criaP .palco small{color:#8a7fb0;opacity:1}
  body #criaP .rotulo{color:#3cc8be;letter-spacing:.14em;border-bottom:1px solid #241c40;padding-bottom:2px}
  body #criaP .conta{color:#8a7fb0}
  body #criaP .item.livre small{color:#3cc8be}
  body #criaP .item.trava{opacity:.5;border-style:dashed}
  body #criaP .bola{border:3px solid #241c40;border-radius:0;box-shadow:none}
  body #criaP .bola.sel{border-color:#3cc8be;box-shadow:0 0 0 2px #05030c,0 0 0 4px #3cc8be;transform:scale(1.08)}
  body #criaP button.ok{color:#ffd94a;border-color:#6b5a1e;font-size:clamp(18px,3.4vmin,26px);padding:.2em 2.2em}
  body #criaP button.ok::before{background:linear-gradient(90deg,rgba(255,217,74,.45),rgba(255,217,74,.06))}
  body #criaP button.ok:hover{color:#fff;border-color:#ffd94a}
  body #criaP .lista{scrollbar-width:thin;scrollbar-color:#3cc8be44 transparent}
  `;
  const poe = () => document.head.appendChild(css);   // sempre por último, pra vencer os estilos que os módulos injetam depois
  poe();
  setTimeout(poe, 0);
}
