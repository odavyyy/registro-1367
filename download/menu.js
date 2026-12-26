// Menu: a tela inicial (soma.js) é a "casa"; daqui saem as abas (capítulos, opções, clubex...), no MESMO visual dela.
// v2.17: sem telas antigas no meio, "◀ VOLTAR" leva pra tela inicial, setas/Enter navegam, e no celular as abas viram uma faixa no topo.
// Nada de entrar e sair de telas: opções, capítulos, controles e créditos abrem ali mesmo.
import { colabHTML } from './apoio.js';
import { DIFS, fmt } from './desafio.js';
const $ = id => document.getElementById(id);
const PREF = 'registro1367-telacheia';

export function instalarMenu(E, api) {
  const { state, OPT } = api;
  const css = document.createElement('style');
  css.textContent = `
  /* ===== v2.17: o menu inteiro com a cara da tela inicial (lista em maiúsculas com barra turquesa, título com glitch, chiado) ===== */
  #menu.overlay,#pause.overlay{position:fixed;display:block;padding:0;overflow:hidden;background:#05030c;z-index:30;cursor:default;text-align:left}
  /* o HUD do Clubex (placar, mira, botões 💬😀👥, pulo) tem camada própria: some enquanto o menu/pausa está aberto */
  body.menuAberto .cxUI,body.menuAberto #cxHud,body.menuAberto #cxPvp,body.menuAberto #cxAp,body.menuAberto #cxVotoBtn,body.menuAberto #cxJump,body.menuAberto #cxAct,body.menuAberto #cxVolta{visibility:hidden!important}
  #pause.overlay{background:rgba(5,3,12,.94)}
  #menu.overlay.hidden,#pause.overlay.hidden{display:none}
  #menu>:not(.hub),#pause>:not(.hub){display:none!important}
  .hub{position:absolute;inset:0;display:grid;grid-template-columns:minmax(230px,30%) 1fr;font-family:'VT323',monospace;color:#e8dfc8;font-size:clamp(17px,2.7vmin,22px)}
  .hub:after{content:'';position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.16) 0 1px,transparent 1px 3px);z-index:5}
  .hub *{box-sizing:border-box;touch-action:pan-y}
  .hub .lado{display:flex;flex-direction:column;gap:2px;padding:calc(16px + env(safe-area-inset-top)) 10px calc(14px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));background:linear-gradient(90deg,#07040f 70%,#0c0819);border-right:1px solid #241c40;overflow-y:auto;overscroll-behavior:contain;min-height:0}
  .hub .lado>*{flex-shrink:0}
  .hub .titulo{font-size:clamp(26px,5.2vmin,46px);letter-spacing:.08em;color:#e8dfc8;line-height:.95;margin:0 0 12px .3em;text-shadow:2px 0 #ff2a4a,-2px 0 #28e0e0;animation:hubGl 3.2s infinite steps(1)}
  .hub .titulo small{display:block;font-size:.36em;letter-spacing:.3em;color:#8a7fb0;text-shadow:none;margin-top:.45em}
  @keyframes hubGl{0%,92%,100%{transform:none}93%{transform:translate(-5px,1px) skewX(-8deg)}95%{transform:translate(4px,-1px)}97%{transform:translate(-2px,0)}}
  .hub .lado button{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:100%;position:relative;z-index:0;font-family:'VT323',monospace;font-size:clamp(18px,3.2vmin,28px);letter-spacing:.12em;text-transform:uppercase;color:#a79fbd;padding:.32em .7em;min-height:42px;transition:color .12s,padding .12s;-webkit-tap-highlight-color:transparent}
  .hub .lado button::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(60,200,190,.55),rgba(60,200,190,.1));transform:scaleX(0);transform-origin:left;transition:transform .16s;z-index:-1}
  .hub .lado button:hover,.hub .lado button.sel,.hub .lado button:focus-visible,.hub .lado .foco{color:#fff;padding-left:1.1em;outline:none}
  .hub .lado button:hover::before,.hub .lado button.sel::before,.hub .lado button:focus-visible::before,.hub .lado .foco::before{transform:scaleX(1)}
  .hub .lado button small{display:block;font-size:.55em;letter-spacing:.04em;text-transform:none;opacity:.75}
  .hub .lado #pCont{color:#ffd94a;margin-bottom:6px}.hub .lado #pCont::before{background:linear-gradient(90deg,rgba(255,217,74,.45),rgba(255,217,74,.06))}
  .hub .lado #mVolta{color:#8a7fb0;margin-bottom:8px;font-size:clamp(16px,2.6vmin,22px)}
  .hub .lado .fundo{margin-top:auto;padding-top:10px;display:flex;flex-direction:column;gap:2px;position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom));background:linear-gradient(transparent,#07040f 14px);padding-bottom:4px}   /* sair/voltar ao clubex sempre à vista, mesmo com a lista rolando */
  .hub .lado{scrollbar-width:thin;scrollbar-color:#3cc8be44 transparent}
  .hub .lado #pMenu{color:#ff9a8a}.hub .lado #pMenu::before{background:linear-gradient(90deg,rgba(255,90,80,.4),rgba(255,90,80,.06))}
  .hub .lado #pClub{color:#ffd94a}
  .hub .lado #pClub.hidden{display:none}
  .hub .abas{display:flex;flex-direction:column;gap:2px}
  .hub .conteudo{position:relative;min-height:0;min-width:0;overflow-y:auto;overscroll-behavior:contain;padding:calc(20px + env(safe-area-inset-top)) max(16px,calc(10px + env(safe-area-inset-right))) calc(44px + env(safe-area-inset-bottom)) clamp(14px,3vw,44px);background:radial-gradient(ellipse at 85% 0%,#1c1036 0%,#05030c 62%)}
  .hub .pg{max-width:760px;display:flex;flex-direction:column;gap:10px}
  .hub .pg[hidden]{display:none}
  .hub h2{font-weight:400;font-size:1.7em;letter-spacing:.1em;text-transform:uppercase;margin:0 0 2px;color:#e8dfc8;border-bottom:1px solid #2e2650;padding-bottom:4px}
  .hub h3{font-weight:400;color:#3cc8be;letter-spacing:.1em;text-transform:uppercase;margin:14px 0 0;font-size:1.02em}
  .hub p{margin:0;line-height:1.2}
  .hub .conteudo button,.hub .mlink{font:inherit;color:#e8dfc8;cursor:pointer;border-radius:4px;border:1px solid #3d3468;background:rgba(255,255,255,.03);padding:8px 14px;min-height:44px;text-align:left;text-decoration:none;line-height:1.1;margin:0;letter-spacing:.04em}
  .hub .conteudo button:hover,.hub .mlink:hover,.hub .conteudo button:focus-visible,.hub .conteudo .foco{border-color:#3cc8be;background:rgba(60,200,190,.14);outline:none;color:#fff}
  .hub .conteudo button small,.hub .mlink small{display:block;font-size:.75em;color:#a79fbd;letter-spacing:0}
  .hub .linha{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;background:rgba(255,255,255,.025);border:1px solid #241c40;border-left:3px solid #3cc8be;border-radius:4px;padding:8px 12px;min-height:56px}
  .hub .linha>.nm,.hub .linha>span:first-child{flex:1 1 160px;min-width:0}
  .hub .icOp{flex:none;width:30px;height:30px;padding:4px;background:#120d20;border:1px solid #33285a;border-radius:3px;box-sizing:content-box}
  .hub .linha span small{display:block;color:#8a7fb0;font-size:.82em}
  .hub .escolha{display:flex;gap:6px;flex-wrap:wrap}
  .hub .escolha button{min-width:64px;text-align:center;min-height:42px;padding:6px 12px}
  .hub .escolha button.sel{background:#3cc8be;border-color:#3cc8be;color:#05030c}
  .hub .passo{display:flex;align-items:center;gap:8px;flex-wrap:nowrap;max-width:100%}
  .hub .passo button{width:44px;min-width:44px;text-align:center;font-size:1.3em;padding:0}
  .hub .passo i{display:flex;gap:2px;font-style:normal;flex-shrink:1;min-width:0;overflow:hidden}
  .hub .passo i b{width:8px;height:22px;background:#241c40;flex-shrink:0}.hub .passo i b.on{background:#3cc8be}
  .hub .passo output{min-width:3.4em;text-align:center}
  .hub .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,200px),1fr));gap:8px}
  .hub .grade>*{text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center}
  .hub .grade .forte{background:#3cc8be;color:#05030c;border-color:#3cc8be}.hub .grade .forte small{color:#05030c;opacity:.75}
  .hub .ouro{background:#ffd94a!important;border-color:#ffd94a!important;color:#191200!important}
  .hub #faseList{display:grid;width:auto;max-width:none;max-height:none;overflow:visible;margin:0;padding:0;grid-template-columns:repeat(auto-fill,minmax(min(100%,210px),1fr));gap:8px}
  .hub #faseList button{font-size:1em;border-radius:4px;border:1px solid #3d3468;background:rgba(255,255,255,.03);color:#e8dfc8;padding:8px 12px;min-height:52px}
  .hub #faseList button:hover:not(:disabled){border-color:#3cc8be;background:rgba(60,200,190,.14);color:#fff}
  .hub #faseList button:disabled{opacity:.38;cursor:default}
  .hub #codigoBox{align-items:flex-start}
  .hub #codigoBox .tog{font-size:1em;color:#ffd94a;border:1px dashed rgba(255,217,74,.6);background:rgba(255,217,74,.06);border-radius:4px}
  .hub #codigoIn{font-size:1.2em;background:#0b0816;color:#e8dfc8;border:1px solid #3cc8be;border-radius:4px}
  .hub .listaCred b{font-weight:400;color:#3cc8be}.hub .listaCred p{margin:.35em 0}
  .hub a{color:#3cc8be}
  .hub kbd{font:inherit;background:#e8dfc8;color:#05030c;border-radius:3px;padding:0 7px}
  .hub .teclas{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center}.hub .teclas kbd{justify-self:start;white-space:nowrap}
  body.menuAberto #fsBtn{display:none}
  #radioP,#conqP{position:fixed!important;z-index:47!important;justify-content:flex-start;padding:calc(16px + env(safe-area-inset-top)) 12px 0;overflow-y:auto;font-family:'VT323',monospace}
  #conqP,#radioP:not(.bg):not(.hidden){background:#05030c}
  #radioP>*,#conqP>*{flex-shrink:0}
  #radioP h2,#conqP h2{color:#e8dfc8;letter-spacing:.1em;text-transform:uppercase}
  #conqP .grid3{max-height:none;overflow:visible}
  #conqP .grid3 .c{font-size:clamp(15px,2.8vmin,21px)}
  #conqP .back,#radioP .rbtns{position:sticky;bottom:0;margin:0;background:#05030c}
  #conqP .back{background:#3cc8be;color:#05030c;border:0;margin:8px 0 10px;border-radius:4px}
  /* celular em pé / tela estreita: a lista vira uma faixa de abas no topo que rola de lado; nada se sobrepõe */
  @media (max-width:640px),(max-aspect-ratio:1/1){
    .hub{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}
    .hub .lado{flex-direction:row;align-items:stretch;gap:4px;overflow-x:auto;overflow-y:hidden;border-right:0;border-bottom:1px solid #241c40;padding:calc(8px + env(safe-area-inset-top)) max(8px,env(safe-area-inset-right)) 8px max(8px,env(safe-area-inset-left));scrollbar-width:none}
    .hub .lado::-webkit-scrollbar{display:none}
    .hub .lado,.hub .lado *{touch-action:pan-x}
    .hub .titulo{display:none}
    .hub .abas{flex-direction:row;gap:4px}
    .hub .lado button{width:auto;white-space:nowrap;font-size:18px;padding:.3em .8em;min-height:44px;display:flex;align-items:center;margin:0!important}
    .hub .lado button small{display:none}
    .hub .lado button:hover,.hub .lado button.sel,.hub .lado button:focus-visible{padding-left:.8em}
    .hub .lado .fundo{margin:0;padding:0;flex-direction:row;position:static;background:none}
    .hub .conteudo{padding:14px max(12px,env(safe-area-inset-right)) calc(40px + env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}
  }
  /* celular deitado (pouca altura): coluna estreita, itens compactos, tudo rola */
  @media (max-height:500px) and (min-aspect-ratio:1/1) and (min-width:641px){
    .hub{grid-template-columns:minmax(180px,27%) 1fr;font-size:16px}
    .hub .titulo{font-size:22px;margin-bottom:6px}.hub .titulo small{display:none}
    .hub .lado{padding-top:calc(8px + env(safe-area-inset-top));gap:0}
    .hub .lado button{font-size:17px;min-height:36px;padding:.15em .6em}
    .hub .lado #mVolta{margin-bottom:2px}
    .hub .linha{min-height:46px;padding:5px 10px} .hub .icOp{width:22px;height:22px;padding:3px}
    .hub .conteudo{padding-top:calc(10px + env(safe-area-inset-top))}
    .hub h2{font-size:1.35em}
    .hub .conteudo button,.hub .mlink{min-height:40px;padding:6px 10px}
  }
  /* ===== mesma identidade nos painéis do Clubex (votação, resultado, sala, emotes, arquivo, convite) ===== */
  .cxP,#cxVoto .box,#cxRes .box{background:#07040f!important;border:1px solid #3d3468!important;border-top:3px solid #3cc8be!important;border-radius:6px!important}
  .cxP h2,#cxVoto h2{color:#e8dfc8!important;letter-spacing:.08em;text-transform:uppercase}
  .cxP h3{color:#3cc8be!important;letter-spacing:.08em;text-transform:uppercase}
  .cxP button,#cxBar button,#cxVoto button.op,#cxVoto .fx button,#cxRes button{border-radius:4px!important}
  .cxP button:hover,#cxBar button:hover,#cxVoto button.op:hover,#cxVoto button.op:focus,#cxVoto .fx button:hover,#cxRes button:hover{border-color:#3cc8be!important;background:rgba(60,200,190,.16)!important}
  #cxVoto button.op.meu{border-color:#ffd94a!important;background:rgba(255,217,74,.12)!important}
  #cxVoto .fx button,#cxRes button{background:#3cc8be!important;border-color:#3cc8be!important;color:#05030c!important}
  .cxConv{border-radius:6px!important;border-color:#3cc8be!important;background:#07040f!important}
  `;
  document.head.appendChild(css);

  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html !== undefined) d.innerHTML = html; return d; };
  const conteudo = el('div', 'conteudo');
  const pg = {}; for (const k of ['capitulos', 'desafios', 'clubex', 'opcoes', 'controles', 'mais', 'creditos']) { pg[k] = el('div', 'pg'); pg[k].hidden = true; conteudo.appendChild(pg[k]); }

  /* ---------- capítulos: a mesma lista de antes, agora aqui dentro ---------- */
  pg.capitulos.append(el('h2', '', 'Capítulos'), el('p', '', 'Jogue de novo qualquer capítulo que você já alcançou. Não mexe no seu save.'), $('faseList'), $('codigoBox'));

  /* ---------- opções: tudo muda na hora, sem sair da tela ---------- */
  const cheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  // v1.14.0: um desenho para cada opção (12x12, um pixel por letra: a cor vem de COR)
  const COR = { w: '#ece6cf', c: '#3cc8be', y: '#ffd23a', r: '#ff5a4e', d: '#5a4a8a', b: '#5a90e8', g: '#6ad07a', k: '#120d20' };
  const DES = {
    cheia: 'wwww....wwww|w..........w|w..........w|w...cccc...w|....cccc....|....cccc....|....cccc....|....cccc....|w...cccc...w|w..........w|w..........w|wwww....wwww',
    cam: '............|...ddd......|.wwwwwwwwww.|.wwwwwwwwyw.|.wwwccccwww.|.wwckkkkcww.|.wwckbbkcww.|.wwckbbkcww.|.wwckkkkcww.|.wwwccccwww.|.wwwwwwwwww.|............',
    sens: '.....ww.....|....wwww....|.....ww.....|..w..ww..w..|.ww..cc..ww.|wwwwwccwwwww|wwwwwccwwwww|.ww..cc..ww.|..w..ww..w..|.....ww.....|....wwww....|.....ww.....',
    grafico: 'wwwwwwwwwwww|wbbbbbbbbbbw|wbbbbbbbyybw|wbbbbbbbyybw|wbbbgbbbbbbw|wbbgggbbgbbw|wbgggggggggw|wggggggggggw|wwwwwwwwwwww|.....ww.....|...wwwwww...|............',
    passarex: '....dddd....|...dddddd...|...wwwwww...|...wkwwkw...|...wwwwww...|..dddddddd..|.dddwwwwddd.|.dddwwwwddd.|..ddwwwwdd..|...dddddd...|....y..y....|...yy..yy...',
    qualidade: '............|...cccccc...|..cwwccccc..|.cwwccccccc.|cccccccccccc|.bbbbbbbbbb.|..bbbbbbbb..|...bbbbbb...|....bbbb....|.....bb.....|............|............',
    natal: '.....yy.....|.....gg.....|....gggg....|....grgg....|...gggggg...|..gggggygg..|....gggg....|...ggrggg...|..gyggggrg..|.gggggggggg.|.....dd.....|.....dd.....',
    objetivo: '..w.........|..wrrrrrr...|..wrrrrrrrr.|..wrryyrrr..|..wrryyrr...|..wrrrrrrr..|..wrrrrrrrr.|..w.........|..w.........|..w.........|..w.........|.www........',
    calmo: '............|..rr....rr..|.rrrr..rrrr.|rwrrrrrrrrrr|rwrrrrrrrrrr|rrrrrrrrrrrr|.rrrrrrrrrr.|..rrrrrrrr..|...rrrrrr...|....rrrr....|.....rr.....|............',
    balanco: '............|.ww.........|.www........|.www........|..ww....ww..|........www.|.cc.....www.|........ww..|............|........cc..|............|............',
    legenda: '............|..ww........|.wwww.......|.w..w...yy..|ww..ww.yyyy.|wwwwww.y..y.|ww..wwyy..yy|ww..wwyyyyyy|ww..wwyy..yy|......yy..yy|............|............',
    legFundo: '............|wwwwwwwwwwww|wkkkkkkkkkkw|wkkkkkkkkkkw|wkyyyykyyykw|wkkkkkkkkkkw|wkyykyyyykkw|wkkkkkkkkkkw|wwwwwwwwwwww|...ww.......|...w........|............',
    vol: '.....w......|....ww...c..|...www.c..c.|wwwwww..c..c|wwwwww..c..c|wwwwww..c..c|wwwwww..c..c|...www.c..c.|....ww...c..|.....w......|............|............',
    music: '....yyyyyyy.|....yyyyyyy.|....y.....y.|....y.....y.|....y.....y.|....y.....y.|..yyy...yyy.|.yyyy..yyyy.|.yyyy..yyyy.|..yy....yy..|............|............',
    menuMusic: '............|wwwwwwwwwwww|w..........w|w.yy.wwwww.w|w.yy.......w|w.yy.wwwww.w|w....yyyy..w|w....y..y..w|w...yy.yy..w|w..........w|wwwwwwwwwwww|............',
    subs: '............|.wwwwwwwwww.|wwwwwwwwwwww|wwkkkkwkkwww|wwwwwwwwwwww|wwkkwkkkkkww|wwwwwwwwwwww|.wwwwwwwwww.|...www......|...ww.......|...w........|............',
    lang: '....cccc....|..cccwwccc..|.cccwccwccc.|.ccwccccwcc.|cccwccccwccc|wwwwwwwwwwww|cccwccccwccc|.ccwccccwcc.|.cccwccwccc.|..cccwwccc..|....cccc....|............',
    speedrun: '....wwww....|.....ww.....|...wwwwww...|..wkkkkkkw..|.wkkkrkkkkw.|.wkkkrkkkkw.|.wkkkrrrkkw.|.wkkkkkkkkw.|..wkkkkkkw..|...wwwwww...|............|............',
  };
  const icone = k => { const m = DES[k]; if (!m) return ''; let r = ''; m.split('|').forEach((l, y) => { for (let x = 0; x < l.length; x++) { if (l[x] === '.') continue; let n = 1; while (l[x + n] === l[x]) n++; r += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${COR[l[x]]}"/>`; x += n - 1; } }); return `<svg class="icOp" viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">${r}</svg>`; };
  const passo = (k, nome, min, max, d, txt, ajuda = '') => `<div class="linha">${icone(k)}<span class="nm">${nome}${ajuda ? `<small>${ajuda}</small>` : ''}</span><span class="passo"><button data-k="${k}" data-d="${-d}" aria-label="menos">−</button><i>${Array.from({ length: 10 }, (_, i) => `<b class="${OPT[k] - min > (i + .5) * (max - min) / 10 ? 'on' : ''}"></b>`).join('')}</i><output>${txt}</output><button data-k="${k}" data-d="${d}" aria-label="mais">+</button></span></div>`;
  const escolha = (k, nome, lista, atual, ajuda = '') => `<div class="linha">${icone(k)}<span class="nm">${nome}${ajuda ? `<small>${ajuda}</small>` : ''}</span><span class="escolha">${lista.map(([v, t]) => `<button data-e="${k}" data-v="${v}" class="${String(atual) === String(v) ? 'sel' : ''}">${t}</button>`).join('')}</span></div>`;
  const LIMITES = { vol: [0, 1], music: [0, 1], sens: [.4, 2] };
  function opcoes() {
    const pct = v => Math.round(v * 100) + '%';
    pg.opcoes.innerHTML = `<h2>Opções</h2>
      <h3>Tela</h3>
      ${escolha('cheia', 'Tela cheia', [[1, 'LIGADA'], [0, 'DESLIGADA']], cheia() ? 1 : 0, E.isTouch ? 'Fica ligada até você desligar aqui.' : 'Tecla G. Se o Esc tirar, CONTINUAR volta sozinho.')}
      ${escolha('cam', 'Câmera', [[0, '1ª PESSOA'], [1, 'POR TRÁS'], [2, 'DE FRENTE']], (OPT.cam | 0) % 3)}
      ${passo('sens', 'Sensibilidade da câmera', .4, 2, .2, OPT.sens.toFixed(1) + 'x')}
      ${escolha('grafico', 'Gráficos', [['real', 'REALISTA'], ['fita', 'FITA PS1'], ['classico', 'MODO CLÁSSICO']], OPT.classico ? 'classico' : OPT.grafico === 'fita' ? 'fita' : 'real', OPT.classico ? 'Como nas primeiras versões: fita PS1 e a imagem quadrada, com as bordas pretas.' : 'FITA PS1 é o visual original e o mais leve. MODO CLÁSSICO põe também as bordas das primeiras versões.')}
      ${OPT.classico ? escolha('passarex', 'Desenho do Passarex', [['antigo', 'O ANTIGO'], ['novo', 'O DE HOJE']], OPT.pxAntigo !== false ? 'antigo' : 'novo', 'Muda por inteiro na próxima fase.') : ''}
      ${OPT.grafico === 'fita' ? '' : escolha('qualidade', 'Qualidade', [['auto', 'AUTOMÁTICA'], ['alta', 'ALTA'], ['media', 'MÉDIA'], ['leve', 'LEVE']], OPT.qualidade, OPT.qualidade === 'auto' ? 'Diminui sozinha se o jogo ficar lento.' : '')}
      ${escolha('natal', 'Enfeites de Natal', [['auto', 'NA ÉPOCA'], ['sim', 'SEMPRE'], ['nao', 'NUNCA']], OPT.natal, 'De 1º de dezembro a 6 de janeiro. Muda na próxima fase.')}
      <h3>Conforto</h3>
      ${escolha('objetivo', 'Objetivos mais claros', [[1, 'LIGADO'], [0, 'DESLIGADO']], OPT.objClaro ? 1 : 0, 'O quadro de objetivo fica maior e já diz o que fazer agora. No Pesadelo a dica continua só no botão.')}
      ${escolha('calmo', 'Reduzir tremidas e telas piscando', [[1, 'LIGADO'], [0, 'DESLIGADO']], OPT.calmo ? 1 : 0, 'Os sustos continuam, com a imagem parada.')}
      ${escolha('balanco', 'Balanço da câmera ao andar', [[1, 'LIGADO'], [0, 'DESLIGADO']], OPT.balanco ? 1 : 0)}
      ${escolha('legenda', 'Tamanho das legendas', [[1, 'NORMAL'], [1.25, 'GRANDE'], [1.5, 'ENORME']], OPT.legenda)}
      ${escolha('legFundo', 'Fundo escuro nas legendas', [[1, 'LIGADO'], [0, 'DESLIGADO']], OPT.legFundo ? 1 : 0)}
      <h3>Som</h3>
      ${passo('vol', 'Volume geral', 0, 1, .1, pct(OPT.vol))}
      ${passo('music', 'Música', 0, 1, .1, pct(OPT.music))}
      ${escolha('menuMusic', 'Música no menu', [[1, 'LIGADA'], [0, 'DESLIGADA']], OPT.menuMusic ? 1 : 0)}
      ${escolha('subs', 'Legendas das vozes', [[1, 'LIGADAS'], [0, 'DESLIGADAS']], OPT.subs ? 1 : 0)}
      <h3>Outros</h3>
      ${escolha('lang', 'Idioma / Language', [['pt', 'PORTUGUÊS'], ['en', 'ENGLISH']], window.I18N ? I18N.lang : 'pt', 'Trocar o idioma recarrega o jogo.')}
      <div class="grade">${E.isTouch ? '<button data-a="controles">AJUSTAR BOTÕES NA TELA</button>' : ''}<button data-a="tutor">VER O TUTORIAL DE NOVO</button><button data-a="apagar">APAGAR MEUS DADOS</button></div>`;
  }
  pg.opcoes.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    const { k, d, e: campo, v, a } = b.dataset;
    if (k) { const [min, max] = LIMITES[k]; OPT[k] = Math.round(Math.max(min, Math.min(max, OPT[k] + +d)) * 100) / 100; E.salvarOpt(); }
    if (campo === 'cheia') { if ((v === '1') !== cheia()) E.telaCheia(); setTimeout(opcoes, 350); return; }
    if (campo === 'grafico') { OPT.grafico = v === 'real' ? 'real' : 'fita'; E.modoClassico(v === 'classico'); E.grafico.aplica(); }
    if (campo === 'passarex') { OPT.pxAntigo = v === 'antigo'; E.modoClassico(true); }
    if (campo === 'objetivo') { OPT.objClaro = v === '1'; E.salvarOpt(); }
    if (campo === 'qualidade') { OPT.qualidade = v; delete OPT.qAuto; E.salvarOpt(); E.grafico.aplica(); }   // AUTOMÁTICA de novo: volta a medir do começo
    if (campo === 'natal') { OPT.natal = v; E.salvarOpt(); }
    if (campo === 'legenda') { OPT.legenda = +v; E.salvarOpt(); }
    if (campo === 'calmo' || campo === 'balanco' || campo === 'legFundo') { OPT[campo] = v === '1'; E.salvarOpt(); }
    if (campo === 'cam') { OPT.cam = +v; OPT.third = OPT.cam > 0; E.salvarOpt(); }
    if (campo === 'menuMusic' || campo === 'subs') { OPT[campo] = v === '1'; E.salvarOpt(); }
    if (campo === 'lang') { if (window.I18N && v !== I18N.lang) I18N.set(v); return; }
    if (a === 'controles') return E.editarControles();
    if (a === 'tutor') { if (state.started) { $('pCont').click(); E.tutorialBasico(true); } else aba('controles'); return; }
    if (a === 'apagar') {
      if (!b.dataset.ok) { b.dataset.ok = 1; b.textContent = 'CLIQUE DE NOVO: APAGA TUDO'; b.style.borderColor = '#ff5d4e'; return; }
      try { Object.keys(localStorage).filter(x => x.startsWith('registro1367-')).forEach(x => localStorage.removeItem(x)); } catch (er) {}
      window.__apagando = true; location.reload(); return;
    }
    const sc = conteudo.scrollTop; opcoes(); conteudo.scrollTop = sc;
  });
  for (const ev of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(ev, () => { if (!pg.opcoes.hidden) opcoes(); });

  /* ---------- desafios: speedrun, dificuldade e recordes ---------- */
  function desafios() {
    const camp = state.started && !E.repetindo() && !state.clubex, preso = camp && !!state.flags.ferro, rec = E.sr.rec(), atualD = E.difId();
    const nomes = E.CAPS ? Object.fromEntries(E.CAPS.map(c => [c.fase || c.id, c.nome])) : {};
    pg.desafios.innerHTML = `<h2>Desafios</h2><h3>Modo speedrun</h3>
      ${escolha('speedrun', 'Cronômetro na tela', [[1, 'LIGADO'], [0, 'DESLIGADO']], OPT.speedrun ? 1 : 0, 'Não conta pausa. Recorde do jogo inteiro: comece em NOVO JOGO.')}
      <h3>Dificuldade</h3><p>${preso ? '⛓ A Alma de Ferro é sempre no Pesadelo.' : camp ? 'Vale para esta campanha. No Pesadelo, o cenário muda por inteiro na próxima fase.' : 'Cada campanha nova pergunta a dificuldade. Aqui você escolhe a dos capítulos avulsos.'}</p>
      ${Object.entries(DIFS).map(([id, d]) => `<div class="linha"><span>${d.nome}<small>${d.info}</small></span><span class="escolha"><button data-dif="${id}" class="${atualD === id ? 'sel' : ''}" ${preso ? 'disabled style="opacity:.4"' : ''}>${atualD === id ? 'EM USO' : 'ESCOLHER'}</button></span></div>`).join('')}
      <h3>Alma de Ferro</h3>
      <p>Uma vida só, sempre no Pesadelo. Escolha ao começar uma campanha em NOVO JOGO. Qualquer derrota apaga a campanha, e fechar o jogo no meio de uma luta ou perseguição também conta. Conquistas e skins ficam.</p>
      <h3>Modos sem fim</h3><p>⚔ A Masmorra: ${E.META.masmorra && E.META.masmorra.ondas ? `onda ${E.META.masmorra.ondas} · ${E.META.masmorra.pontos} pontos` : 'ainda sem recorde'}. Fica embaixo da Vila do Precipício.</p><p>⛵ Mar sem fim: ${E.META.mar && E.META.mar.ondas ? `${E.META.mar.ondas} ondas · ${E.META.mar.navios} navios` : 'ainda sem recorde'}. Vença a batalha de 1491 e use a luneta ao lado do leme.</p><p>🔔 Torneio do Clubex: ${E.META.torneio && E.META.torneio.t !== undefined ? `medalha de ${E.META.torneio.med} · ${Math.floor(E.META.torneio.t / 60)}:${String(Math.round(E.META.torneio.t % 60)).padStart(2, '0')}` : 'ainda sem medalha'}. Três chefes seguidos, no sino dourado dos Portões do Clubex.</p><p>Os três pagam moedas a cada tentativa.</p>
      <h3>Recordes do jogo inteiro</h3>${rec.jogo.length ? rec.jogo.slice(0, 5).map((r, i) => `<p>${i + 1}º · ${fmt(r.t)} · ${(DIFS[r.dif] || DIFS.normal).nome} · ${r.data}</p>`).join('') : '<p>Nenhum ainda.</p>'}
      <h3>Melhores tempos por capítulo</h3>${Object.keys(rec.cap).length ? Object.entries(rec.cap).map(([k, t]) => `<p>${E.nomeFase(k)}: ${fmt(t)}</p>`).join('') : '<p>Nenhum ainda.</p>'}`;
  }
  pg.desafios.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.e === 'speedrun') OPT.speedrun = b.dataset.v === '1';
    if (b.dataset.dif) { if (state.started && !E.repetindo() && !state.clubex) { if (state.flags.ferro) return; state.flags.modo = b.dataset.dif; E.salvaFlags(); E.atualizaMusica(); } else OPT.dif = b.dataset.dif; }
    E.salvarOpt(); const sc = conteudo.scrollTop; desafios(); conteudo.scrollTop = sc;
  });

  /* ---------- clubex: o hub multiplayer (v2.14) ---------- */
  function clubex() {
    const N = E.net, D = N.dados, st = D.stats, livre = E.clubexLiberado(), convite = N.pendente;
    const q = (k, rot) => st[k] ? `<p>${rot}: <b style="color:#ffd94a;font-weight:400">${typeof st[k] === 'number' && k.includes('melhor') ? st[k].toFixed(2) + 's' : st[k]}</b></p>` : '';
    pg.clubex.innerHTML = `<h2>🎪 Clubex</h2>
      <p>O pós-game multiplayer: salas com os amigos, Atire no Passarex (ondas em equipe), batalha de goiabas, parkour fácil e difícil, pega-pega, esconde-esconde, piso instável, sinuca, emotes, chat e passeio pelas fases antigas.</p>
      ${livre ? `<div class="grade"><button data-cx="entrar" class="forte">${convite ? `▶ ENTRAR NA SALA ${convite}<small>convite de um amigo</small>` : '▶ ENTRAR NO CLUBEX'}</button></div>
      <h3>Jogar com amigos</h3><div class="grade"><button data-cx="mural">🎪 ABRIR O MURAL<small>seu código, entrar na sala de um amigo, amigos online</small></button></div>
      <p style="color:#a99fd0">Seu código: <b style="color:#ffd94a;font-weight:400;letter-spacing:.12em">${D.code}</b>. Dentro do Clubex, o mural da praça e o botão 👥 abrem a mesma tela.</p>`
      : `<p>🔒 Zere o jogo para liberar o Clubex. (O código <b>1367</b> em Capítulos também libera.)</p>`}
      <h3>Suas estatísticas</h3>${q('fichas', '🎟 Fichas do Clubex')}${q('race0.melhor', 'Parkour Fácil · melhor tempo')}${q('tiro.recorde', '🎯 Atire no Passarex · recorde de pontos')}${q('tiro.onda', '🎯 Atire no Passarex · onda mais alta')}${q('tiro.abates', '🎯 Passarex derrubados')}${q('race2.melhor', 'Parkour Difícil · melhor tempo')}${q('race.chegadas', 'Chegadas no parkour')}${q('pvp.abates', 'Abates na batalha de goiabas')}${q('pvp.vitorias', 'Vitórias nas goiabas')}${q('pega.vitorias', 'Vitórias no pega-pega')}${q('esconde.vitorias', 'Vitórias no esconde-esconde')}${q('piso.vitorias', 'Vitórias no piso instável')}${q('sinuca.vitorias', 'Vitórias na sinuca online')}${q('sinuca.vitorias_bot', 'Vitórias na sinuca contra o BOT')}${q('segredos', 'Segredos achados')}${Object.keys(st).length ? '' : '<p>Nada ainda. Vá jogar!</p>'}
      <p style="color:#a99fd0">Controles no Clubex: <kbd>Espaço</kbd> pula · <kbd>Enter</kbd> chat · <kbd>X</kbd> emotes · <kbd>M</kbd> sala/amigos · <kbd>Z</kbd> cumprimentar · <kbd>F</kbd> / clique atira (goiabas) · <kbd>Q</kbd> troca de goiaba.</p>`;
  }
  pg.clubex.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.cx === 'entrar') E.clubexEntrar(E.net.pendente);
    if (b.dataset.cx === 'mural') E.abrirMural({ dentro: false });
  });
  pg.clubex.addEventListener('keydown', e => e.stopPropagation());

  /* ---------- controles ---------- */
  const teclas = l => `<div class="teclas">${l.map(([t, d]) => `<kbd>${t}</kbd><span>${d}</span>`).join('')}</div>`;
  const pc = [['W A S D', 'andar'], ['Mouse', 'olhar'], ['E', 'interagir e passar diálogo'], ['Shift', 'correr'], ['H', 'dica'], ['P', 'pausar sem sair da tela cheia'], ['O', 'modo foto'], ['G', 'tela cheia'], ['Tab', 'mochila'], ['V', 'trocar a câmera'], ['L', 'lanterna (no Pesadelo)']];
  const cel = [['Esquerda', 'joystick: andar'], ['Direita', 'arrastar: olhar'], ['Mão', 'interagir'], ['Boneco', 'correr'], ['Lâmpada', 'dica'], ['🔦', 'lanterna (no Pesadelo)'], ['❚❚', 'menu']];
  const luta = [...document.querySelectorAll('#how .cols>div')].pop();
  pg.controles.innerHTML = `<h2>Como jogar</h2><h3>${E.isTouch ? 'No celular' : 'No computador'}</h3>${teclas(E.isTouch ? cel : pc)}<h3>Na luta</h3>${luta ? [...luta.querySelectorAll('p')].map(p => `<p>${p.innerHTML}</p>`).join('') : ''}<p style="color:#a99fd0">O objetivo de cada parte aparece no canto de cima. Perdido? Peça uma dica.</p>`;

  /* ---------- conquistas, rádio e o resto ---------- */
  pg.mais.innerHTML = `<h2>Mais</h2><div class="grade"><button data-a="conq">🏆 CONQUISTAS</button><button data-a="radio">♪ RÁDIO CLUBEX FM</button><a class="mlink" href="https://github.com/odavyyy/registro-1367/issues/new?template=bug.yml" target="_blank" rel="noopener">RELATAR UM BUG</a><a class="mlink" href="https://youtu.be/6tqPn_Aw5b8" target="_blank" rel="noopener">▶ TRAILER</a><a class="mlink" href="https://www.instagram.com/odavyyy1/" target="_blank" rel="noopener">▶ SEGUE O @odavyyy1</a></div>`;
  pg.mais.addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'conq') E.abrirConquistas(); if (a === 'radio') E.radio(); });
  pg.creditos.append(...[...$('cred').children].filter(c => !c.classList.contains('back')));

  /* ---------- as duas telas ---------- */
  let atual = 'capitulos', dono = null; const navs = [];
  function aba(k) {
    if (k === 'personagem') return E.abrirSkins();
    if (k === 'foto') return E.modoFoto();
    if (k === 'desafios') desafios();
    if (k === 'clubex') clubex();
    atual = k; for (const n in pg) pg[n].hidden = n !== k;
    navs.forEach(n => n.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.p === k)));
    if (k === 'opcoes') opcoes();
    if (k === 'creditos') { const c = pg.creditos.querySelector('#colabs'); if (c) c.innerHTML = colabHTML(); }
    if (k === 'capitulos') E.buildFases();
    conteudo.scrollTop = 0;
  }
  function monta(id, titulo, topo, abas, rodape = []) {
    const hub = el('div', 'hub'), lado = el('div', 'lado'), nav = el('div', 'abas', abas.map(([k, t]) => `<button type="button" data-p="${k}">${t}</button>`).join(''));
    lado.append(el('div', 'titulo', titulo), ...topo.map(x => typeof x === 'string' ? $(x) : x), nav);
    if (rodape.length) { const f = el('div', 'fundo'); f.append(...rodape.map($)); lado.append(f); }
    hub.appendChild(lado); $(id).appendChild(hub); navs.push(nav);
    nav.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-p]'); if (b) aba(b.dataset.p); });
    return hub;
  }
  $('pCont').textContent = '▶ CONTINUAR'; $('pMenu').textContent = 'SALVAR E SAIR PRO MENU';
  // ◀ VOLTAR: volta pra tela inicial (o menu de verdade); 🏠 VOLTAR AO CLUBEX: na pausa, quando você está passeando numa fase pelo Clubex
  const volta = el('button', '', '◀ VOLTAR<small>tela inicial</small>'); volta.id = 'mVolta'; volta.type = 'button';
  volta.addEventListener('click', e => { e.stopPropagation(); E.irInicio && E.irInicio(); });
  const pClub = el('button', 'hidden', '🏠 VOLTAR AO CLUBEX<small>com os amigos, mesma sala</small>'); pClub.id = 'pClub'; pClub.type = 'button'; $('pause').appendChild(pClub);
  pClub.addEventListener('click', e => { e.stopPropagation(); $('pCont').click(); setTimeout(() => E.goTo('clubex'), 30); });
  const hubs = {
    menu: monta('menu', 'REGISTRO 1367<small>Arquivo Passarex</small>', [volta], [['capitulos', 'Capítulos'], ['desafios', 'Desafios'], ['clubex', '🎪 Clubex'], ['personagem', 'Personagem'], ['opcoes', 'Opções'], ['controles', 'Como jogar'], ['mais', 'Mais'], ['creditos', 'Créditos']]),
    pause: monta('pause', `PAUSADO<small>${E.isTouch ? 'o jogo está parado' : 'P volta pro jogo'}</small>`, ['pCont'], [['opcoes', 'Opções'], ['foto', '📷 Modo foto'], ['desafios', 'Desafios'], ['controles', 'Como jogar'], ['personagem', 'Personagem'], ['mais', 'Mais']], ['pClub', 'pMenu']),
  };
  let pausouEm = 0;
  function olha() {
    const novo = !$('pause').classList.contains('hidden') ? 'pause' : !$('menu').classList.contains('hidden') ? 'menu' : null;
    document.body.classList.toggle('menuAberto', !!novo);
    if (novo === dono) return; dono = novo; if (!novo) return;
    if (novo === 'pause') {
      pausouEm = performance.now();
      const passeio = !!(state.clubex && E.L && E.L.id !== 'clubex');
      pClub.classList.toggle('hidden', !passeio);
      hubs.pause.querySelector('.titulo').innerHTML = E.L && E.L.semPausa && E.L.semPausa() ? 'MENU<small>online: o jogo continua rolando</small>' : `PAUSADO<small>${E.isTouch ? 'o jogo está parado' : 'P volta pro jogo'}</small>`;
      $('pMenu').innerHTML = state.clubex ? 'SAIR DO CLUBEX<small>volta pra tela inicial</small>' : 'SALVAR E SAIR<small>volta pra tela inicial</small>';
    }
    hubs[novo].appendChild(conteudo); aba(novo === 'pause' ? 'opcoes' : 'capitulos');
    if (novo === 'menu') setTimeout(() => volta.focus({ preventScroll: true }), 0);
  }
  for (const id of ['menu', 'pause']) new MutationObserver(olha).observe($(id), { attributes: true, attributeFilter: ['class'] });
  for (const id of ['menu', 'pause', 'radioP', 'conqP']) if ($(id)) document.body.appendChild($(id));   // ocupam a tela toda, sem as faixas pretas
  olha();
  E.menuAba = k => { olha(); aba(k); };

  /* ---------- teclado na lista da esquerda ---------- */
  addEventListener('keydown', e => {
    if (!dono || e.target.tagName === 'INPUT') return;
    const lado = hubs[dono].querySelector('.lado'), bs = [...lado.querySelectorAll('button')].filter(b => b.offsetParent !== null);
    let i = bs.findIndex(b => b.classList.contains('foco')); if (i < 0) i = bs.findIndex(b => b.classList.contains('sel'));
    const marca = j => { bs.forEach(b => b.classList.remove('foco')); const b = bs[(j + bs.length) % bs.length]; b.classList.add('foco'); b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); marca(i + 1); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); marca(i - 1); }
    else if ((e.code === 'Enter' || e.code === 'Space') && i >= 0 && bs[i].classList.contains('foco')) { e.preventDefault(); bs[i].click(); }
    else if (e.code === 'Escape' && dono === 'menu') { e.preventDefault(); E.irInicio && E.irInicio(); }
  });
  for (const h of Object.values(hubs)) h.addEventListener('mousemove', () => h.querySelectorAll('.foco').forEach(b => b.classList.remove('foco')));

  /* ---------- tela cheia que volta sozinha + P pra pausar ---------- */
  const quer = () => { try { return localStorage.getItem(PREF) === '1'; } catch (e) { return false; } };
  document.addEventListener('click', e => { if (quer() && !cheia() && e.target.closest('#pCont,#mCont,#mNew,#start,#faseList [data-c]') && !e.target.closest('.langs,.legal')) E.telaCheia(); }, true);
  addEventListener('keydown', e => {
    if (e.code !== 'KeyP' || e.repeat || e.target.tagName === 'INPUT' || !state.started || state.ended || state.painting) return;
    if (!$('pause').classList.contains('hidden')) { if (performance.now() - pausouEm > 250) $('pCont').click(); }
    else if (!state.paused) api.pausar();
  });
}
