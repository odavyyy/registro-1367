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
    await c.camera({ x: 3, y: 6, z: 44 }, { x: 0, y: 1.6, z: 30 }, 3);            // desce até onde você está
  });
}

/* ---------- Matagalé: o céu e a paisagem ---------- */
export function cenaMatagale(E, M) {
  const S = E.state;
  if (S.clubex || vista(S, 'matagale')) return Promise.resolve();
  const s = M.marca('S'), vila = M.pos(18, 9);
  return E.cena(async c => {
    c.corta({ x: s.x, y: 1.2, z: s.z + 1 }, { x: s.x, y: 30, z: s.z - 26 });      // começa olhando o céu
    c.titulo('MATAGALÉ · ACEROLÂNDIA');
    await c.espera(1.4);
    await c.camera({ x: s.x, y: 7, z: s.z + 4 }, { x: s.x + 3, y: 22, z: s.z - 22 }, 3.6);    // o céu e as copas
    await c.camera({ x: s.x - 6, y: 20, z: s.z + 8 }, { x: 0, y: 1, z: 0 }, 4.2);   // sobe e mostra o labirinto de mato
    c.titulo('O LABIRINTO DE MATO');
    await c.camera({ x: vila.x - 6, y: 15, z: vila.z + 8 }, { x: vila.x + 12, y: 1, z: vila.z - 4 }, 4);   // rumo ao leste, onde fica a vila
    c.titulo('ACEROLÂNDIA FICA POR LÁ');
    await c.espera(1);
    await c.camera({ x: s.x + 1, y: 3, z: s.z + 3.2 }, { x: s.x, y: 1.6, z: s.z - 4 }, 3);
  });
}

/* ---------- Ilha dos Passarex: chegada de barco, o bando pulando e o Douradex ---------- */
// ctx: { barco (Group do bote que chega), douradex (figura), bando (Passarex), pula(bool), anims: L._anims }
export function cenaIlha(E, L, ctx) {
  const S = E.state, THREE = E.THREE;
  if (S.clubex || vista(S, 'ilha')) return Promise.resolve();
  const { barco, douradex, bando } = ctx;
  barco.visible = true; barco.position.set(-2, 0, 50);
  return E.cena(async c => {
    c.titulo('1491 · UMA ILHA FORA DO MAPA');
    c.corta({ x: 9, y: 3.2, z: 56 }, { x: 0, y: .8, z: 36 });
    let t0 = 0;
    const anim = dt => { t0 += dt; if (!barco.visible) return false; const k = Math.min(1, t0 / 8.5); barco.position.z = 50 - 34 * (k * (2 - k)); barco.position.y = Math.sin(L.t * 2.2) * .08; barco.rotation.z = Math.sin(L.t * 1.6) * .05; return k < 1 || undefined; };
    (L._anims || (L._anims = [])).push(anim);
    c.segue(() => barco.position, { dist: 7.5, alt: 2.6, olhaY: 1.2, suave: 2 });
    await c.espera(4.2);
    ctx.festa.on = true;                                                           // o bando começa a pular
    E.whistle && [0, 1, 2].forEach(i => E.later(i * .3, () => E.whistle(.04, { pitch: 1.05 + i * .1 })));
    await c.camera({ x: -7, y: 2.2, z: 18 }, { x: 0, y: 1.3, z: 4 }, 2.6);        // a praia, com todo mundo pulando
    await c.espera(1.3);
    c.segue(() => barco.position, { dist: 5.5, alt: 1.8, olhaY: 1.3, suave: 3 });
    await c.espera(1.6);
    await E.conversa([['DOURADEX', 'É por ali, eu falei!', '#ffd23a', { anim: 'pulo' }]]);
    await c.espera(.4);
  }).then(() => { ctx.festa.on = false; barco.visible = false; if (douradex) douradex.visible = false; });
}
