// OS MENUS DO CLUBEX ONLINE (v1.16.0): a votação em cartões, o convite da masmorra em dupla e quem manda em qual painel está aberto.
// Regras daqui:
//  · só um painel por vez. abrePainel() fecha o anterior, solta as teclas e o mouse e para o personagem; fechaPainel() devolve tudo. ✕, Esc, J e tocar fora fecham.
//  · a tela da votação é montada UMA vez e depois só atualizada (antes ela era refeita inteira a cada 0,6 s, e o clique que caía no meio se perdia).
//  · quem conta os votos é o anfitrião da sala (clubex.js); aqui só se mostra e se pede.
// PACTO (masmorra em dupla), mensagens du.*: quem convida é o dono e guarda o estado { id, de, para, modo, ok: { id: 1 }, t0, ate }. O outro pede (du.ac) e o dono publica (du.st).
// Os dois prontos: três segundos de contagem, ainda dá para voltar atrás, e então du.vai leva os dois juntos. Sai um, some um ou passa o tempo: du.fim. Dentro da masmorra, E.pacto.id é a chave da antessala (masmorra-rede.js).
const trad = t => window.I18N ? I18N.T(t) : t;
const el = (tag, cls, txt) => { const d = document.createElement(tag); if (cls) d.className = cls; if (txt !== undefined) d.textContent = txt; return d; };
const poe = (n, t) => { if (n.textContent !== t) n.textContent = t; }, liga = (n, c, on) => { if (n.classList.contains(c) !== !!on) n.classList.toggle(c, !!on); };

/* ---------- a capa de cada atividade: 96 x 54, no pincel ---------- */
const CAPA = (() => {
  const R = (g, c, ...a) => { g.fillStyle = c; for (let i = 0; i < a.length; i += 4) g.fillRect(a[i], a[i + 1], a[i + 2], a[i + 3]); }, B = (g, c, x, y, r, q = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, q, 0, 0, 7); g.fill(); }, P = (g, c, ...p) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.fill(); };
  const ceu = (g, a, b) => { const q = g.createLinearGradient(0, 0, 0, 54); q.addColorStop(0, a); q.addColorStop(1, b); g.fillStyle = q; g.fillRect(0, 0, 96, 54); }, gente = (g, x, y, c, h = '#f0c8a0') => { R(g, c, x - 3, y - 9, 6, 7); R(g, h, x - 2, y - 14, 5, 5); R(g, '#241726', x - 3, y - 2, 2, 4, x + 1, y - 2, 2, 4); };
  const ave = (g, x, y, k = 1) => { B(g, '#8a2230', x, y, 9 * k, 11 * k); B(g, '#c83a3a', x, y - 9 * k, 7 * k, 6 * k); for (const s of [-1, 1]) { B(g, '#fff', x + s * 3 * k, y - 10 * k, 2.4 * k); B(g, '#17101e', x + s * 3 * k, y - 10 * k, 1.1 * k); } P(g, '#ffb82a', x - 2 * k, y - 7 * k, x + 2 * k, y - 7 * k, x, y - 3 * k); }, goiaba = (g, x, y, r, c = '#8ac048') => { B(g, '#2c4a14', x, y, r + 1); B(g, c, x, y, r); B(g, '#ff9ab8', x, y, r * .5); };
  return {
    mas: g => { ceu(g, '#120a24', '#2a1440'); for (let y = 0; y < 54; y += 9) for (let x = (y / 9) % 2 ? -8 : 0; x < 96; x += 16) R(g, (x * 3 + y) % 5 < 2 ? '#3a2c5a' : '#32264e', x + 1, y + 1, 14, 7); R(g, '#0a0612', 32, 12, 32, 42); g.beginPath(); g.arc(48, 14, 16, Math.PI, 0); g.fillStyle = '#0a0612'; g.fill(); for (const x of [24, 72]) { R(g, '#6a4428', x - 1, 24, 3, 9); B(g, '#ff7a2a', x, 20, 4, 6); B(g, '#ffe08a', x, 21, 2, 3); } for (const [x, y] of [[41, 22], [55, 22]]) { B(g, '#ffe9a0', x, y, 3, 4); B(g, '#17101e', x, y, 1.2, 2); } gente(g, 40, 50, '#3cc8be'); gente(g, 56, 50, '#ff8f6a'); R(g, '#ffd94a', 34, 36, 2, 11, 61, 36, 2, 11); },
    tiro: g => { ceu(g, '#f6d8e8', '#fff0d8'); R(g, '#e8d8b8', 0, 42, 96, 12); ave(g, 24, 28, .8); ave(g, 50, 22, 1); ave(g, 76, 30, .7); g.strokeStyle = '#ff3a4a'; g.lineWidth = 2; g.beginPath(); g.arc(50, 20, 15, 0, 7); g.stroke(); R(g, '#ff3a4a', 49, 1, 2, 9, 49, 30, 2, 9, 31, 19, 9, 2, 60, 19, 9, 2); },
    race0: g => { ceu(g, '#8ab8f0', '#fff0d8'); for (const [x, y] of [[4, 44], [28, 38], [52, 32], [74, 26]]) { R(g, '#2f8a5a', x, y + 4, 18, 4); R(g, '#4ad08a', x, y, 18, 5); } gente(g, 37, 36, '#ff8f6a'); R(g, '#fff', 88, 6, 2, 20); for (let i = 0; i < 8; i++) R(g, i % 2 ? '#fff' : '#17101e', 76 + (i % 4) * 3, 6 + (i >> 2) * 3, 3, 3); },
    race2: g => { ceu(g, '#3a2a5a', '#e0705c'); for (const [x, y] of [[4, 46], [27, 34], [46, 42], [64, 26], [82, 14]]) { R(g, '#7a2418', x, y + 3, 10, 3); R(g, '#e0503c', x, y, 10, 4); } gente(g, 40, 30, '#ffd94a'); P(g, '#ffd94a', 60, 6, 66, 6, 62, 14, 68, 14, 58, 26, 61, 16, 56, 16); },
    pvp_dm: g => { ceu(g, '#cfe8ff', '#fff0d8'); B(g, '#f0c8f0', 48, 54, 44, 12); gente(g, 16, 46, '#ff5a8a'); gente(g, 80, 46, '#4a9af0'); gente(g, 48, 40, '#ffd94a'); goiaba(g, 32, 26, 6); goiaba(g, 64, 20, 6, '#ffd23a'); goiaba(g, 54, 8, 4, '#ff6a3a'); },
    pvp_time: g => { ceu(g, '#cfe8ff', '#fff0d8'); R(g, 'rgba(255,60,60,.35)', 0, 0, 48, 54); R(g, 'rgba(60,110,255,.35)', 48, 0, 48, 54); R(g, '#fff', 47, 0, 2, 54); for (const [x, y] of [[12, 44], [28, 50]]) gente(g, x, y, '#e8384a'); for (const [x, y] of [[68, 50], [84, 44]]) gente(g, x, y, '#3a6ae8'); goiaba(g, 38, 22, 5); goiaba(g, 60, 16, 5); },
    piso: g => { ceu(g, '#141a3a', '#2a4a7a'); for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) if ((i * 5 + j * 3) % 7 > 1) P(g, (i + j) % 2 ? '#4ab0e8' : '#8a6ae8', 8 + i * 14 + j * 3, 26 + j * 9, 20 + i * 14 + j * 3, 26 + j * 9, 23 + i * 14 + j * 3, 33 + j * 9, 11 + i * 14 + j * 3, 33 + j * 9); gente(g, 44, 30, '#ffd94a'); P(g, '#ff5a4a', 66, 40, 77, 44, 74, 51, 63, 47); },
    chuva: g => { ceu(g, '#5a6a9a', '#c8d8e8'); R(g, '#a8dc9a', 0, 44, 96, 10); for (const [x, y, r] of [[14, 12, 6], [34, 24, 7], [56, 8, 5], [70, 26, 8], [86, 12, 5]]) { R(g, 'rgba(255,255,255,.5)', x - 1, y - 16, 2, 9); goiaba(g, x, y, r); } for (const x of [34, 70]) B(g, 'rgba(0,0,0,.3)', x, 48, 7, 2); gente(g, 50, 50, '#ff8f6a'); },
    rei: g => { ceu(g, '#8a6ae8', '#ffc8e0'); B(g, '#c9921a', 48, 46, 30, 7); B(g, '#ffd23a', 48, 43, 30, 7); gente(g, 48, 42, '#3cc8be'); P(g, '#ffd23a', 40, 26, 40, 16, 44, 21, 48, 13, 52, 21, 56, 16, 56, 26); R(g, '#e8384a', 47, 21, 2, 2); gente(g, 10, 52, '#ff5a8a'); gente(g, 88, 52, '#4a9af0'); },
    bomba: g => { ceu(g, '#2a1040', '#8a2a3a'); B(g, 'rgba(255,160,60,.35)', 48, 30, 28, 22); goiaba(g, 48, 32, 15, '#5a8a2a'); R(g, '#6a4428', 47, 10, 3, 9); B(g, '#ff7a2a', 49, 8, 5); B(g, '#ffe9a0', 49, 8, 2.4); gente(g, 14, 50, '#ffd94a'); gente(g, 82, 50, '#8affd0'); },
    pega: g => { ceu(g, '#8ad0f0', '#d8f0c8'); R(g, '#7ac07a', 0, 40, 96, 14); gente(g, 28, 48, '#ff5a2a'); B(g, '#ff8a2a', 28, 27, 5, 6); B(g, '#ffe08a', 28, 29, 2.4, 3); gente(g, 58, 46, '#3cc8be'); gente(g, 78, 50, '#c8a0ff'); for (const y of [38, 42, 46]) R(g, 'rgba(255,255,255,.7)', 8, y, 12, 1); },
    esconde: g => { ceu(g, '#0c1024', '#1c2c3a'); P(g, 'rgba(255,240,170,.75)', 18, 34, 96, 8, 96, 54); R(g, '#2a6a3a', 60, 26, 24, 28); B(g, '#3a8a4a', 72, 26, 14, 9); for (const s of [-1, 1]) { B(g, '#fff', 72 + s * 4, 30, 2.6); B(g, '#17101e', 72 + s * 4, 30, 1.2); } gente(g, 14, 48, '#ffd94a'); R(g, '#c8ccd8', 16, 33, 7, 3); },
  };
})();
const capa = k => { const c = el('canvas', 'capa'); c.width = 96; c.height = 54; const g = c.getContext('2d'); (CAPA[k] || CAPA.tiro)(g); g.fillStyle = 'rgba(0,0,0,.1)'; for (let y = 0; y < 54; y += 2) g.fillRect(0, y, 96, 1); return c; };

const CSS = `
  .cxM{position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(5,3,12,.82);font-family:'VT323',monospace;color:#e8e2f6;font-size:clamp(16px,2.7vmin,21px);line-height:1.1;box-sizing:border-box;padding:max(6px,env(safe-area-inset-top)) max(6px,env(safe-area-inset-right)) max(6px,env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left))}
  .cxM.on{display:flex} .cxM *{box-sizing:border-box}
  .cxM .cx{display:flex;flex-direction:column;width:min(1060px,100%);max-height:100%;background:#07040f repeating-linear-gradient(0deg,rgba(255,255,255,.025) 0 1px,transparent 1px 3px);border:1px solid #241c40;border-top:3px solid #3cc8be;box-shadow:0 0 50px #000}
  .cxM .top{display:flex;align-items:center;gap:12px;padding:8px 8px 6px 16px;flex:none} .cxM h2{margin:0;font-weight:400;font-size:clamp(22px,4.6vmin,32px);letter-spacing:.1em;color:#f4efdc;text-shadow:2px 0 #ff3b6b88,-2px 0 #3cc8be88;flex:1;min-width:0;line-height:1}
  .cxM .rel{font-size:clamp(18px,3.4vmin,26px);color:#ffd94a;white-space:nowrap;min-width:2.2em;text-align:right}
  .cxM button{font:inherit;color:#e8e2f6;background:#120d24;border:2px solid #3d3468;min-height:44px;padding:4px 14px;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  .cxM button:hover,.cxM button:focus-visible,.cxM button.padFoco{border-color:#3cc8be;color:#fff;outline:0} .cxM button:active{transform:translateY(1px)} .cxM button:disabled{opacity:.42;cursor:default;border-color:#2e2650}
  .cxM button.g{background:#3cc8be;border-color:#3cc8be;color:#05030c} .cxM button.g:hover:not(:disabled),.cxM button.g:focus-visible{background:#7fe6de;color:#05030c} .cxM button.x{width:48px;min-width:48px;padding:0;font-size:24px;flex:none}
  .cxM .av{padding:4px 16px;margin:0 0 4px;color:#ffb0a0;font-size:.95em;flex:none} .cxM .av:empty{display:none}
  .cxM .meio{overflow-y:auto;overscroll-behavior:contain;padding:4px 14px 10px;flex:1 1 auto;min-height:0;scrollbar-width:thin;scrollbar-color:#3cc8be66 transparent;touch-action:pan-y}
  .cxM .pe{display:flex;gap:8px;align-items:center;padding:8px 14px;border-top:1px solid #241c40;flex:none;flex-wrap:wrap} .cxM .pe .gt{flex:1 1 220px;display:flex;flex-wrap:wrap;gap:4px 14px;min-width:0;color:#b9b0d8} .cxM .gt span b{font-weight:400} .cxM .gt .ok{color:#8affd0} .cxM .pe .bt{display:flex;gap:8px;margin-left:auto}
  #cxVoto .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(142px,21vw,216px),1fr));gap:10px}
  #cxVoto .op{display:flex;flex-direction:column;text-align:left;padding:0;background:#0e0a1e;position:relative;min-height:0;transition:border-color .12s,transform .1s} #cxVoto .op .capa{width:100%;aspect-ratio:16/9;display:block;image-rendering:pixelated;border-bottom:2px solid #241c40}
  #cxVoto .op .tx{padding:6px 9px 7px;display:flex;flex-direction:column;gap:3px;flex:1} #cxVoto .op b{font-weight:400;font-size:1.2em;color:#f4efdc;line-height:1} #cxVoto .op small{font-size:.88em;color:#a9a0ca;line-height:1.08;flex:1} #cxVoto .op .mn{color:#ffb0a0;font-size:.84em} #cxVoto .op .mn:empty{display:none}
  #cxVoto .op .vs{display:flex;flex-wrap:wrap;gap:3px;min-height:1.25em} #cxVoto .op .vs i{font-style:normal;font-size:.86em;padding:0 6px;background:#1e1738;border-left:3px solid var(--c);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #cxVoto .op .vs i.ok::after{content:' ✔';color:#8affd0}
  #cxVoto .op .selo{position:absolute;right:0;top:0;padding:2px 8px;background:#ffd94a;color:#191200;font-size:.86em;display:none} #cxVoto .op.meu{border-color:#ffd94a;background:#1c1530} #cxVoto .op.meu .selo{display:block} #cxVoto .op.conf{border-color:#8affd0} #cxVoto .op.conf .selo{background:#8affd0} #cxVoto .op.frente:not(.meu){border-color:#7a66d8} #cxVoto .op.trava{opacity:.5}
  #cxVoto .op.duo{border-color:#8a5ac8} #cxVoto .op.duo .selo{display:block;background:#c88aff;color:#14061e}
  #cxDupla .cx{width:min(720px,100%)} #cxDupla h3{margin:10px 0 5px;font-weight:400;font-size:1em;letter-spacing:.1em;text-transform:uppercase;color:#3cc8be} #cxDupla p{margin:4px 0;color:#b9b0d8}
  #cxDupla .md{display:grid;grid-template-columns:1fr 1fr;gap:8px} #cxDupla .md button{text-align:left;padding:8px 12px;display:flex;flex-direction:column;gap:2px} #cxDupla .md b{font-weight:400;font-size:1.25em;color:#f4efdc} #cxDupla .md small{font-size:.9em;color:#a9a0ca;line-height:1.08} #cxDupla .md .sel{border-color:#ffd94a;background:#1c1530}
  #cxDupla .js{display:flex;flex-wrap:wrap;gap:8px} #cxDupla .js .sel{border-color:#ffd94a;color:#ffd94a}
  #cxDupla .du{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;margin:8px 0} #cxDupla .du div{border:2px solid #3d3468;background:#0e0a1e;padding:10px;text-align:center;min-width:0} #cxDupla .du div b{display:block;font-weight:400;font-size:1.3em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} #cxDupla .du .ok{border-color:#8affd0} #cxDupla .du .ok i{color:#8affd0} #cxDupla .du i{font-style:normal;color:#ffd94a} #cxDupla .du u{text-decoration:none;font-size:1.6em;color:#ffd94a;min-width:1.4em;text-align:center}
  #cxConvs{position:fixed;z-index:62;left:50%;top:calc(12% + env(safe-area-inset-top));transform:translateX(-50%);display:flex;flex-direction:column;gap:8px;align-items:center;width:max-content;max-width:94vw} #cxConvs .cxConv{position:static;transform:none}
  @media (max-height:430px){.cxM .top{padding:3px 6px 3px 12px} .cxM .pe{padding:5px 10px;flex-wrap:nowrap} .cxM .pe .gt{max-height:2.4em;overflow:hidden} .cxM button{min-height:40px} #cxVoto .op .capa{aspect-ratio:2.4/1;object-fit:cover}}
  @media (max-width:560px){.cxM .pe .bt{width:100%} .cxM .pe .bt button{flex:1} #cxVoto .gr{grid-template-columns:1fr 1fr;gap:8px} #cxDupla .md{grid-template-columns:1fr}}`;

export function convida(node) { let c = document.getElementById('cxConvs'); if (!c) { c = el('div'); c.id = 'cxConvs'; document.body.appendChild(c); } const k = node.dataset.k; if (k) for (const v of [...c.children]) if (v.dataset.k === k) v.remove(); c.appendChild(node); while (c.children.length > 3) c.firstChild.remove(); }

// o = { MENU, NOMES, T, lob: () => a votação aberta, jogo: () => a partida em que estou, resAberto }
export function instalaMenus(E, L, NET, o) {
  const S = E.state, me = NET.me, { MENU, T } = o, css = el('style'); css.textContent = CSS; document.head.appendChild(css); E.pacto = null;
  const naPraca = () => [...NET.players.values()].filter(p => p.f === 'clubex'), nome = id => (NET.players.get(id) || {}).n || id;

  /* ---------- um painel por vez ---------- */
  let painel = null;
  function abrePainel(node, aoFechar, cls = 'on') {
    if (painel && painel.node === node) return; const tinha = !!painel; if (tinha) fechaPainel(true); NET.fechaPaineis && NET.fechaPaineis(); const mu = document.getElementById('cxMural'); if (mu) mu.remove(); if (S.choosing) return;
    E.soltarTeclas && E.soltarTeclas(); painel = { node, aoFechar, cls }; if (cls === 'on') node.classList.add('on'); else node.classList.remove('off'); S.painting = S.noteOpen = true; if (E.destrava) E.destrava(); NET.cursor && NET.cursor(true, true);
  }
  function fechaPainel(quieto) {
    if (!painel) return; const p = painel; painel = null; if (p.cls === 'on') p.node.classList.remove('on'); else p.node.classList.add('off'); S.painting = S.noteOpen = false; E.soltarTeclas && E.soltarTeclas(); if (document.activeElement && p.node.contains(document.activeElement)) document.activeElement.blur(); p.aoFechar && p.aoFechar(); if (!quieto) NET.cursor && NET.cursor(false);
  }
  const aberto = node => node ? !!painel && painel.node === node : !!painel;
  NET.travaTeclas = () => !!painel;
  const tecla = e => { if (!painel || S.paused) return; if (e.code === 'Escape' || e.code === 'KeyJ') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) { const p = painel; if (p.node === dup) saiDupla(); else fechaPainel(); } return; } if (!['F11', 'F12', 'Tab', 'Enter', 'Space'].includes(e.code)) e.stopImmediatePropagation(); };
  addEventListener('keydown', tecla, true);
  const tela = (id, titulo) => { const d = el('div', 'cxM'); d.id = id; const cx = el('div', 'cx'), top = el('div', 'top'), h = el('h2', '', titulo), rel = el('div', 'rel'), x = el('button', 'x', '✕'), av = el('p', 'av'), meio = el('div', 'meio'), pe = el('div', 'pe'); x.setAttribute('aria-label', 'fechar'); x.dataset.x = '1'; rel.dataset.noTr = ''; top.append(h, rel, x); cx.append(top, av, meio, pe); d.append(cx); document.body.appendChild(d); for (const ev of ['mousedown', 'touchstart', 'click']) d.addEventListener(ev, e => e.stopPropagation(), ev === 'touchstart' ? { passive: true } : false); return { d, h, rel, x, av, meio, pe }; };

  /* ---------- a votação ---------- */
  const V = tela('cxVoto', 'ESCOLHA A ATIVIDADE'), vot = V.d, gr = el('div', 'gr'), cards = new Map(); V.meio.append(gr);
  const duo = el('button', 'op duo'); { const tx = el('div', 'tx'); tx.append(el('b', '', 'A Masmorra em dupla'), el('small', '', 'Desçam juntos: cooperativo ou competitivo. Os dois precisam aceitar.')); duo.append(capa('mas'), tx, el('span', 'selo', 'CONVIDAR')); duo.dataset.duo = '1'; duo.onclick = () => abreDupla(); gr.append(duo); }
  for (const m of MENU) { const b = el('button', 'op'), tx = el('div', 'tx'), mn = el('span', 'mn'), vs = el('div', 'vs'), selo = el('span', 'selo'); b.dataset.k = m.k; vs.dataset.noTr = mn.dataset.noTr = selo.dataset.noTr = ''; tx.append(el('b', '', m.n), el('small', '', m.d), mn, vs); b.append(capa(m.k), tx, selo); b.onclick = () => vota(m.k); gr.append(b); cards.set(m.k, { b, mn, vs, selo, m }); }
  const gt = el('div', 'gt'), bts = el('div', 'bt'), bConf = el('button', 'g'), bVolta = el('button', '', 'VOLTAR AO JOGO'); gt.dataset.noTr = bConf.dataset.noTr = V.av.dataset.noTr = ''; bConf.dataset.conf = '1'; bVolta.dataset.x = '1'; bts.append(bVolta, bConf); V.pe.append(gt, bts); V.x.onclick = bVolta.onclick = () => fechaPainel(); vot.addEventListener('pointerdown', e => { if (e.target === vot) fechaPainel(); });
  let pedido = null, tPed = 0, avT = 0;   // o que acabei de tocar, até o anfitrião responder (a tela reage na hora)
  const host = () => NET.isHost() ? me : NET.players.get((NET.room || {}).hostId), semHost = () => { const h = host(); return !!h && h.f !== 'clubex'; };
  const estado = () => { const l = o.lob(), votos = { ...(l && l.votos || {}) }, conf = { ...(l && l.conf || {}) }; if (pedido) { if (pedido.k) votos[me.id] = pedido.k; else delete votos[me.id]; conf[me.id] = pedido.ok ? 1 : 0; } return { l, votos, conf }; };
  function manda(k, ok) { if (semHost()) { avT = 0; pinta(); return; } pedido = { k, ok }; tPed = performance.now(); NET.toHost('g.join', { k, ok: ok ? 1 : 0 }); NET.sfx('oi'); pinta(); }
  function vota(k) { const c = cards.get(k); if (!c || o.jogo()) return; if (c.m.min > naPraca().length) { poe(V.av, trad('Essa precisa de mais gente na praça. Chame alguém pelo 👥.')); avT = performance.now() + 2600; return; } manda(k, 0); }
  bConf.onclick = () => { const { votos, conf } = estado(), k = votos[me.id]; if (k) manda(k, !conf[me.id]); };
  function pinta() {
    if (pedido && (performance.now() - tPed > 2500 || (() => { const l = o.lob(); return l && l.votos[me.id] === pedido.k && !!(l.conf || {})[me.id] === !!pedido.ok; })())) pedido = null; if (!aberto(vot)) return;
    const { l, votos, conf } = estado(), gente = naPraca(), meu = votos[me.id], cont = {}; for (const k of Object.values(votos)) cont[k] = (cont[k] || 0) + 1; const max = Math.max(0, ...Object.values(cont)), resta = l ? Math.max(0, Math.ceil(l.fim - T())) : 0;
    poe(V.rel, l ? `⏱ ${resta}s` : ''); const falta = gente.filter(p => !conf[p.id]);
    if (performance.now() > avT) poe(V.av, semHost() ? trad('O anfitrião da sala está fora da praça. A votação volta quando ele voltar.') : '');
    for (const [k, c] of cards) { liga(c.b, 'meu', meu === k); liga(c.b, 'conf', meu === k && conf[me.id]); liga(c.b, 'frente', !!max && cont[k] === max); const tr = c.m.min > gente.length; liga(c.b, 'trava', tr); poe(c.mn, tr ? `${c.m.min}+ ${trad('jogadores')}` : ''); poe(c.selo, trad(conf[me.id] ? '✔ CONFIRMADO' : 'SEU VOTO')); const q = Object.keys(votos).filter(id => votos[id] === k), ch = q.map(id => id + (conf[id] ? 1 : 0) + nome(id)).join(); if (c.vs.dataset.v !== ch) { c.vs.dataset.v = ch; c.vs.innerHTML = ''; for (const id of q) { const i = el('i', conf[id] ? 'ok' : '', id === me.id ? trad('Você') : nome(id)); i.style.setProperty('--c', NET.cor(id)); c.vs.append(i); } } }
    const cg = gente.map(p => p.id + p.n + (votos[p.id] || '') + (conf[p.id] ? 1 : 0)).join() + !!l; if (gt.dataset.v !== cg) { gt.dataset.v = cg; gt.innerHTML = ''; for (const p of gente) { const s = el('span', conf[p.id] ? 'ok' : ''), b = el('b', '', p.eu ? trad('Você') : p.n); b.style.color = NET.cor(p.id); s.append(b, ' ' + (conf[p.id] ? '✔ ' + trad('confirmou') : votos[p.id] ? '🗳 ' + trad('votou') : '⏳ ' + trad('escolhendo'))); gt.append(s); } }
    poe(bConf, trad(!meu ? 'ESCOLHA UM CARTÃO' : conf[me.id] ? falta.length ? 'MUDAR MEU VOTO' : 'COMEÇANDO...' : 'CONFIRMAR VOTO')); bConf.disabled = !meu; liga(bConf, 'g', !conf[me.id]);
  }
  function abreVoto(k) { if (o.jogo() || P) return; const m = k && cards.get(k); abrePainel(vot); if (m && m.m.min <= naPraca().length && estado().votos[me.id] !== k) manda(k, 0); pinta(); if (m && m.b.scrollIntoView) m.b.scrollIntoView({ block: 'nearest' }); }

  /* ---------- a masmorra em dupla ---------- */
  const U = tela('cxDupla', 'A MASMORRA'), dup = U.d; let P = null, esc = { modo: 'coop', quem: '' }, tr_ = 0, sumiu = 0, ult = ''; const ocupados = new Map(), acabados = new Set();   // acabados: pacto encerrado não volta por causa de uma mensagem repetida ou atrasada
  const MODOS = [['coop', 'Cooperativo', 'Vocês enfrentam os mesmos inimigos. Quem cai pode ser levantado. Acaba quando os dois caírem.'], ['versus', 'Competitivo', 'Mesma masmorra, pontos separados. Quem cair primeiro perde, não importa a pontuação.']];
  const dono = () => !!P && P.de === me.id, outro = () => P && (P.de === me.id ? P.para : P.de), prontos = () => !!P && !!P.ok[P.de] && !!P.ok[P.para];
  const livres = () => naPraca().filter(p => !p.eu && !ocupa(p.id)), ocupa = id => { const t = ocupados.get(id); return !!t && T() < t; };
  function publica() { P.n = (P.n || 0) + 1; NET.say('du.st', P); montaDupla(); }
  function chama() { if (P || !esc.quem || o.jogo()) return; P = { id: me.id + '.' + (Date.now() % 1e8).toString(36), de: me.id, para: esc.quem, modo: esc.modo, ok: { [me.id]: 1 }, t0: 0, ate: T() + 60 }; sumiu = 0; NET.sfx('oi'); publica(); }
  function acao(de, a, v) {   // só no dono
    if (!dono()) return; if (a === 'ok') P.ok[de] = 1; else if (a === 'des') { delete P.ok[de]; P.ate = Math.max(P.ate, T() + 40); } else if (a === 'modo' && MODOS.some(m => m[0] === v)) { P.modo = v; P.ok = { [de]: 1 }; } else if (a === 'sai') return acaba(de === me.id ? 'cancelou' : P.ok[de] ? 'saiu' : 'recusou', de);
    P.t0 = prontos() ? P.t0 || T() + 3 : 0; publica();
  }
  const pede = (a, v) => { if (!P) return; if (dono()) acao(me.id, a, v); else { if (a === 'ok') P.ok[me.id] = 1; if (a === 'des') { delete P.ok[me.id]; P.t0 = 0; } NET.say('du.ac', { id: P.id, a, v }); montaDupla(); if (a === 'sai') solta('', me.id); } };
  function acaba(mot, de) { if (!P) return; NET.say('du.fim', { id: P.id, mot, de, ids: [P.de, P.para] }); solta(mot, de); }
  function solta(mot, de) { if (!P) return; const q = de === me.id ? '' : nome(de); acabados.add(P.id); ocupados.delete(P.de); ocupados.delete(P.para); P = null; if (de !== me.id && mot) { NET.msg('Desafio cancelado', { recusou: `${q} ${trad('recusou o desafio.')}`, cancelou: `${q} ${trad('cancelou o desafio.')}`, saiu: `${q} ${trad('saiu do desafio.')}`, tempo: trad('Ninguém respondeu a tempo.'), ocupado: `${q} ${trad('está ocupado agora.')}`, partida: trad('Uma partida começou na praça.') }[mot] || ''); E.tone && E.tone(240, .2, .05, 'triangle', null, 0, 0, 160); } if (aberto(dup)) { if (dono_ === 'convite') fechaPainel(); else montaDupla(); } }
  let dono_ = '';   // 'convite' = o painel abriu porque me chamaram
  function saiDupla() { if (P) { const c = dono_; pede('sai'); if (P) P = null; dono_ = c; } fechaPainel(); }
  function vai(d) { E.pacto = { id: d.id, modo: d.modo, ids: d.ids }; acabados.add(d.id); P = null; ocupados.clear(); fechaPainel(true); E.noiseHit(.7, .16, 240); E.tone(70, 1, .08, 'sine', null, 0, 0, 38); E.clubexMasmorra(); }
  NET.on('du.st', (d, de) => {
    if (!d || d.de !== de || !d.ok || typeof d.id !== 'string' || acabados.has(d.id)) return; for (const id of [d.de, d.para]) ocupados.set(id, T() + 65); if (d.para !== me.id || P && P.id === d.id && d.n <= P.n) return;
    if (P && P.id !== d.id) { if (P.de === me.id && P.para === d.de) { if (d.de > me.id) return; NET.say('du.fim', { id: P.id, mot: '', de: me.id, ids: [P.de, P.para] }); acabados.add(P.id); P = null; d.ok[me.id] = 1; NET.say('du.ac', { id: d.id, a: 'ok' }); } else return NET.say('du.nao', { id: d.id, a: de }); }   // os dois se chamaram ao mesmo tempo: vale o de código menor
    if (o.jogo() || S.trans || !S.started) return NET.say('du.nao', { id: d.id, a: de }); const novo = !P; P = { id: d.id, n: +d.n || 1, de: d.de, para: d.para, modo: d.modo === 'versus' ? 'versus' : 'coop', ok: { ...d.ok }, t0: +d.t0 || 0, ate: +d.ate || 0 }; if (novo) { sumiu = 0; if (!aberto(dup)) { dono_ = 'convite'; abrePainel(dup, () => { dono_ = ''; }); } NET.sfx('oi'); E.vibra && E.vibra(.4, 120); } montaDupla();
  });
  NET.on('du.ac', (d, de) => { if (d && P && d.id === P.id && dono() && de === P.para) acao(de, d.a, d.v); });
  NET.on('du.nao', (d, de) => { if (d && P && d.id === P.id && dono()) acaba('ocupado', de); });
  NET.on('du.fim', (d, de) => { if (!d) return; acabados.add(d.id); for (const id of d.ids || []) ocupados.delete(id); if (P && d.id === P.id && (de === P.de || de === P.para)) solta(d.mot, d.de); });
  NET.on('du.vai', (d, de) => { if (!d) return; acabados.add(d.id); for (const id of d.ids || []) ocupados.delete(id); if (P && d.id === P.id && de === P.de) vai(d); });
  function montaDupla() {
    if (!aberto(dup)) return; const l = livres(); if (!P && !l.some(p => p.id === esc.quem)) esc.quem = l.length === 1 ? l[0].id : ''; const ch = P ? 'p' + JSON.stringify([P.id, P.modo, P.ok, !!P.t0, nome(outro())]) : 'e' + JSON.stringify([esc, l.map(p => p.id + p.n)]); if (ch === ult) return pintaRel(); ult = ch; const M = U.meio; M.innerHTML = ''; U.pe.innerHTML = ''; poe(U.h, P ? 'MASMORRA EM DUPLA' : 'A MASMORRA');
    const modo = P ? P.modo : esc.modo, md = el('div', 'md'); for (const [k, n, d] of MODOS) { const b = el('button', modo === k ? 'sel' : ''); b.dataset.modo = k; b.append(el('b', '', n), el('small', '', d)); b.onclick = () => { if (P) { if (P.modo !== k) pede('modo', k); } else { esc.modo = k; montaDupla(); } }; md.append(b); }
    if (P) {
      const du = el('div', 'du'); du.dataset.noTr = ''; [P.de, P.para].forEach((id, i) => { const d = el('div', P.ok[id] ? 'ok' : ''), b = el('b', '', id === me.id ? trad('Você') : nome(id)); b.style.color = NET.cor(id); d.append(b, el('i', '', P.ok[id] ? '✔ ' + trad('confirmou') : '⏳ ' + trad('esperando...'))); if (i) du.append(el('u', 'cont', '+')); du.append(d); });
      const p = el('p', '', prontos() ? 'Os dois confirmaram. Descendo...' : P.ok[me.id] ? 'Esperando a outra pessoa confirmar.' : dono() ? 'Confirme para descer.' : 'Você foi chamado para a masmorra. Aceita?'); M.append(du, p, el('h3', '', 'Modo'), md, el('p', '', 'Trocar o modo pede a confirmação dos dois de novo.'));
      const s = el('button', '', dono() ? 'CANCELAR DESAFIO' : 'RECUSAR'), c = el('button', P.ok[me.id] ? '' : 'g', P.ok[me.id] ? 'VOLTAR ATRÁS' : 'ACEITAR'), bt = el('div', 'bt'); s.dataset.sai = c.dataset.ok = '1'; s.onclick = saiDupla; c.onclick = () => pede(P.ok[me.id] ? 'des' : 'ok'); bt.append(s, c); U.pe.append(bt);
    } else {
      M.append(el('h3', '', 'Em dupla: escolha o modo'), md, el('h3', '', 'Com quem?')); const js = el('div', 'js'); js.dataset.noTr = ''; for (const p of l) { const b = el('button', esc.quem === p.id ? 'sel' : '', p.n); b.dataset.quem = p.id; b.onclick = () => { esc.quem = p.id; montaDupla(); }; js.append(b); } M.append(js);
      if (!l.length) { const m = el('button', '', 'CHAMAR AMIGOS'); m.onclick = () => { fechaPainel(true); E.abrirMural({ dentro: true }); }; M.append(el('p', '', 'Não tem mais ninguém livre na praça. Mande o código da sala para um amigo.'), m); }
      const so = el('button', '', 'DESCER SEM CONVITE'), c = el('button', 'g', 'CHAMAR'), bt = el('div', 'bt'); so.dataset.so = c.dataset.chama = '1'; so.onclick = () => { fechaPainel(true); E.noiseHit(.7, .16, 240); E.tone(70, 1, .08, 'sine', null, 0, 0, 38); E.clubexMasmorra(); }; c.disabled = !esc.quem; c.onclick = chama; bt.append(so, c); U.pe.append(bt);
    } pintaRel();
  }
  function pintaRel() { const c = dup.querySelector('.cont'); if (P && P.t0) { const n = Math.max(0, Math.ceil(P.t0 - T())); poe(U.rel, ''); if (c) poe(c, String(n)); } else { poe(U.rel, P ? `⏱ ${Math.max(0, Math.ceil(P.ate - T()))}s` : ''); if (c) poe(c, '+'); } }
  U.x.onclick = saiDupla;
  function abreDupla() { if (o.jogo()) return; ult = ''; if (!P) dono_ = ''; abrePainel(dup, () => { ult = ''; }); montaDupla(); }

  /* ---------- a cada quadro ---------- */
  const larga = (mot, de) => { if (dono()) return acaba(mot, de); NET.say('du.ac', { id: P.id, a: 'sai' }); solta(mot, de); };
  function tick(dt) {
    if ((tr_ -= dt) > 0) return; tr_ = .2; pinta();
    if (P) {
      const p = NET.players.get(outro()); if (o.jogo()) return larga('partida', outro()); if (!p || p.f !== 'clubex') { if ((sumiu += .2) > 2.4) return larga('saiu', outro()); } else sumiu = 0;
      if (dono()) { if (prontos() && P.t0 && T() >= P.t0) { const d = { id: P.id, modo: P.modo, ids: [P.de, P.para] }; NET.say('du.vai', d); return vai(d); } if (!prontos() && T() > P.ate) return acaba('tempo', outro()); } else if (T() > (P.t0 ? P.t0 + 5 : P.ate + 4)) return larga('tempo', outro());
    }
    if (aberto(dup)) montaDupla();
  }
  NET.on('sala', () => { ocupados.clear(); pedido = null; if (P) solta('saiu', outro()); });
  function limpa() { if (P) { NET.say(dono() ? 'du.fim' : 'du.ac', dono() ? { id: P.id, mot: 'saiu', de: me.id, ids: [P.de, P.para] } : { id: P.id, a: 'sai' }); P = null; } fechaPainel(true); NET.travaTeclas = null; removeEventListener('keydown', tecla, true); css.remove(); vot.remove(); dup.remove(); const c = document.getElementById('cxConvs'); if (c) c.remove(); for (const k of ['du.st', 'du.ac', 'du.nao', 'du.fim', 'du.vai', 'sala']) NET.off(k); }
  return { abrePainel, fechaPainel, aberto, abreVoto, votoAberto: () => aberto(vot), pinta, abreDupla, tick, limpa, ocupado: id => ocupa(id) || !!P && (id === P.de || id === P.para), get pacto() { return P; } };
}
