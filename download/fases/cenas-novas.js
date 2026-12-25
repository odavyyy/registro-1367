// Cutscenes de chegada (v2.19): o centro de Naviraí, Matagalé e a Ilha dos Passarex.
// Todas tocam uma vez por jogo salvo (S.flags.cenas), nunca no passeio com amigos, e todas podem ser puladas (botão PULAR ▶ ou tecla X).
// Usam o mesmo E.cena do cena.js (a câmera sai do jogador e volta sozinha no fim).

const vista = (S, id) => { const c = S.flags.cenas = S.flags.cenas || {}; if (c[id]) return true; c[id] = 1; return false; };

/* ---------- Centro de Naviraí: apresentação aérea da cidade ---------- */
export function cenaCentro(E) {
  const S = E.state;
  if (S.clubex || vista(S, 'centro')) return Promise.resolve();
  return E.cena(async c => {
    c.corta({ x: 4, y: 52, z: 78 }, { x: 0, y: 6, z: 14 });
    c.titulo('NAVIRAÍ · MATO GROSSO DO SUL');
    await c.espera(.5);
    await c.camera({ x: 22, y: 36, z: 38 }, { x: 0, y: 3, z: 0 }, 4.5);          // a avenida e a rótula vistas de cima
    c.titulo('O CENTRO · A PRAÇA REDONDA');
    await c.camera({ x: 0, y: 30, z: 18 }, { x: 0, y: 6, z: -24 }, 4);            // sobe a praça até a catedral
    await c.camera({ x: -22, y: 16, z: -6 }, { x: 0, y: 8, z: -27 }, 3.6);        // a catedral, pelo oeste
    c.titulo('A CATEDRAL DE NAVIRAÍ');
    await c.espera(1.2);
    { const p = E.player.pos, s = Math.sin(E.player.yaw), k = Math.cos(E.player.yaw); await c.camera({ x: p.x + s * 10 + k * 3, y: 6, z: p.z + k * 10 - s * 3 }, { x: p.x - s * 4, y: 1.6, z: p.z - k * 4 }, 3); }   // desce até onde você está
  });
}

/* ---------- Matagalé: o céu e a paisagem ---------- */
export function cenaMatagale(E, M) {
  const S = E.state;
  if (S.clubex || vista(S, 'matagale')) return Promise.resolve();
  const s = M.marca('S'), vila = M.marca('L'), meio = M.pos(6, 9);
  return E.cena(async c => {
    c.corta({ x: s.x, y: 1.2, z: s.z + 1 }, { x: s.x, y: 6, z: s.z - 26 });      // começa na altura dos olhos, diante das copas
    c.titulo('MATAGALÉ · ACEROLÂNDIA');
    await c.espera(1.4);
    await c.camera({ x: s.x - 5, y: 8, z: s.z + 2 }, { x: s.x + 1, y: 3, z: s.z - 22 }, 3.2);    // sobe até a linha das copas
    await c.camera({ x: s.x - 9, y: 20, z: s.z + 4 }, { x: meio.x, y: 1, z: meio.z }, 4.2);   // sobe e mostra o labirinto de mato
    c.titulo('O LABIRINTO DE MATO');
    await c.camera({ x: vila.x - 6, y: 15, z: vila.z + 8 }, { x: vila.x + 12, y: 1, z: vila.z - 4 }, 4);   // rumo ao leste, onde fica a vila
    c.titulo('ACEROLÂNDIA FICA POR LÁ');
    await c.espera(1);
    await c.camera({ x: s.x + 1, y: 3, z: s.z + 3.2 }, { x: s.x, y: 1.6, z: s.z - 4 }, 3);
  });
}

/* ---------- Floresta de cogumelos (v1.11.0): a clareira, o Mago e o Macaco, o castelo e, no fim, as luzes de um lugar que ninguém explicou ---------- */
export function cenaFloresta(E, R) {
  const S = E.state;
  if (S.clubex || vista(S, 'floresta')) return Promise.resolve();
  return E.cena(async c => {
    c.corta({ x: .3, y: 1.1, z: R + 2.4 }, { x: -.4, y: 3.6, z: 0 });             // rente à trilha, olhando para dentro
    c.titulo('FLORESTA DE COGUMELOS');
    await c.espera(1);
    await c.camera({ x: -3.4, y: 8.6, z: R + 1 }, { x: -3, y: 2.6, z: -14 }, 4);       // sobe por cima dos chapéus
    await c.camera({ x: 1.6, y: 2.3, z: .6 }, { x: -1.7, y: 1.2, z: -5 }, 3.6);        // desce até o caldeirão
    c.titulo('O MAGO E O MACACO');
    await c.espera(1.5);
    await c.camera({ x: 5, y: 7.4, z: 5 }, { x: -18, y: 9, z: -45 }, 3.4);            // o castelo, longe
    c.titulo('');
    await c.camera({ x: 11.4, y: 5.2, z: 3.4 }, { x: 37, y: -1.4, z: -5 }, 4.4);       // vira para o penhasco: fumaça, um moinho e janelas acesas depois da beirada
    c.titulo('TEM ALGUÉM MORANDO LÁ EMBAIXO');
    await c.camera({ x: 13.6, y: 4.3, z: 2 }, { x: 37, y: -2.6, z: -4 }, 2.8);
    await c.camera({ x: .2, y: 2.3, z: R + 5.4 }, { x: -.2, y: 1.6, z: 8 }, 3);
  });
}

/* ---------- A chegada do navio à Ilha dos Passarex (só na fase do navio, 1491): o bando pulando e o Douradex falando ---------- */
// ctx: { land (Group da terra), bando (Passarex pulando), douradex (figura no convés), fala (() => duração da fala do Douradex), ponto (posição do Douradex no convés) }
export function cenaChegada(E, L, ctx) {
  const S = E.state, THREE = E.THREE;
  if (S.clubex) return Promise.resolve();
  const { land, bando, douradex } = ctx;
  const mira = (x, y, z) => land.localToWorld(new THREE.Vector3(x, y, z));
  return E.cena(async c => {
    c.titulo('1491 · UMA ILHA FORA DO MAPA');
    c.corta({ x: 2.2, y: 3.6, z: 9 }, mira(0, 1.6, 58));                                   // da proa do navio: a praia chegando
    await c.espera(1.2);
    E.whistle && [0, 1, 2].forEach(i => E.later(i * .3, () => E.whistle(.04, { pitch: 1.05 + i * .1 })));
    await c.camera(mira(-5, 3.4, 37), mira(0, 1.8, 58), 3.6);                              // voa até a praia: os Passarex pulando, bem de perto
    await c.espera(1.8);
    await c.camera({ x: 2.4, y: 2.2, z: -4.4 }, { x: douradex.position.x, y: 1.5, z: douradex.position.z }, 3);   // o Douradex, no convés
    const d = ctx.fala(); await c.espera(Math.max(1.6, d || 0));
    if (ctx.ignorou) { E.say('(Ele não sorri. Você demorou a confiar, e o mar cobrou caro.)', 4); await c.espera(2.8); }   // v2.26: ignorou o Douradex (sem voz nova)
    else if (ctx.fiel) { E.say('(O Douradex ergue o queixo. Nunca duvidou do pássaro.)', 3.4); await c.espera(2.2); }
    await c.camera({ x: 0, y: 3.4, z: 7 }, mira(0, 1.4, 58), 2.4);
    await c.espera(.6);
  });
}

/* ---------- Vila do Precipício (v1.8.0): desce o paredão e passa pela praça, pela casa do Mago e pela prisão ---------- */
export function cenaVilarejo(E, { SIG, CADEIA, CASA }) {
  const S = E.state;
  if (S.clubex || vista(S, 'vilarejo')) return Promise.resolve();
  return E.cena(async c => {
    c.corta({ x: -19, y: 14.5, z: -1 }, { x: 0, y: 2, z: 0 });
    c.titulo('VILA DO PRECIPÍCIO');
    await c.espera(.8);
    await c.camera({ x: -12, y: 9, z: -5 }, { x: 2, y: 1, z: 1 }, 3.4);                                        // a vila vista de cima
    await c.camera({ x: SIG.x + 1.4, y: 2.2, z: SIG.z - 8 }, { x: (SIG.x + CASA.x) / 2, y: 1.9, z: SIG.z }, 3);     // a casa e o moai
    c.titulo('A CASA DO MAGO E DO MACACO');
    await c.espera(1.4);
    await c.camera({ x: CADEIA.x - 4.4, y: 1.9, z: CADEIA.z - 6.6 }, { x: CADEIA.x - 1.2, y: 1.1, z: CADEIA.z - 1.5 }, 3);
    c.titulo('A PRISÃO · UM DETENTO');
    await c.espera(1.4);
    await c.camera({ x: -19, y: 2.2, z: .2 }, { x: -8, y: 1.6, z: 0 }, 2.6);
  });
}
