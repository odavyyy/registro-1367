// O seu personagem em 3D: o mesmo boneco (boneco3d.js) aparece no criador, anda pelo mundo e luta nas batalhas 2D.
import { criaBoneco, criaFigurinha, matVivo } from './boneco3d.js';
import { ITENS, SLOTS, PELES, CABELOS, TECIDOS, OLHOS, ESTILOS, ROSTOS, BARBAS, PORTES, PADRAO, CORPO, TEM_ESTAMPA, manga } from './roupas.js';
export { ITENS, SLOTS };

export function criarAvatar(E, META, salvar, aoMudar) {
  const { THREE } = E;
  if (!META.look) {   // quem já tinha roupa escolhida continua com ela
    META.look = Object.assign({}, PADRAO); const r = META.roupa;
    const m = { bone: ['chapeu', 'bone'], cartola: ['chapeu', 'cartola'], dourado: ['chapeu', 'dourado'], aureola: ['chapeu', 'aureola'], capa: ['costas', 'capa'], corrente: ['pescoco', 'corrente'], fleguis: ['pe', 'fleguis'] }[r];
    if (m) META.look[m[0]] = m[1];
  }
  META.look = Object.assign({}, PADRAO, META.look);   // v1.11.0: quem já jogava ganha os lugares novos (parte de cima, parte de baixo) sem perder o que vestia
  const corpo = () => { const c = Object.assign({}, CORPO, META.corpo || {}); if (!c.estilo) c.estilo = c.genero === 'menina' ? 'comprido' : 'curto'; return c; };
  const tem = it => !it.preco && !it.conq && !it.prova || META.owned[it.chave] || (it.conq && META.conq[it.conq]) || (it.prova && it.prova(META));

  let R = null; const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.93, .93, 2.42, -.06, .1, 20);
  cam.position.set(0, .5, 6); cam.rotation.x = 0; cam.position.y = 0;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x706070, 2.2)); { const d = new THREE.DirectionalLight(0xffffff, 1.4); d.position.set(2, 4, 5); cena.add(d); }
  const matTela = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  let atual = null, chaveAtual = '';
  // um rig só para as telas: refeito quando a roupa muda, não a cada quadro
  function rigTela(cp, look) {
    const k = JSON.stringify([cp, look]); if (k === chaveAtual) return atual;
    if (atual) atual.fim(); chaveAtual = k; atual = criaBoneco(THREE, cp, look, matTela); return atual;
  }
  const garanteR = () => { if (!R) { const c = document.createElement('canvas'); R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setClearColor(0, 0); } return R; };
  // fotografa um rig num canvas 2D, virado "ang" radianos (alt: quantas unidades do modelo cabem na altura)
  function fotografa(rig, g, w, h, ang = 0, alt = 2.5, x = 0, y = 0, base = -.05) {
    garanteR(); rig.g.rotation.y = ang; cena.add(rig.g);
    R.setSize(w, h, false); const larg = alt * w / h; cam.left = -larg / 2; cam.right = larg / 2; cam.top = base + alt; cam.bottom = base; cam.updateProjectionMatrix();
    R.render(cena, cam); g.clearRect(x, y, w, h); g.drawImage(R.domElement, x, y); cena.remove(rig.g);
  }
  // desenha o boneco num canvas 2D. estado: pose do boneco3d.js (sem ele, em pé e parado; passo = 1 ou -1 dá o passinho)
  function desenha(g, w, h, look, cp, ang = 0, passo = 0, estado = null, alt = 2.5, base = -.05) {
    const r = rigTela(cp || corpo(), look || META.look);
    if (estado) r.poe(estado); else r.forca({ p0: -passo * .45, p1: passo * .45, b0: passo * .4, b1: -passo * .4 });
    fotografa(r, g, w, h, ang, alt, 0, 0, base);
  }
  // v1.7.0: a figurinha do elenco, de frente e de costas (a silhueta sombreada de sempre)
  const PLANAS = {};
  function figurinha(nome, ci) {
    const p = PLANAS[nome] || (PLANAS[nome] = (() => {
      const tela = () => { const c = document.createElement('canvas'); c.width = 96; c.height = 128; return c; }, f = tela(), b = tela(), g = f.getContext('2d'), k = b.getContext('2d'), w = Math.min(96, 128 * ci.aspect), h = w / ci.aspect;
      g.drawImage(ci.img, (96 - w) / 2, 128 - h, w, h); k.translate(96, 0); k.scale(-1, 1); k.drawImage(f, 0, 0); k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-atop'; k.fillStyle = 'rgba(26,18,22,.55)'; k.fillRect(0, 0, 96, 128); return [f, b]; })());
    return criaFigurinha(THREE, p[0], p[1], E.texFrom);
  }
  // rigs para o mundo: o seu e o dos outros jogadores (a = { s: skin, l: roupa, c: corpo })
  let vivo = null; const matMundo = () => vivo || (vivo = matVivo(THREE, E.snapU));
  function rigDe(a, mat = matMundo()) {
    const sk = (E.SKINS || []).find(s => s.id === (a && a.s));
    if (sk && sk.club) { const ci = E.clubImg(sk.club); if (ci.img.complete !== false && (ci.img.naturalWidth || ci.img.width)) return figurinha(sk.club, ci); return null; }   // null: o desenho ainda está carregando, tente de novo
    const c = Object.assign({}, CORPO, (a && a.c) || {}); if (!c.estilo) c.estilo = c.genero === 'menina' ? 'comprido' : 'curto';
    return criaBoneco(THREE, c, Object.assign({}, PADRAO, (a && a.l) || {}), mat);
  }

  /* ---------------- o criador (v1.11.0: grupos, cartões com a peça desenhada, provar antes de comprar, zoom no rosto e três conjuntos guardados) ---------------- */
  const css = document.createElement('style');
  css.textContent = `
  #criaP{justify-content:flex-start;gap:8px;padding:max(10px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) 10px max(12px,env(safe-area-inset-left));font-family:'VT323',monospace;color:#ece6cf;background:radial-gradient(ellipse at 22% 45%,#33285a,#120d22 48%,#07050c 82%);overflow:hidden}
  #criaP>*{margin:0!important}
  #criaP .topo{display:flex;align-items:center;justify-content:space-between;gap:12px;width:min(100%,1120px)}
  #criaP h2{font-size:clamp(22px,4.6vmin,38px);margin:0;text-align:left}
  #criaP .moedas{font-size:clamp(18px,3.4vmin,26px);color:#ffd94a;white-space:nowrap}
  #criaP .corpo{display:flex;gap:16px;width:min(100%,1120px);flex:1;min-height:0}
  #criaP .palco{width:34%;display:flex;flex-direction:column;align-items:center;min-height:0;gap:6px}
  #criaP .palco canvas{flex:1;min-height:0;max-width:100%;aspect-ratio:3/4;image-rendering:pixelated;cursor:grab;touch-action:none;background:radial-gradient(ellipse 62% 7% at 50% 95%,rgba(255,217,74,.4),transparent 72%)}
  #criaP .palco small{opacity:.75;font-size:15px;min-height:1.1em;text-align:center}
  #criaP .ferr{display:flex;gap:5px;flex-wrap:wrap;justify-content:center}
  #criaP .lado{flex:1;display:flex;flex-direction:column;min-height:0;min-width:0;text-align:left;gap:6px}
  #criaP .grupos,#criaP .abas,#criaP .filtro{display:flex;flex-wrap:wrap;gap:4px}
  #criaP button{font:inherit;font-size:clamp(15px,2.6vmin,20px);color:#ece6cf;background:rgba(255,255,255,.06);border:2px solid rgba(236,230,207,.28);border-radius:7px;padding:5px 9px;cursor:pointer;touch-action:manipulation}
  #criaP button.sel{border-color:#9fe3aa;background:rgba(159,227,170,.18)}
  #criaP .grupos button{flex:1;text-align:center;white-space:nowrap;border-color:transparent;border-bottom-color:rgba(236,230,207,.28);border-radius:7px 7px 0 0;background:none}
  #criaP .grupos button.sel{color:#ffd94a;border-color:rgba(255,217,74,.5);border-bottom-color:#ffd94a;background:rgba(255,217,74,.1)}
  #criaP .abas:empty,#criaP .filtro:empty{display:none}
  #criaP .filtro{align-items:center;font-size:16px}
  #criaP .filtro button{font-size:15px;padding:2px 8px;border-width:1px}
  #criaP .conta{margin-left:auto;opacity:.75}
  #criaP .lista{flex:1;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;display:flex;flex-wrap:wrap;gap:7px;align-content:flex-start;padding:2px}
  #criaP .lista .item{flex:1 1 150px;text-align:left;line-height:1.1;touch-action:pan-y}
  #criaP .lista .item.foto{flex:0 0 calc((100% - 28px)/4 - .5px);min-width:112px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:5px 5px 7px;font-size:clamp(15px,2.3vmin,18px)}
  #criaP .item.foto canvas{width:100%;height:clamp(66px,14vmin,104px);object-fit:contain;image-rendering:pixelated;pointer-events:none}
  #criaP .item small{display:block;font-size:.84em;opacity:.85}
  #criaP .item.trava{border-style:dashed}
  #criaP .item.trava canvas{opacity:.72}
  #criaP .item.livre small{color:#9fe3aa}
  #criaP .item.venda small{color:#ffd94a;opacity:1}
  #criaP .item.raro{border-color:rgba(255,217,74,.75);background:linear-gradient(160deg,rgba(90,60,160,.4),rgba(255,217,74,.1))}
  #criaP .item.raro.sel{border-color:#9fe3aa}
  #criaP .item.prova{outline:2px solid #ffd94a;outline-offset:1px}
  #criaP .rotulo{width:100%;color:#ffd94a;font-size:18px;margin-top:2px}
  #criaP .bola{width:38px;height:38px;border-radius:50%;padding:0;border-width:3px}
  #criaP .bola.sel{border-color:#9fe3aa;transform:scale(1.15)}
  #criaP .rodape{display:flex;align-items:center;justify-content:space-between;gap:10px;width:min(100%,1120px);min-height:48px}
  #criaP .aviso{flex:1;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:clamp(16px,2.7vmin,21px);line-height:1.1;text-align:left}
  #criaP .aviso b{color:#ffd94a;font-weight:normal}
  #criaP .aviso .compra{background:#ffd94a;color:#1a1300;border-color:#ffd94a}
  #criaP .ok{background:#ffd94a;color:#1a1300;border-color:#ffd94a;min-height:42px!important}
  @media (max-height:480px){#criaP{gap:5px;padding-top:max(6px,env(safe-area-inset-top));padding-bottom:6px}#criaP .rodape{min-height:0}#criaP .ok{min-height:38px!important;min-width:140px!important;padding:2px 12px}#criaP button{padding:3px 8px}#criaP .bola{width:32px;height:32px}#criaP .lista .item.foto{min-width:96px}#criaP .palco small{display:none}}`;
  document.head.appendChild(css);
  const P = document.createElement('div'); P.className = 'overlay hidden panel'; P.id = 'criaP'; P.style.zIndex = 48; document.body.appendChild(P);
  const GRUPOS = [['eu', 'VOCÊ', [['corpo', 'APARÊNCIA'], ['cabeca', 'ROSTO'], ['cabelo', 'CABELO'], ['cores', 'CORES']]], ['roupas', 'ROUPAS', SLOTS.slice(0, 4)], ['extras', 'ACESSÓRIOS', SLOTS.slice(4)], ['conj', 'CONJUNTOS', [['conjuntos', 'CONJUNTOS']]], ['elenco', 'PERSONAGENS', [['skins', 'PERSONAGENS']]], ['ave', 'PÁSSARO', [['passaro', 'PÁSSARO']]]];
  const grupoDe = a => GRUPOS.find(g => g[2].some(x => x[0] === a)) || GRUPOS[0];
  let aba = 'corpo', rasc = null, ang = .35, vel = .6, raf = 0, arrasta = null, voltas = 0, resolve = null, skinsDe = null, filtro = 'todos', prova = null, zoom = 0, zq = 0, fila = [], segredo = '';
  const bolas = (campo, cores) => cores.map(c => `<button class="bola ${rasc[campo] === c ? 'sel' : ''}" data-f="${campo}" data-v="${c}" style="background:${c}" aria-label="${campo}"></button>`).join('');
  const rot = t => `<div class="rotulo">${t}</div>`;
  const opcoes = (campo, lista) => lista.map(([v, n]) => `<button class="${rasc[campo] === v ? 'sel' : ''}" data-f="${campo}" data-v="${v}">${n}</button>`).join('');
  const cartoes = (campo, lista) => lista.map(([v, n]) => `<button class="item foto ${rasc[campo] === v ? 'sel' : 'livre'}" data-f="${campo}" data-v="${v}"><canvas width="72" height="72" data-m="${campo}:${v}"></canvas>${n}</button>`).join('');
  const vestido = () => prova ? { ...META.look, [prova.slot]: prova.id, ...(prova.slot === 'estampa' && !TEM_ESTAMPA.includes(META.look.roupa) ? { roupa: 'camiseta' } : {}) } : META.look;
  const itemDe = (slot, id) => ITENS.find(i => i.slot === slot && i.id === id);
  // o enquadramento da foto de cada tipo de peça: [altura vista, começo, giro]
  const FOCO = { roupa: [.98, .47, .35], estampa: [.62, .78, .2], baixo: [1, .02, .4], pe: [.56, -.09, .75], chapeu: [1.1, 1.42, .35], rosto: [.78, 1.32, .3], pescoco: [.8, .92, .25], costas: [2.05, .3, Math.PI - .6], face: [.74, 1.33, .12], barba: [.74, 1.3, .3], estilo: [1.12, 1.18, .5] };
  // as fotos saem uma ou duas por quadro, para a tela abrir na hora
  function revela() {
    for (let k = 0; k < 2 && fila.length; k++) {
      const c = fila.shift(); if (!c.isConnected) { k--; continue; } const [t, v] = c.dataset.m.split(':'), F = FOCO[t], corpoM = ['face', 'barba', 'estilo'].includes(t), cp = corpoM ? { ...rasc, [t]: v } : rasc;
      const look = corpoM ? { ...PADRAO, ...META.look, chapeu: 'nada', rosto: 'nada' } : { ...META.look, [t]: v, ...(t === 'estampa' ? { roupa: 'camiseta' } : {}), ...(t === 'roupa' && !TEM_ESTAMPA.includes(v) ? {} : {}), ...(t === 'pescoco' ? { roupa: TEM_ESTAMPA.includes(META.look.roupa) ? META.look.roupa : 'camiseta' } : {}), ...(t === 'baixo' && ['vestido', 'macacao'].includes(META.look.roupa) ? { roupa: 'camiseta' } : {}), ...(t !== 'costas' ? { costas: 'nada' } : {}) };
      const r = criaBoneco(THREE, cp, look, matTela); r.forca({}); fotografa(r, c.getContext('2d'), c.width, c.height, F[2], F[0], 0, 0, F[1]); r.fim();
    }
  }
  function cartao(it) {
    const l = tem(it), uso = META.skin === 'voce' && META.look[it.slot] === it.id, pode = !l && it.preco && E.saldo() >= it.preco, prv = prova && prova.slot === it.slot && prova.id === it.id;
    return `<button class="item foto ${uso ? 'sel' : l ? 'livre' : 'trava'} ${!l && it.preco ? 'venda' : ''} ${it.raro ? 'raro' : ''} ${prv ? 'prova' : ''}" data-i="${it.id}"><canvas width="72" height="72" data-m="${it.slot}:${it.id}"></canvas>${it.nome}<small>${uso ? '✔ em uso' : l ? 'LIBERADO' : it.preco ? `🪙 ${it.preco}${pode ? '' : ' · faltam ' + (it.preco - E.saldo())}` : '🔒 ' + it.como}</small></button>`;
  }
  function conjuntos() {
    const C3 = META.conjuntos || []; return rot('GUARDE ATÉ TRÊS VISUAIS') + [0, 1, 2].map(i => { const c = C3[i]; return `<div class="item foto" style="border:2px solid rgba(236,230,207,.28);border-radius:7px;flex:0 0 calc((100% - 34px)/3)"><canvas width="96" height="128" data-cj="${i}" style="height:clamp(96px,26vmin,190px)"></canvas><div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:center">${c ? `<button data-cv="${i}">Vestir</button>` : ''}<button data-cg="${i}">${c ? 'Trocar' : 'Guardar este'}</button></div></div>`; }).join('');
  }
  function pinta(topoLista) {
    const gr = grupoDe(aba), slot = SLOTS.some(s => s[0] === aba); let h = '';
    if (aba === 'corpo') h = rot('CORPO') + opcoes('genero', [['menino', 'Menino'], ['menina', 'Menina']]) + rot('PORTE') + opcoes('porte', PORTES) + rot('PELE') + bolas('pele', PELES) + rot('OLHOS') + bolas('olhos', OLHOS);
    else if (aba === 'cabeca') h = rot('EXPRESSÃO') + cartoes('face', ROSTOS) + rot('BARBA') + cartoes('barba', BARBAS);
    else if (aba === 'cabelo') h = rot('COR DO CABELO') + bolas('cabelo', CABELOS) + rot('PENTEADO') + cartoes('estilo', ESTILOS);
    else if (aba === 'cores') h = rot('COR DO CABELO') + bolas('cabelo', CABELOS) + rot('PARTE DE CIMA') + bolas('camisa', TECIDOS) + rot('PARTE DE BAIXO') + bolas('calca', TECIDOS);
    else if (aba === 'skins') h = skinsDe();
    else if (aba === 'passaro') h = api.passaros();
    else if (aba === 'conjuntos') h = conjuntos();
    else {
      const l = ITENS.filter(i => i.slot === aba && (filtro === 'todos' || (filtro === 'meus' ? tem(i) : !tem(i) && i.preco)));
      if (aba === 'roupa') h = rot('COR DO TECIDO') + bolas('camisa', TECIDOS); else if (aba === 'baixo') h = rot('COR DO TECIDO') + bolas('calca', TECIDOS); if (h) h += rot('MODELOS');
      if (aba === 'estampa' && !TEM_ESTAMPA.includes(META.look.roupa)) h += rot('A PEÇA DE CIMA QUE VOCÊ USA NÃO RECEBE ESTAMPA. ESCOLHER UMA TROCA PELA CAMISETA');
      h += l.map(cartao).join('') || '<div class="rotulo">Nada por aqui.</div>';
    }
    const velha = P.querySelector('.lista'), rolagem = velha && !topoLista ? velha.scrollTop : 0;
    if (!P.querySelector('.corpo')) P.innerHTML = `<div class="topo"><h2>QUEM É VOCÊ?</h2><div class="moedas"></div></div><div class="corpo"><div class="palco"><canvas width="216" height="288"></canvas><small></small><div class="ferr"><button data-z="1"></button><button data-r="1">🎲 Sortear</button></div></div><div class="lado"><div class="grupos"></div><div class="abas"></div><div class="filtro"></div><div class="lista"></div></div></div><div class="rodape"><div class="aviso"></div><button class="ok">PRONTO ▶</button></div>`;
    P.querySelector('.moedas').textContent = `🪙 ${E.saldo()} moedas`;
    P.querySelector('.grupos').innerHTML = GRUPOS.filter(g => g[0] !== 'ave' || (api && api.passaros)).map(g => `<button class="${g === gr ? 'sel' : ''}" data-aba="${g === gr ? aba : g[2][0][0]}">${g[1]}</button>`).join('');
    P.querySelector('.abas').innerHTML = gr[2].length < 2 ? '' : gr[2].map(([v, n]) => `<button class="${aba === v ? 'sel' : ''}" data-aba="${v}">${n}</button>`).join('');
    P.querySelector('.filtro').innerHTML = slot ? [['todos', 'Todos'], ['meus', 'Meus'], ['venda', 'À venda']].map(([v, n]) => `<button class="${filtro === v ? 'sel' : ''}" data-fl="${v}">${n}</button>`).join('') + `<span class="conta">Itens liberados: ${ITENS.filter(tem).length}/${ITENS.length}</span>` : '';
    P.querySelector('[data-z]').textContent = zoom ? '🔍 Corpo inteiro' : '🔍 Ver o rosto';
    const L_ = P.querySelector('.lista'); L_.innerHTML = h; L_.scrollTop = rolagem; fila = [...L_.querySelectorAll('canvas[data-m]')];
    L_.querySelectorAll('canvas[data-cj]').forEach(c => { const q = (META.conjuntos || [])[c.dataset.cj]; if (q) { const r = criaBoneco(THREE, { ...CORPO, ...q.c }, { ...PADRAO, ...q.l }, matTela); r.forca({}); fotografa(r, c.getContext('2d'), 96, 128, .35); r.fim(); } });
    if (aba === 'skins') skinsDe.depois(L_);
    if (aba === 'passaro') api.passaros.depois(L_, () => pinta());
    P.querySelector('.palco small').textContent = aba === 'passaro' ? 'ele aparece quando você pede uma dica' : 'arraste pra girar'; P.querySelector('.ferr').style.visibility = aba === 'passaro' || META.skin !== 'voce' ? 'hidden' : '';
    // o rodapé: o que você está provando e quanto custa
    const it = prova && itemDe(prova.slot, prova.id), falta = it && it.preco ? it.preco - E.saldo() : 0;
    P.querySelector('.aviso').innerHTML = segredo ? `<span>${segredo}</span>` : !it ? '' : `<span><span>Provando:</span> <b>${it.nome}</b>${it.sobre ? ` <span>${it.sobre}</span>` : ''}</span>${it.preco ? falta <= 0 ? `<button class="compra" data-compra="1">COMPRAR · 🪙 ${it.preco}</button>` : `<span>Faltam ${falta} moedas</span>` : `<span>${it.como}</span>`}<button data-tira="1">Tirar</button>`;
  }
  function laco() {
    raf = requestAnimationFrame(laco); revela();
    const cv = P.querySelector('.palco canvas'); if (!cv) return; const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    if (!arrasta) { ang += vel / 60; vel += ((zoom ? 0 : .6) - vel) * .02; if (zoom && Math.abs(vel) < .05) ang += (Math.round(ang / 6.2832) * 6.2832 + .25 - ang) * .04; }
    zq += (zoom - zq) * .16;
    if (aba === 'passaro' && api.passaros) { api.passaros.palco(g, W, H, performance.now() / 1000); return; }
    if (META.skin === 'voce' || prova) desenha(g, W, H, vestido(), rasc, ang, 0, { t: performance.now() / 1000 }, 2.62 - zq * 1.36, -.07 + zq * 1.24);
    else { g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(E.skinCanvas(), 0, 0, W, H); }   // o elenco é figurinha: aparece parado, como nos cartões
    if (Math.abs(voltas) > 31.4 && !(META.egg && META.egg.giro)) { META.egg = Object.assign({}, META.egg, { giro: 1 }); salvar(); E.sfx && E.sfx.chime(); segredo = 'SEGREDO! O boneco ficou tonto: GOIABONA liberada.'; pinta(); }
  }
  const veste = it => { META.look[it.slot] = it.id; if (it.slot === 'estampa' && it.id !== 'lisa' && !TEM_ESTAMPA.includes(META.look.roupa)) META.look.roupa = 'camiseta'; META.skin = 'voce'; prova = null; salvar(); aoMudar(); };
  const um = l => l[(Math.random() * l.length) | 0];
  P.addEventListener('pointerdown', e => { if (e.target.tagName === 'CANVAS' && e.target.closest('.palco')) { arrasta = { x: e.clientX }; e.target.setPointerCapture(e.pointerId); } });
  P.addEventListener('pointermove', e => { if (!arrasta) return; const d = (e.clientX - arrasta.x) * .025; arrasta.x = e.clientX; ang += d; voltas += d; vel = d * 20; });
  P.addEventListener('pointerup', () => { arrasta = null; });
  P.addEventListener('pointercancel', () => { arrasta = null; });
  P.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !rasc) return; const d = b.dataset; let topo = false; segredo = '';
    E.tone && E.tone(600, .05, .03, 'square');
    if (b.classList.contains('ok')) { META.corpo = rasc; rasc = null; prova = null; fila = []; cancelAnimationFrame(raf); salvar(); aoMudar(); P.classList.add('hidden'); const r = resolve; resolve = null; E.lockPtr && E.lockPtr(); r && r(); return; }
    if (d.aba) { if (d.aba !== aba) { topo = true; prova = null; zoom = d.aba === 'cabeca' || d.aba === 'cabelo' || d.aba === 'rosto' || d.aba === 'chapeu' ? 1 : 0; if (d.aba === 'costas') { ang = Math.PI * .82; vel = 0; } else if (zoom) { ang = .3; vel = 0; } } aba = d.aba; if (aba === 'passaro') api.passaros.abre(); }
    if (d.fl) { filtro = d.fl; topo = true; }
    if (d.z) zoom = zoom ? 0 : 1;
    if (d.r) { rasc = { ...rasc, pele: um(PELES), cabelo: um(CABELOS), estilo: um(ESTILOS)[0], face: um(ROSTOS)[0], barba: rasc.genero === 'menina' || Math.random() < .6 ? 'nada' : um(BARBAS)[0], olhos: um(OLHOS), camisa: um(TECIDOS), calca: um(TECIDOS), porte: um(PORTES)[0] }; for (const [s] of SLOTS) { const l = ITENS.filter(i => i.slot === s && tem(i)); META.look[s] = ['costas', 'pescoco', 'rosto'].includes(s) && Math.random() < .55 ? 'nada' : um(l).id; } prova = null; META.skin = 'voce'; salvar(); aoMudar(); }
    if (d.f) { rasc[d.f] = d.v; if (d.f === 'genero') rasc.estilo = d.v === 'menina' ? 'comprido' : 'curto'; META.skin = 'voce'; }
    if (d.cg) { (META.conjuntos = META.conjuntos || [null, null, null])[+d.cg] = { l: { ...META.look }, c: { ...rasc } }; salvar(); E.sfx && E.sfx.pick(); }
    if (d.cv) { const q = META.conjuntos[+d.cv]; rasc = { ...CORPO, ...q.c }; for (const s in PADRAO) { const it = itemDe(s, q.l[s]); META.look[s] = it && tem(it) ? it.id : PADRAO[s]; } META.skin = 'voce'; salvar(); aoMudar(); }
    if (d.i) { const it = itemDe(aba, d.i); if (tem(it)) veste(it); else prova = prova && prova.slot === aba && prova.id === it.id ? null : { slot: aba, id: it.id }; }   // o que ainda não é seu você prova; comprar é no rodapé
    if (d.tira) prova = null;
    if (d.compra && prova) { const it = itemDe(prova.slot, prova.id); if (it && it.preco && !tem(it) && E.saldo() >= it.preco) { META.gastas = (META.gastas || 0) + it.preco; META.owned[it.chave] = 1; veste(it); segredo = `<b>${it.nome}</b> <span>agora é seu.</span>`; for (const [k, f] of [784, 988, 1318].entries()) E.tone && E.tone(f, .22, .05, 'triangle', null, k * .09); } }
    pinta(topo);
  });
  const api = {
    corpo, desenha, tem, rigDe, matMundo, matTela, fotografa,
    manga: () => manga(META.look, corpo()),
    liberarTudo() { for (const it of ITENS) META.owned[it.chave] = 1; META.egg = { pato: 1, giro: 1 }; },
    abrir(skins, abaInicial = 'corpo') {
      return new Promise(res => {
        skinsDe = skins; rasc = corpo(); resolve = res; aba = abaInicial; voltas = 0; prova = null; zoom = zq = 0; filtro = 'todos'; segredo = ''; P.innerHTML = ''; pinta(true); P.classList.remove('hidden');
        try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
        cancelAnimationFrame(raf); laco();
      });
    },
  };
  return api;
}
