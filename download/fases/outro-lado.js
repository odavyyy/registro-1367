// O OUTRO LADO DO BONÉ na floresta e na Vila do Precipício (v1.8.0) · easter egg: com o boné do Rosengo na cabeça, seis moradores trocam de corpo.
// Usa o mesmo criaBone de Matagalé, no modo `leve`: aqui nenhuma parede muda, só os personagens (e o véu roxo).
//   const O = criaOutroLado(E, L, { pode });
//   O.troca('mago', grupo, malha)        no outro lado, o que estava no grupo some e a malha aparece
//   if (await O.conversa('mago')) return;   true = ele falou da própria aparência (chame antes da fala normal)
// Os desenhos são toscos DE PROPÓSITO. Quem já foi visto fica em META.outroEu (conquista 'outroeu').
import { criaBone } from './bone.js';

const O_ = '#241726';
const tosco = {
  // o Mago: um detetive de sobretudo
  mago(g) { bola(g, 32, 24, 12, 13, '#e8c49a'); caixa(g, 14, 38, 36, 44, '#b08a52'); caixa(g, 28, 38, 8, 44, '#f4efe0'); caixa(g, 31, 40, 3, 20, '#8a2a2a'); caixa(g, 10, 14, 44, 5, '#7a5a34'); caixa(g, 19, 3, 26, 12, '#7a5a34'); caixa(g, 19, 11, 26, 3, '#3a2a1a'); g.fillStyle = '#e8e8f0'; g.fillRect(24, 32, 16, 12); g.fillRect(28, 42, 8, 7);
    olho(g, 27, 23, 2); g.strokeStyle = O_; g.lineWidth = 2.5; g.beginPath(); g.arc(39, 24, 6, 0, 7); g.stroke(); g.fillStyle = 'rgba(160,220,255,.7)'; g.fill(); olho(g, 39, 24, 3.4); g.beginPath(); g.moveTo(44, 28); g.lineTo(54, 42); g.stroke(); caixa(g, 18, 82, 10, 6, '#2a1a12'); caixa(g, 36, 82, 10, 6, '#2a1a12'); },
  // o Macaco: um gorila que não cabe direito no desenho
  macaco(g) { caixa(g, 8, 34, 48, 40, '#6a6a7a'); bola(g, 7, 54, 9, 24, '#5c5c6c'); bola(g, 57, 54, 9, 24, '#5c5c6c'); bola(g, 32, 24, 17, 17, '#6a6a7a'); bola(g, 32, 29, 11, 9, '#c8a890'); caixa(g, 20, 15, 24, 4, '#44444f'); olho(g, 27, 22, 2); olho(g, 37, 22, 2); g.fillStyle = O_; g.fillRect(29, 28, 2, 2); g.fillRect(34, 28, 2, 2); g.fillRect(25, 34, 15, 2); bola(g, 32, 54, 14, 14, '#a89080'); caixa(g, 14, 74, 13, 12, '#5c5c6c'); caixa(g, 37, 74, 13, 12, '#5c5c6c'); },
  // o Pássaro das Esferas: um sapo carregando as duas esferas nas costas
  esferas(g) { bola(g, 15, 34, 13, 13, '#7ae0ff'); bola(g, 49, 34, 13, 13, '#d88aff'); g.fillStyle = '#fff'; g.fillRect(9, 27, 5, 4); g.fillRect(43, 27, 5, 4); bola(g, 32, 66, 26, 18, '#5aa83a'); bola(g, 21, 47, 7, 7, '#5aa83a'); bola(g, 43, 47, 7, 7, '#5aa83a'); bola(g, 21, 46, 4, 4, '#fff', 1.5); bola(g, 43, 46, 4, 4, '#fff', 1.5); olho(g, 22, 47, 2); olho(g, 42, 47, 2); bola(g, 32, 72, 15, 9, '#c8e08a', 1.5); g.strokeStyle = O_; g.lineWidth = 2.5; g.beginPath(); g.moveTo(12, 60); g.quadraticCurveTo(32, 70, 52, 60); g.stroke(); caixa(g, 6, 80, 16, 6, '#4a8a30'); caixa(g, 42, 80, 16, 6, '#4a8a30'); },
  // o Ouriço: um rato comum. Comum mesmo
  ourico(g) { g.strokeStyle = '#d89a9a'; g.lineWidth = 3; g.beginPath(); g.moveTo(50, 76); g.quadraticCurveTo(66, 70, 58, 52); g.stroke(); bola(g, 32, 66, 20, 18, '#9a9aa2'); bola(g, 30, 42, 14, 12, '#a6a6ae'); bola(g, 18, 31, 8, 8, '#a6a6ae'); bola(g, 42, 31, 8, 8, '#a6a6ae'); bola(g, 18, 31, 4, 4, '#e0a8a8', 0); bola(g, 42, 31, 4, 4, '#e0a8a8', 0); olho(g, 25, 41, 2); olho(g, 36, 41, 2); bola(g, 30, 48, 3, 2.4, '#e07a8a', 1); g.strokeStyle = O_; g.lineWidth = 1; for (const s of [-1, 1]) for (const k of [-3, 0, 3]) { g.beginPath(); g.moveTo(30 + s * 4, 49); g.lineTo(30 + s * 17, 49 + k); g.stroke(); } caixa(g, 18, 82, 10, 5, '#d89a9a'); caixa(g, 36, 82, 10, 5, '#d89a9a'); },
  // o Batata: uma cenoura. O chapéu ficou
  batata(g) { g.beginPath(); g.moveTo(14, 38); g.quadraticCurveTo(32, 28, 50, 38); g.lineTo(34, 88); g.lineTo(30, 88); g.closePath(); g.fillStyle = '#f08a2a'; g.fill(); g.strokeStyle = O_; g.lineWidth = 3; g.stroke(); g.lineWidth = 1.5; for (const [x, y, l] of [[18, 54, 9], [36, 62, 8], [25, 72, 6]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y); g.stroke(); } olho(g, 26, 46, 2.4); olho(g, 38, 46, 2.4); g.beginPath(); g.arc(32, 57, 4, Math.PI, 0); g.stroke(); for (const x of [10, 54]) caixa(g, x - 3, 32, 6, 3, '#4aa83a'); chapeuMago(g, 32, 36, 21, 32); },
};
export function chapeuMago(g, x, y, r, h, cor = '#5a3ac8') {   // o chapéu do Batata (e da cenoura)
  g.lineJoin = 'round'; g.strokeStyle = O_; g.lineWidth = 3; g.fillStyle = cor; g.beginPath(); g.moveTo(x - r * .62, y - 2); g.quadraticCurveTo(x - r * .1, y - h * .7, x + r * .5, y - h); g.quadraticCurveTo(x + r * .3, y - h * .5, x + r * .62, y - 2); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(x, y - 1, r, r * .24, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#ffd23a'; g.fillRect(x - r * .5, y - r * .42, r, r * .16); for (const [a, b] of [[-.1, .42], [.22, .62]]) { g.save(); g.translate(x + r * a, y - h * b); g.rotate(.78); g.fillRect(-r * .08, -r * .08, r * .17, r * .17); g.restore(); }
}
function bola(g, x, y, a, b, cor, w = 3) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, 7); g.fillStyle = cor; g.fill(); if (w) { g.strokeStyle = O_; g.lineWidth = w; g.stroke(); } }
function caixa(g, x, y, w, h, cor) { g.fillStyle = cor; g.fillRect(x, y, w, h); g.strokeStyle = O_; g.lineWidth = 2.5; g.strokeRect(x, y, w, h); }
function olho(g, x, y, r) { g.fillStyle = O_; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }

// a caixa de papelão em formato de moai (3D, com fita adesiva e tudo)
export function moaiPapelao(E, alt) {
  const { THREE } = E, g = new THREE.Group(), pap = E.canvasTex(32, 32, (c, w, h) => { c.fillStyle = '#b88a58'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(80,50,20,.18)'; for (let x = 0; x < w; x += 4) c.fillRect(x, 0, 1, h); c.fillStyle = 'rgba(240,225,180,.75)'; c.fillRect(13, 0, 6, h); }), m = E.lam({ map: pap }), m2 = E.lam({ color: 0xa87a48 });
  const cx = (w, h, d, x, y, z, mt = m, rz = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w * alt, h * alt, d * alt), mt); b.position.set(x * alt, y * alt, z * alt); b.rotation.z = rz; g.add(b); };
  cx(.56, .22, .44, 0, .11, 0); cx(.5, .74, .42, 0, .58, .02, m, .03); cx(.52, .08, .14, 0, .75, .25, m2); cx(.12, .26, .16, 0, .6, .28, m2); for (const s of [-1, 1]) cx(.06, .34, .14, s * .29, .56, 0, m2);
  cx(.2, .02, .24, -.16, .98, .05, m, .5); cx(.2, .02, .24, .16, .98, .05, m, -.5);   // as abas abertas em cima
  const cara = E.canvasTex(48, 48, c => { c.clearRect(0, 0, 48, 48); c.fillStyle = '#1a1210'; c.fillRect(7, 12, 11, 3); c.fillRect(30, 12, 11, 3); c.fillRect(11, 15, 4, 3); c.fillRect(33, 15, 4, 3); c.fillRect(14, 36, 21, 2); c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.fillStyle = '#c8302c'; c.fillText('FRÁGIL', 24, 46); });
  const f = new THREE.Mesh(new THREE.PlaneGeometry(.48 * alt, .5 * alt), E.basic({ map: cara, transparent: true, alphaTest: .4 })); f.position.set(0, .5 * alt, .236 * alt); g.add(f); return g;
}
function retratoPapelao() { const c = document.createElement('canvas'); c.width = 64; c.height = 90; const g = c.getContext('2d'); caixa(g, 10, 12, 44, 74, '#b88a58'); g.fillStyle = 'rgba(240,225,180,.8)'; g.fillRect(28, 12, 8, 74); caixa(g, 8, 30, 48, 7, '#a87a48'); caixa(g, 26, 34, 12, 22, '#a87a48'); g.fillStyle = O_; g.fillRect(15, 41, 8, 3); g.fillRect(41, 41, 8, 3); g.fillRect(20, 66, 24, 3); g.fillStyle = '#c8302c'; g.font = 'bold 10px monospace'; g.textAlign = 'center'; g.fillText('FRÁGIL', 32, 82); return c; }

const M = '#c8a0ff', K = '#e8b070', PE = '#9fd8ff', SG = '#b8c0c8', BT = '#e8c070', OU = '#d8a878';
const R = { mago: { retrato: 'MAGO DETETIVE' }, macaco: { retrato: 'MACACO GORILA' }, esferas: { retrato: 'PÁSSARO SAPO' }, sigma: { retrato: 'SIGMA PAPELÃO' }, batata: { retrato: 'BATATA CENOURA' }, ourico: { retrato: 'OURIÇO RATO' } };
const QUEM = { mago: 'MAGO', macaco: 'MACACO', esferas: 'PÁSSARO DAS ESFERAS', sigma: 'SIGMA SIGMA BOY', batata: 'BATATA', ourico: 'OURIÇO' };
// lá: as falas de quem virou outra coisa (uma por conversa, em roda) · volta: a primeira conversa depois de desvirar
const FALAS = {
  mago: { la: [
    [['MAGO', 'Elementar, viajante. Alguém roubou a minha barba comprida e deixou este sobretudo no lugar.', M, R.mago], ['MAGO', 'Pela lupa, o culpado tem dois braços, duas pernas e um boné. Não conheço ninguém assim. Você conhece?', M, R.mago]],
    [['MAGO', 'Caso número sessenta e sete: O Mistério do Cabelo Sumido. Suspeito principal: um pássaro. Suspeito secundário: eu.', M, R.mago], ['MAGO', 'Interroguei a mim mesmo por três horas. Eu não abri o bico.', M, R.mago]],
    [['MAGO', 'Detetive não faz mágica. Detetive olha pro chão, suspira e diz que a cidade nunca dorme. Aqui dorme. Às oito.', M, R.mago]] ],
    volta: [['MAGO', 'Ué, que cara é essa? Parece até que você viu outra versão nossa!', M]] },
  macaco: { la: [
    [['MACACO', 'Por que eu virei um gorila? Eu pedi aumento, não aumento de tamanho!', K, R.macaco], ['MACACO', 'Olha o tamanho desta mão, chefe. Fui coçar o nariz e quase me nocauteei.', K, R.macaco]],
    [['MACACO', 'O lado bom é que agora o Mago me chama de sócio. Bem baixinho. E de longe.', K, R.macaco]],
    [['MACACO', 'Bati no peito pra ver como era. Doeu. Por que os gorilas fazem isso? Alguém avisa os gorilas!', K, R.macaco]] ],
    volta: [['MACACO', 'Sonhei que eu era enorme e que ninguém ria de mim. Acordei. Você está rindo por quê?', K]] },
  esferas: { la: [
    [['PÁSSARO DAS ESFERAS', 'Eu concedo pedidos. Croac.', PE, R.esferas], ['PÁSSARO DAS ESFERAS', 'As esferas agora ficam nas costas. São pesadas. Entendi por que os sapos andam assim.', PE, R.esferas]],
    [['PÁSSARO DAS ESFERAS', 'Peça qualquer coisa. Menos um beijo. Já pediram três vezes, e ninguém virou príncipe.', PE, R.esferas]],
    [['PÁSSARO DAS ESFERAS', 'Comi uma mosca sem querer. Ela tinha feito um pedido. Agora eu me sinto responsável.', PE, R.esferas]] ],
    volta: [['PÁSSARO DAS ESFERAS', 'Tenho asas de novo. E um gosto de mosca. Não me pergunte.', PE]] },
  sigma: { la: [
    [['SIGMA SIGMA BOY', 'Sigma papelão. Sigma ondulado. Sigma este lado para cima.', SG, R.sigma], ['SIGMA SIGMA BOY', 'Sigma não existe caixa. Sigma existe apenas um moai que sigma aceitou ser leve.', SG, R.sigma]],
    [['SIGMA SIGMA BOY', 'Sigma ontem eu segurei a lua. Sigma hoje eu tenho sigma medo de garoa.', SG, R.sigma]],
    [['SIGMA SIGMA BOY', 'Sigma frágil é só uma etiqueta. Sigma por dentro eu continuo sigma pedra. Sigma por dentro tem também um sigma liquidificador.', SG, R.sigma]] ],
    volta: [['SIGMA SIGMA BOY', 'Sigma voltei a ser pedra. Sigma nunca saí. Sigma quem saiu foi você.', SG]] },
  batata: { la: [
    [['BATATA', 'UÊN! Eu virei uma cenoura! Eu nem terminei de me aceitar como batata!', BT, R.batata], ['BATATA', 'E se o meu pai preferir a cenoura? Cenoura faz bem pra vista. Ele nunca me viu direito mesmo.', BT, R.batata]],
    [['BATATA', 'Passei a vida perguntando quem eu sou. A resposta veio, é laranja e tem ponta.', BT, R.batata]],
    [['BATATA', 'Um coelho me olhou de um jeito que ninguém nunca me olhou. Foi lindo. Foi horrível. UÊN!', BT, R.batata]] ],
    volta: [['BATATA', 'Voltei a ser batata. Que alívio. Que decepção. UÊN!', BT]] },
  ourico: { la: [
    [['OURIÇO', 'Squik? Cadê os meus espinhos? Eu estou liso! Eu estou pelado no meio da vila!', OU, R.ourico], ['OURIÇO', 'E nem pense em me chamar de Ratabrumga. Eu sou um rato comum. Comuníssimo. Squik.', OU, R.ourico]],
    [['OURIÇO', 'Rato escuta melhor que ouriço, sabia? Já ouvi onze segredos daqui. Dois eram seus. Squik!', OU, R.ourico]],
    [['OURIÇO', 'Tem uma moça oferecendo queijo na janela. Ou é gentileza, ou é ratoeira. Eu vou arriscar, squik.', OU, R.ourico]] ],
    volta: [['OURIÇO', 'Squik! Espinhos no lugar. Se você contar pra alguém que me viu liso, eu conto as suas onze.', OU]] },
};
// o susto de quem está perto na hora da troca (legenda curta)
const SUSTO = { mago: 'MAGO: Pare! Ninguém sai da floresta. Isto é uma cena de crime.', macaco: 'MACACO: Eita! Quem esticou o mundo?', esferas: 'PÁSSARO DAS ESFERAS: Croac?', sigma: 'SIGMA SIGMA BOY: Sigma dobrado, sigma colado, sigma pronto.', batata: 'BATATA: UÊN! Eu estou ficando laranja!', ourico: 'OURIÇO: Squik! Quem apagou os meus espinhos?' };

export function criaOutroLado(E, L, o = {}) {
  const { THREE } = E, S = E.state, N = {}, visto = E.META.outroEu = E.META.outroEu || {};
  const aplica = d => { for (const n of Object.values(N)) if (n.dim !== d) { n.dim = d; if (d) { n.antes = n.grp.children.filter(c => c !== n.alt && c.visible); n.antes.forEach(c => { c.visible = false; }); } else n.antes.forEach(c => { c.visible = true; }); n.alt.visible = d; } };
  const B = criaBone(E, L, { leve: true, M: { anda: () => true }, tem: () => !S.clubex && E.boneComVoce(), pode: o.pode, aoAplicar: aplica,
    aoTrocar: d => { const p = E.player.pos, perto = Object.entries(N).map(([id, n]) => [id, Math.hypot(n.grp.position.x - p.x, n.grp.position.z - p.z)]).filter(q => q[1] < 11).sort((a, b) => a[1] - b[1])[0];
      if (d && perto) E.later(.7, () => { if (B.dim && !S.dlg) E.say(SUSTO[perto[0]], 3, 'npc'); }); else if (d) E.say('(O mundo virou do avesso. O caminho é o mesmo. Já os moradores...)', 3.4); } });
  (L._anims || (L._anims = [])).push(dt => { B.tick(dt); });
  const RET = { mago: 'MAGO DETETIVE', macaco: 'MACACO GORILA', esferas: 'PÁSSARO SAPO', batata: 'BATATA CENOURA', ourico: 'OURIÇO RATO' };
  function malhaTosca(id, alt) {   // o rabisco vira figurinha: poucos pixels, sem capricho
    const c = document.createElement('canvas'); c.width = 64; c.height = 90; tosco[id](c.getContext('2d')); E.retrato.registra(RET[id], c, { recorte: { cx: .5, topo: id === 'batata' ? .12 : 0, lado: 1 } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(alt * 64 / 90, alt), E.basic({ map: E.texFrom(c), transparent: true, alphaTest: .5, side: THREE.DoubleSide })); m.position.y = alt / 2; return m;
  }
  return {
    B, dim: () => B.dim, sai: () => B.sai(),
    troca(id, grp, alt) { const m = typeof alt === 'number' ? malhaTosca(id, alt) : alt; if (id === 'sigma') E.retrato.registra('SIGMA PAPELÃO', retratoPapelao()); m.visible = false; grp.add(m); N[id] = { grp, alt: m, dim: false, k: 0, voltou: false }; },
    async conversa(id) {
      const n = N[id]; if (!n) return false;
      if (!B.dim) { if (!n.voltou) return false; n.voltou = false; await E.conversa(FALAS[id].volta); return false; }
      n.voltou = true; await E.conversa(FALAS[id].la[n.k++ % FALAS[id].la.length]);
      if (!visto[id]) { visto[id] = 1; E.salvarMeta(); if (Object.keys(QUEM).every(k => visto[k])) E.conquista('outroeu'); }
      return true;
    },
  };
}
