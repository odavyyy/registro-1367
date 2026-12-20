// FASE · O Bicho que Não Sabe (opcional, pela porta da escada da Sala de Brincar).
// O arquivo impossível do BICHO QUE SABE: estantes altíssimas, escadas que não chegam, uma porta azul no alto.
// Uma ficha amanheceu escrita com XIMILIXIRULICIMII. Ninguém confirma o que significa (e nunca confirma).
// Estado salvo em S.flags.bichoF = { pistas:{}, teoria, rota, fim, teorias, intro, contou, duvida, passarex }.
const PALAVRA = 'XIMILIXIRULICIMII';
const NOTAS = [600, 700, 800, 650, 760, 640, 540, 680, 880];   // o assobio do Passarex: 9 sons, um por sílaba (xi-mi-li-xi-ru-li-ci-mi-i)

// conversas do BICHO QUE SABE em encontros posteriores do jogo (ex.: Portões do Clubex), por rota
export const FALAS_DEPOIS = {
  confiou: [
    ['BICHO QUE SABE', 'Ah, é você. O que acreditou nas minhas teorias. Todas as quatro.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Sabe que eu ainda não sei o que é aquela palavra? Falei isso em voz alta e foi leve.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Se ouvir alguém dizer XIMILIXIRULICIMII, me avisa. Eu finjo que já sabia.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muito. Demasiado. E agora sei que não sei tudo. Conhecimento novo. Anotei.', '#c8a0ff'],
  ],
  sozinho: [
    ['BICHO QUE SABE', 'Você de novo. O que investigou sozinho e depois voltou pra contar. Raro. Fiz uma ficha de raridades.', '#c8a0ff'],
    ['BICHO QUE SABE', 'As pistas que você achou, eu guardei todas. Na gaveta das coisas que eu não achei.', '#c8a0ff'],
    ['BICHO QUE SABE', 'A palavra continua sem significado oficial. Tenho umas cinco leituras. Nenhuma ganha.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muito. Demasiado. E uma vez, graças a você, não soube. Foi... agradável?', '#c8a0ff'],
  ],
  escondeu: [
    ['BICHO QUE SABE', 'Olha quem chegou. O que guardou o que achou. Eu não perguntei. Estou orgulhoso de mim.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muita coisa. Demasiado. Menos o que está no seu bolso.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Tudo bem. Todo arquivo tem uma gaveta trancada. A minha agora tem o formato da sua pista.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Se um dia quiser me contar, eu vou dizer que já sabia.', '#c8a0ff'],
  ],
  semFase: [
    ['BICHO QUE SABE', 'Ontem a ficha amanheceu escrita. XIMILIXIRULICIMII. Eu sei o que é. Eu ia saber.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Tem uma escada aqui perto, se você quiser descer. Eu sei aonde ela leva. Não sei. Desce e conta.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Lá no alto tem uma porta azul. Ninguém sobe. Eu sei por quê. Não sei por quê.', '#c8a0ff'],
    ['BICHO QUE SABE', 'Eu sei muito. Eu sei demasiado. Mas falta uma pasta.', '#c8a0ff'],
  ],
};

export function build(E, L) {
  const { THREE } = E, S = E.state, rnd = E.rnd;
  E.seed(1367);
  const { lam, basic, box } = E;
  const COR = '#c8a0ff';
  let F = S.flags.bichoF;
  if (F && F.fim && S.started) F = null;   // entrou de novo pela porta: refazer a fase começa do zero
  if (F && F.fim) { (S.flags.portas = S.flags.portas || {}).bicho = 1; E.later(.8, () => E.goTo('brinquedo')); }   // fechou o jogo durante o desfecho: a fase já valeu
  if (!F) F = S.flags.bichoF = { pistas: {}, teoria: null, rota: null, fim: null };
  F.teorias = F.teorias || [];
  const NP = () => Object.keys(F.pistas).length;
  const C = { busy: false, parou: false, u: 0, climax: false, final: false, porta: 0, ponteT: 0, avisou: 0, pxVis: false, pxLook: 0, tick: 0, rustle: 6, mut: 22, bi: 0, falaI: 0 };
  const esp = s => new Promise(r => E.later(s, r));
  const marco = () => { const p = E.player; E.save({ pos: { x: p.pos.x, z: p.pos.z, yaw: p.yaw } }); };
  const lerNota = html => { E.note(html); return new Promise(r => { const iv = setInterval(() => { if (!S.noteOpen) { clearInterval(iv); r(); } }, 150); }); };
  const nota = (sm, h, ps, mao) => '<small>' + sm + '</small><h2>' + h + '</h2>' + ps.map(p => '<p>' + p + '</p>').join('') + (mao ? '<p class="hand">' + mao + '</p>' : '');

  /* ---------- cenário ---------- */
  const X = 9, ZF = -17, ZN = 10, H = 12;
  E.scene.background = new THREE.Color(0x070d0b);
  E.scene.fog = new THREE.FogExp2(0x0e1a14, .02);
  E.camera.far = 70;
  L.floor = 'wood'; L.speed = 1.8; L.eye = 1.6; L.reach = 2.3; L.semAssombro = true;
  L.rect = { x0: -7.6, x1: 7.6, z0: ZF + 1.4, z1: ZN - .7 };
  L.spawn = { x: 0, z: 8.3, yaw: 0, pitch: -.02 };
  E.osd('▶ PLAY', 'ARQUIVO · FICHA ??');
  L.clock = t => '00:' + String(59 - (Math.floor(t) % 60)).padStart(2, '0');   // o tempo anda para trás
  L.missaoNome = 'O Bicho que Não Sabe';

  const wallT = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#25402f'; g.fillRect(0, 0, w, h); g.fillStyle = '#2d4b39'; for (let x = 0; x < w; x += 8) g.fillRect(x, 0, 3, h); E.speckle(g, w, h, 60, ['#12201a', '#203327']); }, [6, 4]);
  const floorT = E.canvasTex(32, 32, (g, w, h) => { g.fillStyle = '#4a3322'; g.fillRect(0, 0, w, h); g.fillStyle = '#35241a'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1); for (let k = 0; k < 4; k++) g.fillRect((k * 11 + 5) % w, k * 8, 1, 8); E.speckle(g, w, h, 70, ['#33241a', '#241811']); }, [9, 13]);
  const woodM = lam({ color: 0x5a4330 }), woodL = lam({ color: 0x7a5c3c });
  const fl = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * X, ZN - ZF), lam({ map: floorT }))); fl.rotation.x = -Math.PI / 2; fl.position.z = (ZN + ZF) / 2;
  const ce = E.add(new THREE.Mesh(new THREE.PlaneGeometry(2 * X, ZN - ZF), basic({ color: 0x050908 }))); ce.rotation.x = Math.PI / 2; ce.position.set(0, H, (ZN + ZF) / 2);
  const wallM = lam({ map: wallT });
  box(2 * X, H, .4, wallM, 0, H / 2, ZF - .2); box(2 * X, H, .4, wallM, 0, H / 2, ZN + .2); box(.4, H, ZN - ZF, wallM, -X - .2, H / 2, (ZN + ZF) / 2); box(.4, H, ZN - ZF, wallM, X + .2, H / 2, (ZN + ZF) / 2);
  const tapete = E.add(new THREE.Mesh(new THREE.PlaneGeometry(3.2, 22), lam({ color: 0x6a2428 }))); tapete.rotation.x = -Math.PI / 2; tapete.position.set(0, .012, -3);
  E.add(new THREE.HemisphereLight(0xb4d8c4, 0x4a3828, 3.4));
  const lampC = E.add(new THREE.PointLight(0x7dffb0, 3, 13, 1.3)); lampC.position.set(0, 2.9, -3);
  const lampE = E.add(new THREE.PointLight(0x7dffb0, 2.2, 11, 1.3)); lampE.position.set(0, 2.6, 6.5);
  const lampD = E.add(new THREE.PointLight(0x7dffb0, 3, 11, 1.3)); lampD.position.set(0, 2.6, -12);
  const lampB = E.add(new THREE.PointLight(0x5a95ff, .6, 14, 1.4)); lampB.position.set(0, 8.4, -15);

  // gavetas de fichário (uma textura, um InstancedMesh por estante) e etiquetas
  const drawerT = E.canvasTex(32, 20, (g, w, h) => { g.fillStyle = '#6a4e32'; g.fillRect(0, 0, w, h); g.fillStyle = '#82633c'; g.fillRect(2, 2, w - 4, h - 4); g.fillStyle = '#d8c06a'; g.fillRect(12, 11, 8, 2); g.fillStyle = '#e8dcb0'; g.fillRect(11, 4, 10, 4); g.fillStyle = '#2a2014'; g.fillRect(0, h - 1, w, 1); });
  const drawerM = lam({ map: drawerT }), drawerG = new THREE.BoxGeometry(1, .56, .07);
  const shelves = [], labels = [];
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  function pintaLab(l, palavra) {
    const g = l.g; g.fillStyle = '#d8cfa8'; g.fillRect(0, 0, 128, 22); g.strokeStyle = '#6a5a38'; g.strokeRect(1.5, 1.5, 125, 19);
    g.fillStyle = palavra ? '#6a1a14' : '#3a2f1c'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText(palavra ? PALAVRA : l.txt, 64, 15, 118); l.tex.needsUpdate = true; l.on = !!palavra;
  }
  function shelf(x, z, ry, dupla) {
    const g = E.add(new THREE.Group()); g.position.set(x, 0, z); g.rotation.y = ry;
    const t = new THREE.Group(); g.add(t);
    const body = new THREE.Mesh(new THREE.BoxGeometry(2.3, H - 1, 1.1), woodM); body.position.y = (H - 1) / 2; t.add(body); L.occluders.push(body);
    const faces = dupla ? [1, -1] : [1], im = new THREE.InstancedMesh(drawerG, drawerM, faces.length * 2 * 16), o = new THREE.Object3D(); let k = 0;
    for (const f of faces) for (let c = 0; c < 2; c++) for (let r = 0; r < 16; r++) {
      const out = rnd() < .12 ? .08 + rnd() * .25 : 0;
      o.position.set(-.57 + c * 1.14, .55 + r * .62, f * (.58 + out)); o.rotation.y = f > 0 ? 0 : Math.PI; o.updateMatrix(); im.setMatrixAt(k++, o.matrix);
    }
    im.frustumCulled = false; t.add(im);
    const i = labels.length, cv = document.createElement('canvas'); cv.width = 128; cv.height = 22;
    const l = { g: cv.getContext('2d'), tex: E.texFrom(cv), txt: ABC[(i * 3) % 26] + ABC[(i * 3 + 1) % 26] + ' – ' + ABC[(i * 3 + 4) % 26] + ABC[(i * 3 + 5) % 26], on: false, th: 0 };
    const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.9, .33), basic({ map: l.tex })); lp.position.set(0, 1.1 + (i % 3) * .62, .64); t.add(lp);
    pintaLab(l, false); labels.push(l);
    shelves.push({ t, amp: (rnd() < .75 ? 1 : -.5) * (.05 + rnd() * .1), ph: rnd() * 6, tw: (rnd() - .5) * .05 });
    return g;
  }
  for (let k = 0; k < 11; k++) { const z = -14.2 + 2.3 * k; shelf(-X + .55, z, Math.PI / 2, false); shelf(X - .55, z, -Math.PI / 2, false); }
  for (const [x, z] of [[4.4, -9], [4.4, 3.2], [-4.4, 4.4]]) { shelf(x, z, Math.PI / 2, true); E.solid(x - .62, x + .62, z - 1.2, z + 1.2); }
  labels.map((l, i) => [rnd(), l]).sort((a, b) => a[0] - b[0]).forEach(([, l], i) => { l.th = .1 + .8 * (i / labels.length); });   // quais etiquetas viram a palavra primeiro
  const guardadas = labels.slice(0, 3);

  // escadas que não chegam
  const stepM = lam({ color: 0x6a4e30 });
  function escada(x, z, dir, n, rise, run, w) {
    const im = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), stepM, n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { const h = rise * (i + 1); o.position.set(x, h / 2, z + dir * run * i); o.scale.set(w, h, run); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }
    im.frustumCulled = false; E.add(im);
    E.solid(x - w / 2, x + w / 2, Math.min(z, z + dir * run * (n - 1)) - run / 2, Math.max(z, z + dir * run * (n - 1)) + run / 2);
  }
  escada(-6.2, -4.2, -1, 14, .35, .6, 1.6);
  box(1.8, .25, 1.8, stepM, -6.2, 4.78, -13.2, { occ: false });
  escada(6.7, -9.8, -1, 10, .45, .62, 1.6);
  // ponte que só existe no fim
  const ponte = [];
  for (let i = 0; i < 7; i++) { const s = box(.9, .2, .8, woodL, -5.2 + .8 * i, 5.05 + .15 * i, -14.2 - .3 * i, { occ: false }); s.visible = false; s.scale.setScalar(.01); ponte.push(s); }
  box(2.6, .2, 1.3, stepM, 0, 5.9, -16.1, { occ: false });
  // a porta azul, no alto
  const dg = E.add(new THREE.Group()); dg.position.set(0, 6, -16.8);
  for (const [w, h, x, y] of [[.14, 2.8, -.9, 1.4], [.14, 2.8, .9, 1.4], [1.94, .14, 0, 2.8]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .16), lam({ color: 0x1a2a4a })); f.position.set(x, y, 0); dg.add(f); }
  const brilho = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 2.7), basic({ color: 0xcfe6ff, fog: false })); brilho.position.set(0, 1.4, -.05); brilho.visible = false; dg.add(brilho);
  const hinge = new THREE.Group(); hinge.position.set(-.85, 0, .02); dg.add(hinge);
  const folha = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.7, .08), basic({ color: 0x2a62d8 })); folha.position.set(.85, 1.4, 0); hinge.add(folha);

  // relógio que anda para trás
  const clk = E.add(new THREE.Group()); clk.position.set(-4.6, 8.4, -16.75);
  const face = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), basic({ map: E.canvasTex(64, 64, g => { g.fillStyle = '#d8cfa8'; g.fillRect(0, 0, 64, 64); g.fillStyle = '#2a2014'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 32 + Math.sin(a) * 24, 35 - Math.cos(a) * 24); } }) })); clk.add(face);
  const mkHand = (len, w) => { const p = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(w, len, .03), basic({ color: 0x1a120a })); b.position.y = len / 2; p.add(b); p.position.z = .03; clk.add(p); return p; };
  const hMin = mkHand(.9, .05), hHor = mkHand(.55, .08);
  // cartas flutuando
  const cardBlank = E.canvasTex(24, 32, g => { g.fillStyle = '#e6dcc0'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#6a5a38'; for (let y = 6; y < 30; y += 4) g.fillRect(3, y, 18, 1); g.fillStyle = '#a03030'; g.fillRect(0, 3, 24, 1); });
  const cardWord = E.canvasTex(24, 32, g => { g.fillStyle = '#e6dcc0'; g.fillRect(0, 0, 24, 32); g.fillStyle = '#6a1a14'; g.font = 'bold 5px monospace'; g.textAlign = 'center'; ['XIMILI', 'XIRULI', 'CIMII'].forEach((t, i) => g.fillText(t, 12, 12 + i * 7)); });
  const cardMat = basic({ map: cardBlank, side: THREE.DoubleSide });
  const NC = 40, cards = new THREE.InstancedMesh(new THREE.PlaneGeometry(.22, .3), cardMat, NC); cards.frustumCulled = false; E.add(cards);
  const cd = Array.from({ length: NC }, () => ({ x: (rnd() - .5) * 13, y: 2.5 + rnd() * 6.5, z: -14 + rnd() * 21, ph: rnd() * 6, sp: .2 + rnd() * .3, r: 1 + rnd() * 2 }));
  const o3 = new THREE.Object3D();
  // lâmpadas de mesa verdes (brilho sem luz) e mesas
  function lampada(x, y, z) {
    box(.14, .03, .14, lam({ color: 0x1a1a1a }), x, y + .015, z, { occ: false }); box(.025, .26, .025, lam({ color: 0x8a7a40 }), x, y + .15, z, { occ: false });
    const s = new THREE.Mesh(new THREE.CylinderGeometry(.07, .15, .14, 8), basic({ color: 0x66f0a0 })); s.position.set(x, y + .32, z); E.add(s);
  }
  function mesinha(x, z, w = .9, d = .6, h = .85) {
    const mad = lam({ color: 0x7a5a3a }); box(w, .05, d, mad, x, h, z, { occ: false });
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.05, h, .05, mad, x + a * (w / 2 - .05), h / 2, z + b * (d / 2 - .05), { occ: false });
    E.solid(x - w / 2, x + w / 2, z - d / 2, z + d / 2);
  }
  const papel = (w, h, x, y, z, ry, rx, draw) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lam({ map: E.canvasTex(32, Math.round(32 * h / w), draw), side: THREE.DoubleSide })); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); return E.add(m); };

  // porta de entrada (a escada de onde você veio)
  const ent = E.add(new THREE.Group()); ent.position.set(0, 0, ZN - .05);
  for (const [w, h, x, y] of [[.14, 2.4, -.7, 1.2], [.14, 2.4, .7, 1.2], [1.54, .14, 0, 2.4]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(w, h, .14), woodL); f.position.set(x, y, 0); ent.add(f); }
  const eg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 2.3), basic({ color: 0xf5e6a8, fog: false })); eg.position.set(0, 1.15, .06); eg.rotation.y = Math.PI; ent.add(eg);
  lampada(-1.4, .85, ZN - .5); mesinha(-1.4, ZN - .5, .6, .5);

  /* ---------- as cinco pistas ---------- */
  const CLUES = [
    { id: 'ass', curto: 'o assobio em sílabas', pos: new THREE.Vector3(-7.4, 1.7, -1.8), dica: 'Um papel preso numa estante, perto da escada que sobe.',
      html: s => nota('FICHA · TRANSCRIÇÃO', 'O assobio da escada', ['Alguém anotou a lápis o que ouviu lá em cima:', 'xi · mi · li · xi · ru · li · ci · mi · i', 'Nove sons. Oito passos: sobe, sobe, desce, sobe, desce, desce, sobe, sobe. O último, comprido.'].concat(s ? ['No verso: “pedi pra ele repetir. Repetiu igualzinho. Ele nunca erra a ordem.”'] : []), 'não é palavra. é só o jeito que dá pra escrever'),
      bicho: [
        ['BICHO QUE SABE', 'Assobio! Eu sabia! Está na ficha! Nove sílabas, nove notas! Dez, se contar o silêncio.', COR],
        ['BICHO QUE SABE', 'Teoria: é o nome do Passarex. Ele não tem nome, tem um assobio. E a gente tentou escrever o assobio.', COR],
        ['BICHO QUE SABE', 'Ou é um endereço. Ou uma senha. Enfim, assobio.', COR],
      ] },
    { id: 'inf', curto: 'a ficha de criança', pos: new THREE.Vector3(6.4, .5, 4.6), dica: 'Um banquinho baixo, perto da porta, com uma ficha em cima.',
      html: s => nota('FICHA · PALAVRAS', 'Letra de criança', ['Papel quadriculado, giz de cera. A palavra inteira, sem pausa, com o X do tamanho de uma árvore.', 'Embaixo, outra letra, de adulto: “inventou sozinho. Quis dizer o que a gente sente quando a luz da sala apaga e ninguém levanta”.'].concat(s ? ['No canto, um carimbo desbotado: DEVOLVER AO DONO. O dono não está escrito.'] : []), 'palavra de criança não se explica'),
      bicho: [
        ['BICHO QUE SABE', 'Palavra de criança! Eu já ia chegar nela. Criança inventa, adulto arquiva. Eu sou o arquivo.', COR],
        ['BICHO QUE SABE', 'Teoria: significa a sensação. A de quando a luz apaga. Ou a de quando acende. Depende do dia.', COR],
        ['VOCÊ', '(Ele ia dizer isso? Parece que acabou de ter a ideia.)'],
      ] },
    { id: 'fita', curto: 'a fita sem rótulo', pos: new THREE.Vector3(-5.5, 1, .5), dica: 'Uma mesinha com uma fita de vídeo, do lado esquerdo.',
      html: s => nota('FICHA · MÍDIA', 'Fita sem rótulo', ['Uma fita de vídeo. O adesivo foi raspado com a unha, mas sobrou o começo e o fim: XIM… …CIMII.', 'Embaixo, riscado fundo: 1367.', 'A fita está morna, como se tivesse acabado de rodar.'].concat(s ? ['Dentro da caixa, um recibo de devolução assinado por ninguém: “Visto: 0 vezes. Gravado: sempre.”'] : []), 'quem raspou deixou o começo e o fim. por quê?'),
      bicho: [
        ['BICHO QUE SABE', 'A fita! Eu sei qual é. A que não está em nenhuma gaveta. Eu conheço TODAS as fitas.', COR],
        ['BICHO QUE SABE', 'Teoria: a palavra é o título. O título do Registro que falta. O título disso tudo que a gente está vivendo.', COR],
        ['BICHO QUE SABE', 'Se for isso, estamos dentro de uma fita. Eu já sabia. Eu não sabia, mas já sabia.', COR],
      ] },
    { id: 'diar', curto: 'a página de 1491', pos: new THREE.Vector3(6.6, 1.15, -6.5), dica: 'Um atril com um livro aberto, no lado direito do fundo.',
      html: s => nota('DIÁRIO DE BORDO · 1491 · PÁGINA SOLTA', 'Terra, ou o que parecia', ['“Avistada a terra ao amanhecer. Cheiro de pão. O grumete diz que a terra tem nome e que o nome é uma ave. Não sei escrever o que ele disse. Escrevo o que ouvi.”', 'Nas margens, em tinta marrom, de várias mãos, a mesma palavra: ximilixirulicimii. Uma vez por dia, e nunca igual.'].concat(s ? ['Último dia, riscado: “não era nome de terra. Era aviso.”'] : []), 'a gente aprendeu a não perguntar'),
      bicho: [
        ['BICHO QUE SABE', 'Mil quatrocentos e noventa e um! Eu estava lá. Não pessoalmente. Pelos autos. Eu sempre estou lá pelos autos.', COR],
        ['BICHO QUE SABE', 'Teoria: é mais velha que o Clubex e que o Passarex. Nome de um lugar que ainda não existia.', COR],
        ['BICHO QUE SABE', 'Ou um aviso. Marinheiro adora um aviso.', COR],
      ] },
    { id: 'rec', curto: 'o recibo da padaria', pos: new THREE.Vector3(4.6, 1.1, -12.8), dica: 'Uma mesinha com um espeto de recibos, no fundo, perto da mesa grande.',
      html: s => nota('FICHA · COMÉRCIO', 'Padaria da Padeira', ['Assinado: Manuel da Padeira. Ninguém sabe se é o nome da pessoa ou o da padaria.', '1 pão de forma · 1 pão de queijo · 1 fatia de bolo de fubá', 'Cliente: XIMILIXIRULICIMII.', 'Pago em: um assobio. Troco: um assobio.'].concat(s ? ['No verso, a letra miúda do Manuel: “cliente antigo. Não fala. Paga certinho. Deixa migalha pra quem vem depois.”'] : []), 'volta amanhã, diz que sempre volta'),
      bicho: [
        ['BICHO QUE SABE', 'Recibo de padaria! Esse é mais difícil de explicar. Mas eu explico.', COR],
        ['BICHO QUE SABE', 'Teoria: é um nome. Um freguês. Alguém que paga em assobio e some. O Manuel da Padeira sabe. Eu perguntaria a ele.', COR],
        ['VOCÊ', '(Ele não perguntou. Ele nunca pergunta nada a ninguém. Ele sabe.)'],
      ] },
  ];
  const clueObj = {};
  function pista(c) {
    return async () => {
      if (C.busy || S.dlg || F.fim) return;
      if (!F.rota) { E.say('(Primeiro o Bicho. Ele não para de andar e não tira os olhos de mim.)', 3.5); return; }
      C.busy = true;
      try {
        const nova = !F.pistas[c.id]; F.pistas[c.id] = 1;
        await lerNota(c.html(F.rota === 'sozinho'));
        if (nova) {
          marco(); E.sfx.pick();
          E.toast('Pista achada<small>' + NP() + '/5 · [H] dica</small>');
          if (F.rota === 'confiou') await E.conversa(c.bicho);
        }
      } finally { C.busy = false; }
    };
  }
  // 1: assobio num papel de estante
  { const m = papel(.5, .62, -7.84, 1.75, -1.8, Math.PI / 2, 0, (g, w, h) => { g.fillStyle = '#e8dca0'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6a5a38'; for (let y = 8; y < 24; y += 3) { g.beginPath(); g.moveTo(2, y); g.lineTo(30, y); g.stroke(); } g.fillStyle = '#2a2014'; for (let i = 0; i < 9; i++) g.fillRect(3 + i * 3, 9 + ((i * 7) % 11), 2, 2); });
    clueObj.ass = m; }
  // 2: banquinho com a ficha
  { const b = box(.5, .42, .5, woodL, 6.4, .21, 4.6, { occ: false }); E.solid(6.15, 6.65, 4.35, 4.85);
    const m = papel(.46, .32, 6.4, .435, 4.6, .3, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#f2e48a'; g.fillRect(0, 0, w, h); g.fillStyle = '#c03a3a'; g.font = 'bold 6px monospace'; g.fillText('XIMILI', 2, 10); g.fillText('XIRULI', 3, 16); g.fillText('CIMII', 5, 22); g.fillStyle = '#3a6ac8'; g.fillRect(20, 4, 8, 1); g.fillRect(22, 2, 1, 6); });
    clueObj.inf = m; }
  // 3: mesinha com a fita
  { mesinha(-5.5, .5, .9, .6); lampada(-5.8, .875, .4);
    const m = box(.4, .05, .22, lam({ color: 0x15151a }), -5.4, .9, .5, { occ: false });
    const r = papel(.2, .1, -5.4, .93, .5, 0, -Math.PI / 2, (g, w, h) => { g.fillStyle = '#d8d0b0'; g.fillRect(0, 0, w, h); g.fillStyle = '#8a8470'; for (let i = 0; i < 10; i++) g.fillRect(i * 3, 3 + (i * 5) % 8, 3, 2); g.fillStyle = '#6a1a14'; g.font = 'bold 5px monospace'; g.fillText('XIM', 2, 8); g.fillText('MII', 20, 8); });
    clueObj.fita = E.hitbox(.5, .3, .35, -5.4, 1, .5); void m; void r; }
  // 4: atril com a página de 1491
  { box(.4, 1, .4, woodM, 6.6, .5, -6.5, { occ: false }); E.solid(6.35, 6.85, -6.75, -6.25);
    const tp = box(.85, .05, .6, woodL, 6.6, 1.05, -6.5, { occ: false }); tp.rotation.x = -.35;
    const m = papel(.7, .5, 6.6, 1.1, -6.52, 0, -Math.PI / 2 + .35, (g, w, h) => { g.fillStyle = '#d6c79a'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a3418'; for (let y = 4; y < 20; y += 3) g.fillRect(3, y, 16 + (y * 5) % 9, 1); g.font = '4px monospace'; g.fillStyle = '#6a2a10'; g.fillText('ximili', 22, 6); g.fillText('xirulicimii', 18, 17); });
    clueObj.diar = m; }
  // 5: espeto de recibos
  { mesinha(4.6, -12.8, .8, .5); lampada(4.9, .875, -12.9);
    box(.02, .3, .02, lam({ color: 0xaaaaaa }), 4.4, 1.02, -12.8, { occ: false });
    const m = papel(.3, .22, 4.4, 1.14, -12.8, .4, -.5, (g, w, h) => { g.fillStyle = '#f4efe0'; g.fillRect(0, 0, w, h); g.fillStyle = '#4a4a4a'; for (let y = 3; y < 20; y += 3) g.fillRect(3, y, 10 + (y * 3) % 12, 1); g.fillStyle = '#a03030'; g.fillRect(3, 21, 20, 2); });
    clueObj.rec = E.hitbox(.6, .5, .6, 4.5, 1.05, -12.8); void m; }
  for (const c of CLUES) {
    const o = clueObj[c.id];
    E.interact(o, { label: () => F.fim ? '' : F.pistas[c.id] ? '[E] Reler: ' + c.curto : '[E] Examinar', act: pista(c) });
  }
  // um alvo maior para os papéis pequenos
  CLUES.forEach(c => { const p = c.pos; if (c.id !== 'fita' && c.id !== 'rec') E.interact(E.hitbox(.7, .8, .7, p.x, p.y, p.z), { label: () => F.fim ? '' : F.pistas[c.id] ? '[E] Reler: ' + c.curto : '[E] Examinar', act: pista(c) }); });

  /* ---------- a mesa de montagem ---------- */
  const mad = lam({ color: 0x7a5a3a });
  box(2.6, .08, 1.1, mad, 0, .85, -13.2, { occ: false }); for (const x of [-1.2, 1.2]) box(.12, .85, .9, mad, x, .42, -13.2, { occ: false });
  E.solid(-1.35, 1.35, -13.8, -12.6);
  for (const x of [-.7, .7]) { const s = new THREE.Mesh(new THREE.PlaneGeometry(.5, .35), lam({ color: 0xd8cfa0 })); s.rotation.x = -Math.PI / 2; s.position.set(x, .895, -13.2); E.add(s); }
  lampada(1.1, .89, -13.4);
  const TEORIAS = {
    assobio: { nome: 'É o assobio, escrito', pares: 'ass+fita ass+inf',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É o assobio, escrito', ['Duas fichas lado a lado, e uma leitura: a palavra é o assobio do Passarex, escrito do jeito que dava.', 'Quem sabe ouvir entende. Quem lê só gagueja.'], 'serve. não prova'),
      bicho: [
        ['BICHO QUE SABE', 'Assobio escrito! Era a minha primeira teoria. A primeira e a quarta.', COR],
        ['BICHO QUE SABE', 'Só que eu ia escrever com mais sílabas.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é o assobio dele, escrito do jeito que dava. A gente é que não sabe ouvir.']] },
    nome: { nome: 'É um nome', pares: 'ass+rec inf+rec',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É um nome', ['Duas fichas lado a lado, e uma leitura: é o nome de alguém. Um freguês que chega, paga em assobio e some.', 'Cada papel guarda só um pedaço dele.'], 'ou dela. ou de uma coisa'),
      bicho: [
        ['BICHO QUE SABE', 'Um nome! Era a minha segunda. Quer dizer, a primeira, só que de outro jeito.', COR],
        ['BICHO QUE SABE', 'Um nome de quem paga em assobio. Eu conheço todo mundo. Menos esse. Eu conheço esse. Menos.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é um nome. De alguém que chega, paga em assobio e some.']] },
    crianca: { nome: 'É palavra de criança', pares: 'fita+inf diar+inf',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É palavra de criança', ['Duas fichas lado a lado, e uma leitura: foi inventada pra dizer uma sensação sem palavra, e todo mundo esqueceu qual.', 'O significado era a própria sensação.'], 'por isso ninguém acha a definição'),
      bicho: [
        ['BICHO QUE SABE', 'Palavra de criança! Brilhante. Eu ia sugerir. Era a terceira. Ou a nona.', COR],
        ['BICHO QUE SABE', 'A sensação de quando a luz apaga. Eu sei qual é. Eu estou sentindo agora.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é palavra de criança. Foi feita pra um sentimento, e o sentimento era o significado.']] },
    registro: { nome: 'É o título da fita', pares: 'fita+rec diar+fita',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É o título da fita', ['Duas fichas lado a lado, e uma leitura: é o nome do Registro que falta. Tudo isto é a fita, e a palavra é a etiqueta raspada.', 'Resta saber quem raspou o resto.'], 'toda fita tem um fim e um começo'),
      bicho: [
        ['BICHO QUE SABE', 'O título da fita! Eu sabia que a gente estava dentro de uma. Eu sabia desde... agora.', COR],
        ['BICHO QUE SABE', 'Se a palavra é a etiqueta, quem raspou o resto? Eu ia perguntar. Não ia.', COR],
      ],
      fala: [['VOCÊ', 'Acho que é o título da fita que falta. A etiqueta raspada. A gente está dentro dela.']] },
    antiga: { nome: 'É mais velha que tudo', pares: 'ass+diar diar+rec',
      html: () => nota('MESA DE MONTAGEM · TEORIA', 'É mais velha que tudo', ['Duas fichas lado a lado, e uma leitura: a palavra já era dita em 1491, bem antes do Clubex.', 'Nome de terra, ou aviso, ou outra coisa que sempre esteve do outro lado do assobio.'], 'quem chegou primeiro, a palavra ou a ave?'),
      bicho: [
        ['BICHO QUE SABE', 'Mais velha que o Clubex! Claro. Eu sou mais velho que o Clubex. Quer dizer, cheguei depois. Mas sou velho.', COR],
        ['BICHO QUE SABE', 'Se existia em 1491 e eu não sabia... o que mais eu não sei?', COR],
      ],
      fala: [['VOCÊ', 'Acho que é mais velha que tudo isto. Já era dita em 1491. Talvez aviso, talvez nome de terra.']] },
  };
  const TEORIA_DE = {};
  for (const [id, t] of Object.entries(TEORIAS)) for (const par of t.pares.split(' ')) TEORIA_DE[par] = id;
  async function mesa() {
    if (C.busy || S.dlg || F.fim) return;
    const tem = CLUES.filter(c => F.pistas[c.id]);
    if (tem.length < 2) { E.say('(Duas marcas de ficha na mesa. Falta eu ter o que pôr nelas.)', 3.5); return; }
    C.busy = true;
    try {
      const a = await E.choice('Primeira ficha na mesa?', tem.map(c => c.curto), 0, 40);
      const resto = tem.filter((c, i) => i !== a);
      const b = await E.choice('Junto com qual?', resto.map(c => c.curto), 0, 40);
      const par = [tem[a].id, resto[b].id].sort().join('+'), tid = TEORIA_DE[par], T = TEORIAS[tid];
      await lerNota(T.html());
      const nova = !F.teorias.includes(tid); if (nova) F.teorias.push(tid);
      const primeira = !F.teoria; F.teoria = tid;
      marco(); E.sfx.pick();
      if (primeira) E.toast('Teoria montada<small>diga ao Bicho · [H] dica</small>');
      if (F.rota === 'confiou' && nova) await E.conversa(T.bicho);
      else await E.conversa([['VOCÊ', '(É uma leitura. Não é a leitura. Sempre tem outra gaveta.)']]);
    } finally { C.busy = false; }
  }
  E.interact(E.hitbox(2.7, 1, 1.3, 0, .9, -13.2), { label: () => F.fim ? '' : '[E] Mesa de montagem', act: mesa });

  /* ---------- o Bicho ---------- */
  const bicho = E.add(E.club('bicho', 1.8)); bicho.position.set(-3, 0, -2.4);
  const bc = E.circle(-3, -2.4, .45), bhit = E.hitbox(1.1, 1.9, 1.1, 0, .95, 0);
  const PATH = [[-3.2, -2.4], [3.2, -3.6]];
  const B = { i: 1, esp: 1.5, v: 0 };
  const FALAS_AVULSAS = [
    [['BICHO QUE SABE', 'Teoria nova: é um espirro. Não. Teoria velha com nome novo: é um espirro.', COR]],
    [['BICHO QUE SABE', 'Eu não estou andando de um lado pro outro. Eu estou percorrendo o acervo.', COR]],
    [['BICHO QUE SABE', 'Eu ia dizer isso agora. Estava na ponta da língua. Agora está na ponta de outra coisa.', COR]],
    [['BICHO QUE SABE', 'Você sabe? Não. Ninguém sabe. EU sei. Eu ia saber.', COR]],
    [['BICHO QUE SABE', 'Silêncio. Ouviu? É o arquivo pensando. Ele também não sabe.', COR]],
  ];
  E.interact(bhit, { label: () => (C.busy || S.dlg || F.fim) ? '' : '[E] Falar com o Bicho que Sabe', act: () => falar() });
  const pendente = () => F.rota && !C.final && ((F.rota === 'sozinho' && NP() >= 2 && !F.contou) || (NP() >= 3 && !F.duvida));

  async function intro() {
    if (C.busy || F.intro) return; C.busy = true; C.parou = true;
    try {
      await E.conversa([
        ['BICHO QUE SABE', 'Parado. Não. Pode vir. Eu sei quem você é. Sei sim. Sei muito.', COR],
        ['VOCÊ', 'Eu só desci a escada.'],
        ['BICHO QUE SABE', 'Eu sei que você desceu a escada. Eu sabia que ia descer. Sabia antes de você.', COR],
        ['BICHO QUE SABE', 'Mas olha isto aqui.', COR],
        ['VOCÊ', '(Ele me estende uma ficha de arquivo. Na linha, a tinta ainda parece molhada: XIMILIXIRULICIMII.)'],
      ]);
      E.diario && E.diario.ver('ximi', true);
      await E.conversa([
        ['BICHO QUE SABE', 'Ontem esta ficha estava em branco. Hoje, isso. Ninguém escreveu. Eu estava aqui. Eu sempre estou aqui.', COR, { anim: 'treme' }],
        ['VOCÊ', 'Como se lê?'],
        ['BICHO QUE SABE', 'Xi-mi-li-xi-ru-li-ci-mi-i. Nove sílabas. Ler eu sei. O difícil é o resto.', COR],
        ['VOCÊ', 'E o que significa?'],
        ['BICHO QUE SABE', 'Significa... significa. É claro que eu sei o que significa. Eu ia dizer.', COR],
        ['BICHO QUE SABE', 'Você sabe? Não. Ninguém sabe. EU sei. Eu ia saber.', COR, { anim: 'susto', ico: '!' }],
        ['BICHO QUE SABE', 'Eu tenho umas teorias. Ótimas. Várias. Ou você prefere procurar por conta própria, tipo detetive? Eu não me ofendo. Eu me ofendo um pouco.', COR],
      ]);
      const i = await E.choice('O que fazer com as teorias do Bicho?', ['Ouvir as teorias dele', 'Investigar sozinho'], 1, 40);
      if (i === 0) {
        F.rota = 'confiou';
        await E.conversa([
          ['VOCÊ', 'Pode contar as suas teorias.'],
          ['BICHO QUE SABE', 'Obrigado. Finalmente alguém que confia em quem sabe.', COR],
          ['BICHO QUE SABE', 'Primeira: é um assobio. Segunda: é um nome. Terceira: é pegadinha do Arquivo. Quarta, que é a primeira de outro jeito: é um assobio.', COR],
          ['VOCÊ', 'Isso são duas.'],
          ['BICHO QUE SABE', 'São quatro. Eu sou o Bicho que Sabe, eu sei contar.', COR],
          ['BICHO QUE SABE', 'Procure pelo arquivo. Cinco coisas pedem pra ser lidas. Eu digo o que significam. Eu grito de longe, se precisar.', COR],
        ]);
      } else {
        F.rota = 'sozinho';
        await E.conversa([
          ['VOCÊ', 'Prefiro olhar com os meus próprios olhos.'],
          ['BICHO QUE SABE', 'Claro. Claro! Perfeito. Eu ia sugerir isso.', COR],
          ['BICHO QUE SABE', 'Se achar alguma coisa, não precisa me contar. Pode me contar. Quer dizer, conta, mas só se quiser.', COR],
        ]);
      }
      F.intro = true; if (F.rota === 'confiou') E.decide('bicho_confiou', 2, 'bicho'); marco();
      E.toast('O Bicho que Não Sabe<small>' + 'ache as pistas do arquivo · [H] dica</small>');
    } finally { C.busy = false; C.parou = false; }
  }

  async function perguntaSozinho() {
    await E.conversa([
      ['BICHO QUE SABE', 'Ei. Psiu. Você está com cara de quem achou uma coisa. Eu conheço essa cara. É a que eu nunca fiz.', COR],
    ]);
    const i = await E.choice('Contar ao Bicho o que você achou?', ['Contar o que achou', 'Esconder o que achou'], 0, 30);
    if (i === 0) {
      F.contou = 'contou'; E.decide('bicho_sozinho', 1, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Achei umas fichas. Posso te mostrar.'],
        ['BICHO QUE SABE', 'Mostra! Não. Conta. Não. Mostra. ...Obrigado. Ninguém me conta nada. Eles perguntam.', COR],
        ['BICHO QUE SABE', 'A teoria que você montar, eu quero ouvir no fim. Se você quiser dizer.', COR],
      ]);
    } else {
      F.contou = 'escondeu'; E.decide('bicho_escondeu', -2, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Não achei nada.'],
        ['BICHO QUE SABE', 'Nada. Hum. Nada, é? ...Eu sei que é mentira. Eu sei de tudo. Não. Não sei. Eu prefiro achar que sei.', COR],
        ['BICHO QUE SABE', 'Tudo bem. Todo mundo tem uma gaveta que não abre.', COR],
      ]);
    }
    marco();
  }

  async function duvida() {
    await E.conversa([
      ['BICHO QUE SABE', 'Pode chegar mais perto. Eu não vou fugir. Parei de andar. Isso nunca acontece.', COR],
      ['BICHO QUE SABE', 'Sabe o que eu fiquei pensando? Olhei tudo. Cada ficha, cada gaveta. A palavra não está em nenhuma. Em nenhuma!', COR, { anim: 'treme' }],
      ['BICHO QUE SABE', 'Se tem uma coisa que eu não sei... o que garante que eu sabia as outras?', COR],
      ['BICHO QUE SABE', 'O nome do Passarex. O tamanho do mar. E se eu soube errado esse tempo todo?', COR],
      ['VOCÊ', '(Ele me olha como quem pede o gabarito.)'],
    ]);
    const i = await E.choice('O Bicho duvida de si mesmo.', ['Acolher: “Isso não apaga o que você sabe”', 'Provocar: “Talvez você nunca tenha sabido”'], 0, 30);
    if (i === 0) {
      F.duvida = 'acolheu'; E.decide('bicho_acolheu', 1, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Você sabe muita coisa. Uma pergunta sem resposta não apaga as outras respostas.'],
        ['BICHO QUE SABE', '...Isso é bonito. É falso, mas é bonito. Quer dizer, é verdade. Eu sabia que você ia dizer isso.', COR],
        ['BICHO QUE SABE', 'Obrigado. Não conta pra ninguém que eu agradeci.', COR],
      ]);
    } else {
      F.duvida = 'provocou'; E.decide('bicho_provocou', -1, 'bicho');
      await E.conversa([
        ['VOCÊ', 'Talvez você nunca tenha sabido nada. Talvez só tenha andado bem rápido de um lado pro outro.'],
        ['BICHO QUE SABE', 'Ah. Ah, é? É?', COR, { anim: 'treme' }],
        ['BICHO QUE SABE', 'Isso é uma teoria. Péssima. Vou guardar na gaveta das péssimas, do lado da minha.', COR],
        ['BICHO QUE SABE', 'E se for verdade? ...Não. Não. Mas e se for?', COR],
      ]);
    }
    marco();
  }

  async function fecho() {
    const ok = await E.choice('Falar com ele sobre a palavra agora?', ['Sim, conversar de verdade', 'Ainda não'], 1, 25);
    if (ok !== 0) return;
    let tid = F.teoria;
    await E.conversa([
      ['BICHO QUE SABE', 'Então. Chegou a hora. A hora em que eu digo o que significa.', COR],
      ['BICHO QUE SABE', 'XIMILIXIRULICIMII. Significa... significa...', COR, { anim: 'treme' }],
    ]);
    C.climax = true; E.voice('n_bicho_clima', 'Todas as etiquetas começaram a dizer a mesma coisa.', 'nar');
    await esp(4.5);
    await E.conversa([
      ['BICHO QUE SABE', 'Não sei.', COR, { anim: 'susto' }],
    ]);
    await esp(1.8);
    await E.conversa([
      ['BICHO QUE SABE', 'Eu não sei! A sala inteira está dizendo e eu não sei!', COR, { anim: 'treme', ico: '!' }],
      ['BICHO QUE SABE', 'Fala alguma coisa. Qualquer coisa. Eu sei todas as respostas menos essa. Me dá uma que eu ainda não tenha.', COR],
    ]);
    const i = await E.choice('O que dizer ao Bicho?', ['Dizer a sua teoria', 'Dizer: “Ninguém precisa saber tudo”', 'Mentir: dizer que descobriu'], 1, 45);
    if (i === 0) {
      if (F.teorias.length > 1) { const k = await E.choice('Qual das suas teorias?', F.teorias.map(t => TEORIAS[t].nome), F.teorias.indexOf(F.teoria), 30); tid = F.teorias[k]; F.teoria = tid; }
      await E.conversa(TEORIAS[tid].fala);
      await E.conversa([
        ['BICHO QUE SABE', 'Isso é uma teoria. É uma teoria boa. E eu não escolhi.', COR],
        ['BICHO QUE SABE', 'Eu não sei se é isso. Você não sabe se é isso. E mesmo assim a sala ficou menos torta. Olha as estantes.', COR],
      ]);
      F.fim = 'teoria'; E.decide('bicho_fecho', 1, 'bicho');
    } else if (i === 1) {
      await E.conversa([
        ['VOCÊ', 'Ninguém precisa saber tudo. Nem você. Nem eu. Nem a ficha.'],
        ['BICHO QUE SABE', 'Ninguém... precisa saber tudo.', COR],
        ['BICHO QUE SABE', 'Isso nunca foi dito neste arquivo. Não tem ficha pra isso. Vou ter que fazer uma.', COR],
      ]);
      F.fim = 'ninguem'; E.decide('bicho_fecho', 1, 'bicho');
    } else {
      await E.conversa([
        ['VOCÊ', 'Eu descobri. Já sei o que significa.'],
        ['BICHO QUE SABE', 'Descobriu? Você? E eu não?', COR],
        ['BICHO QUE SABE', 'Então diga. Diga baixinho. Eu confio.', COR],
        ['VOCÊ', '(Invento uma explicação com a mesma cara da palavra. Ele finge que entende. Eu finjo que acredito nele.)'],
        ['BICHO QUE SABE', 'Ah. Claro. Claro! É isso mesmo. Eu sabia. ...Eu sabia?', COR],
      ]);
      F.fim = 'mentira'; E.decide('bicho_fecho', -1, 'bicho');
    }
    C.climax = false; C.final = true; C.porta = 0.001; marco();
    await E.conversa([['BICHO QUE SABE', 'QUE NADA!', COR, { anim: 'pulo', ico: '!' }]]);
    E.noiseHit(1.2, .2, 600);
    await esp(3.2);
    if (F.rota === 'confiou') await E.conversa([
      ['BICHO QUE SABE', 'Obrigado por ter acreditado em mim. Até quando eu me repeti. Principalmente quando eu me repeti.', COR],
    ]);
    else if (F.contou === 'escondeu') await E.conversa([
      ['BICHO QUE SABE', 'Você guardou o que achou. Tudo bem. Eu ia fazer igual. Eu faço igual com tudo.', COR],
    ]);
    else await E.conversa([
      ['BICHO QUE SABE', 'Você foi lá sozinho e voltou contando. Isso eu nunca soube fazer.', COR],
    ]);
    if (F.fim === 'teoria') await E.conversa([['BICHO QUE SABE', 'A sua teoria vai pra uma ficha nova. Sem número, sem gaveta. Fica comigo.', COR]]);
    else if (F.fim === 'ninguem') await E.conversa([['BICHO QUE SABE', 'Ninguém precisa saber tudo. Vou mandar bordar isso. Numa ficha. Em letra miúda.', COR]]);
    else await E.conversa([['BICHO QUE SABE', 'Se você mentiu, eu não vou perguntar. Foi uma mentira gentil, e a sala parou. Isso eu sei.', COR]]);
    await E.conversa([
      ['BICHO QUE SABE', 'A porta azul abriu. Nunca vi aberta. Pode ir. Eu fico, andando. Dessa vez só por andar.', COR],
      ['VOCÊ', '(Olho a ficha na mão dele. Está em branco. Ou nunca esteve escrita. Ou eu é que não sei ler.)'],
    ]);
    E.voice('n_bicho_fim', 'A palavra continuou sendo uma palavra. O arquivo, pela primeira vez, ficou em silêncio.', 'nar');
    await esp(5);
    E.glitchText('QUE NADA!', .7);
    await esp(1.2);
    (S.flags.portas = S.flags.portas || {}).bicho = 1;
    E.diario && E.diario.ver('bicho');
    E.save(); E.goTo('brinquedo');
  }

  async function falar() {
    if (C.busy || S.dlg || F.fim) return;
    if (!F.intro) { intro(); return; }
    C.busy = true; C.parou = true;
    try {
      if (F.rota === 'sozinho' && NP() >= 2 && !F.contou) await perguntaSozinho();
      else if (NP() >= 3 && !F.duvida) await duvida();
      else if (F.teoria) await fecho();
      else if (NP() === 0) {
        if (F.rota === 'confiou') await E.conversa([['BICHO QUE SABE', 'Começa pelo assobio da escada. Eu falei. Falei? Falei agora.', COR]]);
        else await E.conversa([['BICHO QUE SABE', 'Pode procurar. Eu fico aqui, sabendo. E andando.', COR]]);
      } else await E.conversa(FALAS_AVULSAS[C.falaI++ % FALAS_AVULSAS.length]);
    } finally { C.busy = false; C.parou = false; C.avisou = 0; }
  }

  // sair antes de terminar
  E.interact(E.hitbox(1.6, 2.4, .6, 0, 1.2, ZN - .5), {
    label: () => F.fim || C.busy ? '' : '[E] Subir a escada de volta',
    act: async () => {
      if (C.busy || S.dlg || F.fim) return; C.busy = true;
      try { const i = await E.choice('Voltar para a sala de brincar?', ['Voltar (o arquivo espera)', 'Ficar'], 1, 20); if (i === 0) { E.save(); E.goTo('brinquedo'); } } finally { C.busy = false; }
    },
  });

  /* ---------- o Passarex, uma vez, no alto da escada ---------- */
  const px = E.add(E.sticker(1.75, { sil: true, eyes: true, s: .14 })); px.position.set(-6.2, 4.9, -13.2); px.visible = false;
  const assobio = () => NOTAS.forEach((f, i) => E.tone(f, i === 8 ? .7 : .2, .05, 'sine', null, i * .27, 0, f * (i === 8 ? 1.06 : 1.02)));

  /* ---------- moedas, objetivo, dica ---------- */
  E.moedas([[-6, null, 6.5], [6.4, null, -2.2], [-2, null, -9.8], [2.8, null, -15]]);
  L.objetivo = () => {
    if (F.fim) return 'Siga a luz da porta azul';
    if (!F.intro) return 'Fale com o Bicho que Sabe';
    if (pendente()) return 'O Bicho parou de andar: fale com ele';
    if (F.teoria) return 'Diga a sua teoria ao Bicho, ou ache mais pistas';
    if (NP() >= 2) return 'Ache pistas e junte duas na mesa de montagem';
    return 'Ache e examine as pistas do arquivo';
  };
  L.objetivoProg = () => (F.intro && !F.fim) ? [NP(), 5] : null;
  const alvoBicho = () => new THREE.Vector3(bicho.position.x, 1.2, bicho.position.z);
  L.hint = () => {
    const falta = CLUES.filter(c => !F.pistas[c.id]);
    if (F.fim) return { text: 'A porta azul abriu, lá no alto.', target: new THREE.Vector3(0, 7, -16) };
    if (!F.intro) return { text: 'O Bicho anda de um lado pro outro, falando sozinho. Fale com ele.', target: alvoBicho() };
    if (pendente()) return { text: 'O Bicho parou de andar. Ele quer falar com você.', target: alvoBicho() };
    if (F.teoria) return { text: 'Você tem uma teoria. Diga a ele. Ou ache as pistas que faltam.', target: alvoBicho() };
    if (NP() >= 2 && (!falta.length || F.pistas.ass)) return { text: 'Duas pistas já dão uma teoria. A mesa de montagem fica no fundo.', target: new THREE.Vector3(0, 1, -13.2) };
    const p = E.player.pos, c = falta.sort((a, b) => a.pos.distanceTo(p) - b.pos.distanceTo(p))[0];
    return { text: F.rota === 'confiou' ? 'O Bicho jura que tem mais coisa pra ler. ' + c.dica : c.dica, target: c.pos.clone() };
  };

  /* ---------- som ---------- */
  let hum = null, hum2 = null;
  L.ambience = bus => {
    const ac = E.ac();
    E.loopNoise('highpass', 5200, 0, .005, bus); E.loopNoise('lowpass', 160, 0, .02, bus);
    hum = ac.createOscillator(); hum.type = 'sine'; hum.frequency.value = 58; hum.connect(E.gain(.014, bus)); hum.start();
    hum2 = ac.createOscillator(); hum2.type = 'triangle'; hum2.frequency.value = 87.5; hum2.connect(E.gain(.005, bus)); hum2.start();
  };
  L.enter = () => {
    E.later(1, () => E.voice('n_bicho_entrada', 'O arquivo não tem janelas. Tem escadas, e nenhuma delas chega.', 'nar'));
    E.later(6, () => E.toast('O arquivo do Bicho que Sabe<small>fale com o Bicho · [H] dica</small>'));
  };
  L.exit = () => { try { hum && hum.stop(); hum2 && hum2.stop(); } catch (e) {} };

  /* ---------- laço ---------- */
  const tmp = new THREE.Vector3(), MUT = [
    '(O Bicho passa de novo. Para. Volta. Faz de conta que não viu você olhando.)', '(Ele conta alguma coisa nos dedos e perde a conta.)',
    '(Uma ficha cai de uma gaveta lá em cima e demora muito pra chegar no chão.)', '(O relógio da parede anda para trás. Ninguém reparou. Ou ninguém comentou.)'];
  // retoma de onde parou: o cenário já nasce no estado salvo
  C.u = F.fim ? 0 : Math.min(.8, .09 * NP() + (F.teoria ? .1 : 0) + (F.duvida ? .08 : 0));
  L.update = dt => {
    const t = L.t, p = E.player.pos;
    // inquietação: a falta de uma resposta entorta a sala
    const alvo = C.climax ? 1 : C.final ? (F.fim === 'mentira' ? .14 : 0) : Math.min(.8, .09 * NP() + (F.teoria ? .1 : 0) + (F.duvida ? .08 : 0));
    C.u += (alvo - C.u) * Math.min(1, dt * (C.climax ? .5 : .35));
    const u = C.u;
    for (const s of shelves) { s.t.rotation.x = s.amp * u + Math.sin(t * .35 + s.ph) * .007 * u; s.t.rotation.z = s.tw * u; }
    labels.forEach(l => { const quer = (C.final && (l === guardadas[0] || (F.fim === 'mentira' && guardadas.includes(l)))) || u > l.th; if (quer !== l.on) pintaLab(l, quer); });
    const cw = u > .5 ? cardWord : cardBlank; if (cardMat.map !== cw) { cardMat.map = cw; cardMat.needsUpdate = true; }
    for (let i = 0; i < NC; i++) { const c = cd[i], a = t * c.sp + c.ph, k = .3 + u * 1.2; o3.position.set(c.x + Math.cos(a) * c.r * k, c.y + Math.sin(a * 1.3) * .6 * k, c.z + Math.sin(a) * c.r * k); o3.rotation.set(Math.sin(a) * .8, a, Math.cos(a) * .6); o3.updateMatrix(); cards.setMatrixAt(i, o3.matrix); }
    cards.instanceMatrix.needsUpdate = true;
    hMin.rotation.z += dt * (.6 + u * 3); hHor.rotation.z += dt * (.05 + u * .25);
    lampC.intensity = 3 + Math.sin(t * 1.3) * .15 - u * .6 * (.5 + .5 * Math.sin(t * .8));
    lampE.intensity = 2.2 + Math.sin(t * 1.1 + 1) * .12; lampD.intensity = 3 + Math.sin(t * 1.5 + 2) * .12;
    E.scene.fog.density = .02 + u * .012;
    L.glitch = Math.max(0, u - .5) * .1;
    if (hum) { hum.frequency.value = 58 - u * 8 + Math.sin(t * .6) * u * 2; hum2.detune.value = u * 40; }
    C.tick -= dt; if (C.tick <= 0) { C.tick = C.climax ? .6 : 1; E.noiseHit(.02, .12, 3200, null, 'highpass'); }
    C.rustle -= dt; if (C.rustle <= 0) { C.rustle = 6 + rnd() * 8; E.noiseHit(.5, .05 + u * .05, 2400, null, 'bandpass'); }
    // a porta azul abre e a ponte se completa
    if (C.final && C.porta > 0) {
      C.porta = Math.min(1, C.porta + dt * .25); C.ponteT += dt;
      hinge.rotation.y = -C.porta * 1.9; brilho.visible = true; lampB.intensity = .6 + C.porta * 3.4;
      ponte.forEach((s, i) => { const k = Math.max(0, Math.min(1, (C.ponteT - 1 - i * .4) / .5)); s.visible = k > 0; s.scale.setScalar(Math.max(.01, k)); });
    }
    // o Bicho
    const bx = bicho.position.x, bz = bicho.position.z;
    const dlg = S.dlg || C.busy;
    if (C.parou || dlg || pendente()) {
      if (pendente() && !C.busy && !F.fim) { if (!C.avisou) { C.avisou = 1; E.toast('O Bicho parou de andar<small>ele quer falar com você</small>'); } }
      const [tx, tz] = C.climax || C.final ? [0, -5.2] : [bx, bz], d = Math.hypot(tx - bx, tz - bz);
      if (d > .05 && !dlg) { const k = Math.min(1, 2.2 * dt / d); bicho.position.x += (tx - bx) * k; bicho.position.z += (tz - bz) * k; }
    } else {
      if (B.esp > 0) { B.esp -= dt; B.v = 0; if (B.esp <= 0 && rnd() < .3) B.i = 1 - B.i; }
      else {
        const [tx, tz] = PATH[B.i], d = Math.hypot(tx - bx, tz - bz), v = 1 + u * .9;
        if (d < .15) { B.i = 1 - B.i; B.esp = .6 + rnd() * 1.4; }
        else { bicho.position.x += (tx - bx) / d * v * dt; bicho.position.z += (tz - bz) / d * v * dt; B.v = v; if (rnd() < dt * .08) B.esp = .8 + rnd(); }
      }
    }
    bicho.position.y = Math.abs(Math.sin(t * 7)) * .03 * (B.v ? 1 : 0);
    bc.x = bicho.position.x; bc.z = bicho.position.z; bhit.position.set(bicho.position.x, .95, bicho.position.z);
    if (!F.intro && !C.busy && !S.dlg && p.z < 3.2) intro();
    // resmungos de fundo
    C.mut -= dt; if (C.mut <= 0) { C.mut = 24 + rnd() * 14; if (F.intro && !C.busy && !S.dlg && !F.fim) E.say(MUT[(rnd() * MUT.length) | 0], 4); }
    // o Passarex, uma vez
    if (F.rota && NP() >= 2 && !F.passarex && !C.pxVis) { C.pxVis = true; px.visible = true; }
    if (C.pxVis && px.visible) {
      if (E.looking(tmp.set(px.position.x, px.position.y + 1.2, px.position.z), .97)) C.pxLook += dt; else C.pxLook = Math.max(0, C.pxLook - dt * .5);
      if (C.pxLook > .6) { px.visible = false; F.passarex = 1; assobio(); E.say('(Nove sons. Nove sílabas. Contei duas vezes. Ele já não estava lá.)', 5); E.salvaFlags(); }
    }
  };
  L.debug = { F, C, CLUES, TEORIAS, falar, mesa, intro };
}
