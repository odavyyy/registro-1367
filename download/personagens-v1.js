// Elenco novo da v1.0, com as mesmas peças de personagens.js (script clássico, carregado logo depois dele).
// Os professores são caricaturas simples: Victor Hugo tem barba, cabelo longo e porte forte; Edy usa boné e óculos, sem barba. Nada de foto nem de semelhança detalhada.
const pernasV1 = (g, c, b) => { [-1, 1].forEach(s => limb(g, [[s * 34, -250], [s * 38, -130], [s * 36, -18]], c, 32)); [-1, 1].forEach(s => shape(g, bean(s * 44, -12, 40, 17, 2, 2), b, 10)); };
const oculosV1 = (g, hx, hy, look) => { [-1, 1].forEach(s => { path(g, ell(hx + s * 28 + look, hy + 4, 25, 24)); g.lineWidth = 7; g.strokeStyle = INK; g.stroke(); }); stroke(g, [[hx - 4 + look, hy + 2], [hx + 4 + look, hy + 2]], 6); };
// barba cheia: cobre o queixo e deixa a boca por cima (aberta ou fechada)
const barbaV1 = (g, hx, hy, look, aberta) => {
  shape(g, [[hx - 100, hy + 6], [hx - 80, hy + 34], [hx - 46, hy + 36], [hx - 24, hy + 34], [hx + 36, hy + 34], [hx + 54, hy + 36], [hx + 88, hy + 34], [hx + 102, hy + 6], [hx + 96, hy + 84], [hx + 50, hy + 128], [hx, hy + 140], [hx - 50, hy + 128], [hx - 96, hy + 84]], '#3a2a20', 10);
  const my = hy + 56; if (aberta) shape(g, ell(hx + look + 6, my, 11, 13), '#5a1e28', 6); else stroke(g, [[hx + look - 14, my], [hx + look + 16, my - 2]], 7, '#d9a27a');
};
// ---------- PROF. VICTOR HUGO (História): barba, cabelo longo, porte forte, camisa clara e um livro debaixo do braço ----------
function drawVitor(g, t, o = {}) {
  const br = Math.sin(t * 1.8) * 4, bravo = o.bravo || 0, u = cyc(t, 3.4), ap = pulse(u, .2, .75);
  contact(g, 104); pernasV1(g, '#3a4258', '#2e2420');
  // porte de quem carrega a geografia nas costas: ombro largo, peito marcado, cintura fina e braço grosso (v1.10.0)
  const oy = br * .5; limb(g, [[-128, -462 + oy], [-164, -384], [-112, -314]], '#e9e4d4', 60);
  shape(g, [[-146, -366], [-46, -372], [-40, -272], [-140, -266]], '#8a2f2a', 10); stroke(g, [[-128, -350], [-58, -354]], 5, '#e9c86a'); dot(g, -92, -314, 25, '#c98f67');
  shape(g, [[-48, -540], [48, -540], [58, -486], [-58, -486]], '#c98f67', 10);
  const tp = [[-150, -474 + oy], [-112, -506 + oy], [-46, -518 + oy], [0, -508 + oy], [46, -518 + oy], [112, -506 + oy], [150, -474 + oy], [146, -418], [122, -350], [100, -286], [92, -232], [-92, -232], [-100, -286], [-122, -350], [-146, -418]]; shape(g, tp, '#e9e4d4', 12);
  g.save(); path(g, tp); g.clip(); g.fillStyle = '#4b6a4a'; g.beginPath(); g.moveTo(-170, -540); g.lineTo(-52, -540); g.lineTo(-20, -400); g.lineTo(-34, -210); g.lineTo(-170, -210); g.fill(); g.beginPath(); g.moveTo(170, -540); g.lineTo(52, -540); g.lineTo(20, -400); g.lineTo(34, -210); g.lineTo(170, -210); g.fill(); g.restore(); path(g, tp); g.closePath(); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  stroke(g, [[-112, -410], [-72, -392], [-34, -402]], 6, '#35503a'); stroke(g, [[112, -410], [72, -392], [34, -402]], 6, '#35503a'); [-1, 1].forEach(s => stroke(g, [[s * 52, -512], [s * 20, -400], [s * 32, -238]], 7)); [-380, -330, -280].forEach(y => dot(g, 0, y, 6));
  g.save(); g.translate(132, -458); g.rotate(-(bravo ? 1.9 + Math.sin(t * 16) * .12 : ap * 1.2) + .05); limb(g, [[0, 0], [38, 80], [30, 158]], '#e9e4d4', 60); dot(g, 30, 170, 27, '#c98f67'); g.restore();
  const tr = bravo ? Math.sin(t * 40) * 3 : 0;
  head(g, { skin: bravo > 1 ? '#e08a66' : '#d9a27a', hx: tr, hy: -600 + br * .3, look: 5, mouth: bravo ? 'o' : ap > .3 ? 'o' : 'flat', blink: blinkAt(t, 1.2), browTilt: bravo ? 12 : 2, lidH: bravo ? 19 : 12,
    hair: (g, hx, hy) => { [-1, 1].forEach(s => shape(g, [[hx + s * 96, hy - 60], [hx + s * 124, hy + 10], [hx + s * 120, hy + 110], [hx + s * 94, hy + 150], [hx + s * 76, hy + 60]], '#3a2a20', 10)); shape(g, [[hx - 106, hy - 10], [hx - 104, hy - 80], [hx - 50, hy - 126], [hx + 46, hy - 124], [hx + 104, hy - 76], [hx + 106, hy - 14], [hx + 70, hy - 58], [hx - 20, hy - 66], [hx - 74, hy - 46]], '#3a2a20', 10); } });
  barbaV1(g, tr, -600 + br * .3, 5, bravo || ap > .3);
}
// ---------- PROF. EDY (Português): boné, óculos, camisa social, gravata e um pastel na mão. A pontinha falta ----------
function drawEdy(g, t, o = {}) {
  const br = Math.sin(t * 1.5 + 1) * 4, u = cyc(t, 4.2), ap = pulse(u, .15, .8);
  contact(g, 106); pernasV1(g, '#4a4038', '#1f1a1a');
  limb(g, [[-84, -450], [-106, -366], [-98, -290]], '#b9cfe6', 25); dot(g, -98, -286, 16, '#b87f58');
  const tp = bean(0, -372 + br * .5, 106, 142, 2, 2.6, 0); shape(g, tp, '#b9cfe6', 12, 'rgba(20,30,60,.3)');
  [-1, 1].forEach(s => stroke(g, [[s * 52, -500], [s * 58, -380], [s * 54, -250]], 13, '#5a3a2a'));
  shape(g, [[-13, -500], [13, -500], [20, -330], [0, -300], [-20, -330]], '#a8322e', 8); stroke(g, [[-12, -440], [14, -420]], 5, '#e9c86a'); stroke(g, [[-14, -390], [16, -370]], 5, '#e9c86a');
  g.save(); g.translate(88, -450); g.rotate(-ap * 1.5 + .02); limb(g, [[0, 0], [32, 82], [36, 156]], '#b9cfe6', 25); dot(g, 37, 162, 17, '#b87f58');
  shape(g, [[14, 172], [86, 166], [92, 214], [30, 226], [12, 206]], '#e3a84a', 8); stroke(g, [[24, 218], [86, 208]], 4, '#a8702a'); g.restore();   // o pastel, já sem a pontinha
  head(g, { skin: '#c98f67', hy: -602 + br * .3, look: 4, mouth: ap > .3 ? 'o' : 'flat', blink: blinkAt(t, .6), browTilt: -5, lidH: 14,
    hair: (g, hx, hy) => { [-1, 1].forEach(s => shape(g, ell(hx + s * 98, hy - 22, 22, 44), '#8e8a86', 9)); shape(g, [[hx - 84, hy - 70], [hx - 40, hy - 112], [hx + 44, hy - 112], [hx + 88, hy - 68], [hx + 30, hy - 88], [hx - 34, hy - 88]], '#8e8a86', 9); } });
  oculosV1(g, 0, -602 + br * .3, 4);
  const hy = -602 + br * .3; shape(g, [[-110, hy - 20], [-100, hy - 90], [-50, hy - 132], [40, hy - 134], [96, hy - 96], [108, hy - 20], [60, hy - 46], [-60, hy - 46]], '#2f5f8a', 10);
  shape(g, [[-70, hy - 50], [60, hy - 50], [150, hy - 38], [146, hy - 22], [60, hy - 30], [-70, hy - 30]], '#244a6c', 9); dot(g, -4, hy - 100, 8, '#e9c86a');
}
// ---------- MANUEL DA PADEIRA: avental enfarinhado, bigodão, boina e a pá de forno da avó ----------
function drawManuel(g, t, o = {}) {
  const br = Math.sin(t * 2) * 5, u = cyc(t, 2.8), ap = pulse(u, .2, .8);
  contact(g, 122); pernasV1(g, '#5a4a3e', '#2a2018');
  stroke(g, [[-128, -20], [-128, -600]], 26, INK); stroke(g, [[-128, -20], [-128, -600]], 13, '#a8743e'); shape(g, bean(-128, -680, 58, 92, 2.6, 2.4), '#c0884a', 11); stroke(g, [[-150, -700], [-146, -650]], 5, '#8a5a2a');
  const tp = bean(0, -364 + br * .5, 124, 146, 2, 2.2, -.04); shape(g, tp, '#c9d3da', 12, 'rgba(30,30,60,.25)');
  g.save(); path(g, tp); g.clip(); for (let y = -500; y < -200; y += 30) { g.fillStyle = '#8ea4b4'; g.fillRect(-140, y, 280, 9); } g.fillStyle = '#f4efe2'; g.fillRect(-78, -430, 156, 260); g.fillStyle = 'rgba(200,180,140,.6)'; [[-40, -330, 16], [30, -290, 22], [10, -380, 10]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.restore(); path(g, tp); g.lineWidth = 12; g.strokeStyle = INK; g.stroke();
  limb(g, [[-100, -444], [-140, -380], [-130, -330]], '#c9d3da', 28); dot(g, -129, -324, 19, '#dca27c');
  g.save(); g.translate(102, -444); g.rotate(-ap * 1.9 + .05); limb(g, [[0, 0], [30, 80], [32, 150]], '#c9d3da', 28); dot(g, 33, 156, 19, '#dca27c'); g.restore();
  head(g, { skin: '#e2ab84', hy: -590 + br * .4, look: 4, mouth: ap > .3 ? 'o' : 'smile', blink: blinkAt(t, 1.9), browTilt: -3, lidH: 9,
    hair: (g, hx, hy) => { [-1, 1].forEach(s => shape(g, ell(hx + s * 100, hy - 10, 16, 34), '#4a3424', 8)); shape(g, bean(hx + 8, hy - 92, 122, 40, 2, 2.6), '#6a5a48', 11); shape(g, [[hx + 40, hy - 78], [hx + 140, hy - 66], [hx + 136, hy - 52], [hx + 30, hy - 60]], '#55483a', 9); } });
  shape(g, [[-52, -556], [-22, -572], [6, -564], [34, -572], [64, -556], [72, -540], [36, -546], [6, -552], [-26, -546], [-62, -538]], '#4a3424', 8);
}
