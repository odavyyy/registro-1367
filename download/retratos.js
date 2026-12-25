// Retratos em pixel art para a caixa de diálogo (v2.18).
// Cada retrato sai do PRÓPRIO desenho do personagem que já existe no jogo (SVG do elenco do Clubex, o Passarex,
// o Tonho/Colombo em canvas, o padre...): recorta a cabeça, reduz pra 48x48 e desenha ampliado sem suavizar.
// Assim o retrato muda sozinho quando o desenho do personagem muda, e não existe imagem nova pra manter.
//
// Pra um NPC novo ganhar retrato:
//   1. se ele é do elenco (window.CLUBEX): acrescente o nome em FALANTES abaixo (nome na conversa → desenho);
//   2. se ele é desenhado na própria fase (canvas): E.retrato.registra('NOME NA CONVERSA', canvas, { recorte })
//      na hora de montar a fase (veja o padre em centro.js).
// Falantes sem desenho (placas, cartazes, o arquivo) ganham um ícone.
import { desenhaCida } from './fases/aliados.js';
export function instalarRetratos(E) {
  const LADO = 48;   // resolução do retrato (pixels "de verdade"); a tela amplia sem suavizar
  // recorte da cabeça: cx = centro (0..1 da largura do desenho), topo (0..1 da altura), lado (0..1 da largura)
  // ajustados olhando os retratos lado a lado (ferramenta: ?retratos na URL)
  const RECORTE = {
    mago: { cx: .44, topo: .0, lado: .78 }, macaco: { cx: .5, topo: .02, lado: .92 }, passaroEsferas: { cx: .5, topo: .02, lado: .62 },
    serjao: { cx: .5, topo: .0, lado: .72 }, rosengo: { cx: .62, topo: .0, lado: .9 }, rosengoSem: { cx: .64, topo: .0, lado: .86 }, larenjo: { cx: .55, topo: .06, lado: .56 },
    acerolito: { cx: .5, topo: .0, lado: 1 }, homemDistinto: { cx: .5, topo: .0, lado: .82 }, ratabrumga: { cx: .5, topo: 0, lado: 1 },
    douradex: { cx: .5, topo: .02, lado: .56 }, passarex: { cx: .5, topo: .0, lado: .66 }, orelha: { cx: .3, topo: 0, lado: .62 },
    ted: { cx: .5, topo: .0, lado: 1 }, bicho: { cx: .5, topo: .0, lado: .72 }, uperFleguis: { cx: .5, topo: .0, lado: .7 },
    _figura: { cx: .5, topo: .0, lado: 1 }, _canvas: { cx: .5, topo: .0, lado: 1 }, voce: { cx: .5, topo: .0, lado: 1 },
  };
  // nome na conversa → de onde vem o desenho. Regex pra pegar variações ("ACEROLITO VIGIA", "ACEROLITINHO"...)
  const FALANTES = [
    [/^MAGO$/, 'mago', '#c8a0ff'], [/^MACACO/, 'macaco', '#e8b070'], [/^PÁSSARO DAS ESFERAS|^PÁSSARO$/, 'passaroEsferas', '#9fd8ff'],
    [/^SERJÃO/, 'serjao', '#ffb070'], [/^EL ROSENGO|^ROSENGO/, 'rosengo', '#ff8fb1'], [/^EL LARENJO|^LARENJO/, 'larenjo', '#ffa94a'],
    [/^DONA CIDA/, 'cida', '#f0a8c8'], [/^CEROLINO/, 'acerolito', '#c8a0ff'],
    [/^ACEROLIT|^MAGNIFIC CEROLITOS|^DONA |^SEU |^VÓ |^TIO /, 'acerolito', '#ffd23a'], [/^HOMEM-DISTINTO/, 'homemDistinto', '#ffe9a8'],
    [/^RATABRUMGA/, 'ratabrumga', '#c8c8c8'], [/^DOURADEX/, 'douradex', '#ffd23a'], [/^PASSAREX/, 'passarex', '#ff6f5e'],
    [/^ORELHA/, 'orelha', '#e8b070'], [/^TED$/, 'ted', '#e8b070'], [/^MARIVALDA$/, 'marivalda', '#e8e1d5'], [/^BICHO QUE SABE/, 'bicho', '#9fe3aa'],
    [/^UPER/, 'uperFleguis', '#9fd8ff'], [/^TONHO/, 'fig:drawTonho', '#9fd8ff'], [/^COLOMBO/, 'fig:drawColombo', '#9fe3aa'],
    [/^VOCÊ$|^VOCE$/, 'voce', '#9fd8ff'], [/^PÁSSARO COCÔ/, 'coco', '#d8a070'],
  ];
  // ícones pra quem não é gente: placas, cartazes, o arquivo, o jornal
  const ICONES = [
    [/^PLACA|^MONUMENTO|^MEMORIAL|^LOJA|^PADARIA|^MERCEARIA|^LOCADORA|^SORVETERIA|^ÓTICA|^FARMÁCIA|^BAR |^CORREIOS|^PAPELARIA|^SAPATARIA|^BARBEARIA|^LOTERIA|^LAN HOUSE|^MERCADINHO|^FOTO |^BRINQUEDOS|^VIVO|^ESPETINHO/, 'placa'],
    [/^CARTAZ|^O NAVIRAIENSE|^EXTRA|^BOLETIM|^FOLHA|^RESPOSTA|^PERGUNTA|^DIÁRIO|^BILHETE|^CADERNO|^RECEITA|^QUADRO/, 'papel'],
    [/^ARQUIVO|^PERSONAGENS|^DESENVOLVIMENTO|^NARRADOR/, 'fita'],
    [/^RÁDIO|^VOZ/, 'radio'],
  ];
  const cache = new Map(), registrados = new Map();
  const novo = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  // recorta a cabeça e reduz: primeiro a caixa do desenho (onde tem tinta), depois o quadrado da cabeça
  function pixeliza(src, rc, fundo) {
    const W = src.width || src.naturalWidth, H = src.height || src.naturalHeight;
    if (!W || !H) return null;
    const tmp = novo(W, H), tg = tmp.getContext('2d'); tg.drawImage(src, 0, 0, W, H);
    let x0 = W, x1 = 0, y0 = H, y1 = 0;
    try {
      const d = tg.getImageData(0, 0, W, H).data;
      for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    } catch (e) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
    if (x1 <= x0) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
    const bw = x1 - x0, bh = y1 - y0, lado = Math.min(bw * rc.lado, bh), cx = x0 + bw * rc.cx, top = y0 + bh * rc.topo;
    const out = novo(LADO, LADO), g = out.getContext('2d');
    // passo 1: reduz suavizando (pega a cor média de cada "pixel grande")
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(tmp, cx - lado / 2, top - lado * .04, lado, lado, 0, 0, LADO, LADO);
    // passo 2: cor de pixel art de verdade: transparência dura, poucas cores e contorno escuro de 1 pixel
    const im = g.getImageData(0, 0, LADO, LADO), p = im.data, a = new Uint8Array(LADO * LADO);
    for (let i = 0; i < LADO * LADO; i++) {
      const k = i * 4, al = p[k + 3];
      if (al < 110) { p[k + 3] = 0; continue; }
      a[i] = 1; p[k + 3] = 255;
      for (let c = 0; c < 3; c++) p[k + c] = Math.min(255, (p[k + c] >> 4) * 17);
    }
    for (let y = 0; y < LADO; y++) for (let x = 0; x < LADO; x++) {
      const i = y * LADO + x; if (a[i]) continue;
      if ((x > 0 && a[i - 1]) || (x < LADO - 1 && a[i + 1]) || (y > 0 && a[i - LADO]) || (y < LADO - 1 && a[i + LADO])) { const k = i * 4; p[k] = 36; p[k + 1] = 23; p[k + 2] = 38; p[k + 3] = 255; }
    }
    g.putImageData(im, 0, 0);
    if (fundo) { const f = novo(LADO, LADO), fg = f.getContext('2d'); fg.fillStyle = fundo; fg.fillRect(0, 0, LADO, LADO); fg.drawImage(out, 0, 0); return f; }
    return out;
  }
  // ícones desenhados à mão, pixel por pixel
  function icone(tipo) {
    const c = novo(LADO, LADO), g = c.getContext('2d');
    const px = (x, y, w, h, cor) => { g.fillStyle = cor; g.fillRect(x, y, w, h); };
    if (tipo === 'placa') { px(22, 28, 4, 18, '#5a3a22'); px(8, 10, 32, 20, '#241726'); px(10, 12, 28, 16, '#c8a070'); for (let i = 0; i < 3; i++) px(13, 15 + i * 4, 22 - i * 5, 2, '#5a3a22'); }
    else if (tipo === 'papel') { px(11, 6, 26, 36, '#241726'); px(13, 8, 22, 32, '#e6dcc0'); for (let i = 0; i < 6; i++) px(16, 13 + i * 4, i === 0 ? 16 : 14 - (i % 3) * 2, 2, i === 0 ? '#9b2a22' : '#6a5a48'); }
    else if (tipo === 'fita') { px(5, 13, 38, 22, '#241726'); px(7, 15, 34, 18, '#2a2630'); px(10, 17, 28, 8, '#e6dcc0'); px(13, 26, 6, 6, '#c8c8c8'); px(29, 26, 6, 6, '#c8c8c8'); px(15, 28, 2, 2, '#241726'); px(31, 28, 2, 2, '#241726'); px(12, 19, 14, 2, '#ff6f5e'); }
    else if (tipo === 'radio') { px(8, 16, 32, 22, '#241726'); px(10, 18, 28, 18, '#8a4a2a'); px(13, 21, 10, 12, '#241726'); px(27, 22, 6, 6, '#ffd23a'); px(26, 8, 2, 10, '#241726'); }
    else { px(18, 8, 12, 24, '#ffd23a'); px(18, 36, 12, 8, '#ffd23a'); }
    return c;
  }
  // o Pássaro Cocô é desenhado na floresta; o retrato usa o mesmo desenho
  function coco() {
    const c = novo(64, 72), g = c.getContext('2d');
    g.fillStyle = '#7a4a24'; g.beginPath(); g.ellipse(32, 40, 22, 22, 0, 0, 7); g.fill();
    g.beginPath(); g.ellipse(32, 18, 9, 7, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(36, 10, 5, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#a8703a'; g.beginPath(); g.ellipse(32, 46, 13, 12, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(25, 32, 6, 0, 7); g.arc(39, 32, 6, 0, 7); g.fill();
    g.fillStyle = '#1a1a1a'; g.beginPath(); g.arc(26, 33, 2.4, 0, 7); g.arc(38, 33, 2.4, 0, 7); g.fill();
    g.fillStyle = '#f0b040'; g.beginPath(); g.moveTo(28, 39); g.lineTo(36, 39); g.lineTo(32, 45); g.fill();
    return c;
  }
  function figura(fn) {
    const c = novo(470 * .5, 800 * .5), g = c.getContext('2d');
    if (!window[fn]) return null;
    g.translate(c.width * .35, c.height - 6); g.scale(.5, .5); window[fn](g, 0, {});
    return c;
  }
  const qual = quem => { for (const [re, id, cor] of FALANTES) if (re.test(quem)) return { id, cor }; for (const [re, tipo] of ICONES) if (re.test(quem)) return { icone: tipo }; return null; };

  // devolve { canvas, cor } já pronto, ou null (sem retrato: a caixa fica sem o quadro)
  function pega(quem, forca) {
    quem = String(quem || '').trim().toUpperCase();
    if (!forca && /ROSENGO/.test(quem) && E.boneComVoce && E.boneComVoce()) { const r = pega(quem, 'rosengoSem'); return r && { ...r, cor: '#ff8fb1' }; }   // o boné dele está com você
    const id = forca || quem;
    if (registrados.has(id)) return registrados.get(id);
    if (cache.has(id)) return cache.get(id);
    const q = forca ? { id: forca } : qual(quem);
    if (!q) { cache.set(id, null); return null; }
    let r = null;
    if (q.icone) r = { canvas: icone(q.icone), cor: '#ffe9a8', icone: true };
    else if (q.id === 'voce') {   // você: o seu personagem (ou a skin que estiver usando), redesenhado na hora
      const sk = E.skinCanvas && E.skinCanvas();
      if (!sk) return null;
      return { canvas: pixeliza(sk, RECORTE.voce), cor: q.cor || '#9fd8ff', vivo: true };
    } else if (q.id === 'cida') r = { canvas: pixeliza(desenhaCida(), RECORTE._canvas), cor: q.cor };   // a Dona Cida é gente, não Acerolito, em qualquer fase
    else if (q.id === 'coco') r = { canvas: pixeliza(coco(), RECORTE._canvas), cor: q.cor };
    else if (q.id.startsWith('fig:')) { const f = figura(q.id.slice(4)); r = f ? { canvas: pixeliza(f, RECORTE._figura), cor: q.cor } : null; }
    else if (window.CLUBEX && (window.CLUBEX[q.id] || q.id === 'ted' || q.id === 'marivalda' || q.id === 'passarex')) {
      const ci = E.clubImg(q.id), ok = ci.img && (ci.img.complete !== false) && (ci.img.naturalWidth || ci.img.width);
      if (!ok) { ci.ready && ci.ready.then(() => cache.delete(id)); return { canvas: icone('fita'), cor: q.cor, provisorio: true }; }
      r = { canvas: pixeliza(ci.img, RECORTE[q.id] || RECORTE._canvas), cor: q.cor };
      if (q.id === 'passarex' && !window.PX_OK) return r;   // a imagem do Passarex ainda carregando: não guarda
    }
    cache.set(id, r);
    return r;
  }
  // pré-carrega os desenhos do elenco (o SVG vira imagem de forma assíncrona)
  function aquece() { if (!window.CLUBEX) return; for (const [, id] of FALANTES) if (window.CLUBEX[id] || id === 'ted' || id === 'marivalda') { try { E.clubImg(id); } catch (e) {} } }
  setTimeout(aquece, 1500);

  E.retrato = {
    pega, LADO,
    // um NPC desenhado na própria fase: registra o canvas dele (o recorte padrão pega a cabeça)
    registra(quem, canvas, o = {}) { const r = pixeliza(canvas, Object.assign({}, RECORTE._canvas, o.recorte || {})); if (r) registrados.set(String(quem).toUpperCase(), { canvas: r, cor: o.cor || '#ffd27a' }); },
    // um falante que usa o desenho de outro ("SEU JOCA" usa o acerolito, por exemplo)
    apelido(quem, id, cor) { FALANTES.unshift([new RegExp('^' + String(quem).toUpperCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '$'), id, cor || '#ffd27a']); cache.delete(String(quem).toUpperCase()); },
    limpa() { cache.clear(); },
    RECORTE, FALANTES,
  };
}
