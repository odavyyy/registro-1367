import { instalarMenu } from './menu.js';
import { listaHTML, abrirCreditos } from './creditos.js';
// Interface: menus, tela cheia, ícones em pixel art e editor dos controles de toque.
const $ = id => document.getElementById(id);

/* ---------- ícones em pixel art (11x11), desenhados aqui: nada de emoji nos controles ---------- */
const ART = {
  mao: ['....#......', '..#.#.#....', '..#.#.#.#..', '..#.#.#.#..', '..#######..', '#.#######..', '#########..', '.########..', '..######...', '...#####...', '...#####...'],
  dica: ['...####....', '..#oooo#...', '.#oo..oo#..', '.#o.oooo#..', '.#oooooo#..', '..#oooo#...', '...#oo#....', '...####....', '...#..#....', '...####....', '....##.....'],
  correr: ['......##...', '......##...', '....###....', '...#.##.#..', '..#..###...', '.....##....', '....##.#...', '..###..#...', '.#.....#...', '#.......#..', '........##.'],
  camera: ['...........', '...###.....', '.#########.', '.#...#####.', '.#.#.#ooo#.', '.#...#ooo#.', '.####o...#.', '.####ooo##.', '.#########.', '...........', '...........'],
  mochila: ['....###....', '...#...#...', '..#######..', '.#########.', '.##ooooo##.', '.##o###o##.', '.##ooooo##.', '.#########.', '.##.###.##.', '.#########.', '..#######..'],
  pausa: ['...........', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '..###.###..', '...........'],
  bone: ['...........', '....####...', '..########.', '.####oo###.', '.###oooo##.', '.##########', '###########', '###########', '##.........', '...........', '...........'],
  pata: ['...........', '..##...##..', '..##...##..', '##.......##', '##..###..##', '...#####...', '..#######..', '.#########.', '.####.####.', '..##...##..', '...........'],
  marcha: ['....###....', '.##.###.##.', '.#########.', '..###.###..', '###.....###', '###.....###', '###.....###', '..###.###..', '.#########.', '.##.###.##.', '....###....'],
  troca: ['...........', '.......#...', '.########..', '.#########.', '.......#...', '...........', '...#.......', '.#########.', '..########.', '...#.......', '...........'],
  tela: ['####...####', '#.........#', '#.........#', '#.........#', '...........', '...........', '...........', '#.........#', '#.........#', '#.........#', '####...####'],
};
const CACHE = {};
export function icone(nome, cor = '#ffe9a8') {
  const k = nome + cor; if (CACHE[k]) return CACHE[k];
  const c = document.createElement('canvas'); c.width = c.height = 13; const g = c.getContext('2d');
  const px = (x, y, w) => ART[nome].forEach((l, j) => [...l].forEach((ch, i) => { if (ch !== '.') { g.fillStyle = w || (ch === 'o' ? '#ff8f6a' : cor); g.fillRect(i + x, j + y, 1, 1); } }));
  px(2, 2, '#000'); px(1, 1);
  return (CACHE[k] = c.toDataURL());
}
export const img = (nome, tam = 26) => `<img class="pxi" alt="" draggable="false" src="${icone(nome)}" style="width:${tam}px;height:${tam}px">`;

export function instalarUI(E, api) {
  const { state, OPT } = api;
  const css = document.createElement('style');
  css.textContent = `
  .pxi{image-rendering:pixelated;vertical-align:middle;pointer-events:none}
  .panel .back,#criaP .ok{font-size:clamp(20px,4vmin,28px)!important;min-height:48px;min-width:200px;border-radius:8px}
  #optList{width:min(100%,640px);min-width:0;gap:10px} #optList label,#optList .tog{font-size:clamp(17px,3.2vmin,23px)} #optList .tog{min-height:42px;border-radius:8px}
  #optList input[type=range]{height:26px}
  #faseList button{font-size:clamp(17px,3.4vmin,24px);border-radius:8px;min-height:52px}
  @media (max-height:460px){ #menu,#pause,#extrasP{padding-top:12px;gap:6px} .menu .mbtns button,.menu .mbtns .mlink{min-height:40px} #menu #mCont,#menu #mNew,#pause #pCont{min-height:44px} #menu .mtitle p,#menu>p{display:none} .menu .mbtns small{display:none} #pause .promo{display:none} }
  /* ---------- botão de tela cheia: sempre no canto ---------- */
  #fsBtn{position:fixed;right:10px;top:10px;z-index:70;display:flex;align-items:center;gap:8px;font:20px 'VT323',monospace;color:#ffe9a8;background:rgba(18,14,30,.92);border:2px solid #ffd94a;border-radius:8px;padding:7px 12px;cursor:pointer;margin-top:env(safe-area-inset-top);margin-right:env(safe-area-inset-right)}
  #fsBtn:hover{background:#3a2f12}
  #fsBtn.jogando{opacity:.5;font-size:0;gap:0;padding:6px}
  body.touch #fsBtn.jogando{display:none}
  /* ---------- controles de toque ---------- */
  #touch button{display:flex;align-items:center;justify-content:center;border-radius:14px!important;background:rgba(14,11,26,.62)!important;border:2px solid rgba(255,233,168,.55)!important;box-shadow:0 3px 0 rgba(0,0,0,.5);transform:scale(var(--esc,1))}
  #touch button .pxi{width:62%;height:62%}
  #touch button.on,#touch button:active{background:rgba(255,217,74,.45)!important}
  .btxt{display:flex!important;align-items:center;justify-content:center;gap:8px}
  #edit{position:fixed;inset:0;z-index:80;pointer-events:none;font-family:'VT323',monospace;color:#ffe9a8}
  #edit .barra{pointer-events:auto;position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:rgba(10,8,20,.96);border:2px solid #ffd94a;border-radius:10px;padding:10px 14px;text-align:center;font-size:19px;width:min(86vw,360px)}
  #edit button{font:inherit;color:#ffe9a8;background:#221b36;border:2px solid #6a5a90;border-radius:6px;padding:6px 12px;margin:6px 3px 0}
  #edit input{width:100%;accent-color:#ffd94a;touch-action:none}
  body.editando #touch{display:block!important;z-index:75;background:rgba(0,0,0,.55)} body.editando #touch button{outline:2px dashed #9fe3aa;outline-offset:3px;touch-action:none} body.editando>#obj{position:fixed!important;z-index:76;display:block!important;opacity:1!important;outline:2px dashed #9fe3dc;outline-offset:4px;touch-action:none;cursor:move} body.editando>#obj.batendo{outline-color:#ff5a5a} #edit .barra br{line-height:1.5} body.editando #tzMove,body.editando #tzLook{pointer-events:none}`;
  document.head.appendChild(css);

  /* ---------- tela cheia: só quando a pessoa pede ---------- */
  const raiz = document.documentElement;
  const cheia = () => document.fullscreenElement || document.webkitFullscreenElement;
  function alterna() {
    try {
      if (cheia()) { try { localStorage.setItem('registro1367-telacheia', '0'); } catch (e) {} (document.exitFullscreen || document.webkitExitFullscreen).call(document); return; }
      const rq = raiz.requestFullscreen || raiz.webkitRequestFullscreen;
      if (!rq) { if (window.ensinaTelaCheia && window.ensinaTelaCheia()) return; E.toast && E.toast('Tela cheia indisponível aqui<small>no iPhone: Compartilhar → Adicionar à Tela de Início</small>'); return; }
      try { localStorage.setItem('registro1367-telacheia', '1'); } catch (e) {}
      const p = rq.call(raiz);
      const deita = () => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) {} };
      if (p && p.then) p.then(deita).catch(() => {});
    } catch (e) {}
  }
  E.telaCheia = alterna;
  const fs = document.createElement('button'); fs.id = 'fsBtn'; fs.type = 'button'; document.body.appendChild(fs);
  const rotulo = () => { fs.innerHTML = img('tela', 22) + `<span>${cheia() ? 'SAIR DA TELA CHEIA' : 'TELA CHEIA'}</span>`; fs.title = 'Tela cheia (tecla G)'; };
  fs.addEventListener('click', e => { e.stopPropagation(); fs.blur(); alterna(); });
  rotulo();
  const mudou = () => { rotulo(); try { if (cheia() && navigator.keyboard && navigator.keyboard.lock) navigator.keyboard.lock(['Escape']).catch(() => {}); else if (navigator.keyboard && navigator.keyboard.unlock) navigator.keyboard.unlock(); } catch (e) {} };
  document.addEventListener('fullscreenchange', mudou); document.addEventListener('webkitfullscreenchange', mudou);
  setInterval(() => fs.classList.toggle('jogando', state.started && !state.paused && !state.ended), 250);

  /* ---------- teclado nos menus (setas e Enter) e Esc que pausa sem sair da tela cheia ---------- */
  const aberto = () => [...document.querySelectorAll('.overlay.menu:not(.hidden),.overlay.panel:not(.hidden):not(.bg)')].pop();
  addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    if (e.code === 'KeyG' && !e.repeat) { alterna(); return; }
    const m = aberto();
    if (e.code === 'Escape' && !e.repeat) {
      if (m) { const v = m.querySelector('.back,.backMenu,#pCont'); if (v) { e.preventDefault(); v.click(); } }
      else if (state.started && !state.paused && !state.ended && !state.painting && cheia()) { e.preventDefault(); api.pausar(); }
      return;
    }
    if (!m || !/^(Arrow|Enter)/.test(e.code)) return;
    if (m.id === 'menu' || m.id === 'pause') return;   // esses dois têm navegação própria no menu.js (senão cada seta andava 2 itens)
    const bs = [...m.querySelectorAll('button,a.mlink')].filter(b => b.offsetParent && !b.disabled);
    let i = bs.findIndex(b => b.classList.contains('foco'));
    if (e.code === 'Enter') { if (i >= 0) { e.preventDefault(); bs[i].click(); } return; }
    e.preventDefault(); bs.forEach(b => b.classList.remove('foco'));
    i = (i + (/Down|Right/.test(e.code) ? 1 : -1) + bs.length) % bs.length;
    if (bs[i]) { bs[i].classList.add('foco'); bs[i].scrollIntoView({ block: 'nearest' }); }
  });

  /* ---------- créditos: mesma lista do fim do jogo e do site ---------- */
  const cred = $('cred'), bloco = document.createElement('div'); bloco.className = 'listaCred'; bloco.innerHTML = listaHTML();
  const ver = document.createElement('button'); ver.type = 'button'; ver.id = 'verCred'; ver.textContent = '▶ ASSISTIR OS CRÉDITOS';
  ver.addEventListener('click', e => { e.stopPropagation(); ver.blur(); E.setMusic && E.setMusic(null); abrirCreditos(E, { aoMenu: () => E.voltarMenu() }); });
  cred.querySelector('h2').after(ver, bloco);

  /* ---------- NOVO JOGO com save: pede confirmação em vez de apagar direto ---------- */
  const novo = $('mNew');
  novo.addEventListener('click', e => {
    if (!api.temSave() || novo.dataset.ok) { delete novo.dataset.ok; novo.textContent = 'NOVO JOGO'; return; }
    e.stopImmediatePropagation(); novo.dataset.ok = 1; novo.innerHTML = 'APAGAR O SAVE E COMEÇAR?<small>clique de novo para confirmar</small>';
    setTimeout(() => { delete novo.dataset.ok; novo.textContent = 'NOVO JOGO'; }, 4000);
  }, true);

  /* ---------- ícones nos controles ---------- */
  for (const [id, n] of [['bAct', 'mao'], ['bHint', 'dica'], ['bRun', 'correr'], ['bCam', 'camera'], ['bInv', 'mochila'], ['bPause', 'pausa'], ['bCap', 'bone']]) { const b = $(id); b.innerHTML = img(n); b.setAttribute('data-no-tr', ''); }

  /* ---------- editor: arrastar, mudar o tamanho e salvar ---------- */
  const KEY = 'registro1367-controles';
  const IDS = ['bAct', 'bHint', 'bRun', 'bCap', 'bCam', 'bInv', 'bPause'];
  // v1.18.0: cfg.obj = { x, y, e }: canto de cima da barra de objetivos (fração da tela) e o tamanho dela. Sem nada = o padrão da folha de estilo
  let cfg = { pos: {}, esc: 1, obj: null };
  try { cfg = Object.assign(cfg, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
  const OE = .86, objBase = () => document.body.classList.contains('touch') ? OE : 1;
  // a barra nunca sai da tela, nem quando o texto cresce
  function ajustaObjetivo() {
    const o = $('obj'); if (!o) return; const s = o.style, c = cfg.obj; if (!c || !document.body.classList.contains('touch')) { for (const k of ['left', 'top', 'margin', 'max-width', '--objE']) s.removeProperty(k); return; }
    const w = o.parentNode === document.body ? { left: 0, top: 0 } : $('wrap').getBoundingClientRect(), g = 3; s.setProperty('--objE', objBase() * (c.e || 1)); s.setProperty('margin', '0', 'important'); if (c.x === undefined) { s.removeProperty('left'); s.removeProperty('top'); s.removeProperty('max-width'); const r = o.getBoundingClientRect(); if (r.width && r.right > innerWidth - g) s.setProperty('max-width', Math.max(110, innerWidth - g - r.left) + 'px', 'important'); return; }
    s.setProperty('max-width', Math.min(innerWidth - g * 2, Math.max(150, innerWidth * .42 * Math.max(1, c.e || 1))) + 'px', 'important'); const W = o.offsetWidth, H = o.offsetHeight, x = Math.max(g, Math.min(innerWidth - W - g, c.x * innerWidth)), y = Math.max(g, Math.min(innerHeight - H - g, c.y * innerHeight)); s.setProperty('left', x - w.left + 'px', 'important'); s.setProperty('top', y - w.top + 'px', 'important');
  }
  E.ajustaObjetivo = ajustaObjetivo;
  const botoesNaTela = () => IDS.map($).filter(b => b && b.getClientRects().length).map(b => b.getBoundingClientRect()), bate = (a, l) => l.some(b => a.left < b.right + 2 && a.right > b.left - 2 && a.top < b.bottom + 2 && a.bottom > b.top - 2);
  // soltou em cima de um botão: vai para o lugar livre mais perto
  function livraObjetivo() {
    const o = $('obj'); if (!cfg.obj || cfg.obj.x === undefined) return; const l = botoesNaTela(), r = o.getBoundingClientRect(); if (!bate(r, l)) return; let m = null, md = 1e9; for (let x = 3; x <= innerWidth - r.width - 3; x += 8) for (let y = 3; y <= innerHeight - r.height - 3; y += 8) { const d = Math.hypot(x - r.left, y - r.top); if (d < md && !bate({ left: x, right: x + r.width, top: y, bottom: y + r.height }, l)) { md = d; m = [x, y]; } } if (m) { cfg.obj.x = m[0] / innerWidth; cfg.obj.y = m[1] / innerHeight; ajustaObjetivo(); }
  }
  function aplica() {
    ajustaObjetivo();
    $('touch').style.setProperty('--esc', cfg.esc);
    for (const id of IDS) {
      const b = $(id), p = cfg.pos[id], s = b.style;
      if (!p) { for (const k of ['left', 'top', 'right', 'bottom', 'margin']) s.removeProperty(k); continue; }
      const w = b.offsetWidth || 64, h = b.offsetHeight || 64;
      s.setProperty('left', Math.max(0, Math.min(innerWidth - w, p.x * innerWidth - w / 2)) + 'px', 'important');
      s.setProperty('top', Math.max(0, Math.min(innerHeight - h, p.y * innerHeight - h / 2)) + 'px', 'important');
      s.setProperty('right', 'auto', 'important'); s.setProperty('bottom', 'auto', 'important'); s.setProperty('margin', '0', 'important');
    }
  }
  addEventListener('resize', () => setTimeout(aplica, 60)); setTimeout(aplica, 300);
  E.editarControles = () => {
    if ($('edit')) return;
    const antes = JSON.stringify(cfg), cap = $('bCap').style.display;
    const voltar = [...document.querySelectorAll('.overlay:not(.hidden)')]; voltar.forEach(o => o.classList.add('hidden'));
    document.body.classList.add('editando'); $('touch').classList.remove('hidden', 'off'); $('bCap').style.display = '';
    const d = document.createElement('div'); d.id = 'edit';
    d.innerHTML = `<div class="barra">Arraste os botões e a barra de objetivos.<br>Botões<input class="tB" type="range" min=".7" max="1.5" step=".05" value="${cfg.esc}"><br>Objetivos<input class="tO" type="range" min=".7" max="1.7" step=".05" value="${(cfg.obj && cfg.obj.e) || 1}"><br><button data-a="salvar">SALVAR</button><button data-a="objPadrao">OBJETIVOS NO PADRÃO</button><button data-a="padrao">TUDO NO PADRÃO</button><button data-a="cancelar">CANCELAR</button></div>`;
    document.body.appendChild(d); const o = $('obj'), oH = o.innerHTML, oC = o.className, oD = o.dataset.h, oP = o.style.pointerEvents;   // a barra vira um exemplo enquanto se arruma a tela
    document.body.appendChild(o); o.className = 'missao'; o.innerHTML = '<span class="tt"><svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#1a1226" d="M1 0h1v8H1z"/><path fill="#c8302c" d="M2 0h5v1H6v2h1v1H2z"/></svg><span class="mn">OBJETIVO</span></span><span class="tx">Aqui aparece o que fazer agora.</span>'; o.style.pointerEvents = 'auto'; aplica();
    let pego = null, dx = 0, dy = 0;
    const down = e => { if (e.target.closest('#obj')) { const r = o.getBoundingClientRect(); pego = 'obj'; dx = e.clientX - r.left; dy = e.clientY - r.top; e.preventDefault(); e.stopPropagation(); return; } const b = e.target.closest('#touch button'); if (!b || !IDS.includes(b.id)) return; pego = b.id; e.preventDefault(); e.stopPropagation(); };
    const move = e => { if (!pego) return; e.preventDefault(); if (pego === 'obj') { cfg.obj = { e: 1, ...cfg.obj, x: Math.max(0, (e.clientX - dx) / innerWidth), y: Math.max(0, (e.clientY - dy) / innerHeight) }; ajustaObjetivo(); o.classList.toggle('batendo', bate(o.getBoundingClientRect(), botoesNaTela())); return; } cfg.pos[pego] = { x: e.clientX / innerWidth, y: e.clientY / innerHeight }; aplica(); };
    const up = () => { if (pego) { livraObjetivo(); o.classList.remove('batendo'); const r = o.getBoundingClientRect(); if (pego === 'obj') { cfg.obj.x = r.left / innerWidth; cfg.obj.y = r.top / innerHeight; } } pego = null; };
    const trava = e => { if (e.target.closest('#touch,#obj')) { e.preventDefault(); e.stopPropagation(); } };
    addEventListener('pointerdown', down, true); addEventListener('pointermove', move, { capture: true, passive: false }); addEventListener('pointerup', up, true); addEventListener('touchstart', trava, { capture: true, passive: false });
    d.querySelector('.tB').addEventListener('input', e => { cfg.esc = +e.target.value; aplica(); livraObjetivo(); });
    d.querySelector('.tO').addEventListener('input', e => { cfg.obj = { ...cfg.obj, e: +e.target.value }; ajustaObjetivo(); livraObjetivo(); });
    d.addEventListener('click', e => {
      const a = e.target.dataset.a; if (!a) return;
      if (a === 'objPadrao') { cfg.obj = null; d.querySelector('.tO').value = 1; aplica(); return; }
      if (a === 'padrao') { cfg = { pos: {}, esc: 1, obj: null }; d.querySelectorAll('input').forEach(i => { i.value = 1; }); aplica(); return; }
      if (a === 'cancelar') cfg = JSON.parse(antes); else try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch (er) {}
      removeEventListener('pointerdown', down, true); removeEventListener('pointermove', move, { capture: true }); removeEventListener('pointerup', up, true); removeEventListener('touchstart', trava, { capture: true });
      $('wrap').appendChild(o); o.className = oC; o.innerHTML = oH; if (oD !== undefined) o.dataset.h = oD; o.style.pointerEvents = oP;
      d.remove(); document.body.classList.remove('editando'); $('bCap').style.display = cap; voltar.forEach(o => o.classList.remove('hidden')); aplica();
    });
  };
  E.pausar = api.pausar;   // v1.0: o controle (Start) e o aviso de desconexão pausam por aqui
  instalarMenu(E, api);
}
