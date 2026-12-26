// AS MARIONETES DAS BATALHAS 2D (v1.6.0): o herói (fotografado do boneco 3D, com a sua roupa ou skin), o Passarex, o Colombo e a RataBrumga.
// Cada chefe é o desenho de sempre separado em peças com articulação: pernas, asas ou braços, cabeça, olhos, sobrancelhas e boca.
//   criaHeroi(E)       → { desenha(g, P, o) }
//   criaPassarex()     → { desenha(g, x, y, o), cabeca(g, ...) } · o: t, dir, expr, asas, pernas, puff, lean, sil, flash...
//   criaColombo()      → { desenha(g, x, y, o) } · o: braco, cotov, item ('espada' | 'luneta' | 'aponta'), anda, expr, vento
//   criaRataArte()     → { desenha(g, x, y, o) } · o: corre, boca, ergue, cava, expr, rabo
// Tudo aqui é só desenho: nenhuma regra da luta mora neste arquivo.
const PI = Math.PI, S = Math.sin, C = Math.cos, lim = (v, a, b) => Math.max(a, Math.min(b, v)), INK = '#241726';
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
export const suave = (a, b, dt, v) => a + (b - a) * (1 - Math.exp(-dt * v));

/* ================= VOCÊ ================= */
export function criaHeroi(E) {
  const AV = E.avatar, FW = 112, FH = 120, ALT = 3, PX = FH / 2 / ALT, cache = new Map(); let rig = null;   // PX: pontos da arena por unidade do modelo
  const garante = () => rig || (rig = AV.rigDe({ s: E.META.skin, l: E.roupaAtual ? E.roupaAtual() : E.META.look, c: E.META.corpo }, AV.matTela));
  const POSE = {
    para: i => ({ t: i * .5 }), corre: i => ({ v: 5, corre: .85, fase: i / 10 * PI * 2 }), sobe: () => ({ ar: 'sobe' }), cai: i => ({ ar: 'desce', t: i * .09 }), dash: () => ({ dash: 1 }), pousa: () => ({ pousou: .8 }),
    dor: () => ({ gesto: { nome: 'susto', k: .5 }, ar: 'desce' }), vence: i => ({ gesto: { nome: 'susto', k: .5 }, t: 0, pousou: i ? .35 : 0 }), rede: i => ({ gesto: { nome: 'susto', k: .5 }, t: i, pousou: .5 + (i % 2) * .3 }),
  };
  function quadro(anim, i, mira) {   // cada pose é fotografada uma vez e guardada
    const k = anim + i + '|' + (mira ?? ''); let c = cache.get(k); if (c) return c; const r = garante(); if (!r) return null;
    const e = POSE[anim](i); if (mira !== undefined) e.mira = mira * PI / 6; r.poe(e); c = tela(FW, FH); AV.fotografa(r, c.getContext('2d'), FW, FH, 1.12, ALT); cache.set(k, c); return c;
  }
  let fase = 0, ult = null, pousou = 0, noAr = false, t = 0, coice = 0, giro = 0; const rastro = [];
  return {
    fim() { cache.clear(); if (rig) rig.fim(); rig = null; }, tiro() { coice = 1; }, pulo2() { giro = 1; },
    // o: { dt, estado, mira: { x, y }, atirando, cor }
    desenha(g, P, o) {
      const dt = o.dt; t += dt; const mv = ult === null ? 0 : Math.abs(P.x - ult); ult = P.x; if (mv < 30) fase += mv * .135; if (pousou > 0) pousou -= dt; coice = Math.max(0, coice - dt * 9); giro = Math.max(0, giro - dt * 2.6);
      if (noAr && P.ground) pousou = .13; noAr = !P.ground;
      let a = 'para', i = Math.floor(t * 4) % 6; const f = P.face;
      if (o.estado === 'ganhou') { a = 'vence'; i = Math.floor(t * 5) % 2; } else if (P.preso > 0) { a = 'rede'; i = Math.floor(t * 12) % 4; } else if (P.dash > 0) { a = 'dash'; i = 0; } else if (P.inv > 1.55) { a = 'dor'; i = 0; }
      else if (!P.ground) { a = P.vy < 0 ? 'sobe' : 'cai'; i = P.vy < 0 ? 0 : Math.floor(t * 14) % 4; } else if (pousou > 0 && !P.vx) { a = 'pousa'; i = 0; } else if (P.vx) { a = 'corre'; i = Math.floor(((fase % 1) + 1) % 1 * 10); }
      const livre = !['vence', 'rede', 'dash', 'dor'].includes(a), up = Math.atan2(-o.mira.y, Math.abs(o.mira.x)), b = livre && o.atirando ? Math.round(up / (PI / 6)) : undefined, c = quadro(a, i, b);
      if (P.dash > 0) rastro.push({ x: P.x, y: P.y, t: .2, c, f }); for (const r of rastro) r.t -= dt; while (rastro.length && rastro[0].t <= 0) rastro.shift();
      const poe = (c, x, y, f, al, rot = 0, sy = 1) => { if (!c) return; g.save(); g.globalAlpha = al; g.translate(x, y); if (f < 0) g.scale(-1, 1); if (rot) { g.translate(0, -20); g.rotate(rot); g.translate(0, 20); } g.scale(2 - sy, sy); g.drawImage(c, -FW / 4, -FH / 2 + 1, FW / 2, FH / 2); g.restore(); };
      for (const r of rastro) poe(r.c, r.x, r.y, r.f, r.t * 1.8);
      const morto = o.estado === 'perdeu', rot = morto ? -Math.min(1.5, o.stT * 4) : giro > 0 && !P.ground ? (1 - giro) * PI * 2 : 0, esp = !P.ground ? 1 + lim(Math.abs(P.vy) / 3600, 0, .1) : pousou > 0 ? .9 : 1;
      if (!(P.inv > 0 && !(P.super > 0) && !morto && Math.floor(P.inv * 10) % 2)) {
        poe(c, P.x, P.y, f, 1, rot, esp);
        if (livre && !morto) {   // a máquina de goiabas acompanha a mira e dá coice
          const ang = Math.atan2(o.mira.y, o.mira.x), an = o.atirando ? ang : f > 0 ? .5 : PI - .5, L = 9 - coice * 3; g.save(); g.translate(P.x + f * 2 + C(an) * L, P.y - 1.22 * PX + S(an) * L); g.rotate(an); if (C(an) < 0) g.scale(1, -1);
          g.fillStyle = '#241726'; g.fillRect(-6, -4, 19, 8); g.fillStyle = '#74502e'; g.fillRect(-5, -3, 9, 6); g.fillStyle = '#6d7686'; g.fillRect(4, -2, 7, 4); g.fillStyle = '#e0b850'; g.fillRect(10, -3, 2, 6); g.fillStyle = o.cor; g.beginPath(); g.arc(-1, -6, 3.6, 0, 7); g.fill(); g.strokeStyle = '#241726'; g.lineWidth = 1; g.stroke();
          if (coice > .55) { g.fillStyle = '#fff2d6'; g.beginPath(); g.moveTo(12, -5); g.lineTo(21, 0); g.lineTo(12, 5); g.fill(); } g.restore();
        }
      }
    },
  };
}

/* ================= PASSAREX ================= */
export function criaPassarex() {
  const IMG = window.PX_IMG, U = .22 * 700 / 504, peca = (f, w = 300, h = 504) => { const c = tela(w, h), x = c.getContext('2d'); f(x); return c; }, poli = (x, p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); };
  const AE = [[50, 208], [63, 236], [63, 268], [52, 302], [43, 334], [36, 342], [29, 367], [20, 364], [6, 326], [0, 296], [0, 262], [14, 226], [34, 200]], AD = [[250, 208], [239, 236], [239, 258], [250, 302], [261, 336], [274, 358], [284, 352], [300, 316], [300, 268], [292, 242], [276, 212], [264, 200]];
  const rosto = x => { x.beginPath(); x.rect(0, 0, 300, 122); x.ellipse(150, 114, 74, 59, 0, 0, 7); };
  const cab = peca(x => { rosto(x); x.clip(); x.drawImage(IMG, 0, 0); });
  const asa = p => peca(x => { poli(x, p); x.clip(); x.drawImage(IMG, 0, 0); }), aE = asa(AE), aD = asa(AD);
  const corpo = peca(x => {
    x.save(); x.beginPath(); x.rect(0, 122, 300, 296); x.clip(); x.drawImage(IMG, 0, 0); x.globalCompositeOperation = 'destination-out'; poli(x, AE); x.fill(); poli(x, AD); x.fill(); x.fillRect(0, 205, 39, 160); x.fillRect(261, 205, 39, 160); x.globalCompositeOperation = 'source-atop';
    x.fillStyle = '#6a4738'; x.beginPath(); x.ellipse(150, 114, 77, 62, 0, 0, 7); x.fill(); x.fillStyle = '#8a6450'; for (let i = 0; i < 26; i++) x.fillRect(80 + (i * 37) % 140, 128 + (i * 23) % 42, 9, 4); x.restore();
  });
  const perna = (a, b) => peca(x => { x.beginPath(); x.rect(a, 400, b - a, 104); x.clip(); x.drawImage(IMG, 0, 0); }), pE = perna(55, 151), pD = perna(151, 246);
  const V1 = window.PX_ANTIGO ? window.pxAntigoPecas() : null;   // modo clássico: as mesmas poses com o desenho das primeiras versões
  const PW = 460, PH = 480, OX = 230, OY = 420, pal = tela(PW, PH), p = pal.getContext('2d'), aux = tela(PW, PH), ax = aux.getContext('2d');
  // rosto: apaga os olhos do desenho com a pele da testa e pinta a expressão da vez
  function cara(g, e, o) {
    const t = o.t, lx = o.olhaX || 0, ly = o.olhaY || 0, sil = o.sil;
    if (V1 && e === 'neutro') e = t % 3.4 < .13 ? 'dor' : 'calmo';
    if (!sil && !V1) {
      if (e === 'neutro') { if (t % 3.4 < .13) { g.drawImage(IMG, 105, 54, 92, 18, 104, 88, 94, 20); g.fillStyle = '#3a2228'; g.fillRect(109, 99, 24, 4); g.fillRect(171, 99, 24, 4); } }
      else g.drawImage(IMG, 108, 52, 84, 20, 102, 74, 98, 36);
      if (e !== 'neutro') g.drawImage(IMG, 118, 108, 64, 12, 126, 141, 50, 15);
    }
    if (e === 'neutro' && !sil) return;
    const br = sil ? '#e9d7a8' : '#160c12', E2 = [[121, -1], [182, 1]];
    for (const [ex, s] of E2) {
      const x = ex + lx * 4, y = 98 + ly * 3;
      if (e === 'dor' || e === 'ko') { g.strokeStyle = br; g.lineWidth = 5; g.beginPath(); if (e === 'ko') { g.moveTo(x - 9, y - 8); g.lineTo(x + 9, y + 8); g.moveTo(x + 9, y - 8); g.lineTo(x - 9, y + 8); } else { g.moveTo(x - 10 * -s, y - 8); g.lineTo(x + 8 * -s, y); g.lineTo(x - 10 * -s, y + 8); } g.stroke(); }
      else if (e === 'tonto') { g.strokeStyle = br; g.lineWidth = 3.4; g.beginPath(); for (let a = 0; a < 12; a += .4) { const r = a * .95; g.lineTo(x + C(a + t * 9 * s) * r, y + S(a + t * 9 * s) * r); } g.stroke(); }
      else {
        const ab = e === 'grito' || e === 'susto' ? 1.35 : e === 'foco' ? .5 : e === 'assobio' ? .75 : .9;
        if (!sil && ab > 1) { g.fillStyle = '#e8dccc'; g.beginPath(); g.ellipse(x, y, 14, 13, 0, 0, 7); g.fill(); }
        g.fillStyle = br; g.beginPath(); g.ellipse(x + lx * 2, y, 11 * (ab > 1 ? .62 : 1), 9 * ab * (ab > 1 ? .62 : 1), 0, 0, 7); g.fill(); if (!sil) { g.fillStyle = '#ffd9a0'; g.fillRect(x - 4 + lx * 3, y - 4 * ab, 4, 4); }
      }
      if (e !== 'ko' && e !== 'tonto') { const q = { bravo: 9, foco: 8, grito: 10, dor: -6, susto: -7, assobio: -3 }[e] ?? 0, alto = e === 'susto' || e === 'assobio' ? -8 : e === 'foco' ? 5 : 0; g.strokeStyle = sil ? '#e9d7a8' : '#3a2228'; g.lineWidth = sil ? 3 : 7; g.lineCap = 'butt'; g.beginPath(); g.moveTo(ex - s * 17, 80 + alto + q * .9); g.lineTo(ex + s * 17, 80 + alto - q * .7); if (!sil || q > 5) g.stroke(); }
    }
    const M = (rx, ry, y = 149) => { g.fillStyle = sil ? '#c8302c' : '#3a0f18'; g.beginPath(); g.ellipse(151, y, rx, ry, 0, 0, 7); g.fill(); };
    if (e === 'assobio') { M(8, 9 + S(t * 30) * 1.5, 150); if (!sil) { g.strokeStyle = '#7a4a40'; g.lineWidth = 4; g.stroke(); g.fillStyle = 'rgba(200,90,80,.35)'; for (const x of [102, 200]) { g.beginPath(); g.ellipse(x, 134, 15, 11, 0, 0, 7); g.fill(); } } }
    else if (e === 'grito') { M(20, 14 + S(t * 26) * 2, 151); if (!sil) { g.fillStyle = '#c86a6a'; g.beginPath(); g.ellipse(151, 158, 11, 5, 0, 0, 7); g.fill(); } }
    else if (e === 'susto' || e === 'tonto') M(8, 7); else if (!sil) { g.strokeStyle = '#4a2028'; g.lineWidth = 5; g.beginPath(); if (e === 'bravo' || e === 'foco') { g.moveTo(134, 153); g.quadraticCurveTo(151, 143, 168, 153); } else { g.moveTo(136, 150); g.lineTo(144, 145); g.lineTo(152, 151); g.lineTo(160, 145); g.lineTo(168, 150); } g.stroke(); }
  }
  // o rosto antigo é menor e mais alto: a mesma expressão, encolhida até os olhos dele
  const rosto1 = (g, e, o) => { if (!V1) return cara(g, e, o); g.save(); g.translate(154, 75); g.scale(.72, .72); g.translate(-151.5, -98); cara(g, e, o); g.restore(); };
  // o: asaE/asaD (0 fechada, 1 aberta, 2 para o alto) · pE/pD (ângulo) · encolhe (pernas no voo) · cab { r, x, y } · semCabeca
  function monta(o) {
    const t = o.t, resp = S(t * 2.2) * .012, puff = o.puff || 0, sil = o.sil; p.setTransform(1, 0, 0, 1, 0, 0); p.clearRect(0, 0, PW, PH); p.translate(OX, OY); p.scale(2 * U, 2 * U); p.translate(-150, -504 + (o.sobe || 0)); p.imageSmoothingEnabled = true;
    const gira = (img, x, y, a, dx = 0, dy = 0, sx = 1, sy = 1) => { p.save(); p.translate(x + dx, y + dy); p.rotate(a); p.scale(sx, sy); p.drawImage(img, -x, -y); p.restore(); };
    const en = 1 - (o.encolhe || 0) * .45; gira(V1 ? V1.pE : pE, V1 ? 123 : 111, V1 ? 372 : 408, o.pE || 0, 0, o.dE || 0, 1, en); gira(V1 ? V1.pD : pD, V1 ? 177 : 192, V1 ? 372 : 408, o.pD || 0, 0, o.dD || 0, 1, en);
    p.save(); p.translate(150, 410); p.scale(1 + puff * .07 - resp, 1 + puff * .05 + resp); p.rotate(o.torce || 0); p.translate(-150, -410);
    // penas compridas que só aparecem com a asa aberta, depois a asa do desenho
    for (const [img, x, s, ab] of [[V1 ? V1.aE : aE, V1 ? 84 : 43, 1, o.asaE || 0], [V1 ? V1.aD : aD, V1 ? 216 : 257, -1, o.asaD || 0]]) {
      const a = s * ab * 1.32; if (ab > .25) { p.save(); p.translate(x, 214); p.rotate(a); for (let i = 0; i < 6; i++) { const l = lim((ab - .25) * 2, 0, 1) * (120 - Math.abs(i - 2) * 13), r = s * (i - 1.5) * .17; p.save(); p.translate(s * (4 - i * 5), 92 + i * 4); p.rotate(r); p.fillStyle = '#150c12'; p.beginPath(); p.ellipse(0, l * .5, 13, l * .56, 0, 0, 7); p.fill(); p.fillStyle = V1 ? (i % 2 ? '#3a3242' : '#4e4358') : i % 2 ? '#4a3028' : '#5e4034'; p.beginPath(); p.ellipse(0, l * .5, 9.5, l * .52, 0, 0, 7); p.fill(); p.restore(); } p.restore(); }
      o['_' + s] = [img, x, a];
    }
    if (V1) p.drawImage(V1.corpo, 0, 0); else { p.fillStyle = '#120a10'; p.beginPath(); p.ellipse(150, 284, 116, 134, 0, 0, 7); p.fill(); p.fillStyle = '#5a3c30'; p.beginPath(); p.ellipse(150, 283, 110, 128, 0, 0, 7); p.fill(); p.drawImage(corpo, 0, 0); }
    for (const k of ['_1', '_-1']) { const [img, x, a] = o[k]; gira(img, x, 212, a); }
    if (!o.semCabeca) { const c = o.cab || {}; p.save(); p.translate(150 + (c.x || 0), 168 + (c.y || 0)); p.rotate(c.r || 0); p.translate(-150, -168); p.drawImage(V1 ? V1.cab : cab, 0, 0); if (!sil) rosto1(p, o.expr || 'neutro', o); p.restore(); }
    p.restore();
    if (sil) {   // fase 3: o vulto, com um fio de luz roxa em volta e só os olhos e a boca acesos
      ax.setTransform(1, 0, 0, 1, 0, 0); ax.clearRect(0, 0, PW, PH); ax.globalCompositeOperation = 'source-over'; ax.drawImage(pal, 0, 0); ax.globalCompositeOperation = 'source-in'; ax.fillStyle = sil === 2 ? '#3a3448' : '#0b080d'; ax.fillRect(0, 0, PW, PH);
      p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-in'; p.fillStyle = sil === 2 ? '#8a80a8' : '#7a4a9a'; p.fillRect(0, 0, PW, PH); p.globalCompositeOperation = 'source-over'; p.drawImage(aux, 1, 2); p.drawImage(aux, -1, 2);
      if (!o.semCabeca) { const c = o.cab || {}; p.translate(OX, OY); p.scale(2 * U, 2 * U); p.translate(c.x || 0, -336 + (c.y || 0) + (o.sobe || 0)); p.rotate(c.r || 0); p.translate(-150, -168); rosto1(p, o.expr === 'neutro' || !o.expr ? 'foco' : o.expr, o); }
    }
    if (o.flash) { p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-atop'; p.fillStyle = 'rgba(255,255,255,.62)'; p.fillRect(0, 0, PW, PH); p.globalCompositeOperation = 'source-over'; }
    return pal;
  }
  return {
    desenha(g, x, y, o) { const c = monta(o); g.save(); g.translate(x, y); if (o.dir > 0) g.scale(-1, 1); if (o.alfa !== undefined) g.globalAlpha = o.alfa; g.rotate(o.lean || 0); if (o.ex) g.scale(o.ex, o.ey); g.drawImage(c, -OX / 2, -OY / 2, PW / 2, PH / 2); g.restore(); },
    // a bicada: o pescoço estica e a cabeça de verdade vai na ponta, com o bico de fora (g já virado: ele olha para -x)
    bica(g, de, ate, o) {
      const sil = o.sil; g.lineCap = 'round'; for (const [c, w] of [['#120a10', 17], [sil ? '#0b080d' : '#5a3c30', 13], [sil ? '#1a1220' : '#8a6450', 5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(de.x, de.y); g.quadraticCurveTo((de.x + ate.x) / 2 - 10, Math.min(de.y, ate.y) - 14, ate.x + 26, ate.y); g.stroke(); }
      g.lineCap = 'butt'; g.save(); g.translate(ate.x + 24, ate.y + 1); g.rotate(-.12 + S(o.t * 40) * .04); g.scale(U * .62, U * .62); g.translate(-150, V1 ? -96 : -138); g.drawImage(V1 ? V1.cab : cab, 0, 0); if (sil) { g.globalCompositeOperation = 'source-over'; g.fillStyle = '#0b080d'; g.beginPath(); g.ellipse(150, V1 ? 70 : 88, 80, V1 ? 76 : 88, 0, 0, 7); g.fill(); } rosto1(g, 'grito', o); g.restore();
      g.fillStyle = '#120a10'; g.beginPath(); g.moveTo(ate.x + 17, ate.y - 8); g.lineTo(ate.x - 9, ate.y); g.lineTo(ate.x + 17, ate.y + 8); g.fill(); g.fillStyle = '#f0a040'; g.beginPath(); g.moveTo(ate.x + 16, ate.y - 6); g.lineTo(ate.x - 6, ate.y); g.lineTo(ate.x + 16, ate.y - .5); g.fill(); g.fillStyle = '#c8741c'; g.beginPath(); g.moveTo(ate.x + 16, ate.y + 6); g.lineTo(ate.x - 3, ate.y + 1); g.lineTo(ate.x + 16, ate.y + .5); g.fill();
    },
  };
}

/* ================= traço dos desenhos do Clubex ================= */
function traco(g) {
  const T = {
    path(p, f = true) { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (f) g.closePath(); },
    forma(p, c, w = 11) { T.path(p); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.lineJoin = 'round'; g.stroke(); } },
    elip(x, y, rx, ry, c, w = 6, r = 0) { g.beginPath(); g.ellipse(x, y, rx, ry, r, 0, 7); g.fillStyle = c; g.fill(); if (w) { g.lineWidth = w; g.strokeStyle = INK; g.stroke(); } },
    linha(p, w, c = INK) { g.lineCap = g.lineJoin = 'round'; T.path(p, false); g.strokeStyle = c; g.lineWidth = w; g.stroke(); },
    membro(p, c, w) { T.linha(p, w + 20); T.linha(p, w, c); }, ponto(x, y, r, c = INK) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = c; g.fill(); },
  }; return T;
}
// pinta a marionete numa folha à parte, para o clarão do dano pegar só o desenho
function folha(PW, PH, OX, OY, esc, pinta) {
  const pal = tela(PW, PH), p = pal.getContext('2d'), T = traco(p);
  return (g, x, y, o) => { p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-over'; p.clearRect(0, 0, PW, PH); p.translate(OX, OY); p.scale(esc * 2, esc * 2); p.save(); pinta(p, T, o); p.restore(); if (o.flash) { p.setTransform(1, 0, 0, 1, 0, 0); p.globalCompositeOperation = 'source-atop'; p.fillStyle = 'rgba(255,255,255,.62)'; p.fillRect(0, 0, PW, PH); }
    g.save(); g.translate(x, y); if (o.dir < 0) g.scale(-1, 1); g.rotate((o.lean || 0)); if (o.ex) g.scale(o.ex, o.ey); g.drawImage(pal, -OX / 2, -OY / 2, PW / 2, PH / 2); g.restore(); };
}

/* ================= COLOMBO (olha para a direita; dir = -1 vira) ================= */
const CC = { casaco: '#2e6b4f', escuro: '#245640', gola: '#f1efe6', chapeu: '#2b2230', calca: '#3b3f52', bota: '#4a3426', pele: '#f5c9a0', cabelo: '#6b4a35', latao: '#c9a24a' };
export function criaColombo() {
  const desenha = folha(520, 480, 220, 440, .215, (g, T, o) => {
    const t = o.t, br = S(t * 1.8) * 4, w = o.vento || 0, a = o.anda || 0, f = o.fase || 0;
    // pernas: dobra o joelho ao andar, abre a base na estocada
    [-1, 1].forEach((s, i) => { const q = S(f + i * PI) * a, k = Math.max(0, C(f + i * PI)) * a, ab = (o.base || 0) * s, jx = s * 34 + q * 60 + ab * 60, px = s * 38 + q * 105 + ab * 125, py = -18 - k * 62; T.membro([[s * 30, -240], [jx + k * 26, -130 - k * 22], [px, py]], CC.calca, 30); T.elip(px + 12, py + 4, 38, 17, CC.bota, 10); });
    g.translate(0, br * .4); g.save(); g.translate(0, -220); g.rotate(o.torso || 0); g.translate(0, 220);
    const braco = (ox, oy, an, co, atras) => { g.save(); g.translate(ox, oy); g.rotate(-an); T.membro([[0, 0], [0, 84]], atras ? CC.escuro : CC.casaco, 26); g.translate(0, 84); g.rotate(-co); T.membro([[0, 0], [0, 74]], atras ? CC.escuro : CC.casaco, 24); T.elip(0, 86, 16, 16, CC.pele, 7); return () => g.restore(); };
    braco(-78, -448, o.braco2 ?? (-.25 + S(t * 1.8) * .05), o.cotov2 ?? .35, true)();
    // casaco comprido: a barra balança com o vento e com o passo
    const b1 = S(t * 2.4) * 5 + w * 60 + S(f) * a * 14; T.forma([[-92, -478], [-58, -508], [58, -508], [92, -478], [104, -400], [110, -300], [118 - b1, -196], [40 - b1 * 1.2, -186], [0 - b1 * .6, -200], [-50 - b1 * 1.2, -184], [-124 - b1 * 1.6, -196], [-112 - b1 * .4, -300], [-104, -400]], CC.casaco, 12);
    g.fillStyle = 'rgba(0,20,10,.28)'; g.beginPath(); g.moveTo(40, -500); g.lineTo(92, -478); g.lineTo(104, -400); g.lineTo(110, -300); g.lineTo(114 - b1, -200); g.lineTo(60 - b1, -200); g.fill(); T.linha([[0, -470], [-b1 * .5, -212]], 6); [-420, -370, -320].forEach(y => T.ponto(16, y, 7, CC.latao)); T.forma([[-60, -506], [60, -506], [34, -466], [0, -480], [-34, -466]], CC.gola, 9);
    // cabeça
    g.save(); g.translate(0, -510); g.rotate(o.cabeca || 0); g.translate(0, 510 + br * .3); const e = o.expr || 'neutro', hy = -600;
    T.forma([[-104, hy - 20], [-110 - w * 20, hy + 40], [-86, hy + 30], [-88, hy - 40]], CC.cabelo, 9); T.forma([[104, hy - 20], [110 - w * 10, hy + 40], [86, hy + 30], [88, hy - 40]], CC.cabelo, 9); T.elip(0, hy, 100, 96, CC.pele, 12);
    for (const s of [-1, 1]) { const x = s * 28 + 16, y = hy + 4;
      if (e === 'ko') { T.linha([[x - 12, y - 10], [x + 12, y + 12]], 7); T.linha([[x + 12, y - 10], [x - 12, y + 12]], 7); } else if (e === 'dor') T.linha([[x - 14 * s, y - 10], [x + 8 * s, y + 1], [x - 14 * s, y + 12]], 7);
      else if (e === 'tonto') { g.beginPath(); for (let a = 0; a < 11; a += .5) g.lineTo(x + C(a + t * 8) * a * 1.4, y + S(a + t * 8) * a * 1.4); g.lineWidth = 5; g.strokeStyle = INK; g.stroke(); }
      else if (o.luneta && s > 0) T.linha([[x - 14, y], [x + 14, y]], 7);
      else if (t % 3.3 < .12) T.linha([[x - 15, y + 2], [x, y + 7], [x + 15, y + 2]], 7);
      else { const ab = e === 'bravo' ? 13 : e === 'grito' || e === 'susto' ? 20 : 17; T.elip(x, y, 14, ab, '#fff', 6); T.ponto(x + 4 + (o.olhaX || 0) * 4, y + 4 + (o.olhaY || 0) * 5, 7.5); if (e === 'neutro' || e === 'riso') { g.save(); g.beginPath(); g.ellipse(x, y, 14, 17, 0, 0, 7); g.clip(); g.fillStyle = CC.pele; g.fillRect(x - 16, y - 22, 32, 16); g.restore(); T.linha([[x - 15, y - 5], [x + 15, y - 5]], 6); } }
      const q = { bravo: 11, grito: 9, susto: -10, dor: -8 }[e] ?? 0; T.linha([[x - 16 * s, hy - 30 + (q < 0 ? -8 : 0) + q * .8], [x + 16 * s, hy - 32 + (q < 0 ? -8 : 0) - q * .8]], 8); }
    if (e === 'grito') { T.elip(22, hy + 52, 20, 17 + S(t * 24) * 3, '#5a1e28', 7); g.fillStyle = '#fff'; g.fillRect(8, hy + 38, 28, 6); } else if (e === 'susto' || e === 'tonto') T.elip(22, hy + 52, 10, 12, '#5a1e28', 6); else if (e === 'riso') { T.forma([[-4, hy + 42], [48, hy + 38], [30, hy + 66], [8, hy + 64]], '#5a1e28', 6); } else T.linha(e === 'bravo' || e === 'dor' ? [[2, hy + 58], [20, hy + 48], [42, hy + 56]] : [[2, hy + 48], [20, hy + 57], [42, hy + 45]], 7);
    T.linha([[6, hy + 30], [22, hy + 36], [38, hy + 28]], 9, CC.cabelo);
    g.save(); g.translate(0, hy - 62 - (o.chapeu || 0)); g.rotate((o.chapeu || 0) * .004 - w * .05); T.elip(0, -6, 150, 30, CC.chapeu, 11); T.forma([[-84, -10], [-86, -44], [-62, -84], [-20, -96], [30, -96], [66, -82], [86, -44], [84, -10]], CC.chapeu, 11); g.fillStyle = CC.latao; g.fillRect(-80, -24, 160, 11); T.forma([[-60, -20], [-120 - w * 40, -96 + S(t * 3) * 8], [-96 - w * 30, -126], [-46, -70]], '#c8302c', 8); g.restore(); g.restore();
    // o braço da frente leva a espada, a luneta ou aponta para a caravela
    const fecha = braco(80, -448, o.braco ?? (.35 + S(t * 1.8 + 1) * .06), o.cotov ?? .5);
    if (o.item === 'espada') { g.translate(0, 88); T.forma([[-26, -8], [26, -8], [26, 6], [-26, 6]], CC.latao, 7); T.forma([[-9, 8], [9, 8], [6, 230], [0, 262], [-6, 230]], '#e8ecf4', 7); g.fillStyle = '#9aa0b0'; g.fillRect(0, 12, 4, 214); }
    if (o.item === 'aponta') T.membro([[0, 88], [0, 112]], CC.pele, 6);
    fecha(); if (o.luneta) { g.save(); g.translate(44, hy + 4 + br * .3); g.rotate(-.12 + S(t * 3) * .06); T.forma([[-6, -11], [58, -14], [58, 14], [-6, 11]], CC.latao, 8); T.forma([[56, -19], [122, -22], [122, 22], [56, 19]], '#a8842f', 8); g.fillStyle = '#bfe8ff'; g.fillRect(116, -16, 7, 32); g.restore(); }
    g.restore();
  });
  return { desenha };
}

/* ================= RATABRUMGA (olha para a direita) ================= */
export function criaRataArte() {
  const Gr = '#4E4A4C', GL = '#6E6866', PK = '#C98A8E';
  const desenha = folha(400, 330, 200, 285, .56, (g, T, o) => {
    const t = o.t, c = o.corre || 0, f = o.fase || 0, e = o.expr || 'neutro', b = o.boca || 0, er = o.ergue || 0, cav = o.cava || 0;
    const rb = S(t * (c ? 14 : 3)) * (c ? 8 : 10); if (!o.semRabo) { for (const [w, k] of [[11, INK], [5, '#B07A80']]) { g.beginPath(); g.moveTo(-56, -26); g.bezierCurveTo(-96, -16 - c * 22, -122 + rb * .4, -50 + rb, -98 + rb, -76 + (c ? 22 : 0)); g.lineCap = 'round'; g.lineWidth = w; g.strokeStyle = k; g.stroke(); } }
    const pata = (x, y, fs, atras) => { const q = S(f + fs) * c, k = Math.max(0, C(f + fs)) * c; T.linha([[x, y], [x + q * 13 + k * 3, -9 - k * 6], [x + q * 21, -2 - k * 12]], 12); T.linha([[x, y], [x + q * 13 + k * 3, -9 - k * 6], [x + q * 21, -2 - k * 12]], 6.5, atras ? '#423e42' : Gr); T.elip(x + q * 21 + 4, -2 - k * 12, 6, 3, PK, 2.5); };
    pata(-24, -18, 2.4, true); pata(-40, -20, 0); g.save(); g.translate(-34, -18); g.rotate(-er * .75 + (c ? S(f) * .07 : 0) + cav * .16); g.translate(34, 18);
    if (!cav && er < .3) { pata(16, -18, 2.8 + PI, true); pata(34, -20, PI); } else for (const [x, s] of [[14, 0], [32, 1.6]]) { const q = S(t * (cav ? 32 : 9) + s); T.linha([[x, -24], [x + 14 + q * 5, -14 - q * 7 - er * 8]], 11); T.linha([[x, -24], [x + 14 + q * 5, -14 - q * 7 - er * 8]], 6, Gr); T.elip(x + 16 + q * 5, -13 - q * 7 - er * 8, 5, 4, PK, 2); }
    const rs = S(t * 3.4) * 1.2; T.elip(-8, -40, 56 + rs, 34 - rs * .4 + (o.gorda || 0), Gr, 6); T.elip(-12, -30, 34, 14, GL, 0); g.strokeStyle = '#3c383b'; g.lineWidth = 2.5; for (let i = 0; i < 6; i++) { const x = -48 + i * 13; g.beginPath(); g.moveTo(x, -62 - S(i / 5 * PI) * 6); g.lineTo(x - 6, -55 - S(i / 5 * PI) * 6); g.stroke(); }
    if (o.arremessa !== undefined) { const a = -2.6 + o.arremessa * 3.2; g.save(); g.translate(26, -34); g.rotate(a); T.linha([[0, 0], [26, 0]], 12); T.linha([[0, 0], [26, 0]], 6.5, Gr); T.elip(29, 0, 6, 5, PK, 2.5); if (o.arremessa < .6) { T.forma([[28, -14], [46, 4], [26, 8]], '#f2c030', 3); T.ponto(34, 0, 2, '#a87c10'); } g.restore(); }
    // cabeça: orelhas, mandíbula que abre de verdade, dentões, bigode e olho com expressão
    g.save(); g.translate(28, -50); g.rotate((o.cabeca || 0) + S(t * 2.1) * .04 - b * .22); g.translate(-28, 50);
    const or = e === 'bravo' ? -.5 : S(t * 1.7) > .93 ? .3 : 0; for (const [x, k] of [[18, '#6b5658'], [31, '#8A6E70']]) { g.save(); g.translate(x, -70); g.rotate(or); T.elip(0, -14, 13, 16, k, 5); T.elip(1, -13, 7, 10, '#b08a8c', 0); g.restore(); }
    if (b > .05) { g.save(); g.translate(48, -46); g.rotate(b * .62); T.forma([[-8, -4], [38, -4], [30, 9], [0, 13]], '#5a2028', 4.5); T.elip(16, 2, 14, 4, '#d86a78', 0); g.fillStyle = '#f4ecd0'; g.fillRect(27, -9, 6, 8); g.restore(); }
    T.elip(44, -56, 30, 24, Gr, 6); T.forma([[62, -68], [94, -54], [62, -43]], Gr, 5); g.fillStyle = Gr; g.fillRect(52, -64, 14, 18); g.fillStyle = '#f4ecd0'; g.strokeStyle = INK; g.lineWidth = 2; for (const x of [78, 84]) { g.fillRect(x, -49, 5, 9 + b * 5); g.strokeRect(x, -49, 5, 9 + b * 5); } T.ponto(94, -54, 7); T.ponto(94, -55, 5, PK);
    const bi = S(t * 12) * 2; for (const [a, d] of [[-60 + bi, 102], [-46 - bi, 104], [-54, 107]]) T.linha([[80, -52], [d, a]], 1.6, '#cfc7c8');
    if (e === 'ko') { T.linha([[45, -69], [58, -56]], 4); T.linha([[58, -69], [45, -56]], 4); } else if (e === 'dor') T.linha([[45, -69], [57, -62], [45, -56]], 4); else if (e === 'tonto') { g.beginPath(); for (let a = 0; a < 10; a += .5) g.lineTo(51 + C(a + t * 9) * a, -62 + S(a + t * 9) * a); g.lineWidth = 2.4; g.strokeStyle = '#fff'; g.stroke(); }
    else { if (o.brilha) T.ponto(52, -62, 14 + S(t * 9) * 3, 'rgba(255,90,60,.35)'); else T.ponto(52, -62, 11 + S(t * 4) * 1.5, 'rgba(255,255,255,.22)'); T.elip(52, -62, 8, e === 'bravo' ? 6 : e === 'guloso' ? 9 : 7.5, e === 'guloso' ? '#fff0a0' : '#fff', 3); T.ponto(54 + (o.olhaX || 0) * 2, -61 + (o.olhaY || 0) * 2, e === 'guloso' ? 4.2 : 3); if (e === 'bravo') T.linha([[42, -74], [62, -66]], 5); if (t % 2.9 < .1) T.elip(52, -62, 8, 7, Gr, 0); }
    if (o.boquinha) { T.elip(64, -40, 11, 8, '#f2c030', 3); } g.restore(); g.restore();
  });
  return { desenha };
}
