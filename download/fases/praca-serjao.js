// O Serjão na praça (v2.18): assando na frente da Pobresa e, na volta da floresta com as máquinas de goiaba,
// a cutscene do Passarex descendo da catedral e levando ele. Depois do resgate ele volta pro mesmo lugar.
// Estados (em S.flags.centro = Q):
//   antes do sequestro  → Q.armas e Q.sjLevado vazios: ele assa e conversa
//   sequestro           → Q.armas e nem Q.sjLevado nem Q.mata: a cena toca uma vez e marca Q.sjLevado = 1
//   levado              → Q.sjLevado ou 1 ≤ Q.mata < 5: a churrasqueira abandonada, ainda acesa
//   de volta            → Q.mata ≥ 5 (e depois da luta): ele assa de novo, com falas novas
import { montaChurrasqueira, pedido, SJ } from './serjao.js';

export function montaSerjaoPraca(E, L, ctx) {
  const { THREE } = E, S = E.state, { Q, C } = ctx;
  const APOC = Q.st === 3 && !Q.alt && !Q.fim;
  const levado = () => (Q.sjLevado || Q.mata >= 1) && !(Q.mata >= 5);
  // na frente da Pobresa, do lado da porta (a porta fica livre: z entre -1,1 e 1,1)
  const G = montaChurrasqueira(E, L, { x: -16.7, z: 3.1 });
  if (levado() || ctx.semSerjao) G.some();
  // placa da barraca
  { const t = E.canvasTex(64, 20, g => { g.fillStyle = '#5a2a14'; g.fillRect(0, 0, 64, 20); g.fillStyle = '#ffd23a'; g.font = 'bold 7px monospace'; g.textAlign = 'center'; g.fillText('ESPETINHO', 32, 8); g.fillStyle = '#ffe9a8'; g.font = '5px monospace'; g.fillText('DO SERJÃO · SÓ SE PEDIR', 32, 16); });
    const pl = E.add(new THREE.Mesh(new THREE.PlaneGeometry(1.25, .4), E.basic({ map: t, side: THREE.DoubleSide }))); pl.position.set(G.SX - .5, 1.45, G.SZ - .38); pl.rotation.y = .5;
    E.box(.04, .7, .04, E.lam({ color: 0x3a2616 }), G.SX - .5, 1.05, G.SZ - .36, { occ: false }); }
  // espetos caídos (aparecem quando ele é levado)
  const caidos = [];
  for (let k = 0; k < 3; k++) { const e = E.box(.05, .05, .5, E.lam({ color: 0x8a4a22 }), G.SX - .2 + k * .45, .03, G.SZ + .6 + k * .2, { occ: false }); e.rotation.y = k * 1.3 + .4; e.visible = levado(); caidos.push(e); }

  let ocupado = false;
  const fala = async fn => { if (ocupado || S.dlg || S.cine) return; ocupado = true; try { await fn(); } finally { ocupado = false; } };
  E.interact(G.hitbox(1.6, 1.9, 1.4), {
    npc: 'serjao',
    label: () => S.dlg || S.cine ? '' : G.serj.visible ? '[E] Falar com o Serjão' : '[E] A churrasqueira do Serjão',
    act: () => fala(async () => {
      if (!G.serj.visible) {   // levado: só a churrasqueira, ainda acesa
        return E.conversa([['VOCÊ', '(A brasa ainda está acesa. Um espeto ficou pela metade e o avental dele ficou pendurado na grelha.)'], ['VOCÊ', Q.mata >= 1 ? '(Ele está em algum lugar depois de Matagalé. Eu vou trazer ele de volta.)' : '(O Mago precisa saber disso. A trilha da floresta fica no leste da praça.)']]);
      }
      if (APOC) return E.conversa([['SERJÃO', 'Nem o fim do mundo apaga essa brasa. Mas olha: o café tá na Pobresa. Corre que ele acorda!', SJ],
        ...(!Q.tempo && E.podeVoltarNoTempo && E.podeVoltarNoTempo() ? [['SERJÃO', 'Se desse pra voltar no tempo, eu guardava um espeto pra esse pássaro. Ninguém nunca ofereceu nada pra ele.', SJ], ['SERJÃO', 'O Macaco jura que o Pássaro das Esferas faz dessas coisas. É só ir lá na floresta e pedir.', SJ]] : [])]);
      if (Q.mata >= 5) {   // de volta depois do resgate
        if (!Q.sjVoltaPraca) {
          Q.sjVoltaPraca = 1; E.save();
          await E.conversa([
            ['SERJÃO', 'Olha quem chegou! O herói da árvore!', SJ, { anim: 'pulo' }],
            ['SERJÃO', 'Voltei pro meu ponto. Quem é de espeto não abandona a calçada.', SJ],
            ...(E.bonePendente() ? [['SERJÃO', 'O rosado perguntou do boné. Não brigou, não. Só perguntou. Ele tá lá em Acerolândia, se você quiser voltar.', SJ]] : []),
            ['SERJÃO', 'E aquele pássaro tá ali, no meio da praça, esperando. Eu fico daqui torcendo. E assando.', SJ],
            ['VOCÊ', 'Tem espeto da vitória?'],
            ['SERJÃO', 'Se pedir, tem. É a regra.', SJ],
          ]);
          return;
        }
        return pedido(E, { espetos: G.espetos, volta: Q.st >= 2 ? ['Vai lá, acaba com ele. O espeto da vitória já tá na brasa.', 'Pediu? Não pediu. Então não asso. Mas torço.', 'O Rosengo mandou um abraço. E pediu dois espetos. Pra viagem.'][(Q.sjN = (Q.sjN || 0) + 1) % 3] : 'Voltou! Vai querer o quê? É só pedir.' });
      }
      // antes do sequestro: a primeira conversa tem personalidade; depois, o menu de sempre
      if (!Q.sjPraca) {
        Q.sjPraca = 1;
        await E.conversa([
          ['SERJÃO', 'Boa noite, boa noite! Chegou na hora certa: a brasa tá no ponto.', SJ],
          ['SERJÃO', 'Serjão dos Espetos. Hoje eu montei aqui na frente da Pobresa, que o povo sai com sede e entra com fome.', SJ],
          ['SERJÃO', 'Mas já sabe, né? Eu só asso se pedirem.', SJ],
          ['VOCÊ', 'E se ninguém pedir?'],
          ['SERJÃO', 'Aí eu fico aqui olhando a brasa. Ela me entende.', SJ],
          ['SERJÃO', 'Tem gente que diz que viu um pássaro enorme lá na torre da catedral. Eu não olho pra cima, não. Olho pro espeto.', SJ],
        ]);
      }
      return pedido(E, { espetos: G.espetos, volta: ['Voltou! Vai querer o quê? É só pedir.', 'Fala, freguês! Hoje tem de frango, de carne e de queijo. E tem o ESPETÃO.', 'A Pobresa vende refri, eu vendo felicidade no palito.'][(Q.sjN = (Q.sjN || 0) + 1) % 3] });
    }),
  });

  /* ---------------- a cutscene: o Passarex desce da catedral e leva o Serjão ---------------- */
  const precisaCena = () => !APOC && Q.st === 1 && Q.armas && !Q.sjLevado && !Q.mata && !ctx.semSerjao;
  async function sequestro() {
    if (!precisaCena() || S.cine) return;
    const topo = ctx.catedralTopo(), sp = new THREE.Vector3(G.SX + .4, 0, G.SZ);
    await E.cena(async c => {
      c.titulo('PRAÇA DE NAVIRAÍ · 23:59');
      c.corta({ x: sp.x + 6.5, y: 2.6, z: sp.z + 6 }, { x: sp.x - .5, y: 1.1, z: sp.z });
      G.fumacaForte();
      await c.camera({ x: sp.x + 4.2, y: 1.9, z: sp.z + 3.6 }, { x: sp.x - .3, y: 1.2, z: sp.z }, 2.2);
      await E.conversa([['SERJÃO', 'Espetinho saindo! Ó o barulhinho...', SJ], ['SERJÃO', 'Ninguém pediu ainda. Mas a brasa tá esperta.', SJ]]);
      E.whistle(.12, { pan: -.4 });
      await c.espera(.6);
      await E.conversa([['SERJÃO', '...Ouviu isso? Um fiu fiu.', SJ, { anim: 'treme', ico: '?' }]]);
      // a torre da catedral: ele está lá em cima, olhando
      c.titulo('');
      await c.camera({ x: topo.x + 7, y: topo.y - 6, z: topo.z + 14 }, { x: topo.x, y: topo.y + 1.5, z: topo.z }, 1.6);
      E.noiseHit(.6, .2, 2500, null, 'highpass'); L.glitchT = .5;
      await c.espera(.7);
      // ele salta: a figurinha gigante da torre vira uma que voa até a churrasqueira
      if (C.pxBig) C.pxBig.visible = false; if (C.pxLuz) C.pxLuz.intensity = 0;
      const voa = E.add(E.sticker(5.2, { eyes: true, s: .16, fog: false }));
      voa.position.copy(topo).setY(topo.y - 3);
      const sombra = E.add(new THREE.Mesh(new THREE.CircleGeometry(1.4, 16), E.basic({ color: 0x000000, transparent: true, opacity: .35, depthWrite: false }))); sombra.rotation.x = -Math.PI / 2; sombra.position.y = .06;
      const de = voa.position.clone(), meio = new THREE.Vector3((de.x + sp.x) / 2 + 4, de.y + 4, (de.z + sp.z) / 2), ate = new THREE.Vector3(sp.x + 1.6, 0, sp.z - 1.2);
      const bez = (k, out) => out.set(0, 0, 0).addScaledVector(de, (1 - k) * (1 - k)).addScaledVector(meio, 2 * k * (1 - k)).addScaledVector(ate, k * k);
      E.somGravado && E.somGravado('dragao_asas', .7);
      E.whistle(.16);
      let t = 0, fim = false;
      c.segue(() => voa.position, { dist: 9, alt: 2.5, olhaY: 2.4, suave: 2.2 });
      await new Promise(res => {
        (L._anims || (L._anims = [])).push(dt => {
          t += dt; const k = Math.min(1, t / 2.4);
          bez(k * k * (3 - 2 * k), voa.position); voa.children[0].rotation.z = Math.sin(t * 9) * .12 * (1 - k);
          sombra.position.x = voa.position.x; sombra.position.z = voa.position.z; sombra.material.opacity = .15 + .3 * k; sombra.scale.setScalar(.6 + k);
          if (k >= 1 && !fim) { fim = true; res(); return false; }
        });
      });
      // pousou: chão treme, a brasa espalha
      c.treme(.9); E.noiseHit(.6, .5, 160); E.tone(55, .6, .12, 'sawtooth', null, 0, 0, 30); G.fumacaForte();
      await c.camera({ x: sp.x + 3.6, y: 1.7, z: sp.z + 3.4 }, { x: sp.x + .6, y: 1.6, z: sp.z - .4 }, .5);
      await E.conversa([['SERJÃO', 'Ô, ô, ô! Só asso se PEDIREM! NINGUÉM PEDIU!', SJ, { anim: 'susto', ico: '!' }]]);
      // ele pega o Serjão: os espetos caem, o Serjão vai junto, os dois sobem e somem pro norte
      E.gritoOutro && E.gritoOutro(.35); L.glitchT = .6;
      for (const e of caidos) e.visible = true;
      for (const e of G.espetos) e.visible = false;
      const serj = G.serj, base = serj.position.clone();
      t = 0; fim = false;
      const longe = new THREE.Vector3(30, 34, -46);
      c.segue(() => voa.position, { dist: 7, alt: -.5, olhaY: .5, suave: 1.6 });
      E.somGravado && E.somGravado('dragao_asas', .6);
      await new Promise(res => {
        L._anims.push(dt => {
          t += dt;
          if (t < .5) { voa.position.lerp(new THREE.Vector3(sp.x + .5, .2, sp.z - .2), Math.min(1, dt * 6)); }
          else { const k = Math.min(1, (t - .5) / 3.4), kk = k * k; voa.position.set(sp.x + .5 + (longe.x - sp.x) * kk, .2 + longe.y * (k * .7 + kk * .3), sp.z - .2 + (longe.z - sp.z) * kk); }
          // o Serjão pendurado, esperneando
          serj.position.set(voa.position.x - .1, Math.max(0, voa.position.y - 1.1), voa.position.z + .35); serj.children[0].rotation.z = Math.sin(t * 16) * .3;
          voa.children[0].rotation.z = Math.sin(t * 7) * .1;
          sombra.position.set(voa.position.x, .06, voa.position.z); sombra.material.opacity = Math.max(0, .45 - voa.position.y * .03);
          if (t > 1.2 && t < 1.3) E.whistle(.1);
          if (t > 3.9 && !fim) { fim = true; res(); return false; }
        });
      });
      voa.removeFromParent(); sombra.removeFromParent(); G.some(); serj.position.copy(base); serj.children[0].rotation.z = 0;
      // a churrasqueira vazia
      c.titulo('O PASSAREX LEVOU O SERJÃO');
      await c.camera({ x: sp.x + 2.2, y: 1.3, z: sp.z + 2 }, { x: G.SX - .4, y: .6, z: G.SZ + .2 }, 1.4);
      await c.espera(1.6);
    }, { titulo: '' });
    Q.sjLevado = 1; E.save();
    await E.conversa([['VOCÊ', '(Ele levou o Serjão. Na frente de todo mundo. E foi pro norte, pro lado da floresta.)'], ['VOCÊ', '(O Mago precisa saber disso. Agora.)']]);
    E.objetivoFeito && E.objetivoFeito('Vá até a praça com as máquinas de goiaba.');
    E.novoObjetivo && E.novoObjetivo('Volte à floresta e conte ao Mago que o Passarex levou o Serjão.');
  }
  return {
    G, levado, sequestro, precisaCena,
    tick: t => { G.tick(t); },
    // o objetivo da missão do resgate (centro.js usa no L.objetivo)
    objetivo: () => {
      if (APOC || Q.st !== 1 || !Q.armas) return null;
      if (!Q.sjLevado && !Q.mata) return 'Vá até a praça com as máquinas de goiaba.';
      if (!Q.mata) return 'Volte à floresta e conte ao Mago que o Passarex levou o Serjão.';
      return 'Siga até Matagalé pela floresta e descubra pra onde ele levou o Serjão.';
    },
  };
}
