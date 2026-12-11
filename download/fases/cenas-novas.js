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

/* ---------- Ilha dos Passarex: a chegada do navio de 1491, com o bando pulando e o Douradex (v2.21) ---------- */
// Toca SÓ na fase do navio (navio.js), quando você leva o navio até a terra na missão do Colombo.
// Não toca na ilha da viagem no tempo (ilha.js), onde o Douradex nem aparece.
// ctx: { land (Group da terra), bando (Passarex da praia), festa ({ on }), douradex (figura no convés), voz(id, texto) }
export function cenaNavio(E, L, ctx) {
  const S = E.state, THREE = E.THREE;
  if (S.clubex || vista(S, 'navioIlha')) return Promise.resolve();
  const { land, bando, festa, douradex } = ctx;
  const meio = new THREE.Vector3(), tmp = new THREE.Vector3();
  const centroBando = () => { meio.set(0, 0, 0); for (const b of bando) meio.add(b.getWorldPosition(tmp)); return meio.multiplyScalar(1 / Math.max(1, bando.length)); };
  return E.cena(async c => {
    c.titulo('12 OUT 1491 · ILHA DOS PASSAREX');
    land.updateMatrixWorld(true);
    const praia = centroBando().clone(), dx = -praia.x, dz = -praia.z, l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l;
    // da proa: a terra lá na frente
    c.corta({ x: douradex.position.x - .6, y: 2.4, z: douradex.position.z + 3.2 }, { x: praia.x, y: 2, z: praia.z });
    await c.espera(1.2);
    festa.on = true;   // o bando começa a pular alto quando vê o navio
    E.whistle && [0, 1, 2, 3].forEach(i => E.later(i * .28, () => E.whistle(.05, { pitch: 1 + i * .08 })));
    // voa por cima do mar até a praia
    await c.camera({ x: praia.x + ux * 22 + uz * 6, y: 6, z: praia.z + uz * 22 - ux * 6 }, { x: praia.x, y: 1.5, z: praia.z }, 3.2);
    c.titulo('O BANDO ESPERAVA NA AREIA');
    await c.camera({ x: praia.x + ux * 10 - uz * 5, y: 2.4, z: praia.z + uz * 10 + ux * 5 }, { x: praia.x, y: 2.2, z: praia.z }, 2.6);
    await c.espera(1.6);
    // de volta ao convés: o Douradex fala
    c.titulo('');
    c.corta({ x: douradex.position.x + 1.6, y: 2.1, z: douradex.position.z - 2.4 }, { x: douradex.position.x, y: 1.5, z: douradex.position.z });
    await c.camera({ x: douradex.position.x + 1.2, y: 1.9, z: douradex.position.z - 1.8 }, { x: douradex.position.x, y: 1.6, z: douradex.position.z }, 1.2);
    ctx.voz && ctx.voz('d_eu_falei', 'DOURADEX: Eu falei. Era por ali.');
    await E.conversa([['DOURADEX', 'Eu falei. Era por ali!', '#ffd23a', { anim: 'pulo', ico: '!' }]]);
    await c.espera(.3);
  }).then(() => { festa.on = false; });
}
