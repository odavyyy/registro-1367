// O seu personagem em 3D: o mesmo boneco (boneco3d.js) aparece no criador, anda pelo mundo e luta nas batalhas 2D.
import { criaBoneco, criaFigurinha, matVivo } from './boneco3d.js';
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
  function fotografa(rig, g, w, h, ang = 0, alt = 2.5, x = 0, y = 0) {
    garanteR(); rig.g.rotation.y = ang; cena.add(rig.g);
    R.setSize(w, h, false); const larg = alt * w / h; cam.left = -larg / 2; cam.right = larg / 2; cam.top = alt - .05; cam.bottom = -.05; cam.updateProjectionMatrix();
    R.render(cena, cam); g.clearRect(x, y, w, h); g.drawImage(R.domElement, x, y); cena.remove(rig.g);
  }
  // desenha o boneco num canvas 2D. estado: pose do boneco3d.js (sem ele, em pé e parado; passo = 1 ou -1 dá o passinho)
  function desenha(g, w, h, look, cp, ang = 0, passo = 0, estado = null) {
    const r = rigTela(cp || corpo(), look || META.look);
    if (estado) r.poe(estado); else r.forca({ p0: -passo * .45, p1: passo * .45, b0: passo * .4, b1: -passo * .4 });
    fotografa(r, g, w, h, ang);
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
    if (META.skin === 'voce') desenha(cv.getContext('2d'), 144, 192, META.look, rasc, ang, 0, { t: performance.now() / 1000 });
    else { const g = cv.getContext('2d'); g.clearRect(0, 0, 144, 192); g.drawImage(E.skinCanvas(), 0, 0, 144, 192); }   // o elenco é figurinha: aparece parado, como nos cartões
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
    corpo, desenha, tem, rigDe, matMundo, matTela, fotografa,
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
