import { criarAvatar } from './avatar.js';
import { instalarPremios } from './premios.js';
import { desenhaBota } from './fases/masmorra-bota.js';
import { instalarAvatarMundo } from './avatar-mundo.js';
import { instalarMao } from './mao.js';
import { instalarTensao } from './tensao.js';
import { instalarPassaro } from './passaro.js';
import { instalarDialogo } from './dialogo.js';
// Coisas que valem o jogo inteiro: conversas com caixa de diálogo, moedas, conquistas, skins e a câmera em 3ª pessoa.
// Tudo que precisa durar entre partidas fica em localStorage 'registro1367-meta'.
export function instalar(E) {
  const { THREE } = E, S = E.state, $ = id => document.getElementById(id);
  const KEY = 'registro1367-meta';
  const META = Object.assign({ coins: {}, conq: {}, zerou: false, skin: 'voce', roupa: 'bone', owned: { voce: 1, bone: 1 }, gastas: 0 },
    (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
  // v1.18.0: E.metaGuarda (main.js) existe durante uma sessão da SELEÇÃO DE CAPÍTULOS: as missões que só se fazem uma vez continuam gravadas como estavam antes dela
  const salvar = () => { try { localStorage.setItem(KEY, JSON.stringify(E.metaGuarda ? { ...META, ...E.metaGuarda } : META)); } catch (e) {} };
  E.META = META; E.salvarMeta = salvar;

  /* ---------------- caixa de diálogo: dialogo.js (retrato, nome, digitação, animação) ---------------- */
  instalarDialogo(E);
  const css = document.createElement('style');
  css.textContent = `
    #avHud{position:absolute;right:max(1.2%,env(safe-area-inset-right));top:12%;font-family:'VT323',monospace;color:#ffd23a;font-size:3vmin;z-index:4;text-shadow:1px 1px 0 #000;pointer-events:none}
    .grid3{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(26vmin,100%),1fr));gap:1.2vmin;width:min(96%,980px);max-height:62vh;overflow:auto;touch-action:pan-y;overscroll-behavior:contain;flex-shrink:0;margin:.4em 0 .8em;padding:.2em}
    .grid3 .c{border:2px solid rgba(236,230,207,.3);padding:.5em;font-family:'VT323',monospace;color:#ece6cf;background:rgba(255,255,255,.04);text-align:left;cursor:pointer;font-size:3vmin;line-height:1.1}
    .grid3 .c small{display:block;opacity:.7;font-size:.8em}
    .grid3 .c.ok{border-color:#ffd23a}
    .grid3 .c.sel{border-color:#9fe3aa;background:rgba(159,227,170,.12)}
    .grid3 .c.foco{outline:3px solid #ffd94a;outline-offset:2px;background:rgba(255,217,74,.14)}
    .grid3 .c.lock{opacity:.45;cursor:default}
    .grid3 canvas{width:100%;height:16vmin;image-rendering:pixelated;background:rgba(255,255,255,.05);display:block;margin-bottom:.3em;object-fit:contain}`;
  document.head.appendChild(css);

  /* ---------------- conquistas ---------------- */
  const CONQ = [
    ['fita', 'Aperte o play', 'Coloque a fita no videocassete.'],
    ['capinha', 'Procura-se', 'Leia os 7 cartazes do Cavalo Capinha.'],
    ['penas', 'Três penas', 'Ache as 3 penas nas salas amarelas.'],
    ['navegador', 'É por ali, confia', 'Chegue às Américas em 1491.'],
    ['plantao', 'Seis da manhã', 'Sobreviva ao Plantão no Clubex.'],
    ['sem_olhos', 'Ele não enxerga', 'Termine a folhinha sem pintar os olhos.'],
    ['espeto', 'Só se pedir', 'Peça um espeto pro Serjão.'],
    ['orelha', 'Au.', 'Monte no Cachorro Orelha.'],
    ['fliperama', 'Boné de volta', 'Recupere o boné do El Rosengo no fliperama.'],
    ['nocaute', 'Nocaute!', 'Vença o Passarex na luta.'],
    ['nota_s', 'Nota S', 'Tire nota S na luta.'],
    ['parry', 'Rosa é parry', 'Faça 5 parries numa luta.'],
    ['soro', 'Café de Naviraí', 'Leve o café pra polícia a tempo.'],
    ['segredos', 'Sabe demasiado', 'Ache os 12 segredos do Clubex.'],
    ['moedas', 'Rei do Ouro', 'Junte 40 moedas.'],
    ['radio', 'Clubex FM', 'Ligue a rádio.'],
    ['zuprum', 'Carambufa bibilulú', 'Converse com o ser da bolha na floresta de cogumelos.'],
    ['final_a', 'Fita ejetada', 'Veja o final A.'],
    ['final_b', 'Conexão perdida', 'Veja o final B.'],
    ['final_c', 'Registro 1368', 'Veja o final secreto.'],
    ['piado', 'O Piado Supremo', 'Vença a forma final do Passarex no final C.'],
    ['conexao', 'Última linha', 'Vença o Piado Supremo corrompido, sozinho, no final B.'],
    ['juizo', 'Eu sempre sei', 'Alguém lembra de uma coisa que não aconteceu.'],
    ['piado_todos', 'Ninguém ficou no chão', 'Vença o Piado Supremo com todos os amigos de pé.'],
    ['colombo', 'Não tá no mapa', 'Um segredo que fica muito longe daqui.'],
    ['final_d', 'Ele nunca foi mau', 'Um final que não acontece em 1997.'],
    ['portoes', 'Portões abertos', 'Entre nos Portões do Clubex (zerar o jogo).'],
    // v2.18: Acerolândia, a árvore e o passeio com amigos
    ['larenjo', 'Primo favorito', 'Ouça tudo o que o El Larenjo tem pra contar.'],
    ['bolo', 'Bolo dourado', 'Leve 5 acerolas douradas pra Dona Acerolinda.'],
    ['batida', 'Batida dos Acerolitos', 'Aprenda a batida com os gêmeos do estúdio.'],
    ['requisitos', 'Acerolito honorário', 'Passe na prova do Mestre Acerolius.'],
    ['zeze', 'Pega o Zezé', 'Pegue o Zezé três vezes no pega-pega.'],
    ['acerolandia', 'Que isso? Tudo isso?', 'Ache os 6 segredos de Acerolândia.'],
    ['gruta', 'As pedras cantam', 'Abra a gruta do Brejo das Acerolas.'],
    ['flecha', 'Na mosca', 'Acerte o alvo que só existe do outro lado do boné.'],
    ['runas', 'Olhos do outro lado', 'Ache as 4 marcas escondidas na árvore do Passarex.'],
    ['passeio', 'Turistas do Clubex', 'Descubra um segredo que só aparece passeando com amigos.'],
    // v2.19: diário, final alternativo, Homem-Cerolitos e o terço perdido
    ['diario', 'Caderno cheio', 'Complete todas as páginas do diário.'],
    ['outra_navirai', 'A outra Naviraí', 'Volte no tempo depois de vencer o Colombo e reencontre a praça.'],
    ['cerolitosman', 'Vizinho amigável', 'Descubra o segredo (mal guardado) do Homem-Cerolitos.'],
    ['terco', 'Milagre de tênis', 'Devolva o terço perdido ao padre.'],
    // v1.5.0
    ['oco', 'Pé de cogumelo', 'Suba o oco da árvore do Passarex sem cair nenhuma vez.'],
    ['barris', 'Entregue por barril', 'Cruze o sonho inteiro da fita de barril em barril.'],
    // v1.8.0: a Vila do Precipício
    ['vilarejo', 'Morador honorário', 'Ajude os cinco moradores da Vila do Precipício.'],
    ['masmorra', 'Cliente da masmorra', 'Vença cinco ondas na masmorra da Vila do Precipício.'],
    ['masmorra15', 'Síndico do subsolo', 'Vença quinze ondas na masmorra numa tentativa só.'],
    ['outroeu', 'Que cara é essa?', 'Converse com os seis moradores que mudam de corpo do outro lado do boné.'],
    // v1.0
    ['ferro', 'O Mais Lendário do Clubex', 'Zere o jogo no modo Alma de Ferro.'],
    ['calcada', 'Prossegui', 'Proteja a Calçada Sagrada.'],
    ['quenada', 'QUE NADA!', 'Esteja lá quando o Bicho que Sabe não souber.'],
    ['pastel', 'A pontinha do pastel', 'Assista à aula do professor Edy até o fim.'],
    ['evitor', 'É Victor!', 'Acerte o nome dele. Uma hora.'],
  ];
  E.CONQ = CONQ;
  instalarPremios(E, { META, CONQ, salvar });   // premios.js: E.conquista, os metais, as moedas e a faixa

  /* ---------------- moedas ---------------- */
  const coinTex = E.canvasTex(32, 32, g => {
    g.fillStyle = '#c8901a'; g.beginPath(); g.arc(16, 16, 15, 0, 7); g.fill();
    g.fillStyle = '#ffd23a'; g.beginPath(); g.arc(16, 16, 12, 0, 7); g.fill();
    g.fillStyle = '#a8700a'; g.font = 'bold 13px monospace'; g.textAlign = 'center'; g.fillText('67', 16, 21);
  });
  E.totalMoedas = () => Object.keys(META.coins).length;
  // META.ganhas (v1.12): moedas ganhas jogando os modos sem fim. Contam no saldo, não na coleção do mapa
  E.saldo = () => E.totalMoedas() + (META.ganhas || 0) - (META.gastas || 0);
  E.ganhaMoedas = n => { if (!(n > 0)) return; META.ganhas = (META.ganhas || 0) + Math.round(n); salvar(); E.tone(1320, .08, .05, 'square'); E.tone(1760, .12, .05, 'square', null, .07); hudMoedas(true); };
  // E.moedas([[x, y, z], ...]): moedas girando que você pega só de passar por cima (ficam pegas pra sempre)
  // id: de que lugar elas são (a avenida continua com as moedas dela mesmo estando no mapa do centro)
  E.moedas = (lista, de) => {
    const L = E.L, lugar = de || L.id;
    META.coinTot = META.coinTot || {}; if (META.coinTot[lugar] !== lista.length) { META.coinTot[lugar] = lista.length; salvar(); }
    lista.forEach(([x, y, z], i) => {
      const id = lugar + ':' + i; if (META.coins[id]) return;
      const m = E.add(new THREE.Group());
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .05, 12), E.lam({ color: 0xc8901a })); aro.rotation.x = Math.PI / 2; m.add(aro);
      for (const s of [1, -1]) { const f = new THREE.Mesh(new THREE.CircleGeometry(.22, 12), E.basic({ map: coinTex, transparent: true, alphaTest: .5 })); f.position.z = s * .027; if (s < 0) f.rotation.y = Math.PI; m.add(f); }
      m.position.set(x, y ?? (E.ground(x, z) + .7), z);
      m.userData.coin = { id, y: m.position.y, ph: i };
      (L.coins = L.coins || []).push(m);
    });
  };
  function tickMoedas(dt) {
    const L = E.L; if (!L || !L.coins) return;
    const p = E.player.pos;
    for (const m of L.coins) {
      if (!m.visible) continue;
      const c = m.userData.coin; m.rotation.y += dt * 3; m.position.y = c.y + Math.sin(L.t * 2 + c.ph) * .06;
      if (Math.hypot(m.position.x - p.x, m.position.z - p.z) < .8 && Math.abs(m.position.y - (E.player.camY - .9)) < 1.6) {
        m.visible = false; META.coins[c.id] = 1; salvar();
        E.tone(1320, .08, .05, 'square'); E.tone(1760, .12, .05, 'square', null, .07);
        hudMoedas(true);
        if (E.totalMoedas() >= 40) E.conquista('moedas');
      }
    }
  }
  const avHud = document.createElement('div'); avHud.id = 'avHud'; avHud.style.opacity = 0; $('wrap').appendChild(avHud);
  let hudT = 0;
  function hudMoedas(show) { avHud.textContent = '🪙 ' + E.saldo(); if (show) hudT = 3; }

  /* ---------------- skins e roupas ---------------- */
  // personagens (depois de zerar) e roupas pra você mesmo; algumas custam moedas, outras vêm de conquistas
  const SKINS = [
    { id: 'voce', nome: 'Você', info: 'quem assiste a fita' },
    { id: 'acerolito', nome: 'Acerolito', info: 'grátis ao zerar', club: 'acerolito' },
    { id: 'rosengo', nome: 'El Rosengo', info: 'conquista “Boné de volta” ou 15 moedas', club: 'rosengo', conq: 'fliperama', preco: 15 },
    { id: 'douradex', nome: 'Douradex', info: 'conquista “É por ali, confia”', club: 'douradex', conq: 'navegador' },
    { id: 'serjao', nome: 'Serjão dos Espetos', info: 'conquista “Só se pedir”', club: 'serjao', conq: 'espeto' },
    { id: 'macaco', nome: 'Macaco', info: '10 moedas', club: 'macaco', preco: 10 },
    { id: 'mago', nome: 'Mago', info: '15 moedas', club: 'mago', preco: 15 },
    { id: 'bicho', nome: 'Bicho Que Sabe', info: '20 moedas', club: 'bicho', preco: 20 },
    { id: 'homem', nome: 'Homem-Distinto', info: 'conquista “Sabe demasiado” ou 30 moedas', club: 'homemDistinto', conq: 'segredos', preco: 30 },
    { id: 'passarex', nome: 'Passarex', info: 'final secreto ou 40 moedas', club: 'passarex', conq: 'final_c', preco: 40 },
  ];
  E.SKINS = SKINS;
  E.liberarTudo = () => {   // código 1367: libera capítulos, skins, roupas, conquistas e os finais
    META.zerou = true; META.ted = 1; META.mari = 1; for (const it of SKINS) META.owned[it.id] = 1; AV.liberarTudo();
    for (const c of CONQ) if (!META.conq[c[0]]) { META.conq[c[0]] = Date.now(); META.premio[c[0]] = 1; }   // liberada por código não paga moeda
    salvar();
    try { const f = JSON.parse(localStorage.getItem('registro1367-finais')) || []; localStorage.setItem('registro1367-finais', JSON.stringify([...new Set([...f, 'A', 'B', 'C', 'D'])])); } catch (e) {}
  };
  const liberado = it => META.owned[it.id] || (it.conq && META.conq[it.conq]) || (it.id === 'acerolito' && META.zerou);
  const AV = criarAvatar(E, META, salvar, () => pintaSkin());
  E.corpo = AV.corpo; E.avatar = AV;
  // a figura atual (skin ou você + roupa), de frente
  const skinC = document.createElement('canvas'); skinC.width = 96; skinC.height = 128;
  const roupa = () => E.boneNaCabeca && E.boneNaCabeca() ? { ...META.look, chapeu: 'rosengo' } : META.look;   // com o boné do Rosengo vestido, ele entra no lugar do seu chapéu
  E.pintaSkin = () => pintaSkin();
  function pintaSkin() {   // o retrato de corpo inteiro (diálogos e telas). No mundo e nas batalhas quem aparece é o boneco 3D
    const g = skinC.getContext('2d'); g.clearRect(0, 0, 96, 128);
    const sk = SKINS.find(s => s.id === META.skin) || SKINS[0];
    if (sk.club) { const ci = E.clubImg(sk.club); ci.ready.then(() => { const h = 128, w = Math.min(96, h * ci.aspect), hh = w / ci.aspect; g.clearRect(0, 0, 96, 128); g.drawImage(ci.img, (96 - w) / 2, 128 - hh, w, hh); }); }
    else AV.desenha(g, 96, 128, roupa());
  }
  E.skinCanvas = () => skinC;

  /* ---------------- câmera: 1ª pessoa, 3ª por trás (sobre o ombro) e 3ª de frente — V alterna ---------------- */
  const MUNDO = instalarAvatarMundo(E, { META, S, AV, roupa }), av = MUNDO.av; E.avatarDbg = MUNDO.dbg; E.roupaAtual = roupa;
  const ray = new THREE.Raycaster(), head = new THREE.Vector3(), back = new THREE.Vector3(), lado = new THREE.Vector3();
  const modo = () => (E.OPT.cam | 0) % 3;
  E.camModo = modo;
  E.third = () => modo() > 0 && S.started && !S.ended;
  E.trocaCamera = () => {
    E.OPT.cam = (modo() + 1) % 3; E.OPT.third = E.OPT.cam > 0; E.salvarOpt && E.salvarOpt();
    E.toast(['1ª pessoa', '3ª pessoa · por trás', '3ª pessoa · de frente'][E.OPT.cam] + '<small>[V] troca a câmera</small>');
  };
  // direção pra onde VOCÊ está olhando (não a câmera): usada pra mirar e interagir em 3ª pessoa
  E.dirOlhar = v => v.set(-Math.sin(E.player.yaw) * Math.cos(E.player.pitch), Math.sin(E.player.pitch), -Math.cos(E.player.yaw) * Math.cos(E.player.pitch));
  let dSuave = 3, tAv = -1, fAv = null, altC = 1.05;
  const dtAv = () => { const L = E.L, d = fAv === L ? Math.max(0, Math.min(.05, L.t - tAv)) : 0; fAv = L; tAv = L.t; return d; };
  E.avatarMesh = () => av;
  E.avatarObj = () => av;
  E.cameraTerceira = () => {
    const dt = dtAv();
    if (S.exerc) { E.exercTick(dt || 1 / 60); return; }
    let m = E.idleAvatar || (E.third() ? modo() : 0); if (m === 2 && !E.idleAvatar && E.L.miraPose && E.L.miraPose() !== null) m = 1;   // v1.19.0: mirando não existe câmera de frente (o retículo apontaria para você)
      // v2.20: a câmera de cinema (idlecam.js) pode forçar o boneco em quadro
    MUNDO.tick(dt, m > 0);
    if (!m) return;
    const p = E.player.pos, cam = E.camera, yaw = E.player.yaw, pitch = E.player.pitch;
    const by = E.L.vert ? E.L.vert.y : E.ground(p.x, p.z);
    const cavalo = !!(E.L.montaria && E.L.montaria.kind !== 'patinete'); altC += ((cavalo ? 1.4 : 1.05) - altC) * Math.min(1, dt * 6);
    head.set(p.x, by + altC, p.z);                              // o foco é o peito do boneco: ele fica sempre no meio da tela
    if (m === 1 && E.L.camLado) { head.x += Math.cos(yaw) * E.L.camLado; head.z -= Math.sin(yaw) * E.L.camLado; }   // v1.9.0: a masmorra olha por cima do ombro
    if (m === 1 && E.L.miraPose && E.L.miraPose() !== null) { head.x += Math.cos(yaw) * .8; head.z -= Math.sin(yaw) * .8; }   // mirando: por cima do ombro, para o boneco não tapar o alvo
    let d = (m === 1 ? E.L.camD || 3 : 2.7) + (altC - 1.05) * 1.5, dir;
    if (m === 1) {   // por trás: a câmera orbita atrás de você, na direção contrária de onde você olha
      dir = back.set(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    } else {         // de frente: a câmera fica na sua frente, um pouco acima, olhando pra você
      const pp = Math.max(-.35, Math.min(.9, .18 - pitch * .6));
      dir = back.set(-Math.sin(yaw) * Math.cos(pp), Math.sin(pp), -Math.cos(yaw) * Math.cos(pp));
    }
    ray.set(head, dir); ray.far = d + .3;
    const hit = ray.intersectObjects(E.L.occluders, false)[0];
    if (hit) d = Math.max(.5, hit.distance - .3);
    dSuave += (d - dSuave) * .25; if (hit) dSuave = Math.min(dSuave, d);
    cam.position.copy(head).addScaledVector(dir, dSuave);
    cam.position.y = Math.max(cam.position.y, by + .25);
    if (m === 1) cam.rotation.set(pitch, yaw, (E.L.roll || 0) * (E.L.shake > 0 ? E.calma() : 1));
    else { cam.lookAt(head); }
    // o patinete é um modelo do cenário: anda colado em você (o cachorro 3D é do avatar-mundo.js)
    const mont = E.L.montaria; if (mont && mont.kind === 'patinete') { mont.obj.position.set(p.x, by, p.z); mont.obj.rotation.y = yaw; }
  };

  /* ---------------- criar personagem (no começo do jogo e no painel de skins) ---------------- */
  function skinsLista() {
    return SKINS.map(s => { const z = META.zerou || s.id === 'voce', l = z && liberado(s), uso = META.skin === s.id, pode = z && !l && s.preco && E.saldo() >= s.preco;
      return `<button class="item ${uso ? 'sel' : l ? 'livre' : 'trava'}" data-s="${s.id}">${s.nome}<small>${uso ? '✔ em uso' : !z ? 'BLOQUEADO · zere o jogo' : l ? 'LIBERADO' : pode ? `comprar por ${s.preco} moedas` : 'BLOQUEADO · ' + s.info}</small></button>`; }).join('');
  }
  skinsLista.depois = lista => lista.querySelectorAll('[data-s]').forEach(b => b.onclick = ev => {
    ev.stopPropagation(); const s = SKINS.find(x => x.id === b.dataset.s);
    if (s.id !== 'voce' && !META.zerou) return;
    if (!liberado(s)) { if (!s.preco || E.saldo() < s.preco) return; META.gastas = (META.gastas || 0) + s.preco; META.owned[s.id] = 1; }
    META.skin = s.id; salvar(); pintaSkin(); lista.innerHTML = skinsLista(); skinsLista.depois(lista);
  });
  AV.passaros = instalarPassaro(E, { META, salvar });
  instalarTensao(E);
  E.criarPersonagem = () => AV.abrir(skinsLista);

  /* ---------------- painéis do menu: conquistas e skins ---------------- */
  const mk = (id, titulo, sub) => { const d = document.createElement('div'); d.className = 'overlay hidden panel'; d.id = id; d.style.zIndex = 47; d.innerHTML = `<h2>${titulo}</h2><p class="dim">${sub}</p><div class="grid3"></div><button class="back">VOLTAR</button>`; document.body.appendChild(d); d.querySelector('.back').onclick = () => d.classList.add('hidden'); return d; };
  const pConq = mk('conqP', 'CONQUISTAS', '');
  E.abrirConquistas = () => {
    const n = Object.keys(META.conq).length;
    pConq.querySelector('.dim').textContent = `${n}/${CONQ.length} conquistas · 🪙 ${E.totalMoedas()} moedas juntadas · segredos do Clubex ${E.ovosAchados ? E.ovosAchados() : 0}/${E.OVOS_TOTAL || 12}`;
    E.pintaConquistas(pConq);
    pConq.classList.remove('hidden');
  };
  E.abrirSkins = () => AV.abrir(skinsLista, 'roupa');

  /* ---------------- tutoriais, objetivo na tela e cartão de capítulo ---------------- */
  const css2 = document.createElement('style');
  css2.textContent = `
    @keyframes sobeMont{0%{margin-bottom:-24%}55%{margin-bottom:1.5%}100%{margin-bottom:0}}
    #obj{position:absolute;left:max(8%,calc(8px + env(safe-area-inset-left)));top:12.6%;max-width:44%;font-family:'VT323',monospace;font-size:calc(max(3.1vmin,14px)*var(--objE,1));color:#ffe9a8;text-shadow:1px 1px 0 #000,0 0 4px #000;z-index:4;pointer-events:none;line-height:1.1;opacity:.92}
    /* v2.18: missão (fases com L.objetivo): painel com nome da missão, progresso e aviso de objetivo concluído / novo */
    /* v1.14.0: um cartão de fita, com a bandeirinha, o nome da missão, os passos e a frase */
    #obj.missao{background:rgba(13,10,22,.84);border:2px solid #f4efdc;box-shadow:0 0 0 2px #0d0a16,4px 5px 0 2px rgba(0,0,0,.4);padding:0;margin-left:-.4em;max-width:42%;width:max-content;box-sizing:border-box;opacity:1;text-shadow:none;transition:transform .25s steps(3)}
    #obj .tt{display:flex;align-items:center;gap:.45em;background:#ffd23a;color:#1a1226;padding:.06em .55em .08em .4em;font-size:.84em;letter-spacing:.09em}
    #obj .tt svg{flex:none;width:.85em;height:.85em}
    #obj .tt .mn{flex:1;min-width:0}
    #obj .tx{display:block;padding:.28em .6em .4em;color:#fff4d0}
    #obj .cl{display:block;margin:0 .6em;padding:.22em 0 .42em;border-top:1px dashed rgba(255,210,58,.45);color:#9fe3dc;font-size:.92em}
    #obj .cl i,#obj .cl b{font-style:normal;color:#ffd23a}
    #obj.claro{font-size:calc(max(3.6vmin,16px)*var(--objE,1));max-width:46%!important}
    #obj.missao .pg{display:inline-flex;gap:.25em;margin-left:.4em;vertical-align:middle}
    #obj.missao .pg i{width:.5em;height:.5em;border:1px solid #1a1226;display:inline-block}
    #obj.missao .pg i.ok{background:#1a1226}
    #obj.missao.pisca{animation:objPisca .9s steps(2) 3}
    @keyframes objPisca{50%{border-color:#ffd23a;background-color:rgba(90,66,14,.9)}}
    #wrap:has(#obj.missao) #toast{top:25%}
    body.touch #wrap:has(#obj.missao) #toast{top:36%}
    #objFx{position:absolute;left:50%;top:33%;transform:translate(-50%,-10px);z-index:7;pointer-events:none;font-family:'VT323',monospace;text-align:center;opacity:0;transition:opacity .25s,transform .25s steps(3);max-width:min(80%,720px)}
    #objFx.on{opacity:1;transform:translate(-50%,0)}
    #objFx .k{display:inline-block;font-size:clamp(14px,3vmin,24px);letter-spacing:.25em;padding:.1em .8em;border:3px solid currentColor;background:#0d0a16;box-shadow:4px 4px 0 rgba(0,0,0,.5)}
    #objFx .d{font-size:clamp(15px,3.3vmin,28px);color:#f4efdc;text-shadow:2px 2px 0 #000,0 0 6px #000;margin-top:.35em}
    #objFx.feito{color:#9fe3aa}#objFx.feito .d{text-decoration:line-through;text-decoration-color:#9fe3aa;opacity:.85}
    #objFx.novo{color:#ffd23a}
    body.touch #obj{--objE:.86} body.touch #obj.missao{max-width:42%}
    #wrap:has(#piadoHud.on,#conexHud.on,#juizoHud.on) #obj.missao{max-width:18%}   /* nas batalhas 3D: estreita, para não entrar embaixo da vida do chefe */
    #capCard{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;z-index:7;pointer-events:none;font-family:'VT323',monospace;opacity:0;transition:opacity .8s;background:radial-gradient(ellipse at center,rgba(0,0,0,.55),rgba(0,0,0,0) 70%)}
    #capCard .n{font-size:4vmin;color:#ff8f6a;letter-spacing:.3em}
    #capCard .t{font-size:9vmin;color:#ffe9a8;text-shadow:3px 0 rgba(40,220,255,.4),-3px 0 rgba(255,60,60,.4)}
    .tut{display:grid;grid-template-columns:auto 1fr;gap:.35em 1em;text-align:left;margin:.6em auto 0;max-width:34em}
    .tut kbd{font-family:'VT323',monospace;background:#ffe9a8;color:#111;border-radius:4px;padding:0 .4em;font-size:1em;white-space:nowrap;justify-self:end;align-self:start}
    .tut{font-size:clamp(14px,3vmin,22px);line-height:1.2}
    /* tela baixa (celular deitado): o cartão cabe inteiro, em duas colunas, e rola se precisar */
    #note .paper{max-height:92vh;overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box}
    @media (max-height:500px){#note .paper{max-width:86%;padding:2.4vmin 3.6vmin}#note .paper h2{font-size:clamp(18px,5vmin,26px)}#note .paper small{font-size:clamp(11px,3vmin,14px)}#note .paper p{font-size:clamp(13px,3.6vmin,17px);margin:.35em 0}
      .tut{grid-template-columns:auto 1fr auto 1fr;max-width:none;font-size:clamp(13px,3.6vmin,17px);gap:.3em .7em}.tut kbd{white-space:normal;max-width:9em;text-align:center}}`;
  document.head.appendChild(css2);
  const objEl = document.createElement('div'); objEl.id = 'obj'; $('wrap').appendChild(objEl);
  const capEl = document.createElement('div'); capEl.id = 'capCard'; capEl.innerHTML = '<div class="n"></div><div class="t"></div>'; $('wrap').appendChild(capEl);
  let objT = 0;
  // aviso grande no meio da tela: "OBJETIVO CONCLUÍDO" (o antigo riscado) e depois "NOVO OBJETIVO"
  const fxEl = document.createElement('div'); fxEl.id = 'objFx'; $('wrap').appendChild(fxEl);
  const fila = []; let fxT = 0, objFase = null, objUlt = '', objNasce = 0;
  const avisa = (tipo, txt) => { fila.push([tipo, txt]); };
  E.objetivoFeito = txt => avisa('feito', txt);
  E.novoObjetivo = txt => avisa('novo', txt);
  function tickFx(dt) {
    if (fxT > 0) { fxT -= dt; if (fxT <= 0) fxEl.classList.remove('on'); return; }
    if (!fila.length || S.dlg || S.noteOpen || S.cine) return;
    const [tipo, txt] = fila.shift();
    fxEl.className = tipo; fxEl.innerHTML = `<div class="k">${tipo === 'feito' ? '✔ OBJETIVO CONCLUÍDO' : '★ NOVO OBJETIVO'}</div><div class="d"></div>`; fxEl.querySelector('.d').textContent = txt;
    void fxEl.offsetWidth; fxEl.classList.add('on'); fxT = tipo === 'feito' ? 2.2 : 3.2;
    if (E.ac()) { if (tipo === 'feito') [523, 659, 784, 1047].forEach((f, i) => E.tone(f, .16, .05, 'square', null, i * .07)); else [392, 587].forEach((f, i) => E.tone(f, .3, .05, 'triangle', null, i * .14)); }
    if (tipo === 'novo') { objEl.classList.remove('pisca'); void objEl.offsetWidth; objEl.classList.add('pisca'); }
  }
  function tickObj(dt) {
    tickFx(dt);
    objT -= dt; if (objT > 0) return; objT = .5;
    const L = E.L;
    if (!S.started || S.ended || !L || !L.hint || S.dlg) { objEl.textContent = ''; objEl.dataset.h = ''; objEl.classList.remove('missao'); return; }
    // fase de investigação: o quadro fica vago, a solução só no [H]. L.objetivo() devolvendo null = sem missão agora (usa a dica)
    let ob = null; try { ob = L.objetivo ? L.objetivo() : null; } catch (e) {}
    const missao = ob !== null && ob !== undefined;
    let h = null; if (missao) h = { text: ob }; else try { h = L.hint(); } catch (e) {}
    const txt = h && h.text ? h.text : '';
    // OPÇÕES → Objetivos mais claros: a dica da vez aparece embaixo do objetivo (no Pesadelo a dica é contada, então não)
    const claro = !!E.OPT.objClaro; let aj = ''; if (claro && !(E.pesadelo && E.pesadelo())) { try { const d = L.hint(), q = d && d.target, p = E.player.pos; aj = d && d.text && d.text !== txt ? d.text : ''; if (q && q.x !== undefined) { const x = q.x - p.x, z = q.z - p.z, m = Math.hypot(x, z), a = Math.atan2(x, -z) + E.player.yaw; if (m > 2.5) aj += `${aj ? '<br>' : ''}<b>${'↑↗→↘↓↙←↖'[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]}</b> ${Math.round(m)} m`; } } catch (e) {} }
    const quadro = (nome, pg) => { const html = txt ? `<span class="tt"><svg viewBox="0 0 8 8" shape-rendering="crispEdges"><path fill="#1a1226" d="M1 0h1v8H1z"/><path fill="#c8302c" d="M2 0h5v1H6v2h1v1H2z"/></svg><span class="mn">${nome || 'OBJETIVO'}</span>${pg}</span><span class="tx">${txt}</span>${aj ? `<span class="cl"><i>▸</i> ${aj}</span>` : ''}` : ''; objEl.classList.toggle('missao', !!txt); objEl.classList.toggle('claro', claro); if (objEl.dataset.h !== html) { objEl.dataset.h = html; objEl.innerHTML = html; E.ajustaObjetivo && E.ajustaObjetivo(); } };
    if (!missao) return quadro('', '');
    // missão: o objetivo vem do estado da história, então quando ele muda é porque você concluiu um passo
    if (objFase !== L) { objFase = L; objUlt = txt; objNasce = L.t; }
    else if (txt !== objUlt) {
      const base = s => s.replace(/\s*\(\d+\/\d+\)\s*\.?$/, '');   // "(2/4)" mudando não é objetivo novo
      if (base(txt) !== base(objUlt) && L.t - objNasce > 1.5) { if (objUlt) avisa('feito', base(objUlt)); if (txt) avisa('novo', base(txt)); }
      objUlt = txt;
    }
    const nome = L.missaoNome ? (typeof L.missaoNome === 'function' ? L.missaoNome() : L.missaoNome) : '';
    let pg = ''; try { const p = L.objetivoProg && L.objetivoProg(); if (p && p[1]) pg = `<span class="pg">${Array.from({ length: p[1] }, (_, i) => `<i class="${i < p[0] ? 'ok' : ''}"></i>`).join('')}</span>`; } catch (e) {}
    quadro(nome, pg);
  }
  // o título do capítulo não aparece por cima de um cartão (tutorial, bilhete): espera ele fechar
  let capUlt = null, capAte = 0, capEspera = 0;
  E.capCard = (n, nome) => {
    capUlt = [n, nome]; clearInterval(capEspera);
    const mostra = () => {
      capEl.querySelector('.n').textContent = 'CAPÍTULO ' + n; capEl.querySelector('.t').textContent = nome;
      capEl.style.opacity = 1; capAte = performance.now() + 3200; setTimeout(() => { if (performance.now() >= capAte - 50) capEl.style.opacity = 0; }, 3200);
      E.noiseHit && E.noiseHit(.4, .08, 2500, null, 'highpass');
    };
    if (S.noteOpen) capEspera = setInterval(() => { if (!S.noteOpen) { clearInterval(capEspera); setTimeout(mostra, 250); } }, 200); else mostra();
  };
  // E.tutorial('id', 'TÍTULO', [[tecla PC, tecla celular, o que faz], ...], 'texto extra') — aparece uma vez por tipo
  E.tutorial = (id, titulo, linhas, extra = '', sempre = false) => {
    META.tut = META.tut || {};
    if (META.tut[id] && !sempre) return;
    if (S.cine || S.painting) { const L0 = E.L; E.later(2, () => { if (E.L === L0) E.tutorial(id, titulo, linhas, extra, sempre); }); return; }   // v1.11.0: nunca por cima de uma cena ou de uma luta
    META.tut[id] = 1; salvar();
    if (performance.now() < capAte && capUlt) { capEl.style.opacity = 0; capAte = 0; setTimeout(() => E.capCard(...capUlt), 0); }   // título no meio: volta depois do cartão
    const t = E.isTouch;
    E.note(`<small>COMO JOGAR</small><h2>${titulo}</h2>${extra ? `<p>${extra}</p>` : ''}
      <div class="tut">${linhas.map(([pc, cel, o]) => `<kbd>${t ? cel : pc}</kbd><span>${o}</span>`).join('')}</div>
      <p class="dim" style="margin-top:.8em">${t ? 'toque pra continuar' : 'E ou clique pra continuar'}</p>`);
  };
  E.tutorialBasico = (sempre) => E.tutorial('basico', 'O básico', [
    ['W A S D', 'joystick (esquerda)', 'andar'],
    ['mouse', 'arrastar (direita)', 'olhar em volta'],
    ['E', 'botão da mão ou tocar na tela', 'interagir, pegar, conversar, passar o diálogo'],
    ['Shift', 'botão correr', 'correr'],
    ['H', 'botão dica', 'dica: um passarinho amarelo mostra o caminho'],
    ['V', 'OPÇÕES', 'trocar a câmera (1ª pessoa, por trás, de frente)'],
    ['Esc', '❚❚', 'pausa'],
  ], 'O objetivo de cada parte fica no canto de cima da tela.', sempre);

  /* ---------------- o Passarex te seguindo: aparece atrás, lá na frente, ou dá um "piscar" na tela ---------------- */
  const AS = { t: 25, fig: null, tipo: null, vida: 0, olhou: 0, lvl: null };
  const tmpV = new THREE.Vector3();
  function some(susto) {
    if (!AS.fig) return;
    if (susto) { E.L.poucoAssombro || E.whistle(.06, { pan: E.pan(AS.fig.position) }); E.noiseHit(.35, .14, 2600, null, 'highpass'); if (Math.random() < .35) E.flash(); E.L.glitchT = Math.max(E.L.glitchT || 0, .45); }
    AS.fig.removeFromParent(); AS.fig = null;
  }
  function livre(x, z) { const L = E.L; try { return !E.blocked(x, z) && (!L.zonaCalma || !L.zonaCalma(x, z)); } catch (e) { return false; } }
  function aparece(tipo) {
    const p = E.player.pos, yaw = E.player.yaw;
    const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
    for (let tent = 0; tent < 8; tent++) {
      const d = tipo === 'atras' ? 4.5 + Math.random() * 3 : 13 + Math.random() * 8, lat = (Math.random() - .5) * (tipo === 'atras' ? 3 : 6);
      const s = tipo === 'atras' ? -1 : 1, x = p.x + fx * d * s + fz * lat, z = p.z + fz * d * s - fx * lat;
      if (!livre(x, z)) continue;
      AS.fig = E.add(E.sticker(1.8, { sil: true, eyes: true, s: .14 })); AS.fig.position.set(x, E.ground(x, z), z);
      AS.tipo = tipo; AS.vida = tipo === 'atras' ? 8 : 10; AS.olhou = 0;
      if (tipo === 'atras') E.later(.4, () => E.tone(90, 1.4, .05, 'sine'));   // um zumbido grave avisando
      return true;
    }
    return false;
  }
  function tickAssombro(dt) {
    const L = E.L;
    if (!L || AS.lvl !== L) { AS.lvl = L; AS.fig = null; AS.t = 25 + Math.random() * 15; }
    if (!S.started || S.ended || S.dlg || S.noteOpen || S.painting || S.dead || S.trans || L.semAssombro) return;
    if (L.zonaCalma && L.zonaCalma(E.player.pos.x, E.player.pos.z)) { if (AS.fig) some(false); return; }
    if (AS.fig) {
      AS.vida -= dt;
      const olhando = E.looking(tmpV.set(AS.fig.position.x, AS.fig.position.y + 1.4, AS.fig.position.z), .93);
      if (olhando) AS.olhou += dt;
      if (AS.tipo === 'atras' && AS.olhou > .35) { some(true); E.say(['(Tinha alguém atrás de mim.)', '(...)', '(Não. Não olha de novo.)'][(Math.random() * 3) | 0], 2.5); }
      else if (AS.tipo === 'frente' && AS.olhou > 1.2) { some(true); }
      else if (AS.vida <= 0) some(false);
      return;
    }
    AS.t -= dt; if (AS.t > 0) return;
    AS.t = (35 + Math.random() * 35) * (E.pesadelo && E.pesadelo() ? .6 : 1) * (L.poucoAssombro ? 3 : 1);   // v1.14.0: nas fases de minigame (L.poucoAssombro) ele quase não aparece
    const r = Math.random();
    if (r < .45) aparece('atras');
    else if (r < .8 || L.poucoAssombro) aparece('frente');
    else { E.flash(); E.whistle(.05, { pan: Math.random() * 2 - 1 }); if (Math.random() < .5) E.glitchText(['NÃO OLHA', 'FIU FIU', 'ELE TE VÊ', '1367'][(Math.random() * 4) | 0], .35); }
  }

  /* ---------------- inventário: o que você carrega (e o que dá pra segurar na mão) ---------------- */
  // itens guardados pra sempre (META.inv) + itens da missão do centro (Q)
  const ITENS = {
    espeto: { nome: 'Espeto do Serjão', info: 'Espetinho no capricho, com farofa. Comeu: 10 s mais rápido.', segura: true, cor: '#8a4a22' },
    espetao: { nome: 'ESPETÃO do Serjão', info: 'O espeto gigante. Uma mordida: 10 s mais rápido. É tanta carne que nunca acaba.', segura: true, cor: '#6a3a1a' },
    refri: { nome: 'Refri gelado', info: 'Da Pobresa. Pro Pássaro Cocô.', cor: '#2a6ac8' },
    doces: { nome: 'Goiabas doces', info: 'Do Pássaro das Esferas (você pediu).', cor: '#f2a6c8' },
    azedas: { nome: 'Goiabas azedas', info: 'Do Pássaro Cocô.', cor: '#b8e05a' },
    botaMacaco: { nome: 'Bota do Macaco', info: 'Item de missão. Vermelha, com uma banana costurada. Estava com o chefe da onda 5 da masmorra.', cor: '#b8402a' },
    armas: { nome: 'Máquinas de goiaba', info: 'Doce atira rápido, azeda bate forte. Montadas pelo Macaco.', cor: '#3a6a2a' },
    cafe: { nome: 'Café de Naviraí', info: 'O único jeito de fazer o soro.', cor: '#2a3a8a' },
    espetoInf: { nome: 'Espetinhos infinitos do Serjão', info: 'Presente do Rosengo. Nunca acabam. Cada um: 10 s mais rápido.', segura: true, cor: '#c8782a' },
    boloAcerola: { nome: 'Bolo de Acerola Dourada', info: 'Da Dona Acerolinda. Pra quem é maneiro, tem aura, é distinto e espirituoso.', cor: '#e8a82a' },
    carteirinha: { nome: 'Carteirinha de Acerolito honorário', info: 'Válida em Acerolândia e arredores. Não vale como RG.', cor: '#d8c8a0' },
    arco: { nome: 'Arco antigo', info: 'Achado na árvore do Passarex. Com o boné virado, aparece o que mirar.', cor: '#8a5a2a' },
    tenisTerco: { nome: 'Tênis do Terço', info: 'Presente da Dona Cida. Mais rápido (+15%), pra sempre.', cor: '#3a8ad8' },
    certidao: { nome: 'Certidão do Batata', info: 'Noventa por cento batata, nove por cento Mago, um por cento Ouriço. Autenticada com purê.', cor: '#e8d8a8' },
    pedraSigma: { nome: 'Pedrinha Sigma', info: 'Não faz nada. Com muita confiança.', cor: '#98a0a8' },
    cracha: { nome: 'Crachá de Capanga', info: 'Do Jerualdo. Dá direito a carregar o casaco dele, quando ele tiver braços.', cor: '#f0b030' },
    pente: { nome: 'Pente do Esquelêncio', info: 'Seiscentos anos guardado por teimosia. Nunca foi usado.', cor: '#e8b830' },
    boneRosengo: { nome: 'Boné do Rosengo', info: 'Toque aqui ou aperte Q (no celular, o botão do boné) pra vestir e tirar. El Rosengo.', cor: '#d8b040' },
  };
  META.inv = META.inv || {};
  const invLista = () => {
    const Q = S.flags.centro || {}, out = [];
    for (const id of ['espeto', 'espetao', 'boloAcerola', 'carteirinha', 'certidao', 'pedraSigma', 'cracha', 'pente', 'tenisTerco']) if (META.inv[id]) out.push([id, META.inv[id]]);
    if (Q.arco) out.push(['arco', 1]);
    if (META.espetoInf) out.unshift(['espetoInf', 1]);
    for (const id of ['refri', 'doces', 'azedas', 'armas']) if (Q[id]) out.push([id, 1]);
    if (Q.bota === 2) out.push(['botaMacaco', 1]);
    if (E.boneComVoce && E.boneComVoce()) out.push(['boneRosengo', 1]);
    if (E.L && E.L.temCafe && E.L.temCafe()) out.push(['cafe', 1]);
    return out;
  };
  const UNICOS = ['espetao', 'boloAcerola', 'carteirinha', 'certidao', 'pedraSigma', 'cracha', 'pente'];   // v1.1: item único não é concedido de novo em outra campanha (espeto é consumível: repete)
  E.ganhaItem = (id, n = 1) => { META.invDado = META.invDado || {}; if (UNICOS.includes(id) && (META.invDado[id] || META.inv[id])) { META.invDado[id] = 1; salvar(); return; } META.invDado[id] = 1; META.inv[id] = (META.inv[id] || 0) + n; salvar(); E.toast(`🎒 ${ITENS[id].nome}<small>no inventário · ${E.isTouch ? 'botão da mochila' : E.entrada === 'pad' && E.padRotulo ? E.padRotulo('KeyI') : 'tecla I'}</small>`); };
  const ehEspeto = id => id === 'espeto' || id === 'espetoInf' || id === 'espetao';   // os que dá pra comer
  function icone(g, id, w, h) {
    const it = ITENS[id]; g.clearRect(0, 0, w, h);
    if (id === 'botaMacaco') return desenhaBota(g, w, h);
    if (id === 'boneRosengo') {
      g.fillStyle = '#d8b040'; g.beginPath(); g.arc(w * .46, h * .56, w * .28, Math.PI, 0); g.fill(); g.fillRect(w * .18, h * .54, w * .56, h * .1);
      g.fillStyle = '#a87c18'; g.fillRect(w * .6, h * .6, w * .32, h * .07); g.fillStyle = '#fff2d6'; g.fillRect(w * .42, h * .36, w * .08, h * .08); return;
    }
    if (id === 'tenisTerco') {
      g.fillStyle = '#e8e8f0'; g.beginPath(); g.moveTo(w * .12, h * .62); g.lineTo(w * .42, h * .62); g.lineTo(w * .5, h * .42); g.lineTo(w * .62, h * .5); g.lineTo(w * .9, h * .62); g.lineTo(w * .9, h * .78); g.lineTo(w * .12, h * .78); g.fill();
      g.fillStyle = '#3a8ad8'; g.fillRect(w * .12, h * .72, w * .78, h * .1); g.fillStyle = '#c8302c'; g.fillRect(w * .5, h * .5, w * .1, h * .1); return;
    }
    if (ehEspeto(id)) {
      const big = id === 'espetao';
      g.strokeStyle = '#c8a070'; g.lineWidth = big ? 3 : 2; g.beginPath(); g.moveTo(w * .15, h * .85); g.lineTo(w * .85, h * .15); g.stroke();
      for (let k = 0; k < (big ? 5 : 3); k++) { const t = .35 + k * (big ? .11 : .15); g.fillStyle = k % 2 ? '#a85a2a' : '#7a3a1a'; g.beginPath(); g.ellipse(w * (.15 + .7 * t), h * (.85 - .7 * t), w * (big ? .11 : .08), h * (big ? .09 : .07), -.8, 0, 7); g.fill(); }
      if (id === 'espetoInf') { g.fillStyle = '#ffd23a'; g.font = `bold ${w * .42 | 0}px monospace`; g.textAlign = 'center'; g.fillText('∞', w * .76, h * .84); }
      return;
    }
    g.fillStyle = it.cor; g.beginPath(); g.arc(w / 2, h / 2, w * .3, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `bold ${w * .28 | 0}px monospace`; g.textAlign = 'center'; g.fillText(it.nome[0], w / 2, h / 2 + w * .1);
  }
  const pInv = mk('invP', 'INVENTÁRIO', 'o que você está carregando');
  // v2.19: o inventário virou uma mochila com abas: MOCHILA e DIÁRIO (o diário aparece quando a TV puxa você pela primeira vez)
  let aba = 'mochila';
  { const ab = document.createElement('div'); ab.className = 'abas'; ab.innerHTML = '<button type="button" data-a="mochila">🎒 MOCHILA</button><button type="button" data-a="diario">📓 DIÁRIO</button>';
    pInv.insertBefore(ab, pInv.querySelector('.dim').nextSibling);
    if (!E.isTouch) pInv.querySelector('.grid3').insertAdjacentHTML('afterend', '<div class="dim" id="invDica"><span>↑↓←→ escolhem</span> · <span>[E] usa o item</span> · <span>[I] fecha a mochila</span></div>');   // dicas de teclado e de controle (gamepad.js troca [E]/[I] pelo botão)
    ab.onclick = e => { const b = e.target.closest('button'); if (!b) return; aba = b.dataset.a; if (aba === 'mochila' && E.diario) E.diario.fecha(); E.abrirInventario(); }; }
  E.abrirInventario = (qual) => {
    if (!S.started || S.ended) return;
    if (qual) aba = qual;
    const temDiario = !!(E.diario && E.diario.aberto());
    if (!temDiario) aba = 'mochila';
    pInv.querySelectorAll('.abas button').forEach(b => { b.classList.toggle('on', b.dataset.a === aba); b.classList.toggle('off', b.dataset.a === 'diario' && !temDiario); });
    pInv.querySelector('h2').textContent = aba === 'diario' ? 'DIÁRIO' : 'INVENTÁRIO';
    if (aba === 'diario') {
      pInv.querySelector('.grid3').style.display = 'block';
      E.diario.render(pInv.querySelector('.grid3'), pInv.querySelector('.dim'), () => E.abrirInventario());
      pInv.classList.remove('hidden'); dica(); if (!pInv.querySelector('.dFolha')) marcaDiario(); try { document.exitPointerLock && document.exitPointerLock(); } catch (er) {}
      return;
    }
    pInv.querySelector('.grid3').style.display = ''; pInv.querySelector('.grid3').classList.remove('dBox');
    const lista = invLista();
    pInv.querySelector('.dim').textContent = lista.length ? `🪙 ${E.saldo()} moedas · clique num item pra usar` : 'vazio por enquanto · fale com o Serjão na avenida';
    pInv.querySelector('.grid3').innerHTML = lista.map(([id, n]) => `<div class="c ${E.segurando === id ? 'sel' : 'ok'}" data-id="${id}"><canvas width="48" height="48"></canvas>${ITENS[id].nome}${id === 'espetoInf' ? ' ×∞' : n > 1 ? ' ×' + n : ''}<small>${ITENS[id].info}${ITENS[id].segura ? (E.segurando === id ? ' · na mão (clique pra guardar)' : ' · clique pra segurar') : ''}${ehEspeto(id) ? ' · ou comer (na mão: segure o clique esquerdo)' : ''}</small></div>`).join('');
    pInv.querySelectorAll('.c').forEach(c => {
      icone(c.querySelector('canvas').getContext('2d'), c.dataset.id, 48, 48);
      c.onclick = async () => {
        const id = c.dataset.id, it = ITENS[id]; if (id === 'boneRosengo') { pInv.classList.add('hidden'); E.L.onCap && E.L.onCap(); return; } if (!it.segura) return;
        if (E.segurando === id) { E.segurando = null; pintaMao(); E.abrirInventario(); return; }
        E.segurando = id; pintaMao(); pInv.classList.add('hidden');
        if (ehEspeto(id)) E.toast(E.isTouch ? 'Espeto na mão<small>segure o botão do espeto pra comer</small>' : 'Espeto na mão<small>segure [F] ou o botão do mouse pra comer</small>');
      };
    });
    pInv.classList.remove('hidden');
    invFoco = Math.min(invFoco, Math.max(0, lista.length - 1)); marcaFoco(); dica();
  };
  // inventário pelo teclado: TAB ou I fecha, setas escolhem, Enter / E / espaço usa, Esc fecha
  let invFoco = 0;
  const invCards = () => [...pInv.querySelectorAll('.c')];
  function marcaFoco() { invCards().forEach((c, i) => c.classList.toggle('foco', i === invFoco)); const c = invCards()[invFoco]; if (c) c.scrollIntoView({ block: 'nearest' }); }
  E.invAberto = () => !pInv.classList.contains('hidden');
  // o diário pelas setas (e pelo controle, que manda as mesmas teclas): na lista, escolhem a página e Enter abre; na página, ← → viram, ↑ ↓ rolam e Enter volta (v1.10.0)
  let dFoco = '';
  const chaveD = b => b.dataset.id || b.dataset.k || '', alvosD = () => [...pInv.querySelectorAll('.dTipos button, .dPag:not(.lock)')];
  function marcaDiario() { const l = alvosD(); if (!l.length) return; if (!l.some(b => chaveD(b) === dFoco)) dFoco = chaveD(l.find(b => b.dataset.id) || l[0]); for (const b of l) b.classList.toggle('foco', chaveD(b) === dFoco); const b = l.find(q => chaveD(q) === dFoco); b.scrollIntoView({ block: 'nearest' }); }
  function teclaDiario(k) {
    const g = pInv.querySelector('.grid3'), dx = /^(ArrowLeft|KeyA)$/.test(k) ? -1 : /^(ArrowRight|KeyD)$/.test(k) ? 1 : 0, dy = /^(ArrowUp|KeyW)$/.test(k) ? -1 : /^(ArrowDown|KeyS)$/.test(k) ? 1 : 0, usa = /^(Enter|KeyE|Space)$/.test(k), som = () => E.sfx && E.sfx.click && E.sfx.click();
    if (g.querySelector('.dFolha')) { const b = dx ? g.querySelector(dx < 0 ? '.dAnt' : '.dProx') : usa ? g.querySelector('.dVolta') : null; if (b) { b.click(); som(); } if (dy) { g.scrollBy(0, dy * 90); pInv.scrollBy(0, dy * 90); } return; }
    const l = alvosD(), at = l.find(b => chaveD(b) === dFoco && b.classList.contains('foco')); if (!at) { if (dx || dy || usa) marcaDiario(); return; } if (usa) { at.click(); som(); return; } if (!dx && !dy) return;
    const c = b => { const r = b.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, [x, y] = c(at); let m = null, ms = 1e9; for (const b of l) { if (b === at) continue; const [bx, by] = c(b), av = (bx - x) * dx + (by - y) * dy, la = Math.abs((bx - x) * dy) + Math.abs((by - y) * dx); if (av < 8 || (dx && la > 30)) continue; const q = av + la * 2; if (q < ms) { ms = q; m = b; } }
    if (!m && dx) m = l[l.indexOf(at) + dx]; if (m) { dFoco = chaveD(m); marcaDiario(); som(); }
  }
  const dica = () => { const el = pInv.querySelector('#invDica'); if (!el) return; const folha = pInv.querySelector('.dFolha'), j = E.diario && E.diario.aberto() ? ' · <span>[J] troca de aba</span>' : ''; el.innerHTML = aba === 'diario' ? (folha ? '<span>←→ viram a página</span> · <span>[E] volta pra lista</span>' : '<span>↑↓←→ escolhem</span> · <span>[E] abre a página</span>') + j : '<span>↑↓←→ escolhem</span> · <span>[E] usa o item</span> · <span>[I] fecha a mochila</span>' + j; };
  addEventListener('keydown', e => {
    if (!E.invAberto()) return;
    const k = e.code, cs = invCards();
    if (k === 'KeyJ' && E.diario && E.diario.aberto()) { aba = aba === 'diario' ? 'mochila' : 'diario'; if (aba === 'mochila') E.diario.fecha(); E.abrirInventario(); }
    else if (aba === 'diario' && k === 'Escape' && E.diario.voltar()) { E.abrirInventario(); }
    else if (k === 'Tab' || k === 'KeyI' || k === 'Escape') { pInv.classList.add('hidden'); }
    else if (aba === 'diario') teclaDiario(k);   // o diário fica com todas as teclas (nada anda por trás dele)
    else if (/^Arrow/.test(k) || /^Key[WASD]$/.test(k)) {
      if (cs.length) {
        const cols = Math.max(1, getComputedStyle(pInv.querySelector('.grid3')).gridTemplateColumns.split(' ').length);
        const d = { ArrowLeft: -1, KeyA: -1, ArrowRight: 1, KeyD: 1, ArrowUp: -cols, KeyW: -cols, ArrowDown: cols, KeyS: cols }[k];
        invFoco = Math.max(0, Math.min(cs.length - 1, invFoco + d)); marcaFoco(); E.sfx && E.sfx.click && E.sfx.click();
      }
    } else if (k === 'Enter' || k === 'KeyE' || k === 'Space') { const c = cs[invFoco]; if (c) c.click(); }
    else return;
    e.preventDefault(); e.stopImmediatePropagation();
  }, true);
  // o item na mão: no canto de baixo (1ª pessoa) e do lado do boneco (3ª pessoa)
  const maoC = document.createElement('canvas'); maoC.width = 96; maoC.height = 96;
  maoC.style.cssText = 'position:absolute;right:max(6%,env(safe-area-inset-right));bottom:0;width:calc(var(--u,1vw)*18);image-rendering:pixelated;pointer-events:none;z-index:2;display:none;transform-origin:bottom right';
  $('wrap').appendChild(maoC);
  function pintaMao() {
    const id = E.segurando; maoC.style.display = id && !ehEspeto(id) ? 'block' : 'none';   // os espetos são 3D (mao.js)
    if (!id) return;
    const g = maoC.getContext('2d'); g.clearRect(0, 0, 96, 96);
    icone(g, id, 96, 96);
    g.fillStyle = '#f2c8a0'; g.beginPath(); g.ellipse(30, 74, 13, 9, -.6, 0, 7); g.fill();   // a mão segurando
  }
  E.segurar = id => { E.segurando = id; pintaMao(); };
  function comerEspeto(id = 'espeto') {
    if (id === 'espetoInf') { if (!META.espetoInf) return; }   // infinito: não gasta e continua na mão
    else if (id === 'espetao') { if (!META.inv.espetao) return; }   // v1.18.0: o espetão se come aos poucos e nunca acaba
    else {
      if (!META.inv.espeto) return;
      META.inv.espeto--; if (!META.inv.espeto) delete META.inv.espeto; salvar();
      if (E.segurando === 'espeto' && !META.inv.espeto) E.segurando = null;
    }
    pintaMao(); E.espetoSolta && E.espetoSolta(); embala(); E.say(id === 'espetoInf' ? '(Comi um. Já tem outro no lugar. El Rosengo.)' : id === 'espetao' ? '(Uma mordida. Faltam umas quarenta.)' : '(Hmm. O Serjão é o rei da churrasqueira mesmo.)', 3); E.tone(300, .1, .04, 'square');
  }
  // v1.18.0: BARRIGA CHEIA. Qualquer espeto do Serjão deixa você 15% mais rápido por 10 s. Comer de novo recomeça a contagem, não soma
  const EMBALO = 10, FORCA = 1.15; let embalo = 0; const embEl = document.createElement('div'); embEl.id = 'embalo'; embEl.innerHTML = '<canvas width="16" height="16"></canvas><b><i></i></b>'; { const g = embEl.querySelector('canvas').getContext('2d'), p = (k, x, y, w, h) => { g.fillStyle = k; g.fillRect(x, y, w, h); }; for (let i = 0; i < 14; i++) p('#d8b080', 1 + i, 14 - i, 1, 1); for (const [k, x, y] of [['#7a3a1a', 4, 8], ['#b8622e', 7, 5], ['#7a3a1a', 10, 2]]) { p(k, x, y, 4, 4); p('#e8a060', x, y, 2, 1); } }
  { const st = document.createElement('style'); st.textContent = '#embalo{position:absolute;left:50%;bottom:4.5%;transform:translate(-50%,8px);display:flex;align-items:center;gap:7px;opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;z-index:4} #embalo.on{opacity:1;transform:translate(-50%,0)} #embalo canvas{width:26px;height:26px;image-rendering:pixelated} #embalo b{display:block;width:92px;height:8px;background:#1a0f0a;border:2px solid #ffb070;box-shadow:0 0 0 2px #1a0f0a} #embalo i{display:block;height:100%;background:linear-gradient(#ffd98a,#ff9a3a)} body.cine #embalo{opacity:0}'; document.head.appendChild(st); $('wrap').appendChild(embEl); }
  function embala() { embalo = EMBALO; [392, 523, 659].forEach((f, i) => E.tone(f, .09, .04, 'square', null, i * .06)); }
  E.embalo = () => embalo > 0 ? FORCA : 1; E.embaloT = () => embalo;
  const tickEmbalo = dt => { if (embalo > 0) embalo = Math.max(0, S.started && !S.ended ? embalo - dt : 0); embEl.classList.toggle('on', embalo > 0); if (embalo > 0) embEl.querySelector('i').style.width = embalo / EMBALO * 100 + '%'; };
  // igual no Minecraft: com o espeto na mão, segure o botão pra comer (mao.js: mouse, F, toque e controle)
  instalarMao(E, { temComida: () => ehEspeto(E.segurando), comer: () => comerEspeto(E.segurando), elemento: maoC });
  E.maoTick = (dt, third) => {
    tickEmbalo(dt); if (!E.segurando || ehEspeto(E.segurando)) return;
    const b = Math.sin(E.player.bob) * 6;
    maoC.style.display = third || S.exerc ? 'none' : 'block';
    maoC.style.transform = `translateY(${Math.abs(b)}px) rotate(${b * .4}deg)`;
  };

  /* ---------------- exercício (academia): a câmera mostra o boneco treinando em 3ª pessoa ---------------- */
  let barra = null;
  E.exercicio = (tipo, pos, yaw) => {
    if (S.exerc) return;
    S.exerc = { tipo, pos: pos.clone(), yaw, t: 0, reps: 0, ult: 0 };
    if (!barra) {
      barra = new THREE.Group(); const bm = E.lam({ color: 0x8a8a94 }), pm = E.lam({ color: 0x1a1a1e });
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.03, .03, 1.8, 6), bm); b.rotation.z = Math.PI / 2; barra.add(b);
      for (const s of [-1, 1]) { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.22, .22, .06, 12), pm); pl.rotation.z = Math.PI / 2; pl.position.x = s * .75; barra.add(pl); }
      E.scene.add(barra);
    }
    barra.visible = true;
    E.toast((tipo === 'supino' ? 'Supino' : 'Agachamento') + `<small>${E.isTouch ? 'botão da mão' : 'E'} pra parar · só pela saúde, não ganha nada</small>`);
  };
  E.sairExerc = () => { if (!S.exerc) return; S.exerc = null; if (barra) barra.visible = false; E.say('(Bom treino. Corpoleo saudável.)', 2.5); };
  E.exercTick = dt => {
    const X = S.exerc; if (!X) return false;
    X.t += dt;
    const ciclo = (Math.sin(X.t * 2.6) + 1) / 2;   // 0 = em cima, 1 = embaixo
    if (ciclo > .97 && X.t - X.ult > 1) { X.ult = X.t; X.reps++; E.tone(440 + X.reps * 10, .06, .03, 'square'); E.say(`${X.tipo === 'supino' ? 'Supino' : 'Agachamento'}: ${X.reps} ${X.reps === 1 ? 'repetição' : 'repetições'}`, 1.2, 'npc'); }
    const fx = Math.sin(X.yaw), fz = Math.cos(X.yaw), lx = Math.cos(X.yaw), lz = -Math.sin(X.yaw);
    MUNDO.exercicio(dt, X.tipo, ciclo);
    if (X.tipo === 'agachamento') {
      av.rotation.set(0, X.yaw, 0);
      av.position.set(X.pos.x, E.ground(X.pos.x, X.pos.z) + .8, X.pos.z);
      barra.position.set(X.pos.x - fx * .1 * (1 - ciclo), av.position.y + .13 - ciclo * .27, X.pos.z - fz * .1 * (1 - ciclo)); barra.rotation.set(0, X.yaw, 0);
      E.camera.position.set(X.pos.x + lx * 3 + fx * .6, X.pos.y + 1.3, X.pos.z + lz * 3 + fz * .6);
    } else {   // supino: deitado no banco, a barra sobe e desce
      av.position.set(X.pos.x - fx * .2, X.pos.y + .62, X.pos.z - fz * .2); av.rotation.set(-Math.PI / 2, 0, X.yaw);
      barra.position.set(X.pos.x - fx * .25, X.pos.y + .74 + (1 - ciclo) * .32, X.pos.z - fz * .25); barra.rotation.set(0, X.yaw, 0);
      E.camera.position.set(X.pos.x + lx * 2.6, X.pos.y + 1.7, X.pos.z + lz * 2.6);
    }
    E.camera.lookAt(X.pos.x, X.pos.y + .7, X.pos.z);
    return true;
  };

  /* ---------------- portal (bem chamativo): anel girando, redemoinho, faíscas, feixe de luz e placa ---------------- */
  E.portal = (x, z, rotY, texto, cor = '#7affd8') => {
    const L = E.L, c3 = new THREE.Color(cor);
    const grp = new THREE.Group(); grp.position.set(x, E.ground ? E.ground(x, z) : 0, z); grp.rotation.y = rotY; E.add(grp);
    const mb = o => new THREE.MeshBasicMaterial(Object.assign({ fog: false }, o));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, .13, 8, 32), mb({ color: c3 })); ring.position.y = 1.4; grp.add(ring);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.32, .05, 6, 32), mb({ color: 0xffffff, transparent: true, opacity: .7 })); ring2.position.y = 1.4; grp.add(ring2);
    const sw = document.createElement('canvas'); sw.width = sw.height = 128; const g = sw.getContext('2d');
    const rg = g.createRadialGradient(64, 64, 4, 64, 64, 64); rg.addColorStop(0, '#ffffff'); rg.addColorStop(.35, cor); rg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 3;
    for (let b = 0; b < 4; b++) { g.beginPath(); for (let t = 0; t < 1; t += .02) { const a = b * Math.PI / 2 + t * 7, r = t * 60; g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r); } g.stroke(); }
    const swT = new THREE.CanvasTexture(sw);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(1.08, 32), mb({ map: swT, transparent: true, opacity: .9, side: THREE.DoubleSide, depthWrite: false })); disco.position.y = 1.4; grp.add(disco);
    const feixe = new THREE.Mesh(new THREE.CylinderGeometry(.35, .9, 16, 12, 1, true), mb({ color: c3, transparent: true, opacity: .16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); feixe.position.y = 8; grp.add(feixe);
    const pl = new THREE.Mesh(new THREE.CircleGeometry(1.6, 24), mb({ color: c3, transparent: true, opacity: .35, depthWrite: false })); pl.rotation.x = -Math.PI / 2; pl.position.y = .04; grp.add(pl);
    // placa grande, legível de longe
    const sc = document.createElement('canvas'); sc.width = 256; sc.height = 56; const sg = sc.getContext('2d');
    sg.fillStyle = '#140c1c'; sg.fillRect(0, 0, 256, 56); sg.strokeStyle = cor; sg.lineWidth = 4; sg.strokeRect(3, 3, 250, 50);
    sg.fillStyle = '#ffffff'; sg.font = 'bold 26px monospace'; sg.textAlign = 'center'; sg.textBaseline = 'middle'; sg.fillText(texto, 128, 29);
    const placa = new THREE.Mesh(new THREE.PlaneGeometry(3.4, .75), mb({ map: new THREE.CanvasTexture(sc) })); placa.position.y = 3.65; grp.add(placa); { const v = placa.clone(); v.rotation.y = Math.PI; v.position.z = -.02; grp.add(v); }   // por trás também se lê
    const luz = new THREE.PointLight(c3, 10, 9, 1.4); luz.position.y = 1.4; grp.add(luz);
    const fa = []; for (let k = 0; k < 16; k++) { const f = new THREE.Mesh(new THREE.PlaneGeometry(.07, .07), mb({ color: k % 3 ? c3 : 0xffffff, transparent: true, side: THREE.DoubleSide, depthWrite: false })); f.userData = { a: Math.random() * 6.28, r: .9 + Math.random() * .6, y: Math.random() * 3, v: .5 + Math.random() * .8 }; grp.add(f); fa.push(f); }
    let t = 0;
    (L._portais || (L._portais = [])).push(dt => {
      t += dt; disco.rotation.z -= dt * 1.8; ring.rotation.z += dt * .6; ring2.rotation.z -= dt * .9;
      const k = 1 + Math.sin(t * 3) * .05; ring.scale.set(k, k, 1); luz.intensity = 9 + Math.sin(t * 5) * 3; feixe.material.opacity = .13 + Math.sin(t * 2) * .05;
      for (const f of fa) { const u = f.userData; u.y += u.v * dt; if (u.y > 3.2) u.y = 0; u.a += dt * .8; f.position.set(Math.cos(u.a) * u.r, u.y, Math.sin(u.a) * u.r * .4); f.material.opacity = 1 - u.y / 3.2; f.rotation.y = -rotY; }
    });
    return grp;
  };

  /* ---------------- PROCURA-SE: CAVALO CAPINHA (cartazes espalhados pelo mapa) ---------------- */
  const CAPINHA_TOTAL = 7;
  let capT = null;
  const texCapinha = () => capT || (capT = E.canvasTex(64, 88, g => {
    g.fillStyle = '#efe2b8'; g.fillRect(0, 0, 64, 88); E.speckle && E.speckle(g, 64, 88, 90, ['rgba(120,90,40,.12)', 'rgba(255,255,255,.2)']);
    g.fillStyle = '#b0201a'; g.font = 'bold 11px monospace'; g.textAlign = 'center'; g.fillText('PROCURA-SE', 32, 13);
    // o cavalo, com a capinha vermelha nas costas
    g.fillStyle = '#8a5a2e'; g.fillRect(14, 34, 30, 13); g.fillRect(40, 24, 8, 14); g.fillRect(44, 21, 11, 8);
    g.fillRect(16, 46, 4, 12); g.fillRect(24, 46, 4, 12); g.fillRect(34, 46, 4, 12); g.fillRect(40, 46, 4, 12);
    g.fillStyle = '#3a2414'; g.fillRect(38, 20, 5, 15); g.fillRect(10, 35, 5, 10); g.fillRect(52, 24, 2, 2);
    g.fillStyle = '#d82a3a'; g.beginPath(); g.moveTo(18, 32); g.lineTo(40, 30); g.lineTo(36, 46); g.lineTo(12, 44); g.fill();
    g.fillStyle = '#ffd23a'; g.fillRect(38, 29, 3, 3);
    g.fillStyle = '#1a1a1a'; g.font = 'bold 9px monospace'; g.fillText('CAVALO', 32, 69); g.fillText('CAPINHA', 32, 78);
    g.font = '5px monospace'; g.fillText('ele fugiu de mim', 32, 85);
  }));
  // cria um cartaz num poste de madeira. id único por cartaz (conta pra conquista)
  E.cartazCapinha = (id, x, z, rotY = 0) => {
    const grp = new THREE.Group(); grp.position.set(x, E.ground ? E.ground(x, z) : 0, z); grp.rotation.y = rotY; E.add(grp);
    const poste = new THREE.Mesh(new THREE.BoxGeometry(.1, 2.1, .1), E.lam({ color: 0x5a3a22 })); poste.position.y = 1.05; grp.add(poste);
    const c = new THREE.Mesh(new THREE.PlaneGeometry(.64, .88), E.basic({ map: texCapinha(), side: THREE.DoubleSide })); c.position.set(0, 1.55, .06); c.rotation.z = (Math.random() - .5) * .08; grp.add(c);
    E.circle && E.circle(x, z, .2);
    E.interact(c, { label: () => S.dlg ? '' : '[E] Cartaz: PROCURA-SE', act: async () => {
      META.capinha = META.capinha || {};
      const novo = !META.capinha[id]; META.capinha[id] = 1; salvar();
      const n = Object.keys(META.capinha).length;
      await E.conversa([
        ['CARTAZ', 'PROCURA-SE: CAVALO CAPINHA. Marrom, crina escura, usa uma capinha vermelha nas costas.', '#efe2b8'],
        ['CARTAZ', '“Ele fugiu de mim. Correu de mim. Se você ver ele por aí, por favor, avise.”', '#efe2b8'],
        ['VOCÊ', META.capinhaVisto ? '(Eu sei onde ele está. E ele está bem.)' : n >= CAPINHA_TOTAL ? '(Esse é o último cartaz. O Cavalo Capinha continua sumido... por enquanto.)' : `(Mais um cartaz do Cavalo Capinha. ${n} de ${CAPINHA_TOTAL}.)`],
      ]);
      if (novo && n >= CAPINHA_TOTAL) E.conquista('capinha');
    } });
    return grp;
  };

  /* ---------------- laço ---------------- */
  E.extrasTick = dt => {
    if (S.started && !S.paused && !S.ended) { S.flags.tempo = (S.flags.tempo || 0) + dt; META.tempoTotal = (META.tempoTotal || 0) + dt; }   // tempo de jogo (pra avaliação no fim)
    E.dlgTick(dt); tickMoedas(dt); tickObj(dt); tickAssombro(dt); E.tensaoTick(dt); E.premioTick(dt); E.maoTick(dt, E.third()); E.maoTick2(dt, E.third());
    if (E.L && E.L._portais) for (const f of E.L._portais) f(dt);
    if (E.L && E.L._anims) E.L._anims = E.L._anims.filter(f => f(dt) !== false);   // animações que acabam (devolvem false)
    if (hudT > 0) { hudT -= dt; avHud.style.opacity = Math.min(1, hudT); } else avHud.style.opacity = 0;
  };
  pintaSkin(); hudMoedas(false);
  if (E.ovosAchados && E.ovosAchados() >= 12) E.conquista('segredos');
}
