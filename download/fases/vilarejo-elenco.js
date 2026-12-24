// Os moradores da VILA DO PRECIPÍCIO (v1.8.0): os desenhos (canvas, no traço grosso do elenco) e as conversas soltas de cada um.
// Quem monta a vila e as missões é o vilarejo.js. Fala nova ou mudada precisa de voz: node testes/auditoria-audio.mjs mostra o que falta.
import { chapeuMago } from './outro-lado.js';
const O = '#241726';
const el = (g, x, y, a, b, cor, w = 5, rot = 0) => { g.beginPath(); g.ellipse(x, y, a, b, rot, 0, 7); g.fillStyle = cor; g.fill(); if (w) { g.strokeStyle = O; g.lineWidth = w; g.stroke(); } };
const po = (g, pts, cor, w = 5) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = cor; g.fill(); if (w) { g.strokeStyle = O; g.lineWidth = w; g.lineJoin = 'round'; g.stroke(); } };
const li = (g, pts, w = 4, cor = O) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = cor; g.lineWidth = w; g.lineCap = 'round'; g.lineJoin = 'round'; g.stroke(); };
const boca = (g, x, y, r, a = .15, b = Math.PI - .15) => { g.beginPath(); g.arc(x, y, r, a, b); g.strokeStyle = O; g.lineWidth = 4; g.lineCap = 'round'; g.stroke(); };
// um goblin: orelhas compridas, nariz grande, careca lustrosa com três fios. pele, roupa e o que mais ele tiver
function goblin(g, { pele = '#7ab84a', roupa = '#8a5a3a', cinto = '#3a2418', antes, extra }) {
  for (const s of [-1, 1]) { li(g, [[80 + s * 14, 176], [80 + s * 16, 210]], 13); li(g, [[80 + s * 14, 176], [80 + s * 16, 208]], 6, pele); el(g, 80 + s * 20, 214, 14, 7, cinto, 4); }
  antes && antes(g);
  po(g, [[52, 118], [108, 118], [120, 186], [40, 186]], roupa); g.fillStyle = cinto; g.fillRect(44, 158, 72, 9);
  for (const s of [-1, 1]) { li(g, [[80 + s * 30, 128], [80 + s * 46, 164]], 15); li(g, [[80 + s * 30, 128], [80 + s * 46, 164]], 7, pele); }
  for (const s of [-1, 1]) po(g, [[80 + s * 34, 72], [80 + s * 78, 50], [80 + s * 38, 96]], pele);
  el(g, 80, 80, 42, 44, pele); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(64, 50, 12, 6, -.5, 0, 7); g.fill();
  li(g, [[78, 37], [74, 24]], 3); li(g, [[82, 36], [84, 20]], 3); li(g, [[86, 38], [94, 27]], 3);
  for (const s of [-1, 1]) { el(g, 80 + s * 17, 74, 10, 11, '#ffe9a0', 4); el(g, 80 + s * 15, 76, 4, 5, O, 0); }
  el(g, 80, 92, 10, 13, pele, 4); boca(g, 80, 100, 18); po(g, [[70, 116], [75, 116], [73, 108]], '#fff8e0', 2); extra && extra(g);
}
const peruca = (g, x, y, r, cor) => { for (let i = 0; i < 9; i++) { const a = Math.PI + i / 8 * Math.PI; el(g, x + Math.cos(a) * r, y + Math.sin(a) * r * .8, r * .36, r * .36, cor, 4); } el(g, x, y - r * .5, r * .8, r * .5, cor, 0); };
export const DESENHO = {
  // o filho questionável: batata de chapéu, olheiras e uma lágrima
  'BATATA'(g) { for (const s of [-1, 1]) { li(g, [[80 + s * 18, 184], [80 + s * 20, 208]], 10); el(g, 80 + s * 26, 212, 13, 7, '#6a4a2a', 4); li(g, [[80 + s * 48, 140], [80 + s * 66, 118]], 9); }
    g.beginPath(); g.moveTo(44, 82); g.quadraticCurveTo(80, 56, 118, 84); g.quadraticCurveTo(142, 132, 122, 172); g.quadraticCurveTo(88, 206, 42, 182); g.quadraticCurveTo(14, 138, 44, 82); g.fillStyle = '#d8a85a'; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke();
    for (const [x, y, a] of [[40, 128, 5], [116, 160, 6], [60, 176, 4], [108, 104, 4], [92, 186, 3]]) el(g, x, y, a, a * .6, '#a87a3a', 0);
    for (const s of [-1, 1]) { el(g, 80 + s * 19, 122, 13, 15, '#fff', 4); el(g, 80 + s * 17, 126, 5, 6, O, 0); li(g, [[80 + s * 8, 100], [80 + s * 32, 108]], 5); } g.beginPath(); g.arc(80, 164, 14, Math.PI + .2, -.2); g.lineWidth = 5; g.stroke(); el(g, 108, 146, 5, 8, '#8ad8ff', 3); chapeuMago(g, 80, 82, 48, 78); },
  // o Ouriço: focinho comprido, sobrancelha de quem sabe
  'OURIÇO'(g) { const pt = []; for (let i = 0; i <= 26; i++) { const a = -Math.PI * 1.16 + i / 26 * Math.PI * 1.32, r = i % 2 ? 48 : 74; pt.push([80 + Math.cos(a) * r, 128 + Math.sin(a) * r * 1.05]); } po(g, [...pt, [118, 196], [42, 196]], '#6a4a38', 6);
    for (const s of [-1, 1]) { el(g, 80 + s * 22, 204, 16, 9, '#d8a878', 5); li(g, [[80 + s * 34, 158], [80 + s * 48, s < 0 ? 176 : 138]], 9); } el(g, 80, 164, 34, 36, '#e8c89a'); el(g, 80, 118, 38, 32, '#e8c89a'); for (const s of [-1, 1]) el(g, 80 + s * 34, 92, 10, 10, '#d8a878', 5);
    el(g, 66, 112, 8, 10, '#fff', 4); el(g, 98, 112, 8, 10, '#fff', 4); el(g, 69, 113, 4, 5, O, 0); el(g, 101, 113, 4, 5, O, 0); li(g, [[54, 98], [76, 102]], 5); li(g, [[88, 96], [110, 90]], 5); el(g, 82, 128, 9, 7, O, 0); boca(g, 90, 132, 15, .1, 1.9); li(g, [[128, 138], [134, 124]], 7, '#d8a878'); },
  // Jerualdo: o abacaxi. Capa, monóculo e ambição
  'JERUALDO'(g) { for (const s of [-1, 1]) { li(g, [[80 + s * 16, 186], [80 + s * 17, 210]], 10); el(g, 80 + s * 23, 214, 13, 6, '#2a1420', 4); } po(g, [[34, 104], [126, 104], [150, 206], [10, 206]], '#7a1a3a', 6);
    for (const [a, h] of [[-.9, 46], [-.5, 58], [-.18, 70], [.18, 70], [.5, 58], [.9, 46]]) { g.save(); g.translate(80, 72); g.rotate(a); po(g, [[-9, 6], [0, -h], [9, 6]], '#3a9a4a', 5); g.restore(); }
    el(g, 80, 130, 44, 62, '#f0b030', 6); g.save(); g.beginPath(); g.ellipse(80, 130, 41, 59, 0, 0, 7); g.clip(); for (let k = -6; k < 8; k++) { li(g, [[k * 18, 60], [k * 18 + 130, 200]], 2.5, '#b8701a'); li(g, [[k * 18 + 130, 60], [k * 18, 200]], 2.5, '#b8701a'); } g.restore();
    for (const s of [-1, 1]) { el(g, 80 + s * 18, 116, 11, 12, '#fff', 4); el(g, 80 + s * 16, 118, 4.5, 6, '#a81a2a', 0); } li(g, [[50, 96], [74, 108]], 7); li(g, [[110, 96], [86, 108]], 7); g.beginPath(); g.arc(98, 116, 16, 0, 7); g.strokeStyle = '#ffe9a0'; g.lineWidth = 4; g.stroke(); li(g, [[112, 124], [118, 152]], 2, '#ffe9a0');
    po(g, [[56, 146], [104, 142], [96, 160], [66, 162]], '#4a0a1a', 4); for (const x of [64, 76, 88]) po(g, [[x, 147], [x + 9, 146], [x + 5, 155]], '#fff', 1); },
  'GOBLIN DOS IMPOSTOS'(g) { goblin(g, { roupa: '#3a3a5a', extra(g) { po(g, [[42, 48], [118, 48], [112, 12], [48, 12]], '#1a1a2a'); g.fillStyle = '#c8302c'; g.fillRect(46, 36, 68, 9); po(g, [[112, 142], [148, 134], [152, 188], [116, 194]], '#f4ecd0', 4); for (let k = 0; k < 4; k++) li(g, [[121, 152 + k * 9], [143, 147 + k * 9]], 2); g.beginPath(); g.arc(63, 74, 13, 0, 7); g.moveTo(110, 74); g.arc(97, 74, 13, 0, 7); g.strokeStyle = O; g.lineWidth = 3; g.stroke(); } }); },
  'GRIZELDA'(g) { goblin(g, { pele: '#8ac86a', roupa: '#a83a7a', cinto: '#ffd23a', extra(g) { peruca(g, 80, 52, 40, '#ff6ab0'); li(g, [[62, 60], [54, 54]], 3); li(g, [[98, 60], [106, 54]], 3); g.fillStyle = '#e83a5a'; g.fillRect(72, 112, 17, 5); } }); },
  'PINGO'(g) { goblin(g, { pele: '#9ad86a', roupa: '#d8a83a', cinto: '#5a3a8a', extra(g) { po(g, [[52, 118], [108, 118], [80, 146]], '#c8302c', 4); po(g, [[96, 108], [104, 108], [100, 122]], '#fff', 2); } }); },
  'GUARDA GORGULHO'(g) { goblin(g, { pele: '#6a9a4a', roupa: '#7a8090', antes(g) { li(g, [[134, 214], [134, 30]], 9); li(g, [[134, 212], [134, 30]], 4, '#8a5a2a'); po(g, [[122, 36], [134, 2], [146, 36]], '#c8d0d8', 5); }, extra(g) { po(g, [[34, 72], [40, 30], [80, 8], [120, 30], [126, 72]], '#a8b0bc'); g.fillStyle = '#6a7280'; g.fillRect(34, 60, 92, 10); po(g, [[75, 60], [85, 60], [84, 92], [76, 92]], '#8a92a0', 4); } }); },
  // Nabuco: um ciclope com avental de boticário
  'NABUCO'(g) { for (const s of [-1, 1]) { li(g, [[80 + s * 18, 176], [80 + s * 20, 208]], 18); el(g, 80 + s * 26, 213, 17, 8, '#3a2418', 5); li(g, [[80 + s * 42, 116], [80 + s * 58, 160]], 22); li(g, [[80 + s * 42, 116], [80 + s * 58, 160]], 13, '#8a9ad8'); } po(g, [[36, 100], [124, 100], [130, 188], [30, 188]], '#4a3a6a', 6); po(g, [[54, 118], [106, 118], [112, 184], [48, 184]], '#e8dcc0', 4); el(g, 66, 150, 7, 9, '#7aff8a', 3);
    el(g, 80, 62, 46, 48, '#8a9ad8', 6); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.ellipse(62, 26, 12, 6, -.5, 0, 7); g.fill(); po(g, [[72, 18], [88, 18], [80, -2]], '#f4ecd0', 4); el(g, 80, 60, 24, 24, '#fff'); el(g, 80, 63, 11, 12, '#c8682a', 4); el(g, 80, 63, 5, 6, O, 0); li(g, [[56, 32], [104, 34]], 7); boca(g, 80, 86, 16, .3, Math.PI - .3); },
  // Funga: uma cogumela de xale que ouve tudo pela metade
  'FUNGA'(g) { po(g, [[54, 110], [106, 110], [118, 208], [42, 208]], '#f0e4d0', 6); po(g, [[46, 126], [114, 126], [126, 172], [80, 186], [34, 172]], '#5a8a9a', 5); for (let k = 0; k < 5; k++) li(g, [[44 + k * 18, 176 + (k % 2) * 4], [44 + k * 18, 188]], 3, '#5a8a9a');
    g.beginPath(); g.moveTo(6, 92); g.quadraticCurveTo(12, 12, 80, 10); g.quadraticCurveTo(148, 12, 154, 92); g.quadraticCurveTo(80, 112, 6, 92); g.fillStyle = '#c83a5a'; g.fill(); g.strokeStyle = O; g.lineWidth = 6; g.stroke(); for (const [x, y, r] of [[42, 58, 11], [84, 36, 13], [122, 66, 10], [78, 78, 7], [20, 82, 5]]) el(g, x, y, r, r * .8, '#fff4e0', 0);
    el(g, 64, 116, 6, 7, O, 0); el(g, 96, 116, 6, 7, O, 0); for (const s of [-1, 1]) { g.beginPath(); g.arc(80 + s * 16, 116, 12, 0, 7); g.strokeStyle = '#d8b040'; g.lineWidth = 3; g.stroke(); } boca(g, 80, 126, 9); el(g, 52, 128, 6, 4, '#f0a0a0', 0); el(g, 108, 128, 6, 4, '#f0a0a0', 0); },
  // Esquelêncio: já era careca antes de ser moda
  'ESQUELÊNCIO'(g) { esqueleto(g); },
  'ESQUELÊNCIO DE PERUCA'(g) { esqueleto(g); peruca(g, 80, 42, 42, '#e8b83a'); },
};
function esqueleto(g) {
  const os = '#f0ead8'; for (const s of [-1, 1]) { li(g, [[80 + s * 12, 160], [80 + s * 15, 208]], 12); li(g, [[80 + s * 12, 160], [80 + s * 15, 208]], 5, os); el(g, 80 + s * 21, 213, 13, 6, os, 4); li(g, [[80 + s * 26, 112], [80 + s * 42, 138], [80 + s * 34, 166]], 12); li(g, [[80 + s * 26, 112], [80 + s * 42, 138], [80 + s * 34, 166]], 5, os); }
  li(g, [[80, 96], [80, 162]], 13); li(g, [[80, 96], [80, 162]], 6, os); for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(80, 114 + k * 12, 27 - k * 3, 7, 0, 0, 7); g.strokeStyle = O; g.lineWidth = 9; g.stroke(); g.strokeStyle = os; g.lineWidth = 4; g.stroke(); }
  po(g, [[60, 154], [100, 154], [92, 172], [68, 172]], os, 5); po(g, [[80, 100], [62, 92], [62, 110]], '#c8302c', 4); po(g, [[80, 100], [98, 92], [98, 110]], '#c8302c', 4);
  el(g, 80, 52, 40, 40, os, 6); po(g, [[58, 82], [102, 82], [98, 98], [62, 98]], os, 5); for (const x of [70, 80, 90]) li(g, [[x, 84], [x, 97]], 3); for (const s of [-1, 1]) { el(g, 80 + s * 16, 54, 11, 13, O, 0); el(g, 80 + s * 15, 56, 3, 3, '#ffe08a', 0); } po(g, [[76, 74], [84, 74], [80, 64]], O, 0); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.ellipse(64, 24, 11, 5, -.5, 0, 7); g.fill();
}
export function tela(nome) { const c = document.createElement('canvas'); c.width = 160; c.height = 222; DESENHO[nome](c.getContext('2d')); return c; }
// o retrato do Sigma (o corpo dele é 3D, em vilarejo.js)
export function telaSigma() { const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'); po(g, [[36, 158], [30, 96], [38, 20], [58, 6], [104, 6], [122, 20], [130, 96], [124, 158]], '#8a929a', 6); for (const s of [-1, 1]) po(g, [[80 + s * 46, 50], [80 + s * 60, 54], [80 + s * 58, 112], [80 + s * 48, 108]], '#78808a', 5);
  po(g, [[36, 44], [124, 44], [120, 60], [40, 60]], '#a4acb4', 5); po(g, [[70, 56], [90, 56], [98, 106], [62, 106]], '#98a0a8', 5); g.fillStyle = O; g.fillRect(44, 62, 22, 9); g.fillRect(94, 62, 22, 9); po(g, [[54, 122], [106, 122], [102, 134], [58, 134]], '#78808a', 4); li(g, [[56, 128], [104, 128]], 3); g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(50, 14, 26, 6); return c; }

/* ================= as conversas soltas: uma por vez, em roda ================= */
export const COR = { sigma: '#b8c0c8', batata: '#e8c070', ourico: '#d8a878', jerualdo: '#ffc83a', goblin: '#a8d86a', funga: '#ff9ab0', osso: '#f0ead8', nabuco: '#a8b4ff', voce: undefined };
const sg = (t, o) => ['SIGMA SIGMA BOY', t, COR.sigma, o], bt = (t, o) => ['BATATA', t, COR.batata, o], ou = (t, o) => ['OURIÇO', t, COR.ourico, o], je = (t, o) => ['JERUALDO', t, COR.jerualdo, o];
const gi = (t, o) => ['GOBLIN DOS IMPOSTOS', t, COR.goblin, o], gz = (t, o) => ['GRIZELDA', t, COR.goblin, o], pi = (t, o) => ['PINGO', t, COR.goblin, o], gg = (t, o) => ['GUARDA GORGULHO', t, COR.goblin, o];
const fu = (t, o) => ['FUNGA', t, COR.funga, o], es = (t, o) => ['ESQUELÊNCIO', t, COR.osso, o], nb = (t, o) => ['NABUCO', t, COR.nabuco, o], eu = t => ['VOCÊ', t];
export const PAPO = {
  sigma: [
    [sg('Sigma bem-vindo. Sigma eu sou o Sigma Sigma Boy. Sigma o segundo Sigma é o sobrenome.'), sg('Sigma ontem eu segurei a lua com um dedo. Sigma depois comprei pão. Sigma o pão foi mais difícil.')],
    [eu('Você é... uma cabeça de pedra?'), sg('Sigma pedra é o que vocês chamam. Sigma eu chamo de sigma pele cuidada.')],
    [sg('Sigma o Pássaro deixou todos carecas. Sigma tentou comigo também.'), sg('Sigma o cabelo que eu nunca tive ficou sigma com medo e não caiu.')],
    [sg('Sigma eu poderia mover aquele castelo de lugar. Sigma mas hoje é dia de sigma lavar roupa.')],
  ],
  batata: [
    [bt('UÊN! Ah, desculpa. Achei que era o meu pai voltando. Nunca é.'), eu('Quem é o seu pai?'), bt('O Mago. Dizem. Eu sou uma batata, ele é um feiticeiro. Faça as contas, porque eu fiz e chorei.')],
    [bt('Ele falou que ia buscar um cogumelo ali em cima da pedra. Faz três anos. Dá pra ver ele daqui.'), bt('Eu aceno. Ele acena de volta e grita “belo legume!”.')],
    [bt('Você já olhou pro nada e pensou: eu sou alguém ou sou acompanhamento?', { anim: 'treme' })],
    [bt('No dia dos pais eu fiz um desenho pra ele. Ele agradeceu e perguntou se eu vinha com queijo. UÊN!', { anim: 'treme' })],
  ],
  ourico: [
    [ou('Squik! Cara nova! Senta que eu conto tudo. O Batata? Não é filho biológico do Mago. Todo mundo sabe. Menos o Batata.'), ou('Fala baixo, que ele está logo ali. OI, BATATA! Squik!', { anim: 'pulo' })],
    [ou('Quando o Pássaro das Esferas deixou a vila careca, sabe quem vendeu poção de cabelo no dia seguinte? O Mago. Sessenta e sete goiabas o frasco, squik!'), ou('E a poção era chá. Chá de camomila! O povo ficou careca e calmo.')],
    [ou('O Macaco assina o nome dele no meio do contrato, bem pequenininho: sócio. O Mago nunca leu. Eu li, squik.')],
    [ou('O Sigma chora vendo pôr do sol. Eu vi. Ele me viu vendo. Eu passei dois dias enterrado até o pescoço, squik.')],
    [ou('E o Jerualdo? Vilão, terrível, perigosíssimo. Dorme de meia e luz acesa. Squik!')],
  ],
  jerualdo: [
    [je('Aproxime-se, inseto. Contemple Jerualdo! O maior inimigo que o Mago já teve!'), eu('Você é um abacaxi.'), je('E VOCÊ É INSOLENTE! Eu sou um abacaxi com um PLANO.', { anim: 'treme' })],
    [je('Uma noite, eu quase roubei o corpo daquele feiticeiro. Os braços! Os joelhos! Finalmente eu teria joelhos!'), je('Mas o feitiço pedia silêncio, e o Macaco espirrou. Três anos de cadeia por causa de um espirro.')],
    [je('O Mago diz que me venceu. Mentira. Eu fui derrotado por circunstâncias inferiores a mim.')],
    [je('Quando eu sair daqui, esta vila vai se ajoelhar. Principalmente quem tem joelho. Eu guardo mágoa de quem tem joelho.')],
    [je('Não me olhe assim. Esta coroa é natural. A majestade brota, plebeu. Literalmente.')],
  ],
  imposto: [
    [gi('Alto lá! Taxa de descida: três goiabas. Taxa de subida: três goiabas. Taxa de perguntar da taxa: uma goiaba.'), eu('O Mago disse que você só existe no filme.'), gi('Ele disse isso? Taxa de negação do fiscal: nove goiabas!', { anim: 'pulo' })],
    [gi('Quando a vila inteira ficou careca, eu criei o imposto sobre reflexo. Foi o melhor mês da minha carreira.')],
    [gi('O Mago me deve quatro mil goiabas. Ele paga com moedas de chocolate. Eu como a prova. É um ciclo.')],
  ],
  grizelda: [
    [gz('Peruca! Olha a peruca! Cacheada, lisa, com franja e com opinião!'), gz('Abri a loja um dia depois do Pássaro das Esferas. Tragédia pra uns, liquidação pra outros.')],
    [gz('Ele apareceu do nada, girou as esferas, e puf: cinquenta cabeças lisas. Dava pra ver a lua em cada uma.'), gz('Foi bonito. Eu chorei. Depois escorreguei no cabelo do prefeito.')],
    [gz('O Macaco comprou uma peruca de corpo inteiro. Eu avisei que ele já tinha pelo. Ele disse que era pra ocasião especial.')],
  ],
  nabuco: [
    [nb('Bem-vindo à botica do Nabuco. Tenho remédio pra tudo, menos pra dor nos olhos. Eu só tenho um. O remédio era vendido em par.')],
    [nb('Esse frasco aqui é a famosa Poção Capilar do Mago. Sessenta e sete goiabas na época. Hoje eu uso pra segurar a porta.'), nb('Um cliente bebeu, e nasceu cabelo no frasco. No cliente, nada.')],
    [nb('Nunca aceite goiaba doce de um pássaro com esferas. Você sabe como começa. Termina com um chapéu.')],
  ],
  funga: [
    [fu('Goiaba doce, goiaba azeda! Quer uma? São sessenta e sete... não, essa era a do Mago. Aqui é uma por um bom-dia.')],
    [fu('Eu sou um cogumelo, meu bem. Nunca tive cabelo. No dia da careca geral, me chamaram pra ser prefeita.')],
    [fu('O Mago e o Macaco fizeram um filme com goiabas doces. Eu apareço no fundo, parada, fazendo papel de cogumelo. Que atuação!')],
  ],
  osso: [
    [es('Todo mundo ficou careca e entrou em pânico. Eu? Eu recebi parabéns pela tranquilidade.'), es('Estou careca desde mil quatrocentos e três. A gente acostuma. O chato é o eco.')],
    [es('O Mago tentou me vender a poção. Eu bebi. Molhou o banco.')],
    [es('Sabe o que eu queria? Sentir o vento no cabelo. Só uma vez. O vento nas costelas é outra coisa.')],
  ],
  pingo: [
    [pi('Eu nasci careca! Aí todo mundo ficou igual a mim! Foi o melhor dia da minha vida!', { anim: 'pulo' })],
    [pi('O Sigma me deixou subir na cabeça dele. Dá pra ver a sua casa de lá. Você deixou a TV ligada.')],
    [pi('Eu joguei uma goiaba no Jerualdo. Ele fez um discurso de dez minutos. Aí eu joguei outra, pra ver o final.')],
  ],
  guarda: [
    [gg('Prisão da Vila do Precipício. Capacidade: dois presos. Lotação: um abacaxi.'), gg('Não encoste na grade. Ele morde. Quer dizer, ele fala. É pior.')],
    [gg('Ele foi preso tentando roubar o corpo do Mago. O corpo estava sendo usado na hora. Pelo Mago. Isso agrava a pena.')],
    [gg('Meu turno acaba quando o outro guarda chegar. O outro guarda sou eu.')],
  ],
};
// depois das cinco missões, cada um tem mais uma
export const HONRA = [gi('Você ajudou a vila inteira. Pela lei, está isento da taxa. Assine aqui, aqui e na testa.'), gi('Morador honorário! Isso vem com uma goiaba, um aperto de mão e uma pequena taxa. Brincadeira. Não é brincadeira.')];
