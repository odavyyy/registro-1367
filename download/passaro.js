// v1.0 · O pássaro companheiro (o que sai voando quando você pede uma dica) tem roupa nova. Só a aparência muda: o voo, a espera e o assobio são os mesmos.
// Aba "PÁSSARO" na tela QUEM É VOCÊ? (avatar.js). Cada plumagem é uma paleta + um enfeite no mesmo desenho de 16×16.
export const PASSAROS = [
  { id: 'amarelo', nome: 'Amarelinho', info: 'o de sempre', c: ['#ffd94a', '#f2a81d', '#e8762a', '#222222', '#fff0aa'] },
  { id: 'azul', nome: 'Azulão da Avenida', info: 'conquista “Au.”', conq: 'orelha', c: ['#5aa8f0', '#2f6ec0', '#f2c84a', '#101828', '#cfe8ff'] },
  { id: 'pena', nome: 'Três Penas', info: 'conquista “Três penas”', conq: 'penas', c: ['#e8dcc0', '#b89a6a', '#6a4a2a', '#222222', '#ffffff'], e: 'topete' },
  { id: 'navegador', nome: 'Navegador', info: 'conquista “É por ali, confia”', conq: 'navegador', c: ['#f2c84a', '#b8862a', '#e8701c', '#1a1a2a', '#fff2c0'], e: 'chapeu' },
  { id: 'plantonista', nome: 'Plantonista', info: 'conquista “Seis da manhã”', conq: 'plantao', c: ['#7a6ac8', '#4a3a8a', '#ffd94a', '#ff5a4a', '#c8c0ff'], e: 'lanterna' },
  { id: 'tenis', nome: 'Pé Sagrado', info: 'conquista “Prossegui”', conq: 'calcada', c: ['#f4f0e8', '#c8302c', '#e8a82a', '#222222', '#ffffff'], e: 'tenis' },
  { id: 'arquivista', nome: 'Que Nada', info: 'conquista “QUE NADA!”', conq: 'quenada', c: ['#9fe3aa', '#4a9a6a', '#c8a0ff', '#17301f', '#dcffe2'], e: 'oculos' },
  { id: 'pastel', nome: 'Pontinha de Pastel', info: 'conquista da aula do Prof. Edy', conq: 'pastel', c: ['#e8b050', '#b87a2a', '#8a4a20', '#222222', '#ffe0a0'], e: 'mordida' },
  { id: 'campeao', nome: 'Nocaute', info: 'conquista “Nocaute!”', conq: 'nocaute', c: ['#e8483a', '#a02018', '#ffd94a', '#201010', '#ffb0a0'], e: 'faixa' },
  { id: 'arvore', nome: 'Filhote do Passarex', info: 'veja o final Ele Nunca Foi Mau', conq: 'final_d', c: ['#8a6a4a', '#5a4230', '#e89a3a', '#ffd94a', '#e0c8a0'], e: 'sorriso' },
  { id: 'distinto', nome: 'Distinto', info: 'conquista “Sabe demasiado”', conq: 'segredos', c: ['#ffd94a', '#e8a81d', '#e8762a', '#222222', '#fff0aa'], e: 'cartola' },
  { id: 'lenda', nome: 'Pássaro de Ferro', info: 'zere na Alma de Ferro', conq: 'ferro', c: ['#9aa4b0', '#5a626c', '#c8302c', '#ff4a3a', '#e0e8f0'], e: 'coroa' },
];
export function desenhaPassaro(g, it, bate = 0) {   // 16×16, virado pra direita. bate: 0 = asa parada, 1 = asa erguida
  const [corpo, asa, bico, olho, luz] = it.c, p = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  g.clearRect(0, 0, 16, 16);
  p(corpo, 4, 6, 8, 6); p(corpo, 9, 4, 4, 4); p(asa, 2, 7, 3, 3); p(asa, 6, 5 - bate * 2, 3, 2 + bate); p(bico, 13, 6, 2, 1); p(olho, 11, 5, 1, 1); g.globalAlpha = .6; p(luz, 5, 9, 5, 2); g.globalAlpha = 1;
  const e = it.e;
  if (e === 'topete') { p(asa, 9, 2, 1, 2); p(asa, 11, 2, 1, 2); p(luz, 10, 1, 1, 3); }
  if (e === 'chapeu') { p('#2a3a6a', 8, 3, 6, 1); p('#2a3a6a', 9, 2, 4, 1); p('#fff2c0', 10, 2, 1, 1); }
  if (e === 'lanterna') { p('#444444', 12, 9, 3, 1); p('#fff6b0', 15, 8, 1, 3); }
  if (e === 'tenis') { p('#e8f0ff', 5, 12, 3, 2); p('#e8f0ff', 9, 12, 3, 2); p('#3a8ad8', 5, 13, 3, 1); p('#3a8ad8', 9, 13, 3, 1); }
  if (e === 'oculos') { p('#1a1a1a', 10, 4, 3, 1); p('#1a1a1a', 10, 6, 3, 1); p('#1a1a1a', 9, 5, 1, 1); }
  if (e === 'mordida') { g.clearRect(2, 7, 1, 1); g.clearRect(2, 9, 2, 1); g.clearRect(4, 11, 2, 1); }
  if (e === 'faixa') { p('#ffffff', 9, 4, 4, 1); p('#ffffff', 7, 4, 2, 1); p('#ffffff', 7, 5, 1, 2); }
  if (e === 'sorriso') { p('#fff6e0', 12, 7, 3, 1); p('#201008', 12, 8, 2, 1); }
  if (e === 'cartola') { p('#17151c', 8, 3, 6, 1); p('#17151c', 9, 0, 4, 3); p('#c8202c', 9, 2, 4, 1); }
  if (e === 'coroa') { p('#3a4048', 9, 2, 4, 2); p('#3a4048', 9, 1, 1, 1); p('#3a4048', 12, 1, 1, 1); p('#c8302c', 10, 2, 1, 1); }
}
export function instalarPassaro(E, { META, salvar }) {   // devolve a aba pra tela do avatar
  const tem = it => !it.conq || !!(META.conq && META.conq[it.conq]) || !!(META.owned && META.owned['passaro_' + it.id]);
  const atual = () => { const it = PASSAROS.find(p => p.id === META.passaro); return it && tem(it) ? it : PASSAROS[0]; };
  let ver = null;   // a plumagem em prévia (pode ser uma bloqueada)
  const tex = E.guideTex, pinta = (b = 0) => { desenhaPassaro(tex.image.getContext('2d'), atual(), b); tex.needsUpdate = true; };
  E.passaro = { lista: PASSAROS, tem, atual, pinta, usa(id) { const it = PASSAROS.find(p => p.id === id); if (!it || !tem(it)) return false; META.passaro = id; salvar(); pinta(); return true; } };
  pinta();
  let t = 0; E.passaroTick = dt => { t += dt; if (t > .16) { t = 0; E.passaro.asa = E.passaro.asa ? 0 : 1; pinta(E.passaro.asa); } };   // a asa bate enquanto ele voa
  const aba = () => {
    ver = ver || atual().id;
    return PASSAROS.map(it => { const l = tem(it), uso = atual().id === it.id; return `<button class="item ${uso ? 'sel' : l ? 'livre' : 'trava'}" data-p="${it.id}"${ver === it.id ? ' aria-current="true" style="outline:2px solid #ffd94a;outline-offset:1px"' : ''}>${it.nome}<small>${uso ? '✔ voando com você' : l ? (ver === it.id ? 'toque de novo pra usar' : 'LIBERADO') : 'BLOQUEADO · ' + it.info}</small></button>`; }).join('');
  };
  aba.depois = (lista, refaz) => lista.querySelectorAll('[data-p]').forEach(b => b.onclick = ev => {
    ev.stopPropagation(); const id = b.dataset.p; E.tone(id === ver ? 880 : 600, .05, .03, 'square');
    if (ver === id) { if (E.passaro.usa(id)) E.whistle && E.whistle(.04, { pitch: 1.35 }); } else ver = id;   // 1º toque: prévia; 2º: usa
    refaz();
  });
  const c16 = document.createElement('canvas'); c16.width = c16.height = 16;
  aba.palco = (g, w, h, tempo) => {   // a prévia grande, voando
    const it = PASSAROS.find(p => p.id === ver) || atual(); desenhaPassaro(c16.getContext('2d'), it, Math.floor(tempo * 7) % 2); g.clearRect(0, 0, w, h); g.imageSmoothingEnabled = false;
    const s = Math.floor(w * .8 / 16) * 16, y = (h - s) / 2 + Math.sin(tempo * 2.4) * 8; g.globalAlpha = tem(it) ? 1 : .45; g.drawImage(c16, (w - s) / 2, y, s, s); g.globalAlpha = 1;
  };
  aba.abre = () => { ver = atual().id; };
  return aba;
}
