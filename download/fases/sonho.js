// SONHO · Os lugares que a fita sonha (v2.15). Antes eram 3 fases com 11 trechos de caminhada (vila do sol, estrada das estrelas, reino adormecido).
// Agora é uma fase só, curta, que mistura as estéticas: a vila do sol, a cidade do gigante, a praia da lua e o vale da lua vermelha.
// v1.5.0: moradores de roupa medieval, casas que abrem e coisas que mudam (sonho-vila.js) e o caminho opcional dos barris (sonho-barris.js).
import { kit, trilho } from './mundo.js';
import { trechosDe as vila } from './vilasol.js';
import { trechosDe as estrada } from './estrelas.js';
import { trechosDe as reino } from './reino.js';
import { criaVila } from './sonho-vila.js';
import { criaBarris, ROTAS } from './sonho-barris.js';

export function build(E, L) {
  E.seed(2101);
  E.camera.far = 90;
  L.speed = 2.6; L.eye = 1.6; L.reach = 2.4;
  L.clock = t => Math.floor(t * 1.1) % 7 === 0 ? '--:--' : '06:67';
  const Z = kit(E, L);
  const a = vila(E, L, Z), b = estrada(E, L, Z), c = reino(E, L, Z);
  const trechos = [a[0], b[0], c[1], c[3]];     // vila do sol → cidade do gigante → praia da lua → vale da lua vermelha
  trechos[0].placa = 'CONTINUAR →';
  // o trilho só existe depois de montar os trechos: os barris recebem um atalho pra ele
  let tr = null; const elo = { get T() { return tr.T; }, get atual() { return tr.atual; } };
  const barris = criaBarris(E, L, elo), gente = criaVila(E, L, Z);
  trechos.forEach((t, i) => { const antes = t.monta; t.monta = function (A) { antes.call(this, A); gente.enche(i, A); barris.monta(A, ROTAS[i]); }; t.entrou = () => barris.aoEntrar(i); });
  tr = trilho(E, L, Z, trechos, 'brinquedo');
  const andaTrilho = L.walkable, chaoTrilho = L.ground; L.walkable = (x, z) => gente.I.dentro() ? gente.anda(x, z) : andaTrilho(x, z); L.ground = (x, z) => z > 200 ? 0 : chaoTrilho(x, z);
  // sem árvore de Natal em cima de morador, porta ou barril
  const calmo = []; tr.T.forEach((t, i) => calmo.push([ROTAS[i][0].x + t.ox, ROTAS[i][0].z, 3])); for (const n of gente.npcs) calmo.push([n.x + n.A.ox, n.z, 1.5]); for (const [x, z, r] of gente.calmo) calmo.push([x, z, r]);
  L.zonaCalma = (x, z) => z > 200 || calmo.some(([a, b, r]) => Math.hypot(x - a, z - b) < r);
  L.ambience = bus => { E.loopNoise('bandpass', 4600, 8, .01, bus); E.loopNoise('lowpass', 260, 0, .04, bus); };
  L.objetivo = () => barris.on ? 'Vá de barril em barril até o portal.' : 'Atravesse o sonho até o último portal. Sem pressa.';
  L.enter = () => {
    L.anuncia();
    E.tutorial('sonho', 'Os lugares que a fita sonha', [['W A S D', 'joystick (esquerda)', 'andar pelo caminho'], ['Shift', 'botão correr', 'correr'], ['H', 'botão dica', 'o passarinho guia mostra o caminho'], ['E', 'botão da mão', 'conversar, abrir portas e entrar nos barris']]);
  };
  L.update = dt => { tr.passo(dt); gente.tick(dt); barris.tick(dt); };
  L.idle = () => tr.idle();
  L.exit = () => { barris.sai(); Z.soltar(); };
  L.hint = () => gente.dica() || tr.dica();
  L.debug = { tr, gente, barris };
}
