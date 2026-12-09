// Menu novo: uma tela só. À esquerda os botões grandes e as abas; à direita o conteúdo.
// Nada de entrar e sair de telas: opções, capítulos, controles e créditos abrem ali mesmo.
import { DIFS, fmt } from './desafio.js';
const $ = id => document.getElementById(id);
const PREF = 'registro1367-telacheia';

export function instalarMenu(E, api) {
  const { state, OPT } = api;
  const css = document.createElement('style');
  css.textContent = `
  #menu.overlay,#pause.overlay{position:fixed;display:block;padding:0;overflow:hidden;background:rgba(7,5,14,.93);z-index:30;cursor:default;text-align:left}
  #menu.overlay.hidden,#pause.overlay.hidden{display:none}
  #menu>:not(.hub),#pause>:not(.hub){display:none!important}
  .hub{position:absolute;inset:0;display:grid;grid-template-columns:minmax(210px,300px) 1fr;font-family:'VT323',monospace;color:#f4efdc;font-size:clamp(17px,2.8vmin,22px)}
  .hub *{box-sizing:border-box;touch-action:pan-y}
  .hub .lado{display:flex;flex-direction:column;gap:8px;padding:14px 12px calc(14px + env(safe-area-inset-bottom)) calc(12px + env(safe-area-inset-left));background:#120e22;border-right:2px solid #2e2650;overflow-y:auto;min-height:0}
  .hub .lado>*{flex-shrink:0}
  .hub .titulo{font-size:clamp(26px,5vmin,40px);color:#ff8f6a;line-height:1;margin:0 0 6px}
  .hub .titulo small{display:block;font-size:.45em;color:#a99fd0}
  .hub button,.hub .mlink{font:inherit;color:#f4efdc;cursor:pointer;border-radius:10px;border:2px solid #3d3468;background:#1d1836;padding:9px 14px;min-height:46px;text-align:left;text-decoration:none;line-height:1.1;margin:0;width:auto;letter-spacing:0}
  .hub button:hover,.hub .mlink:hover,.hub .foco{border-color:#ffd94a;outline:none}
  .hub #mCont,.hub #mNew,.hub #pCont{width:100%;text-align:center;font-size:1.3em;min-height:56px}
  .hub #mCont,.hub #pCont{background:#ffd94a;border-color:#ffd94a;color:#191200}
  .hub #mCont.hidden{display:none}
  .hub #mCont small,.hub #mNew small{display:block;font-size:.62em}
  .hub #mNew{border-color:#ffd94a;color:#ffd94a}
  .hub #pMenu{width:100%;text-align:center;margin-top:auto;border-color:#7a3a4a;color:#ffb4a8}
  .hub .abas{display:flex;flex-direction:column;gap:6px;margin-top:6px}
  .hub .abas button{background:transparent;border-color:transparent}
  .hub .abas button:hover,.hub .abas .foco{border-color:#ffd94a}
  .hub .abas button.sel{background:#2f2757;border-color:#8a7ad0;color:#ffd94a}
  .hub .abas button.sel:before{content:'▶ '}
  .hub .conteudo{min-height:0;min-width:0;overflow-y:auto;padding:18px clamp(12px,3vw,40px) 40px}
  .hub .pg{max-width:720px;display:flex;flex-direction:column;gap:10px}
  .hub .pg[hidden]{display:none}
  .hub h2{font-weight:400;font-size:1.6em;margin:0 0 4px;color:#ffd94a}
  .hub h3{font-weight:400;color:#ff8f6a;margin:12px 0 0;font-size:1.15em}
  .hub p{margin:0;line-height:1.2}
  .hub .linha{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;background:#161229;border:2px solid #2e2650;border-radius:10px;padding:8px 12px;min-height:58px}
  .hub .linha>span:first-child{flex:1 1 150px}
  .hub .linha span small{display:block;color:#a99fd0;font-size:.82em}
  .hub .escolha{display:flex;gap:6px;flex-wrap:wrap}
  .hub .escolha button{min-width:62px;text-align:center;min-height:42px;padding:6px 12px}
  .hub .escolha button.sel{background:#ffd94a;border-color:#ffd94a;color:#191200}
  .hub .passo{display:flex;align-items:center;gap:8px}
  .hub .passo button{width:48px;text-align:center;font-size:1.3em;padding:0}
  .hub .passo i{display:flex;gap:2px;font-style:normal}
  .hub .passo i b{width:9px;height:24px;background:#332c58;border-radius:2px} .hub .passo i b.on{background:#ffd94a}
  .hub .passo output{min-width:3.6em;text-align:center}
  .hub .grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}
  .hub .grade>*{text-align:center;display:flex;align-items:center;justify-content:center}
  .hub #faseList{width:auto;max-width:none;max-height:none;overflow:visible}
  .hub .listaCred b{font-weight:400;color:#ff8f6a} .hub .listaCred p{margin:.35em 0}
  .hub a{color:#ffd94a}
  .hub kbd{font:inherit;background:#f4efdc;color:#111;border-radius:5px;padding:0 7px}
  .hub .teclas{display:grid;grid-template-columns:auto 1fr;gap:6px 12px;align-items:center} .hub .teclas kbd{justify-self:start;white-space:nowrap}
  body.menuAberto #fsBtn{display:none}
  #radioP,#conqP{position:fixed!important;z-index:47!important;justify-content:flex-start;padding:16px 12px 0;overflow-y:auto}
  #conqP,#radioP:not(.bg):not(.hidden){background:#07050e}
  #radioP>*,#conqP>*{flex-shrink:0}
  #conqP .grid3{max-height:none;overflow:visible}
  #conqP .grid3 .c{font-size:clamp(15px,2.8vmin,21px)}
  #conqP .back,#radioP .rbtns{position:sticky;bottom:0;margin:0;background:#07050e}
  #conqP .back{background:#ffd94a;color:#191200;border:0;margin:8px 0 10px}
  @media (max-width:620px){.hub{grid-template-columns:1fr;grid-template-rows:auto 1fr}.hub .lado{border-right:0;border-bottom:2px solid #2e2650;max-height:55vh}.hub .abas{flex-direction:row;flex-wrap:wrap}.hub #pMenu{margin-top:4px}}
  @media (max-height:460px){.hub{grid-template-columns:minmax(190px,230px) 1fr;font-size:16px}.hub .lado{gap:5px;padding-top:8px}.hub .titulo{font-size:22px}.hub .titulo small{display:none}.hub button,.hub .mlink{min-height:36px;padding:5px 10px}.hub #mCont,.hub #mNew,.hub #pCont{min-height:42px}.hub .abas{display:grid;grid-template-columns:1fr 1fr;gap:4px}.hub .abas button{padding:4px 6px}.hub .abas button.sel:before{content:''}.hub .linha{min-height:46px;padding:5px 10px}}`;
  document.head.appendChild(css);

  const el = (tag, cls, html) => { const d = document.createElement(tag); if (cls) d.className = cls; if (html !== undefined) d.innerHTML = html; return d; };
  const conteudo = el('div', 'conteudo');
  const pg = {}; for (const k of ['inicio', 'capitulos', 'desafios', 'clubex', 'opcoes', 'controles', 'mais', 'creditos']) { pg[k] = el('div', 'pg'); pg[k].hidden = true; conteudo.appendChild(pg[k]); }

  /* ---------- início ---------- */
  pg.inicio.innerHTML = `<h2>Bem-vindo à fita</h2><p>Escolha <b style="color:#ffd94a;font-weight:400">CONTINUAR</b> ou <b style="color:#ffd94a;font-weight:400">NOVO JOGO</b> ao lado. O jogo salva sozinho.</p>
    <p style="color:#a99fd0">Use fones de ouvido. Versão alfa, atualizada quase todo dia.</p>
    ${E.net && E.net.pendente ? `<div class="grade"><button data-cx="conv" style="background:#ffd94a;color:#191200;border-color:#ffd94a">🎪 CONVITE PRO CLUBEX · sala ${E.net.pendente}</button></div>` : ''}
    <div class="grade"><a class="mlink" href="https://www.instagram.com/odavyyy1/" target="_blank" rel="noopener">▶ SEGUE O @odavyyy1</a><a class="mlink" href="https://youtu.be/6tqPn_Aw5b8" target="_blank" rel="noopener">▶ TRAILER NO YOUTUBE</a></div>`;
  pg.inicio.addEventListener('click', e => { const b = e.target.closest('[data-cx=conv]'); if (!b) return; e.stopPropagation(); if (E.clubexLiberado()) E.clubexEntrar(E.net.pendente); else { b.textContent = '🔒 Zere o jogo (ou código 1367 em Capítulos) pra entrar'; } });
  /* ---------- capítulos: a mesma lista de antes, agora aqui dentro ---------- */
  pg.capitulos.append(el('h2', '', 'Capítulos'), el('p', '', 'Jogue de novo qualquer capítulo que você já alcançou. Não mexe no seu save.'), $('faseList'), $('codigoBox'));

  /* ---------- opções: tudo muda na hora, sem sair da tela ---------- */
  const cheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const passo = (k, nome, min, max, d, txt, ajuda = '') => `<div class="linha"><span>${nome}${ajuda ? `<small>${ajuda}</small>` : ''}</span><span class="passo"><button data-k="${k}" data-d="${-d}" aria-label="menos">−</button><i>${Array.from({ length: 10 }, (_, i) => `<b class="${OPT[k] - min > (i + .5) * (max - min) / 10 ? 'on' : ''}"></b>`).join('')}</i><output>${txt}</output><button data-k="${k}" data-d="${d}" aria-label="mais">+</button></span></div>`;
  const escolha = (k, nome, lista, atual, ajuda = '') => `<div class="linha"><span>${nome}${ajuda ? `<small>${ajuda}</small>` : ''}</span><span class="escolha">${lista.map(([v, t]) => `<button data-e="${k}" data-v="${v}" class="${String(atual) === String(v) ? 'sel' : ''}">${t}</button>`).join('')}</span></div>`;
  const LIMITES = { vol: [0, 1], music: [0, 1], sens: [.4, 2] };
  function opcoes() {
    const pct = v => Math.round(v * 100) + '%';
    pg.opcoes.innerHTML = `<h2>Opções</h2>
      <h3>Tela</h3>
      ${escolha('cheia', 'Tela cheia', [[1, 'LIGADA'], [0, 'DESLIGADA']], cheia() ? 1 : 0, E.isTouch ? 'Fica ligada até você desligar aqui.' : 'Tecla G. Se o Esc tirar, CONTINUAR volta sozinho.')}
      ${escolha('cam', 'Câmera', [[0, '1ª PESSOA'], [1, 'POR TRÁS'], [2, 'DE FRENTE']], (OPT.cam | 0) % 3)}
      ${passo('sens', 'Sensibilidade da câmera', .4, 2, .2, OPT.sens.toFixed(1) + 'x')}
      ${escolha('grafico', 'Gráficos', [['real', 'REALISTA'], ['fita', 'FITA PS1']], OPT.grafico === 'fita' ? 'fita' : 'real', 'Se travar, use FITA PS1.')}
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
    if (campo === 'grafico') { OPT.grafico = v; E.salvarOpt(); E.grafico.aplica(); }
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
    const livre = !!(E.META && E.META.zerou), rec = E.sr.rec(), atualD = E.difId();
    const nomes = E.CAPS ? Object.fromEntries(E.CAPS.map(c => [c.fase || c.id, c.nome])) : {};
    pg.desafios.innerHTML = `<h2>Desafios</h2><h3>Modo speedrun</h3>
      ${escolha('speedrun', 'Cronômetro na tela', [[1, 'LIGADO'], [0, 'DESLIGADO']], OPT.speedrun ? 1 : 0, 'Não conta pausa. Recorde do jogo inteiro: comece em NOVO JOGO.')}
      <h3>Dificuldade</h3>${livre ? '' : '<p>🔒 Zere o jogo para liberar. (Código 1367 em Capítulos também libera.)</p>'}
      ${Object.entries(DIFS).map(([id, d]) => `<div class="linha"><span>${d.nome}<small>${d.info}</small></span><span class="escolha"><button data-dif="${id}" class="${atualD === id ? 'sel' : ''}" ${livre || id === 'normal' ? '' : 'disabled style="opacity:.4"'}>${atualD === id ? 'EM USO' : 'ESCOLHER'}</button></span></div>`).join('')}
      <h3>Recordes do jogo inteiro</h3>${rec.jogo.length ? rec.jogo.slice(0, 5).map((r, i) => `<p>${i + 1}º · ${fmt(r.t)} · ${(DIFS[r.dif] || DIFS.normal).nome} · ${r.data}</p>`).join('') : '<p>Nenhum ainda.</p>'}
      <h3>Melhores tempos por capítulo</h3>${Object.keys(rec.cap).length ? Object.entries(rec.cap).map(([k, t]) => `<p>${E.nomeFase(k)}: ${fmt(t)}</p>`).join('') : '<p>Nenhum ainda.</p>'}`;
  }
  pg.desafios.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return; e.stopPropagation();
    if (b.dataset.e === 'speedrun') OPT.speedrun = b.dataset.v === '1';
    if (b.dataset.dif) OPT.dif = b.dataset.dif;
    E.salvarOpt(); const sc = conteudo.scrollTop; desafios(); conteudo.scrollTop = sc;
  });

  /* ---------- clubex: o hub multiplayer (v2.14) ---------- */
  function clubex() {
    const N = E.net, D = N.dados, st = D.stats, livre = E.clubexLiberado(), convite = N.pendente;
    const q = (k, rot) => st[k] ? `<p>${rot}: <b style="color:#ffd94a;font-weight:400">${typeof st[k] === 'number' && k.includes('melhor') ? st[k].toFixed(2) + 's' : st[k]}</b></p>` : '';
    pg.clubex.innerHTML = `<h2>🎪 Clubex</h2>
      <p>O pós-game multiplayer: salas com os amigos, parkour, pega-pega, esconde-esconde, piso instável, batalha de goiabas, sinuca, emotes, chat e passeio pelas fases antigas.</p>
      ${livre ? `<div class="grade"><button data-cx="entrar" style="background:#ffd94a;color:#191200;border-color:#ffd94a">▶ ENTRAR NO CLUBEX</button></div>
      <h3>Entrar na sala de um amigo</h3><div class="linha"><span>Código da sala<small>quem criou a sala passa o código ou o link</small></span><span class="escolha"><input id="cxMenuCod" maxlength="6" value="${convite || ''}" placeholder="ABC123" style="font:inherit;text-transform:uppercase;width:7em;background:#120e22;color:#fff;border:2px solid #3d3468;border-radius:8px;padding:6px"><button data-cx="sala">ENTRAR</button></span></div>
      <p style="color:#a99fd0">Seu código de amigo: <b style="color:#ffd94a;font-weight:400;letter-spacing:.12em">${D.code}</b>. Dentro do Clubex, aperte <kbd>M</kbd> para convidar e ver amigos online.</p>`
      : `<p>🔒 Zere o jogo para liberar o Clubex. (O código <b>1367</b> em Capítulos também libera.)</p>`}
      <h3>Suas estatísticas</h3>${q('fichas', '🎟 Fichas do Clubex')}${q('race0.melhor', 'Parkour Fácil · melhor tempo')}${q('race1.melhor', 'Parkour Médio · melhor tempo')}${q('race2.melhor', 'Parkour Difícil · melhor tempo')}${q('race.chegadas', 'Chegadas no parkour')}${q('pvp.abates', 'Abates na batalha de goiabas')}${q('pvp.vitorias', 'Vitórias nas goiabas')}${q('pega.vitorias', 'Vitórias no pega-pega')}${q('esconde.vitorias', 'Vitórias no esconde-esconde')}${q('piso.vitorias', 'Vitórias no piso instável')}${q('sinuca.vitorias', 'Vitórias na sinuca online')}${q('sinuca.vitorias_bot', 'Vitórias na sinuca contra o BOT')}${q('segredos', 'Segredos achados')}${Object.keys(st).length ? '' : '<p>Nada ainda. Vá jogar!</p>'}
      <p style="color:#a99fd0">Controles no Clubex: <kbd>Espaço</kbd> pula · <kbd>Enter</kbd> chat · <kbd>X</kbd> emotes · <kbd>M</kbd> sala/amigos · <kbd>Z</kbd> cumprimentar · <kbd>F</kbd> / clique atira (goiabas) · <kbd>Q</kbd> troca de goiaba.</p>`;
  }
  pg.clubex.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation();
    if (b.dataset.cx === 'entrar') E.clubexEntrar();
    if (b.dataset.cx === 'sala') { const v = pg.clubex.querySelector('#cxMenuCod').value; if (v.trim()) E.clubexEntrar(v); }
  });
  pg.clubex.addEventListener('keydown', e => e.stopPropagation());

  /* ---------- controles ---------- */
  const teclas = l => `<div class="teclas">${l.map(([t, d]) => `<kbd>${t}</kbd><span>${d}</span>`).join('')}</div>`;
  const pc = [['W A S D', 'andar'], ['Mouse', 'olhar'], ['E', 'interagir e passar diálogo'], ['Shift', 'correr'], ['H', 'dica'], ['P', 'pausar sem sair da tela cheia'], ['O', 'modo foto'], ['G', 'tela cheia'], ['Tab', 'mochila'], ['V', 'trocar a câmera']];
  const cel = [['Esquerda', 'joystick: andar'], ['Direita', 'arrastar: olhar'], ['Mão', 'interagir'], ['Boneco', 'correr'], ['Lâmpada', 'dica'], ['❚❚', 'menu']];
  const luta = [...document.querySelectorAll('#how .cols>div')].pop();
  pg.controles.innerHTML = `<h2>Como jogar</h2><h3>${E.isTouch ? 'No celular' : 'No computador'}</h3>${teclas(E.isTouch ? cel : pc)}<h3>Na luta</h3>${luta ? [...luta.querySelectorAll('p')].map(p => `<p>${p.innerHTML}</p>`).join('') : ''}<p style="color:#a99fd0">O objetivo de cada parte aparece no canto de cima. Perdido? Peça uma dica.</p>`;

  /* ---------- conquistas, rádio e o resto ---------- */
  pg.mais.innerHTML = `<h2>Mais</h2><div class="grade"><button data-a="conq">🏆 CONQUISTAS</button><button data-a="radio">♪ RÁDIO CLUBEX FM</button><a class="mlink" href="https://github.com/odavyyy/registro-1367/issues/new?template=bug.yml" target="_blank" rel="noopener">RELATAR UM BUG</a><a class="mlink" href="https://youtu.be/6tqPn_Aw5b8" target="_blank" rel="noopener">▶ TRAILER</a><a class="mlink" href="https://www.instagram.com/odavyyy1/" target="_blank" rel="noopener">▶ SEGUE O @odavyyy1</a></div>`;
  pg.mais.addEventListener('click', e => { const a = e.target.dataset.a; if (a === 'conq') E.abrirConquistas(); if (a === 'radio') E.radio(); });
  pg.creditos.append(...[...$('cred').children].filter(c => !c.classList.contains('back')));

  /* ---------- as duas telas ---------- */
  let atual = 'inicio', dono = null; const navs = [];
  function aba(k) {
    if (k === 'personagem') return E.abrirSkins();
    if (k === 'foto') return E.modoFoto();
    if (k === 'desafios') desafios();
    if (k === 'clubex') clubex();
    atual = k; for (const n in pg) pg[n].hidden = n !== k;
    navs.forEach(n => n.querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.p === k)));
    if (k === 'opcoes') opcoes();
    if (k === 'capitulos') E.buildFases();
    conteudo.scrollTop = 0;
  }
  function monta(id, titulo, topo, abas, rodape = []) {
    const hub = el('div', 'hub'), lado = el('div', 'lado'), nav = el('div', 'abas', abas.map(([k, t]) => `<button type="button" data-p="${k}">${t}</button>`).join(''));
    lado.append(el('div', 'titulo', titulo), ...topo.map($), nav, ...rodape.map($)); hub.appendChild(lado); $(id).appendChild(hub); navs.push(nav);
    nav.addEventListener('click', e => { e.stopPropagation(); const b = e.target.closest('[data-p]'); if (b) aba(b.dataset.p); });
    return hub;
  }
  $('pCont').textContent = '▶ CONTINUAR'; $('pMenu').textContent = 'SALVAR E SAIR PRO MENU';
  const hubs = {
    menu: monta('menu', 'REGISTRO 1367<small>Arquivo Passarex</small>', ['mCont', 'mNew'], [['inicio', 'Início'], ['capitulos', 'Capítulos'], ['desafios', 'Desafios'], ['clubex', '🎪 Clubex'], ['personagem', 'Personagem'], ['opcoes', 'Opções'], ['controles', 'Como jogar'], ['mais', 'Mais'], ['creditos', 'Créditos']]),
    pause: monta('pause', `PAUSADO<small>${E.isTouch ? 'o jogo está parado' : 'P volta pro jogo'}</small>`, ['pCont'], [['opcoes', 'Opções'], ['foto', '📷 Modo foto'], ['desafios', 'Desafios'], ['controles', 'Como jogar'], ['personagem', 'Personagem'], ['mais', 'Mais']], ['pMenu']),
  };
  let pausouEm = 0;
  function olha() {
    const novo = !$('pause').classList.contains('hidden') ? 'pause' : !$('menu').classList.contains('hidden') ? 'menu' : null;
    document.body.classList.toggle('menuAberto', !!novo);
    if (novo === dono) return; dono = novo; if (!novo) return;
    if (novo === 'pause') pausouEm = performance.now();
    hubs[novo].appendChild(conteudo); aba(novo === 'pause' ? 'opcoes' : 'inicio');
  }
  for (const id of ['menu', 'pause']) new MutationObserver(olha).observe($(id), { attributes: true, attributeFilter: ['class'] });
  for (const id of ['menu', 'pause', 'radioP', 'conqP']) if ($(id)) document.body.appendChild($(id));   // ocupam a tela toda, sem as faixas pretas
  olha();

  /* ---------- tela cheia que volta sozinha + P pra pausar ---------- */
  const quer = () => { try { return localStorage.getItem(PREF) === '1'; } catch (e) { return false; } };
  document.addEventListener('click', e => { if (quer() && !cheia() && e.target.closest('#pCont,#mCont,#mNew,#start,#faseList [data-c]') && !e.target.closest('.langs,.legal')) E.telaCheia(); }, true);
  addEventListener('keydown', e => {
    if (e.code !== 'KeyP' || e.repeat || e.target.tagName === 'INPUT' || !state.started || state.ended || state.painting) return;
    if (!$('pause').classList.contains('hidden')) { if (performance.now() - pausouEm > 250) $('pCont').click(); }
    else if (!state.paused) api.pausar();
  });
}
