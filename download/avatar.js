// O seu personagem em 3D: o mesmo boneco aparece no criador (girando) e vira a figurinha do jogo.
const PELES = ['#f6d6b8', '#eec29a', '#d6a072', '#b07a4e', '#8a5634', '#5e3a22'];
const CABELOS = ['#1a1412', '#4a2a18', '#8a5a2a', '#d8b060', '#c8502a', '#e8e4dc', '#4a7ad8', '#d85a9a', '#4aa860', '#8a5ad8'];
const TECIDOS = ['#e8e0d0', '#c8302c', '#2a3a6a', '#2a7a4a', '#d8a020', '#7a3a6a', '#222028', '#e88aa8', '#3aa0c8'];
const ESTILOS = [['curto', 'Curto'], ['comprido', 'Comprido'], ['moicano', 'Moicano'], ['black', 'Black'], ['coque', 'Coque'], ['careca', 'Careca']];

export const SLOTS = [['chapeu', 'CABEÇA'], ['rosto', 'ROSTO'], ['pescoco', 'PESCOÇO'], ['costas', 'COSTAS'], ['estampa', 'CAMISA'], ['pe', 'TÊNIS']];
// preco = moedas · conq = conquista · como = o que fazer · prova(META) = segredo / desafio
export const ITENS = [
  ['chapeu', 'nada', 'Nada'], ['chapeu', 'bone', 'Boné vermelho'], ['chapeu', 'gorro', 'Gorro de Natal'],
  ['chapeu', 'cartola', 'Mini cartola', { preco: 5 }], ['chapeu', 'dourado', 'Boné Douradex', { preco: 8 }],
  ['chapeu', 'aureola', 'Auréola de aura', { conq: 'portoes', como: 'Zere o jogo' }], ['chapeu', 'coroa', 'Coroa', { conq: 'nota_s', como: 'Tire nota S na luta' }],
  ['chapeu', 'ferro', 'Coroa de ferro', { conq: 'ferro', como: 'Zere o jogo na Alma de Ferro' }],
  ['chapeu', 'mago', 'Chapéu de mago', { conq: 'final_c', como: 'Veja o final secreto' }], ['chapeu', 'pato', 'Pato de cabeça', { prova: M => M.egg && M.egg.pato, como: '??? Alguém no Plantão gosta de ser apertado' }],
  ['rosto', 'nada', 'Nada'], ['rosto', 'oculos', 'Óculos'], ['rosto', 'escuros', 'Óculos escuros', { conq: 'plantao', como: 'Sobreviva ao Plantão' }],
  ['rosto', 'tapaolho', 'Tapa-olho', { conq: 'navegador', como: 'Chegue às Américas' }], ['rosto', 'focinho', 'Focinho do Rosengo', { conq: 'fliperama', como: 'Recupere o boné do Rosengo' }],
  ['pescoco', 'nada', 'Nada'], ['pescoco', 'cachecol', 'Cachecol'], ['pescoco', 'corrente', 'Corrente de ouro', { preco: 12 }],
  ['pescoco', 'medalha', 'Medalha do vigia', { prova: M => M.sobra, como: 'Vença o Plantão com 35% de bateria ou mais' }],
  ['costas', 'nada', 'Nada'], ['costas', 'mochila', 'Mochila'], ['costas', 'capa', 'Capa vermelha', { preco: 10 }],
  ['costas', 'asas', 'Asas do bando', { conq: 'final_d', como: 'Veja o final do tempo' }], ['costas', 'goiaba', 'Goiabona', { prova: M => M.egg && M.egg.giro, como: '??? Deixe o boneco bem tonto' }],
  ['estampa', 'lisa', 'Lisa'], ['estampa', 'listras', 'Listrada'], ['estampa', 'sete', 'Camisa 67', { conq: 'segredos', como: 'Ache os 12 segredos' }],
  ['estampa', 'aura', 'Camisa AURA', { conq: 'moedas', como: 'Junte 40 moedas' }],
  ['pe', 'normal', 'Tênis comum'], ['pe', 'botas', 'Botas'], ['pe', 'fleguis', 'Uper fléguis', { preco: 15 }],
].map(([slot, id, nome, c = {}]) => Object.assign({ slot, id, nome, chave: ['nada', 'normal', 'lisa'].includes(id) ? slot + '_' + id : id }, c));
const PADRAO = { chapeu: 'bone', rosto: 'nada', pescoco: 'nada', costas: 'nada', estampa: 'lisa', pe: 'normal' };
const CORPO = { genero: 'menino', pele: PELES[1], cabelo: CABELOS[1], estilo: null, camisa: TECIDOS[0], calca: TECIDOS[2] };

export function criarAvatar(E, META, salvar, aoMudar) {
  const { THREE } = E;
  if (!META.look) {   // quem já tinha roupa escolhida continua com ela
    META.look = Object.assign({}, PADRAO); const r = META.roupa;
    const m = { bone: ['chapeu', 'bone'], cartola: ['chapeu', 'cartola'], dourado: ['chapeu', 'dourado'], aureola: ['chapeu', 'aureola'], capa: ['costas', 'capa'], corrente: ['pescoco', 'corrente'], fleguis: ['pe', 'fleguis'] }[r];
    if (m) META.look[m[0]] = m[1];
  }
  const corpo = () => { const c = Object.assign({}, CORPO, META.corpo || {}); if (!c.estilo) c.estilo = c.genero === 'menina' ? 'comprido' : 'curto'; return c; };
  const tem = it => !it.preco && !it.conq && !it.prova || META.owned[it.chave] || (it.conq && META.conq[it.conq]) || (it.prova && it.prova(META));

  const GEO = { c: new THREE.BoxGeometry(1, 1, 1), e: new THREE.IcosahedronGeometry(1, 1), k: new THREE.ConeGeometry(1, 1, 10), t: new THREE.CylinderGeometry(1, 1, 1, 12), r: new THREE.TorusGeometry(1, .16, 6, 20) };
  const MATS = {};
  const mat = c => MATS[c] || (MATS[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
  function boneco(C, L, passo = 0) {
    const g = new THREE.Group();
    const p = (geo, cor, x, y, z, sx, sy = sx, sz = sx, pai = g) => { const m = new THREE.Mesh(GEO[geo], mat(cor)); m.position.set(x, y, z); m.scale.set(sx, sy, sz); pai.add(m); return m; };
    const menina = C.genero === 'menina';
    for (const s of [-1, 1]) {   // pernas, com o passinho
      const perna = new THREE.Group(); perna.position.set(s * .13, .74, 0); perna.rotation.x = passo * s * .45; g.add(perna);
      p('c', C.calca, 0, -.3, 0, .2, .6, .22, perna);
      if (L.pe === 'botas') p('c', '#5a3a22', 0, -.57, .03, .23, .28, .3, perna);
      else { p('c', L.pe === 'fleguis' ? '#f4f4f4' : '#3a2a2a', 0, -.65, .05, .23, .13, .33, perna); if (L.pe === 'fleguis') p('c', '#e8c84a', 0, -.7, .05, .24, .04, .34, perna); }
      const braco = new THREE.Group(); braco.position.set(s * (menina ? .31 : .34), 1.27, 0); braco.rotation.x = -passo * s * .4; braco.rotation.z = s * .12; g.add(braco);
      p('c', C.camisa, 0, -.12, 0, .14, .26, .16, braco); p('c', C.pele, 0, -.38, 0, .11, .28, .12, braco); p('e', C.pele, 0, -.55, 0, .075, .075, .075, braco);
    }
    p('c', C.camisa, 0, 1.04, 0, menina ? .46 : .52, .6, .3);
    if (menina) p('k', C.calca, 0, .73, 0, .36, .34, .27);
    if (L.estampa === 'listras') for (const y of [.9, 1.05, 1.2]) p('c', '#ffffff', 0, y, 0, menina ? .47 : .53, .05, .31);
    if (L.estampa === 'sete' || L.estampa === 'aura') {
      const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const x = cv.getContext('2d'); x.fillStyle = '#241726'; x.fillRect(0, 0, 64, 32); x.fillStyle = '#ffd23a'; x.font = 'bold 22px monospace'; x.textAlign = 'center'; x.fillText(L.estampa === 'sete' ? '67' : 'AURA', 32, 24);
      const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.PlaneGeometry(.38, .19), new THREE.MeshBasicMaterial({ map: t })); m.position.set(0, 1.08, .156); g.add(m);
    }
    p('t', C.pele, 0, 1.38, 0, .08, .12, .08);
    p('e', C.pele, 0, 1.68, 0, .3, .31, .29);
    for (const s of [-1, 1]) { p('c', '#17121a', s * .11, 1.7, .28, .055, .07, .03); if (menina) p('c', '#e88aa8', s * .17, 1.6, .26, .07, .03, .03); }
    p('c', '#7a3a34', 0, 1.55, .278, .11, .025, .02);
    const h = C.cabelo, E_ = C.estilo;
    if (E_ !== 'careca') {
      if (E_ === 'black') p('e', h, 0, 1.87, -.07, .42, .34, .37);
      else if (E_ === 'moicano') for (let i = 0; i < 5; i++) p('c', h, 0, 2.02 - Math.abs(i - 2) * .05, .18 - i * .1, .09, .17, .11);
      else { p('e', h, 0, 1.85, -.045, .325, .21, .32); p('c', h, 0, 1.88, .2, .44, .09, .12); }
      if (E_ === 'comprido') { p('c', h, 0, 1.52, -.22, .56, .66, .16); for (const s of [-1, 1]) p('c', h, s * .29, 1.62, -.02, .1, .42, .22); }
      if (E_ === 'coque') p('e', h, 0, 2.07, -.12, .16);
    }
    const c = L.chapeu, alto = E_ === 'black' ? .12 : 0;
    if (c === 'bone' || c === 'dourado') { const cor = c === 'bone' ? '#c8302c' : '#d8a020'; p('t', cor, 0, 1.96 + alto, 0, .31, .15, .31); p('c', cor, 0, 1.91 + alto, .33, .34, .04, .24); if (c === 'dourado') p('c', '#fff2a0', 0, 1.97 + alto, .31, .14, .07, .02); }
    if (c === 'rosengo') { p('t', '#e0782e', 0, 1.97 + alto, 0, .315, .17, .315); p('e', '#c25e1e', 0, 2.05 + alto, 0, .3, .13, .3); p('t', '#8a4a20', 0, 1.9 + alto, 0, .325, .05, .325); p('c', '#8a4a20', 0, 1.9 + alto, .36, .4, .04, .3); p('e', '#ffd24a', 0, 2 + alto, .31, .06, .06, .02); p('e', '#8a4a20', 0, 2.18 + alto, 0, .04); }   // o boné do Rosengo, emprestado
    if (c === 'gorro') { p('t', '#ffffff', 0, 1.92 + alto, 0, .32, .09, .32); const k = p('k', '#d0201a', .05, 2.15 + alto, 0, .27, .4, .27); k.rotation.z = -.25; p('e', '#ffffff', .11, 2.35 + alto, 0, .085); }
    if (c === 'cartola') { p('t', '#17151c', 0, 1.95 + alto, 0, .33, .04, .33); p('t', '#17151c', 0, 2.15 + alto, 0, .2, .38, .2); p('t', '#c8202c', 0, 2.02 + alto, 0, .205, .07, .205); }
    if (c === 'aureola') { const r = p('r', '#ffe97a', 0, 2.22 + alto, 0, .25); r.rotation.x = Math.PI / 2; }
    if (c === 'ferro') { p('t', '#5a626c', 0, 1.99 + alto, 0, .25, .13, .25); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; p('k', i % 2 ? '#8a94a0' : '#3a4048', Math.cos(a) * .21, 2.13 + alto, Math.sin(a) * .21, .045, i % 2 ? .2 : .12, .045); } p('k', '#c8302c', 0, 2.02 + alto, .25, .06, .06, .03); }
    if (c === 'coroa') { p('t', '#f4c828', 0, 1.99 + alto, 0, .24, .12, .24); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; p('k', '#f4c828', Math.cos(a) * .2, 2.12 + alto, Math.sin(a) * .2, .05, .14, .05); } }
    if (c === 'mago') { p('t', '#3a2a8a', 0, 1.94 + alto, 0, .44, .03, .44); p('k', '#3a2a8a', 0, 2.24 + alto, 0, .27, .6, .27); p('e', '#ffe97a', 0, 2.14 + alto, .22, .05); }
    if (c === 'pato') { p('e', '#f4c828', 0, 2.07 + alto, 0, .19, .13, .22); p('e', '#f4c828', 0, 2.25 + alto, .1, .11); p('c', '#e8701c', 0, 2.22 + alto, .23, .09, .04, .09); for (const s of [-1, 1]) p('c', '#111111', s * .05, 2.29 + alto, .19, .025, .025, .025); }
    if (L.rosto === 'oculos' || L.rosto === 'escuros') { for (const s of [-1, 1]) { if (L.rosto === 'escuros') p('c', '#101014', s * .12, 1.7, .31, .17, .11, .02); else { const r = p('r', '#222222', s * .12, 1.7, .31, .075); r.scale.z = .075; } } p('c', '#222222', 0, 1.72, .31, .08, .02, .02); }
    if (L.rosto === 'tapaolho') { p('c', '#101014', -.11, 1.7, .31, .14, .12, .02); p('c', '#101014', 0, 1.8, .29, .56, .025, .02); }
    if (L.rosto === 'focinho') { const f = p('t', '#f06ac4', 0, 1.61, .32, .1, .08, .1); f.rotation.x = Math.PI / 2; for (const s of [-1, 1]) p('c', '#7a2a5a', s * .035, 1.61, .37, .025, .05, .02); }
    if (L.pescoco === 'cachecol') { p('t', '#2a8a5a', 0, 1.38, 0, .17, .11, .17); p('c', '#2a8a5a', .13, 1.18, .17, .13, .36, .05); }
    if (L.pescoco === 'corrente') { const r = p('r', '#ffd23a', 0, 1.27, .17, .13); r.scale.z = .1; p('c', '#ffd23a', 0, 1.12, .18, .1, .1, .04); }
    if (L.pescoco === 'medalha') { for (const s of [-1, 1]) { const f = p('c', '#2a5ad8', s * .05, 1.24, .165, .035, .22, .02); f.rotation.z = s * .4; } const m = p('t', '#e8e8f0', 0, 1.1, .18, .08, .03, .08); m.rotation.x = Math.PI / 2; }
    if (L.costas === 'mochila') { p('c', '#3a6a9a', 0, 1.05, -.27, .4, .46, .22); p('c', '#2a4a70', 0, .96, -.4, .28, .2, .06); }
    if (L.costas === 'capa') { const m = p('c', '#b8202c', 0, .88, -.23, .62, .94, .04); m.rotation.x = .12; }
    if (L.costas === 'asas') for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const m = p('c', i % 2 ? '#8a7a70' : '#a89888', s * (.35 + i * .14), 1.2 - i * .07, -.2, .16, .52 - i * .07, .04); m.rotation.z = s * (.5 + i * .12); }
    if (L.costas === 'goiaba') { p('e', '#8ac048', 0, 1.05, -.42, .3); p('c', '#5a3a22', 0, 1.37, -.42, .04, .12, .04); }
    return g;
  }

  let R = null; const cena = new THREE.Scene(), cam = new THREE.OrthographicCamera(-.93, .93, 2.42, -.06, .1, 20);
  cam.position.set(0, .5, 6); cam.rotation.x = 0; cam.position.y = 0;
  cena.add(new THREE.HemisphereLight(0xffffff, 0x706070, 2.2)); { const d = new THREE.DirectionalLight(0xffffff, 1.4); d.position.set(2, 4, 5); cena.add(d); }
  let atual = null;
  // desenha o boneco num canvas 2D, virado "ang" radianos
  function desenha(g, w, h, look, cp, ang = 0, passo = 0) {
    if (!R) { const c = document.createElement('canvas'); R = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: false, preserveDrawingBuffer: true }); R.setPixelRatio(1); R.setClearColor(0, 0); }
    if (atual) { cena.remove(atual); atual.traverse(o => { if (o.material && o.material.map) { o.material.map.dispose(); o.material.dispose(); o.geometry.dispose(); } }); }
    atual = boneco(cp || corpo(), look || META.look, passo); atual.rotation.y = ang; cena.add(atual);
    R.setSize(w, h, false); const alt = 2.5, larg = alt * w / h; cam.left = -larg / 2; cam.right = larg / 2; cam.top = 2.45; cam.bottom = -.05; cam.updateProjectionMatrix();
    R.render(cena, cam); g.clearRect(0, 0, w, h); g.drawImage(R.domElement, 0, 0);
  }

  /* ---------------- o criador ---------------- */
  const css = document.createElement('style');
  css.textContent = `
  #criaP{justify-content:flex-start;gap:8px;padding:12px 12px 12px;font-family:'VT323',monospace;color:#ece6cf;background:radial-gradient(ellipse at 30% 40%,#2a2146,#07050c 75%);overflow:hidden}
  #criaP>*{margin:0!important}
  #criaP h2{font-size:clamp(24px,5vmin,40px)}
  #criaP .corpo{display:flex;gap:14px;width:min(100%,980px);flex:1;min-height:0}
  #criaP .palco{width:36%;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:0}
  #criaP .palco canvas{flex:1;min-height:0;max-width:100%;aspect-ratio:3/4;image-rendering:pixelated;cursor:grab;touch-action:none;background:radial-gradient(ellipse 60% 8% at 50% 96%,rgba(255,217,74,.35),transparent 70%)}
  #criaP .palco small{opacity:.7;font-size:15px}
  #criaP .lado{flex:1;display:flex;flex-direction:column;min-height:0;text-align:left;gap:6px}
  #criaP .abas{display:flex;flex-wrap:wrap;gap:4px}
  #criaP button{font:inherit;font-size:clamp(15px,2.8vmin,20px);color:#ece6cf;background:rgba(255,255,255,.06);border:2px solid rgba(236,230,207,.3);border-radius:7px;padding:5px 9px;cursor:pointer;touch-action:manipulation}
  #criaP button.sel{border-color:#9fe3aa;background:rgba(159,227,170,.18)}
  #criaP .lista{flex:1;overflow:auto;touch-action:pan-y;display:flex;flex-wrap:wrap;gap:6px;align-content:flex-start}
  #criaP .lista .item{flex:1 1 150px;text-align:left;line-height:1.1;touch-action:pan-y}
  #criaP .item small{display:block;font-size:.76em;opacity:.8}
  #criaP .item.trava{opacity:.62;border-style:dashed}
  #criaP .item.livre small{color:#9fe3aa}
  #criaP .rotulo{width:100%;color:#ffd94a;font-size:18px}
  #criaP .bola{width:40px;height:40px;border-radius:50%;padding:0;border-width:3px}
  #criaP .bola.sel{border-color:#9fe3aa;transform:scale(1.15)}
  #criaP .ok{background:#ffd94a;color:#1a1300;border-color:#ffd94a;align-self:center;min-height:42px!important}`;
  document.head.appendChild(css);
  const P = document.createElement('div'); P.className = 'overlay hidden panel'; P.id = 'criaP'; P.style.zIndex = 48; document.body.appendChild(P);
  let aba = 'corpo', rasc = null, ang = .35, vel = .6, raf = 0, arrasta = null, voltas = 0, resolve = null, skinsDe = null;
  const bolas = (campo, cores) => cores.map(c => `<button class="bola ${rasc[campo] === c ? 'sel' : ''}" data-f="${campo}" data-v="${c}" style="background:${c}" aria-label="${campo}"></button>`).join('');
  function pinta() {
    const ok = ITENS.filter(tem).length;
    const abas = [['corpo', 'APARÊNCIA'], ['cores', 'CORES'], ...SLOTS, ['skins', 'PERSONAGENS'], ...(api && api.passaros ? [['passaro', 'PÁSSARO']] : [])];
    let h = '';
    if (aba === 'corpo') h = `<div class="rotulo">CORPO</div>${[['menino', 'Menino'], ['menina', 'Menina']].map(([v, n]) => `<button class="${rasc.genero === v ? 'sel' : ''}" data-f="genero" data-v="${v}">${n}</button>`).join('')}<div class="rotulo">PELE</div>${bolas('pele', PELES)}<div class="rotulo">CABELO</div>${ESTILOS.map(([v, n]) => `<button class="${rasc.estilo === v ? 'sel' : ''}" data-f="estilo" data-v="${v}">${n}</button>`).join('')}`;
    else if (aba === 'cores') h = `<div class="rotulo">COR DO CABELO</div>${bolas('cabelo', CABELOS)}<div class="rotulo">CAMISA</div>${bolas('camisa', TECIDOS)}<div class="rotulo">CALÇA</div>${bolas('calca', TECIDOS)}`;
    else if (aba === 'skins') h = skinsDe();
    else if (aba === 'passaro') h = api.passaros();
    else h = ITENS.filter(i => i.slot === aba).map(it => { const l = tem(it), uso = META.look[aba] === it.id; const pode = !l && it.preco && E.saldo() >= it.preco;
      return `<button class="item ${uso ? 'sel' : l ? 'livre' : 'trava'}" data-i="${it.id}">${it.nome}<small>${uso ? '✔ em uso' : l ? 'LIBERADO' : it.preco ? `BLOQUEADO · ${pode ? 'comprar por' : 'custa'} ${it.preco} moedas` : 'BLOQUEADO · ' + it.como}</small></button>`; }).join('');
    const rolagem = P.querySelector('.lista') ? P.querySelector('.lista').scrollTop : 0;
    if (!P.querySelector('.corpo')) P.innerHTML = `<h2>QUEM É VOCÊ?</h2><div class="corpo"><div class="palco"><canvas width="144" height="192"></canvas><small>arraste pra girar</small></div><div class="lado"><div class="abas"></div><div class="conta"></div><div class="lista"></div></div></div><button class="ok">PRONTO ▶</button>`;
    P.querySelector('.abas').innerHTML = abas.map(([v, n]) => `<button class="${aba === v ? 'sel' : ''}" data-aba="${v}">${n}</button>`).join('');
    P.querySelector('.conta').textContent = `Itens liberados: ${ok}/${ITENS.length} · moedas: ${E.saldo()}`;
    P.querySelector('.lista').innerHTML = h; P.querySelector('.lista').scrollTop = rolagem;
    if (aba === 'skins') skinsDe.depois(P.querySelector('.lista'));
    if (aba === 'passaro') api.passaros.depois(P.querySelector('.lista'), pinta);
    P.querySelector('.palco small').textContent = aba === 'passaro' ? 'ele aparece quando você pede uma dica' : 'arraste pra girar';
  }
  function laco() {
    raf = requestAnimationFrame(laco);
    const cv = P.querySelector('canvas'); if (!cv) return;
    if (!arrasta) { ang += vel / 60; vel += (.6 - vel) * .02; }
    if (aba === 'passaro' && api.passaros) { api.passaros.palco(cv.getContext('2d'), 144, 192, performance.now() / 1000); return; }
    if (META.skin === 'voce') desenha(cv.getContext('2d'), 144, 192, META.look, rasc, ang);
    else { const g = cv.getContext('2d'); g.clearRect(0, 0, 144, 192); g.drawImage(E.skinCanvas(), 0, 0, 144, 192); }
    if (Math.abs(voltas) > 31.4 && !(META.egg && META.egg.giro)) { META.egg = Object.assign({}, META.egg, { giro: 1 }); salvar(); E.sfx && E.sfx.chime(); pinta(); P.querySelector('.conta').textContent = 'SEGREDO! O boneco ficou tonto: GOIABONA liberada.'; }
  }
  P.addEventListener('pointerdown', e => { if (e.target.tagName === 'CANVAS' && e.target.closest('.palco')) { arrasta = { x: e.clientX }; e.target.setPointerCapture(e.pointerId); } });
  P.addEventListener('pointermove', e => { if (!arrasta) return; const d = (e.clientX - arrasta.x) * .025; arrasta.x = e.clientX; ang += d; voltas += d; vel = d * 20; });
  P.addEventListener('pointerup', () => { arrasta = null; });
  P.addEventListener('pointercancel', () => { arrasta = null; });
  P.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !rasc) return;
    E.tone && E.tone(600, .05, .03, 'square');
    if (b.classList.contains('ok')) { META.corpo = rasc; rasc = null; cancelAnimationFrame(raf); salvar(); aoMudar(); P.classList.add('hidden'); const r = resolve; resolve = null; E.lockPtr && E.lockPtr(); r && r(); return; }
    if (b.dataset.aba) { aba = b.dataset.aba; if (aba === 'passaro') api.passaros.abre(); P.querySelector('.lista').scrollTop = 0; }
    if (b.dataset.f) { rasc[b.dataset.f] = b.dataset.v; if (b.dataset.f === 'genero') rasc.estilo = b.dataset.v === 'menina' ? 'comprido' : 'curto'; META.skin = 'voce'; }
    if (b.dataset.i) { const it = ITENS.find(i => i.slot === aba && i.id === b.dataset.i); if (!tem(it)) { if (!it.preco || E.saldo() < it.preco) return; META.gastas = (META.gastas || 0) + it.preco; META.owned[it.chave] = 1; E.tone && E.tone(1046, .2, .05, 'triangle'); } META.look[aba] = it.id; META.skin = 'voce'; salvar(); aoMudar(); }
    pinta();
  });
  const api = {
    corpo, desenha, tem,
    liberarTudo() { for (const it of ITENS) META.owned[it.chave] = 1; META.egg = { pato: 1, giro: 1 }; },
    abrir(skins, abaInicial = 'corpo') {
      return new Promise(res => {
        skinsDe = skins; rasc = corpo(); resolve = res; aba = abaInicial; voltas = 0; P.innerHTML = ''; pinta(); P.classList.remove('hidden');
        try { document.exitPointerLock && document.exitPointerLock(); } catch (e) {}
        cancelAnimationFrame(raf); laco();
      });
    },
  };
  return api;
}
