// SONHO · Os lugares que a fita sonha (v2.15). Antes eram 3 fases com 11 trechos de caminhada (vila do sol, estrada das estrelas, reino adormecido).
// Agora é uma fase só, curta, que mistura as estéticas: a vila do sol, a cidade do gigante, a praia da lua e o vale da lua vermelha.
import { kit, trilho } from './mundo.js';
import { trechosDe as vila } from './vilasol.js';
import { trechosDe as estrada } from './estrelas.js';
import { trechosDe as reino } from './reino.js';

export function build(E, L) {
  E.seed(2101);
  E.camera.far = 90;
  L.speed = 2.6; L.eye = 1.6; L.reach = 2.4;
  L.clock = t => Math.floor(t * 1.1) % 7 === 0 ? '--:--' : '06:67';
  const Z = kit(E, L);
  const a = vila(E, L, Z), b = estrada(E, L, Z), c = reino(E, L, Z);
  const trechos = [a[0], b[0], c[1], c[3]];     // vila do sol → cidade do gigante → praia da lua → vale da lua vermelha
  trechos[0].placa = 'CONTINUAR →';
  const tr = trilho(E, L, Z, trechos, 'brinquedo');
  L.ambience = bus => { E.loopNoise('bandpass', 4600, 8, .01, bus); E.loopNoise('lowpass', 260, 0, .04, bus); };
  L.enter = () => {
    L.anuncia();
    E.tutorial('sonho', 'Os lugares que a fita sonha', [['W A S D', 'joystick (esquerda)', 'andar pelo caminho'], ['Shift', 'botão correr', 'correr'], ['H', 'botão dica', 'o passarinho guia mostra o caminho'], ['E', 'botão da mão', 'olhar de perto o que brilha']]);
  };
  L.update = dt => tr.passo(dt);
  L.idle = () => tr.idle();
  L.exit = () => Z.soltar();
  L.hint = tr.dica;
  L.debug = { tr };
}
