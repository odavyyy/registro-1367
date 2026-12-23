// Caixa de diálogo (v2.18): retrato em pixel art de quem fala, plaquinha com o nome, texto digitando
// com "bip" de cada personagem, animação de entrada e saída. Referência: Undertale e Stardew Valley.
//
// API (a mesma de antes, nada nas fases precisou mudar):
//   await E.conversa([['MAGO', 'texto', '#cor'], ['VOCÊ', '...'], ...])
//   cada linha também pode ser { quem, txt, cor, retrato: 'mago', anim: 'treme' | 'pulo' | 'susto', ico: '!' }
//   ou um 4º item na lista: ['MAGO', 'texto', '#cor', { anim: 'treme', ico: '!' }]
//   E.dlgNext() avança · E.dlgFechar() fecha na hora · E.dlgTick(dt) roda a digitação (chamado pelo extras.js)
import { instalarRetratos } from './retratos.js';

export function instalarDialogo(E) {
  const S = E.state, $ = id => document.getElementById(id);
  instalarRetratos(E);
  const css = document.createElement('style');
  css.textContent = `
  #dlg{--cor:#ffd27a;position:absolute;left:50%;bottom:4.5%;width:min(90%,860px);transform:translate(-50%,14px);opacity:0;z-index:8;pointer-events:none;
    font-family:'VT323',monospace;color:#f4efdc;display:flex;align-items:stretch;gap:0;transition:opacity .16s steps(3),transform .2s steps(4)}
  #dlg.on{opacity:1;transform:translate(-50%,0)}
  #dlg.saindo{opacity:0;transform:translate(-50%,10px)}
  #dlg .bx{position:relative;flex:1;min-width:0;background:#0d0a16;border:3px solid #f4efdc;box-shadow:0 0 0 3px #0d0a16,0 0 0 5px rgba(244,239,220,.28),5px 7px 0 5px rgba(0,0,0,.45);
    padding:clamp(10px,2.2vmin,20px) clamp(12px,2.8vmin,26px) clamp(14px,2.6vmin,24px);image-rendering:pixelated;
    background-image:linear-gradient(rgba(255,255,255,.035) 1px,transparent 1px);background-size:100% 4px}
  #dlg .bx::before,#dlg .bx::after{content:'';position:absolute;width:6px;height:6px;background:var(--cor);top:-6px;left:-6px;box-shadow:0 0 0 2px #0d0a16}
  #dlg .bx::after{left:auto;right:-6px}
  #dlg .q{position:absolute;left:clamp(10px,2vmin,18px);top:0;transform:translateY(-62%);background:#0d0a16;border:3px solid var(--cor);color:var(--cor);
    font-size:clamp(15px,3.1vmin,26px);letter-spacing:.08em;padding:0 .55em;line-height:1.25;white-space:nowrap;max-width:80%;overflow:hidden;text-overflow:ellipsis;
    box-shadow:3px 3px 0 rgba(0,0,0,.5)}
  #dlg .q:empty{display:none}
  #dlg .t{font-size:calc(clamp(16px,3.55vmin,30px)*var(--leg,1));line-height:1.22;min-height:2.5em;letter-spacing:.02em;text-shadow:2px 2px 0 rgba(0,0,0,.55);word-wrap:break-word;margin-top:.15em}
  #dlg .n{position:absolute;right:.7em;bottom:.25em;font-size:clamp(12px,2.3vmin,18px);color:var(--cor);opacity:0}
  #dlg.fim .n{opacity:.9;animation:dlgb .8s steps(2) infinite}
  @keyframes dlgb{50%{transform:translateY(3px);opacity:.35}}
  #dlg .rt{position:relative;flex:none;width:clamp(74px,19vmin,152px);margin-right:clamp(8px,1.6vmin,14px);align-self:flex-end;display:none}
  #dlg.comRt .rt{display:block}
  #dlg .rt .fr{position:relative;width:100%;aspect-ratio:1;background:#0d0a16;border:3px solid #f4efdc;box-shadow:0 0 0 3px #0d0a16,5px 7px 0 3px rgba(0,0,0,.45);overflow:hidden}
  #dlg .rt .fr::before{content:'';position:absolute;inset:0;background:radial-gradient(circle at 50% 62%,var(--cor) 0,transparent 72%);opacity:.32}
  #dlg .rt .fr::after{content:'';position:absolute;inset:0;background:repeating-linear-gradient(rgba(0,0,0,.14) 0 2px,transparent 2px 4px);pointer-events:none}
  #dlg .rt canvas{position:absolute;left:4%;top:6%;width:92%;height:92%;image-rendering:pixelated;image-rendering:crisp-edges}
  #dlg .rt .ico{position:absolute;right:-.35em;top:-.55em;font-size:clamp(18px,4vmin,34px);color:#ffd23a;text-shadow:2px 2px 0 #0d0a16,-2px -2px 0 #0d0a16;display:none;animation:dlgIco .5s steps(2) infinite}
  #dlg .rt .ico.on{display:block}
  @keyframes dlgIco{50%{transform:translateY(-4px)}}
  #dlg.troca .rt canvas{animation:dlgPop .18s steps(3)}
  @keyframes dlgPop{0%{transform:scale(.82) translateY(8%)}100%{transform:none}}
  #dlg.treme .rt canvas{animation:dlgTreme .12s steps(2) infinite}
  @keyframes dlgTreme{0%{transform:translate(-3%,0)}50%{transform:translate(3%,1%)}}
  #dlg.pulo .rt canvas{animation:dlgPulo .45s steps(3) infinite}
  @keyframes dlgPulo{50%{transform:translateY(-9%)}}
  #dlg.susto .bx{animation:dlgSusto .3s steps(3)}
  @keyframes dlgSusto{25%{transform:translate(-6px,0)}75%{transform:translate(6px,0)}}
  #dlg.icone .rt .fr::before{opacity:.12}
  body.touch #dlg{bottom:max(3%,env(safe-area-inset-bottom));left:calc(10px + env(safe-area-inset-left));right:calc(112px + env(safe-area-inset-right));width:auto;max-width:860px;margin:0 auto;transform:translate(0,14px)}
  body.touch #dlg.on{transform:none}
  body.touch:has(#dlg.on) :is(#bHint,#bCap,#bRun,#bComer,#bEsp,#bLinha,#bTiro){opacity:0!important;pointer-events:none!important}   /* v1.7.2: na conversa fica só a mão, ao lado da caixa: nada cobre o texto */
  @media (max-height:500px){#dlg,body.touch #dlg{bottom:max(2.5%,env(safe-area-inset-bottom))}#dlg .t{font-size:calc(clamp(14px,4.2vmin,22px)*min(var(--leg,1),1.2));min-height:2.3em}#dlg .rt{width:clamp(62px,22vmin,108px)}}
  @media (max-width:560px){#dlg .rt{width:clamp(56px,18vw,80px)}}
  #wrap:has(#dlg.on) #prompt{opacity:0}
  #wrap:has(#dlg.on) #sub{bottom:38%}   /* v1.7.2: a legenda sobe em vez de ficar cortada atrás da caixa */
  body:not(.touch):has(#cxBar:not(.off)) #dlg{left:46%;width:min(78%,820px)}   /* PC no Clubex: os botões de chat/emote/amigos ficam no canto de baixo */`;
  document.head.appendChild(css);

  const dlg = document.createElement('div'); dlg.id = 'dlg';
  dlg.innerHTML = '<div class="rt"><div class="fr"><canvas width="48" height="48"></canvas></div><span class="ico"></span></div><div class="bx"><div class="q"></div><div class="t" data-no-tr></div><div class="n">▼</div></div>';
  $('wrap').appendChild(dlg);
  const elQ = dlg.querySelector('.q'), elT = dlg.querySelector('.t'), cv = dlg.querySelector('canvas'), cg = cv.getContext('2d'), elIco = dlg.querySelector('.ico');
  cg.imageSmoothingEnabled = false;

  let fila = null, tipT = 0, cheio = '', mostrando = 0, quemAtual = null, rt = null, rtT = 0, saindoT = 0, bipN = 0, bipa = true;
  const tr = s => (window.I18N ? I18N.T(s) : s);   // o texto vai traduzido inteiro (a digitação letra a letra não passa pelo tradutor)
  // voz em bip: cada personagem tem um tom (VOCÊ mais agudo, o Serjão grave, os Acerolitos bem agudos)
  const TOM = [[/^VOCÊ/, 520, 'square'], [/^SERJÃO/, 190, 'square'], [/^MAGO/, 300, 'triangle'], [/^MACACO/, 430, 'square'], [/^ACEROLIT/, 760, 'square'], [/^EL ROSENGO/, 620, 'triangle'],
    [/^EL LARENJO/, 690, 'triangle'], [/^PÁSSARO/, 880, 'sine'], [/^PADRE/, 240, 'sine'], [/^HOMEM-DISTINTO/, 210, 'triangle'], [/^RATABRUMGA/, 980, 'sawtooth'], [/^PLACA|^CARTAZ|^ARQUIVO|^BOLETIM/, 0]];
  const tomDe = quem => { for (const [re, f, tp] of TOM) if (re.test(quem)) return [f, tp || 'square']; return [360, 'square']; };

  function desenhaRetrato(k) {
    if (!rt || !rt.canvas) return;
    const fala = mostrando < cheio.length;
    cg.clearRect(0, 0, 48, 48);
    // falando: o retrato "respira" pra cima e pra baixo um pixel, no ritmo das letras
    const dy = fala && !rt.icone ? (Math.floor(k * 9) % 2) : 0;
    cg.drawImage(rt.canvas, 0, dy, 48, 48 - dy);
  }
  function mostraLinha(l) {
    const [quem, txt, cor, extra] = Array.isArray(l) ? l : [l.quem, l.txt, l.cor, l];
    const o = Array.isArray(l) ? (extra || {}) : l;
    const seg = fila && fila.linhas[0]; if (seg && E.vozPrepara) Array.isArray(seg) ? E.vozPrepara(seg[0], seg[1]) : E.vozPrepara(seg.quem, seg.txt);
    E.falaDe(quem, txt);   // quem tem voz gravada fala; os outros ficam só na legenda
    bipa = !(E.temVoz && E.temVoz(quem, txt));   // com voz gravada, sem bip de letra por cima
    const nome = tr(quem || '');
    elQ.textContent = nome;
    const r = quem || o.retrato ? E.retrato.pega(quem, o.retrato) : null;
    const corFinal = cor || (r && r.cor) || (quem === 'VOCÊ' ? '#9fd8ff' : '#ffd27a');
    dlg.style.setProperty('--cor', corFinal);
    const trocou = quem !== quemAtual; quemAtual = quem; rt = r;
    dlg.classList.toggle('comRt', !!(r && r.canvas));
    dlg.classList.toggle('icone', !!(r && r.icone));
    dlg.classList.remove('treme', 'pulo', 'susto', 'troca', 'fim');
    if (trocou) { void dlg.offsetWidth; dlg.classList.add('troca'); }
    if (o.anim) dlg.classList.add(o.anim);
    elIco.textContent = o.ico || ''; elIco.classList.toggle('on', !!o.ico);
    cheio = tr(txt || ''); mostrando = 0; elT.textContent = ''; bipN = 0;
    dlg.classList.remove('saindo'); dlg.classList.add('on'); saindoT = 0;
    desenhaRetrato(0);
    if (quem && E.ac()) { const [f, tp] = tomDe(quem); if (f) E.tone(f * 1.5, .05, .02, tp); }
  }
  function fecha() {
    E.falaPara();
    dlg.classList.add('saindo'); dlg.classList.remove('fim');
    saindoT = .22;   // a caixa desce e some; a próxima conversa pode abrir por cima sem esperar
    const r = fila.res; fila = null; S.dlg = false; quemAtual = null; r();
  }
  // E.conversa([['MAGO', 'texto'], ['VOCÊ', '...'], ...]) → promessa que resolve no fim
  E.conversa = (linhas) => new Promise(res => {
    if (fila) { const velha = fila; fila = null; velha.res(); }   // uma conversa nova fecha a anterior (não fica promessa presa)
    fila = { linhas: linhas.slice(), res }; S.dlg = true; prox();
  });
  function prox() {
    if (!fila) return;
    if (mostrando < cheio.length) { mostrando = cheio.length; elT.textContent = cheio; dlg.classList.add('fim'); desenhaRetrato(0); return; }   // pula a digitação
    const l = fila.linhas.shift();
    if (!l) return fecha();
    mostraLinha(l);
  }
  E.dlgNext = prox;
  E.dlgFechar = () => { if (!fila) return; E.falaPara(); dlg.classList.remove('on', 'fim'); const r = fila.res; fila = null; S.dlg = false; cheio = ''; mostrando = 0; quemAtual = null; r(); };
  E.dlgAberto = () => !!fila;
  E.dlgTick = dt => {
    if (saindoT > 0) { saindoT -= dt; if (saindoT <= 0 && !fila) dlg.classList.remove('on', 'saindo'); }
    if (!fila) return;
    rtT += dt;
    if (rt && rt.vivo && (rtT % .5) < dt) { const r2 = E.retrato.pega(quemAtual); if (r2) rt = r2; }
    if (mostrando >= cheio.length) { if (!dlg.classList.contains('fim')) { dlg.classList.add('fim'); desenhaRetrato(0); } return; }
    tipT += dt;
    // pausa curtinha depois de pontuação: a fala fica com ritmo de fala
    while (mostrando < cheio.length && tipT >= .024) {
      tipT -= .024; const ch = cheio[mostrando++];
      if (/[.!?…]/.test(ch)) tipT -= .13; else if (/[,;:]/.test(ch)) tipT -= .05;
      if (/[A-Za-zÀ-ÿ0-9]/.test(ch) && (bipN++ % 3 === 0) && bipa && E.ac() && quemAtual) { const [f, tp] = tomDe(quemAtual); if (f) E.tone(f + ((bipN * 37) % 40), .03, .012, tp); }
    }
    elT.textContent = cheio.slice(0, mostrando);
    desenhaRetrato(rtT);
  };
}
