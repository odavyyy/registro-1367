// O FINAL ALTERNATIVO (v2.19) · "A outra Naviraí".
// Depois de vencer o Colombo em 1491 (ilha.js), você volta pra Naviraí de 1997, mas a viagem no tempo reescreveu a realidade:
//   · a maioria das pessoas age como se o Passarex nunca tivesse existido (ou nunca tivesse sido mau);
//   · o El Rosengo lembra dele como uma criatura boa;
//   · alguns Acerolitos têm lampejos (flashbacks), sem recuperar a memória;
//   · o Homem-Distinto é o único que lembra de TUDO e sabe que você voltou no tempo.
// Pra terminar o jogo você volta ao centro da praça (onde foi a luta), o Homem-Distinto conversa e uma passagem pro Clubex se abre.
// Reusa o centro de Naviraí (centro.js) com Q.alt: a campanha fica desligada, os NPCs ganham falas novas, e o objetivo e as dicas
// apontam pro centro da praça. Tudo é montado por aqui (aplicaRealidade) no fim do build do centro.
export function aplicaRealidade(E, L, ctx) {
  const { THREE } = E, S = E.state, { Q, C, TRILHA } = ctx;
  const flags = S.flags.cenas = S.flags.cenas || {};
  const R = C.alt = { portal: false, cena: false, rosN: 0 };

  // a campanha daqui já acabou: nada de gatilhos, eventos nem sustos antigos
  L.triggers.length = 0; L.events.length = 0; L.semAssombro = true;
  // v2.21: mas o mundo continua aberto: a trilha do leste da praça leva à floresta (Mago, Macaco, Matagalé, Acerolândia...)
  if (TRILHA) E.trigger(p => Math.hypot(p.x - TRILHA.x - .8, p.z - TRILHA.z) < 1.1, () => { E.save(); E.goTo('floresta'); });
  E.osd('▶ PLAY', 'NAVIRAÍ · OUTRA LINHA DO TEMPO');
  L.clock = () => '23:59';

  /* ---------- objetivo, nome da missão e dicas (o que o jogador precisa fazer, sempre à vista) ---------- */
  L.missaoNome = () => 'DE VOLTA PRA CASA';
  L.objetivoProg = null;
  // v2.21: não é uma sequência só: dá pra explorar tudo (floresta, Mago e Macaco, Matagalé, Acerolândia) e entrar na passagem quando quiser
  L.objetivo = () => R.portal ? 'Explore a nova Naviraí à vontade. Quando quiser, entre na passagem do Clubex no centro da praça.' : 'Explore a nova Naviraí (a trilha da floresta fica no leste da praça). O centro da praça guarda uma surpresa.';
  let dicaN = 0;
  L.hint = () => {
    // alterna entre o centro da praça e a trilha da floresta (o mundo continua aberto)
    if (TRILHA && (dicaN++ % 2)) return { text: 'A trilha da floresta fica no leste da praça: o Mago e o Macaco continuam lá, e pelo corredor de mato se chega a Matagalé e Acerolândia.', target: TRILHA.clone().setY(1.2) };
    return R.portal ? { text: 'A passagem do Clubex está aberta no centro da praça. Entre quando quiser terminar a fita.', target: new THREE.Vector3(0, 1.2, 0) }
      : { text: 'O centro da praça, onde você enfrentou o Passarex, guarda uma surpresa. Ou explore: a trilha da floresta fica no leste.', target: new THREE.Vector3(0, 1.2, 0) };
  };

  /* ---------- os NPCs de sempre agem como se o Passarex nunca tivesse existido ---------- */
  const SJ = '#ffb070', P = '#e8e0c0';
  const FALAS = {
    serjao: () => [['SERJÃO', 'Boa noite! Passarex? Passarinho que assobia? Nunca ouvi falar. Aqui só tem pombo e bem-te-vi.', SJ], ['SERJÃO', 'Mas o espeto é meu. Só asso se pedirem. Regra é regra.', SJ]],
    padre: () => [['PADRE', 'Boa noite. Naviraí anda tão sossegada. Falaram de um pássaro de rosto de gente num jornal, mas devia ser alguma travessura. Ninguém nunca viu.', P], ['PADRE', 'Fique à vontade na casa de Deus.', P]],
  };
  const ajusta = () => {
    for (const o of L.interactables) {
      const it = o.userData.it; if (!it || it._alt || !FALAS[it.npc]) continue; it._alt = true;
      const id = it.npc, lab = it.label;
      it.label = () => { if (S.dlg) return ''; let t = ''; try { t = lab(); } catch (e) {} return t && t.startsWith('[E]') ? t : '[E] Conversar'; };
      it.act = async () => { if (S.dlg) return; await E.conversa(FALAS[id]()); };
    }
  };
  ajusta();

  /* ---------- quem lembra (e quem quase lembra) ---------- */
  const fig = (nome, alt, x, z, hit = [.9, 1.8, .9]) => { const g = E.add(E.club(nome, alt)); g.position.set(x, 0, z); E.circle(x, z, .34); return g; };
  const ponto = (x, z, label, act, npc) => E.interact(E.hitbox(1, 1.9, 1, x, .95, z), { npc, label: () => S.dlg || S.cine ? '' : '[E] ' + label, act: async () => { if (S.dlg || S.cine) return; await act(); } });
  const RO = '#ff8fb1', AC = '#ffd23a';
  const flash = () => { L.glitchT = .7; E.noiseHit && E.noiseHit(.25, .15, 2500, null, 'highpass'); E.tone && E.tone(220, .5, .04, 'sawtooth', null, 0, 0, 80); };

  // El Rosengo: um dos poucos que lembram do Passarex como uma criatura boa
  fig('rosengo', 1.75, -8.2, 6.4);
  const ROS = [
    [['EL ROSENGO', '¡EL ROSENGO!', RO], ['EL ROSENGO', 'Ei. Você tem cara de quem sabe de um passarinho. Assobiava, tinha cara de gente. Era tão bonzinho.', RO], ['VOCÊ', '(Ele lembra!)'], ['EL ROSENGO', 'Todo mundo diz que nunca existiu. Mas El Rosengo lembra do assobio. Fiu fiu. Parecia um oi.', RO]],
    [['EL ROSENGO', 'El Rosengo guarda um palito. Número sessenta e oito. Do Serjão que nunca foi levado por ninguém.', RO], ['EL ROSENGO', 'O palito existe. O sequestro não existe. Explica isso, forasteiro.', RO]],
    [['EL ROSENGO', 'Se você vir o passarinho, diga que El Rosengo guardou o lugar dele no coreto.', RO], ['VOCÊ', 'Digo. Prometo.'], ['EL ROSENGO', '¡EL ROSENGO!', RO]],
  ];
  ponto(-8.2, 6.4, 'El Rosengo', async () => { await E.conversa(ROS[R.rosN++ % ROS.length]); E.diario && E.diario.ver('rosengo'); }, 'rosengo_alt');

  // dois Acerolitos com lampejos: lembram um pedaço e perdem
  const a1 = fig('acerolito', 1.05, 8.6, 5.4), a2 = fig('acerolito', 1.05, -5.4, -9.2);
  ponto(8.6, 5.4, 'Acerolito', async () => {
    await E.conversa([['ACEROLITO', 'Que isso? Gente nova na praça.', AC]]); flash();
    await E.conversa([['ACEROLITO', '...espera. Eu tive uma lembrança. Uma árvore morta. Uma corrida. Alguém me carregava. Alguém que assobiava?', AC, { anim: 'treme', ico: '!' }]]);
    await E.conversa([['ACEROLITO', 'Que isso? Esqueci. Tava com fome. Era fome, né?', AC]]);
  }, 'acerolito_alt1');
  ponto(-5.4, -9.2, 'Acerolito', async () => {
    await E.conversa([['ACEROLITO', 'Oi! Você é de Matagalé? Eu sou de lá. Quer dizer... acho que eu sou. Eu acho.', AC]]); flash();
    await E.conversa([['ACEROLITO', 'Eu sonhei que a gente tinha medo de uma sombra no alto da catedral. Que bobo. Aquilo é uma estátua, né?', AC, { anim: 'susto' }], ['VOCÊ', '(Eu olho pra catedral. Só tem a cruz e o sino. Por enquanto.)']]);
  }, 'acerolito_alt2');

  /* ---------- o centro da praça: o Homem-Distinto e a passagem pro Clubex ---------- */
  const hd = fig('homemDistinto', 1.95, 2.6, -2.2); hd.visible = false;
  // a passagem: um anel dourado com um miolo brilhante (sem luz de verdade, que pesa)
  const passagem = new THREE.Group(); passagem.position.set(0, 0, 0); passagem.visible = false; E.add(passagem);
  { const ouro = new THREE.MeshBasicMaterial({ color: 0xffd23a, fog: false }), brilho = new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: .45, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, side: THREE.DoubleSide });
    const anel = new THREE.Mesh(new THREE.TorusGeometry(1.5, .12, 8, 28), ouro); anel.position.y = 1.7; passagem.add(anel);
    const miolo = new THREE.Mesh(new THREE.CircleGeometry(1.4, 24), brilho); miolo.position.y = 1.7; passagem.add(miolo);
    const chao = new THREE.Mesh(new THREE.CircleGeometry(2.2, 24), brilho.clone()); chao.rotation.x = -Math.PI / 2; chao.position.y = .04; passagem.add(chao);
    const num = E.canvasTex(32, 16, g => { g.fillStyle = '#ffd23a'; g.font = 'bold 12px monospace'; g.textAlign = 'center'; g.fillText('67', 16, 13); });
    const n67 = new THREE.Mesh(new THREE.PlaneGeometry(.7, .35), new THREE.MeshBasicMaterial({ map: num, transparent: true, fog: false })); n67.position.set(0, 3.5, 0); passagem.add(n67); L.billboards.push(n67);
    (L._anims || (L._anims = [])).push(() => { if (!passagem.visible) return; anel.rotation.z += .01; miolo.material.opacity = .4 + Math.sin(L.t * 3) * .12; chao.material.opacity = .3 + Math.sin(L.t * 2.4) * .1; }); }
  E.interact(E.hitbox(2.4, 3, 2.4, 0, 1.5, 0), { label: () => R.portal && !S.dlg && !S.cine ? '[E] Entrar na passagem do Clubex' : '', act: () => {
    if (!R.portal || S.dlg || S.cine) return; R.portal = false; E.sfx.chime(); E.glitchText && E.glitchText('CLUBEX', .7); E.save();
    E.later(.8, () => E.goTo('portoes')); } });

  const HDC = '#ffe9a8';
  async function cenaPortal() {
    R.cena = true; flags.volta_hd = 1;
    hd.visible = true; E.circle(2.6, -2.2, .4);
    await E.cena(async c => {
      c.corta({ x: 9, y: 3.4, z: 8 }, { x: 1.4, y: 1.6, z: -1 });
      await c.camera({ x: 5.6, y: 2.2, z: 4.6 }, { x: 2.6, y: 1.8, z: -2.2 }, 2.2);
      await E.conversa([['HOMEM-DISTINTO', 'Eu sei.', HDC], ['VOCÊ', 'Você... lembra de mim?', null]]);
      await E.conversa([['HOMEM-DISTINTO', 'Eu lembro de tudo. Do pássaro, da praça em chamas, do mar de 1491. Você voltou no tempo e consertou o que o Colombo estragou.', HDC],
        ['HOMEM-DISTINTO', 'Mas a realidade se reescreveu. Quase ninguém mais lembra do Passarex como ele era. O Rosengo lembra, como uma criatura boa. Uns Acerolitos têm lampejos, mas não conseguem segurar.', HDC],
        ['HOMEM-DISTINTO', 'Eu lembro de tudo. Alguém precisa lembrar.', HDC]]);
      passagem.visible = true; flash(); E.sfx.chime && E.sfx.chime();
      await c.camera({ x: 4.2, y: 3.2, z: 6.2 }, { x: 0, y: 1.8, z: 0 }, 1.6);
      await E.conversa([['HOMEM-DISTINTO', 'A fita acabou, mas você ainda não. Os Portões do Clubex abrem aqui, no centro da praça, onde tudo começou.', HDC], ['HOMEM-DISTINTO', 'Entre quando estiver pronto. Eu já sei que você vai.', HDC]]);
    });
    R.portal = true;
    E.conquista && E.conquista('outra_navirai');
    E.toast('A passagem do Clubex<small>no centro da praça · [E] pra entrar</small>');
    E.diario && E.diario.ver('outra', true);
  }
  // pisou no centro da praça: o Homem-Distinto aparece. (Quem já viu a cena e volta ao jogo encontra a passagem aberta.)
  if (flags.volta_hd) { R.cena = true; R.portal = true; passagem.visible = true; hd.visible = true; E.circle(2.6, -2.2, .4); }
  E.trigger(p => !R.cena && !S.cine && !S.dlg && Math.hypot(p.x, p.z) < 6, () => { cenaPortal(); });
  ponto(2.6, -2.2, 'Homem-Distinto', async () => { if (!hd.visible) return; await E.conversa([['HOMEM-DISTINTO', R.portal ? 'A passagem fica aberta. Eu já sei que você vai entrar.' : 'Eu sei.', HDC]]); }, 'homemDistinto');

  /* ---------- a chegada: um corte rápido, pra contar que você voltou (dá pra pular) ---------- */
  const enter0 = L.enter;
  L.enter = () => {
    if (!flags.volta) {
      flags.volta = 1;
      E.cena(async c => {
        c.titulo('NAVIRAÍ · 1997 · OUTRA LINHA DO TEMPO');
        c.corta({ x: 4, y: 38, z: 44 }, { x: 0, y: 4, z: 6 });
        await c.espera(.4);
        await c.camera({ x: 18, y: 22, z: 22 }, { x: 0, y: 3, z: 0 }, 4);
        await c.camera({ x: 0, y: 3.6, z: 24 }, { x: 0, y: 1.6, z: 10 }, 3);
      }).then(() => E.say('(Voltei. Tudo igual. Mas tem alguma coisa diferente no ar.)', 4.5));
    } else if (S.prevId !== 'floresta') E.later(1, () => E.say('(Naviraí de outra linha do tempo. Dá pra andar por tudo.)', 4));
    if (S.prevId !== 'floresta') E.later(7, () => E.toast('A outra Naviraí<small>explore à vontade · trilha da floresta no leste · [H] dica</small>'));
    E.diario && E.diario.ver('outra', true);
  };
  const upd = L.update; L.update = dt => { upd && upd(dt); if (L.interactables.some(o => o.userData.it && !o.userData.it._alt && FALAS[o.userData.it.npc])) ajusta(); };
  L.debug = Object.assign(L.debug || {}, { R, cenaPortal, passagem });
}
