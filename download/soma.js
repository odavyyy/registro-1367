// Menu principal estilo "jogo de verdade" (inspirado no menu do SOMA): título que treme no canto,
// lista de opções à esquerda com barra de destaque, arte animada do jogo à direita.
// O 1º clique em qualquer opção já libera o áudio (some o "clique para entrar").
import { natalLigado } from './natal.js';
import { DIFS } from './desafio.js';
export function montaSoma(E, { entra, continuar, novo, temSave, nomeSave, slots, escolhe }) {
  const st = document.getElementById('start'); if (!st || st.dataset.soma) return; st.dataset.soma = '1'; st.classList.add('soma'); document.body.appendChild(st);
  const css = document.createElement('style'); css.textContent = `
  #start.soma{position:fixed;inset:0;z-index:31;cursor:default;display:grid!important;grid-template-columns:minmax(300px,42%) 1fr;align-items:stretch;justify-items:stretch;padding:0;text-align:left;overflow:hidden;background:#05030c}
  #start.soma.hidden{display:none!important}
  #start.soma>h1,#start.soma>p.dim,#start.soma>p.go,#start.soma>p.aviso,#start.soma>p.legal,#start.soma>p.langs{display:none}
  #start.soma .sm-esq{position:relative;z-index:3;display:flex;flex-direction:column;justify-content:center;gap:2.2vmin;padding:4vmin 4vmin 3vmin max(5vmin,env(safe-area-inset-left));background:linear-gradient(90deg,rgba(5,3,12,.96) 70%,rgba(5,3,12,0))}
  #start.soma .sm-tit{font-family:'VT323',monospace;font-size:clamp(34px,9vmin,84px);line-height:.9;letter-spacing:.08em;color:#e8dfc8;margin:0 0 1vmin;position:relative;text-shadow:2px 0 #ff2a4a,-2px 0 #28e0e0;animation:smGl 3.2s infinite steps(1)}
  #start.soma .sm-tit small{display:block;font-size:.28em;letter-spacing:.3em;color:#8a7fb0;text-shadow:none;margin-top:.5em}
  @keyframes smGl{0%,92%,100%{transform:none;text-shadow:2px 0 #ff2a4a,-2px 0 #28e0e0}93%{transform:translate(-6px,1px) skewX(-8deg);text-shadow:-6px 0 #ff2a4a,6px 0 #28e0e0}95%{transform:translate(5px,-1px);clip-path:inset(30% 0 40% 0)}97%{transform:translate(-2px,0);clip-path:none}}
  #start.soma .sm-lista{display:flex;flex-direction:column;gap:.4vmin;margin:0;padding:0;list-style:none}
  #start.soma .sm-lista button{all:unset;box-sizing:border-box;cursor:pointer;display:block;width:min(100%,420px);font-family:'VT323',monospace;font-size:clamp(20px,4.6vmin,38px);letter-spacing:.14em;text-transform:uppercase;color:#a79fbd;padding:.45em .9em;position:relative;transition:color .12s,padding .12s;-webkit-tap-highlight-color:transparent}
  #start.soma .sm-lista button small{display:block;font-size:.5em;letter-spacing:.06em;text-transform:none;opacity:.75}
  #start.soma .sm-lista button::before{content:'';position:absolute;inset:0;background:linear-gradient(90deg,rgba(60,200,190,.55),rgba(60,200,190,.12));transform:scaleX(0);transform-origin:left;transition:transform .16s;z-index:-1}
  #start.soma .sm-lista button.on,#start.soma .sm-lista button:hover{color:#fff;padding-left:1.3em}
  #start.soma .sm-lista button.on::before,#start.soma .sm-lista button:hover::before{transform:scaleX(1)}
  #start.soma .sm-lista button.trava{opacity:.45}
  #start.soma .sm-rod{font-family:'VT323',monospace;font-size:clamp(13px,2.4vmin,18px);color:#6f6890;max-width:420px;line-height:1.05}
  #start.soma .sm-rod a{color:#a79fcc}
  #start.soma .sm-rod .legal{font-size:1em;margin:.5em 0 0;opacity:1}
  body:has(#start.soma:not(.hidden)) #versao{display:none}
  #start.soma .sm-rod .langs{margin:.6em 0 0;display:flex;gap:8px;justify-content:flex-start}
  @media (max-width:700px){#start.soma .sm-ver{display:none}}
  #start.soma .sm-rod .langs button{font-family:'VT323',monospace;font-size:clamp(15px,3vmin,22px);color:#cfc8e8;background:rgba(255,255,255,.05);border:1px solid #3d3468;border-radius:8px;padding:2px 10px;cursor:pointer}
  #start.soma .sm-rod .langs button.on{border-color:#3cc8be;color:#fff}
  #start.soma .sm-arte{position:absolute;inset:0;z-index:1}
  #start.soma canvas{width:100%;height:100%;display:block;image-rendering:pixelated;object-fit:cover}
  @media (max-aspect-ratio:1/1){#start.soma .sm-ver{display:none}}
  #start.soma .sm-ver{position:absolute;right:calc(14px + env(safe-area-inset-right));bottom:calc(10px + env(safe-area-inset-bottom));z-index:3;font-family:'VT323',monospace;color:#6f6890;font-size:clamp(13px,2.4vmin,18px);text-align:right}
  @media (max-aspect-ratio:1/1){#start.soma{grid-template-columns:1fr}#start.soma .sm-esq{justify-content:flex-end;background:linear-gradient(0deg,rgba(5,3,12,.96) 55%,rgba(5,3,12,0))}#start.soma .sm-lista button{width:100%}}
  @media (max-height:430px){#start.soma .sm-rod .sm-av{display:none}}
  /* v1.2: tela de slots (3 campanhas) dentro do próprio menu */
  #start.soma.slots .sm-rod .sm-av{display:none}
  #start.soma .sm-lista li.sm-slot{border-left:3px solid #3d3468;margin:.5vmin 0;padding:.2em 0 .2em .5em;width:min(100%,420px)}
  #start.soma .sm-lista li.sm-slot.ativo{border-left-color:#3cc8be}
  #start.soma .sm-sh{font-family:'VT323',monospace;color:#cfc8e8;font-size:clamp(15px,2.9vmin,22px);line-height:1.05;letter-spacing:.04em;padding:.1em .9em .2em}
  #start.soma .sm-sh b{display:block;font-weight:normal;color:#ffd94a;letter-spacing:.14em;font-size:1.2em}
  #start.soma .sm-sh span{display:block;white-space:normal;opacity:.85}
  #start.soma .sm-sh .av{color:#ff9a8a;opacity:1}
  #start.soma .sm-lista li.sm-slot button.io{flex:1 1 22%;font-size:clamp(14px,2.7vmin,22px)!important;opacity:.8}
  #start.soma .sm-lista li.sm-slot button{font-size:clamp(17px,3.4vmin,28px)!important;padding:.2em .9em!important}
  #start.soma .sm-lista li.sm-slot button.perigo{color:#ff9a8a}
  #start.soma.slots .sm-tit{display:none}
  #start.soma .sm-lista button.sm-dif{white-space:normal!important;padding-top:.22em!important;padding-bottom:.22em!important;font-size:clamp(19px,3.7vmin,32px)!important} #start.soma .sm-lista button.sm-dif small{line-height:1.05;font-size:max(.5em,13px);white-space:normal} #start.soma .sm-lista button.sm-dif.mau{color:#ff8a7a} #start.soma .sm-lista button.sm-dif.mau::before{background:linear-gradient(90deg,rgba(190,30,30,.6),rgba(190,30,30,.1))}
  #start.soma .sm-lista li.sm-slot{display:flex;flex-wrap:wrap;gap:0 .3em}
  #start.soma .sm-lista li.sm-slot .sm-sh{flex:1 0 100%}
  #start.soma .sm-lista li.sm-slot button{width:auto!important;flex:1 1 40%}
  #start.soma .sm-lista li.sm-slot button.on,#start.soma .sm-lista li.sm-slot button:hover{padding-left:.9em!important}
  /* v1.0: com CONTINUAR na lista o menu passava do fim da tela em 720p e 768p: linhas mais juntas e, se ainda faltar altura, rola */
  @media (min-aspect-ratio:1/1) and (min-height:501px){#start.soma .sm-esq{justify-content:safe center;gap:1.5vmin;overflow-y:auto;scrollbar-width:none;padding-top:3vmin;padding-bottom:2vmin}#start.soma .sm-tit{white-space:nowrap;font-size:clamp(34px,min(9vmin,5.2vw),84px)}#start.soma .sm-lista button{font-size:clamp(20px,4vmin,36px);line-height:1.05;padding:.3em .9em;white-space:nowrap}}
  @media (max-height:500px){#start.soma .sm-esq{justify-content:flex-start;overflow-y:auto;scrollbar-width:none;padding-top:max(10px,env(safe-area-inset-top));gap:1.4vmin}#start.soma .sm-tit{font-size:clamp(28px,11vmin,52px)}#start.soma .sm-lista button{font-size:clamp(18px,6vmin,26px);padding:.3em .8em}#start.soma .sm-rod .langs{margin-top:.3em}}
  #start.soma.juizo .sm-rod,#start.soma.juizo .sm-ver{display:none} #start.soma.juizo .sm-tit{color:#e8d8b8;text-shadow:1px 0 #8a1420,-1px 0 #4a3a10;animation:none;letter-spacing:.14em} #start.soma.juizo .sm-esq{gap:5vmin;background:linear-gradient(90deg,rgba(4,2,4,.97) 60%,rgba(4,2,4,0))} #start.soma.juizo .sm-lista button{color:#8a7f76} #start.soma.juizo .sm-lista button::before{background:linear-gradient(90deg,rgba(130,20,30,.6),rgba(130,20,30,.08))}
  @media (max-aspect-ratio:1/1) and (max-height:760px){#start.soma .sm-esq{overflow-y:auto;scrollbar-width:none;justify-content:flex-start;padding-top:30vh}}
  `; document.head.appendChild(css);
  const esq = document.createElement('div'); esq.className = 'sm-esq';
  const montaItens = () => { const itens = [];
  if (temSave()) itens.push(['cont', '▶ CONTINUAR', nomeSave()]);
  itens.push(['novo', 'NOVO JOGO'], ['cap', 'CAPÍTULOS'], ['club', E.net && E.net.pendente ? `🎪 ENTRAR NA SALA ${E.net.pendente}` : '🎪 CLUBEX ONLINE', E.clubexLiberado && E.clubexLiberado() ? (E.net && E.net.pendente ? 'convite de um amigo' : 'jogue com amigos') : 'libera ao zerar o jogo'], ['des', 'DESAFIOS'], ['opc', 'OPÇÕES'], ['ctl', 'COMO JOGAR']);
  return itens; };
  const itens = montaItens();
  let tela = 'menu', modoSlots = 'novo', conf = 0, pend = null;   // pend: a campanha nova esperando a dificuldade
  esq.innerHTML = `<h1 class="sm-tit">REGISTRO 1367<small>ARQUIVO PASSAREX</small></h1><ul class="sm-lista">${itens.map(([k, t, s]) => `<li><button type="button" data-k="${k}"${k === 'club' && !(E.clubexLiberado && E.clubexLiberado()) ? ' class="trava"' : ''}>${t}${s ? `<small>${s}</small>` : ''}</button></li>`).join('')}</ul>
    <div class="sm-rod"><div class="sm-av">⚠ Contém sustos, luzes piscando e sons altos. Recomendado 12+. Use fones.</div><div class="sm-lg"></div></div>`;
  st.appendChild(esq);
  // idioma e links legais: reaproveita os que já existem (e os handlers deles)
  const lg = esq.querySelector('.sm-lg'), langs = st.querySelector('p.langs'), legal = st.querySelector('p.legal');
  if (legal) { legal.style.display = 'block'; legal.className = 'sm-leg'; lg.appendChild(legal); }
  if (langs) { langs.style.display = 'flex'; langs.className = 'langs'; lg.appendChild(langs); }
  const arte = document.createElement('div'); arte.className = 'sm-arte'; const cv = document.createElement('canvas'); cv.width = 320; cv.height = 180; arte.appendChild(cv); st.insertBefore(arte, esq);
  const ver = document.createElement('div'); ver.className = 'sm-ver'; ver.innerHTML = 'Arquivo Passarex · ' + E.VERSAO + '<br>github.com/odavyyy/registro-1367'; st.appendChild(ver);

  let btns = [...esq.querySelectorAll('.sm-lista button')], sel = 0;
  const marca = i => { sel = (i + btns.length) % btns.length; btns.forEach((b, j) => b.classList.toggle('on', j === sel)); try { btns[sel].scrollIntoView({ block: 'nearest' }); } catch (e) {} };
  /* ---------- slots: cada campanha com cartão próprio; SOBRESCREVER só depois de uma confirmação explícita ---------- */
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const hms = t => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const dataTxt = t => { try { const d = new Date(t); return d.toLocaleDateString(window.I18N && I18N.lang === 'en' ? 'en-US' : 'pt-BR') + ' ' + d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }); } catch (e) { return ''; } };
  const slotsHTML = () => slots().map(c => {
    let corpo, aviso = '', bot;
    if (c.vazio) { corpo = '<span>vazio</span>'; bot = `<button type="button" data-k="sl:n:${c.n}">Nova campanha</button><button type="button" class="io" data-k="sl:i:${c.n}">Importar</button>`; }
    else {
      corpo = `<span>${c.cap ? 'Cap. ' + c.cap + '/' + c.total + ' · ' : ''}${esc(c.nome)}</span><span>Progresso ${c.pct}%</span><span>Penas ${c.penas}/3 · Pistas ${c.pistas}/3${c.t ? ' · ' + hms(c.t) : ''}</span><span>${esc(dataTxt(c.data))}</span>${c.ferro ? '<span class="av">⛓ ALMA DE FERRO</span>' : c.dif ? `<span>${c.dif}</span>` : ''}`;
      if (conf === c.n) { aviso = '<div class="sm-sh"><span class="av">Apagar esta campanha e começar do zero?</span></div>'; bot = `<button type="button" class="perigo" data-k="sl:y:${c.n}">Sim, sobrescrever</button><button type="button" data-k="sl:x:${c.n}">Cancelar</button>`; }
      else bot = `<button type="button" data-k="sl:c:${c.n}">Continuar</button><button type="button" data-k="sl:o:${c.n}">Sobrescrever</button><button type="button" class="io" data-k="sl:e:${c.n}">Exportar</button><button type="button" class="io" data-k="sl:i:${c.n}">Importar</button>`;
    }
    return `<li class="sm-slot${c.ativo ? ' ativo' : ''}" data-slot="${c.n}"><div class="sm-sh"><b>CAMPANHA ${c.n}</b>${corpo}</div>${aviso}${bot}</li>`;
  }).join('') + '<li><button type="button" data-k="sl:v">‹ VOLTAR</button></li>';
  // v1.7.0: toda campanha nova pergunta a dificuldade. Só começa (e só apaga a antiga) depois da escolha
  const difHTML = () => `<li class="sm-slot ativo"><div class="sm-sh"><b>EM QUAL DIFICULDADE?</b><span>Vale para a campanha inteira.</span></div></li>` + [...Object.entries(DIFS), ['ferro', { nome: '⛓ ALMA DE FERRO', info: 'O Pesadelo com uma vida só. Qualquer derrota apaga a campanha.' }]].map(([k, d]) => `<li><button type="button" class="sm-dif${k === 'pesadelo' || k === 'ferro' ? ' mau' : ''}" data-k="df:${k}">${d.nome}<small>${d.info}</small></button></li>`).join('') + '<li><button type="button" data-k="df:v">‹ VOLTAR</button></li>';
  const abreDif = (n, modo) => { pend = { n, modo }; tela = 'dif'; conf = 0; renderiza('df:normal'); };
  const renderiza = foco => {
    const ul = esq.querySelector('.sm-lista'), lib = E.clubexLiberado && E.clubexLiberado();
    st.classList.toggle('slots', tela === 'slots' || tela === 'dif'); st.classList.toggle('dif', tela === 'dif');
    ul.innerHTML = tela === 'dif' ? difHTML() : tela === 'slots' ? slotsHTML() : juizo() ? '<li><button type="button" data-k="jz:play">Dar Play</button></li><li><button type="button" data-k="jz:sair">Sair</button></li>' : montaItens().map(([k, t, sub]) => `<li><button type="button" data-k="${k}"${k === 'club' && !lib ? ' class="trava"' : ''}>${t}${sub ? `<small>${sub}</small>` : ''}</button></li>`).join('');
    btns = [...ul.querySelectorAll('button')]; liga();
    const i = foco ? btns.findIndex(b => b.dataset.k === foco) : -1; marca(i >= 0 ? i : 0);
    if (!raf) raf = requestAnimationFrame(quadro);
  };
  // v1.17.0: o menu do JUÍZO FINAL (E.juizoNoMenu, main.js). Mesma fita, mesma letra, mesmo lugar: só que ele não está mais no desenho, e quase nada responde
  const juizo = () => { const on = !!E.juizoNoMenu, h = esq.querySelector('.sm-tit'); st.classList.toggle('juizo', on); if (h.dataset.j !== (on ? '1' : '0')) { h.dataset.j = on ? '1' : '0'; h.innerHTML = on ? 'JUÍZO FINAL' : 'REGISTRO 1367<small>ARQUIVO PASSAREX</small>'; } return on; };
  const abreSlots = modo => {
    tela = 'slots'; modoSlots = modo; conf = 0;
    const l = slots(), alvo = modo === 'cont' ? (l.find(c => c.ativo && !c.vazio) || l.find(c => !c.vazio)) : (l.find(c => c.vazio) || l.find(c => c.ativo) || l[0]);
    renderiza(alvo ? (alvo.vazio ? 'sl:n:' : 'sl:c:') + alvo.n : null);
  };
  E.somaSlots = abreSlots;
  const acaoSlot = k => {
    const [, a, n] = k.split(':'), num = +n;
    if (a === 'v') { tela = 'menu'; conf = 0; renderiza(); }
    else if (a === 'c') escolhe(num, 'cont');
    else if (a === 'e') E.saveExporta(num); else if (a === 'i') E.saveImporta(num);   // saveio.js
    else if (a === 'n') abreDif(num, 'novo');
    else if (a === 'o') { conf = num; renderiza('sl:x:' + num); }   // o foco cai em CANCELAR: dois Enter seguidos nunca apagam nada
    else if (a === 'x') { conf = 0; renderiza('sl:o:' + num); }
    else if (a === 'y') { if (conf !== num) return; abreDif(num, 'sobrescrever'); }
  };
  const acao = k => {
    if (k === 'jz:play') return E.juizoPlay(); if (k === 'jz:sair') return E.juizoSair();
    if (k.startsWith('df:')) { const d = k.slice(3), p = pend; pend = null; if (d === 'v' || !p) return abreSlots('novo'); if (!escolhe(p.n, p.modo, d)) abreSlots('novo'); return; }
    if (k.startsWith('sl:')) return acaoSlot(k);
    if (k === 'cont') { if (slots) abreSlots('cont'); else continuar(); } else if (k === 'novo') { if (slots) abreSlots('novo'); else novo(); }
    else if (k === 'club') { if (E.clubexLiberado && E.clubexLiberado()) E.clubexEntrar(); else entra('clubex'); }
    else entra({ cap: 'capitulos', des: 'desafios', opc: 'opcoes', ctl: 'controles' }[k] || 'capitulos');
  };
  const liga = () => { btns.forEach((b, i) => { b.addEventListener('mouseenter', () => marca(i)); b.addEventListener('click', e => { e.stopPropagation(); marca(i); acao(b.dataset.k); }, true); }); };
  liga(); marca(0);
  // ao voltar pra cá (sair do jogo, VOLTAR do menu) a lista é refeita: o CONTINUAR aparece se agora existe um save
  E.somaAtualiza = () => { tela = 'menu'; conf = 0; juizo(); renderiza(); };
  addEventListener('keydown', e => {
    if (st.classList.contains('hidden') || !st.isConnected || e.target.tagName === 'INPUT') return;
    if (e.code === 'ArrowDown' || e.code === 'KeyS') { e.preventDefault(); marca(sel + 1); }
    else if (e.code === 'ArrowUp' || e.code === 'KeyW') { e.preventDefault(); marca(sel - 1); }
    else if (e.code === 'Enter' || e.code === 'Space') { e.preventDefault(); if (e.repeat && tela !== 'menu') return; if (btns[sel]) acao(btns[sel].dataset.k); }
    else if (e.code === 'Escape' && tela === 'dif') { e.preventDefault(); acao('df:v'); }
    else if (e.code === 'Escape' && tela === 'slots') { e.preventDefault(); if (conf) acaoSlot('sl:x:' + conf); else acaoSlot('sl:v'); }
  });

  /* ---------- arte: noite, lua, árvore de natal e o Passarex, com chiado de fita VHS ---------- */
  const g = cv.getContext('2d'), W = 320, H = 180, estr = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H * .6, Math.random() * 6]);
  let t0 = performance.now(), raf = 0;
  const luz = ['#ff4a62', '#ffd94a', '#4ad0ff', '#7dff8a'];
  new MutationObserver(() => { if (!st.classList.contains('hidden') && !raf) raf = requestAnimationFrame(quadro); }).observe(st, { attributes: true, attributeFilter: ['class'] });
  function quadro(now) {
    if (st.classList.contains('hidden') || !st.isConnected) { raf = 0; return; }
    raf = requestAnimationFrame(quadro); const t = (now - t0) / 1000;
    if (st.classList.contains('juizo')) return quadroJuizo(t);
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#07030f'); gr.addColorStop(.6, '#2a1250'); gr.addColorStop(1, '#4a1f58'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (const s of estr) { g.fillStyle = (Math.sin(t * 2 + s[2]) > .2) ? '#fff' : '#6a5a98'; g.fillRect(s[0] | 0, s[1] | 0, 1, 1); }
    g.fillStyle = '#f2e9c4'; g.beginPath(); g.arc(238, 48, 21, 0, 6.3); g.fill(); g.fillStyle = '#d6cc9f'; g.fillRect(230, 40, 5, 4); g.fillRect(244, 55, 6, 4); g.fillRect(236, 58, 3, 3);
    g.fillStyle = '#12082a'; g.beginPath(); g.moveTo(0, 140); for (let x = 0; x <= W; x += 20) g.lineTo(x, 128 + Math.sin(x * .05) * 8); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    g.fillStyle = '#0a0518'; g.beginPath(); g.moveTo(0, 156); for (let x = 0; x <= W; x += 16) g.lineTo(x, 150 + Math.sin(x * .09 + 1) * 5); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    // árvore de natal (só na temporada: a opção pode mudar com a tela aberta)
    const tx = natalLigado(E.OPT) ? 262 : -900, ty = 150; g.fillStyle = '#06210f'; for (let i = 0; i < 4; i++) { const w = 12 + i * 11, y = ty - 62 + i * 15; g.beginPath(); g.moveTo(tx, y - 18); g.lineTo(tx - w, y + 8); g.lineTo(tx + w, y + 8); g.fill(); }
    for (let i = 0; i < 16; i++) { const a = i * 2.4, yy = ty - 62 + (i * 4.2) % 52, xx = tx + Math.sin(a) * (4 + yy % 20 * .5); g.fillStyle = luz[i % 4]; g.globalAlpha = .45 + .55 * Math.abs(Math.sin(t * 2.2 + i)); g.fillRect(xx | 0, yy | 0, 2, 2); } g.globalAlpha = 1;
    // Passarex (silhueta) com olho vermelho e balanço lento
    const bx = 120 + Math.sin(t * .7) * 3, by = 100 + Math.sin(t * 1.3) * 2; g.fillStyle = '#05020c';
    g.beginPath(); g.ellipse(bx, by + 8, 34, 28, 0, 0, 6.3); g.fill(); g.beginPath(); g.ellipse(bx + 26, by - 22, 17, 16, 0, 0, 6.3); g.fill();
    g.beginPath(); g.moveTo(bx + 40, by - 24); g.lineTo(bx + 64, by - 17); g.lineTo(bx + 40, by - 12); g.fill();
    g.beginPath(); g.moveTo(bx - 28, by + 2); g.lineTo(bx - 72, by - 18 + Math.sin(t * 2) * 5); g.lineTo(bx - 34, by + 26); g.fill();
    g.fillRect(bx - 10, by + 32, 3, 18); g.fillRect(bx + 8, by + 32, 3, 18);
    g.fillStyle = Math.sin(t * 5) > .92 ? '#05020c' : '#ff2a3a'; g.fillRect(bx + 29, by - 27, 4, 4);
    // chiado: faixas deslocadas de vez em quando + linhas de varredura
    if (Math.sin(t * 1.7) > .93 || (t % 6) < .12) { const y = (Math.random() * H) | 0, h = 6 + (Math.random() * 18 | 0), d = (Math.random() * 14 - 7) | 0; g.drawImage(cv, 0, y, W, h, d, y, W, h); }
    g.fillStyle = 'rgba(0,0,0,.18)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1);
    const vg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.65)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  // a mesma noite, a mesma lua, os mesmos morros. O pássaro não está. No lugar dele tem uma cartola, e a lua está olhando
  function quadroJuizo(t) {
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#040203'); gr.addColorStop(.6, '#1c0a0e'); gr.addColorStop(1, '#34121a'); g.fillStyle = gr; g.fillRect(0, 0, W, H); for (const s of estr) if (s[2] < 1.2) { g.fillStyle = '#5a4a48'; g.fillRect(s[0] | 0, s[1] | 0, 1, 1); }
    g.fillStyle = '#c8962a'; g.beginPath(); g.arc(238, 48, 21, 0, 6.3); g.fill(); g.fillStyle = '#8a6418'; g.fillRect(222, 40, 12, 2); g.fillRect(243, 40, 12, 2); const pk = t % 9 > 8.8; g.fillStyle = '#120608'; if (!pk) { g.fillRect(224, 43, 10, 5); g.fillRect(243, 43, 10, 5); g.fillStyle = '#f4ecd8'; const ox = Math.round(Math.sin(t * .23) * 3); g.fillRect(228 + ox, 44, 3, 3); g.fillRect(247 + ox, 44, 3, 3); } else { g.fillRect(224, 45, 10, 1); g.fillRect(243, 45, 10, 1); } g.fillStyle = '#6a4210'; g.fillRect(231, 59, 14, 1);
    g.fillStyle = '#0e0508'; g.beginPath(); g.moveTo(0, 140); for (let x = 0; x <= W; x += 20) g.lineTo(x, 128 + Math.sin(x * .05) * 8); g.lineTo(W, H); g.lineTo(0, H); g.fill(); g.fillStyle = '#060203'; g.beginPath(); g.moveTo(0, 156); for (let x = 0; x <= W; x += 16) g.lineTo(x, 150 + Math.sin(x * .09 + 1) * 5); g.lineTo(W, H); g.lineTo(0, H); g.fill();
    const bx = 206, by = 118 + Math.round(Math.sin(t * .6) * 1.5); g.fillStyle = '#020102'; g.fillRect(bx - 34, by, 68, 5); g.fillRect(bx - 21, by - 41, 42, 42); g.fillRect(bx - 23, by - 43, 46, 5); g.fillStyle = '#5a1018'; g.fillRect(bx - 21, by - 9, 42, 7);   // a cartola, sem ninguém embaixo
    for (const s of [-1, 1]) { const x = bx + s * 52, y = by + 6 + Math.round(Math.sin(t * .8 + s) * 3); g.fillStyle = '#5a4210'; g.fillRect(x - 8, y, 16, 14); for (let k = 0; k < 4; k++) g.fillRect(x - 8 + k * 4 + (k > 1 ? 1 : 0), y - 9 + Math.abs(k - 1.5) * 2 | 0, 3, 11); g.fillRect(x - s * 12 - 2, y + 3, 5, 4); g.fillStyle = '#6a645c'; g.fillRect(x - 7, y + 14, 14, 4); }
    g.fillStyle = 'rgba(0,0,0,.22)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1); const vg = g.createRadialGradient(W / 2, H / 2, 40, W / 2, H / 2, 200); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.8)'); g.fillStyle = vg; g.fillRect(0, 0, W, H);
  }
  raf = requestAnimationFrame(quadro);
}
