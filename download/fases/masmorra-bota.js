// A BOTA DO MACACO (v1.14.0): a missão que passa pela masmorra. O Macaco (floresta.js) só monta as máquinas de goiaba depois que você traz a bota que ele deixou cair lá embaixo.
// Q.bota: 1 = ele pediu · 2 = está com você · 3 = entregue. Qualquer chefe da onda 5 deixa a bota cair enquanto a missão está em 1. Ela é gravada na hora em que cai: morrer depois não perde nada.
// Quem lê e grava é E.missaoBota (main.js), porque quem entra pelo Clubex está fora da campanha e a flag mora no save dela.
export function desenhaBota(g, w, h) {
  g.save(); g.scale(w / 32, h / 32); g.lineWidth = 1.6; g.strokeStyle = '#1c0e08'; g.fillStyle = '#b8402a'; g.beginPath(); g.moveTo(8, 4); g.lineTo(18, 4); g.lineTo(18, 15); g.quadraticCurveTo(27, 16, 28, 23); g.lineTo(8, 23); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#3a2214'; g.fillRect(7, 23, 22, 4); g.strokeRect(7, 23, 22, 4); g.fillStyle = '#f0d8a0'; g.fillRect(7, 3, 12, 4); g.strokeRect(7, 3, 12, 4); g.strokeStyle = '#ffe08a'; g.lineWidth = 1.8; g.beginPath(); g.arc(13, 9, 5, .5, 2.4); g.stroke(); g.strokeStyle = '#f4efdc'; g.lineWidth = 1.2; for (const y of [15, 18]) { g.beginPath(); g.moveTo(15, y); g.lineTo(21, y + 1); g.stroke(); } g.restore();
}
export function instalaBota(E, L, R, { add, estoura, anel, faixa, tr, abre, fechaTela, aperta, tela, sai }) {
  const M = E.missaoBota, T3 = E.THREE, pos = E.player.pos; let m = null, t = 0, falta = 0;
  const tira = () => { if (m) { m.removeFromParent(); m.material.map.dispose(); m.material.dispose(); m = null; } };
  const volta = () => { sai(); M.volta(); };
  return {
    ativa: () => M.st() === 1, tem: () => M.st() === 2, volta,
    comeca() { tira(); falta = 0; if (M.st() === 1) E.later(4, () => { if (E.L === L && R.fase !== 'menu' && R.fase !== 'fim' && M.st() === 1) faixa(tr('A BOTA DO MACACO'), tr('Está com o chefe da onda 5')); }); },
    // o chefe da onda 5 caiu
    caiu(x, z) {
      if (M.st() !== 1) return; M.pega(); falta = 1; tira(); m = add(new T3.Sprite(new T3.SpriteMaterial({ map: E.canvasTex(64, 64, (g, w, h) => { g.clearRect(0, 0, w, h); desenhaBota(g, w, h); }), transparent: true, alphaTest: .3, fog: false }))); m.scale.setScalar(1.1); m.position.set(x, 1, z); t = 0; estoura(x, 1, z, 20, '#ffe08a', 5); anel(x, z, 2, '#ffe08a');
    },
    // a sala só abre a porta depois desta escolha
    espera() {
      if (!falta) return false; if (m || tela.on) return true; falta = 0;
      abre(`<h2>A BOTA DO MACACO</h2><p>É ela. Vermelha, com uma banana costurada e cheiro de aventura. Está guardada no seu inventário.</p><div class="bs"><button class="bt" data-k="fica">CONTINUAR NA MASMORRA</button><button class="bt" data-k="vai">VOLTAR PARA A FLORESTA</button></div><p class="dim">A bota já é sua. Se perder aqui, ela continua com você.</p>`, () => { aperta('[data-k=fica]', () => fechaTela()); aperta('[data-k=vai]', volta); }); return true;
    },
    // ela gira onde caiu e voa até você
    tick(dt) {
      if (!m) return; t += dt; const k = Math.max(0, Math.min(1, (t - 1.1) / .5)); if (k) { m.position.x += (pos.x - m.position.x) * k; m.position.z += (pos.z - m.position.z) * k; } m.position.y = 1 + Math.sin(t * 4) * .12 + k * .4; m.material.rotation = Math.sin(t * 5) * .2;
      if (k >= 1) { tira(); E.sfx.chime(); estoura(pos.x, 1.3, pos.z, 16, '#ffe08a', 4); faixa(tr('A BOTA DO MACACO'), tr('Item de missão guardado no inventário')); }
    },
    solta: tira,
  };
}
